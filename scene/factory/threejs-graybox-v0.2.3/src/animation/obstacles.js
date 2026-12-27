/**
 * 2D 净空校验（AABB）：把 v0.1 全部墙体、隔断、立柱、设备、桌台与护栏按实际几何转成平面障碍。
 * 尺寸严格来自 v0.1 src/config.js 与 src/builders/*.js，未改动任何车间布局。
 * 纯 JS，可在浏览器与 Node 中直接运行。
 */
import { HALL, ENTRANCE, AISLE, PRODUCTION_LINE as PL, OBSERVATION as O, ANALYSIS as A, MEZZANINE, STRUCTURE, COLLISION } from '../config.js';

const box = (name, minX, maxX, minZ, maxZ, minY = 0, maxY = HALL.height, category = 'solid') => ({
  name, minX, maxX, minZ, maxZ, minY, maxY, category,
});

/** 构建静态障碍列表（按 v0.1 几何 1:1 推导） */
export function buildObstacles() {
  const t = HALL.wallThickness;
  const list = [];

  // --- 墙体与门窗 ---
  list.push(box('后墙', HALL.xMin, HALL.xMax, HALL.zMin - t / 2, HALL.zMin + t / 2));
  const openMin = ENTRANCE.xCenter - ENTRANCE.width / 2;
  const openMax = ENTRANCE.xCenter + ENTRANCE.width / 2;
  list.push(box('前墙-左段', HALL.xMin, openMin, HALL.zMax - t / 2, HALL.zMax + t / 2));
  list.push(box('前墙-右段', openMax, HALL.xMax, HALL.zMax - t / 2, HALL.zMax + t / 2));
  list.push(box('前墙-入口过梁', openMin, openMax, HALL.zMax - t / 2, HALL.zMax + t / 2, ENTRANCE.height, HALL.height));
  list.push(box('入口门框-左', openMin - 0.08, openMin + 0.08, HALL.zMax - 0.18, HALL.zMax + 0.18, 0, ENTRANCE.height));
  list.push(box('入口门框-右', openMax - 0.08, openMax + 0.08, HALL.zMax - 0.18, HALL.zMax + 0.18, 0, ENTRANCE.height));
  list.push(box('左墙', HALL.xMin - t / 2, HALL.xMin + t / 2, HALL.zMin, HALL.zMax));
  list.push(box('右墙', HALL.xMax - t / 2, HALL.xMax + t / 2, HALL.zMin, HALL.zMax));

  // 结构柱（沿两侧墙内侧）
  for (const z of [-11, -5, 1, 7]) {
    list.push(box(`左结构柱_${z}`, HALL.xMin + 0.45 - 0.21, HALL.xMin + 0.45 + 0.21, z - 0.21, z + 0.21));
    list.push(box(`右结构柱_${z}`, HALL.xMax - 0.45 - 0.21, HALL.xMax - 0.45 + 0.21, z - 0.21, z + 0.21));
  }

  // --- 入口 ---
  const p = ENTRANCE.pillar;
  list.push(box('入口品牌立柱含底座', p.x - p.w / 2 - 0.08, p.x + p.w / 2 + 0.08, p.z - p.d / 2 - 0.08, p.z + p.d / 2 + 0.08, 0, p.h));
  for (const bx of ENTRANCE.bollardX) {
    list.push(box(`入口防撞柱_${bx}`, bx - 0.145, bx + 0.145, ENTRANCE.bollardZ - 0.145, ENTRANCE.bollardZ + 0.145, 0, 1.05));
  }

  // --- 主生产线 ---
  list.push(box('输送线主体', PL.xCenter - PL.width / 2, PL.xCenter + PL.width / 2, PL.zEnd, PL.zStart, 0, 1.05));
  PL.stationZ.forEach((z, i) => {
    const sn = `工位${i + 1}`;
    list.push(box(`${sn}-设备柜含顶盖`, PL.machineX - 0.88, PL.machineX + 0.88, z - 0.98, z + 0.98, 0, 1.85));
    list.push(box(`${sn}-操作台含屏`, PL.consoleX - 0.575, PL.consoleX + 0.575, z - 0.675, z + 0.675, 0, 1.475));
  });

  // --- 观察工位（平台可踩，护栏与观察台不可穿） ---
  list.push(box('观察通道护栏', O.xMin + 0.08 - 0.03, O.xMin + 0.08 + 0.03, O.zMin + 0.2, O.zMax - 0.2, O.platformHeight, O.platformHeight + 1.0, 'rail'));
  list.push(box('观察台含屏', O.deskX - 0.375, O.deskX + 0.375, O.deskZ - 0.8, O.deskZ + 0.8, O.platformHeight, O.platformHeight + 1.6));

  // --- 分析工作台 ---
  list.push(box('分析区隔断1', A.partitionX - 0.08, A.partitionX + 0.08, A.partitionZMin, A.partitionGapZ[0], 0, A.partitionHeight));
  list.push(box('分析区隔断2', A.partitionX - 0.08, A.partitionX + 0.08, A.partitionGapZ[1], A.partitionZMax, 0, A.partitionHeight));
  list.push(box('分析区后隔断', HALL.xMin, A.partitionX, A.zMin - 0.08, A.zMin + 0.08, 0, A.partitionHeight));
  const tb = A.table;
  list.push(box('分析工作台含双屏', tb.x - tb.w / 2, tb.x + tb.w / 2, tb.z - tb.d / 2, tb.z + tb.d / 2, 0, tb.h + 0.7));
  for (const dx of [-0.8, 0.8]) {
    const cx = tb.x + dx;
    const cz = tb.z + 1.15;
    list.push(box(`分析椅_${dx}`, cx - 0.275, cx + 0.275, cz - 0.275, cz + 0.305, 0, 1.08));
  }
  list.push(box('资料柜', HALL.xMin + 0.6 - 0.35, HALL.xMin + 0.6 + 0.35, -9.8 - 0.6, -9.8 + 0.6, 0, 1.8));
  list.push(box('分析看板', tb.x - 1.4, tb.x + 1.4, HALL.zMin + 0.18, HALL.zMin + 0.26, 1.35, 2.85));

  // --- 夹层、横幅、吊灯（主要影响镜头） ---
  for (const z of [MEZZANINE.zMin + 1, -4, 3]) {
    list.push(box(`夹层立柱_${z}`, MEZZANINE.xMin + 0.2 - 0.12, MEZZANINE.xMin + 0.2 + 0.12, z - 0.12, z + 0.12, 0, MEZZANINE.y));
  }
  list.push(box('夹层楼板', MEZZANINE.xMin, MEZZANINE.xMax, MEZZANINE.zMin, MEZZANINE.zMax, MEZZANINE.y - MEZZANINE.slabThickness / 2, MEZZANINE.y + MEZZANINE.slabThickness / 2, 'overhead'));
  list.push(box('夹层扶手', MEZZANINE.xMin - 0.03, MEZZANINE.xMin + 0.03, MEZZANINE.zMin, MEZZANINE.zMax, MEZZANINE.y, MEZZANINE.y + 1.05, 'overhead'));
  const bn = STRUCTURE.banner;
  list.push(box('悬挂横幅', bn.x - bn.w / 2, bn.x + bn.w / 2, bn.z - 0.03, bn.z + 0.03, bn.y - bn.h / 2, bn.y + bn.h / 2, 'overhead'));
  for (const row of STRUCTURE.pendantRows) {
    for (const z of row.z) {
      list.push(box(`吊灯_${row.x}_${z}`, row.x - 0.425, row.x + 0.425, z - 0.425, z + 0.425, HALL.height - 1.04, HALL.height - 0.86, 'overhead'));
    }
  }
  return list;
}

/** 点到 AABB 平面距离（内部为负） */
export function distanceToBox(x, z, b) {
  const dx = Math.max(b.minX - x, 0, x - b.maxX);
  const dz = Math.max(b.minZ - z, 0, z - b.maxZ);
  if (dx === 0 && dz === 0) {
    return -Math.min(x - b.minX, b.maxX - x, z - b.minZ, b.maxZ - z);
  }
  return Math.hypot(dx, dz);
}

/** 半径 radius 的圆是否与障碍（在给定高度区间内）重叠 */
export function overlaps(x, z, radius, b) {
  if (b.category === 'overhead') return false;
  return distanceToBox(x, z, b) < radius;
}

/** 检查某点净空，返回最小间隙与最近障碍 */
export function nearestObstacle(x, z, obstacles, radius = 0, heightMax = 1.8) {
  let minGap = Infinity;
  let nearest = null;
  for (const b of obstacles) {
    if (b.minY >= heightMax) continue;
    const gap = distanceToBox(x, z, b) - radius;
    if (gap < minGap) { minGap = gap; nearest = b; }
  }
  return { gap: minGap, obstacle: nearest };
}

/** 单点净空校验 */
export function isFree(x, z, obstacles, radius = COLLISION.characterRadius + COLLISION.safetyMargin) {
  return nearestObstacle(x, z, obstacles, radius).gap >= 0;
}

/** 观察平台地面高度（0.12m 台阶，边缘平滑过渡） */
export function surfaceHeight(x, z) {
  const pad = 0.12;
  if (x < O.xMin - pad || x > O.xMax + pad || z < O.zMin - pad || z > O.zMax + pad) return 0;
  const dx = Math.min(x - O.xMin, O.xMax - x);
  const dz = Math.min(z - O.zMin, O.zMax - z);
  return O.platformHeight * Math.max(0, Math.min(1, Math.min(dx, dz) / pad));
}

/** 3D 线段是否与障碍（高度重叠）相交；用于检测镜头视线被墙/隔断遮挡 */
export function segmentBlocked(p0, p1, obstacles, ignoreNames = []) {
  const steps = 80;
  for (let i = 1; i < steps; i++) {
    const f = i / steps;
    const x = p0[0] + (p1[0] - p0[0]) * f;
    const y = p0[1] + (p1[1] - p0[1]) * f;
    const z = p0[2] + (p1[2] - p0[2]) * f;
    for (const b of obstacles) {
      if (ignoreNames.includes(b.name)) continue;
      if (y < b.minY || y > b.maxY) continue;
      if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) return b;
    }
  }
  return null;
}

/**
 * 镜头位置净空修正：保证不越墙、不进设备、不穿梁
 * v0.2.3：允许镜头沿入口门洞（x∈[-8.6,-4.6], y<3.4）短暂位于门外过渡区（z≤zMax+2.0），
 * 由 52 个原始 AABB 精确约束；其余室内净空规则与 v0.2.2 完全一致。
 */
export function clampCameraPosition(pos, obstacles, cameraRadius = COLLISION.cameraRadius + COLLISION.cameraMargin) {
  const p = [...pos];
  const zCap = HALL.zMax + 2.0;
  p[0] = Math.max(HALL.xMin + 0.18 + cameraRadius, Math.min(HALL.xMax - 0.18 - cameraRadius, p[0]));
  p[1] = Math.max(0.85, Math.min(HALL.height - 0.75, p[1]));
  p[2] = Math.max(HALL.zMin + 0.18 + cameraRadius, Math.min(zCap, p[2]));
  for (let iter = 0; iter < 4; iter++) {
    let pushed = false;
    for (const b of obstacles) {
      if (p[1] < b.minY - 0.1 || p[1] > b.maxY + 0.1) continue;
      const gap = distanceToBox(p[0], p[2], b);
      if (gap >= cameraRadius) continue;
      if (gap > 0) {
        // 在外部但过近：沿最近点方向外推
        const cx = Math.max(b.minX, Math.min(b.maxX, p[0]));
        const cz = Math.max(b.minZ, Math.min(b.maxZ, p[2]));
        const dx = p[0] - cx;
        const dz = p[2] - cz;
        const len = Math.hypot(dx, dz) || 1;
        p[0] += (dx / len) * (cameraRadius - gap);
        p[2] += (dz / len) * (cameraRadius - gap);
      } else {
        // 落在内部：沿最短脱出轴推出
        const options = [
          { d: p[0] - b.minX, axis: 0, val: b.minX - cameraRadius },
          { d: b.maxX - p[0], axis: 0, val: b.maxX + cameraRadius },
          { d: p[2] - b.minZ, axis: 2, val: b.minZ - cameraRadius },
          { d: b.maxZ - p[2], axis: 2, val: b.maxZ + cameraRadius },
        ].sort((a, c) => a.d - c.d);
        p[options[0].axis] = options[0].val;
      }
      pushed = true;
    }
    if (!pushed) break;
  }
  // 再次限制边界（门外过渡区由原始 AABB 精确把关）
  p[0] = Math.max(HALL.xMin + 0.18 + cameraRadius, Math.min(HALL.xMax - 0.18 - cameraRadius, p[0]));
  p[2] = Math.max(HALL.zMin + 0.18 + cameraRadius, Math.min(zCap, p[2]));
  return p;
}
