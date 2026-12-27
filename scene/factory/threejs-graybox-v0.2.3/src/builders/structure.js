import * as THREE from 'three';
import { HALL, ENTRANCE, AISLE, MEZZANINE, STRUCTURE, COLORS } from '../config.js';
import { addBox, addCylinder, makeGroup, mat } from './utils.js';

/** 建筑外壳：地面、墙体、窗、天花板、夹层、通道标线、横幅占位 */
export function buildStructure(scene) {
  const root = makeGroup('01_建筑结构', scene);
  const floorG = makeGroup('地面', root);
  const wallsG = makeGroup('墙体与门窗', root);
  const ceilingG = makeGroup('天花板与天窗', root);
  const aisleMarkG = makeGroup('通道标线', root);
  const mezzG = makeGroup('右侧夹层', root);
  const bannerG = makeGroup('悬挂横幅占位', root);

  const t = HALL.wallThickness;
  const w = HALL.width;
  const d = HALL.depth;
  const h = HALL.height;
  const cx = (HALL.xMin + HALL.xMax) / 2;
  const cz = (HALL.zMin + HALL.zMax) / 2;

  // --- 地面 ---
  addBox(floorG, {
    name: '车间地面',
    size: [w, 0.12, d],
    pos: [cx, -0.06, cz],
    color: COLORS.floor,
    receiveShadow: true,
  });

  // --- 后墙 z = zMin（带大窗带） ---
  const bw = STRUCTURE.backWindow;
  addBox(wallsG, { name: '后墙-窗下', size: [w, bw.yMin, t], pos: [cx, bw.yMin / 2, HALL.zMin], color: COLORS.wall, edge: true });
  addBox(wallsG, { name: '后墙-窗上', size: [w, h - bw.yMax, t], pos: [cx, (h + bw.yMax) / 2, HALL.zMin], color: COLORS.wall });
  addBox(wallsG, { name: '后墙-左垛', size: [HALL.xMin - bw.xMin + w / 2, bw.yMax - bw.yMin, t], pos: [(HALL.xMin + bw.xMin) / 2, (bw.yMin + bw.yMax) / 2, HALL.zMin], color: COLORS.wall });
  addBox(wallsG, { name: '后墙-右垛', size: [HALL.xMax - bw.xMax, bw.yMax - bw.yMin, t], pos: [(HALL.xMax + bw.xMax) / 2, (bw.yMin + bw.yMax) / 2, HALL.zMin], color: COLORS.wall });
  addBox(wallsG, {
    name: '后墙-玻璃带',
    size: [bw.xMax - bw.xMin, bw.yMax - bw.yMin, 0.04],
    pos: [(bw.xMin + bw.xMax) / 2, (bw.yMin + bw.yMax) / 2, HALL.zMin],
    material: mat(COLORS.glass, { transparent: true, opacity: 0.55 }),
  });
  for (let i = 0; i <= bw.cols; i++) {
    const x = bw.xMin + (bw.xMax - bw.xMin) * (i / bw.cols);
    addBox(wallsG, { name: `后墙-竖梃${i}`, size: [0.09, bw.yMax - bw.yMin, 0.12], pos: [x, (bw.yMin + bw.yMax) / 2, HALL.zMin], color: COLORS.frame });
  }
  addBox(wallsG, { name: '后墙-横梃', size: [bw.xMax - bw.xMin, 0.09, 0.12], pos: [(bw.xMin + bw.xMax) / 2, (bw.yMin + bw.yMax) / 2, HALL.zMin], color: COLORS.frame });

  // --- 前墙 z = zMax（留车间入口开口） ---
  const openMin = ENTRANCE.xCenter - ENTRANCE.width / 2;
  const openMax = ENTRANCE.xCenter + ENTRANCE.width / 2;
  addBox(wallsG, { name: '前墙-左段', size: [openMin - HALL.xMin, h, t], pos: [(HALL.xMin + openMin) / 2, h / 2, HALL.zMax], color: COLORS.wall, edge: true });
  addBox(wallsG, { name: '前墙-右段', size: [HALL.xMax - openMax, h, t], pos: [(HALL.xMax + openMax) / 2, h / 2, HALL.zMax], color: COLORS.wall, edge: true });
  addBox(wallsG, { name: '前墙-入口过梁', size: [ENTRANCE.width, h - ENTRANCE.height, t], pos: [ENTRANCE.xCenter, (h + ENTRANCE.height) / 2, HALL.zMax], color: COLORS.wall });
  // 入口门框
  addBox(wallsG, { name: '入口门框-左', size: [0.16, ENTRANCE.height, 0.36], pos: [openMin, ENTRANCE.height / 2, HALL.zMax], color: COLORS.frame, edge: true });
  addBox(wallsG, { name: '入口门框-右', size: [0.16, ENTRANCE.height, 0.36], pos: [openMax, ENTRANCE.height / 2, HALL.zMax], color: COLORS.frame, edge: true });
  addBox(wallsG, { name: '入口门框-顶', size: [ENTRANCE.width, 0.18, 0.36], pos: [ENTRANCE.xCenter, ENTRANCE.height, HALL.zMax], color: COLORS.frame });

  // --- 左墙 x = xMin（高窗带） ---
  const lw = STRUCTURE.leftWindow;
  addBox(wallsG, { name: '左墙-窗下', size: [t, lw.yMin, d], pos: [HALL.xMin, lw.yMin / 2, cz], color: COLORS.wall, edge: true });
  addBox(wallsG, { name: '左墙-窗上', size: [t, h - lw.yMax, d], pos: [HALL.xMin, (h + lw.yMax) / 2, cz], color: COLORS.wall });
  addBox(wallsG, { name: '左墙-前垛', size: [t, lw.yMax - lw.yMin, HALL.zMax - lw.zMax], pos: [HALL.xMin, (lw.yMin + lw.yMax) / 2, (HALL.zMax + lw.zMax) / 2], color: COLORS.wall });
  addBox(wallsG, { name: '左墙-后垛', size: [t, lw.yMax - lw.yMin, lw.zMin - HALL.zMin], pos: [HALL.xMin, (lw.yMin + lw.yMax) / 2, (HALL.zMin + lw.zMin) / 2], color: COLORS.wall });
  addBox(wallsG, {
    name: '左墙-玻璃带',
    size: [0.04, lw.yMax - lw.yMin, lw.zMax - lw.zMin],
    pos: [HALL.xMin, (lw.yMin + lw.yMax) / 2, (lw.zMin + lw.zMax) / 2],
    material: mat(COLORS.glass, { transparent: true, opacity: 0.5 }),
  });
  for (let i = 0; i <= lw.cols; i++) {
    const z = lw.zMin + (lw.zMax - lw.zMin) * (i / lw.cols);
    addBox(wallsG, { name: `左墙-竖梃${i}`, size: [0.12, lw.yMax - lw.yMin, 0.09], pos: [HALL.xMin, (lw.yMin + lw.yMax) / 2, z], color: COLORS.frame });
  }

  // --- 右墙 x = xMax（高窗带） ---
  const rw = STRUCTURE.rightWindow;
  addBox(wallsG, { name: '右墙-窗下', size: [t, rw.yMin, d], pos: [HALL.xMax, rw.yMin / 2, cz], color: COLORS.wall, edge: true });
  addBox(wallsG, { name: '右墙-窗上', size: [t, h - rw.yMax, d], pos: [HALL.xMax, (h + rw.yMax) / 2, cz], color: COLORS.wall });
  addBox(wallsG, { name: '右墙-前垛', size: [t, rw.yMax - rw.yMin, HALL.zMax - rw.zMax], pos: [HALL.xMax, (rw.yMin + rw.yMax) / 2, (HALL.zMax + rw.zMax) / 2], color: COLORS.wall });
  addBox(wallsG, { name: '右墙-后垛', size: [t, rw.yMax - rw.yMin, rw.zMin - HALL.zMin], pos: [HALL.xMax, (rw.yMin + rw.yMax) / 2, (HALL.zMin + rw.zMin) / 2], color: COLORS.wall });
  addBox(wallsG, {
    name: '右墙-玻璃带',
    size: [0.04, rw.yMax - rw.yMin, rw.zMax - rw.zMin],
    pos: [HALL.xMax, (rw.yMin + rw.yMax) / 2, (rw.zMin + rw.zMax) / 2],
    material: mat(COLORS.glass, { transparent: true, opacity: 0.45 }),
  });
  for (let i = 0; i <= rw.cols; i++) {
    const z = rw.zMin + (rw.zMax - rw.zMin) * (i / rw.cols);
    addBox(wallsG, { name: `右墙-竖梃${i}`, size: [0.12, rw.yMax - rw.yMin, 0.09], pos: [HALL.xMax, (rw.yMin + rw.yMax) / 2, z], color: COLORS.frame });
  }

  // --- 天花板（单面平面 + BackSide：从室内可见，从上方俯瞰时自动透视，方便自由观察） ---
  const roofMat = mat(COLORS.ceiling, { side: THREE.BackSide });
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(w, d), roofMat);
  roof.rotation.x = -Math.PI / 2; // 法线朝上：从室内看到背面，从上方透视
  roof.position.set(cx, h, cz);
  roof.name = '屋顶板-背面可见';
  ceilingG.add(roof);
  // 天窗：亮色单面面板，同样从上方透视
  STRUCTURE.skylights.forEach((s, i) => {
    const sky = new THREE.Mesh(
      new THREE.PlaneGeometry(s.w, s.d),
      mat(COLORS.skylight, { side: THREE.BackSide, emissive: 0x2b3740 })
    );
    sky.rotation.x = -Math.PI / 2;
    sky.position.set(s.x, h - 0.05, s.z);
    sky.name = `天窗${i + 1}`;
    ceilingG.add(sky);
  });
  // 顶梁
  for (let x = HALL.xMin + 2; x <= HALL.xMax - 2; x += 4) {
    addBox(ceilingG, { name: `纵梁_${x.toFixed(0)}`, size: [0.22, 0.34, d], pos: [x, h - 0.24, cz], color: COLORS.beam });
  }
  for (let z = HALL.zMin + 3; z <= HALL.zMax - 2; z += 4.5) {
    addBox(ceilingG, { name: `横梁_${z.toFixed(1)}`, size: [w, 0.26, 0.2], pos: [cx, h - 0.2, z], color: COLORS.beam });
  }
  // 结构立柱（沿两侧墙内侧）
  for (const z of [-11, -5, 1, 7]) {
    addBox(ceilingG, { name: `左柱_${z}`, size: [0.42, h, 0.42], pos: [HALL.xMin + 0.45, h / 2, z], color: COLORS.beam, edge: true });
    addBox(ceilingG, { name: `右柱_${z}`, size: [0.42, h, 0.42], pos: [HALL.xMax - 0.45, h / 2, z], color: COLORS.beam, edge: true });
  }

  // --- 主通道地面安全线（3.4 m 宽，供两人并排行走） ---
  const lineLen = AISLE.zMax - AISLE.zMin;
  const lineZ = (AISLE.zMin + AISLE.zMax) / 2;
  addBox(aisleMarkG, { name: '主通道左边线', size: [0.08, 0.012, lineLen], pos: [AISLE.xMin, 0.008, lineZ], color: COLORS.safetyLine });
  addBox(aisleMarkG, { name: '主通道右边线', size: [0.08, 0.012, lineLen], pos: [AISLE.xMax, 0.008, lineZ], color: COLORS.safetyLine });
  // 入口到通道的引导线
  addBox(aisleMarkG, { name: '入口引导线', size: [ENTRANCE.width - 0.4, 0.012, 0.08], pos: [ENTRANCE.xCenter, 0.008, HALL.zMax - 0.6], color: COLORS.safetyLine });
  // 生产线外侧安全线
  addBox(aisleMarkG, { name: '生产线外侧安全线', size: [0.08, 0.012, 17.5], pos: [6.6, 0.008, -3.0], color: COLORS.safetyLine });

  // --- 悬挂横幅占位（呼应参考图，不做文字贴图） ---
  const bn = STRUCTURE.banner;
  addBox(bannerG, { name: '横幅', size: [bn.w, bn.h, 0.06], pos: [bn.x, bn.y, bn.z], material: mat(COLORS.accentPanel, { side: THREE.DoubleSide }), edge: true });
  addCylinder(bannerG, { name: '横幅吊杆-左', radius: 0.02, height: h - bn.y - bn.h / 2, pos: [bn.x - bn.w / 2 + 0.5, (h + bn.y + bn.h / 2) / 2, bn.z], color: COLORS.frame });
  addCylinder(bannerG, { name: '横幅吊杆-右', radius: 0.02, height: h - bn.y - bn.h / 2, pos: [bn.x + bn.w / 2 - 0.5, (h + bn.y + bn.h / 2) / 2, bn.z], color: COLORS.frame });

  // --- 右侧夹层（简化） ---
  const mz = MEZZANINE;
  const mzW = mz.xMax - mz.xMin;
  const mzD = mz.zMax - mz.zMin;
  const mzCx = (mz.xMin + mz.xMax) / 2;
  const mzCz = (mz.zMin + mz.zMax) / 2;
  addBox(mezzG, { name: '夹层楼板', size: [mzW, mz.slabThickness, mzD], pos: [mzCx, mz.y, mzCz], color: COLORS.beam, edge: true });
  for (const z of [mz.zMin + 1, -4, 3]) {
    addBox(mezzG, { name: `夹层立柱_${z}`, size: [0.24, mz.y, 0.24], pos: [mz.xMin + 0.2, mz.y / 2, z], color: COLORS.frame });
  }
  // 栏杆
  const railH = 1.05;
  addBox(mezzG, { name: '夹层扶手', size: [0.06, 0.06, mzD], pos: [mz.xMin, mz.y + railH, mzCz], color: COLORS.safetyLine });
  addBox(mezzG, { name: '夹层中横杆', size: [0.05, 0.05, mzD], pos: [mz.xMin, mz.y + railH / 2, mzCz], color: COLORS.safetyLine });
  for (let z = mz.zMin; z <= mz.zMax + 0.01; z += 1.5) {
    addBox(mezzG, { name: `夹层栏杆柱_${z.toFixed(1)}`, size: [0.05, railH, 0.05], pos: [mz.xMin, mz.y + railH / 2, z], color: COLORS.frame });
  }

  return { root, ceilingGroup: ceilingG };
}
