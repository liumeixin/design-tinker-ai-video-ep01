# 项目目录与模块架构说明

## 1. 设计原则

1. **保留原结构优先**：v0.2.3 与 v0.3 以独立、自包含目录整体纳入，不为了目录模板重写代码、不打散 `src/`、不改 importmap 与相对路径。
2. **代码进 Git、大资产外置**：JS/HTML/CSS/MD/Blender Python 脚本/小型测试 GLB 直接纳入 Git；正式 GLB、Blender 工程、高清贴图、原始图/视频、配音音频、最终 MP4 由外部资产存储管理，在 `assets/asset-manifest.md` 登记。
3. **先基线、后模块化**：`scene/factory/threejs-graybox-v0.2.3/` 冻结为初始场景基线；`src/core|camera|loaders|utilities/` 为后续重构预留，本阶段保持占位，不迁移现有代码。
4. **不公开本机路径与凭据**：仓库内文档只写仓库相对路径与来源区标识。

## 2. 目录结构

```text
design-tinker-ai-video-ep01/
├── README.md                          # 项目介绍、目录结构、启动方法
├── CHANGELOG.md                       # 版本变更记录
├── .gitignore                         # 排除媒体、大资产、缓存、凭据
│
├── docs/
│   ├── project-inventory.md           # 现有资产盘点报告
│   ├── project-architecture.md        # 本文件
│   ├── ai-studio-compatibility.md     # AI Studio 导入兼容性检查
│   ├── shot-planning/README.md        # 分镜与确认记录占位
│   ├── task-records/README.md         # 任务单与执行记录占位
│   └── acceptance-reports/README.md   # 验收记录占位
│
├── scene/
│   ├── factory/threejs-graybox-v0.2.3/  # 已验收冻结的初始场景基线（完整自包含副本）
│   ├── environments/README.md         # 环境贴图/天空盒占位
│   ├── materials/README.md            # 最终材质方案占位
│   └── lighting/README.md             # 电影化灯光方案占位
│
├── preparation/
│   └── v0.3-character-onboarding/     # 角色接入准备（GLB 探针、加载器、规格与任务表）
│
├── characters/
│   ├── old-employee/{references,blender,models,animations}/  # 老员工（外观来自「博士实习生角色设定图」，故事身份为老员工）
│   └── baixiaojing/{references,blender,models,animations}/   # 百晓鲸
│
├── animation/
│   ├── controllers/README.md          # CharacterAdapter 等控制器占位
│   ├── motion-data/README.md          # 动作数据占位
│   └── tests/README.md                # 动画与净空测试占位
│
├── shots/{shot-01,shot-02,shot-03,shot-04}/README.md  # 分镜头配置占位
│
├── src/{core,camera,loaders,utilities}/README.md      # 后续模块化占位（当前不迁代码）
│
├── render/
│   ├── remotion/README.md             # Remotion 合成占位
│   ├── ffmpeg/README.md               # FFmpeg 输出脚本占位
│   └── output-config/README.md        # 1280×720 / 24fps / H.264/AAC 配置占位
│
├── assets/
│   ├── asset-manifest.md              # 外部资产索引（无本机绝对路径）
│   ├── logos/README.md                # 正式 DT Logo 使用规范
│   └── textures/README.md             # 贴图占位
│
└── scripts/{blender,validation,utilities}/README.md   # 脚本占位
```

## 3. 模块关系（当前基线）

```text
index.html (importmap: three -> ./vendor/three.module.js, three/addons/ -> ./vendor/addons/)
   └── src/main.js
        ├── src/config.js ───────────────► 空间尺寸 / CHARACTERS / PATH_NODES / DWELL_STANCES / SHOT_PRESETS / ANIMATION / COLLISION
        ├── src/builders/* ──────────────► 车间几何与占位人物（08_人物占位）
        ├── src/animation/pathSchedule.js ► 弧长-时间映射 + heading
        ├── src/animation/walkController.js ► computeState(t) → apply(dt, state) → characters.setPose('A'|'B', ...)
        ├── src/animation/cameraDirector.js ► 跟随 A/B 中点 + SHOT_PRESETS + 贝塞尔 shot.path + AABB 净空
        ├── src/animation/obstacles.js ► 52 个 2D AABB + surfaceHeight + clampCameraPosition
        └── src/ui/timelineHud.js ► 交互；window.__grayboxV2 暴露确定性 API
```

- **唯一角色接入点**：`WalkController.apply` → `characters.setPose(id, state)`；v0.3 技术分析已定义 `CharacterAdapter` 契约，保持 `window.__grayboxV2` 不变。
- **确定性输出**：`__grayboxV2.setTime(t)` 同步推进路径、镜头与（未来的）AnimationMixer，保障逐帧截图与录屏可复现。

## 4. 分支与标签策略

| 分支/标签 | 用途 |
|---|---|
| `main` | 稳定主分支；当前承载已验收基线 |
| `aistudio` | Google AI Studio Build 实验分支 |
| `local-dev` | 本地工程开发/调试分支 |
| `ep01-project-baseline-20261227` | 初始基线标签 |
| `factory-graybox-v0.2.3` | 车间灰模独立版本标签（指向 `scene/factory/threejs-graybox-v0.2.3/` 所在基线提交） |

后续每次重要验收均应有提交记录与版本标签；标签只在内容核对无误后创建。

## 5. 后续演进边界（本阶段不执行）

- 不重构 v0.2.3 代码；模块化在 `local-dev` 逐步进行，验证通过后再合入 `main`。
- 不复制大型媒体与正式资产进仓库；正式 GLB 评估 Git LFS 或外部资产存储后按 `asset-manifest.md` 登记。
- 不开始电影化材质/灯光、角色正式建模、复杂绑定、动作制作与视频渲染。
