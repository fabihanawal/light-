let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  } catch {
    // Ignore audio errors on locked browsers
  }
}

export const soundFX = {
  correct(streak: number) {
    const base = streak >= 3 ? 587.33 : 523.25;
    playTone(base, 0.14, 'triangle', 0.09, 0);
    playTone(base * 1.25, 0.16, 'triangle', 0.09, 0.08);
    if (streak >= 2) {
      playTone(base * 1.5, 0.24, 'sine', 0.08, 0.16);
    }
  },
  wrong() {
    playTone(220, 0.18, 'sawtooth', 0.06, 0);
    playTone(170, 0.26, 'sawtooth', 0.05, 0.1);
  },
  lifeline() {
    playTone(660, 0.12, 'sine', 0.08, 0);
    playTone(880, 0.2, 'sine', 0.08, 0.07);
  },
  tick() {
    playTone(900, 0.04, 'square', 0.025, 0);
  },
  victory() {
    playTone(523.25, 0.18, 'triangle', 0.1, 0);
    playTone(659.25, 0.18, 'triangle', 0.1, 0.12);
    playTone(783.99, 0.22, 'triangle', 0.1, 0.24);
    playTone(1046.5, 0.45, 'triangle', 0.11, 0.36);
  },
};
