/**
 * 镜头导演：四个预设镜头按进度自动切换，平滑跟随两人中点；
 * 每次切换用 smoothstep 过渡 + 指数平滑，机位做 AABB 净空修正，不穿墙、不穿设备、不跳变。
 */
import * as THREE from 'three';
import { SHOT_PRESETS, ANIMATION, COLLISION } from '../config.js';
import { clampCameraPosition } from './obstacles.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smoothstep = (u) => { const t = clamp(u, 0, 1); return t * t * (3 - 2 * t); };
const cubicBezier = (pts, u) => {
  const v = 1 - u;
  return [0, 1, 2].map((i) =>
    v * v * v * pts[0][i] + 3 * v * v * u * pts[1][i] + 3 * v * u * u * pts[2][i] + u * u * u * pts[3][i]
  );
};

export class CameraDirector {
  constructor(camera, controls, obstacles) {
    this.camera = camera;
    this.controls = controls;
    this.obstacles = obstacles;
    this.shots = SHOT_PRESETS;
    this.freeMode = false;
    this.shotOverride = null;      // 手动锁定镜头编号（1..4），null=按时间自动切换
    this.activeShotId = SHOT_PRESETS[0].id;
    this.manualOffset = [0, 0, 0];
    this.manualTargetOffset = [0, 0, 0];
    this.blend = null;
    this.lastPos = new THREE.Vector3();
    this.lastTarget = new THREE.Vector3();
  }

  shotById(id) { return this.shots.find((s) => s.id === id) || this.shots[0]; }
  shotAtTime(t) {
    if (this.shotOverride !== null) return this.shotById(this.shotOverride);
    return this.shots.find((s) => t >= s.start && t < s.end) || this.shots[this.shots.length - 1];
  }

  setFreeMode(on) {
    this.freeMode = !!on;
    this.controls.enabled = !this.freeMode;
    if (this.freeMode) this.blend = null;
  }

  setShot(id, { seekTime = null } = {}) {
    const shot = this.shotById(id);
    this.shotOverride = shot.id;
    this.beginBlend(shot.id);
    return seekTime;
  }

  clearShotOverride() {
    this.shotOverride = null;
    this.beginBlend(this.activeShotId);
  }

  setManualOffset(vec) { this.manualOffset = [...vec]; }
  setManualTargetOffset(vec) { this.manualTargetOffset = [...vec]; }

  beginBlend(nextId) {
    if (nextId === this.activeShotId || this.freeMode) {
      this.activeShotId = nextId;
      return;
    }
    this.blend = {
      fromPos: this.camera.position.clone(),
      fromTarget: this.controls.target.clone(),
      t: 0,
    };
    this.activeShotId = nextId;
  }

  /** 由当前人物状态计算某镜头的理想机位与目标点 */
  rigPose(shot, state) {
    const midX = (state.a.x + state.b.x) / 2;
    const midZ = (state.a.z + state.b.z) / 2;
    const f = clamp((state.time - shot.start) / Math.max(0.001, shot.end - shot.start), 0, 1);
    const k = smoothstep(f);
    // v0.2.3：镜头01采用方案B（门外起步）的三次贝塞尔绝对机位/目标路径，保证穿门与全程构图稳定
    let rawPos, target, fov;
    if (shot.path) {
      rawPos = cubicBezier(shot.path.pos, k).map((v, i) => v + this.manualOffset[i]);
      target = cubicBezier(shot.path.target, k).map((v, i) => v + this.manualTargetOffset[i]);
      fov = (shot.fov ?? 52) + (shot.fovDrift ?? 0) * k;
    } else {
      rawPos = [
        midX + shot.offset[0] + shot.drift[0] * k + this.manualOffset[0],
        shot.offset[1] + shot.drift[1] * k + this.manualOffset[1],
        midZ + shot.offset[2] + shot.drift[2] * k + this.manualOffset[2],
      ];
      // 可选 targetDrift：让镜头目标随镜头进度向前瞻纵深平滑推移
      const td = shot.targetDrift || [0, 0, 0];
      target = [
        midX + shot.targetOffset[0] + td[0] * k + this.manualTargetOffset[0],
        1.15 + shot.targetOffset[1] + td[1] * k + this.manualTargetOffset[1],
        midZ + shot.targetOffset[2] + td[2] * k + this.manualTargetOffset[2],
      ];
      fov = (shot.fov ?? 52) + (shot.fovDrift ?? 0) * k;
    }
    const pos = clampCameraPosition(rawPos, this.obstacles, COLLISION.cameraRadius + COLLISION.cameraMargin);
    return { pos, target, fov };
  }

  /** 确定性定位（截图/录屏脚本调用）：按当前时间套用镜头，并解析复现切镜后的 1s 平滑过渡 */
  seek(state) {
    const shot = this.shotAtTime(state.time);
    this.activeShotId = shot.id;
    this.blend = null;
    if (this.freeMode) return shot;
    let { pos, target, fov } = this.rigPose(shot, state);
    const since = state.time - shot.start;
    if (this.shotOverride === null && shot.start > 0 && since < ANIMATION.shotBlendSeconds) {
      const idx = this.shots.findIndex((s) => s.id === shot.id);
      const prev = idx > 0 ? this.shots[idx - 1] : null;
      if (prev) {
        const from = this.rigPose(prev, state);
        const k = smoothstep(since / ANIMATION.shotBlendSeconds);
        pos = pos.map((v, i) => from.pos[i] + (v - from.pos[i]) * k);
        target = target.map((v, i) => from.target[i] + (v - from.target[i]) * k);
        pos = clampCameraPosition(pos, this.obstacles, COLLISION.cameraRadius + COLLISION.cameraMargin);
      }
    }
    this.camera.position.set(...pos);
    this.controls.target.set(...target);
    if (Math.abs(this.camera.fov - fov) > 1e-4) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.controls.update();
    this.lastPos.copy(this.camera.position);
    this.lastTarget.copy(this.controls.target);
    return shot;
  }

  /** 每帧更新；dt 为真实帧间隔秒 */
  update(dt, state) {
    const shot = this.shotAtTime(state.time);
    if (shot.id !== this.activeShotId) this.beginBlend(shot.id);
    if (this.freeMode) return shot;

    const { pos, target, fov } = this.rigPose(shot, state);
    const desiredPos = new THREE.Vector3(...pos);
    const desiredTarget = new THREE.Vector3(...target);

    if (this.blend) {
      this.blend.t = Math.min(1, this.blend.t + dt / Math.max(0.05, ANIMATION.shotBlendSeconds));
      const k = smoothstep(this.blend.t);
      desiredPos.lerpVectors(this.blend.fromPos, desiredPos, k);
      desiredTarget.lerpVectors(this.blend.fromTarget, desiredTarget, k);
      if (this.blend.t >= 1) this.blend = null;
    }

    // 指数平滑吸收采样抖动，保持镜头呼吸感
    const alpha = 1 - Math.exp(-dt * 11);
    this.camera.position.lerp(desiredPos, alpha);
    this.controls.target.lerp(desiredTarget, alpha);
    if (Math.abs(this.camera.fov - fov) > 1e-3) {
      this.camera.fov += (fov - this.camera.fov) * alpha;
      this.camera.updateProjectionMatrix();
    }
    const safe = clampCameraPosition(
      [this.camera.position.x, this.camera.position.y, this.camera.position.z],
      this.obstacles,
      COLLISION.cameraRadius + COLLISION.cameraMargin
    );
    this.camera.position.set(...safe);
    this.controls.update();
    return shot;
  }
}
