# AI Studio 导入适配（仅 aistudio 分支）

## 为什么只放在 `aistudio` 分支

任务单要求 `main` 保持已验收基线的纯净结构（原生 ES Module + importmap，零构建）。为方便 Google AI Studio Build 识别框架与启动方式，本分支额外增加三处最小适配，**不改动任何 v0.2.3 与 v0.3 基线文件**：

| 文件 | 作用 |
|---|---|
| `package.json` | 声明 `start` / `dev` 启动命令，零 npm 依赖 |
| `scripts/start.mjs` | Node 内置 `http` 模块实现的零依赖静态服务，监听 `PORT`（默认 8080），提供正确 MIME（含 `.glb`），带目录穿越防护 |
| `index.html` | 仓库根入口页，一键进入车间灰模、GLB 探针与兼容性说明 |

## 运行方式

```bash
npm start
# 或
node scripts/start.mjs
```

浏览器打开 `http://127.0.0.1:8080/`，即可从入口页进入：
- `./scene/factory/threejs-graybox-v0.2.3/index.html`
- `./preparation/v0.3-character-onboarding/测试/loader_probe.html`

## 导入与同步风险

- AI Studio 导入后若启用 GitHub 同步，官方流程可能要求 **Force push** 回原仓库以适配运行环境；**不要对 `main` 执行 Force push**，以免覆盖基线提交历史。实验只留在 `aistudio` 分支。
- 本分支没有引入任何构建工具或第三方依赖，避免 AI Studio 误判框架或触发 npm 安装失败。
