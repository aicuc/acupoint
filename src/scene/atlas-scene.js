/**
 * Reusable Three.js 3D human meridian & acupoint stage controller.
 * Shared by the standalone GuanXue web app and the <acupoint-3d-atlas> Web Component.
 */
import * as T from '../vendor/three.module.js';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { createHuman, nearestSurface } from './human-model.js';
import { associations, createEffects } from './effects.js';
import { createLocatingGuide } from './locating-guide.js';
import { createTactileTherapy, THERAPY_MODES } from './tactile-therapy.js';
import { createSoundEffects } from './sound-fx.js';
import {
  acupoints,
  modeledAcupoints,
  acupointsByCode,
  modeledByCode,
  channelColors,
  locatingMethods,
  normalizeSearchText,
  matchAcupointRank,
  getCurrentShichenMeridian,
  getShichenByIndex,
} from '../data/index.js';

export const MATERIAL_MODES = ['jade', 'bronze', 'xray', 'ivory'];
export const CAMERA_VIEWS = ['front', 'side', 'back', 'head', 'hand', 'foot'];
export { THERAPY_MODES };

function createStudioEnvironment(renderer) {
  const pmrem = new T.PMREMGenerator(renderer);
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#dff7f4');
    bg.addColorStop(0.28, '#1b4754');
    bg.addColorStop(0.55, '#091924');
    bg.addColorStop(1, '#04090f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    const drawSpot = (x, y, r, color) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    drawSpot(145, 76, 95, 'rgba(255, 224, 165, 0.65)');
    drawSpot(380, 92, 110, 'rgba(110, 242, 222, 0.6)');
    drawSpot(260, 120, 90, 'rgba(110, 175, 255, 0.35)');
  }
  const equirect = new T.CanvasTexture(c);
  equirect.mapping = T.EquirectangularReflectionMapping;
  equirect.colorSpace = T.SRGBColorSpace;
  const tex = pmrem.fromEquirectangular(equirect).texture;
  equirect.dispose();
  pmrem.dispose();
  return tex;
}

function createCompassPedestalTexture(activeBranchIdx) {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const cx = 512, cy = 512;

  const bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, 504);
  bg.addColorStop(0, 'rgba(110, 242, 222, 0.22)');
  bg.addColorStop(0.38, 'rgba(28, 78, 88, 0.14)');
  bg.addColorStop(0.84, 'rgba(10, 26, 36, 0.04)');
  bg.addColorStop(1, 'rgba(4, 10, 16, 0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1024);

  if (activeBranchIdx >= 0) {
    const startAng = (activeBranchIdx * Math.PI * 2) / 12 - Math.PI / 2 - Math.PI / 12;
    const endAng = startAng + Math.PI / 6;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 466, startAng, endAng);
    ctx.closePath();
    const sg = ctx.createRadialGradient(cx, cy, 140, cx, cy, 466);
    sg.addColorStop(0, 'rgba(245, 204, 126, 0.04)');
    sg.addColorStop(0.65, 'rgba(245, 204, 126, 0.18)');
    sg.addColorStop(1, 'rgba(245, 204, 126, 0.06)');
    ctx.fillStyle = sg;
    ctx.fill();
    ctx.restore();
  }

  const rings = [
    [474, 'rgba(110, 242, 222, 0.36)', 2],
    [454, 'rgba(245, 204, 126, 0.28)', 1.2],
    [372, 'rgba(110, 242, 222, 0.26)', 1.5],
    [296, 'rgba(110, 242, 222, 0.18)', 1],
    [210, 'rgba(245, 204, 126, 0.26)', 1.5],
    [136, 'rgba(110, 242, 222, 0.3)', 1.2],
  ];
  for (const [r, stroke, lw] of rings) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  for (let i = 0; i < 72; i++) {
    const ang = (i * Math.PI * 2) / 72;
    const major = i % 6 === 0;
    const r1 = major ? 450 : 460;
    const r2 = 474;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
    ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
    ctx.strokeStyle = major ? 'rgba(245, 204, 126, 0.65)' : 'rgba(110, 242, 222, 0.22)';
    ctx.lineWidth = major ? 2 : 1;
    ctx.stroke();
  }

  const branches = [
    '子 · 胆', '丑 · 肝', '寅 · 肺', '卯 · 大肠',
    '辰 · 胃', '巳 · 脾', '午 · 心', '未 · 小肠',
    '申 · 膀胱', '酉 · 肾', '戌 · 心包', '亥 · 三焦',
  ];
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  branches.forEach((label, idx) => {
    const ang = (idx * Math.PI * 2) / 12 - Math.PI / 2;
    const isNow = idx === activeBranchIdx;
    ctx.save();
    ctx.translate(cx + Math.cos(ang) * 412, cy + Math.sin(ang) * 412);
    ctx.rotate(ang + Math.PI / 2);
    ctx.font = `${isNow ? '700 24px' : '600 21px'} "Songti SC", "Noto Serif SC", serif`;
    ctx.fillStyle = isNow ? 'rgba(255, 228, 168, 0.96)' : 'rgba(205, 240, 236, 0.56)';
    ctx.fillText(label, 0, 0);
    ctx.restore();

    const lineAng = ang + Math.PI / 12;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(lineAng) * 210, cy + Math.sin(lineAng) * 210);
    ctx.lineTo(cx + Math.cos(lineAng) * 454, cy + Math.sin(lineAng) * 454);
    ctx.strokeStyle = 'rgba(110, 242, 222, 0.13)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  ctx.strokeStyle = 'rgba(245, 204, 126, 0.22)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, cy - 34, 34, -Math.PI / 2, Math.PI / 2);
  ctx.arc(cx, cy + 34, 34, -Math.PI / 2, Math.PI / 2, true);
  ctx.stroke();

  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

function attachSculpturalShader(mat, skinUniforms) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = skinUniforms.uTime;
    shader.uniforms.uRimColor = skinUniforms.uRimColor;
    shader.uniforms.uRimPower = skinUniforms.uRimPower;
    shader.uniforms.uRimStrength = skinUniforms.uRimStrength;
    shader.uniforms.uPatinaColor = skinUniforms.uPatinaColor;
    shader.uniforms.uPatinaStrength = skinUniforms.uPatinaStrength;
    shader.uniforms.uScanStrength = skinUniforms.uScanStrength;
    shader.uniforms.uContourStrength = skinUniforms.uContourStrength;
    shader.uniforms.uXrayFade = skinUniforms.uXrayFade;

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vObjPos;\nvarying vec3 vObjNormal;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvObjPos = position;\nvObjNormal = objectNormal;`);

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
         uniform float uTime;
         uniform vec3 uRimColor;
         uniform float uRimPower;
         uniform float uRimStrength;
         uniform vec3 uPatinaColor;
         uniform float uPatinaStrength;
         uniform float uScanStrength;
         uniform float uContourStrength;
         uniform float uXrayFade;
         varying vec3 vObjPos;
         varying vec3 vObjNormal;`
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
         vec3 vDir = normalize(vViewPosition);
         vec3 nDir = normalize(normal);
         float fresnel = pow(1.0 - clamp(abs(dot(nDir, vDir)), 0.0, 1.0), uRimPower);
         float breath = 0.5 + 0.5 * sin(vObjPos.y * 1.75 - uTime * 1.25);
         float contour = smoothstep(0.955, 0.995, abs(sin(vObjPos.y * 42.0))) * (0.25 + 0.75 * fresnel);
         float patina = clamp(smoothstep(-0.15, 0.85, vObjNormal.y) * 0.45 + fresnel * 0.55, 0.0, 1.0) * uPatinaStrength;
         diffuseColor.rgb = mix(diffuseColor.rgb, uPatinaColor, patina);
         totalEmissiveRadiance += uRimColor * fresnel * uRimStrength * (1.0 + uScanStrength * breath);
         totalEmissiveRadiance += uRimColor * contour * uContourStrength;
         diffuseColor.a = mix(diffuseColor.a, clamp(0.18 + fresnel * 0.82, 0.18, 0.96), uXrayFade);`
      );
  };
  mat.customProgramCacheKey = () => 'guanxue-sculptural-v2';
}

function resolveVerticalStack(items, minY, maxY) {
  items.sort((a, b) => a.ay - b.ay);
  for (let i = 0; i < items.length; i++) {
    const lo = minY + items[i].halfH;
    const hi = maxY - items[i].halfH;
    let y = Math.max(lo, Math.min(hi, items[i].ay));
    if (i > 0) {
      const prevBottom = items[i - 1].ly + items[i - 1].halfH + 6;
      if (y - items[i].halfH < prevBottom) y = prevBottom + items[i].halfH;
    }
    items[i].ly = y;
  }
  for (let i = items.length - 1; i >= 0; i--) {
    const hi = maxY - items[i].halfH;
    if (items[i].ly > hi) items[i].ly = hi;
    if (i < items.length - 1) {
      const nextTop = items[i + 1].ly - items[i + 1].halfH - 6;
      if (items[i].ly + items[i].halfH > nextTop) items[i].ly = nextTop - items[i].halfH;
    }
  }
}

/**
 * Mounts an interactive 3D human acupoint & meridian scene into `container`.
 */
export function mountAcupointAtlas(container, options = {}) {
  const initialPt =
    (options.point && acupointsByCode[String(options.point).toUpperCase()]) ||
    acupointsByCode.LI4 ||
    modeledAcupoints[0];

  const state = {
    selectedId: initialPt.id,
    side: options.side === -1 ? -1 : 1,
    material: MATERIAL_MODES.includes(options.material) ? options.material : 'jade',
    autoRotate: Boolean(options.autoRotate),
    showLabels: options.showLabels !== false,
    showLines: options.showLines !== false,
    showWire: options.showWire !== false,
    showEffects: options.showEffects !== false,
    showGuide: options.showGuide !== false,
    effectPaused: Boolean(options.effectPaused),
    filter: {
      scope: options.filter?.scope || 'model',
      region: options.filter?.region || '全部',
      channel: options.filter?.channel || '全部',
      query: options.filter?.query || '',
      favoritesSet: options.filter?.favoritesSet || null,
    },
    comboCodes: new Set(),
    quizTargetCode: null,
    quizAnswered: false,
    tourTimer: null,
  };

  const overlays = options.overlays || {};
  const avoidLegendBottomLeft = options.avoidLegendBottomLeft !== false;
  const activeShichen = getCurrentShichenMeridian();
  const soundFx = createSoundEffects();
  if (options.sound === false) soundFx.setEnabled(false);

  state.shichenBranchIdx = options.shichenBranchIdx ?? activeShichen.branchIdx;
  state.shichenLocked = false;
  let compassCurrentRotZ = state.shichenBranchIdx * (Math.PI / 6) - Math.PI;
  let compassTargetRotZ = compassCurrentRotZ;

  const skinUniforms = {
    uTime: { value: 0 },
    uRimColor: { value: new T.Color(0x6ef2de) },
    uRimPower: { value: 2.35 },
    uRimStrength: { value: 0.78 },
    uPatinaColor: { value: new T.Color(0x45a394) },
    uPatinaStrength: { value: 0.0 },
    uScanStrength: { value: 0.32 },
    uContourStrength: { value: 0.08 },
    uXrayFade: { value: 0.0 },
  };

  let scene, camera, renderer, controls, envTex, humanMesh, wireMesh, compassMesh, haloRingMesh, ambientParticles, dotTex;
  let reticleGroup, innerReticle, outerReticle, needleGroup, comboGroup;
  let effectLayer = null;
  let guideLayer = null;
  let therapyLayer = null;
  let resizeObserver = null;
  let rafId = 0;
  let flyAnim = null;
  let hoveredId = null;
  let lastLabels = 0;
  let down = null;
  let activeLabelMarkers = [];
  let prevElectedSet = new Set();

  const markers = [];
  const meridianSegments = [];
  const body = [];
  let activeQiParticles = [];
  let landmarkPills = [];
  let rulerBadgeItem = null;

  const isQuizPending = () => Boolean(state.quizTargetCode && !state.quizAnswered);

  const isVisiblePoint = (p) => {
    if (isQuizPending()) return p.modeled;
    if (state.filter.scope === 'favorites') {
      if (!p.modeled || !state.filter.favoritesSet?.has(p.code)) return false;
    } else {
      if (state.filter.scope !== 'catalog' && !p.modeled) return false;
      if (state.filter.scope !== 'catalog' && state.filter.region !== '全部' && p.region !== state.filter.region) return false;
    }
    if (state.filter.channel !== '全部' && p.meridian !== state.filter.channel && p.channel !== state.filter.channel) return false;
    if (!state.filter.query) return true;
    return matchAcupointRank(p, normalizeSearchText(state.filter.query)) > 0;
  };

  const getMarkerPos = (code, side = state.side) => {
    const mark = markers.find((m) => m.p.code === code && (m.side === side || !m.p.bilateral));
    return mark ? mark.mesh.position.clone() : null;
  };

  function rebuildActiveQiParticles() {
    if (!scene || !dotTex) return;
    for (const qp of activeQiParticles) {
      scene.remove(qp.sprite);
      qp.sprite.material.dispose();
    }
    activeQiParticles = [];
    const activeMeridian = acupoints[state.selectedId]?.meridian;
    const segs = meridianSegments.filter(
      (s) => s.meridian === activeMeridian && (!s.bilateral || s.side === state.side || state.filter.channel === activeMeridian)
    );
    segs.forEach((seg, idx) => {
      for (let k = 0; k < 2; k++) {
        const sp = new T.Sprite(
          new T.SpriteMaterial({
            map: dotTex,
            color: k === 0 ? 0xfff5d6 : channelColors[seg.meridian],
            transparent: true,
            opacity: k === 0 ? 0.95 : 0.72,
            depthWrite: false,
            blending: T.AdditiveBlending,
          })
        );
        sp.scale.set(k === 0 ? 0.048 : 0.034, k === 0 ? 0.048 : 0.034, 1);
        scene.add(sp);
        activeQiParticles.push({ sprite: sp, seg, offset: (idx * 0.19 + k * 0.5) % 1 });
      }
    });
  }

  function flyTo(targetPos, camPos, duration = 680) {
    if (!camera || !controls) return;
    flyAnim = {
      startTime: performance.now(),
      duration,
      startTarget: controls.target.clone(),
      endTarget: targetPos.clone(),
      startCam: camera.position.clone(),
      endCam: camPos.clone(),
    };
  }

  function frameEffects() {
    const pt = acupoints[state.selectedId];
    if (!camera || !pt || !associations[pt.code]) return;
    state.autoRotate = false;
    options.onAutoRotateChange?.(false);
    const info = associations[pt.code];
    const rear = pt.pos?.[2] < 0 && info.targets.every((t) => t[1][2] < 0);
    flyTo(new T.Vector3(0, 3.86, 0), new T.Vector3(state.side * 1.4, 4.35, rear ? -12.9 : 12.9));
    options.onViewChange?.(null);
  }

  function focusPoint() {
    const pt = acupoints[state.selectedId];
    if (!camera || !pt || !pt.modeled) return;
    const mark = markers.find((m) => m.p.id === state.selectedId && (m.side === state.side || !m.p.bilateral));
    if (!mark) return;
    state.autoRotate = false;
    options.onAutoRotateChange?.(false);
    const dir = mark.normal.clone();
    const dist = pt.view === 'sole' ? 2.5 : 2.95;
    const camPos = mark.mesh.position.clone().add(dir.multiplyScalar(dist));
    camPos.y += 0.12;
    flyTo(mark.mesh.position, camPos, 650);
    options.onViewChange?.(null);
  }

  function setView(v) {
    if (!camera) return;
    state.autoRotate = false;
    options.onAutoRotateChange?.(false);
    const d = 12.6;
    const target = new T.Vector3(0, 3.86, 0);
    const cam = new T.Vector3(0, 4.28, d);
    if (v === 'side') cam.set(state.side * d, 4.28, 0);
    else if (v === 'back') cam.set(0, 4.28, -d);
    else if (v === 'head') {
      target.set(0, 7.38, 0.08);
      cam.set(0, 7.42, 2.88);
    } else if (v === 'hand') {
      target.set(state.side * 1.68, 4.32, 0.05);
      cam.set(state.side * 1.72, 4.38, 2.85);
    } else if (v === 'foot') {
      target.set(state.side * 0.42, 0.55, 0.2);
      cam.set(state.side * 0.62, 1.32, 3.15);
    }
    flyTo(target, cam, 620);
    options.onViewChange?.(v);
  }

  function setBodyMaterial(mode) {
    const valid = MATERIAL_MODES.includes(mode) ? mode : 'jade';
    state.material = valid;
    options.onMaterialChange?.(valid);
    if (!humanMesh) return;
    const [skin, eye] = humanMesh.material;
    const eyeU = eye.userData?.eyeUniforms;
    eye.color.setHex(0xffffff);
    if (valid === 'jade') {
      skin.color.setHex(0x143840);
      skin.emissive.setHex(0x05181e);
      skin.emissiveIntensity = 0.55;
      skin.roughness = 0.42;
      skin.metalness = 0.08;
      skin.clearcoat = 0.28;
      skin.clearcoatRoughness = 0.38;
      skin.sheen = 0.78;
      skin.sheenColor = new T.Color(0x6ef2de);
      skin.sheenRoughness = 0.42;
      skin.transparent = true;
      skin.opacity = 0.95;
      skinUniforms.uRimColor.value.setHex(0x6ef2de);
      skinUniforms.uRimPower.value = 2.35;
      skinUniforms.uRimStrength.value = 0.85;
      skinUniforms.uPatinaStrength.value = 0.0;
      skinUniforms.uScanStrength.value = 0.34;
      skinUniforms.uContourStrength.value = 0.08;
      skinUniforms.uXrayFade.value = 0.0;
      eye.roughness = 0.12;
      eye.metalness = 0.04;
      eye.transparent = false;
      eye.opacity = 1.0;
      if (eyeU) {
        eyeU.uScleraColor.value.setHex(0xbdece4);
        eyeU.uIrisColor.value.setHex(0x103b3e);
        eyeU.uIrisAccent.value.setHex(0x3fb5a8);
        eyeU.uLimbalColor.value.setHex(0x05191c);
        eyeU.uPupilColor.value.setHex(0x02080a);
        eyeU.uCatchlightColor.value.setHex(0xeafffb);
        eyeU.uEyeGlow.value = 0.24;
      }
      if (wireMesh) {
        wireMesh.material.color.setHex(0x6ef2de);
        wireMesh.material.opacity = 0.032;
      }
    } else if (valid === 'bronze') {
      skin.color.setHex(0x8a643b);
      skin.emissive.setHex(0x160d05);
      skin.emissiveIntensity = 0.35;
      skin.roughness = 0.34;
      skin.metalness = 0.82;
      skin.clearcoat = 0.18;
      skin.clearcoatRoughness = 0.38;
      skin.sheen = 0.3;
      skin.sheenColor = new T.Color(0xf5cc7e);
      skin.sheenRoughness = 0.45;
      skin.transparent = false;
      skin.opacity = 1.0;
      skinUniforms.uRimColor.value.setHex(0xf5cc7e);
      skinUniforms.uRimPower.value = 2.8;
      skinUniforms.uRimStrength.value = 0.52;
      skinUniforms.uPatinaColor.value.setHex(0x479e8e);
      skinUniforms.uPatinaStrength.value = 0.28;
      skinUniforms.uScanStrength.value = 0.08;
      skinUniforms.uContourStrength.value = 0.02;
      skinUniforms.uXrayFade.value = 0.0;
      eye.roughness = 0.18;
      eye.metalness = 0.45;
      eye.transparent = false;
      eye.opacity = 1.0;
      if (eyeU) {
        eyeU.uScleraColor.value.setHex(0xd4b27c);
        eyeU.uIrisColor.value.setHex(0x3b2512);
        eyeU.uIrisAccent.value.setHex(0x8c5e2c);
        eyeU.uLimbalColor.value.setHex(0x1c1006);
        eyeU.uPupilColor.value.setHex(0x0a0502);
        eyeU.uCatchlightColor.value.setHex(0xfff1cf);
        eyeU.uEyeGlow.value = 0.15;
      }
      if (wireMesh) {
        wireMesh.material.color.setHex(0xf5cc7e);
        wireMesh.material.opacity = 0.024;
      }
    } else if (valid === 'xray') {
      skin.color.setHex(0x061018);
      skin.emissive.setHex(0x020912);
      skin.emissiveIntensity = 0.35;
      skin.roughness = 0.55;
      skin.metalness = 0.1;
      skin.clearcoat = 0.1;
      skin.clearcoatRoughness = 0.5;
      skin.sheen = 0.4;
      skin.sheenColor = new T.Color(0x52c8ff);
      skin.sheenRoughness = 0.4;
      skin.transparent = true;
      skin.opacity = 1.0;
      skinUniforms.uRimColor.value.setHex(0x64d6ff);
      skinUniforms.uRimPower.value = 1.85;
      skinUniforms.uRimStrength.value = 1.25;
      skinUniforms.uPatinaStrength.value = 0.0;
      skinUniforms.uScanStrength.value = 0.45;
      skinUniforms.uContourStrength.value = 0.22;
      skinUniforms.uXrayFade.value = 0.92;
      eye.roughness = 0.2;
      eye.metalness = 0.1;
      eye.transparent = true;
      eye.opacity = 0.88;
      if (eyeU) {
        eyeU.uScleraColor.value.setHex(0x1d587a);
        eyeU.uIrisColor.value.setHex(0x0d3654);
        eyeU.uIrisAccent.value.setHex(0x64dcff);
        eyeU.uLimbalColor.value.setHex(0x4ac6ff);
        eyeU.uPupilColor.value.setHex(0x03111c);
        eyeU.uCatchlightColor.value.setHex(0xe2f9ff);
        eyeU.uEyeGlow.value = 0.42;
      }
      if (wireMesh) {
        wireMesh.material.color.setHex(0x64d6ff);
        wireMesh.material.opacity = 0.065;
      }
    } else {
      skin.color.setHex(0xe2d4c5);
      skin.emissive.setHex(0x1f140d);
      skin.emissiveIntensity = 0.16;
      skin.roughness = 0.50;
      skin.metalness = 0.02;
      skin.clearcoat = 0.14;
      skin.clearcoatRoughness = 0.52;
      skin.sheen = 0.48;
      skin.sheenColor = new T.Color(0xffe9d6);
      skin.sheenRoughness = 0.58;
      skin.transparent = false;
      skin.opacity = 1.0;
      skinUniforms.uRimColor.value.setHex(0x98c0cc);
      skinUniforms.uRimPower.value = 3.0;
      skinUniforms.uRimStrength.value = 0.30;
      skinUniforms.uPatinaStrength.value = 0.0;
      skinUniforms.uScanStrength.value = 0.04;
      skinUniforms.uContourStrength.value = 0.012;
      skinUniforms.uXrayFade.value = 0.0;
      eye.roughness = 0.10;
      eye.metalness = 0.02;
      eye.transparent = false;
      eye.opacity = 1.0;
      if (eyeU) {
        eyeU.uScleraColor.value.setHex(0xf4eee6);
        eyeU.uIrisColor.value.setHex(0x3b281d);
        eyeU.uIrisAccent.value.setHex(0x7c573f);
        eyeU.uLimbalColor.value.setHex(0x19100b);
        eyeU.uPupilColor.value.setHex(0x080504);
        eyeU.uCatchlightColor.value.setHex(0xffffff);
        eyeU.uEyeGlow.value = 0.10;
      }
      if (wireMesh) {
        wireMesh.material.color.setHex(0xffffff);
        wireMesh.material.opacity = 0.014;
      }
    }
    skin.needsUpdate = true;
    eye.needsUpdate = true;
  }

  function updateEffects(fit = false) {
    const p = acupoints[state.selectedId];
    if (!effectLayer || !p) return;
    const mark = markers.find((m) => m.p.id === state.selectedId && (m.side === state.side || !m.p.bilateral));
    effectLayer.show(p, mark?.mesh.position.clone(), state.side);
    effectLayer.setEnabled(state.showEffects);
    effectLayer.setPaused(state.effectPaused);
    if (associations[p.code] && fit && state.showEffects) frameEffects();
  }

  function rebuildComboRings() {
    if (!comboGroup) return;
    while (comboGroup.children.length) {
      const c = comboGroup.children.pop();
      c.geometry?.dispose();
      c.material?.dispose();
    }
    if (state.comboCodes.size === 0 || isQuizPending()) return;
    const zVec = new T.Vector3(0, 0, 1);
    for (const code of state.comboCodes) {
      const mark = markers.find((m) => m.p.code === code && (m.side === state.side || !m.p.bilateral));
      if (!mark) continue;
      const ring = new T.Mesh(
        new T.RingGeometry(0.028, 0.032, 44),
        new T.MeshBasicMaterial({
          color: 0xf5cc7e,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.88,
          depthTest: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        })
      );
      ring.position.copy(mark.mesh.position).addScaledVector(mark.normal, 0.004);
      ring.quaternion.setFromUnitVectors(zVec, mark.normal);
      ring.userData.mark = mark;
      comboGroup.add(ring);
    }
  }

  function updateGuide() {
    const p = acupoints[state.selectedId];
    const targetPos = p ? getMarkerPos(p.code, state.side) : null;
    const spec = guideLayer && !isQuizPending() ? guideLayer.show(p, targetPos, state.side) : null;
    if (guideLayer) guideLayer.setEnabled(state.showGuide && !isQuizPending());

    if (spec && overlays.pinLocPointEl) {
      const loc = locatingMethods[p.code];
      overlays.pinLocPointEl.textContent = `${p.name} ${p.code}`;
      if (overlays.pinLocPostureEl) overlays.pinLocPostureEl.textContent = loc ? loc.posture.split(' · ')[0] : p.region;
      if (overlays.pinLocFormulaEl) overlays.pinLocFormulaEl.textContent = spec.formula;
      if (overlays.pinLocTipEl) overlays.pinLocTipEl.textContent = spec.shortTip;
    }

    rulerBadgeItem = null;
    if (overlays.guideLabelsEl) {
      overlays.guideLabelsEl.innerHTML = '';
      landmarkPills = (guideLayer ? guideLayer.getLandmarks() : []).map((item) => {
        const el = document.createElement(item.code ? 'button' : 'span');
        if (item.code) {
          el.type = 'button';
          el.className = 'landmark-pill clickable';
          el.textContent = `基准 · ${item.label} ↗`;
          el.title = `点击跳转至基准穴位 ${item.code}`;
          el.onclick = (ev) => {
            ev.stopPropagation();
            selectPoint(item.code, { focus: true });
          };
        } else {
          el.className = 'landmark-pill';
          el.textContent = `基准 · ${item.label}`;
        }
        el.hidden = true;
        overlays.guideLabelsEl.appendChild(el);
        return { pos: item.pos, el };
      });

      const rb = guideLayer ? guideLayer.getRulerBadge() : null;
      if (rb) {
        const rbEl = document.createElement('span');
        rbEl.className = 'ruler-badge-pill';
        rbEl.textContent = rb.text;
        rbEl.hidden = true;
        overlays.guideLabelsEl.appendChild(rbEl);
        rulerBadgeItem = { pos: rb.pos, el: rbEl };
      }
    }
    return spec;
  }

  function stopTour() {
    if (state.tourTimer) {
      clearInterval(state.tourTimer);
      state.tourTimer = null;
      options.onTourChange?.({ active: false });
    }
  }

  function startTour(meridianName, intervalMs = 3900) {
    stopTour();
    if (state.quizTargetCode) clearQuiz();
    const curPt = acupoints[state.selectedId];
    const targetMeridian = meridianName || curPt?.meridian || '手太阴肺经';
    let sequence = modeledAcupoints
      .filter((p) => p.meridian === targetMeridian)
      .sort((a, b) => a.order - b.order);
    if (sequence.length < 3) {
      sequence = modeledAcupoints.filter((p) => p.important);
    }
    if (!sequence.length) return false;

    let idx = Math.max(0, sequence.findIndex((p) => p.id === state.selectedId));
    const step = () => {
      const pt = sequence[idx];
      selectPoint(pt.id, { focus: true });
      options.onTourChange?.({
        active: true,
        meridian: pt.meridian,
        point: pt,
        index: idx + 1,
        total: sequence.length,
      });
      idx = (idx + 1) % sequence.length;
    };
    step();
    state.tourTimer = setInterval(step, intervalMs);
    return true;
  }

  function orientCameraForQuiz(pt) {
    if (!pt || !pt.pos) return;
    if (pt.region === '背部' || pt.pos[2] < -0.14) setView('back');
    else if (pt.view === 'sole' || pt.region === '足部') setView('foot');
    else if (pt.region === '手部') setView('hand');
    else if (pt.region === '头颈') setView('head');
    else setView('front');
  }

  function startQuizQuestion(code) {
    stopTour();
    const pt = modeledByCode[String(code || '').toUpperCase()];
    if (!pt) return null;
    state.quizTargetCode = pt.code;
    state.quizAnswered = false;
    state.comboCodes.clear();
    rebuildComboRings();
    effectLayer?.setEnabled(false);
    guideLayer?.clear();
    if (overlays.guideLabelsEl) overlays.guideLabelsEl.innerHTML = '';
    landmarkPills = [];
    rulerBadgeItem = null;
    lastLabels = 0;
    orientCameraForQuiz(pt);
    return pt;
  }

  function clearQuiz() {
    if (!state.quizTargetCode) return;
    state.quizTargetCode = null;
    state.quizAnswered = false;
    effectLayer?.setEnabled(state.showEffects);
    lastLabels = 0;
    selectPoint(state.selectedId, { focus: false });
  }

  function selectPoint(codeOrId, { focus = false } = {}) {
    const pt =
      typeof codeOrId === 'number'
        ? acupoints[codeOrId]
        : acupointsByCode[String(codeOrId || '').toUpperCase()];
    if (!pt) return null;
    state.selectedId = pt.id;
    lastLabels = 0;

    rebuildActiveQiParticles();
    if (focus && camera && pt.modeled) focusPoint();
    updateEffects(focus && !pt.modeled);
    const guideSpec = updateGuide();
    options.onSelect?.(pt, { focus, guideSpec });
    return pt;
  }

  const onPointerDown = (e) => {
    down = { x: e.clientX, y: e.clientY, prevX: e.clientX, prevY: e.clientY, travel: 0 };
  };

  let ray, pointer;
  const onPointerMove = (e) => {
    if (!renderer || !ray || !camera) return;
    if (down) {
      down.travel += Math.hypot(e.clientX - down.prevX, e.clientY - down.prevY);
      down.prevX = e.clientX;
      down.prevY = e.clientY;
      if (down.travel > 5) {
        if (overlays.hoverTipEl) overlays.hoverTipEl.hidden = true;
        return;
      }
    }
    const r = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const tip = overlays.hoverTipEl;
    if (isQuizPending()) {
      const bodyHit = ray.intersectObjects([...markers.filter((m) => m.mesh.visible).map((m) => m.hitMesh), ...body])[0];
      hoveredId = null;
      renderer.domElement.style.cursor = bodyHit ? 'crosshair' : '';
      if (tip) {
        if (bodyHit) {
          tip.hidden = false;
          tip.innerHTML = '<b>🎯 点击此处落针定位</b>';
          tip.style.left = `${e.clientX - r.left}px`;
          tip.style.top = `${e.clientY - r.top}px`;
        } else {
          tip.hidden = true;
        }
      }
      return;
    }
    const hits = ray.intersectObjects(markers.filter((m) => m.mesh.visible).map((m) => m.hitMesh));
    if (hits.length > 0 && hits[0].object.userData.id !== undefined) {
      const id = hits[0].object.userData.id;
      hoveredId = id;
      renderer.domElement.style.cursor = 'pointer';
      const pt = acupoints[id];
      options.onHover?.(pt);
      if (tip) {
        const loc = locatingMethods[pt.code];
        tip.hidden = false;
        tip.innerHTML =
          `<b>${pt.name}</b><small>${pt.code}</small> · ${pt.meridian}` +
          (loc ? `<div class="hover-loc">取穴：${loc.posture}</div>` : '');
        tip.style.left = `${e.clientX - r.left}px`;
        tip.style.top = `${e.clientY - r.top}px`;
      }
    } else {
      hoveredId = null;
      renderer.domElement.style.cursor = '';
      options.onHover?.(null);
      if (tip) tip.hidden = true;
    }
  };

  const onPointerUp = (e) => {
    const dragInfo = down;
    down = null;
    if (!renderer || !ray || !camera || !dragInfo) return;
    const endStep = Math.hypot(e.clientX - dragInfo.prevX, e.clientY - dragInfo.prevY);
    if (dragInfo.travel + endStep > 6 || Math.hypot(e.clientX - dragInfo.x, e.clientY - dragInfo.y) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects([...markers.filter((m) => m.mesh.visible).map((m) => m.hitMesh), ...body])[0];
    if (!hit) return;

    if (isQuizPending()) {
      const targetPt = modeledByCode[state.quizTargetCode];
      const candidates = markers.filter((m) => m.p.code === state.quizTargetCode);
      if (targetPt && candidates.length) {
        let best = candidates[0];
        let minDist = hit.point.distanceTo(best.mesh.position);
        for (let i = 1; i < candidates.length; i++) {
          const d = hit.point.distanceTo(candidates[i].mesh.position);
          if (d < minDist) {
            minDist = d;
            best = candidates[i];
          }
        }
        state.side = best.side;
        state.quizAnswered = true;
        state.selectedId = targetPt.id;
        lastLabels = 0;
        rebuildActiveQiParticles();
        updateGuide();
        guideLayer?.showQuizFeedback(hit.point, best.mesh.position, minDist <= 0.36);
        focusPoint();
        const approxCun = Number((minDist / 0.14).toFixed(1));
        const grade = minDist <= 0.19 ? 'perfect' : minDist <= 0.36 ? 'close' : 'miss';
        options.onSelect?.(targetPt, { focus: true, guideSpec: null });
        options.onQuizAttempt?.({ point: targetPt, distance: minDist, approxCun, grade });
      }
      return;
    }

    if (hit.object.userData.id !== undefined) {
      stopTour();
      selectPoint(hit.object.userData.id, { focus: true });
    }
  };

  try {
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(38, 1, 0.1, 100);
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 2));
    renderer.setClearColor(0, 0);
    renderer.outputColorSpace = T.SRGBColorSpace;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    envTex = createStudioEnvironment(renderer);
    scene.environment = envTex;

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = true;
    controls.minDistance = 1.8;
    controls.maxDistance = 19.5;
    controls.maxPolarAngle = Math.PI - 0.03;
    controls.minPolarAngle = 0.1;
    controls.addEventListener('start', () => {
      flyAnim = null;
    });

    camera.position.set(0, 4.28, 12.6);
    controls.target.set(0, 3.86, 0);
    controls.update();

    scene.add(new T.HemisphereLight(0xe6fbf7, 0x15202b, 1.35));
    const lights = [
      [-4.5, 8.8, 5.5, 0xffeccf, 2.1],
      [5.0, 6.2, -4.5, 0x6ef2de, 2.0],
      [-4.2, 4.0, -5.2, 0x5ea6ff, 1.4],
      [0, 3.6, 6.8, 0xffffff, 0.5],
    ];
    for (const [x, y, z, c, intensity] of lights) {
      const l = new T.DirectionalLight(c, intensity);
      l.position.set(x, y, z);
      scene.add(l);
    }

    humanMesh = createHuman();
    attachSculpturalShader(humanMesh.material[0], skinUniforms);
    scene.add(humanMesh);
    body.push(humanMesh);

    wireMesh = new T.Mesh(
      humanMesh.geometry,
      new T.MeshBasicMaterial({
        color: 0x6ef2de,
        wireframe: true,
        transparent: true,
        opacity: 0.032,
        depthWrite: false,
      })
    );
    wireMesh.visible = state.showWire;
    scene.add(wireMesh);

    setBodyMaterial(state.material);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext('2d');
    if (sctx) {
      const g = sctx.createRadialGradient(64, 64, 4, 64, 64, 60);
      g.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      g.addColorStop(0.55, 'rgba(0, 0, 0, 0.32)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 128, 128);
      const groundShadow = new T.Mesh(
        new T.PlaneGeometry(2.1, 2.1),
        new T.MeshBasicMaterial({ map: new T.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
      );
      groundShadow.rotation.x = -Math.PI / 2;
      groundShadow.position.y = 0.145;
      scene.add(groundShadow);
    }

    const compassTex = createCompassPedestalTexture(state.shichenBranchIdx);
    if (compassTex) {
      compassMesh = new T.Mesh(
        new T.PlaneGeometry(4.8, 4.8),
        new T.MeshBasicMaterial({
          map: compassTex,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        })
      );
      compassMesh.rotation.x = -Math.PI / 2;
      compassMesh.rotation.z = compassCurrentRotZ;
      compassMesh.position.y = 0.12;
      scene.add(compassMesh);
    }

    const ring = new T.Mesh(
      new T.TorusGeometry(1.48, 0.008, 10, 128),
      new T.MeshBasicMaterial({ color: 0x6ef2de, transparent: true, opacity: 0.48 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.13;
    scene.add(ring);

    haloRingMesh = new T.Mesh(
      new T.TorusGeometry(1.98, 0.005, 8, 128),
      new T.MeshBasicMaterial({ color: 0xf5cc7e, transparent: true, opacity: 0.28 })
    );
    haloRingMesh.rotation.x = Math.PI / 2;
    haloRingMesh.position.y = 0.11;
    scene.add(haloRingMesh);

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = dotCanvas.height = 64;
    const dctx = dotCanvas.getContext('2d');
    if (dctx) {
      const g = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.28, 'rgba(255,255,255,0.78)');
      g.addColorStop(0.66, 'rgba(255,255,255,0.18)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      dctx.fillStyle = g;
      dctx.fillRect(0, 0, 64, 64);
    }
    dotTex = new T.CanvasTexture(dotCanvas);

    const pCount = 72;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const r = 1.2 + Math.random() * 1.8;
      const theta = Math.random() * Math.PI * 2;
      pPositions[i * 3] = Math.cos(theta) * r;
      pPositions[i * 3 + 1] = 0.35 + Math.random() * 7.9;
      pPositions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const pGeo = new T.BufferGeometry();
    pGeo.setAttribute('position', new T.BufferAttribute(pPositions, 3));
    ambientParticles = new T.Points(
      pGeo,
      new T.PointsMaterial({
        map: dotTex,
        color: 0x6ef2de,
        size: 0.075,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    scene.add(ambientParticles);

    reticleGroup = new T.Group();
    innerReticle = new T.Mesh(
      new T.RingGeometry(0.024, 0.0275, 48),
      new T.MeshBasicMaterial({
        color: 0xf5cc7e,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.92,
        depthTest: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    outerReticle = new T.Mesh(
      new T.RingGeometry(0.040, 0.0428, 48),
      new T.MeshBasicMaterial({
        color: 0x6ef2de,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.62,
        depthTest: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );

    needleGroup = new T.Group();
    const shaft = new T.Mesh(
      new T.CylinderGeometry(0.0014, 0.0052, 0.28, 10),
      new T.MeshBasicMaterial({
        color: 0xffe6a3,
        transparent: true,
        opacity: 0.88,
        blending: T.AdditiveBlending,
      })
    );
    shaft.rotation.x = Math.PI / 2;
    shaft.position.z = 0.14;
    const handle = new T.Mesh(new T.SphereGeometry(0.011, 12, 10), new T.MeshBasicMaterial({ color: 0xfff5d6 }));
    handle.position.z = 0.29;
    const tipGlow = new T.Sprite(
      new T.SpriteMaterial({
        map: dotTex,
        color: 0xf5cc7e,
        transparent: true,
        opacity: 0.78,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    tipGlow.scale.set(0.082, 0.082, 1);
    tipGlow.position.z = 0.29;
    needleGroup.add(shaft, handle, tipGlow);
    reticleGroup.add(innerReticle, outerReticle, needleGroup);
    reticleGroup.renderOrder = 12;
    scene.add(reticleGroup);

    comboGroup = new T.Group();
    comboGroup.renderOrder = 11;
    scene.add(comboGroup);

    scene.updateMatrixWorld(true);
    const surfaceRay = new T.Raycaster();
    const markerHitGeo = new T.SphereGeometry(0.032, 8, 6);
    const markerHitMat = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

    for (const p of modeledAcupoints) {
      for (const side of p.bilateral ? [-1, 1] : [1]) {
        const pos = new T.Vector3(p.pos[0] * side, p.pos[1], p.pos[2]);
        const normal = new T.Vector3(0, 0, pos.z < 0 ? -1 : 1);
        const origin = pos.clone();
        if (p.view === 'sole') {
          origin.y = -2;
          normal.set(0, -1, 0);
        } else if (Math.abs(pos.z) < 0.08 && p.pos[0] > 0.2 && p.region !== '手部') {
          origin.x = side * 3;
          normal.set(side, 0, 0);
        } else {
          origin.z = normal.z * 3;
        }
        surfaceRay.set(origin, normal.clone().negate());
        const hit = surfaceRay
          .intersectObjects(body)
          .sort((a, b) => a.point.distanceToSquared(pos) - b.point.distanceToSquared(pos))[0];

        if (hit) {
          normal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
          pos.copy(hit.point).addScaledVector(normal, 0.011);
        } else {
          const closest = nearestSurface(humanMesh, pos);
          normal.copy(closest.normal);
          pos.copy(closest.point).addScaledVector(normal, 0.011);
        }

        const baseColor = p.important ? '#f5cc7e' : channelColors[p.meridian];
        const radius = p.important ? 0.0135 : 0.009;
        const m = new T.Mesh(
          new T.SphereGeometry(radius, 14, 10),
          new T.MeshBasicMaterial({ color: baseColor, transparent: true, opacity: 0.95 })
        );
        m.position.copy(pos);
        m.userData.id = p.id;
        scene.add(m);

        const hitMesh = new T.Mesh(markerHitGeo, markerHitMat);
        hitMesh.position.copy(pos);
        hitMesh.userData.id = p.id;
        scene.add(hitMesh);

        const glow = new T.Sprite(
          new T.SpriteMaterial({
            map: dotTex,
            color: baseColor,
            transparent: true,
            opacity: p.important ? 0.45 : 0.28,
            depthWrite: false,
            blending: T.AdditiveBlending,
          })
        );
        const gs = p.important ? 0.052 : 0.032;
        glow.scale.set(gs, gs, 1);
        m.add(glow);

        let label = null;
        if (overlays.labelsEl) {
          label = document.createElement('button');
          label.hidden = true;
          label.className = 'pin-label' + (p.important ? ' key-label' : '');
          label.style.setProperty('--pin-color', baseColor);
          label.innerHTML = `<span>${p.name}</span>${p.important ? `<small>${p.code}</small>` : ''}`;
          label.onclick = () => selectPoint(p.id, { focus: true });
          overlays.labelsEl.appendChild(label);
        }

        markers.push({ mesh: m, hitMesh, glow, label, p, side, normal });
      }
    }

    for (const meridian of Object.keys(channelColors)) {
      for (const side of [-1, 1]) {
        const group = markers
          .filter((m) => m.p.meridian === meridian && m.side === side)
          .sort((a, b) => a.p.order - b.p.order);

        for (let i = 1; i < group.length; i++) {
          const a = group[i - 1], b = group[i];
          const sameRegion = a.p.region === b.p.region;
          const dist = a.mesh.position.distanceTo(b.mesh.position);
          const dot = a.normal.dot(b.normal);
          if ((sameRegion ? dist > 1.22 : dist > 0.65) || dot < (sameRegion ? 0.25 : 0.15)) continue;

          const ctrlPts = [a.mesh.position.clone()];
          const steps = 4;
          for (let s = 1; s < steps; s++) {
            const lerped = a.mesh.position.clone().lerp(b.mesh.position, s / steps);
            const surf = nearestSurface(humanMesh, lerped);
            ctrlPts.push(surf.point.addScaledVector(surf.normal, 0.012));
          }
          ctrlPts.push(b.mesh.position.clone());

          const curve = new T.CatmullRomCurve3(ctrlPts);
          const baseMeridianCol = new T.Color(channelColors[meridian]);
          const hiMeridianCol = baseMeridianCol.clone().lerp(new T.Color(0xffffff), 0.36);
          const tube = new T.Mesh(
            new T.TubeGeometry(curve, 18, 0.0052, 6, false),
            new T.MeshBasicMaterial({ color: baseMeridianCol, transparent: true, opacity: 0.45 })
          );
          scene.add(tube);
          meridianSegments.push({
            mesh: tube,
            baseColor: baseMeridianCol,
            hiColor: hiMeridianCol,
            points: [a, b],
            meridian,
            side,
            bilateral: a.p.bilateral || b.p.bilateral,
            curve,
          });
        }
      }
    }

    ray = new T.Raycaster();
    pointer = new T.Vector2();
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const syncSize = () => {
      const r = container.getBoundingClientRect();
      if (!r.width || !r.height) return;
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
      renderer.setSize(r.width, r.height);
    };
    syncSize();
    resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    if (overlays.effectLabelsEl) {
      effectLayer = createEffects(scene, overlays.effectLabelsEl, humanMesh);
    } else {
      const dummyFx = document.createElement('div');
      effectLayer = createEffects(scene, dummyFx, humanMesh);
    }
    guideLayer = createLocatingGuide(scene, humanMesh, dotTex, getMarkerPos, modeledByCode);
    therapyLayer = createTactileTherapy(scene, dotTex);

    if (options.view && CAMERA_VIEWS.includes(options.view) && options.view !== 'front') {
      setView(options.view);
    }
    selectPoint(state.selectedId, { focus: Boolean(options.focusOnInit && initialPt.modeled) });

    const screen = new T.Vector3(), world = new T.Vector3(), zAxis = new T.Vector3(0, 0, 1);
    const bodyCenterProj = new T.Vector3(), bodyEdgeProj = new T.Vector3();

    const getBodyScreenLayout = (w) => {
      bodyCenterProj.set(0, 4.2, 0).project(camera);
      const centerX = (bodyCenterProj.x * 0.5 + 0.5) * w;
      const camRight = new T.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
      bodyEdgeProj.set(0, 4.2, 0).addScaledVector(camRight, 0.95).project(camera);
      const edgeX = (bodyEdgeProj.x * 0.5 + 0.5) * w;
      return { centerX, halfWidth: Math.max(40, Math.abs(edgeX - centerX)) };
    };

    const isSurfaceOccluded = (pos, normal = null) => {
      world.copy(camera.position).sub(pos);
      if (normal && world.dot(normal) < -0.05) return true;
      const dist = world.length();
      ray.set(camera.position, world.clone().negate().normalize());
      const occ = ray.intersectObjects(body)[0];
      return Boolean(occ && occ.distance < dist - 0.065);
    };

    const animate = (time = 0) => {
      rafId = requestAnimationFrame(animate);

      if (flyAnim) {
        const t = Math.min(1, (time - flyAnim.startTime) / flyAnim.duration);
        const ease = 1 - Math.pow(1 - t, 3);
        controls.target.lerpVectors(flyAnim.startTarget, flyAnim.endTarget, ease);
        camera.position.lerpVectors(flyAnim.startCam, flyAnim.endCam, ease);
        if (t >= 1) flyAnim = null;
      }

      skinUniforms.uTime.value = time * 0.001;
      controls.autoRotate = state.autoRotate;
      controls.autoRotateSpeed = 0.65;
      controls.update();

      if (compassMesh) {
        if (state.shichenLocked) {
          const diff = Math.atan2(
            Math.sin(compassTargetRotZ - compassCurrentRotZ),
            Math.cos(compassTargetRotZ - compassCurrentRotZ)
          );
          compassCurrentRotZ += diff * 0.14;
          compassMesh.rotation.z = compassCurrentRotZ;
        } else {
          compassCurrentRotZ = compassTargetRotZ + time * 0.000045;
          compassMesh.rotation.z = compassCurrentRotZ;
        }
      }
      if (haloRingMesh) haloRingMesh.rotation.z = -time * 0.00012;
      if (ambientParticles) ambientParticles.rotation.y = -time * 0.00007;

      const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
      const selectedPoint = acupoints[state.selectedId];
      let selectedMarker = null;

      const quizHide = isQuizPending();
      for (const m of markers) {
        const vis = isVisiblePoint(m.p);
        m.mesh.visible = vis;
        m.hitMesh.visible = vis;
        if (quizHide) {
          m.mesh.scale.setScalar(m.p.important ? 0.72 : 1.0);
          m.mesh.material.color.set('#6dd8ce');
          m.mesh.material.opacity = 0.5;
          m.glow.visible = false;
          continue;
        }
        m.glow.visible = true;
        const isSel = m.p.id === state.selectedId && (m.side === state.side || !m.p.bilateral);
        const isCombo = state.comboCodes.has(m.p.code) && (m.side === state.side || !m.p.bilateral);
        const isSameMeridian = m.p.meridian === selectedPoint?.meridian;
        const isHov = m.p.id === hoveredId;
        if (isSel) selectedMarker = m;

        const pulse = isSel
          ? 1.26 + 0.08 * Math.sin(time * 0.006)
          : isCombo
            ? 1.20 + 0.06 * Math.sin(time * 0.005)
            : isHov
              ? 1.24
              : 1;
        m.mesh.scale.setScalar(pulse);
        m.mesh.material.color.set(
          isSel || isCombo ? '#fff6d6' : isHov ? '#ffffff' : m.p.important ? '#f5cc7e' : channelColors[m.p.meridian]
        );
        m.mesh.material.opacity = isSel || isCombo || isHov || isSameMeridian ? 0.98 : 0.42;
      }

      if (comboGroup && comboGroup.children.length > 0) {
        const cp = 1 + 0.12 * Math.sin(time * 0.0055);
        comboGroup.children.forEach((ring) => {
          ring.scale.setScalar(cp);
          const mk = ring.userData.mark;
          if (mk) {
            world.copy(camera.position).sub(mk.mesh.position);
            ring.visible = world.dot(mk.normal) > -0.05;
          }
        });
      }

      const activeTherapyMode = therapyLayer ? therapyLayer.getState().mode : 'none';
      const selOccluded =
        !selectedMarker || !selectedMarker.mesh.visible
          ? true
          : isSurfaceOccluded(selectedMarker.mesh.position, selectedMarker.normal);
      if (!quizHide && selectedMarker && selectedMarker.mesh.visible && !selOccluded) {
        reticleGroup.visible = true;
        reticleGroup.position.copy(selectedMarker.mesh.position).addScaledVector(selectedMarker.normal, 0.004);
        reticleGroup.quaternion.setFromUnitVectors(zAxis, selectedMarker.normal);
        innerReticle.scale.setScalar(1 + 0.12 * Math.sin(time * 0.005));
        const wave = (time * 0.00085) % 1;
        outerReticle.scale.setScalar(0.9 + wave * 0.6);
        outerReticle.material.opacity = activeTherapyMode === 'none' ? 0.72 * (1 - wave) : 0.24 * (1 - wave);
        needleGroup.visible = activeTherapyMode === 'none';
        needleGroup.position.z = 0.016 + 0.02 * Math.sin(time * 0.004);
      } else {
        reticleGroup.visible = false;
      }

      const activeMeridianSegs = [];
      for (const seg of meridianSegments) {
        const isVis = state.showLines && seg.points.every((m) => isVisiblePoint(m.p));
        seg.mesh.visible = isVis;
        if (isVis) {
          if (quizHide) {
            seg.mesh.material.color.copy(seg.baseColor);
            seg.mesh.material.opacity = 0.24;
          } else {
            const isCurrent = seg.meridian === selectedPoint?.meridian;
            if (isCurrent && (!seg.bilateral || seg.side === state.side)) activeMeridianSegs.push(seg);
            const hasCombo = seg.points.some((m) => state.comboCodes.has(m.p.code));
            seg.mesh.material.color.copy(isCurrent || hasCombo ? seg.hiColor : seg.baseColor);
            seg.mesh.material.opacity = isCurrent ? 0.96 : hasCombo ? 0.62 : 0.14;
          }
        }
      }

      const qiSpeed = activeTherapyMode !== 'none' ? 0.00092 : 0.00052;
      for (const qp of activeQiParticles) {
        qp.sprite.visible = !quizHide && qp.seg.mesh.visible;
        if (qp.sprite.visible) {
          const t = (time * qiSpeed + qp.offset) % 1;
          qp.sprite.position.copy(qp.seg.curve.getPoint(t));
        }
      }

      if (therapyLayer) {
        therapyLayer.update(quizHide ? 0 : time, quizHide ? null : selectedMarker, activeMeridianSegs, {
          onBreathPhaseChange(breath) {
            soundFx.playBreathCue(breath.phase);
            options.onTherapyChange?.(therapyLayer.getState());
          },
          onBreathTick(breath) {
            options.onBreathTick?.(breath);
          },
        });
      }

      const layout = getBodyScreenLayout(w);
      const effectLeaders = effectLayer ? effectLayer.update(time, camera, w, h, layout) : [];
      if (guideLayer) guideLayer.update(time);

      if (overlays.leaderSvgEl) {
        const showLabels = state.showLabels && !quizHide;
        const showGuideCard = Boolean(state.showGuide && showLabels);
        const pinCardEl = overlays.pinLocCardEl;

        // Stage A: Hysteresis-stabilized candidate election & occlusion check (~85ms or immediate on state change)
        if (lastLabels === 0 || time - lastLabels > 85) {
          lastLabels = time || 1;
          for (const m of markers) {
            if (m.label && !m.label.hidden) m.label.hidden = true;
          }
          activeLabelMarkers = [];

          if (showLabels) {
            const ordered = [...markers].sort((a, b) => {
              const selDiff = (b.p.id === state.selectedId) - (a.p.id === state.selectedId);
              if (selDiff) return selDiff;
              const comboDiff = Number(state.comboCodes.has(b.p.code)) - Number(state.comboCodes.has(a.p.code));
              if (comboDiff) return comboDiff;
              const merDiff = (b.p.meridian === selectedPoint?.meridian) - (a.p.meridian === selectedPoint?.meridian);
              if (merDiff) return merDiff;
              const impDiff = Number(b.p.important) - Number(a.p.important);
              if (impDiff) return impDiff;
              return Number(prevElectedSet.has(b)) - Number(prevElectedSet.has(a));
            });

            const electedPts = [];
            for (const m of ordered) {
              if (!m.mesh.visible) continue;
              if (m.p.bilateral && m.side !== state.side) continue;

              screen.copy(m.mesh.position).project(camera);
              const ax = (screen.x * 0.5 + 0.5) * w;
              const ay = (-screen.y * 0.5 + 0.5) * h;
              if (screen.z > 1 || screen.z < -1 || ax < 14 || ax > w - 14 || ay < 72 || ay > h - 68) continue;

              world.copy(camera.position).sub(m.mesh.position);
              if (world.dot(m.normal) < 0.02) continue;

              const isSel = m.p.id === state.selectedId;
              if (!isSel) {
                if (electedPts.length >= 10) continue;
                const wasShown = prevElectedSet.has(m);
                const minDist = wasShown ? 30 : 46;
                const minEfDist = wasShown ? 28 : 40;
                if (electedPts.some((c) => Math.hypot(c.ax - ax, c.ay - ay) < minDist)) continue;
                if (effectLeaders.some((ef) => Math.hypot(ef.ax - ax, ef.ay - ay) < minEfDist)) continue;
              }

              ray.set(camera.position, world.clone().negate().normalize());
              const hit = ray.intersectObjects(body)[0];
              if (hit && hit.distance < world.length() - 0.065) continue;

              electedPts.push({ m, ax, ay });
              activeLabelMarkers.push(m);
            }
            prevElectedSet = new Set(activeLabelMarkers);
          } else {
            prevElectedSet.clear();
          }

          if (showGuideCard && selectedPoint?.modeled) {
            for (const lp of landmarkPills) {
              lp.occluded = isSurfaceOccluded(lp.pos);
            }
            if (rulerBadgeItem) {
              rulerBadgeItem.occluded = isSurfaceOccluded(rulerBadgeItem.pos);
            }
          }
        }

        // Stage B: Every-frame (60/120fps) zero-lag 3D->2D projection & SVG leader rendering
        if (pinCardEl) pinCardEl.hidden = true;
        const candidates = [];
        let selScreen = null;

        if (showLabels) {
          for (const m of activeLabelMarkers) {
            if (m.label) m.label.hidden = true;
            if (!m.mesh.visible) continue;

            world.copy(camera.position).sub(m.mesh.position);
            if (world.dot(m.normal) < -0.02) continue;

            screen.copy(m.mesh.position).project(camera);
            const ax = (screen.x * 0.5 + 0.5) * w;
            const ay = (-screen.y * 0.5 + 0.5) * h;
            if (screen.z > 1 || screen.z < -1 || ax < 10 || ax > w - 10 || ay < 66 || ay > h - 62) continue;

            const isSel = m.p.id === state.selectedId;
            if (isSel) selScreen = { ax, ay };
            candidates.push({
              m,
              ax,
              ay,
              isSel,
              isCard: Boolean(isSel && showGuideCard && pinCardEl),
              halfH: isSel && showGuideCard && pinCardEl ? 54 : 13,
            });
          }
        }

        const leftItems = [], rightItems = [];
        const zoomedOut = layout.halfWidth < w * 0.24;
        candidates.forEach((c, idx) => {
          let sideDir =
            c.ax < layout.centerX - 6 ? 'left' : c.ax > layout.centerX + 6 ? 'right' : idx % 2 === 0 ? 'right' : 'left';
          if (zoomedOut && effectLeaders.length > 0) {
            const effectOnLeft = effectLeaders[0].align === 'left';
            if (effectOnLeft && Math.abs(c.ax - layout.centerX) < 30) sideDir = 'right';
            if (!effectOnLeft && Math.abs(c.ax - layout.centerX) < 30) sideDir = 'left';
          }
          if (avoidLegendBottomLeft && c.isCard && sideDir === 'left' && c.ay > h - 140) sideDir = 'right';
          if (sideDir === 'left') leftItems.push(c);
          else rightItems.push(c);
        });

        resolveVerticalStack(leftItems, 76, h - 78);
        resolveVerticalStack(rightItems, 76, h - 78);

        const svgParts = [];
        let activeCardRect = null;
        const placedLabelRects = [];
        for (const item of [...leftItems, ...rightItems]) {
          const align = leftItems.includes(item) ? 'left' : 'right';
          let lx;
          if (zoomedOut) {
            lx =
              align === 'right'
                ? Math.min(w - (item.isCard ? 236 : 115), Math.max(item.ax + 26, layout.centerX + layout.halfWidth + 28))
                : Math.max(item.isCard ? 236 : 115, Math.min(item.ax - 26, layout.centerX - layout.halfWidth - 28));
          } else {
            const offset = item.isCard ? 52 : 34;
            lx =
              align === 'right'
                ? Math.min(w - (item.isCard ? 236 : 115), item.ax + offset)
                : Math.max(item.isCard ? 236 : 115, item.ax - offset);
          }

          if (item.isCard && pinCardEl) {
            pinCardEl.hidden = false;
            pinCardEl.dataset.align = align;
            pinCardEl.style.left = lx + 'px';
            pinCardEl.style.top = item.ly + 'px';
            activeCardRect =
              align === 'right'
                ? { left: lx, right: lx + 224, top: item.ly - 54, bottom: item.ly + 54 }
                : { left: lx - 224, right: lx, top: item.ly - 54, bottom: item.ly + 54 };
          } else if (item.m.label) {
            item.m.label.hidden = false;
            item.m.label.dataset.align = align;
            item.m.label.classList.toggle('selected', item.isSel);
            item.m.label.style.left = lx + 'px';
            item.m.label.style.top = item.ly + 'px';
            const lblW = item.m.cachedWidth || (item.m.cachedWidth = item.m.label.offsetWidth || 88);
            placedLabelRects.push(
              align === 'right'
                ? { left: lx - 4, right: lx + lblW + 4, top: item.ly - 13, bottom: item.ly + 13 }
                : { left: lx - lblW - 4, right: lx + 4, top: item.ly - 13, bottom: item.ly + 13 }
            );
          }

          const elbowX =
            align === 'right'
              ? item.ax + Math.min(18, Math.max(8, (lx - item.ax) * 0.4))
              : item.ax - Math.min(18, Math.max(8, (item.ax - lx) * 0.4));
          const cls = item.isCard ? 'guide' : item.isSel ? 'selected' : item.m.p.important ? 'key' : '';
          svgParts.push(
            `<path class="leader-path ${cls}" d="M${item.ax.toFixed(1)},${item.ay.toFixed(1)} L${elbowX.toFixed(1)},${item.ly.toFixed(1)} L${lx.toFixed(1)},${item.ly.toFixed(1)}"/>` +
              `<circle class="leader-dot ${cls}" cx="${item.ax.toFixed(1)}" cy="${item.ay.toFixed(1)}" r="${item.isSel ? 2.1 : 1.35}"/>`
          );
        }

        const placedPills = [];
        for (const lp of landmarkPills) {
          lp.el.hidden = true;
          if (!showGuideCard || !selectedPoint?.modeled || lp.occluded) continue;
          screen.copy(lp.pos).project(camera);
          const lx = (screen.x * 0.5 + 0.5) * w;
          const ly = (-screen.y * 0.5 + 0.5) * h;
          if (screen.z > 1 || screen.z < -1 || lx < 28 || lx > w - 28 || ly < 72 || ly > h - 72) continue;
          if (selScreen && Math.hypot(lx - selScreen.ax, ly - selScreen.ay) < 18) continue;
          if (placedPills.some((p) => Math.hypot(p.lx - lx, p.ly - ly) < 22)) continue;
          const pillY = ly - 14;
          const pillHalfW = Math.min(48, (lp.cachedW || (lp.cachedW = lp.el.offsetWidth || 92)) * 0.5);
          const overlapsBox = (box) =>
            box &&
            lx + pillHalfW > box.left &&
            lx - pillHalfW < box.right &&
            pillY > box.top &&
            pillY - 18 < box.bottom;
          if (overlapsBox(activeCardRect) || placedLabelRects.some(overlapsBox)) {
            continue;
          }
          placedPills.push({ lx, ly });
          lp.el.hidden = false;
          lp.el.style.left = `${lx.toFixed(1)}px`;
          lp.el.style.top = `${pillY.toFixed(1)}px`;
        }

        if (rulerBadgeItem) {
          rulerBadgeItem.el.hidden = true;
          if (showGuideCard && selectedPoint?.modeled && !rulerBadgeItem.occluded) {
            screen.copy(rulerBadgeItem.pos).project(camera);
            const rx = (screen.x * 0.5 + 0.5) * w;
            const ry = (-screen.y * 0.5 + 0.5) * h;
            if (
              screen.z <= 1 &&
              screen.z >= -1 &&
              rx > 36 &&
              rx < w - 36 &&
              ry > 80 &&
              ry < h - 80 &&
              (!selScreen || Math.hypot(rx - selScreen.ax, ry - selScreen.ay) > 22) &&
              !placedPills.some((p) => Math.hypot(p.lx - rx, p.ly - ry) < 28) &&
              !(
                activeCardRect &&
                rx + 42 > activeCardRect.left &&
                rx - 42 < activeCardRect.right &&
                ry > activeCardRect.top &&
                ry - 16 < activeCardRect.bottom
              )
            ) {
              rulerBadgeItem.el.hidden = false;
              rulerBadgeItem.el.style.left = `${rx.toFixed(1)}px`;
              rulerBadgeItem.el.style.top = `${ry.toFixed(1)}px`;
            }
          }
        }

        for (const ef of effectLeaders) {
          const elbowX =
            ef.align === 'right'
              ? ef.ax + Math.min(20, Math.max(8, (ef.lx - ef.ax) * 0.35))
              : ef.ax - Math.min(20, Math.max(8, (ef.ax - ef.lx) * 0.35));
          svgParts.push(
            `<path class="leader-path effect" d="M${ef.ax.toFixed(1)},${ef.ay.toFixed(1)} L${elbowX.toFixed(1)},${ef.ly.toFixed(1)} L${ef.lx.toFixed(1)},${ef.ly.toFixed(1)}"/>` +
              `<circle class="leader-dot effect" cx="${ef.ax.toFixed(1)}" cy="${ef.ay.toFixed(1)}" r="1.9"/>`
          );
        }

        overlays.leaderSvgEl.innerHTML = svgParts.join('');
      }

      renderer.render(scene, camera);
    };
    animate();
  } catch (err) {
    options.onError?.(err);
  }

  return {
    selectPoint,
    setView,
    focusPoint,
    frameEffects,
    setBodyMaterial,
    setFilter(patch = {}) {
      Object.assign(state.filter, patch);
      lastLabels = 0;
    },
    setSide(side) {
      state.side = side === -1 ? -1 : 1;
      rebuildActiveQiParticles();
      rebuildComboRings();
      if (acupoints[state.selectedId]?.modeled) focusPoint();
      updateEffects(true);
      updateGuide();
    },
    setComboCodes(codes = []) {
      state.comboCodes = new Set(codes);
      rebuildComboRings();
      lastLabels = 0;
    },
    startTour,
    stopTour,
    isTourActive() {
      return Boolean(state.tourTimer);
    },
    startQuizQuestion,
    clearQuiz,
    isQuizActive() {
      return Boolean(state.quizTargetCode);
    },
    setAutoRotate(val) {
      state.autoRotate = Boolean(val);
      options.onAutoRotateChange?.(state.autoRotate);
    },
    setShowLabels(val) {
      state.showLabels = Boolean(val);
      lastLabels = 0;
    },
    setShowLines(val) {
      state.showLines = Boolean(val);
    },
    setShowWire(val) {
      state.showWire = Boolean(val);
      if (wireMesh) wireMesh.visible = state.showWire;
    },
    setShowEffects(val) {
      state.showEffects = Boolean(val);
      effectLayer?.setEnabled(state.showEffects);
      if (state.showEffects) frameEffects();
    },
    setEffectPaused(paused) {
      state.effectPaused = Boolean(paused);
      effectLayer?.setPaused(state.effectPaused);
    },
    setShowGuide(val) {
      state.showGuide = Boolean(val);
      guideLayer?.setEnabled(state.showGuide);
      lastLabels = 0;
    },
    replayGuide() {
      if (!state.showGuide) {
        state.showGuide = true;
        guideLayer?.setEnabled(true);
      }
      guideLayer?.replay();
    },
    setTherapyMode(mode, opts = {}) {
      if (!therapyLayer) return null;
      if (mode !== 'none' && isQuizPending()) clearQuiz();
      const next = therapyLayer.setMode(mode, opts);
      if (opts.focus && next.mode !== 'none' && acupoints[state.selectedId]?.modeled) {
        focusPoint();
      }
      if (opts.sound !== false) {
        if (next.mode === 'needle') soundFx.playDialTick(2);
        else if (next.mode === 'moxa') soundFx.playMoxaWarmth(next.intensity);
        else if (next.mode === 'press') soundFx.playBreathCue('inhale');
      }
      options.onTherapyChange?.(next);
      return next;
    },
    setTherapyIntensity(val, { sound = true } = {}) {
      if (!therapyLayer) return null;
      const res = therapyLayer.setIntensity(val);
      if (sound && res.crossedDeqi) {
        soundFx.playDeqiChime(1);
      }
      const st = therapyLayer.getState();
      options.onTherapyChange?.(st);
      return st;
    },
    setMoxaPecking(enabled) {
      therapyLayer?.setMoxaPecking(enabled);
      const st = therapyLayer?.getState() || null;
      if (st) options.onTherapyChange?.(st);
      return st;
    },
    togglePressPause() {
      const paused = therapyLayer?.togglePressPause() ?? false;
      const st = therapyLayer?.getState() || null;
      if (st) options.onTherapyChange?.(st);
      return paused;
    },
    resetPressTimer() {
      therapyLayer?.resetPressTimer();
      soundFx.playBreathCue('inhale');
      const st = therapyLayer?.getState() || null;
      if (st) options.onTherapyChange?.(st);
      return st;
    },
    triggerDeqiPulse({ sound = true } = {}) {
      if (!therapyLayer) return null;
      if (therapyLayer.getState().mode !== 'needle') {
        therapyLayer.setMode('needle', { intensity: 1 });
      } else {
        therapyLayer.setIntensity(1);
      }
      therapyLayer.triggerDeqiPulse();
      if (sound) soundFx.playDeqiChime(1);
      const st = therapyLayer.getState();
      options.onTherapyChange?.(st);
      return st;
    },
    getTherapyState() {
      return therapyLayer ? therapyLayer.getState() : { mode: 'none', intensity: 0, deqiActive: false, breath: null };
    },
    setSoundEnabled(enabled) {
      soundFx.setEnabled(enabled);
      return soundFx.isEnabled();
    },
    isSoundEnabled() {
      return soundFx.isEnabled();
    },
    setShichenBranch(branchIdx, { highlightMeridian = true, focusFirst = false, lockRotation = true, sound = false } = {}) {
      const info = getShichenByIndex(branchIdx);
      state.shichenBranchIdx = info.branchIdx;
      state.shichenLocked = Boolean(lockRotation);
      compassTargetRotZ = info.branchIdx * (Math.PI / 6) - Math.PI;
      if (compassMesh) {
        const nextTex = createCompassPedestalTexture(info.branchIdx);
        if (nextTex) {
          compassMesh.material.map?.dispose?.();
          compassMesh.material.map = nextTex;
          compassMesh.material.needsUpdate = true;
        }
      }
      if (sound) soundFx.playDialTick(info.branchIdx);
      if (highlightMeridian) {
        state.filter.channel = info.meridian;
        const first =
          modeledAcupoints.find((p) => p.meridian === info.meridian && p.important) ||
          modeledAcupoints.find((p) => p.meridian === info.meridian);
        if (first) {
          selectPoint(first.id, { focus: focusFirst });
          if (!focusFirst) {
            const prefersBack = first.region === '背部' || first.view === 'back' || (first.pos && first.pos[2] < -0.14);
            setView(prefersBack ? 'back' : 'front');
          }
        }
        lastLabels = 0;
      }
      options.onShichenChange?.(info);
      return info;
    },
    getShichenBranch() {
      return getShichenByIndex(state.shichenBranchIdx);
    },
    zoom(f) {
      if (!camera || !controls) return;
      const nextPos = camera.position.clone().sub(controls.target).multiplyScalar(f).add(controls.target);
      flyTo(controls.target, nextPos, 280);
    },
    getSelected() {
      return acupoints[state.selectedId] || null;
    },
    getMaterial() {
      return state.material;
    },
    getModeledCountVisible() {
      return modeledAcupoints.filter(isVisiblePoint).length;
    },
    destroy() {
      stopTour();
      cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      if (renderer?.domElement) {
        renderer.domElement.removeEventListener('pointerdown', onPointerDown);
        renderer.domElement.removeEventListener('pointermove', onPointerMove);
        renderer.domElement.removeEventListener('pointerup', onPointerUp);
        renderer.domElement.remove();
      }
      controls?.dispose();
      guideLayer?.clear();
      therapyLayer?.dispose();
      soundFx.dispose();
      scene?.traverse((obj) => {
        obj.geometry?.dispose?.();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose?.());
        else obj.material?.dispose?.();
      });
      envTex?.dispose();
      dotTex?.dispose();
      renderer?.dispose();
    },
  };
}
