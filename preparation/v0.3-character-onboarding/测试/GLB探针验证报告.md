# v0.3 GLB 加载链路技术验证报告

- 验证目的：在不修改 `threejs-graybox-v0.2.3` 的前提下，验证 Three.js r160 本地化 `GLTFLoader`、脚底对齐 `Box3`、`AnimationMixer` 与 WebGL 渲染链路可用。
- 验证位置：`v0.3-角色接入准备/测试/`（独立目录）
- 服务：`python -m http.server 8768 --bind 127.0.0.1 --directory ".../v0.3-角色接入准备"`

## 资产与页面

| 文件 | 大小 | 说明 |
|---|---|---|
| `loader_probe.glb` | 1,268 B | glTF 2.0 二进制；1m 高盒，x/z∈[−0.25,0.25]、y∈[0,1]（脚底原点）；含 `ProbeTurn` 旋转动画；由 `辅助脚本目录/make_test_glb.py` 生成 |
| `loader_probe.html` | 1,620 B | importmap 映射 `../vendor/three.module.js` 与 `../vendor/addons/`；加载 GLB、`Box3` 量测、`AnimationMixer` 播放 0.5s 后渲染并暴露 `window.__probe` |
| `v030_probe.png` | 4,353 B | 渲染结果截图 |
| `../vendor/three.module.js` | 1,272,972 B | Three.js r160（与 v0.2.3 同版本） |
| `../vendor/addons/loaders/GLTFLoader.js` | 108,522 B | `three@0.160.0` 本地化 |
| `../vendor/addons/utils/BufferGeometryUtils.js` | 31,906 B | `GLTFLoader` 依赖 |

## 实测结果（Playwright + Chrome，SwiftShader WebGL）

第一次：
```json
{ "ok": true, "ms": 303.1, "revision": "160", "nodes": 1, "minY": 0, "height": 1,
  "animations": ["ProbeTurn"], "glInfo": { "calls": 1, "triangles": 12 } }
```

第二次复测：`ms = 411.1`，其余字段完全一致。

页面错误：无 `pageerror`；仅有一条 `favicon.ico` 404 与 SwiftShader 的 `ReadPixels` 性能提示，均不影响加载与渲染。

## 验证中修复的问题（仅测试资产）

1. `loader_probe.html` 的 importmap 相对路径从 `../vendor/...` 定位到服务根 `/vendor/`，补齐 `vendor/three.module.js` 后 404 消失。
2. 测试 GLB 中动画 sampler 误引用 accessor `3 / 4`，实际新增 accessor 索引为 `2 / 3`，导致 `Cannot read properties of undefined (reading 'bufferView')`；修正后加载成功。同时把 JSON chunk 的 4 字节对齐填充由 `0x00` 改为 glTF 规范要求的空格 `0x20`。

## 结论

`GLTFLoader` 本地加载、模型尺寸与脚底对齐、GLB 内嵌动画播放、WebGL 渲染四项全部可用；可作为后续 `CharacterAdapter` 接入真实角色 GLB 的技术基础。本验证未改动 v0.2.3 的场景、路径、摄像机与四镜头参数。
