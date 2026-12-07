# Changelog

All notable changes to **GuanXue (观穴) 3D Oriental Acupoint Atlas** are documented in this file.

## [2.5.0] - 2026-12-07

### Tactile Acupressure, Needling, Time-Scrub & Minimal-Prose UI Edition
- **Frontend Prose Slashed by 65%+ (`index.html`, `src/main.js`, `src/styles/main.css`)**:
  - Removed verbose static paragraphs across the left sidebar (`#summaryCounts`, `#channelSummary`, `.library-foot`), streamlined `#pinLocCard` by removing floating multi-line《人纪》paragraphs (`#pinLocTip`), converted the bottom-left legend into a compact collapsible `<details class="marker-legend">` (`? 图例`), and added a 1-click **`⇄ 宽屏舞台` (`#wideStageBtn`)** sidebar-collapse mode.
  - Replaced prose blocks in the right dossier with visual region/posture/formula chips, clickable symptom reverse-lookup tags (`.sym-chip`), and collapsible `<details class="compact-details">` drawers for classical《人纪》notes and literature references.
- **3D Interactive Tactile Therapy Console (`src/scene/tactile-therapy.js`, `src/scene/sound-fx.js`, `src/scene/atlas-scene.js`)**:
  - **`🪡 落针得气 (Interactive Needling)`**: Scrubbable needle depth & filigree-handle twirling (`0% → 100%`) along the skin surface normal, triggering concentric skin ripples, a glowing **3D Deqi (`得气`) meridian wave** propagating along active meridian conduits, and a synthesized Web Audio Oriental bronze chime.
  - **`🔥 艾灸温通 (Interactive Moxa Warming)`**: Hovering smoldering 3D moxa stick with rising ember/smoke particle plume, optional sparrow-pecking (`雀啄灸`) oscillation, and an expanding surface thermal warmth halo.
  - **`👍 指压节拍 (60s Guided Acupressure Breath Ring)`**: Synchronized 3D pulsing concentric rings and circular SVG dial guiding a `4s吸气-4s按压-4s呼气` tactile acupressure rhythm (`computeAcupressureBreathState`).
- **Interactive 24-Hour Ziwu Liuzhu Shichen Dial (`SHICHEN_CYCLE`, `#shichenPopover`, `setShichenBranch`)**: Added a 12-branch quick dial and real-time 24-hour time slider (`子 23:00 ⟷ 亥 21:00`) that physically rotates the 3D Ziwu Liuzhu compass pedestal and highlights each governing meridian sequentially around the body (with auto-play and `[↺ 当前时辰]` snap).

## [2.4.0] - 2026-12-07

### Usability, Immersion & Interactive Study Upgrades
- **Symptom Reverse Search & Favorites (`src/data/index.js`, `src/main.js`)**: Added 60+ traditional symptom keyword mappings (`牙痛`, `失眠`, `胃痛`, `恶心`, `腰痛`, etc.) with ranked search priority (`matchAcupointRank`), plus `localStorage` acupoint bookmarking (`★ 收藏`) and a dedicated favorites filter scope.
- **Classical Point Combinations (`classicCombos`)**: Added 6 classic clinical/study pairings (`四关穴`, `四总穴`, `调理中焦组`, `宁心安神组`, `颈肩舒通组`, `强腰固本组`) rendering simultaneous 3D golden multi-point resonance halos (`setComboCodes`).
- **3D Spotlight Dimming, Skeletal Axes & Clickable Landmarks (`src/scene/atlas-scene.js`, `src/scene/locating-guide.js`)**: Dimmed unrelated meridians/markers so the active meridian and 3D bone ruler stand out; added posterior vertebral (`C7–L4`) and anterior midline (`天突–耻骨`) skeletal reference axes, midpoint proportional cun badges (`.ruler-badge-pill`), and clickable landmark pills (`↗`) jumping directly to anchor acupoints.
- **True Cinema Fullscreen & Guided Meridian Tour (`▶ 循经漫游`)**: Upgraded `⛶ 沉浸探索` into a zero-chrome `100dvh` viewport with floating `#immersiveDock` controls and automated `startTour()` stepping sequentially along the active meridian with 3D locating rulers.
- **Interactive 3D Acupoint Locating Quiz (`🎯 寻穴测验`)**: Added blind 3D locating practice masking labels, hover tooltips, and gold key-point colors, scoring bilateral surface click accuracy in proportional `cun` and drawing a 3D surface correction arc.
- **Viewport & Mobile Responsive Polish (`src/styles/main.css`)**: Eliminated desktop outer page scroll (`min-height: 0` inside `100dvh`), split right dossier into `📐 定位与取穴` and `🌊 循行与配穴` tabs, and adapted stage HUDs cleanly for `<= 900px` mobile screens.

## [2.3.0] - 2026-12-07

### Library, Package Exports & Community Architecture
- Refactored core Three.js stage into a shared, framework-agnostic `mountAcupointAtlas` engine (`src/scene/atlas-scene.js`) with clean lifecycle `.destroy()` cleanup, shared by both the main website (`src/main.js`) and embeddable component consumers.
- Added self-contained `<acupoint-3d-atlas>` Web Component (`src/lib/acupoint-viewer.js`) powered by Shadow DOM, plus top-level library exports (`src/lib/index.js`), full TypeScript definitions (`src/lib/index.d.ts`), and runnable embed example (`examples/embed-demo.html`).
- Added pure JS data SDK (`src/data/index.js`) exposing `acupoints`, `modeledAcupoints`, `getAcupoint`, `searchAcupoints`, and `getLocatingMethod` without any Three.js runtime requirement.
- Added deterministic JSON dataset generator (`scripts/build-data.mjs`) outputting `data/acupoint-atlas.json` (363 points, 152 3D coordinates + locating methods, 149 associations, and proportional cun standards).
- Configured `package.json` `exports` (`"."`, `"./viewer"`, `"./scene"`, `"./data"`, `"./data.json"`), `files`, `types`, `sideEffects`, `.github/workflows/npm-publish.yml`, PR template, and contributor starter issue templates (`add acupoint`, `i18n translation`).

## [2.2.0] - 2026-12-07

### Features
- Added `src/scene/locating-guide.js` to render 3D surface-hugging proportional bone rulers (`骨度比例尺`), anatomical landmark diamonds (`歧骨`、`外膝眼`、`内踝尖`、`耳尖`、`肩胛内缘`等), division ticks, and animated finder pulses directly on the 3D human body for all 152 modeled acupoints.
- Upgraded the active acupoint callout into a tethered `#pinLocCard` directly beside the 3D acupoint with posture badge, formula line, Renji tip, and `↺ 重演` button, plus non-overlapping vertical layout and bottom-left legend avoidance.
- Added `[✓ 取穴导引]` bottom toggle (`#showGuide`), `🔗` one-click acupoint share link button (`#sharePoint`), and `?point=CODE&mat=MODE` deep-link URL state sync.
- Expanded `tests/atlas.test.mjs` to validate all 152 3D guide specifications and anchor coordinates.

## [2.1.0] - 2026-12-07

### Features
- Added `src/data/locating.js` with complete acupoint localization guidance across all 152 modeled 3D acupoints, integrating standard anatomical positioning with practical Renji (《人纪》) bone-proportion and posture locating techniques, classical safety notes, and a collapsible 同身寸 (proportional cun) reference chart.
- Added a dedicated **02 取穴方法** dossier card in `index.html` and `src/styles/main.css`, meridian-level locating fallback hints for catalog-only points, posture-aware search matching, and locating hints in 3D marker hover tooltips.
- Expanded `tests/atlas.test.mjs` to validate full 152-point locating coverage and proportional measurement standards.

## [2.0.0] - 2026-11-13

### Architecture & Engineering Standards
- Restructured the repository from a flat `/docs` bundle into a standard modular codebase (`src/data`, `src/scene`, `src/styles`, `src/vendor`, `scripts`, `tests`, `assets`, `licenses`).
- Moved `index.html` and `.nojekyll` to repository root so GitHub Pages deploys cleanly from `/ (root)`.
- Added root `MIT LICENSE`, `package.json` (`type: "module"`), `.editorconfig`, `.gitignore`, `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/`, and GitHub Actions CI (`npm run check` & `npm test`).
- Upgraded WebGL rendering with equirectangular studio reflection dome, custom GLSL sculptural shaders (`jade`, `bronze`, `xray`, `ivory`), dynamic 12-branch Ziwu Liuzhu compass pedestal, surface-hugging meridian conduits, glowing golden needle reticle, and non-overlapping SVG elbow leader lines.
