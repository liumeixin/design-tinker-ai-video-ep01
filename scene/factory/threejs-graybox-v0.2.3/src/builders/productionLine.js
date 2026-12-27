import * as THREE from 'three';
import { PRODUCTION_LINE as PL, COLORS } from '../config.js';
import { addBox, addCylinder, makeGroup } from './utils.js';

/** 一条主生产线 + 沿线的 4 个独立工位（灰模占位，无复杂机械） */
export function buildProductionLine(scene) {
  const line = makeGroup('03_主生产线', scene);
  const conveyor = makeGroup('输送线主体', line);
  const stations = makeGroup('工位', line);

  const len = PL.zStart - PL.zEnd;
  const zMid = (PL.zStart + PL.zEnd) / 2;

  // 输送线：支腿 + 机架 + 皮带面
  addBox(conveyor, {
    name: '输送线皮带',
    size: [PL.width - 0.16, 0.05, len],
    pos: [PL.xCenter, PL.beltHeight, zMid],
    color: COLORS.belt,
  });
  addBox(conveyor, {
    name: '输送线机架',
    size: [PL.width, PL.beltThickness, len],
    pos: [PL.xCenter, PL.beltHeight - PL.beltThickness / 2 - 0.025, zMid],
    color: COLORS.conveyor,
    edge: true,
  });
  for (const side of [-1, 1]) {
    addBox(conveyor, {
      name: `输送线侧护板_${side > 0 ? '右' : '左'}`,
      size: [0.06, 0.14, len],
      pos: [PL.xCenter + side * (PL.width / 2 - 0.03), PL.beltHeight + 0.06, zMid],
      color: COLORS.machineDark,
    });
  }
  for (let i = 0; i <= 8; i++) {
    const z = PL.zEnd + (len * i) / 8;
    for (const side of [-1, 1]) {
      addBox(conveyor, {
        name: `输送线支腿_${i}_${side}`,
        size: [0.09, PL.beltHeight - PL.beltThickness, 0.09],
        pos: [PL.xCenter + side * (PL.width / 2 - 0.12), (PL.beltHeight - PL.beltThickness) / 2, z],
        color: COLORS.frame,
      });
    }
  }

  // 4 个沿生产线布置的工位
  PL.stationZ.forEach((z, idx) => {
    const sn = `工位${idx + 1}`;
    const sg = makeGroup(sn, stations);

    // 工位地面范围框（浅色薄板，标出站位）
    addBox(sg, {
      name: `${sn}-站位地坪`,
      size: [4.6, 0.015, 2.8],
      pos: [3.4, 0.008, z],
      color: COLORS.floorAlt,
    });

    // 外侧设备柜
    addBox(sg, {
      name: `${sn}-设备柜`,
      size: [1.7, 1.75, 1.9],
      pos: [PL.machineX, 0.875, z],
      color: COLORS.machine,
      edge: true,
    });
    addBox(sg, {
      name: `${sn}-设备视窗占位`,
      size: [0.04, 0.65, 0.95],
      pos: [PL.machineX - 0.87, 1.15, z],
      material: new THREE.MeshLambertMaterial({ color: COLORS.machineDark }),
    });
    addBox(sg, {
      name: `${sn}-设备顶盖`,
      size: [1.76, 0.1, 1.96],
      pos: [PL.machineX, 1.8, z],
      color: COLORS.machineDark,
    });

    // 内侧操作台 + 小屏
    addBox(sg, {
      name: `${sn}-操作台`,
      size: [1.15, 0.88, 1.35],
      pos: [PL.consoleX, 0.44, z],
      color: COLORS.desk,
      edge: true,
    });
    addBox(sg, {
      name: `${sn}-显示屏占位`,
      size: [0.08, 0.45, 0.65],
      pos: [PL.consoleX + 0.3, 1.25, z],
      color: COLORS.machineDark,
    });
    addBox(sg, {
      name: `${sn}-屏幕支架`,
      size: [0.08, 0.2, 0.08],
      pos: [PL.consoleX + 0.3, 0.98, z],
      color: COLORS.frame,
    });

    // 工位状态指示灯柱（简单柱体）
    addCylinder(sg, {
      name: `${sn}-状态灯柱`,
      radius: 0.05,
      height: 0.55,
      pos: [PL.machineX + 0.65, 2.05, z + 0.7],
      color: COLORS.safetyLine,
    });

    // 第 2 个工位放一个简化机械臂占位（仅方盒，无关节/动力学）
    if (idx === PL.robotAtStation) {
      const arm = makeGroup(`${sn}-简化机械臂占位`, sg);
      addCylinder(arm, { name: '机械臂底座', radius: 0.28, height: 0.24, pos: [PL.machineX - 0.1, 1.97, z - 0.5], color: COLORS.frame });
      const seg1 = addBox(arm, { name: '机械臂下臂', size: [0.24, 0.95, 0.24], pos: [PL.machineX - 0.35, 2.45, z - 0.5], color: COLORS.safetyLine, edge: true });
      seg1.rotation.z = 0.55;
      const seg2 = addBox(arm, { name: '机械臂上臂', size: [0.2, 0.85, 0.2], pos: [PL.machineX - 0.95, 2.9, z - 0.5], color: COLORS.safetyLine, edge: true });
      seg2.rotation.z = -0.65;
      addBox(arm, { name: '机械臂末端占位', size: [0.22, 0.22, 0.22], pos: [PL.machineX - 1.4, 2.65, z - 0.5], color: COLORS.frame });
    }
  });

  return line;
}
