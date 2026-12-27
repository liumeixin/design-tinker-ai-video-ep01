import * as THREE from 'three';
import { AISLE, ENTRANCE, PRODUCTION_LINE as PL, OBSERVATION as O, ANALYSIS as A, COLORS } from '../config.js';
import { makeGroup } from './utils.js';

function makeLabelSprite(text, sub = '') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = sub ? 144 : 104;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = COLORS.labelBg;
  ctx.globalAlpha = 0.88;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#d4b25a';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);
  ctx.fillStyle = COLORS.labelText;
  ctx.font = 'bold 44px "Microsoft YaHei", "PingFang SC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, sub ? 52 : canvas.height / 2);
  if (sub) {
    ctx.font = '28px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.fillStyle = '#cfd6de';
    ctx.fillText(sub, canvas.width / 2, 108);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.85, depthTest: false }));
  sprite.scale.set(1.75, sub ? 0.49 : 0.36, 1);
  sprite.renderOrder = 10;
  return sprite;
}

/** 区域标识（灰模读图辅助，可一键隐藏） */
export function buildLabels(scene) {
  const g = makeGroup('07_区域标签', scene);
  const items = [
    ['车间入口', '4.0m 开口', [ENTRANCE.xCenter, 3.9, ENTRANCE.bollardZ - 0.4]],
    ['主通道', `${AISLE.width.toFixed(1)}m · 两人并排`, [AISLE.centerX, 2.6, 1.5]],
    ['主生产线', '4 个工位', [PL.xCenter, 3.4, -3.5]],
    ['观察工位', '面向生产线', [(O.xMin + O.xMax) / 2, 2.5, (O.zMin + O.zMax) / 2]],
    ['独立分析工作台', '矮隔断分区', [A.table.x, 2.7, A.table.z]],
  ];
  items.forEach(([text, sub, pos]) => {
    const s = makeLabelSprite(text, sub);
    s.position.set(pos[0], pos[1], pos[2]);
    s.name = `标签_${text}`;
    g.add(s);
  });
  return g;
}
