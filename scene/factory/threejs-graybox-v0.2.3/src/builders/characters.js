import * as THREE from 'three';
import { CHARACTERS } from '../config.js';
import { makeGroup, mat } from './utils.js';

/** 生成一个低模占位人物（胶囊/圆锥组合，无面部、无服装、无骨骼） */
function createFigure(cfg) {
  const root = new THREE.Group();
  root.name = `人物_${cfg.name}_${cfg.id}`;
  const body = makeGroup('身体', root);
  const H = cfg.height;
  const isFemale = cfg.form === 'female';

  const mainMat = mat(cfg.color);
  const headMat = mat(cfg.headColor);
  const accentMat = mat(cfg.accentColor);
  const darkMat = mat(0x5d666e);

  const addPart = (parent, geometry, material, name, pos) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    mesh.position.set(...pos);
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // 腿：从地面到髋部，分段可小幅摆动（程序化，非骨骼动画）
  const legLen = H * (isFemale ? 0.44 : 0.46);
  const hipY = legLen;
  const legRadius = isFemale ? 0.065 : 0.070;
  const legs = [];
  for (const side of [-1, 1]) {
    const pivot = makeGroup(side < 0 ? '左腿枢轴' : '右腿枢轴', body);
    pivot.position.set(side * (cfg.hipWidth * 0.28), hipY, 0);
    addPart(
      pivot,
      new THREE.CapsuleGeometry(legRadius, Math.max(0.1, legLen - legRadius * 2), 4, 8),
      darkMat,
      side < 0 ? '左腿' : '右腿',
      [0, -legLen / 2, 0]
    );
    legs.push(pivot);
  }

  // 下半身轮廓：A 为平直腰胯，B 为收腰+微张裙形，使体型一眼可区分
  if (isFemale) {
    const skirt = new THREE.CylinderGeometry(H * 0.115, H * 0.175, H * 0.20, 10);
    addPart(body, skirt, accentMat, '裙形下半身', [0, hipY + H * 0.09, 0]);
  } else {
    addPart(body, new THREE.CapsuleGeometry(H * 0.115, H * 0.07, 4, 10), accentMat, '髋部', [0, hipY + H * 0.03, 0]);
  }

  // 躯干
  const torsoBottom = hipY + H * (isFemale ? 0.17 : 0.06);
  const torsoTop = H * 0.825;
  const torsoHeight = Math.max(0.25, torsoTop - torsoBottom);
  const torsoR = cfg.shoulderWidth * (isFemale ? 0.34 : 0.38);
  addPart(
    body,
    new THREE.CapsuleGeometry(torsoR, Math.max(0.08, torsoHeight - torsoR * 2), 4, 10),
    mainMat,
    '躯干',
    [0, (torsoBottom + torsoTop) / 2, 0]
  );

  // 肩部横块，强化肩宽差异（A 较宽、B 较窄）
  addPart(body, new THREE.BoxGeometry(cfg.shoulderWidth, 0.10, 0.15), mainMat, '肩部', [0, torsoTop - 0.04, 0]);

  // 手臂：可绕肩摆动
  const armLen = H * (isFemale ? 0.30 : 0.32);
  const armR = isFemale ? 0.048 : 0.056;
  const arms = [];
  for (const side of [-1, 1]) {
    const pivot = makeGroup(side < 0 ? '左臂枢轴' : '右臂枢轴', body);
    pivot.position.set(side * (cfg.shoulderWidth / 2 + 0.01), torsoTop - 0.05, 0);
    addPart(
      pivot,
      new THREE.CapsuleGeometry(armR, Math.max(0.08, armLen - armR * 2), 4, 8),
      mainMat,
      side < 0 ? '左臂' : '右臂',
      [0, -armLen / 2, 0]
    );
    arms.push(pivot);
  }

  // 颈 + 头（低多面体，无五官）
  const headR = H * 0.068;
  const headY = H - headR - 0.02;
  addPart(body, new THREE.CylinderGeometry(0.045, 0.05, 0.07, 8), headMat, '颈部', [0, headY - headR - 0.03, 0]);
  addPart(body, new THREE.IcosahedronGeometry(headR, 1), headMat, '头部占位', [0, headY, 0]);

  // 朝向标识：A 胸前深灰领口块；B 后脑低模发束（同时区分正背面与身份）
  if (isFemale) {
    addPart(body, new THREE.ConeGeometry(0.085, 0.24, 6), accentMat, '后脑发束占位', [0, headY - 0.04, -headR - 0.05]);
    addPart(body, new THREE.BoxGeometry(0.16, 0.10, 0.28), headMat, '头顶发片占位', [0, headY + headR * 0.55, -0.03]);
  } else {
    addPart(body, new THREE.BoxGeometry(0.18, 0.08, 0.04), accentMat, '领口标识', [0, torsoTop - 0.06, torsoR * 0.85]);
  }

  // 脚底定位圆环：标示占位胶囊半径，方便检查与设备净空
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(cfg.radius - 0.025, cfg.radius, 24),
    new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.012;
  ring.name = '净空脚环';
  root.add(ring);

  return { cfg, root, body, legs, arms, ring };
}

/** 构建两个人物并加入场景 */
export function buildCharacters(scene) {
  const group = makeGroup('08_人物占位', scene);
  const rigs = {
    A: createFigure(CHARACTERS.A),
    B: createFigure(CHARACTERS.B),
  };
  group.add(rigs.A.root);
  group.add(rigs.B.root);

  /**
   * v0.2.1：新增 point（右臂指向设备，0..1）与 lean（上身前倾预留，0..1）两个通用权重。
   * 指向为纯视觉姿态，不改变胶囊半径与碰撞体；两权重默认 0，完全兼容 v0.2 调用。
   */
  function setPose(id, { x, y = 0, z, heading = 0, phase = 0, speedFactor = 0, point = 0, lean = 0 }) {
    const rig = rigs[id];
    if (!rig) return;
    rig.root.position.set(x, y, z);
    rig.root.rotation.y = heading;
    const swing = ANIM_SCALE * speedFactor * Math.sin(phase);
    const p = Math.max(0, Math.min(1, point || 0));
    const l = Math.max(0, Math.min(1, lean || 0));
    rig.legs[0].rotation.x = swing;
    rig.legs[1].rotation.x = -swing;
    rig.arms[0].rotation.x = -swing * 0.7;
    // 右臂：行走小幅摆动与停留指向按权重混合（负 X 旋转 = 向身体前方 +Z 抬起）
    rig.arms[1].rotation.x = swing * 0.7 * (1 - p) + (-1.22) * p;
    rig.arms[1].rotation.z = -0.18 * p;
    rig.body.position.y = 0.014 * speedFactor * Math.abs(Math.sin(phase)) - 0.02 * l;
    rig.body.rotation.x = 0.025 * speedFactor + 0.06 * p + 0.18 * l;
  }

  return { group, rigs, setPose };
}

const ANIM_SCALE = 0.42; // 弧度上限，保持灰模克制
