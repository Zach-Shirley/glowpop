// All sound is synthesised with Web Audio: no audio files.
// Music: an original, gently bouncing kalimba tune in A minor pentatonic with soft crickets.

let ctx: AudioContext | null = null;
let master: GainNode, sfxBus: GainNode, musicBus: GainNode, verb: ConvolverNode;
const KEY = 'glowpop';
const prefs = { music: localStorage.getItem(`${KEY}.music`) !== '0', sfx: localStorage.getItem(`${KEY}.sfx`) !== '0' };
const MUSIC_VOL = 0.32;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);
  verb = ctx.createConvolver();
  const len = ctx.sampleRate * 2.5, buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5); }
  verb.buffer = buf;
  const wet = ctx.createGain(); wet.gain.value = 0.4; verb.connect(wet).connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = prefs.sfx ? 0.8 : 0; sfxBus.connect(master);
  musicBus = ctx.createGain(); musicBus.gain.value = prefs.music ? MUSIC_VOL : 0; musicBus.connect(master); musicBus.connect(verb);
  return ctx;
}
export function unlock() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
  if (c && !timer) startMusic();
}
export const getPrefs = () => ({ ...prefs });
export function setMusic(on: boolean) {
  prefs.music = on; localStorage.setItem(`${KEY}.music`, on ? '1' : '0');
  if (ctx) musicBus.gain.setTargetAtTime(on ? MUSIC_VOL : 0, ctx.currentTime, 0.1);
}
export function setSfx(on: boolean) {
  prefs.sfx = on; localStorage.setItem(`${KEY}.sfx`, on ? '1' : '0');
  if (ctx) sfxBus.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
}

const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);
function tone(bus: AudioNode, t: number, f: number, vol: number, dur: number, type: OscillatorType = 'sine', f2?: number) {
  const c = ctx!;
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus); o.start(t); o.stop(t + dur + 0.05);
}
// music-box tine: sine plus a bright, fast-decaying overtone
function tine(bus: AudioNode, t: number, f: number, vol: number) {
  tone(bus, t, f, vol, 1.4, 'sine');
  tone(bus, t, f * 4.02, vol * 0.25, 0.25, 'sine');
}
function noiseHit(t: number, vol: number, dur: number, freq: number) {
  const c = ctx!;
  const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = c.createBufferSource(); n.buffer = b;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f).connect(g).connect(sfxBus); n.start(t);
}

export type Sfx = 'catch' | 'gold' | 'sting' | 'escape' | 'whiff' | 'lantern' | 'over' | 'click' | 'best' | 'tick';
function kalimba(bus: AudioNode, t: number, f: number, vol: number) {
  tone(bus, t, f, vol, 0.9, 'sine');
  tone(bus, t, f * 5.4, vol * 0.12, 0.08, 'sine');
}
const PENTA = [69, 72, 74, 76, 79, 81, 84, 86, 88, 91];
export function sfx(kind: Sfx, combo = 0) {
  const c = ensure(); if (!c || !prefs.sfx) return;
  const t = c.currentTime + 0.005;
  switch (kind) {
    case 'catch': { const m = PENTA[Math.min(PENTA.length - 1, combo % 12)]; kalimba(sfxBus, t, mtof(m), 0.1); tone(sfxBus, t, mtof(m + 12), 0.03, 0.12, 'sine'); break; }
    case 'gold': [81, 86, 88, 93].forEach((m, i) => tine(sfxBus, t + i * 0.05, mtof(m), 0.07)); break;
    case 'sting': { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(180, t); o.frequency.linearRampToValueAtTime(140, t + 0.3);
      const lfo = c.createOscillator(); lfo.frequency.value = 30; const lg = c.createGain(); lg.gain.value = 25; lfo.connect(lg).connect(o.frequency);
      const g = c.createGain(); g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g).connect(sfxBus); o.start(t); o.stop(t + 0.4); lfo.start(t); lfo.stop(t + 0.4); break; }
    case 'escape': tone(sfxBus, t, mtof(76), 0.035, 0.25, 'sine', mtof(69)); break;
    case 'whiff': noiseHit(t, 0.04, 0.05, 3000); break;
    case 'lantern': tone(sfxBus, t, 160, 0.12, 0.5, 'triangle', 70); noiseHit(t, 0.08, 0.3, 300); break;
    case 'over': [76, 72, 69, 64].forEach((m, i) => kalimba(sfxBus, t + i * 0.16, mtof(m), 0.09)); break;
    case 'best': [81, 84, 88, 93].forEach((m, i) => tine(sfxBus, t + i * 0.1, mtof(m), 0.08)); break;
    case 'tick': tone(sfxBus, t, 1200, 0.03, 0.05, 'square'); break;
    case 'click': kalimba(sfxBus, t, mtof(88), 0.05); break;
  }
}

// ---- music: 4/4 at 92 BPM, eighth notes, A minor pentatonic ----
let timer = 0, step = 0, next = 0;
const E8 = 60 / 92 / 2;
// Am – F – C – G
const ROOTS = [45, 41, 48, 43];
const ARP = [0, 7, 12, 16, 12, 7, 12, 19];
const MEL = [
  [81, -1, -1, 79, 76, -1, 74, -1], [72, -1, 74, -1, 76, -1, -1, -1],
  [79, -1, -1, 76, 74, -1, 72, -1], [74, -1, -1, -1, 71, -1, -1, -1],
];
function scheduleStep(t: number, s: number) {
  const bar = Math.floor(s / 8) % 4, pos = s % 8, cycle = Math.floor(s / 32);
  const r = ROOTS[bar];
  kalimba(musicBus, t, mtof(r + 12 + ARP[pos] - (bar === 0 && ARP[pos] === 16 ? 1 : 0)), pos === 0 ? 0.05 : 0.03);
  if (pos === 0) tone(musicBus, t, mtof(r - 12), 0.08, E8 * 6, 'sine');
  if (pos % 4 === 2) { noiseHit(t, 0.008, 0.04, 5200); noiseHit(t + 0.06, 0.006, 0.04, 5200); }   // crickets
  const n = MEL[bar][pos];
  if (cycle % 2 === 1 && n > 0) tine(musicBus, t, mtof(n), 0.035);
}
function startMusic() {
  const c = ctx!;
  next = c.currentTime + 0.1;
  timer = window.setInterval(() => {
    if (c.state !== 'running') return;
    while (next < c.currentTime + 0.25) { scheduleStep(next, step++); next += E8; }
  }, 40);
}
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else { ctx.resume(); next = ctx.currentTime + 0.1; }
});
