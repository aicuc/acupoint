<div align="center">

# 观穴 · 3D 东方人体经络穴位图谱
### GuanXue — Installable 3D Oriental Acupoint Web Component, Dataset & Interactive Atlas

[**🇨🇳 简体中文**](./README.md) · [**🇺🇸 English**](./README.en.md)

[![Live Demo](https://img.shields.io/badge/🌐_在线交互预览-Live_Demo-2dd4bf?style=for-the-badge)](https://aicuc.github.io/3d-acupoint-atlas/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/3d-acupoint-atlas?style=for-the-badge&logo=github&color=f5cc7e)](https://github.com/aicuc/3d-acupoint-atlas/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/3d-acupoint-atlas?style=for-the-badge&logo=github&color=38bdf8)](https://github.com/aicuc/3d-acupoint-atlas/network/members)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/3d-acupoint-atlas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/3d-acupoint-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

**融合传统中医《内景图》《天圣针灸铜人》美学与现代 WebGL 三维数字解剖的可视化开源图谱与可嵌入组件库**  
*A modular, zero-runtime-dependency 3D Three.js `<acupoint-3d-atlas>` Web Component, structured 361-point + Renji locating JSON dataset, and interactive TCM atlas.*

[**👉 在线 3D 交互图谱 (Live Demo)**](https://aicuc.github.io/3d-acupoint-atlas/) · [**🧩 嵌入示例 (Embed Demo)**](https://aicuc.github.io/3d-acupoint-atlas/examples/embed-demo.html) · [**🤝 参与开源贡献 (Good First Issues)**](https://github.com/aicuc/3d-acupoint-atlas/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

</div>

---

## 📸 预览截图 · Preview

![观穴 3D 东方人体经络穴位图谱与体表 3D 取穴导引预览](assets/preview.png)

---

## ✨ 核心特性 · Features

- 🏺 **四维博物级 3D 着色器材质（4 Custom GLSL Sculptural Shaders）**：**琉璃青玉 (`jade`)**、**天圣铜人 (`bronze`)**、**玄冥透影 (`xray`)**、**汉白素雕 (`ivory`)** 一键切换。
- 📐 **体表 3D 骨度取穴标尺与可点击解剖基准（On-Body 3D Locating Rulers & Skeletal Axes）**：全部 **152 个 3D 穴位**点击即在人体体表投影金色比例标尺、折量刻度标签（如 `8寸对半折取 = 4寸`）、脊柱/任脉骨骼参考轴与可一键联动跳转的基准穴位药丸（如 `神阙 ↗`），并在穴位旁浮现《人纪》口诀卡片。
- 🎬 **影院级全屏沉浸漫游与聚光灯降噪（Cinema Tour & Spotlight Dimming）**：开启 `⛶ 沉浸探索` 进入 `100dvh` 纯净内景舞台，支持 `▶ 循经漫游` 沿经脉顺序自动运镜逐穴演示，并自动压暗非当前经脉噪点，突出主经流光。
- 🎯 **3D 互动寻穴盲测与症状反向检索（Interactive 3D Locating Quiz & Reverse Search）**：支持输入常见症状（如 `牙痛`、`失眠`、`恶心`、`胃痛`、`腰痛`）反查穴位，提供本地 `★ 收藏夹`、6 组**经典配穴多穴共振环**（四关穴、四总穴等），以及隐去标签直接在 3D 人体落针评分纠偏的 **寻穴测验**。
- 🧭 **十二地支子午流注罗盘底座（Ziwu Liuzhu Compass）**：实时同步当前系统时辰并高亮当令经脉扇区。
- 📦 **可被其他项目直接安装依赖的组件与 JSON 数据包**：支持原生 `<acupoint-3d-atlas>` Web Component、`mountAcupointAtlas` 引擎 API、纯 JS 数据查询 SDK 与 `data/acupoint-atlas.json`（含 TypeScript `.d.ts` 类型提示，零外部运行依赖）。

---

## 📦 作为组件或数据包安装使用 · Install as a Library

无需任何额外打包依赖，可直接通过 GitHub 安装（发布至 npm 后亦支持 `npm install guanxue-3d-acupoint-atlas`）：

```bash
# 从 GitHub 直接安装到你的前端或 Node 项目中
npm install github:aicuc/3d-acupoint-atlas
```

### 1. 零配置嵌入 `<acupoint-3d-atlas>` Web Component（React / Vue / Svelte / 原生 HTML 通用）

```html
<script type="module">
  import 'guanxue-3d-acupoint-atlas/viewer';
</script>

<acupoint-3d-atlas
  point="CV12"
  material="jade"
  guide="true"
  controls="true"
  style="width: 100%; height: 640px;">
</acupoint-3d-atlas>
```

### 2. 调用共享 Three.js 场景引擎 (`mountAcupointAtlas`)

```js
import { mountAcupointAtlas } from 'guanxue-3d-acupoint-atlas/scene';

const atlas = mountAcupointAtlas(document.getElementById('stage'), {
  point: 'ST36',
  material: 'bronze',
  showGuide: true,
  onSelect: (pt) => console.log(pt.code, pt.locating?.renji),
});
```

### 3. 仅导入结构化经穴与《人纪》取穴数据（无 Three.js / 无 DOM 依赖，Node & Edge Runtime 均可用）

```js
import { getAcupoint, searchAcupoints, getLocatingMethod } from 'guanxue-3d-acupoint-atlas/data';
import atlasJson from 'guanxue-3d-acupoint-atlas/data.json' with { type: 'json' };

console.log(getAcupoint('合谷'));             // -> { code: 'LI4', pos: [...], locating: {...} }
console.log(getLocatingMethod('ST36').renji); // -> 《人纪》顺胫骨前嵴向上推至骨突顶住...
console.log(searchAcupoints('牙痛'));         // -> [合谷 LI4, 颊车 ST6, 下关 ST7, 内庭 ST44, ...]
console.log(atlasJson.counts);                // -> { channels: 14, catalogTotal: 363, modeled3D: 152, ... }
```

---

## 🚀 本地运行与测试 · Local Development

```bash
git clone https://github.com/aicuc/3d-acupoint-atlas.git
cd 3d-acupoint-atlas

npm start            # 启动本地开发预览 (http://127.0.0.1:4173，嵌入示例 /examples/embed-demo.html)
npm run build:data   # 从 src/data 生成最新 data/acupoint-atlas.json
npm run check        # 校验 index.html 引用、ESM 导入与语法
npm test             # 运行全部单元测试 (node:test)
npm pack --dry-run   # 预检 npm 发布包结构
```

---

## 🤝 欢迎外部贡献者加入 · Contributors Wanted

我们长期面向全球开源开发者与中医文化爱好者征集以下 Pull Request（详见 [CONTRIBUTING.md](CONTRIBUTING.md)）：

- 🧭 **补充剩余 209 个正经穴 3D 坐标与《人纪》取穴法**：目前已完成 152 穴 3D 建模，只需向 `src/data/points.js` 与 `src/data/locating.js` 补充若干穴位并运行 `npm test` 通过即可提交 PR（极适合 **Good First Issue**！）。
- 🌍 **多语言国际化（i18n）翻译**：欢迎认领 **English (`en`)**、**日本語 (`ja`)**、**한국어 (`ko`)** 或 **繁體中文 (`zh-TW`)** 的 UI 词汇与 WHO 标准穴位描述翻译。
- 🎨 **Web Component / Three.js 着色器与教学模式扩展**：欢迎优化 `<acupoint-3d-atlas>`、贡献 React/Vue 示例或开发「互动点穴随堂测验」。

---

## 🗂️ 仓库结构 · Repository Structure

```text
3d-acupoint-atlas/
├── .github/                     # CI 校验、npm Release 自动发布工作流与 PR/Issue 模板
├── assets/preview.png           # 高清交互预览图
├── data/acupoint-atlas.json     # 导出的 363 穴结构化 JSON 数据集（含 152 穴 3D 坐标与《人纪》取穴法）
├── examples/embed-demo.html     # <acupoint-3d-atlas> 独立嵌入演示页面
├── licenses/                    # CC0 人体网格与 MIT Three.js 第三方许可
├── scripts/                     # dev-server.mjs / build-data.mjs / check-integrity.mjs
├── src/
│   ├── data/                    # catalog.js / points.js / locating.js / index.js (纯 JS 数据 SDK)
│   ├── lib/                     # acupoint-viewer.js (<acupoint-3d-atlas>) / index.js / index.d.ts
│   ├── scene/                   # atlas-scene.js / locating-guide.js / effects.js / human-model.js
│   ├── styles/main.css          # 观穴独立主站样式表
│   ├── vendor/                  # Three.js r170 核心模块与 OrbitControls
│   └── main.js                  # 观穴独立官网主控
├── tests/atlas.test.mjs         # node:test 自动化测试套件
├── index.html                   # 观穴官网根入口（适配 GitHub Pages Root / 部署）
├── LICENSE                      # MIT License
└── package.json                 # 标准包配置与 exports 导出清单
```

---

## 🌐 部署与发布 · GitHub Pages & npm Publish

- **GitHub Pages**：Fork 后在 **Settings → Pages** 选择 `Deploy from a branch` → `main` → `/ (root)` 即可直接上线！
- **发布至 npm**：本仓库已配置 `.github/workflows/npm-publish.yml`；你只需在本地执行 `npm login && npm publish --access public`，或在仓库 Secrets 添加 `NPM_TOKEN` 后发布 GitHub Release 即可全自动发版。

## 🌌 开源交互图谱矩阵 · Open Interactive Atlas Suite

欢迎体验并 Star / Fork 同系列**零外部运行时依赖、可嵌入 Web Component** 的三维与可视化开源工具集：

| 项目 | 垂直领域 | 在线交互预览 | GitHub 仓库 |
| :--- | :--- | :--- | :--- |
| **🏺 观穴 GuanXue** | 3D 东方人体经络穴位与骨度取穴图谱 | [在线体验](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **⚡ 观痛 GuanTong** | 3D 肌筋膜激痛点与牵涉痛反查图谱 | [在线体验](https://aicuc.github.io/trigger-point-atlas/) | [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas) |
| **🍵 观草 GuanCao** | 东方节气食养与体质养生茶配伍罗盘 | [在线体验](https://aicuc.github.io/herbal-tea-compass/) | [aicuc/herbal-tea-compass](https://github.com/aicuc/herbal-tea-compass) |
| **🏯 观构 GuanGou** | 3D 东方古建斗拱榫卯与屋顶规制爆炸拆解图谱 | [在线体验](https://aicuc.github.io/dougong-3d-atlas/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **🚨 破门 PoMen** | 3D 新能源车断电机械开门与破窗逃生图谱 | [在线体验](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **🏠 透壁 TouBi** | 3D 房屋隐蔽工程与反味/漏水/串串房排查沙盘 | [在线体验](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **💊 辨药 BianYao** | 家庭药箱混吃冲突与中成药隐形西药雷达 | [在线体验](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## ⚠️ 免责声明 · Disclaimer

本项目中的三维人体模型、穴位空间坐标、体表同经连线、3D 骨度标尺与取穴要诀均为**传统文化科普与数字化可视化学习示意**，不代表真实解剖神经/血管通路或确定临床疗效，**不可用于临床针刺定位、医疗诊断或疾病治疗**。具体医学与针灸诊疗请务必咨询专业执业中医师。
