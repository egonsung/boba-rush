// ============================================================
// audio.js — 音效全部用 Web Audio 即時合成，不使用任何外部音檔
// ============================================================
let ctx = null;
let muted = false;

export function initAudio() {
  if (ctx) return;
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
}
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, { type = 'sine', vol = 0.15, slide = 0, delay = 0 } = {}) {
  if (!ctx || muted) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

export const sfx = {
  good:    () => tone(420, 0.08, { type: 'triangle' }),
  perfect: () => { tone(660, 0.08, { type: 'square', vol: 0.08 }); tone(990, 0.12, { type: 'square', vol: 0.08, delay: 0.06 }); },
  cash:    () => tone(1300, 0.06, { type: 'sine', vol: 0.06 }),
  upgrade: () => tone(500, 0.15, { type: 'triangle', slide: 2 }),
  big:     () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.15, { type: 'triangle', delay: i * 0.07 })),
  deny:    () => tone(180, 0.12, { type: 'sawtooth', vol: 0.06 }),
  pop:     () => tone(800, 0.07, { type: 'sine', slide: 0.5, vol: 0.2 }),
  tick:    () => tone(900, 0.04, { type: 'square', vol: 0.04 }),
  star:    (i) => tone(700 + i * 200, 0.2, { type: 'triangle', delay: 0.25 * i }),
};
