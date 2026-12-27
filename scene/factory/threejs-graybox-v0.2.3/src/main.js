import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAMERA_PRESETS, COLLISION, CHARACTERS } from './config.js';
import { buildStructure } from './builders/structure.js';
import { buildEntrance } from './builders/entrance.js';
import { buildProductionLine } from './builders/productionLine.js';
import { buildObservation } from './builders/observation.js';
import { buildAnalysis } from './builders/analysis.js';
import { buildLighting } from './builders/lighting.js';
import { buildLabels } from './builders/labels.js';
import { buildCharacters } from './builders/characters.js';
import { buildObstacles, nearestObstacle, clampCameraPosition, segmentBlocked } from './animation/obstacles.js';
import { WalkController } from './animation/walkController.js';
import { CameraDirector } from './animation/cameraDirector.js';
import { bindTimelineHud } from './ui/timelineHud.js';

const params = new URLSearchParams(location.search);
const viewport = document.getElementById('viewport');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
viewport.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeef1f4);
scene.name = '第一期视频车间灰模_v0.2.3';

const camera = new THREE.PerspectiveCamera(52, 16 / 9, 0.1, 150);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enablePan = true;
controls.enableZoom = true;
controls.minDistance = 2.5;
controls.maxDistance = 48;
controls.minPolarAngle = 0.04;
controls.maxPolarAngle = Math.PI * 0.495;
controls.screenSpacePanning = true;

// --- 组装各独立分组（完全沿用 v0.1） ---
const { ceilingGroup } = buildStructure(scene);
buildEntrance(scene);
buildProductionLine(scene);
buildObservation(scene);
buildAnalysis(scene);
buildLighting(scene);
const labelsGroup = buildLabels(scene);
const characters = buildCharacters(scene);
const obstacles = buildObstacles();

// --- v0.2 行走控制器与镜头导演 ---
const walk = new WalkController(characters);
const director = new CameraDirector(camera, controls, obstacles);

// --- v0.1 视角切换（带平滑过渡） ---
let tween = null;
let currentViewKey = null;
function syncCeilingButton() {
  const btn = document.getElementById('toggle-ceiling');
  if (!btn) return;
  btn.classList.toggle('active', !ceilingGroup.visible);
  btn.textContent = ceilingGroup.visible ? '天花板：显示' : '天花板：隐藏';
}
function applyPreset(key, instant = false) {
  const p = CAMERA_PRESETS[key];
  if (!p) return;
  currentViewKey = key;
  // 俯瞰总览自动隐藏顶梁，方便看清平面布局；其他视角恢复天花板
  ceilingGroup.visible = key !== 'overview';
  syncCeilingButton();
  if (Math.abs(camera.fov - 52) > 1e-4) { camera.fov = 52; camera.updateProjectionMatrix(); }
  const toPos = new THREE.Vector3(...p.position);
  const toTarget = new THREE.Vector3(...p.target);
  if (instant) {
    camera.position.copy(toPos);
    controls.target.copy(toTarget);
    controls.update();
    tween = null;
  } else {
    tween = {
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos,
      toTarget,
      t: 0,
    };
  }
  document.querySelectorAll('[data-view]').forEach(b => {
    b.classList.toggle('active', b.dataset.view === key);
  });
  const badge = document.getElementById('camera-name');
  if (badge) badge.textContent = p.name;
}

/** 同步右上角区域标签按钮状态 */
function setLabels(v) {
  labelsGroup.visible = !!v;
  const btn = document.getElementById('toggle-labels');
  if (btn) {
    btn.classList.toggle('active', labelsGroup.visible);
    btn.textContent = labelsGroup.visible ? '区域标签：显示' : '区域标签：隐藏';
  }
}

// HUD 绑定（v0.1 视角与开关）
document.querySelectorAll('[data-view]').forEach(btn => {
  btn.addEventListener('click', () => {
    // 点击 v0.1 自由观察预设时退出动画预览，保留原有全部视角功能
    director.setFreeMode(true);
    walk.pause();
    applyPreset(btn.dataset.view);
    hud?.updateButtons();
  });
});
document.getElementById('toggle-ceiling')?.addEventListener('click', () => {
  ceilingGroup.visible = !ceilingGroup.visible;
  syncCeilingButton();
});
document.getElementById('toggle-labels')?.addEventListener('click', (e) => {
  labelsGroup.visible = !labelsGroup.visible;
  e.currentTarget.classList.toggle('active', labelsGroup.visible);
  e.currentTarget.textContent = labelsGroup.visible ? '区域标签：显示' : '区域标签：隐藏';
});

// --- v0.2 时间轴 HUD 与初始状态 ---
const hud = bindTimelineHud({
  walk,
  director,
  onModeChange: (free) => {
    currentViewKey = free ? '__free__' : '__director__';
    const badge = document.getElementById('camera-name');
    if (badge) badge.textContent = free ? '自由观察（鼠标控制）' : '动画镜头导演';
  },
});

if (params.get('speed')) walk.setSpeed(Number(params.get('speed')));
const speedEl = document.getElementById('speed');
if (speedEl) {
  speedEl.value = String(walk.speedMultiplier);
  const v = document.getElementById('speed-val');
  if (v) v.textContent = `${walk.speedMultiplier.toFixed(2)}×`;
}
if (params.get('labels') === '0' || (params.get('autoplay') === '1' && params.get('labels') !== '1')) setLabels(false);
if (params.get('hud') === '0') document.body.classList.add('hud-hidden');

if (params.has('view') && CAMERA_PRESETS[params.get('view')]) {
  director.setFreeMode(true);
  applyPreset(params.get('view'), true);
  hud.updateButtons();
} else {
  const t0 = params.has('t') ? Number(params.get('t')) : 0;
  walk.seek(t0, true);
  if (params.get('shot')) director.setShot(Number(params.get('shot')));
  director.seek(walk.computeState(walk.time, 10, true));
  currentViewKey = '__director__';
  const badge = document.getElementById('camera-name');
  if (badge) badge.textContent = '动画镜头导演';
  if (params.get('autoplay') === '1') walk.play();
}

// --- 保持 16:9 视口尺寸 ---
function resize() {
  const width = viewport.clientWidth;
  const height = viewport.clientHeight;
  if (width === 0 || height === 0) return;
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(viewport);
resize();

// --- 渲染循环 ---
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.08, clock.getDelta());
  const state = walk.update(dt);
  if (!director.freeMode) {
    director.update(dt, state);
    tween = null;
  } else if (tween) {
    tween.t = Math.min(1, tween.t + 0.055);
    const k = 1 - Math.pow(1 - tween.t, 3);
    camera.position.lerpVectors(tween.fromPos, tween.toPos, k);
    controls.target.lerpVectors(tween.fromTarget, tween.toTarget, k);
    if (tween.t >= 1) tween = null;
  }
  controls.update();
  hud.sync(state);
  renderer.render(scene, camera);
}
animate();

/** 运行时确定性净空自检（与 Node 校验脚本使用同一套 AABB） */
function validateClearance() {
  const buf = COLLISION.characterRadius + COLLISION.safetyMargin;
  const camBuf = COLLISION.cameraRadius + COLLISION.cameraMargin;
  const state = walk.computeState(walk.time, 10, true);
  const a = nearestObstacle(state.a.x, state.a.z, obstacles, buf);
  const b = nearestObstacle(state.b.x, state.b.z, obstacles, buf);
  const cam = clampCameraPosition([camera.position.x, camera.position.y, camera.position.z], obstacles, camBuf);
  const shot = director.shotAtTime(state.time);
  const target = director.rigPose(shot, state).target;
  const los = segmentBlocked([camera.position.x, camera.position.y, camera.position.z], target, obstacles);
  return {
    buffer: buf,
    a: { gap: a.gap, nearest: a.obstacle?.name ?? null },
    b: { gap: b.gap, nearest: b.obstacle?.name ?? null },
    separation: state.separation,
    minSeparation: COLLISION.minPairDistance,
    cameraMovedByClamp: Math.hypot(cam[0] - camera.position.x, cam[2] - camera.position.z) > 1e-4,
    lineOfSightBlockedBy: los?.name ?? null,
    pass: a.gap >= 0 && b.gap >= 0 && state.separation >= COLLISION.minPairDistance && !los,
  };
}

// 兼容 v0.1 自动化接口
window.__graybox = {
  ready: true,
  scene, camera, controls,
  setView: (key, instant = true) => { director.setFreeMode(true); applyPreset(key, instant); },
  setCeiling: (v) => { ceilingGroup.visible = !!v; syncCeilingButton(); },
  setLabels,
  groups: () => scene.children.map(c => c.name),
};

// v0.2 确定性 API（供截图 / 录屏 / 手动调参）
window.__grayboxV2 = {
  ready: true,
  scene, camera, controls,
  walk, director, characters, obstacles,
  schedule: walk.schedule,
  play: () => { director.setFreeMode(false); walk.play(); hud.updateButtons(); },
  pause: () => { walk.pause(); hud.updateButtons(); },
  restart: () => { hud.restart(); },
  setSpeed: (v) => { walk.setSpeed(v); const el = document.getElementById('speed'); if (el) el.value = String(v); const lbl = document.getElementById('speed-val'); if (lbl) lbl.textContent = `${v.toFixed(2)}×`; },
  setShot: (n, { seek = true } = {}) => {
    const shot = director.setShot(n);
    if (seek) { walk.seek(shot.start + 0.02, true); director.seek(walk.computeState(walk.time, 10, true)); }
    hud.updateButtons();
    return shot;
  },
  clearShotOverride: () => director.clearShotOverride(),
  setFreeMode: (v) => hud.setFreeMode(v),
  setProgress: (p) => hud.setProgress(Math.max(0, Math.min(1, p)) * walk.duration),
  setTime: (t) => hud.setProgress(t),
  setView: (key, instant = true) => { director.setFreeMode(true); applyPreset(key, instant); hud.updateButtons(); },
  setCeiling: (v) => { ceilingGroup.visible = !!v; syncCeilingButton(); },
  setLabels,
  setCameraOffset: (v) => { director.setManualOffset(v); },
  setTargetOffset: (v) => { director.setManualTargetOffset(v); },
  validateClearance,
  getState: () => {
    const st = walk.computeState(walk.time, 10, true);
    const shot = director.shotAtTime(st.time);
    return {
      time: st.time, duration: walk.duration, progress: st.progress,
      playing: walk.playing, freeMode: director.freeMode,
      shot: shot.id,
      shotName: shot.name,
      overrideShot: director.shotOverride,
      node: st.a.node ? { id: st.a.node.id, label: st.a.node.label } : null,
      speed: walk.speedMultiplier,
      a: { x: st.a.x, y: st.a.y, z: st.a.z, heading: st.a.heading, point: st.a.point, stance: st.a.stance },
      b: { x: st.b.x, y: st.b.y, z: st.b.z, heading: st.b.heading, point: st.b.point, stance: st.b.stance },
      separation: st.separation,
      ceilingVisible: ceilingGroup.visible,
      labelsVisible: labelsGroup.visible,
      viewPreset: currentViewKey,
      characters: { A: CHARACTERS.A.height, B: CHARACTERS.B.height },
      clearance: validateClearance(),
    };
  },
};
