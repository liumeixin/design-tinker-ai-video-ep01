import { OBSERVATION as O, COLORS } from '../config.js';
import { addBox, makeGroup } from './utils.js';

/** 观察工位：位于主通道与生产线之间，面向生产线，便于边看边评 */
export function buildObservation(scene) {
  const g = makeGroup('04_观察工位', scene);
  const w = O.xMax - O.xMin;
  const d = O.zMax - O.zMin;
  const cx = (O.xMin + O.xMax) / 2;
  const cz = (O.zMin + O.zMax) / 2;

  // 低抬升平台
  addBox(g, { name: '观察平台', size: [w, O.platformHeight, d], pos: [cx, O.platformHeight / 2, cz], color: COLORS.floorAlt, edge: true });

  // 通道侧护栏（留入口，不挡人进出）
  const railH = 1.0;
  for (const z of [O.zMin + 0.2, O.zMax - 0.2]) {
    addBox(g, { name: `观察护栏柱_${z.toFixed(1)}`, size: [0.06, railH, 0.06], pos: [O.xMin + 0.08, O.platformHeight + railH / 2, z], color: COLORS.frame });
  }
  addBox(g, { name: '观察护栏横杆', size: [0.05, 0.05, d - 0.4], pos: [O.xMin + 0.08, O.platformHeight + railH, cz], color: COLORS.frame });

  // 面向生产线的观察台 + 看板
  addBox(g, { name: '观察台', size: [0.75, 0.95, 1.6], pos: [O.deskX, O.platformHeight + 0.475, O.deskZ], color: COLORS.desk, edge: true });
  addBox(g, { name: '观察台屏占位', size: [0.08, 0.5, 0.9], pos: [O.deskX + 0.25, O.platformHeight + 1.3, O.deskZ], color: COLORS.machineDark });
  addBox(g, { name: '观察台屏支架', size: [0.08, 0.22, 0.08], pos: [O.deskX + 0.25, O.platformHeight + 0.98, O.deskZ], color: COLORS.frame });
  // 站位脚垫
  addBox(g, { name: '观察站位脚垫', size: [0.9, 0.02, 1.0], pos: [O.xMin + 0.6, O.platformHeight + 0.012, O.deskZ + 0.1], color: COLORS.safetyLine });

  return g;
}
