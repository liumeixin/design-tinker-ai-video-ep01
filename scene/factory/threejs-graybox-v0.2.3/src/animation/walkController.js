/**
 * 人物行走控制器：按 pathSchedule 的时间轴驱动 A（领走）与 B（跟随），
 * 转向采用角速度上限的最短角插值，禁止 lookAt 瞬间跳变。
 * v0.2.1：叠加 DWELL_STANCES 停留站位/朝向/指向配置（平滑进出，不改动 PATH_NODES 与总时长）。
 */
import { CHARACTERS, PATH_NODES, ANIMATION, DWELL_STANCES } from '../config.js';
import { buildSchedule, sampleAtTime, sampleByDistance } from './pathSchedule.js';
import { surfaceHeight } from './obstacles.js';

const TWO_PI = Math.PI * 2;
const wrapAngle = (a) => ((a + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smoothstep = (u) => { const t = clamp(u, 0, 1); return t * t * (3 - 2 * t); };

function rotateTowards(current, target, maxDelta) {
  const diff = wrapAngle(target - current);
  return current + clamp(diff, -maxDelta, maxDelta);
}

function lerpAngle(a, b, k) {
  return a + wrapAngle(b - a) * k;
}

/** 沿弧长查并排侧偏移（分段 smoothstep 插值，拐角处平滑收拢） */
function lateralOffsetAt(s) {
  const keys = CHARACTERS.lateralOffsetByS;
  if (!keys || !keys.length) return CHARACTERS.lateralOffset || 0;
  if (s <= keys[0].s) return keys[0].v;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (s <= b.s) return a.v + (b.v - a.v) * smoothstep((s - a.s) / (b.s - a.s));
  }
  return keys[keys.length - 1].v;
}

/** 用弧长窗口弦向求平滑右侧法线，避免路径折角处并排偏移瞬间跳变 */
function smoothRightNormal(schedule, s) {
  const d = 0.55;
  const p0 = sampleByDistance(schedule, Math.max(0, s - d));
  const p1 = sampleByDistance(schedule, Math.min(schedule.totalLength, s + d));
  let dx = p1.x - p0.x;
  let dz = p1.z - p0.z;
  const len = Math.hypot(dx, dz) || 1;
  dx /= len;
  dz /= len;
  return [dz, -dx];
}

export class WalkController {
  constructor(characters) {
    this.characters = characters;
    this.schedule = buildSchedule(PATH_NODES, {
      walkSpeed: ANIMATION.walkSpeed,
      accel: ANIMATION.accel,
      targetDuration: ANIMATION.targetDuration,
      normalizeToP15: ANIMATION.normalizeToP15,
    });
    // 预构建停留姿态窗口（按人物分组），保证纯配置驱动、确定性可复现
    this.stanceWindows = { A: [], B: [] };
    const rampIn = ANIMATION.stanceRampSeconds ?? 0.9;
    const rampOut = ANIMATION.stanceRampOutSeconds ?? rampIn;
    for (const node of PATH_NODES) {
      if ((node.dwell ?? 0) <= 0 || !DWELL_STANCES[node.id]) continue;
      for (const id of ['A', 'B']) {
        const cfg = DWELL_STANCES[node.id][id];
        if (!cfg) continue;
        this.stanceWindows[id].push({
          node,
          cfg,
          arrive: node.arriveTime,
          depart: node.departTime,
          rampIn,
          rampOut,
        });
      }
    }
    this.time = 0;
    this.playing = false;
    this.speedMultiplier = ANIMATION.defaultSpeedMultiplier;
    this.headingA = 0;
    this.headingB = 0;
    this.phaseA = 0;
    this.phaseB = 0;
    this.swingA = 0;
    this.swingB = 0;
    this.lastPosA = null;
    this.lastPosB = null;
    this.seek(0, true);
  }

  get duration() { return this.schedule.totalDuration; }

  play() { this.playing = true; }
  pause() { this.playing = false; }
  restart() { this.time = 0; this.playing = true; this.seek(0, true); }
  setSpeed(v) { this.speedMultiplier = clamp(v, 0.1, 4.0); }

  /** 等效时间 t 下权重最高的停留姿态；无匹配返回 null */
  stanceAt(id, t) {
    let best = null;
    for (const w of this.stanceWindows[id]) {
      let weight = 0;
      if (t >= w.arrive && t <= w.depart) weight = 1;
      else if (t >= w.arrive - w.rampIn && t < w.arrive) weight = smoothstep((t - (w.arrive - w.rampIn)) / w.rampIn);
      else if (t > w.depart && t <= w.depart + w.rampOut) weight = smoothstep((w.depart + w.rampOut - t) / w.rampOut);
      if (weight > 0 && (!best || weight > best.weight)) best = { cfg: w.cfg, node: w.node, weight };
    }
    return best;
  }

  /** 确定性定位到某个时间点；snapHeadings=true 时直接对齐朝向（截图用） */
  seek(t, snapHeadings = true) {
    this.time = clamp(t, 0, this.duration);
    const st = this.computeState(this.time, snapHeadings ? 10 : 0, true);
    this.headingA = st.a.heading;
    this.headingB = st.b.heading;
    this.lastPosA = [st.a.x, st.a.z];
    this.lastPosB = [st.b.x, st.b.z];
    this.phaseA = st.a.phase;
    this.phaseB = st.b.phase;
    this.swingA = st.a.speedFactor;
    this.swingB = st.b.speedFactor;
    this.apply(0, st);
    return st;
  }

  computeState(t, maxTurn = 0, resetPhase = false) {
    const aSample = sampleAtTime(this.schedule, t);
    const sB = aSample.s - CHARACTERS.followDistance;
    const bSample = sampleByDistance(this.schedule, sB);
    const nodeA = aSample.dwellNode;

    // 停留姿态按节点时间窗口同步进出，使讲解/交流关系在停留段落同时成立；
    // B 因跟随滞后产生的路径位置差由 DWELL_STANCES[node].B 的 dx/dz 分别补偿。
    const stanceA = this.stanceAt('A', t);
    const stanceB = this.stanceAt('B', t);

    // A 的目标朝向：路径切线 → 节点 lookAt → 停留姿态 lookAt（逐级覆盖）
    let targetHeadingA = aSample.heading;
    if (nodeA && nodeA.lookAt) {
      targetHeadingA = Math.atan2(nodeA.lookAt[0] - aSample.x, nodeA.lookAt[2] - aSample.z);
    }
    if (stanceA?.cfg.lookAt) {
      const stanceHeading = Math.atan2(
        stanceA.cfg.lookAt[0] - (aSample.x + (stanceA.cfg.dx || 0) * stanceA.weight),
        stanceA.cfg.lookAt[2] - (aSample.z + (stanceA.cfg.dz || 0) * stanceA.weight)
      );
      targetHeadingA = lerpAngle(targetHeadingA, stanceHeading, stanceA.weight);
    }

    // B 的目标朝向：步行沿切线；A 停留观察时 B 也转向观察目标；有专属姿态则平滑接管
    let targetHeadingB = bSample.heading;
    if (nodeA && nodeA.lookAt && Math.hypot(bSample.x - nodeA.x, bSample.z - nodeA.z) < 3.5) {
      targetHeadingB = Math.atan2(nodeA.lookAt[0] - bSample.x, nodeA.lookAt[2] - bSample.z);
    }
    if (stanceB?.cfg.lookAt) {
      const stanceHeading = Math.atan2(
        stanceB.cfg.lookAt[0] - (bSample.x + (stanceB.cfg.dx || 0) * stanceB.weight),
        stanceB.cfg.lookAt[2] - (bSample.z + (stanceB.cfg.dz || 0) * stanceB.weight)
      );
      targetHeadingB = lerpAngle(targetHeadingB, stanceHeading, stanceB.weight);
    }

    // 可选并排侧偏移（默认 0，保证避障稳定）与停留站位偏移
    const lat = lateralOffsetAt(Math.max(0, sB));
    const [rightX, rightZ] = lat ? smoothRightNormal(this.schedule, Math.max(0, sB)) : [0, 0];
    const ax = aSample.x + (stanceA ? (stanceA.cfg.dx || 0) * stanceA.weight : 0);
    const az = aSample.z + (stanceA ? (stanceA.cfg.dz || 0) * stanceA.weight : 0);
    const bxBase = bSample.x + rightX * lat;
    const bzBase = bSample.z + rightZ * lat;
    const bx = bxBase + (stanceB ? (stanceB.cfg.dx || 0) * stanceB.weight : 0);
    const bz = bzBase + (stanceB ? (stanceB.cfg.dz || 0) * stanceB.weight : 0);

    const headingA = maxTurn >= 10
      ? targetHeadingA
      : rotateTowards(this.headingA, targetHeadingA, maxTurn);
    const headingB = maxTurn >= 10
      ? targetHeadingB
      : rotateTowards(this.headingB, targetHeadingB, maxTurn);

    const dA = this.lastPosA ? Math.hypot(ax - this.lastPosA[0], az - this.lastPosA[1]) : 0;
    const dB = this.lastPosB ? Math.hypot(bx - this.lastPosB[0], bz - this.lastPosB[1]) : 0;
    const phaseA = resetPhase ? 0 : this.phaseA + dA * 5.2;
    const phaseB = resetPhase ? 0 : this.phaseB + dB * 5.2;
    const rawSpeedA = aSample.moving ? clamp(aSample.speed / this.schedule.effectiveSpeed, 0, 1) : 0;
    const rawSpeedB = bSample.moving && t > 0 ? 1 : 0;
    const speedFactorA = resetPhase ? rawSpeedA : this.swingA + (rawSpeedA - this.swingA) * 0.25;
    const speedFactorB = resetPhase ? rawSpeedB : this.swingB + (rawSpeedB - this.swingB) * 0.25;

    return {
      time: t,
      progress: t / this.duration,
      a: {
        x: ax, y: surfaceHeight(ax, az), z: az,
        heading: headingA, phase: phaseA, speedFactor: speedFactorA,
        point: stanceA ? (stanceA.cfg.point || 0) * stanceA.weight : 0,
        lean: stanceA ? (stanceA.cfg.lean || 0) * stanceA.weight : 0,
        stance: stanceA ? { node: stanceA.node.id, weight: stanceA.weight } : null,
        moving: aSample.moving, node: nodeA, s: aSample.s,
      },
      b: {
        x: bx, y: surfaceHeight(bx, bz), z: bz,
        heading: headingB, phase: phaseB, speedFactor: speedFactorB,
        point: stanceB ? (stanceB.cfg.point || 0) * stanceB.weight : 0,
        lean: stanceB ? (stanceB.cfg.lean || 0) * stanceB.weight : 0,
        stance: stanceB ? { node: stanceB.node.id, weight: stanceB.weight } : null,
        moving: bSample.moving && t > 0, node: nodeA, s: sB,
      },
      separation: Math.hypot(ax - bx, az - bz),
    };
  }

  apply(dt, state) {
    const cfg = ANIMATION;
    const fA = cfg.limbSwing ? state.a.speedFactor : 0;
    const fB = cfg.limbSwing ? state.b.speedFactor : 0;
    this.characters?.setPose('A', { ...state.a, speedFactor: fA });
    this.characters?.setPose('B', { ...state.b, speedFactor: fB });
    this.headingA = state.a.heading;
    this.headingB = state.b.heading;
    this.lastPosA = [state.a.x, state.a.z];
    this.lastPosB = [state.b.x, state.b.z];
    this.phaseA = state.a.phase;
    this.phaseB = state.b.phase;
    this.swingA = state.a.speedFactor;
    this.swingB = state.b.speedFactor;
  }

  /** 每帧推进；dt 为真实帧间隔秒 */
  update(dt) {
    if (this.playing) {
      this.time = Math.min(this.duration, this.time + dt * this.speedMultiplier);
      if (this.time >= this.duration) this.playing = false;
    }
    const maxTurn = (ANIMATION.maxTurnRateDeg * Math.PI / 180) * Math.min(dt, 0.1) * Math.max(1, this.speedMultiplier);
    const state = this.computeState(this.time, maxTurn, false);
    this.apply(dt, state);
    return state;
  }
}
