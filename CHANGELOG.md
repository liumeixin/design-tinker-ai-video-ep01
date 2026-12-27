# 变更记录（CHANGELOG）

## [2026-12-27] ep01-project-baseline-20261227

### 新增
- 建立第一期视频长期私有主仓库 `design-tinker-ai-video-ep01`，统一工程入口。
- 完成现有资产盘点：`docs/project-inventory.md`。
- 完成目录与模块架构说明：`docs/project-architecture.md`。
- 完成 Google AI Studio Build 导入兼容性检查：`docs/ai-studio-compatibility.md`。
- 建立外部资产索引：`assets/asset-manifest.md` 与 `.gitignore`（排除媒体、大资产、缓存与凭据）。
- 纳入已验收冻结的车间灰模基线 `scene/factory/threejs-graybox-v0.2.3/`（代码、配置、文档、vendor；不重复复制截图与录屏）。
- 纳入角色接入技术准备 `preparation/v0.3-character-onboarding/`（GLB 探针、本地化加载器、v0.3 技术分析、任务拆分表与探针报告）。
- 建立分支 `main` / `aistudio` / `local-dev` 与标签 `ep01-project-baseline-20261227`、`factory-graybox-v0.2.3`。

### 未改动 / 未开始
- 原始 `threejs-graybox-v0.2.3` 与 `v0.3-角色接入准备` 目录保持原样，未覆盖。
- 未开始电影化材质与灯光、角色正式建模、Blender 复杂绑定、动作制作、场景重构与视频渲染。

### 已知缺失
- `v0.3-角色接入准备.zip` 未找到（已找到解压目录）。
- 独立分镜规划/确认记录、导演方案、Blender 技术规范文档未找到。
