/**
 * 路径时间轴：把 PATH_NODES 转成可精确采样、可确定性的弧长/时间映射。
 * 纯 JS（不依赖 THREE），供浏览器 walkController 与 Node 净空校验脚本共用。
 */

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/**
 * 构造时间轴。
 * @param {Array} nodes PATH_NODES
 * @param {Object} opts { walkSpeed, targetDuration, normalizeToP15, accel }
 */
export function buildSchedule(nodes, opts = {}) {
  const walkSpeed = opts.walkSpeed ?? 1.6;
  const accel = opts.accel ?? 4.0;
  const rampDist = (walkSpeed * walkSpeed) / (2 * accel); // 加减速过渡距离

  const segments = [];
  let cumulativeLength = 0;
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    const startStop = i === 0 || (a.dwell ?? 0) > 0;
    const endStop = i === nodes.length - 2 || (b.dwell ?? 0) > 0;
    // 数值积分速度剖面，得到该段移动时长及 s(t) 查找表
    const N = Math.max(40, Math.ceil(length / 0.02));
    const table = new Float64Array(N + 1); // table[k] = 走到 k/N * length 所需时间
    let t = 0;
    for (let k = 1; k <= N; k++) {
      const s = (length * (k - 0.5)) / N;
      let f = 1;
      if (startStop) f = Math.min(f, clamp(s / rampDist, 0, 1));
      if (endStop) f = Math.min(f, clamp((length - s) / rampDist, 0, 1));
      // 起步/收步最低保留 25% 速度，避免速度趋零时积分对数发散
      const v = Math.max(walkSpeed * 0.45, walkSpeed * f);
      t += (length / N) / v;
      table[k] = t;
    }
    segments.push({
      index: i,
      from: a,
      to: b,
      length,
      dirX: dx / (length || 1),
      dirZ: dz / (length || 1),
      startStop,
      endStop,
      sStart: cumulativeLength,
      sEnd: cumulativeLength + length,
      moveDuration: t,
      table,
      tableSteps: N,
    });
    cumulativeLength += length;
  }

  // 汇总原始时间轴：移动段与节点停留交替
  const events = [];
  let cursor = 0;
  events.push({ type: 'dwell', node: nodes[0], start: 0, end: nodes[0].dwell ?? 0, s: 0 });
  cursor = nodes[0].dwell ?? 0;
  nodes[0].arriveTime = 0;
  nodes[0].departTime = cursor;
  nodes[0].s = 0;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    seg.startTime = cursor;
    seg.endTime = cursor + seg.moveDuration;
    events.push({ type: 'move', segment: seg, start: seg.startTime, end: seg.endTime });
    cursor = seg.endTime;
    const next = nodes[i + 1];
    const dwell = next.dwell ?? 0;
    events.push({ type: 'dwell', node: next, start: cursor, end: cursor + dwell, s: seg.sEnd });
    cursor += dwell;
    next.arriveTime = seg.endTime;
    next.departTime = cursor;
    next.s = seg.sEnd;
  }

  const rawDuration = cursor;
  const scale = opts.normalizeToP15 && opts.targetDuration
    ? opts.targetDuration / rawDuration
    : 1;

  if (scale !== 1) {
    for (const ev of events) { ev.start *= scale; ev.end *= scale; }
    for (const seg of segments) { seg.startTime *= scale; seg.endTime *= scale; seg.moveDuration *= scale; }
    for (const node of nodes) { node.arriveTime *= scale; node.departTime *= scale; }
  }

  return {
    nodes,
    segments,
    events,
    scale,
    rawDuration,
    totalDuration: rawDuration * scale,
    totalLength: cumulativeLength,
    walkSpeed,
    effectiveSpeed: walkSpeed / scale,
  };
}

/** 段内由弧长 s 求局部时间（归一化到段时长） */
function segmentTimeFraction(seg, s) {
  const u = clamp(s / seg.length, 0, 1) * seg.tableSteps;
  const k = Math.min(seg.tableSteps - 1, Math.floor(u));
  const f = u - k;
  const tk = seg.table[k] + (seg.table[k + 1] - seg.table[k]) * f;
  return tk / seg.table[seg.tableSteps];
}

/** 段内由局部时间求已走弧长 */
function segmentDistanceAt(seg, localT) {
  const target = clamp(localT / seg.moveDuration, 0, 1) * seg.table[seg.tableSteps];
  let lo = 0;
  let hi = seg.tableSteps;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (seg.table[mid] < target) lo = mid + 1; else hi = mid;
  }
  const k = Math.max(1, lo);
  const t0 = seg.table[k - 1];
  const t1 = seg.table[k];
  const f = t1 > t0 ? (target - t0) / (t1 - t0) : 0;
  return ((k - 1 + f) / seg.tableSteps) * seg.length;
}

/** 由沿路径弧长 s 求坐标（与停留时间无关；s<0 时沿首段反方向外推，供跟随者起步站位） */
export function sampleByDistance(schedule, s) {
  if (s < 0) {
    const first = schedule.segments[0];
    return {
      x: first.from.x + first.dirX * s,
      z: first.from.z + first.dirZ * s,
      s,
      heading: Math.atan2(first.dirX, first.dirZ),
      speed: schedule.effectiveSpeed,
      segmentIndex: 0,
      moving: true,
      dwellNode: null,
    };
  }
  const clamped = clamp(s, 0, schedule.totalLength);
  for (const seg of schedule.segments) {
    if (clamped <= seg.sEnd + 1e-9) {
      const local = clamped - seg.sStart;
      return {
        x: seg.from.x + seg.dirX * local,
        z: seg.from.z + seg.dirZ * local,
        s: clamped,
        heading: Math.atan2(seg.dirX, seg.dirZ),
        speed: schedule.effectiveSpeed,
        segmentIndex: seg.index,
        moving: true,
        dwellNode: null,
      };
    }
  }
  const last = schedule.nodes[schedule.nodes.length - 1];
  const prev = schedule.nodes[schedule.nodes.length - 2];
  return {
    x: last.x,
    z: last.z,
    s: clamped,
    heading: Math.atan2(last.x - prev.x, last.z - prev.z),
    speed: 0,
    segmentIndex: schedule.segments.length - 1,
    moving: false,
    dwellNode: last,
  };
}

/** 由时间 t 求领走人 A 的状态 */
export function sampleAtTime(schedule, time) {
  const t = clamp(time, 0, schedule.totalDuration);
  for (const ev of schedule.events) {
    if (t <= ev.end + 1e-9) {
      if (ev.type === 'dwell') {
        const sample = sampleByDistance(schedule, ev.s);
        return { ...sample, s: ev.s, speed: 0, moving: false, dwellNode: ev.node, time: t };
      }
      const seg = ev.segment;
      const localT = (t - ev.start) / schedule.scale;
      const localS = segmentDistanceAt(seg, localT);
      const sVal = seg.sStart + localS;
      return {
        ...sampleByDistance(schedule, sVal),
        s: sVal,
        moving: true,
        dwellNode: null,
        time: t,
      };
    }
  }
  return { ...sampleByDistance(schedule, schedule.totalLength), s: schedule.totalLength, speed: 0, moving: false, dwellNode: schedule.nodes[schedule.nodes.length - 1], time: t };
}

/** 求领走人到达弧长 s 的时间（用于检查两人时序） */
export function timeAtDistance(schedule, s) {
  const clamped = clamp(s, 0, schedule.totalLength);
  for (const seg of schedule.segments) {
    if (clamped <= seg.sEnd + 1e-9) {
      return seg.startTime + segmentTimeFraction(seg, clamped - seg.sStart) * seg.moveDuration;
    }
  }
  return schedule.totalDuration;
}
