# Google AI Studio Build 导入兼容性检查

- 检查对象：`scene/factory/threejs-graybox-v0.2.3/`（初始场景基线）与 `preparation/v0.3-character-onboarding/`
- 检查日期：2026-12-27
- 结论：**可直接导入运行（零构建、纯浏览器 ES Module）**，但需以静态 HTTP 服务方式打开，不可直接双击 `file://`。

## 逐项检查

| 检查项 | 结果 | 说明 |
|---|---|---|
| 标准 `package.json` | ❌ 无 | 工程为原生 ES Module + importmap，无 npm 依赖，无需 `package.json`；若 AI Studio 要求入口声明，可在 `aistudio` 分支补最小 `package.json`（`start` 指向本地静态服务），**本阶段不改基线** |
| 明确启动命令 | ⚠️ 无命令脚本 | 仓库根目录 `README.md` 已给出：`python -m http.server 8767 --bind 127.0.0.1` 后访问 `http://127.0.0.1:8767/scene/factory/threejs-graybox-v0.2.3/index.html`；v0.3 探针同理 |
| 浏览器模块兼容 | ✅ 通过 | `index.html` 使用 `<script type="importmap">` + `<script type="module">`，Chrome/Edge 现代版本原生支持；Three.js r160 与 `OrbitControls.js` 已本地化 |
| 本地绝对路径依赖 | ✅ 无 | 全量 grep `D:/`、`D:\`、`C:/` 于 `index.html` 与 `src/`，结果 0 处；引用均为 `./vendor/`、`./src/` 相对路径 |
| 缺失外部资源 | ✅ 无 | 无 CDN、无远程字体、无外部贴图；v0.2.3 运行所需全部文件已在 `vendor/` 与 `src/` 内 |
| AI Studio 无法运行的本地依赖 | ✅ 无 | 不依赖 Node 打包、不依赖 Python 后端、不依赖本机 DLL；仅需浏览器 WebGL |
| 测试 GLB 探针兼容 | ✅ 通过 | `preparation/v0.3-character-onboarding/测试/loader_probe.html` 的 importmap 指向 `../vendor/`，加载 `loader_probe.glb`（1.2 KB），Playwright + Chrome WebGL 实测 `ok: true` |

## 导入注意事项

1. 必须经由 HTTP 服务访问：ES Module 与 `GLTFLoader` 在 `file://` 下会被 CORS 拦截。
2. 入口路径保持相对：`scene/factory/threejs-graybox-v0.2.3/index.html` 与 `preparation/v0.3-character-onboarding/测试/loader_probe.html` 均不要单独移动，否则相对 importmap 与模块路径需要同步调整。
3. 若 AI Studio Build 的沙箱限制静态文件目录，建议以仓库根目录作为静态服务根。
4. WebGL Soft/SwiftShader 环境可运行（已实测），但逐帧录屏推荐使用独立 Chrome + Playwright 保证确定性。

## 实测验证（2026-12-27，仓库副本）

以仓库根目录启动静态服务（`python -m http.server 8769 --bind 127.0.0.1`），Chrome + Playwright 实测：

- `scene/factory/threejs-graybox-v0.2.3/index.html`：`window.__grayboxV2.ready === true`，总时长 20.448s，`setTime(0)` 处于镜头01、`setTime(4.4)` 进入镜头02，场景 8 个顶层组，A 位置随时间轴推进；无页面错误。
- `preparation/v0.3-character-onboarding/测试/loader_probe.html`：`window.__probe.ok === true`，revision 160、minY 0、height 1、animations `["ProbeTurn"]`、194.4 ms、1 draw call / 12 triangles。
- 唯一控制台 404 为浏览器自动请求的 `favicon.ico`，不影响运行。

## 适配方案建议（本阶段不实施）

- 若 AI Studio 强制要求 `package.json`：仅在 `aistudio` 分支新增最小清单（含 `start`/`dev` 静态服务命令），`main` 保持原结构不变。
- 若后续需要正式角色 GLB：沿用 `preparation/v0.3-character-onboarding/vendor/addons/loaders/GLTFLoader.js`，模型与贴图需随资源目录一起部署，且以相对路径引用。
