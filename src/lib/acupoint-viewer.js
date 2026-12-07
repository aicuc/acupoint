/**
 * Self-contained Web Component `<acupoint-3d-atlas>` built on Three.js r170.
 * Can be dropped into plain HTML, React, Vue, Svelte, or Next.js without build config.
 *
 * Attributes:
 *   point="LI4|ST36|CV12..."
 *   material="jade|bronze|xray|ivory"
 *   view="front|side|back|head|hand|foot"
 *   guide="true|false"
 *   effects="true|false"
 *   lines="true|false"
 *   labels="true|false"
 *   auto-rotate="true|false"
 *   controls="true|false"
 */
import { mountAcupointAtlas, MATERIAL_MODES, CAMERA_VIEWS } from '../scene/atlas-scene.js';
import { modeledAcupoints } from '../data/index.js';

const VIEWER_STYLES = `
:host {
  display: block;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 460px;
  background: radial-gradient(ellipse at 50% 42%, #0e2430 0%, #050a0f 75%);
  border-radius: 14px;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif;
  color: #edf4f7;
}
.stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: inherit;
}
#canvas, #leaderLines, #labels, #effectLabels, #guideLabels {
  position: absolute;
  inset: 0;
}
#canvas canvas {
  display: block;
  width: 100%;
  height: 100%;
}
#leaderLines {
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 2;
}
#labels, #effectLabels {
  pointer-events: none;
  z-index: 3;
}
#guideLabels {
  pointer-events: none;
  z-index: 4;
}
.leader-path {
  fill: none;
  stroke: rgba(155, 224, 224, 0.34);
  stroke-width: 1;
}
.leader-path.key { stroke: rgba(245, 204, 126, 0.45); }
.leader-path.selected { stroke: #f5cc7e; stroke-width: 1.4; }
.leader-path.effect { stroke: rgba(110, 242, 222, 0.72); stroke-width: 1.25; stroke-dasharray: 3.5 2.5; }
.leader-path.guide { stroke: rgba(245, 204, 126, 0.9); stroke-width: 1.5; stroke-dasharray: 4.5 2.5; }
.leader-dot { fill: rgba(175, 238, 232, 0.7); }
.leader-dot.key { fill: #f5cc7e; }
.leader-dot.selected { fill: #fff6d6; }
.leader-dot.effect { fill: #6ef2de; }
.leader-dot.guide { fill: #fff6d6; stroke: rgba(245, 204, 126, 0.85); stroke-width: 1.5; }
.pin-label, .effect-label {
  position: absolute;
  white-space: nowrap;
  pointer-events: auto;
  background: rgba(8, 19, 29, 0.86);
  border: 1px solid rgba(165, 230, 235, 0.22);
  backdrop-filter: blur(10px);
  border-radius: 6px;
  padding: 2px 7px;
  font-size: 10.5px;
  color: #dcebf2;
  cursor: pointer;
  transform: translate(0, -50%);
}
.pin-label[data-align="left"], .effect-label[data-align="left"] {
  transform: translate(-100%, -50%);
}
.pin-label[hidden], .effect-label[hidden], .landmark-pill[hidden], .ruler-badge-pill[hidden], .pin-loc-card[hidden], .hover-tip[hidden] {
  display: none;
}
.pin-label small {
  margin-left: 5px;
  font-size: 9px;
  color: #f5cc7e;
  font-family: ui-monospace, monospace;
}
.effect-label {
  border-color: rgba(110, 242, 222, 0.48);
  color: #b8fff3;
}
.landmark-pill {
  position: absolute;
  transform: translate(-50%, -100%);
  padding: 2px 7px;
  border-radius: 999px;
  font-size: 9.5px;
  font-weight: 500;
  color: #a9fff2;
  background: rgba(6, 18, 26, 0.86);
  border: 1px solid rgba(110, 242, 222, 0.52);
  white-space: nowrap;
  pointer-events: none;
}
.landmark-pill.clickable {
  pointer-events: auto;
  cursor: pointer;
  color: #ffe8b0;
  border-color: rgba(245, 204, 126, 0.65);
  transition: transform 0.16s ease, background 0.16s ease;
}
.landmark-pill.clickable:hover {
  background: rgba(245, 204, 126, 0.2);
  transform: translate(-50%, -100%) scale(1.05);
}
.ruler-badge-pill {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 9px;
  font-weight: 600;
  color: #ffe8b0;
  background: rgba(20, 16, 8, 0.9);
  border: 1px solid rgba(245, 204, 126, 0.58);
  pointer-events: none;
  white-space: nowrap;
}
.pin-loc-card {
  position: absolute;
  z-index: 6;
  width: 218px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(7, 16, 25, 0.92);
  border: 1px solid rgba(245, 204, 126, 0.58);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.58);
  backdrop-filter: blur(14px);
  pointer-events: auto;
  transform: translate(0, -50%);
}
.pin-loc-card[data-align="left"] { transform: translate(-100%, -50%); }
.pin-loc-head { display: flex; align-items: center; gap: 5px; }
.pin-loc-point { font-size: 11px; font-weight: 600; color: #fff6d6; white-space: nowrap; }
.pin-loc-posture {
  font-size: 9px; color: #6ef2de; background: rgba(110, 242, 222, 0.1);
  border: 1px solid rgba(110, 242, 222, 0.25); border-radius: 999px;
  padding: 1px 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.pin-loc-replay {
  margin-left: auto; border: 1px solid rgba(245, 204, 126, 0.36);
  background: rgba(245, 204, 126, 0.1); color: #f5cc7e;
  border-radius: 5px; padding: 1px 5px; font-size: 9px; cursor: pointer;
}
.pin-loc-formula {
  margin: 5px 0 4px; padding: 3px 6px; border-radius: 5px;
  background: rgba(245, 204, 126, 0.08); border-left: 2px solid #f5cc7e;
  font-size: 9.5px; line-height: 1.38; color: #ffe8b0;
}
.pin-loc-tip { display: none; }
.pin-loc-actions { display: flex; gap: 4px; margin-top: 5px; }
.pin-act-btn {
  flex: 1; border: 1px solid rgba(110, 242, 222, 0.28);
  background: rgba(110, 242, 222, 0.08); color: #cde8e4;
  border-radius: 5px; padding: 2px 4px; font-size: 9.5px; cursor: pointer;
}
.pin-act-btn:hover, .pin-act-btn.active {
  border-color: #f5cc7e; background: rgba(245, 204, 126, 0.2); color: #fff6d6;
}
.hover-tip {
  position: absolute; z-index: 9; pointer-events: none;
  transform: translate(-50%, calc(-100% - 14px));
  background: rgba(7, 17, 26, 0.95); border: 1px solid rgba(245, 204, 126, 0.58);
  border-radius: 8px; padding: 6px 10px; color: #fff; font-size: 11.5px;
}
.hover-tip small { color: #f5cc7e; margin-left: 5px; }
.hover-tip .hover-loc { margin-top: 3px; font-size: 10.5px; color: #9de8dc; max-width: 240px; }
.hud-bar {
  position: absolute; left: 12px; right: 12px; bottom: 12px; z-index: 7;
  display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: center;
  pointer-events: none;
}
.hud-bar[hidden] { display: none; }
.hud-group {
  display: inline-flex; gap: 4px; padding: 4px 6px; border-radius: 999px;
  background: rgba(7, 16, 25, 0.84); border: 1px solid rgba(110, 242, 222, 0.24);
  backdrop-filter: blur(10px); pointer-events: auto;
}
.hud-btn {
  border: 1px solid transparent; background: transparent; color: #b7cad4;
  border-radius: 999px; padding: 3px 9px; font-size: 11px; cursor: pointer;
}
.hud-btn:hover { color: #fff; background: rgba(255, 255, 255, 0.06); }
.hud-btn.active {
  color: #f5cc7e; background: rgba(245, 204, 126, 0.14);
  border-color: rgba(245, 204, 126, 0.42);
}
`;

const BaseHTMLElement = typeof globalThis.HTMLElement === 'function' ? globalThis.HTMLElement : class {};

export class Acupoint3DAtlasElement extends BaseHTMLElement {
  static get observedAttributes() {
    return ['point', 'material', 'view', 'guide', 'effects', 'lines', 'labels', 'auto-rotate', 'controls'];
  }

  constructor() {
    super();
    this._atlas = null;
    this._syncing = false;
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>${VIEWER_STYLES}</style>
        <div class="stage">
          <div id="canvas"></div>
          <svg id="leaderLines" aria-hidden="true"></svg>
          <div id="labels"></div>
          <div id="effectLabels"></div>
          <div id="guideLabels" aria-hidden="true"></div>
          <div id="pinLocCard" class="pin-loc-card" hidden>
            <div class="pin-loc-head">
              <span id="pinLocPoint" class="pin-loc-point"></span>
              <span id="pinLocPosture" class="pin-loc-posture"></span>
              <button id="cardReplayGuide" class="pin-loc-replay" type="button" title="重演 3D 骨度寻穴">↺</button>
            </div>
            <div id="pinLocFormula" class="pin-loc-formula"></div>
            <div class="pin-loc-actions">
              <button class="pin-act-btn" data-therapy="needle" type="button">🪡 施针</button>
              <button class="pin-act-btn" data-therapy="moxa" type="button">🔥 悬灸</button>
              <button class="pin-act-btn" data-therapy="press" type="button">👍 按揉</button>
            </div>
          </div>
          <div id="hoverTip" class="hover-tip" hidden></div>
          <div id="hudBar" class="hud-bar">
            <div class="hud-group" role="group" aria-label="材质">
              <button class="hud-btn" data-mat="jade" type="button">青玉</button>
              <button class="hud-btn" data-mat="bronze" type="button">铜人</button>
              <button class="hud-btn" data-mat="xray" type="button">透影</button>
              <button class="hud-btn" data-mat="ivory" type="button">素雕</button>
            </div>
            <div class="hud-group" role="group" aria-label="视角">
              <button class="hud-btn" data-view="front" type="button">正面</button>
              <button class="hud-btn" data-view="back" type="button">背面</button>
              <button class="hud-btn" data-action="focus" type="button">聚焦</button>
            </div>
          </div>
        </div>
      `;
    }
    if (!this._atlas) this._mount();
  }

  disconnectedCallback() {
    this._atlas?.destroy();
    this._atlas = null;
  }

  attributeChangedCallback(name, _oldVal, newVal) {
    if (!this._atlas || this._syncing) return;
    if (name === 'point' && newVal) this._atlas.selectPoint(newVal, { focus: true });
    else if (name === 'material' && MATERIAL_MODES.includes(newVal)) this._atlas.setBodyMaterial(newVal);
    else if (name === 'view' && CAMERA_VIEWS.includes(newVal)) this._atlas.setView(newVal);
    else if (name === 'guide') this._atlas.setShowGuide(newVal !== 'false');
    else if (name === 'effects') this._atlas.setShowEffects(newVal !== 'false');
    else if (name === 'lines') this._atlas.setShowLines(newVal !== 'false');
    else if (name === 'labels') this._atlas.setShowLabels(newVal !== 'false');
    else if (name === 'auto-rotate') this._atlas.setAutoRotate(newVal === 'true' || newVal === '');
    else if (name === 'controls') this._syncHudVisibility();
  }

  _syncHudVisibility() {
    const hud = this.shadowRoot?.getElementById('hudBar');
    if (hud) hud.hidden = this.getAttribute('controls') === 'false';
  }

  _mount() {
    const q = (id) => this.shadowRoot.getElementById(id);
    const mat = this.getAttribute('material') || 'jade';
    const view = this.getAttribute('view') || 'front';

    this._syncHudVisibility();
    this._atlas = mountAcupointAtlas(q('canvas'), {
      point: this.getAttribute('point') || 'LI4',
      material: mat,
      view,
      showGuide: this.getAttribute('guide') !== 'false',
      showEffects: this.getAttribute('effects') !== 'false',
      showLines: this.getAttribute('lines') !== 'false',
      showLabels: this.getAttribute('labels') !== 'false',
      autoRotate: this.getAttribute('auto-rotate') === 'true' || this.getAttribute('auto-rotate') === '',
      avoidLegendBottomLeft: false,
      overlays: {
        leaderSvgEl: q('leaderLines'),
        labelsEl: q('labels'),
        effectLabelsEl: q('effectLabels'),
        guideLabelsEl: q('guideLabels'),
        pinLocCardEl: q('pinLocCard'),
        pinLocPointEl: q('pinLocPoint'),
        pinLocPostureEl: q('pinLocPosture'),
        pinLocFormulaEl: q('pinLocFormula'),
        hoverTipEl: q('hoverTip'),
      },
      onTherapyChange: (st) => {
        this.shadowRoot.querySelectorAll('[data-therapy]').forEach((b) => {
          b.classList.toggle('active', b.dataset.therapy === st.mode);
        });
      },
      onSelect: (pt) => {
        this._syncing = true;
        this.setAttribute('point', pt.code);
        this._syncing = false;
        this.dispatchEvent(new CustomEvent('pointselect', { detail: pt, bubbles: true, composed: true }));
      },
      onMaterialChange: (mode) => {
        this.shadowRoot.querySelectorAll('[data-mat]').forEach((b) => b.classList.toggle('active', b.dataset.mat === mode));
      },
      onViewChange: (v) => {
        this.shadowRoot.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === v));
      },
    });

    q('cardReplayGuide').onclick = () => this._atlas?.replayGuide();
    this.shadowRoot.querySelectorAll('[data-therapy]').forEach((b) => {
      b.onclick = () => {
        const cur = this._atlas?.getTherapyState()?.mode;
        this._atlas?.setTherapyMode(cur === b.dataset.therapy ? 'none' : b.dataset.therapy, { focus: true });
      };
    });
    this.shadowRoot.querySelectorAll('[data-mat]').forEach((b) => {
      b.onclick = () => this.setMaterial(b.dataset.mat);
    });
    this.shadowRoot.querySelectorAll('[data-view]').forEach((b) => {
      b.onclick = () => this.setView(b.dataset.view);
    });
    const focusBtn = this.shadowRoot.querySelector('[data-action="focus"]');
    if (focusBtn) focusBtn.onclick = () => this.focusPoint();

    this.dispatchEvent(
      new CustomEvent('ready', { detail: { modeledCount: modeledAcupoints.length }, bubbles: true, composed: true })
    );
  }

  selectPoint(codeOrId, focus = true) {
    return this._atlas?.selectPoint(codeOrId, { focus }) || null;
  }

  setMaterial(mode) {
    this._atlas?.setBodyMaterial(mode);
  }

  setView(view) {
    this._atlas?.setView(view);
  }

  focusPoint() {
    this._atlas?.focusPoint();
  }

  replayGuide() {
    this._atlas?.replayGuide();
  }

  setTherapyMode(mode, options) {
    return this._atlas?.setTherapyMode(mode, options) || null;
  }

  setShichenBranch(branchIdx, options) {
    return this._atlas?.setShichenBranch(branchIdx, options) || null;
  }
}

export function registerAcupointViewer(tagName = 'acupoint-3d-atlas') {
  if (typeof globalThis.customElements !== 'undefined' && !globalThis.customElements.get(tagName)) {
    globalThis.customElements.define(tagName, Acupoint3DAtlasElement);
  }
  return tagName;
}

registerAcupointViewer();
