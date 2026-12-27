# 第一期视频车间 · Three.js 灰模 v0.2.3（入口镜头最终版 · 冻结待验收）

在 `threejs-graybox-v0.2.2` 基础上做的**入口跟拍镜头最终修订版**。采用备用方案B：镜头从入口门外极短过渡区 `(-6.50,2.90,12.00)` 以 60° 视场角起手，沿三次贝塞尔平滑穿过门洞进入车间，4.4s 收敛到 `(-3.40,2.45,9.32)` / 52° 并自然衔接镜头02。两人全程完整全身、居中留白充足，左侧立柱退为远景背景，主通道、生产线与后方窗户全程形成清晰纵深；前后构图一致、无裁切无跳变。车间主体布局、52 个 AABB、P0–P6 行走路径与配音时间轴、镜头02/03/04、7 个自由视角预设、HUD 与确定性 API 全部原样保留。详见 `docs/入口镜头最终修订说明.md`。

## 本地运行

ES Module + importmap，Three.js 0.160.0 与 OrbitControls 已本地化到 `vendor/`，**离线可跑**；需通过本地 HTTP 服务打开：

```bash
cd "专题协作区/07-产出/设计虱聊科技/第一期/视频车间/threejs-graybox-v0.2.3"
python -m http.server 8080
# 或 npx serve -l 8080 .
```

浏览器打开 <http://127.0.0.1:8080/>（默认进入动画镜头导演，已暂停，点「播放」开始）。停止服务按 `Ctrl+C`。

## 交互清单

**v0.1 / v0.2 原有（全部保留）**
- 左键拖拽旋转、滚轮缩放、右键拖拽平移
- 左下角 7 个视角按钮：电影视角、俯瞰总览、入口、主通道、生产线、观察工位、分析工作台（点击即切回自由观察模式）
- 右上角：天花板显示/隐藏、区域标签显示/隐藏
- URL 直达：`?view=overview`（可选 `cinematic` / `overview` / `entrance` / `aisle` / `line` / `observation` / `analysis`）
- 「播放 / 暂停」「重新播放」、四镜头预设切换与「自动切镜」、速度滑块 0.25×–2.5×、进度条拖动、「场景自由观察 / 切回动画预览」、「机位微调」折叠面板

**自动化 URL 参数**
| 参数 | 作用 |
|---|---|
| `?autoplay=1` | 自动开始播放（自动隐藏区域标签，便于录屏） |
| `?labels=1` / `?labels=0` | 强制显示 / 隐藏区域标签 |
| `?hud=0` | 隐藏顶部与 HUD，16:9 画面铺满视口（纯画面截图/录屏） |
| `?t=13.95` | 从指定秒数定位（确定性截图） |
| `?shot=4` | 手动锁定镜头编号 1–4 |
| `?speed=2` | 设置播放速度倍率 |

**自动化 API：`window.__grayboxV2`**（同时兼容 v0.1 的 `window.__graybox`）

```js
__grayboxV2.ready            // true 后可执行截图/录制
__grayboxV2.play() / pause() / restart()
__grayboxV2.setSpeed(1.5)
__grayboxV2.setShot(3, { seek: true })  // 切镜头并跳到该镜头起点
__grayboxV2.setFreeMode(false)
__grayboxV2.setProgress(0.5) / setTime(10.2)
__grayboxV2.setView('overview', true) / setCeiling(false) / setLabels(false)
__grayboxV2.setCameraOffset([0,0,0]) / setTargetOffset([0,0,0])
__grayboxV2.getState()       // 时间、镜头、节点、A/B 坐标与朝向、指向/站位、间距、净空自检
__grayboxV2.validateClearance()
```

## 关键参数配置位置

全部集中在 `src/config.js`（`HALL` / `ENTRANCE` / `AISLE` / `PRODUCTION_LINE` / `OBSERVATION` / `ANALYSIS` / `MEZZANINE` / `STRUCTURE` / `COLORS` / `CAMERA_PRESETS` 与 v0.2 原样一致）：

| 配置键 | 可调整内容 |
|---|---|
| `CHARACTERS` | A 老员工 1.75m / B 百晓鲸 1.60m；v0.2.1 设 `lateralOffset=0.55` 与 `lateralOffsetByS` 拐角平滑收拢表 |
| `PATH_NODES` | P0–P6（及 P3b）坐标、停留时长、节点 `lookAt`：**v0.2.1 / v0.2.2 / v0.2.3 均未改动** |
| `DWELL_STANCES` | **v0.2.1 新增**：P2/P3/P4/P6 每人的 `dx/dz/lookAt/point/lean`，停留窗口内平滑叠加 |
| `SHOT_PRESETS` | 四镜头起止秒数、机位偏移 `offset`、目标偏移 `targetOffset`、缓移 `drift/targetDrift`；**v0.2.3 镜头01 新增 `path`（贝塞尔机位/目标）与 `fov/fovDrift`** |
| `ANIMATION` | 步速 1.65 m/s、P15 目标时长 20.448s、转向角速度上限 120°/s、镜头过渡 1.0s；v0.2.1 新增 `stanceRampSeconds=0.90` / `stanceRampOutSeconds=0.45` |
| `COLLISION` | 人物半径 0.28m + 余量 0.20m、两人最小间距 0.75m、采样步长 0.05m、镜头半径 0.25m + 余量 0.10m |

## 路径节点与四镜头时间点

| 节点 | 位置 (x,z) | 到达时刻 | 停留 | 说明 |
|---|---|---|---|---|
| P0 车间入口 | (-6.5, 8.3) | 0.00s | 0.29s | 入口内侧起步 |
| P1 进入主通道 | (-2.7, 7.2) | 2.80s | 0.20s | 转入 3.4m 宽主通道 |
| P2 第一个生产工位 | (0.0, 3.2) | 6.02s | 0.78s | 工位1操作台前，老员工抬臂指向设备 |
| P3 沿生产线前进 | (0.0, -1.2) | 9.58s | 0.69s | 工位2前，老员工指向机械臂 |
| P3b 过渡 | (-1.9, -3.6) | 12.16s | 0 | 从主通道侧避开观察护栏 |
| P4 到达观察工位 | (-1.6, -5.8) | 13.56s | 0.98s | 观察台旁，老员工指向观察台、百晓鲸观察学习 |
| P5 进入分析区 | (-5.8, -7.6) | 17.41s | 0.20s | 绕隔断前端进入 |
| P6 工作台前停留 | (-7.2, -8.25) | 18.69s | 1.76s | 两人斜向约45度双人交流构图 |

| 镜头 | 区间 | 机位与画面（v0.2.2） |
|---|---|---|
| 镜头01 入口跟拍 | 0.00–4.40s | **v0.2.3 方案B 门外起步**：门外 `(-6.50,2.90,12.00)` / 60° 平滑穿门进入车间，4.4s 收敛 `(-3.40,2.45,9.32)` / 52°；两人全程完整居中、立柱退为远景、通道/产线/后窗纵深清晰 |
| 镜头02 生产线侧面跟拍 | 4.40–12.00s | 主通道斜侧后推进，P2/P3 停留讲解指向 |
| 镜头03 工位观察 | 12.00–16.20s | 斜前方构图，P4 老员工指向观察台、百晓鲸观察，设备不遮挡人物 |
| 镜头04 分析工作台 | 16.20–20.448s | 隔断前端斜前方双人中景，约45度交流、头肩清晰不重叠 |

镜头切换由 1.0s smoothstep 过渡 + 指数平滑 + AABB 机位净空修正共同保证，不跳变、不穿墙、不穿设备。

## 项目结构

```
index.html                      16:9 视口 + v0.1 视角 HUD + v0.2 时间轴 HUD + importmap
src/config.js                   全部空间、人物、停留站位、路径、镜头、动画、碰撞参数
src/main.js                     渲染器/相机/OrbitControls/视角与动画编排/自动化 API
src/builders/                   沿用 v0.1 的 8 个构建模块
src/builders/characters.js      v0.2.1 增加 point（指向）/ lean（预留前倾）通用姿态权重
src/animation/obstacles.js      52 个 2D AABB 障碍、净空与视线/机位校验
src/animation/pathSchedule.js   弧长-时间轴与确定性采样
src/animation/walkController.js v0.2.1 叠加 DWELL_STANCES 与平滑侧偏移；角速度上限转向
src/animation/cameraDirector.js 四镜头跟随、平滑切换、机位避障、贝塞尔路径与逐镜头 FOV（v0.2.3）
src/ui/timelineHud.js           播放/暂停/重播/镜头/速度/进度/微调 HUD
docs/入口镜头最终修订说明.md     v0.2.3 方案B 参数、方案A 不可行原因、九时间点检查与净空校验
docs/入口镜头修正说明.md         v0.2.2 镜头01 局部修正留档
docs/参数变更与验收说明.md       v0.2.1 参数变更、净空与逐帧校验、验收产出、遗留问题
docs/问题记录与下一阶段建议.md   v0.2 基线的问题记录（保留）
screenshots/                    俯视、四镜头、HUD 界面截图 + 关键帧-0至4.4s/（9 张）
screenshots/before-after/       v0.2.2→v0.2.3 单帧/全程/九时间点对比 + 历史对比留档
videos/                         入口跟拍 0–4.4s 最终版（24fps）+ 完整行走与四镜头切换（12fps）+ v0.2.1 留档
vendor/                         Three.js 0.160.0 + OrbitControls（本地化）
```

## 验收结果速览

- 静态与逐帧校验（全片 246/246 帧 + 入口段 106/106 帧）：净空失败 **0**、相机被夹 **0**、视线遮挡 **0**、页面错误 **0**；最小人物净空 A +0.445m / B +0.161m，最小两人中心距 0.843m（静态）/ 0.851m（逐帧）。
- 镜头01 最小机位净空 +0.092m，最大机位速度 1.707 m/s；切镜 1→2 机位差 1.06m（由 1.0s smoothstep 吸收）。
- 录屏均 1280×720 / H.264：`入口跟拍-0-4.4s最终版.mp4`（106 帧 / 24fps / 4.417s）、`完整行走与四镜头切换.mp4`（246 帧 / 12fps / 20.500s，对齐 P15 20.448s）。

## 本阶段边界

**包含**：停留站位/朝向/指向配置、并排侧偏移、四镜头构图优化（v0.2.3 入口方案B）、静态与逐帧净空校验、修改前后对比截图与完整录屏。
**不包含**：真实人物模型、骨骼动画、黏土材质、车间布局调整、最终渲染与公开发布。

详见 `docs/入口镜头最终修订说明.md`。
