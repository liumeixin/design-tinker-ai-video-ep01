import { ENTRANCE, COLORS } from '../config.js';
import { addBox, addCylinder, makeGroup } from './utils.js';

/** 车间入口区：品牌立柱占位、防撞柱、入口缓冲地标 */
export function buildEntrance(scene) {
  const g = makeGroup('02_车间入口', scene);
  const p = ENTRANCE.pillar;

  // 品牌立柱（灰模占位色块，不做文字与最终材质）
  addBox(g, { name: '入口品牌立柱', size: [p.w, p.h, p.d], pos: [p.x, p.h / 2, p.z], color: COLORS.wall, edge: true });
  addBox(g, { name: '立柱标识色块-上', size: [0.04, 1.1, p.d * 0.72], pos: [p.x + p.w / 2 + 0.02, 3.1, p.z], color: COLORS.accentPanel });
  addBox(g, { name: '立柱标识色块-下', size: [0.04, 0.9, p.d * 0.72], pos: [p.x + p.w / 2 + 0.02, 1.8, p.z], color: COLORS.accentPanel });
  addBox(g, { name: '立柱底座', size: [p.w + 0.16, 0.22, p.d + 0.16], pos: [p.x, 0.11, p.z], color: COLORS.machineDark });

  // 入口两侧黄黑防撞柱占位
  ENTRANCE.bollardX.forEach((x, i) => {
    addCylinder(g, { name: `入口防撞柱${i + 1}`, radius: 0.14, height: 1.05, pos: [x, 0.525, ENTRANCE.bollardZ], color: COLORS.safetyLine });
    addCylinder(g, { name: `入口防撞柱${i + 1}-黑环`, radius: 0.145, height: 0.18, pos: [x, 0.68, ENTRANCE.bollardZ], color: COLORS.machineDark });
  });

  return g;
}
