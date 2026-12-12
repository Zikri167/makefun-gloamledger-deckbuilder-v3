// Synthesized WebAudio: no samples, everything is oscillators and noise.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0, delay = 0) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const osc = a.createOscillator(), g = a.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(a.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900) {
  if (muted) return;
  const a = ac(); if (!a) return;
  const len = Math.floor(a.sampleRate * dur);
  const buffer = a.createBuffer(1, len, a.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(); src.buffer = buffer;
  const filter = a.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(a.destination);
  src.start();
}
export const sfx = {
  card: () => { noise(0.14, 0.07, 1600); tone(520, 0.12, 'triangle', 0.05, 260); },
  hit: () => { noise(0.18, 0.16, 500); tone(150, 0.22, 'sawtooth', 0.1, -90); },
  block: () => { tone(320, 0.16, 'square', 0.06); tone(480, 0.2, 'square', 0.045, 0, 0.04); },
  coin: () => { tone(1180, 0.1, 'sine', 0.08); tone(1560, 0.16, 'sine', 0.08, 0, 0.07); },
  hurt: () => tone(210, 0.28, 'sawtooth', 0.1, -120),
  power: () => { tone(392, 0.3, 'triangle', 0.09); tone(587, 0.34, 'triangle', 0.09, 0, 0.1); tone(784, 0.4, 'triangle', 0.09, 0, 0.2); },
  turn: () => tone(660, 0.14, 'triangle', 0.07, -180),
  select: () => tone(880, 0.07, 'sine', 0.05),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, 0, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.1, 0, i * 0.17)),
};
