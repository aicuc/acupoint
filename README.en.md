<div align="center">

# GuanXue (观穴) · 3D Oriental Acupoint & Meridian Atlas
### Zero-Dependency Three.js `<acupoint-3d-atlas>` Web Component, 361-Point Dataset & Interactive Studio

[**🇨🇳 简体中文**](./README.md) · [**🇺🇸 English**](./README.en.md)

[![Live Demo](https://img.shields.io/badge/🌐_Live_Interactive_Demo-Open_3D_Studio-2dd4bf?style=for-the-badge)](https://aicuc.github.io/3d-acupoint-atlas/)
[![GitHub Stars](https://img.shields.io/github/stars/aicuc/3d-acupoint-atlas?style=for-the-badge&logo=github&color=f5cc7e)](https://github.com/aicuc/3d-acupoint-atlas/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/aicuc/3d-acupoint-atlas?style=for-the-badge&logo=github&color=38bdf8)](https://github.com/aicuc/3d-acupoint-atlas/network/members)
[![CI](https://img.shields.io/github/actions/workflow/status/aicuc/3d-acupoint-atlas/ci.yml?branch=main&style=for-the-badge&label=CI)](https://github.com/aicuc/3d-acupoint-atlas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](./LICENSE)

*Bridging classical Song Dynasty bronze acupoint sculpture aesthetics (《天圣针灸铜人》·《内景图》) with modern WebGL 3D spatial anatomy, proportional bone-ruler guidance, and zero-dependency ES Modules.*

[**👉 Launch Live 3D Atlas**](https://aicuc.github.io/3d-acupoint-atlas/) · [**🧩 Web Component Embed Demo**](https://aicuc.github.io/3d-acupoint-atlas/examples/embed-demo.html) · [**🤝 Good First Issues**](https://github.com/aicuc/3d-acupoint-atlas/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

</div>

---

## 📸 Interactive 3D Preview

![GuanXue 3D Oriental Acupoint Atlas & On-Body Proportional Bone Ruler](assets/preview.png)

---

## ✨ Why GuanXue?

Traditional meridian charts flatten a 3D human body onto 2D paper, making proportional measurement (*cun* / 骨度分寸) and anatomical landmarks hard to grasp. **GuanXue** turns classical meridian knowledge into an interactive, inspectable 3D spatial instrument:

- 🏺 **4 Custom GLSL Sculptural Shaders**: Switch seamlessly between **Celadon Jade (`jade`)**, **Song Imperial Bronze (`bronze`)**, **Holographic X-Ray (`xray`)**, and **Medical Ivory (`ivory`)**.
- 📐 **On-Body 3D Proportional Bone Rulers (`骨度分寸`)**: Clicking any of the **152 3D-modeled acupoints** projects golden surface-hugging measurement rulers, division ticks (e.g. *8 cun halved = 4 cun*), spinal/midline skeletal reference axes, and clickable anatomical anchor pills directly onto the 3D mesh.
- 🎯 **Symptom Reverse Lookup, Classical Point Pairings & Blind 3D Quiz**: Search 60+ everyday symptoms, visualize multi-point resonance halos (*Four Gates 四关穴*, *Four Command Points 四总穴*), or hide all labels to test your 3D locating accuracy in proportional *cun*.
- 🎬 **100dvh Cinema Mode & Automated Meridian Tour**: Zero-chrome fullscreen exploration stepping sequentially along active meridian pathways with spotlight dimming.
- 🧭 **Real-Time Ziwu Liuzhu (子午流注) 12-Branch Compass**: Highlights the meridian governing the current two-hour solar/lunar period.
- 📦 **Zero External Runtime Dependencies**: Ships as a standalone static site, a Shadow-DOM `<acupoint-3d-atlas>` Web Component (works in React, Vue, Svelte, Astro, or plain HTML), and a pure-JS/JSON dataset SDK usable in Node, Deno, Bun, or Edge runtimes.

---

## 📦 Install & Embed in 30 Seconds

```bash
npm install github:aicuc/3d-acupoint-atlas
```

### 1. Drop-in `<acupoint-3d-atlas>` Web Component

```html
<script type="module">
  import 'guanxue-3d-acupoint-atlas/viewer';
</script>

<acupoint-3d-atlas
  point="ST36"
  material="jade"
  guide="true"
  controls="true"
  style="width: 100%; height: 640px;">
</acupoint-3d-atlas>
```

### 2. Programmatic Three.js Scene Engine

```js
import { mountAcupointAtlas } from 'guanxue-3d-acupoint-atlas/scene';

const atlas = mountAcupointAtlas(document.getElementById('stage'), {
  point: 'LI4',
  material: 'bronze',
  showGuide: true,
  onSelect: (pt) => console.log(pt.code, pt.name, pt.locating),
});
```

### 3. Pure Data SDK (Zero DOM / Zero Three.js Dependency)

```js
import { getAcupoint, searchAcupoints, getLocatingMethod } from 'guanxue-3d-acupoint-atlas/data';
import atlasJson from 'guanxue-3d-acupoint-atlas/data.json' with { type: 'json' };

console.log(getAcupoint('LI4'));
console.log(getLocatingMethod('ST36'));
console.log(atlasJson.counts); // { channels: 14, catalogTotal: 363, modeled3D: 152, ... }
```

---

## 🍴 Fork & Contribute in 5 Minutes (Contributors Welcome!)

Whether you're a Three.js graphics engineer, TCM student, educator, or translator, **GuanXue is designed to be effortless to fork, customize, and contribute to**:

1. **Map Remaining 3D Acupoints (`Good First Issue`)**: 152 of 361 classical meridian points already have 3D surface coordinates + bone-ruler guides. Adding 1–3 points in `src/data/points.js` & `src/data/locating.js` and running `npm test` takes ~5 minutes!
2. **WHO Standard English / Japanese / Korean Localization**: Help expand bilingual terminology across all 361 points.
3. **Fork for Teaching & Research**: Fork the repo and enable **Settings → Pages → `main` `/ (root)`** to deploy your own customized 3D meridian study deck in 60 seconds.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for step-by-step instructions.

---

## 🚀 Local Development & Verification

```bash
git clone https://github.com/aicuc/3d-acupoint-atlas.git
cd 3d-acupoint-atlas

npm start            # Start zero-dependency local dev server (http://127.0.0.1:4173)
npm run build:data   # Rebuild deterministic data/acupoint-atlas.json
npm run check        # Verify HTML asset links, importmap, ESM imports & JS syntax
npm test             # Run automated node:test suite
```

---

## 🌌 Interactive Open Atlas Ecosystem by [@aicuc](https://github.com/aicuc)

Explore our sibling **zero-dependency, embeddable 3D & visual interactive atlases**:

| Project | Domain | Live Interactive Studio | Repository |
| :--- | :--- | :--- | :--- |
| **🏺 观穴 GuanXue** | 3D Oriental Acupoint & Meridian Atlas | [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) | [aicuc/3d-acupoint-atlas](https://github.com/aicuc/3d-acupoint-atlas) |
| **⚡ 观痛 GuanTong** | 3D Myofascial Trigger Point & Referred Pain Atlas | [Live Demo](https://aicuc.github.io/trigger-point-atlas/) | [aicuc/trigger-point-atlas](https://github.com/aicuc/trigger-point-atlas) |
| **🍵 观草 GuanCao** | Oriental Botanical Tea & Thermal Balance Compass | [Live Demo](https://aicuc.github.io/herbal-tea-compass/) | [aicuc/herbal-tea-compass](https://github.com/aicuc/herbal-tea-compass) |
| **🏯 观构 GuanGou** | 3D Ancient Chinese Timber, Dougong & Joinery Exploded Atlas | [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) | [aicuc/dougong-3d-atlas](https://github.com/aicuc/dougong-3d-atlas) |
| **🚨 破门 PoMen** | 3D EV Emergency Mechanical Release & Escape Atlas | [Live Demo](https://aicuc.github.io/ev-escape-atlas/) | [aicuc/ev-escape-atlas](https://github.com/aicuc/ev-escape-atlas) |
| **🏠 透壁 TouBi** | 3D Home Hidden Plumbing, Odor & Inspection X-Ray Lab | [Live Demo](https://aicuc.github.io/home-xray-lab/) | [aicuc/home-xray-lab](https://github.com/aicuc/home-xray-lab) |
| **💊 辨药 BianYao** | Household OTC Medication Overlap & APAP Conflict Radar | [Live Demo](https://aicuc.github.io/otc-conflict-radar/) | [aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar) |

---

## ⚠️ Medical Disclaimer

All 3D human meshes, acupoint coordinates, meridian conduits, proportional rulers, and classical locating notes in this repository are provided **strictly for cultural heritage visualization and educational reference**. They do **not** constitute clinical medical diagnosis, anatomical surgical guidance, or treatment advice. Always consult a licensed healthcare practitioner.
