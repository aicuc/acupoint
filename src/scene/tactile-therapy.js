/**
 * 3D Tactile Acupoint Therapy Instruments attached to the active acupoint normal:
 * 1. `needle` — Interactive golden filiform needling (进针深度/捻转) + 3D Deqi meridian wave (得气传导)
 * 2. `moxa`   — Hovering smoldering moxa stick (艾条悬灸) + rising ember/smoke plume + thermal skin aura
 * 3. `press`  — 60s guided 4s-4s-4s acupressure breathing rings (指压吐纳导引环)
 */
import * as T from '../vendor/three.module.js';
import { computeAcupressureBreathState } from '../data/index.js';

export const THERAPY_MODES = ['none', 'needle', 'moxa', 'press'];

export function createTactileTherapy(scene, dotTex) {
  const root = new T.Group();
  root.renderOrder = 14;
  root.visible = false;
  scene.add(root);

  // World-space particle & meridian wave group (not rotated by surface normal)
  const worldFx = new T.Group();
  worldFx.renderOrder = 15;
  scene.add(worldFx);

  const zAxis = new T.Vector3(0, 0, 1);
  const tmpVec = new T.Vector3();
  const tmpNormal = new T.Vector3(0, 0, 1);

  // ==================== 1. NEEDLE INSTRUMENT (毫针得气) ====================
  const needleTool = new T.Group();
  needleTool.visible = false;

  const entryGuideRing = new T.Mesh(
    new T.RingGeometry(0.022, 0.0255, 44),
    new T.MeshBasicMaterial({
      color: 0xf5cc7e,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  entryGuideRing.position.z = 0.004;

  const needlePivot = new T.Group();
  // Silver-gold tapered shaft aligned along +Z (tip at z=0, handle at z=0.58)
  const needleShaft = new T.Mesh(
    new T.CylinderGeometry(0.0075, 0.0018, 0.44, 14),
    new T.MeshBasicMaterial({
      color: 0xfff3cc,
      transparent: true,
      opacity: 0.96,
    })
  );
  needleShaft.rotation.x = Math.PI / 2;
  needleShaft.position.z = 0.22;

  // Coiled copper-gold filigree handle
  const needleHandle = new T.Mesh(
    new T.CylinderGeometry(0.0155, 0.014, 0.18, 16),
    new T.MeshBasicMaterial({
      color: 0xe8a948,
      transparent: true,
      opacity: 0.96,
    })
  );
  needleHandle.rotation.x = Math.PI / 2;
  needleHandle.position.z = 0.51;

  // Filigree winding rings on handle so twirling (捻转) is visually unmistakable!
  const handleRibs = new T.Group();
  for (let i = 0; i < 5; i++) {
    const rib = new T.Mesh(
      new T.TorusGeometry(0.017, 0.0026, 8, 20),
      new T.MeshBasicMaterial({ color: i % 2 === 0 ? 0xfff6d6 : 0x6ef2de })
    );
    rib.position.z = 0.44 + i * 0.033;
    rib.rotation.y = (i * 0.28);
    handleRibs.add(rib);
  }

  const handleCrown = new T.Mesh(
    new T.TorusGeometry(0.02, 0.0035, 8, 20),
    new T.MeshBasicMaterial({ color: 0xffe8a3 })
  );
  handleCrown.rotation.x = Math.PI / 2;
  handleCrown.position.z = 0.615;

  const deqiCoreGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: dotTex,
      color: 0xffdf85,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  deqiCoreGlow.scale.set(0.32, 0.32, 1);
  deqiCoreGlow.position.z = 0.01;

  // Expanding skin Deqi shockwave rings
  const deqiRings = [0, 1, 2].map(() => {
    const r = new T.Mesh(
      new T.RingGeometry(0.034, 0.0385, 48),
      new T.MeshBasicMaterial({
        color: 0xf5cc7e,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0,
        depthTest: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    r.position.z = 0.005;
    needleTool.add(r);
    return r;
  });

  needlePivot.add(needleShaft, needleHandle, handleRibs, handleCrown);
  needleTool.add(entryGuideRing, deqiCoreGlow, needlePivot);
  root.add(needleTool);

  // ==================== 2. MOXA INSTRUMENT (悬灸温通) ====================
  const moxaTool = new T.Group();
  moxaTool.visible = false;

  const moxaStickGroup = new T.Group();
  // Hand-rolled moxa paper cylinder
  const moxaBody = new T.Mesh(
    new T.CylinderGeometry(0.048, 0.046, 0.48, 20),
    new T.MeshBasicMaterial({ color: 0xdcc7a1 })
  );
  moxaBody.rotation.x = Math.PI / 2;
  moxaBody.position.z = 0.34;

  // Decorative traditional red-gold band around moxa stick
  const moxaBand = new T.Mesh(
    new T.CylinderGeometry(0.0495, 0.0495, 0.045, 20),
    new T.MeshBasicMaterial({ color: 0xb8432e })
  );
  moxaBand.rotation.x = Math.PI / 2;
  moxaBand.position.z = 0.22;

  // Charred dark ash collar
  const moxaAsh = new T.Mesh(
    new T.CylinderGeometry(0.045, 0.036, 0.038, 20),
    new T.MeshBasicMaterial({ color: 0x2c221e })
  );
  moxaAsh.rotation.x = Math.PI / 2;
  moxaAsh.position.z = 0.09;

  // Smoldering glowing ember cone pointing toward acupoint (-Z)
  const moxaEmber = new T.Mesh(
    new T.ConeGeometry(0.036, 0.055, 20),
    new T.MeshBasicMaterial({ color: 0xff5e1f })
  );
  moxaEmber.rotation.x = -Math.PI / 2;
  moxaEmber.position.z = 0.055;

  const emberSprite = new T.Sprite(
    new T.SpriteMaterial({
      map: dotTex,
      color: 0xff7b29,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  emberSprite.scale.set(0.24, 0.24, 1);
  emberSprite.position.z = 0.045;

  moxaStickGroup.add(moxaBody, moxaBand, moxaAsh, moxaEmber, emberSprite);

  // Surface thermal warmth aura on skin
  const thermalHaloInner = new T.Sprite(
    new T.SpriteMaterial({
      map: dotTex,
      color: 0xff6a2b,
      transparent: true,
      opacity: 0.65,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  thermalHaloInner.position.z = 0.008;

  const thermalRing1 = new T.Mesh(
    new T.RingGeometry(0.052, 0.057, 48),
    new T.MeshBasicMaterial({
      color: 0xff8547,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.55,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  thermalRing1.position.z = 0.005;

  const thermalRing2 = new T.Mesh(
    new T.RingGeometry(0.092, 0.0965, 48),
    new T.MeshBasicMaterial({
      color: 0xffb86c,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.35,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  thermalRing2.position.z = 0.004;

  moxaTool.add(thermalHaloInner, thermalRing1, thermalRing2, moxaStickGroup);
  root.add(moxaTool);

  // Rising world-space smoke & ember particles
  const moxaParticles = Array.from({ length: 26 }, (_, idx) => {
    const isEmber = idx < 10;
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: dotTex,
        color: isEmber ? 0xff9a3c : 0xd8efe9,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: isEmber ? T.AdditiveBlending : T.NormalBlending,
      })
    );
    sp.visible = false;
    worldFx.add(sp);
    return {
      sprite: sp,
      isEmber,
      seed: idx / 26,
      driftX: (Math.sin(idx * 2.17) * 0.5),
      driftZ: (Math.cos(idx * 1.73) * 0.5),
    };
  });

  // ==================== 3. ACUPRESSURE BREATH RING (指压导引) ====================
  const pressTool = new T.Group();
  pressTool.visible = false;

  const breathOuterRing = new T.Mesh(
    new T.RingGeometry(0.086, 0.0915, 64),
    new T.MeshBasicMaterial({
      color: 0x6ef2de,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.85,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  breathOuterRing.position.z = 0.008;

  const breathInnerRing = new T.Mesh(
    new T.RingGeometry(0.034, 0.0385, 56),
    new T.MeshBasicMaterial({
      color: 0xf5cc7e,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  breathInnerRing.position.z = 0.012;

  // Kneading rotation dial ticks (4 cardinal arcs showing circular kneading motion)
  const kneadGroup = new T.Group();
  for (let k = 0; k < 4; k++) {
    const arc = new T.Mesh(
      new T.RingGeometry(0.058, 0.0625, 16, 1, (k * Math.PI) / 2 + 0.15, Math.PI / 3),
      new T.MeshBasicMaterial({
        color: 0xffe6a3,
        side: T.DoubleSide,
        transparent: true,
        opacity: 0.78,
        depthTest: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    kneadGroup.add(arc);
  }
  kneadGroup.position.z = 0.015;

  const pressGlow = new T.Sprite(
    new T.SpriteMaterial({
      map: dotTex,
      color: 0x6ef2de,
      transparent: true,
      opacity: 0.5,
      depthTest: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  );
  pressGlow.position.z = 0.02;

  pressTool.add(breathOuterRing, breathInnerRing, kneadGroup, pressGlow);
  root.add(pressTool);

  // ==================== 4. MERIDIAN DEQI WAVE SPRITES (循经得气传导波) ====================
  const deqiWavePool = Array.from({ length: 24 }, () => {
    const sp = new T.Sprite(
      new T.SpriteMaterial({
        map: dotTex,
        color: 0xffe89e,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    sp.visible = false;
    worldFx.add(sp);
    return sp;
  });

  const state = {
    mode: 'none',
    intensity: 0.65,
    moxaPecking: false,
    pressPaused: false,
    pressStartMs: 0,
    pressElapsedSec: 0,
    pressLastPhase: '',
    deqiTriggered: false,
    deqiPulseStartMs: -9999,
    lastScrubIntensity: 0.65,
    twirlVelocity: 0,
  };

  function triggerDeqiPulse() {
    state.deqiPulseStartMs = performance.now();
    state.deqiTriggered = true;
  }

  function setMode(nextMode, opts = {}) {
    const valid = THERAPY_MODES.includes(nextMode) ? nextMode : 'none';
    state.mode = valid;
    if (typeof opts.intensity === 'number') {
      state.intensity = Math.max(0, Math.min(1, opts.intensity));
      state.lastScrubIntensity = state.intensity;
    } else if (valid === 'needle') {
      state.intensity = 0.35;
      state.lastScrubIntensity = 0.35;
      state.deqiTriggered = false;
    } else if (valid === 'moxa') {
      state.intensity = 0.72;
    }

    if (valid === 'press') {
      state.pressStartMs = performance.now();
      state.pressElapsedSec = 0;
      state.pressPaused = false;
      state.pressLastPhase = '';
    }

    needleTool.visible = valid === 'needle';
    moxaTool.visible = valid === 'moxa';
    pressTool.visible = valid === 'press';
    root.visible = valid !== 'none';

    if (valid !== 'moxa') {
      for (const p of moxaParticles) p.sprite.visible = false;
    }
    if (valid !== 'needle') {
      for (const sp of deqiWavePool) sp.visible = false;
    }
    return getState();
  }

  function setIntensity(val) {
    const clamped = Math.max(0, Math.min(1, Number(val) || 0));
    const delta = Math.abs(clamped - state.lastScrubIntensity);
    state.twirlVelocity = Math.min(1.6, state.twirlVelocity + delta * 5.5);
    state.lastScrubIntensity = clamped;
    const prev = state.intensity;
    state.intensity = clamped;
    let crossedDeqi = false;
    if (state.mode === 'needle' && clamped >= 0.8 && (prev < 0.8 || !state.deqiTriggered)) {
      triggerDeqiPulse();
      crossedDeqi = true;
    } else if (state.mode === 'needle' && clamped < 0.7) {
      state.deqiTriggered = false;
    }
    return { intensity: clamped, crossedDeqi };
  }

  function setMoxaPecking(enabled) {
    state.moxaPecking = Boolean(enabled);
  }

  function togglePressPause() {
    if (state.mode !== 'press') return false;
    if (state.pressPaused) {
      state.pressStartMs = performance.now() - state.pressElapsedSec * 1000;
      state.pressPaused = false;
    } else {
      state.pressPaused = true;
    }
    return state.pressPaused;
  }

  function resetPressTimer() {
    state.pressStartMs = performance.now();
    state.pressElapsedSec = 0;
    state.pressPaused = false;
    state.pressLastPhase = '';
  }

  function getState() {
    const breath = state.mode === 'press' ? computeAcupressureBreathState(state.pressElapsedSec, 60) : null;
    return {
      mode: state.mode,
      intensity: state.intensity,
      moxaPecking: state.moxaPecking,
      pressPaused: state.pressPaused,
      deqiActive: state.mode === 'needle' && (state.intensity >= 0.8 || performance.now() - state.deqiPulseStartMs < 2400),
      breath,
    };
  }

  function update(timeMs, marker, activeMeridianSegments = [], callbacks = {}) {
    if (state.mode === 'none' || !marker || !marker.mesh.visible) {
      root.visible = false;
      for (const p of moxaParticles) p.sprite.visible = false;
      for (const sp of deqiWavePool) sp.visible = false;
      return;
    }

    root.visible = true;
    root.position.copy(marker.mesh.position);
    tmpNormal.copy(marker.normal).normalize();
    root.quaternion.setFromUnitVectors(zAxis, tmpNormal);

    const tSec = timeMs * 0.001;

    // ---------- 1. NEEDLE UPDATE ----------
    if (state.mode === 'needle') {
      const depth = state.intensity; // 0 -> poised outside (+0.07), 1 -> deep Deqi (-0.23)
      const tipZ = 0.07 - depth * 0.3;
      needlePivot.position.z = tipZ;

      state.twirlVelocity *= 0.92;
      const idleTwirl = depth > 0.15 ? Math.sin(tSec * (3.2 + depth * 5.0)) * (0.35 + depth * 0.75) : 0;
      needlePivot.rotation.z = idleTwirl + Math.sin(tSec * 14) * state.twirlVelocity;

      const sincePulse = Math.max(0, (performance.now() - state.deqiPulseStartMs) * 0.001);
      const pulseActive = sincePulse < 2.6;
      const deqiPower = Math.max(depth >= 0.8 ? (depth - 0.75) * 4 : 0, pulseActive ? 1 - sincePulse / 2.6 : 0);

      deqiCoreGlow.material.opacity = Math.min(0.95, 0.15 + depth * 0.45 + deqiPower * 0.5);
      const coreScale = 0.2 + depth * 0.16 + deqiPower * 0.18 * (0.8 + 0.2 * Math.sin(tSec * 9));
      deqiCoreGlow.scale.set(coreScale, coreScale, 1);

      deqiRings.forEach((ring, idx) => {
        if (deqiPower <= 0.02) {
          ring.visible = false;
          return;
        }
        ring.visible = true;
        const wave = ((tSec * 0.85 + idx * 0.33) % 1);
        ring.scale.setScalar(0.8 + wave * (2.2 + deqiPower * 1.1));
        ring.material.opacity = (1 - wave) * 0.78 * Math.min(1, deqiPower);
        ring.material.color.setHex(idx % 2 === 0 ? 0xf5cc7e : 0x6ef2de);
      });

      // Propagate glowing Deqi energy wave outward along active meridian segments
      if (deqiPower > 0.05 && activeMeridianSegments.length > 0) {
        const waveCount = Math.min(deqiWavePool.length, activeMeridianSegments.length * 2);
        for (let i = 0; i < deqiWavePool.length; i++) {
          const sp = deqiWavePool[i];
          if (i >= waveCount) {
            sp.visible = false;
            continue;
          }
          const seg = activeMeridianSegments[i % activeMeridianSegments.length];
          const u = ((tSec * 0.95 + (i * 0.27)) % 1);
          sp.visible = seg.mesh.visible;
          if (sp.visible) {
            sp.position.copy(seg.curve.getPoint(u));
            const s = (0.11 + 0.08 * deqiPower) * Math.sin(u * Math.PI);
            sp.scale.set(s, s, 1);
            sp.material.opacity = Math.min(0.95, deqiPower * 0.9);
          }
        }
      } else {
        for (const sp of deqiWavePool) sp.visible = false;
      }
    }

    // ---------- 2. MOXA UPDATE ----------
    if (state.mode === 'moxa') {
      const heat = state.intensity; // 0..1
      const peckOffset = state.moxaPecking ? 0.065 * Math.sin(tSec * 3.1) : 0.014 * Math.sin(tSec * 1.8);
      // Higher heat = closer hover to skin (from 0.24 down to 0.085)
      const hoverZ = Math.max(0.065, 0.24 - heat * 0.14 + peckOffset);
      moxaStickGroup.position.z = hoverZ;
      moxaStickGroup.rotation.x = Math.sin(tSec * 1.2) * 0.04;
      moxaStickGroup.rotation.y = Math.cos(tSec * 0.95) * 0.04;

      const flicker = 0.88 + 0.12 * Math.sin(tSec * 13.5) * Math.cos(tSec * 7.3);
      moxaEmber.material.color.setRGB(1.0, 0.26 + heat * 0.22 * flicker, 0.08);
      emberSprite.scale.setScalar((0.18 + heat * 0.16) * flicker);
      emberSprite.material.opacity = (0.55 + heat * 0.42) * flicker;

      const auraRadius = 0.24 + heat * 0.48;
      thermalHaloInner.scale.set(auraRadius, auraRadius, 1);
      thermalHaloInner.material.opacity = 0.25 + heat * 0.52 * (0.9 + 0.1 * Math.sin(tSec * 3));

      const r1Wave = (tSec * 0.42) % 1;
      thermalRing1.scale.setScalar(0.65 + r1Wave * (1.1 + heat * 0.9));
      thermalRing1.material.opacity = (1 - r1Wave) * (0.35 + heat * 0.45);

      const r2Wave = (tSec * 0.42 + 0.5) % 1;
      thermalRing2.scale.setScalar(0.65 + r2Wave * (1.1 + heat * 0.9));
      thermalRing2.material.opacity = (1 - r2Wave) * (0.3 + heat * 0.4);

      // World position of moxa glowing tip
      tmpVec.copy(marker.mesh.position).addScaledVector(tmpNormal, hoverZ + 0.045);
      for (const p of moxaParticles) {
        p.sprite.visible = true;
        const life = (tSec * (p.isEmber ? 0.65 : 0.36) + p.seed) % 1;
        const rise = life * (p.isEmber ? 0.42 : 0.72);
        const swirl = Math.sin(tSec * 2.2 + p.seed * 12) * 0.045 * life;
        p.sprite.position.set(
          tmpVec.x + tmpNormal.x * life * 0.08 + p.driftX * 0.08 * life + swirl,
          tmpVec.y + rise + tmpNormal.y * life * 0.06,
          tmpVec.z + tmpNormal.z * life * 0.08 + p.driftZ * 0.08 * life - swirl
        );
        const scale = p.isEmber ? (1 - life) * (0.045 + heat * 0.04) : (0.07 + life * 0.19) * (0.5 + heat * 0.6);
        p.sprite.scale.set(scale, scale, 1);
        p.sprite.material.opacity = p.isEmber
          ? Math.sin(life * Math.PI) * (0.4 + heat * 0.55)
          : Math.sin(life * Math.PI) * (0.12 + heat * 0.2);
      }
    }

    // ---------- 3. GUIDED ACUPRESSURE BREATH UPDATE ----------
    if (state.mode === 'press') {
      if (!state.pressPaused) {
        state.pressElapsedSec = (performance.now() - state.pressStartMs) * 0.001;
      }
      const breath = computeAcupressureBreathState(state.pressElapsedSec, 60);
      if (breath.phase !== state.pressLastPhase) {
        state.pressLastPhase = breath.phase;
        callbacks.onBreathPhaseChange?.(breath);
      }
      callbacks.onBreathTick?.(breath);

      if (breath.phase === 'inhale') {
        const s = 0.75 + breath.phaseProgress * 0.95;
        breathOuterRing.scale.setScalar(s);
        breathOuterRing.material.color.setHex(0x6ef2de);
        breathOuterRing.material.opacity = 0.5 + breath.phaseProgress * 0.4;
        breathInnerRing.scale.setScalar(0.85 + breath.phaseProgress * 0.35);
        kneadGroup.rotation.z = tSec * 0.8;
        kneadGroup.position.z = 0.025;
        pressGlow.scale.setScalar(0.28 + breath.phaseProgress * 0.22);
        pressGlow.material.color.setHex(0x6ef2de);
      } else if (breath.phase === 'press') {
        // Rhythmic circular thumb kneading inward
        const kneadPulse = 0.5 + 0.5 * Math.sin(breath.phaseProgress * Math.PI * 4);
        breathOuterRing.scale.setScalar(1.7 - breath.phaseProgress * 0.55);
        breathOuterRing.material.color.setHex(0xf5cc7e);
        breathOuterRing.material.opacity = 0.92;
        breathInnerRing.scale.setScalar(0.95 + 0.22 * kneadPulse);
        kneadGroup.rotation.z = tSec * 3.4;
        kneadGroup.position.z = 0.006;
        pressGlow.scale.setScalar(0.42 + 0.14 * kneadPulse);
        pressGlow.material.color.setHex(0xf5cc7e);
      } else if (breath.phase === 'exhale') {
        const s = 1.15 - breath.phaseProgress * 0.4;
        breathOuterRing.scale.setScalar(s);
        breathOuterRing.material.color.setHex(0x88e8dc);
        breathOuterRing.material.opacity = 0.85 - breath.phaseProgress * 0.35;
        breathInnerRing.scale.setScalar(1.1 - breath.phaseProgress * 0.25);
        kneadGroup.rotation.z = tSec * 1.1;
        kneadGroup.position.z = 0.018;
        pressGlow.scale.setScalar(0.45 - breath.phaseProgress * 0.18);
        pressGlow.material.color.setHex(0x9beee0);
      } else {
        breathOuterRing.scale.setScalar(1.25 + 0.08 * Math.sin(tSec * 2.5));
        breathOuterRing.material.color.setHex(0xf5cc7e);
        kneadGroup.rotation.z = tSec * 0.6;
      }
    }
  }

  function dispose() {
    scene.remove(root);
    scene.remove(worldFx);
    for (const grp of [root, worldFx]) {
      grp.traverse((obj) => {
        obj.geometry?.dispose?.();
        obj.material?.dispose?.();
      });
    }
  }

  return {
    setMode,
    setIntensity,
    setMoxaPecking,
    togglePressPause,
    resetPressTimer,
    triggerDeqiPulse,
    getState,
    update,
    dispose,
  };
}
