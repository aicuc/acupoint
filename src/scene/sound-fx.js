/**
 * Zero-dependency Web Audio synthesizer for Oriental tactile feedback:
 * - Bronze Deqi chime (得气铜磬泛音)
 * - Warm Moxa ember resonance (艾灸温阳和弦)
 * - Soft Breath phase cue (导引吐纳节拍)
 * - Subtle Shichen dial tick (子午流注拨盘刻度音)
 */
export function createSoundEffects() {
  let ctx = null;
  let enabled = true;
  let lastTickAt = 0;

  function ensureContext() {
    if (!enabled) return null;
    const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playDeqiChime(intensity = 1) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const partials = [
      { freq: 528, gain: 0.14 * intensity, decay: 2.1 },
      { freq: 792, gain: 0.08 * intensity, decay: 1.65 },
      { freq: 1324, gain: 0.045 * intensity, decay: 1.2 },
      { freq: 2112, gain: 0.02 * intensity, decay: 0.75 },
    ];
    for (const p of partials) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq, now);
      osc.frequency.exponentialRampToValueAtTime(p.freq * 0.996, now + p.decay);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, p.gain), now + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + p.decay + 0.04);
    }
  }

  function playMoxaWarmth(intensity = 0.75) {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const freqs = [220, 330, 440];
    for (const f of freqs) {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.028 * Math.max(0.25, intensity), now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);
      osc.connect(gain).connect(ac.destination);
      osc.start(now);
      osc.stop(now + 1.0);
    }
  }

  function playBreathCue(phase = 'inhale') {
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const freqMap = { inhale: 396, press: 528, exhale: 330, done: 660 };
    const baseFreq = freqMap[phase] || 432;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    if (phase === 'inhale') osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.12, now + 0.55);
    else if (phase === 'exhale') osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.88, now + 0.65);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(phase === 'done' ? 0.09 : 0.045, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (phase === 'done' ? 1.4 : 0.72));
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + (phase === 'done' ? 1.45 : 0.76));
  }

  function playDialTick(stepIdx = 0) {
    const perfNow = performance.now();
    if (perfNow - lastTickAt < 45) return;
    lastTickAt = perfNow;
    const ac = ensureContext();
    if (!ac) return;
    const now = ac.currentTime;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = pentatonic[((stepIdx % pentatonic.length) + pentatonic.length) % pentatonic.length];
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.042, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  return {
    playDeqiChime,
    playMoxaWarmth,
    playBreathCue,
    playDialTick,
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    dispose() {
      if (ctx && typeof ctx.close === 'function') {
        ctx.close().catch(() => {});
        ctx = null;
      }
    },
  };
}
