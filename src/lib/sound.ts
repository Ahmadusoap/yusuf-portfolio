/**
 * Zero-dependency procedural Web Audio API micro-sound synthesizer.
 * - Strictly lazy: AudioContext is NEVER created on page load.
 * - Instantiated / resumed only after an explicit user opt-in gesture.
 * - All operations wrapped in try/catch so restricted browsers never throw.
 */

type AudioContextCtor = typeof AudioContext;

let sharedCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

function ensureContext(): AudioContext | null {
  try {
    if (!sharedCtx) {
      const Ctor = getAudioContextCtor();
      if (!Ctor) return null;
      sharedCtx = new Ctor();
    }
    if (sharedCtx.state === 'suspended') {
      void sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.14));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

/**
 * Unlock/create the shared AudioContext inside a user click gesture.
 */
export function unlockAudioEngine(): void {
  ensureContext();
}

/**
 * 1. playTick() — Crisp, ultra-soft 14ms high-pass filtered mechanical impulse (gain <= 0.042).
 *    Used for ⌘K open, theme toggle, nav clicks, skill selection, and drawer navigation.
 */
export function playTick(): void {
  try {
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.015;

    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.042, now + 0.0022);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now, 0, duration + 0.005);
    src.stop(now + duration + 0.008);
  } catch {
    // Ignore restricted audio environments
  }
}

/**
 * 2. playPaper() — Soft 90ms bandpass-filtered white noise brush (1200–2400Hz, gain <= 0.032).
 *    Evokes matte archival cardstock when opening the Studio Postcard.
 */
export function playPaper(): void {
  try {
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.092;

    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1450, now);
    filter.frequency.exponentialRampToValueAtTime(2200, now + duration);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.022);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    src.start(now, 0, duration + 0.01);
    src.stop(now + duration + 0.015);
  } catch {
    // Ignore restricted audio environments
  }
}

/**
 * 3. playStamp() — Crisp, warm 120ms ink-stamp thud (135Hz -> 48Hz sine sweep + 15ms transient, gain <= 0.085).
 *    Synchronized with the "DISPATCHED" rubber-stamp animation on ContactPostcard.
 */
export function playStamp(): void {
  try {
    const ctx = ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Low-mid resonant rubber-stamp body thud
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.115);

    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.085, now + 0.006);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

    osc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.125);

    // 15ms filtered paper-contact transient
    const clickSrc = ctx.createBufferSource();
    clickSrc.buffer = getNoiseBuffer(ctx);

    const clickFilter = ctx.createBiquadFilter();
    clickFilter.type = 'bandpass';
    clickFilter.frequency.setValueAtTime(1100, now);
    clickFilter.Q.setValueAtTime(0.9, now);

    const clickGain = ctx.createGain();
    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.exponentialRampToValueAtTime(0.045, now + 0.0025);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.016);

    clickSrc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickSrc.start(now, 0, 0.02);
    clickSrc.stop(now + 0.022);
  } catch {
    // Ignore restricted audio environments
  }
}
