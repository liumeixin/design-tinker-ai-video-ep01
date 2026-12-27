import { ANALYSIS as A, HALL, COLORS } from '../config.js';
import { addBox, makeGroup } from './utils.js';

/** 独立分析工作台：左后角，矮隔断留出开口，含大桌、座椅、看板、资料柜 */
export function buildAnalysis(scene) {
  const g = makeGroup('05_独立分析工作台', scene);
  const part = makeGroup('隔断', g);
  const furniture = makeGroup('家具与设备', g);
  const tb = A.table;

  // 矮隔断（沿 partitionX，分为两段，中间留开口）
  const gaps = A.partitionGapZ;
  const segs = [
    [A.partitionZMin, gaps[0]],
    [gaps[1], A.partitionZMax],
  ];
  segs.forEach(([z0, z1], i) => {
    addBox(part, {
      name: `分析区隔断${i + 1}`,
      size: [0.16, A.partitionHeight, z1 - z0],
      pos: [A.partitionX, A.partitionHeight / 2, (z0 + z1) / 2],
      color: COLORS.wall,
      edge: true,
    });
  });
  // 后侧短隔断（与后墙围合出独立区域）
  addBox(part, {
    name: '分析区后隔断',
    size: [A.partitionX - HALL.xMin, A.partitionHeight, 0.16],
    pos: [(HALL.xMin + A.partitionX) / 2, A.partitionHeight / 2, A.zMin],
    color: COLORS.wall,
    edge: true,
  });

  // 大分析工作台
  addBox(furniture, { name: '分析工作台面', size: [tb.w, 0.1, tb.d], pos: [tb.x, tb.h, tb.z], color: COLORS.desk, edge: true });
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addBox(furniture, {
        name: `分析桌腿_${sx}_${sz}`,
        size: [0.1, tb.h, 0.1],
        pos: [tb.x + sx * (tb.w / 2 - 0.15), tb.h / 2, tb.z + sz * (tb.d / 2 - 0.15)],
        color: COLORS.frame,
      });
    }
  }
  // 桌上双屏占位
  for (const dx of [-0.65, 0.65]) {
    addBox(furniture, { name: `分析屏占位_${dx}`, size: [0.95, 0.55, 0.06], pos: [tb.x + dx, tb.h + 0.42, tb.z - 0.35], color: COLORS.machineDark, edge: true });
    addBox(furniture, { name: `分析屏支架_${dx}`, size: [0.08, 0.16, 0.08], pos: [tb.x + dx, tb.h + 0.09, tb.z - 0.35], color: COLORS.frame });
  }

  // 两把椅子（方形灰模占位）
  for (const dx of [-0.8, 0.8]) {
    const cx = tb.x + dx;
    const cz = tb.z + 1.15;
    addBox(furniture, { name: `分析椅面_${dx}`, size: [0.55, 0.08, 0.55], pos: [cx, 0.46, cz], color: COLORS.machine, edge: true });
    addBox(furniture, { name: `分析椅背_${dx}`, size: [0.55, 0.6, 0.08], pos: [cx, 0.78, cz + 0.24], color: COLORS.machine });
    addBox(furniture, { name: `分析椅柱_${dx}`, size: [0.08, 0.42, 0.08], pos: [cx, 0.21, cz], color: COLORS.frame });
    addBox(furniture, { name: `分析椅底座_${dx}`, size: [0.5, 0.05, 0.5], pos: [cx, 0.03, cz], color: COLORS.frame });
  }

  // 靠后墙的分析看板
  addBox(furniture, { name: '分析看板', size: [2.8, 1.5, 0.08], pos: [tb.x, 2.1, HALL.zMin + 0.22], color: COLORS.accentPanel, edge: true });
  // 资料柜占位
  addBox(furniture, { name: '资料柜', size: [0.7, 1.8, 1.2], pos: [HALL.xMin + 0.6, 0.9, -9.2], color: COLORS.machine, edge: true });

  // 分析区地面范围
  addBox(g, { name: '分析区地坪', size: [A.xMax - A.xMin, 0.015, A.zMax - A.zMin], pos: [(A.xMin + A.xMax) / 2, 0.008, (A.zMin + A.zMax) / 2], color: COLORS.floorAlt });

  return g;
}
