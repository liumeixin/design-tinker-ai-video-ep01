/**
 * 车间灰模 v0.2 —— 全部主要空间尺寸、人物、路径与镜头参数集中配置（单位：米）
 * 坐标系：X 左右（左负右正），Y 高度，Z 纵深（入口在 +Z，后墙在 -Z）
 * v0.1 原有空间参数原样保留；v0.2 追加 CHARACTERS / PATH_NODES / SHOT_PRESETS / ANIMATION / COLLISION。
 * v0.2.1 追加 DWELL_STANCES（停留站位/朝向/指向配置）并微调 SHOT_PRESETS；路径节点、车间布局与四镜头结构保持不变。
 * 只改这里即可调整整体布局、人物间距、行走路线与镜头，无需翻各构建模块。
 */

export const HALL = {
  width: 20,          // X: -10 .. +10
  depth: 24,          // Z: -14 .. +10
  height: 6.2,
  wallThickness: 0.25,
  get xMin() { return -this.width / 2; },
  get xMax() { return this.width / 2; },
  get zMin() { return -this.depth + 10; }, // -14
  get zMax() { return 10; },
};

export const ENTRANCE = {
  // 前墙 z = +10 上的开口，位于左前方，正对主通道
  xCenter: -6.6,
  width: 4.0,
  height: 3.4,
  pillar: { x: -5.6, z: 3.6, w: 1.5, d: 1.5, h: 4.2 }, // 入口品牌立柱（主通道左前侧，灰模占位）
  bollardX: [-8.3, -4.9],
  bollardZ: 9.0,
};

export const AISLE = {
  // 宽敞主通道：3.4 m 宽，足够两人并排行走
  xMin: -4.4,
  xMax: -1.0,
  zMin: -13.0,
  zMax: 9.5,
  get centerX() { return (this.xMin + this.xMax) / 2; },
  get width() { return this.xMax - this.xMin; },
};

export const PRODUCTION_LINE = {
  xCenter: 3.4,
  zStart: 5.5,        // 靠入口一端
  zEnd: -11.5,        // 靠后墙一端
  width: 1.6,
  beltHeight: 0.92,
  beltThickness: 0.18,
  stationZ: [3.2, -1.2, -5.6, -10.0], // 4 个工位
  machineX: 5.3,      // 工位设备柜（生产线外侧）
  consoleX: 1.5,      // 工位操作台（生产线内侧，面向主通道/观察工位）
  robotAtStation: 1,  // 第 2 个工位放一个简化机械臂占位体（仅方盒，不做复杂机械）
};

export const OBSERVATION = {
  // 观察工位：夹在主通道与生产线之间，面向生产线
  xMin: -0.8,
  xMax: 1.2,
  zMin: -7.0,
  zMax: -4.0,
  platformHeight: 0.12,
  deskX: 0.55,
  deskZ: -5.5,
};

export const ANALYSIS = {
  // 独立分析工作台：左后角，用矮隔断与主通道分隔，留开口进出
  xMin: -9.2,
  xMax: -5.2,
  zMin: -12.6,
  zMax: -8.4,
  partitionX: -5.0,
  partitionZMin: -13.2,
  partitionZMax: -8.4,
  partitionGapZ: [-11.2, -10.0], // 隔断开口
  partitionHeight: 1.65,
  table: { x: -7.2, z: -10.4, w: 3.2, d: 1.4, h: 0.76 },
};

export const MEZZANINE = {
  // 右侧夹层与栏杆（呼应参考图，保持灰模简化）
  xMin: 7.0,
  xMax: 9.9,
  zMin: -12.0,
  zMax: 4.0,
  y: 3.5,
  slabThickness: 0.22,
};

export const STRUCTURE = {
  // 后墙大窗带 & 侧墙高窗
  backWindow: { yMin: 1.4, yMax: 4.8, xMin: -8.6, xMax: 8.6, cols: 9, rows: 2 },
  leftWindow: { yMin: 3.2, yMax: 5.0, zMin: -11.0, zMax: 6.0, cols: 8, rows: 1 },
  rightWindow: { yMin: 3.6, yMax: 5.2, zMin: -11.0, zMax: 2.0, cols: 6, rows: 1 },
  skylights: [
    { x: -2.7, z: -3.0, w: 2.8, d: 5.0 },
    { x: 3.4, z: -3.0, w: 2.8, d: 5.0 },
    { x: 3.4, z: -9.0, w: 2.8, d: 3.5 },
  ],
  banner: { x: 1.2, y: 4.55, z: -2.0, w: 9.0, h: 0.85 },
  pendantRows: [
    { x: -2.7, z: [6, 0, -6, -12] },
    { x: 3.4, z: [6, 0, -6, -12] },
  ],
};

/** 灰模色板：以中性灰为主，只给安全线/窗/灯极克制的辨识色，非最终材质 */
export const COLORS = {
  floor: 0xd7d9dc,
  floorAlt: 0xc9ccd0,
  wall: 0xe3e5e7,
  ceiling: 0xd0d3d6,
  beam: 0xb6babe,
  frame: 0x8e949b,
  machine: 0xbec3c8,
  machineDark: 0x9aa1a8,
  conveyor: 0xa9b0b7,
  belt: 0x7f878f,
  desk: 0xc3c7cb,
  glass: 0xcfe3f2,
  skylight: 0xe6f2fa,
  lamp: 0xf3f4f2,
  safetyLine: 0xd4b25a,   // 克制的通道地面安全线
  accentPanel: 0x7895b4,  // 品牌立柱/横幅灰模占位色
  labelBg: '#2f3640',
  labelText: '#f2f4f6',
};

/** 相机预设（16:9）；cinematic 为默认电影拍摄观察视角 */
export const CAMERA_PRESETS = {
  cinematic: {
    name: '电影拍摄视角（默认）',
    position: [-3.0, 2.2, 9.0],
    target: [0.0, 1.5, -5.0],
  },
  overview: {
    name: '俯瞰总览',
    position: [-16.5, 17.0, 15.5],
    target: [0, 0.5, -2.0],
  },
  entrance: {
    name: '车间入口',
    position: [-6.6, 1.85, 12.6],
    target: [-2.5, 1.4, 0.0],
  },
  aisle: {
    name: '主通道',
    position: [-2.7, 1.75, 8.5],
    target: [-2.7, 1.35, -12.0],
  },
  line: {
    name: '生产线',
    position: [-0.4, 2.4, 7.2],
    target: [3.4, 1.2, -4.0],
  },
  observation: {
    name: '观察工位',
    position: [-2.4, 2.1, -1.6],
    target: [0.5, 1.0, -5.5],
  },
  analysis: {
    name: '分析工作台',
    position: [-3.2, 2.5, -6.6],
    target: [-7.2, 1.0, -10.4],
  },
};

// ===========================================================================
// 以下为 v0.2 新增：人物、路径、动画、镜头与净空校验参数
// ===========================================================================

/** 两个占位人物（身高/体型/配色/跟随间距均可调） */
export const CHARACTERS = {
  A: {
    id: 'A',
    name: '老员工',
    height: 1.75,
    radius: 0.25,          // 视觉胶囊半径
    shoulderWidth: 0.44,
    hipWidth: 0.30,
    color: 0x5c7a99,       // 灰蓝，清瘦成年男性
    headColor: 0xdcc4b0,
    accentColor: 0x3b5268,
    form: 'slim-male',
  },
  B: {
    id: 'B',
    name: '百晓鲸',
    height: 1.60,
    radius: 0.24,
    shoulderWidth: 0.36,
    hipWidth: 0.34,
    color: 0xc77e6d,       // 暖陶色，女性体型（收腰+裙摆轮廓）
    headColor: 0xe6cbb8,
    accentColor: 0x8e4f42,
    form: 'female',
  },
  followDistance: 1.05,    // B 沿路径滞后 A 的弧长（保证中心距 ≥ minSeparation）
  minSeparation: 0.75,     // 两人中心距下限
  lateralOffset: 0.55,     // v0.2.1：B 沿行走方向右侧并排偏移 0.55m，双人不再前后重叠、均可辨认
  // v0.2.1：拐角处把并排偏移平滑收拢为 0，避免 P4 约 80° 转弯内侧两人中心距过近
  lateralOffsetByS: [
    { s:  0.00, v: 0.55 },
    { s: 14.80, v: 0.55 },
    { s: 17.20, v: 0.00 },
    { s: 19.40, v: 0.00 },
    { s: 21.00, v: 0.55 },
    { s: 24.58, v: 0.55 },
  ],
};

/** 净空校验与镜头避障参数 */
export const COLLISION = {
  characterRadius: 0.28,    // 校验用胶囊半径（覆盖肩宽）
  safetyMargin: 0.20,       // 额外安全余量，合计净空缓冲 0.48m
  minPairDistance: 0.75,
  sampleStep: 0.05,
  cameraRadius: 0.25,
  cameraMargin: 0.10,
};

/** 行走与转向动画参数 */
export const ANIMATION = {
  walkSpeed: 1.65,            // 基准速度 m/s（成人快走，贴合 P15 20.448s 时长）
  targetDuration: 20.448,     // 对齐 P15 配音 00:02:03.848–00:02:24.296
  normalizeToP15: true,       // 按比例把总时长归一到 targetDuration
  maxTurnRateDeg: 120,        // 转向角速度上限 °/s，禁止瞬间 lookAt 跳变
  accel: 8.0,                 // 起步/停下加速度 m/s²（平滑且不拖慢步速）
  limbSwing: true,            // 低模四肢程序化小幅摆动（非骨骼动画）
  defaultSpeedMultiplier: 1.0,
  shotBlendSeconds: 1.0,      // 镜头切换平滑过渡时长（避免大角度机位切换跳变）
  freeModeByDefault: false,
  stanceRampSeconds: 0.90,    // v0.2.1：停留站位/朝向/指向动作的平滑进入时长（秒），不改动路径节点
  stanceRampOutSeconds: 0.45, // v0.2.1：停留姿态退出时长（秒），避免转向下一节点时两人短暂过近
};

/**
 * 行走路径节点（P0–P6 为任务要求节点，P3b 为绕开观察平台护栏的过渡节点）
 * x/z：站位坐标；dwell：停留秒数；lookAt：停留时平滑转向的观察目标 [x, y, z]
 * 全部节点按 z 单调推进，避免折返造成两人交错。
 */
export const PATH_NODES = [
  { id: 'P0',  label: '车间入口',       x: -6.5, z:  8.3, dwell: 0.30, lookAt: null,                 note: '入口内侧起步，避开两侧防撞柱' },
  { id: 'P1',  label: '进入主通道',     x: -2.7, z:  7.2, dwell: 0.20, lookAt: null,                 note: '转入 3.4m 宽主通道，避开品牌立柱' },
  { id: 'P2',  label: '第一个生产工位', x:  0.0, z:  3.2, dwell: 0.80, lookAt: [3.4, 1.15,  3.2],    note: '工位1操作台前，距操作台 0.925m' },
  { id: 'P3',  label: '沿生产线前进',   x:  0.0, z: -1.2, dwell: 0.70, lookAt: [3.4, 1.15, -1.2],    note: '工位2前（含简化机械臂占位）' },
  { id: 'P3b', label: '绕开观察护栏',   x: -1.9, z: -3.6, dwell: 0.00, lookAt: null,                 note: '过渡点：先从主通道侧贴近观察区，不穿护栏' },
  { id: 'P4',  label: '到达观察工位',   x: -1.6, z: -5.8, dwell: 1.00, lookAt: [0.55, 1.05, -5.5],  note: '观察平台旁通道，面向观察台与工位3' },
  { id: 'P5',  label: '进入分析区',     x: -5.8, z: -7.6, dwell: 0.20, lookAt: [-7.2, 1.05, -10.4], note: '从隔断前端(z=-8.4)外侧绕入，避开 0.52m 死缝' },
  { id: 'P6',  label: '工作台前停留',   x: -7.2, z: -8.25, dwell: 1.80, lookAt: [-7.2, 1.05, -10.4], note: '椅子 +Z 侧站位，面向分析桌与双屏，双人交流' },
];

/**
 * v0.2.1 停留站位与讲解姿态（配置驱动，叠加在 PATH_NODES 之上，不改动原路径）
 * 按节点 id 索引；A=老员工，B=百晓鲸。
 *   dx / dz    : 相对原路径采样点的平滑站位偏移（米），进出停留窗口时用 stanceRampSeconds 平滑插值
 *   lookAt     : 停留时身体+头部朝向目标（覆盖节点默认 lookAt，仍受 maxTurnRateDeg 角速度上限约束）
 *   point      : 右臂指向动作权重 0..1（仅视觉姿态，不改变碰撞半径；指向方向同 lookAt）
 *   lean       : 上身前倾权重 0..1（预留给后续弯腰观察/查看设备细节，本次默认 0）
 */
export const DWELL_STANCES = {
  P2: {
    A: { dx: -0.45, dz:  0.35, lookAt: [1.50, 1.15, 4.10], point: 1.0, lean: 0.0, note: '工位1操作台旁侧身指向设备' },
    B: { dx:  0.00, dz:  0.59, lookAt: [1.50, 1.15, 4.40], point: 0.0, lean: 0.0, note: '在老员工侧后方认真观察工位1' },
  },
  P3: {
    A: { dx: -0.45, dz:  0.35, lookAt: [1.50, 1.25, -0.80], point: 1.0, lean: 0.0, note: '工位2机械臂旁讲解指向' },
    B: { dx: -0.50, dz:  0.15, lookAt: [2.60, 1.10,  0.20], point: 0.0, lean: 0.0, note: '侧身观察工位2与输送线' },
  },
  P4: {
    A: { dx: -0.35, dz:  0.25, lookAt: [0.55, 1.15, -4.60], point: 1.0, lean: 0.0, note: '观察台旁侧身指向设备，兼面向百晓鲸讲解' },
    B: { dx:  0.35, dz:  0.15, lookAt: [2.60, 1.05, -3.20], point: 0.0, lean: 0.0, note: '老员工附近面向设备，认真观察学习（预留弯腰观察接口）' },
  },
  P6: {
    A: { dx: -0.65, dz:  0.80, lookAt: [-5.90, 1.15, -7.75], point: 0.9, lean: 0.0, note: '工作台斜前方左侧，侧身面向百晓鲸并抬臂讲解/指向分析屏方向，镜头可见斜侧面' },
    B: { dx:  0.03, dz: -0.89, lookAt: [-7.80, 1.15, -6.90], point: 0.0, lean: 0.0, note: '侧身回望老员工（约140度面对面交流），倾听并回应，镜头可见斜侧面' },
  },
};

/**
 * 四个电影镜头预设（start/end 为归一化后的秒数，按 ANIMATION.targetDuration 自动重算）
 * offset：机位相对两人中点的世界坐标偏移；targetOffset：目标点相对中点的偏移
 * drift：镜头在本人区间内的缓移量，保证画面有呼吸感但不跳变
 */
export const SHOT_PRESETS = [
  {
    id: 1,
    name: '镜头01 · 入口跟拍',
    start: 0.0,
    end: 4.4,
    offset: [-2.15, 2.95, 1.05],
    targetOffset: [1.9, -0.85, -1.8],
    drift: [2.0, 0.15, 1.5],
    targetDrift: [0.3, -0.25, -2.0],
    // v0.2.3 方案B：入口门外短暂起步 + 平滑穿过门洞进入车间（path 优先于上面的 offset/drift）
    // 三次贝塞尔控制点，门洞穿越时 x∈[-6.6,-5.1]、y<2.9，严格不碰门框/过梁/前墙
    path: {
      pos: [
        [-6.50, 2.90, 12.00],
        [-6.80, 2.80, 10.90],
        [-6.20, 2.60,  9.08],
        [-3.40, 2.45,  9.32],
      ],
      target: [
        [-6.35, 0.85, 6.50],
        [-5.60, 0.70, 6.40],
        [-3.50, 0.60, 5.90],
        [-1.90, 1.05, 5.10],
      ],
    },
    fov: 60,
    fovDrift: -8,
    description: 'v0.2.3 方案B（门外起步）：镜头从入口门外过渡区 [-5.25,2.85,11.67] 以 60° 视场角起手，沿三次贝塞尔平滑推进穿过门洞进入车间，至 4.4s 收敛到 [-3.40,2.45,9.32] / 52°；始终以两人完整全身为主体，入口品牌立柱退为远景背景，主通道黄线、右侧生产线与后方大窗全程形成清晰纵深；与镜头02由 1.0s smoothstep 自然衔接',
  },
  {
    id: 2,
    name: '镜头02 · 生产线侧面跟拍',
    start: 4.4,
    end: 12.0,
    offset: [-0.4, 2.40, 3.6],
    targetOffset: [0.80, -0.05, -0.8],
    drift: [-0.4, 0.10, -0.2],
    targetDrift: [0.0, 0.0, -0.6],
    description: 'v0.2.1 主通道斜侧后跟拍：与镜头01同向推进，P2/P3 停留时老员工指向设备、百晓鲸侧身观察，人物与工位/输送线形成清晰讲解关系',
  },
  {
    id: 3,
    name: '镜头03 · 工位观察镜头',
    start: 12.0,
    end: 16.2,
    offset: [-0.4, 2.35, 4.4],
    targetOffset: [0.55, -0.10, -0.4],
    drift: [-0.2, 0.05, -0.3],
    targetDrift: [0.0, 0.0, 0.0],
    description: 'v0.2.1 观察工位斜前方构图：P4 停留时两人转向设备侧前方、老员工抬臂指向观察台，两人对角错开不重叠，观察台与输送线同框不遮挡人物',
  },
  {
    id: 4,
    name: '镜头04 · 分析工作台镜头',
    start: 16.2,
    end: 20.448,
    offset: [1.40, 2.60, 4.20],
    targetOffset: [0.0, -0.05, 0.0],
    drift: [-0.15, 0.05, -0.25],
    description: 'v0.2.1 隔断前端斜前方双人中景：机位位于两人连线斜前方，A 侧身讲解指向、B 侧身回望，约140度面对面交流且两人斜侧面可见；分析桌/双屏与后窗背景同框，不遮挡人物主体',
  },
];
