// Tiny WebAudio beeps, created lazily on first user gesture. No audio files.
let ctx = null;
function ac() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } } return ctx; }
export function beep(freq, dur, type) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type || "sine"; o.frequency.value = freq;
  g.gain.setValueAtTime(0.08, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + (dur || 0.12));
  o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + (dur || 0.12));
}
export function sndPlant() { beep(520, 0.1, "triangle"); }
export function sndWater() { beep(300, 0.15, "sine"); setTimeout(() => beep(420, 0.12, "sine"), 60); }
export function sndHarvest() { beep(660, 0.1, "triangle"); setTimeout(() => beep(880, 0.14, "triangle"), 80); }
export function sndCoin() { beep(990, 0.08, "square"); setTimeout(() => beep(1320, 0.12, "square"), 70); }
export function sndDay() { beep(440, 0.15, "sine"); }
