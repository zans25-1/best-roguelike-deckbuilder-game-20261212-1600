// Tiny WebAudio synth: no audio files, every sound is an oscillator envelope.
let ctx = null;
let muted = false;
export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
export const sfx = {
  draw: () => tone(520, 0.08, 'triangle', 0.05, 760),
  play: () => { tone(392, 0.1, 'triangle', 0.09); tone(587, 0.14, 'sine', 0.08, null, 0.05); },
  hit: () => tone(180, 0.16, 'sawtooth', 0.1, 60),
  block: () => tone(240, 0.12, 'square', 0.05, 180),
  hurt: () => tone(140, 0.22, 'sawtooth', 0.11, 70),
  heal: () => { tone(523, 0.18, 'sine', 0.08); tone(784, 0.24, 'sine', 0.08, null, 0.09); },
  coin: () => { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, null, 0.07); },
  reward: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, null, i * 0.09)),
  doom: () => tone(98, 0.7, 'sawtooth', 0.12, 49),
  click: () => tone(660, 0.05, 'triangle', 0.04),
};
