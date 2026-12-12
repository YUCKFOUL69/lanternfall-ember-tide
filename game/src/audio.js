// Synthesised sound for Lanternfall Archive: every effect is a WebAudio
// oscillator/noise envelope made here — no audio files, no network. The
// context starts on the first user gesture, as browser autoplay rules ask.

let ctx = null, muted = false;
const isMuted = () => muted;
function toggleMute() { muted = !muted; return muted; }

function ensureContext() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensureContext(); if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur = 0.18, gain = 0.1, delay = 0) {
  const ac = ensureContext(); if (!ac || muted) return;
  const t = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  const g = ac.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

const sfx = {
  card: () => { tone(520, 0.12, 'triangle', 0.08, 780); noiseBurst(0.06, 0.03); },
  hit: () => { noiseBurst(0.16, 0.14); tone(140, 0.16, 'square', 0.07, 70); },
  block: () => tone(300, 0.14, 'triangle', 0.1, 220),
  burn: () => { noiseBurst(0.3, 0.08); tone(880, 0.25, 'sawtooth', 0.03, 440); },
  hurt: () => tone(220, 0.22, 'sawtooth', 0.09, 110),
  coin: () => { tone(990, 0.09, 'square', 0.05); tone(1320, 0.14, 'square', 0.05, null, 0.07); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, null, i * 0.13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.1, null, i * 0.16)),
  splash: () => noiseBurst(0.35, 0.06),
};
