import * as THREE from 'three';
import { HALL, STRUCTURE, COLORS } from '../config.js';
import { addBox, addCylinder, makeGroup } from './utils.js';

/** 车间照明：环境光 + 主方向光 + 吊装灯具（灰模阶段够用，不做真实光照烘焙） */
export function buildLighting(scene) {
  const root = makeGroup('06_照明', scene);

  const hemi = new THREE.HemisphereLight(0xffffff, 0xc4c9ce, 1.25);
  hemi.name = '环境半球光';
  root.add(hemi);

  const sun = new THREE.DirectionalLight(0xffffff, 1.05);
  sun.name = '天窗主方向光';
  sun.position.set(-8, 14, 6);
  root.add(sun);

  const fill = new THREE.DirectionalLight(0xe6f0fa, 0.4);
  fill.name = '后窗补光';
  fill.position.set(6, 6, -16);
  root.add(fill);

  const fixtures = makeGroup('吊装灯具', root);
  let idx = 0;
  for (const row of STRUCTURE.pendantRows) {
    for (const z of row.z) {
      idx++;
      const hangY = HALL.height - 0.95;
      addCylinder(fixtures, { name: `吊杆${idx}`, radius: 0.025, height: 0.9, pos: [row.x, HALL.height - 0.45, z], color: COLORS.frame });
      addBox(fixtures, { name: `灯罩${idx}`, size: [0.85, 0.18, 0.85], pos: [row.x, hangY, z], color: COLORS.frame });
      addBox(fixtures, { name: `灯面${idx}`, size: [0.72, 0.04, 0.72], pos: [row.x, hangY - 0.11, z], color: COLORS.lamp });
    }
  }
  // 少量点光源增强室内层次（控制在 4 盏以内，低配机友好）
  const pointPositions = [[-2.7, 4.6, 2], [-2.7, 4.6, -8], [3.4, 4.6, 2], [3.4, 4.6, -8]];
  pointPositions.forEach((p, i) => {
    const pt = new THREE.PointLight(0xfff6e8, 0.35, 11, 2);
    pt.name = `吊灯点光源${i + 1}`;
    pt.position.set(p[0], p[1], p[2]);
    root.add(pt);
  });

  return root;
}
