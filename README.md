# 《学 AI，必须转变思路》· 第一期视频主仓库

「设计虱聊科技 | DesignTinker」第一期视频的长期统一工程入口。风格目标：精致电影级风格化 3D 黏土动画；真人不出镜，老员工与百晓鲸双角色在现代化车间中推进叙事。

**当前状态：工程基础已建立，场景灰模 v0.2.3 已验收冻结，角色接入技术准备 v0.3 已完成；等待验收后再进入正式角色制作与电影化改造。**

## 目录结构

```text
docs/                     项目盘点、架构、AI Studio 兼容性、分镜/任务/验收记录
scene/factory/threejs-graybox-v0.2.3/   已验收冻结的初始场景基线（Three.js r160）
preparation/v0.3-character-onboarding/  角色接入准备（GLB 探针、加载器、规格与任务表）
characters/               老员工与百晓鲸的 references / blender / models / animations（待建）
animation/                控制器、动作数据、测试（待建）
shots/                    分镜头配置（待建）
src/                      后续模块化占位（当前不迁基线代码）
render/                   Remotion / FFmpeg / 输出配置（待建）
assets/asset-manifest.md  外部资产索引（不公开本机绝对路径）
scripts/                  Blender / 验证 / 工具脚本（待建）
```

## 本地运行

### 1. 车间灰模基线（v0.2.3）

在仓库根目录启动静态 HTTP 服务（ES Module 需要 HTTP，不可直接双击 `file://`）：

```bash
python -m http.server 8767 --bind 127.0.0.1
```

浏览器打开：

```text
http://127.0.0.1:8767/scene/factory/threejs-graybox-v0.2.3/index.html
```

交互：鼠标旋转/缩放/平移；时间轴播放/暂停/重播；四镜头切换与自动切镜；倍速、进度、自由观察、机位微调。确定性 API 见 `window.__grayboxV2`。

### 2. GLB 加载探针（v0.3）

```bash
python -m http.server 8768 --bind 127.0.0.1
```

打开：

```text
http://127.0.0.1:8768/preparation/v0.3-character-onboarding/测试/loader_probe.html
```

页面加载最小 GLB 并在 `window.__probe` 暴露加载耗时、脚底 `minY`、高度、动画名与渲染信息。

## 关键文档

- `docs/project-inventory.md`：现有资产盘点报告
- `docs/project-architecture.md`：目录与模块架构
- `docs/ai-studio-compatibility.md`：Google AI Studio Build 导入兼容性
- `assets/asset-manifest.md`：外部资产索引
- `preparation/v0.3-character-onboarding/docs/v0.3-真实角色接入准备技术分析.md`：角色规格、GLB 规范、动画接口、路线比较与任务拆分
- `scene/factory/threejs-graybox-v0.2.3/docs/入口镜头最终修订说明.md`：冻结基线的入口镜头验收说明

## 分支与标签

- `main`：稳定主分支
- `aistudio`：Google AI Studio 实验分支
- `local-dev`：本地开发分支
- 基线标签：`ep01-project-baseline-20261227`、`factory-graybox-v0.2.3`

## 红线

1. 不修改已冻结的 v0.2.3 布局、路径、四镜头与配音时间轴。
2. 正式 DT 标识必须使用正式 Logo 资产，禁止 AI 重绘。
3. 角色设定图仅作外观参考，不作为最终 3D 模型。
4. 不提交凭据、Token、密码与大型媒体文件。
5. 本次仅建立工程基础，不开始角色建模、复杂绑定、电影化改造与视频渲染。
