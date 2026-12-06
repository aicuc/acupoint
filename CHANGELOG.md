# Changelog

All notable changes to **GuanXue (观穴) 3D Oriental Acupoint Atlas** are documented in this file.

## [2.2.0] - 2026-12-07

### Features
- Added `src/scene/locating-guide.js` to render 3D surface-hugging proportional bone rulers (`骨度比例尺`), anatomical landmark diamonds (`歧骨`、`外膝眼`、`内踝尖`、`耳尖`、`肩胛内缘`等), division ticks, and animated finder pulses directly on the 3D human body for all 152 modeled acupoints.
- Upgraded the active acupoint callout into a tethered `#pinLocCard` directly beside the 3D acupoint with posture badge, formula line, Renji tip, and `↺ 重演` button, plus non-overlapping vertical layout and bottom-left legend avoidance.
- Added `[✓ 取穴导引]` bottom toggle (`#showGuide`), `🔗` one-click acupoint share link button (`#sharePoint`), and `?point=CODE&mat=MODE` deep-link URL state sync.
- Expanded `tests/atlas.test.mjs` to validate all 152 3D guide specifications and anchor coordinates.

## [2.1.0] - 2026-12-07

### Features
- Added `src/data/locating.js` with complete acupoint localization guidance across all 152 modeled 3D acupoints, integrating standard anatomical positioning with practical Renji (《人纪》) bone-proportion and posture locating techniques, classical safety notes, and a collapsible 同身寸 (proportional cun) reference chart.
- Added a dedicated **02 取穴方法与《人纪》定位** dossier card in `index.html` and `src/styles/main.css`, meridian-level locating fallback hints for catalog-only points, posture-aware search matching, and locating hints in 3D marker hover tooltips.
- Expanded `tests/atlas.test.mjs` to validate full 152-point locating coverage and proportional measurement standards.

## [2.0.0] - 2026-11-13

### Architecture & Engineering Standards
- Restructured the repository from a flat `/docs` bundle into a standard modular codebase (`src/data`, `src/scene`, `src/styles`, `src/vendor`, `scripts`, `tests`, `assets`, `licenses`).
- Moved `index.html` and `.nojekyll` to repository root so GitHub Pages deploys cleanly from `/ (root)`.
- Added root `MIT LICENSE`, `package.json` (`type: "module"`), `.editorconfig`, `.gitignore`, `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/`, and GitHub Actions CI (`npm run check` & `npm test`).
- Added zero-dependency Node static dev server (`scripts/dev-server.mjs`), link/import integrity checker (`scripts/check-integrity.mjs`), and `node:test` test suite (`tests/atlas.test.mjs`).

### 3D Rendering & UI/UX Upgrade
- Upgraded WebGL rendering with equirectangular studio reflection dome and custom GLSL sculptural shaders (`jade`, `bronze`, `xray`, `ivory`).
- Added dynamic 12-branch **Ziwu Liuzhu (子午流注)** celestial compass pedestal synced with current system time and active meridian shortcut (`#shichenBtn`).
- Added surface-normal glowing golden light needle (`needleGroup`) and breathing dual reticle for the active acupoint.
- Upgraded meridian conduits to surface-hugging `CatmullRomCurve3` tubes and fixed world-space scaling artifacts.
- Upgraded 149 traditional symptom associations in `src/scene/effects.js` with animated gold-to-cyan GLSL Qi wave shaders, target halos, and non-overlapping SVG elbow leader callouts (`#leaderLines`).
- Redesigned UI around deep obsidian ink / celadon jade / imperial gold editorial theme with 4x4 meridian filter matrix, special-point seal badges, meridian progression bar, and keyboard navigation (`/`, `←`, `→`, `Escape`).
