# Contributing to GuanXue (观穴)

欢迎参与 **观穴 (GuanXue)** 开源项目的贡献！无论是完善剩余穴位三维坐标与《人纪》取穴法、参与英语/日语/韩语多语言翻译、还是优化 `<acupoint-3d-atlas>` 组件与 GLSL 着色器，我们都非常欢迎你的 Pull Request！

---

## 🎯 欢迎认领的开源任务 · Open Contributor Tracks

### 1. 补充剩余 211 个未建模正经穴 3D 坐标与取穴法（Good First Issue）
目前图谱已建模 **152 个 3D 穴位**，完整十四经 361 穴尚余 **209 个正经穴** 等待三维定位补充。**即便只补充 1 个经脉片段或几个穴位，也非常欢迎直接提 PR！**
- 在 `src/data/points.js` 的 `extraPoints` 中添加空间坐标与体表部位。
- 在 `src/data/locating.js` 的 `locatingMethods` 中添加 `posture`、`locate`、`renji`（如有需要附加 `caution`）。
- 运行 `npm run build:data && npm run check && npm test`，测试会自动校对你的新增穴位坐标边界与取穴法完整性！

### 2. 多语言国际化翻译（`en` / `ja` / `ko` / `zh-TW`）
- 为 `README.md`、UI 词汇、WHO 国际标准英文穴名或日语/韩语经穴译名提交本地化词典与双语支持。

### 3. 组件与 3D 视觉体验增强
- 完善 `<acupoint-3d-atlas>` Web Component（`src/lib/acupoint-viewer.js`）及 React / Vue 使用示例（`examples/`）。
- 新增随堂“点穴练习测验”、互动“同身寸手测标尺”或改进着装/骨骼透明层次与无障碍（A11y）支持。

---

## 🛠️ 本地开发、打包验证与测试

本项目坚持 **零外部运行依赖**（Pure Vanilla ES Modules + Three.js r170）：

```bash
git clone https://github.com/aicuc/3d-acupoint-atlas.git
cd 3d-acupoint-atlas

# 启动内置开发服务器（默认 http://127.0.0.1:4173，可同时预览 /examples/embed-demo.html）
npm start

# 重新导出结构化 JSON 数据包 (data/acupoint-atlas.json)
npm run build:data

# 运行资源引用、ESM 导入与语法校验
npm run check

# 运行全部数据集、SDK 与几何投影单元测试
npm test

# 预检即将发布到 npm 的压缩包结构
npm pack --dry-run
```

---

## 📁 模块目录速查 · Architecture Overview

| 目录 / 文件 | 职责说明 |
| --- | --- |
| `index.html` & `src/main.js` | 观穴独立官网界面入口与交互控制器 |
| `src/lib/acupoint-viewer.js` | `<acupoint-3d-atlas>` 零依赖 Web Component（Shadow DOM 封装） |
| `src/lib/index.js` & `index.d.ts` | npm 包统一导出入口与 TypeScript 类型声明 |
| `src/scene/atlas-scene.js` | 共享 Three.js 3D 人体经穴舞台引擎 (`mountAcupointAtlas`) |
| `src/scene/locating-guide.js` | 152 穴 3D 体表骨度比例标尺、解剖基准锚点与寻穴动画引擎 |
| `src/scene/effects.js` | 149 组循经主治流光弧线与自定义 GLSL 脉冲着色器 |
| `src/scene/human-model.js` | CC0 人体三维网格数据解码与体表最近点投射 (`nearestSurface`) |
| `src/data/index.js` | 纯 JS 数据查询 SDK（`getAcupoint`、`searchAcupoints`、`getLocatingMethod`） |
| `src/data/catalog.js` / `points.js` / `locating.js` | 十四经 361 穴目录、152 穴 3D 坐标与《人纪》取穴法数据源 |
| `data/acupoint-atlas.json` | 一键生成的完整结构化 JSON 数据集 |
| `examples/embed-demo.html` | `<acupoint-3d-atlas>` 10 行代码嵌入示例 |
| `tests/atlas.test.mjs` | 基于 `node:test` 的全面单元测试套件 |
