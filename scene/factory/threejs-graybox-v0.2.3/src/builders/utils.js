import * as THREE from 'three';

const materialCache = new Map();

/** 共享 Lambert 材质（灰模不需要 PBR 精修） */
export function mat(color, opts = {}) {
  const key = `${color}|${opts.transparent ? 1 : 0}|${opts.opacity ?? 1}|${opts.side ?? 0}|${opts.emissive ?? 0}`;
  if (!materialCache.has(key)) {
    materialCache.set(key, new THREE.MeshLambertMaterial({
      color,
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide,
      emissive: opts.emissive ?? 0x000000,
    }));
  }
  return materialCache.get(key);
}

/** 添加一个长方体；edge=true 时补一圈细轮廓线，便于灰模读图 */
export function addBox(parent, {
  name = '',
  size = [1, 1, 1],
  pos = [0, 0, 0],
  color = 0xbec3c8,
  edge = false,
  edgeColor = 0x7c838a,
  material,
  castShadow = false,
  receiveShadow = false,
} = {}) {
  const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
  const mesh = new THREE.Mesh(geo, material || mat(color));
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.name = name;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  if (edge) {
    const lines = new THREE.LineSegments(
      new THREE.EdgesGeometry(geo),
      new THREE.LineBasicMaterial({ color: edgeColor, transparent: true, opacity: 0.45 })
    );
    lines.position.copy(mesh.position);
    lines.name = `${name}__edges`;
    parent.add(lines);
  }
  return mesh;
}

/** 添加一个圆柱（立柱、地柱、灯具吊杆等） */
export function addCylinder(parent, {
  name = '',
  radius = 0.1,
  height = 1,
  pos = [0, 0, 0],
  color = 0x9aa1a8,
  radialSegments = 12,
} = {}) {
  const geo = new THREE.CylinderGeometry(radius, radius, height, radialSegments);
  const mesh = new THREE.Mesh(geo, mat(color));
  mesh.position.set(pos[0], pos[1], pos[2]);
  mesh.name = name;
  parent.add(mesh);
  return mesh;
}

/** 新建独立命名分组，便于后续单独调整/隐藏 */
export function makeGroup(name, parent) {
  const g = new THREE.Group();
  g.name = name;
  parent.add(g);
  return g;
}
