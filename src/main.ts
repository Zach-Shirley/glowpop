import './style.css';
import { Garden, HOLES, LANTERNS, type ModeId } from './engine';
import { BEE, FLY, GOLD, bloom } from './art';
import { getPrefs, setMusic, setSfx, sfx, unlock } from './audio';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const KEYLABEL = ['Q', 'W', 'E', 'A', 'S', 'D', 'Z', 'X', 'C'];
const KEYS: Record<string, number> = { q: 0, w: 1, e: 2, a: 3, s: 4, d: 5, z: 6, x: 7, c: 8, '7': 0, '8': 1, '9': 2, '4': 3, '5': 4, '6': 5, '1': 6, '2': 7, '3': 8 };
const MODE_NAME: Record<ModeId, string> = { night: 'Firefly Night', keeper: 'Lantern Keeper' };

const best = {
  get: (m: ModeId) => Number(localStorage.getItem(`glowpop.best.${m}`) || 0),
  set: (m: ModeId, v: number) => localStorage.setItem(`glowpop.best.${m}`, String(v)),
};

let mode: ModeId = 'night';
let garden = new Garden('night');
let running = false, paused = false, last = 0, raf = 0, lastSec = -1;
const flowers: HTMLButtonElement[] = [];

// ---- sky fireflies (decoration) ----
for (let i = 0; i < 18; i++) {
  const s = document.createElement('i');
  s.style.left = `${Math.random() * 100}%`; s.style.top = `${Math.random() * 100}%`;
  s.style.animationDelay = `${-Math.random() * 9}s`; s.style.animationDuration = `${7 + Math.random() * 6}s`;
  $('sky').appendChild(s);
}

// ---- garden ----
for (let i = 0; i < HOLES; i++) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'flower';
  b.setAttribute('aria-label', `Flower ${i + 1}`);
  b.innerHTML = `${bloom(i)}<span class="ring"></span><span class="burst"></span><span class="peek"></span><span class="key">${KEYLABEL[i]}</span>`;
  b.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); tap(i); });
  b.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); });
  $('garden').appendChild(b);
  flowers.push(b);
}
function fit() {
  const avail = Math.min(innerWidth - 24, innerHeight - (innerHeight > 500 ? 130 : 90));
  const f = Math.max(70, Math.min(170, Math.floor(avail / 3.35)));
  $('garden').style.setProperty('--f', `${f}px`);
  $('garden').style.setProperty('--g', `${Math.round(f * 0.16)}px`);
}
addEventListener('resize', fit); fit();

function tap(i: number) {
  if (!running || paused) return;
  garden.tap(i);
  handle();
}
function pop(i: number, text: string, bad = false) {
  const p = document.createElement('span');
  p.className = 'pts' + (bad ? ' bad' : ''); p.textContent = text;
  flowers[i].appendChild(p);
  setTimeout(() => p.remove(), 800);
}
function flash(el: HTMLElement, cls: string) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

function handle() {
  for (const e of garden.drain()) {
    switch (e.type) {
      case 'catch':
        sfx(e.kind === 'gold' ? 'gold' : 'catch', garden.combo);
        flash(flowers[e.hole], 'caught'); pop(e.hole, `+${e.points}`);
        if (garden.combo > 0 && garden.combo % 5 === 0 && garden.combo <= 20) banner(`×${garden.multiplier}!`);
        break;
      case 'sting': sfx('sting'); flash(flowers[e.hole], 'stung'); pop(e.hole, mode === 'night' ? '−3 s' : 'Bzz!', true); break;
      case 'escape': sfx('escape'); break;
      case 'whiff': sfx('whiff'); break;
      case 'lantern': sfx('lantern'); if (e.left > 0) banner(e.left === 1 ? 'Last lantern!' : `${e.left} lanterns left`); break;
      case 'over': finish(); break;
    }
  }
  paint();
}

function paint() {
  const byHole = new Map(garden.peeks.map(p => [p.hole, p]));
  flowers.forEach((el, i) => {
    const p = byHole.get(i);
    const kind = p?.kind ?? '';
    if (el.dataset.kind !== kind) {
      el.dataset.kind = kind;
      el.classList.remove('fly', 'gold', 'bee');
      if (p) { el.classList.add(p.kind); (el.querySelector('.peek') as HTMLElement).innerHTML = p.kind === 'fly' ? FLY : p.kind === 'gold' ? GOLD : BEE; }
      el.classList.toggle('has', !!p);
      el.setAttribute('aria-label', `Flower ${i + 1}${p ? (p.kind === 'bee' ? ', sleepy bee' : p.kind === 'gold' ? ', golden moth' : ', firefly') : ''}`);
    }
    if (p) el.style.setProperty('--left', String(Math.max(0, 1 - p.age / p.life)));
  });
  $('score').textContent = String(garden.score);
  $('mult').textContent = String(garden.multiplier);
  $('combo').textContent = `${garden.combo} in a row`;
  $('combo-pill').classList.toggle('hot', garden.multiplier > 1);
  if (mode === 'night') {
    const s = Math.ceil(garden.time);
    $('status').textContent = `⏱ ${s}s`;
    if (s !== lastSec && s <= 5 && s > 0 && running) sfx('tick');
    lastSec = s;
  } else {
    $('status').innerHTML = Array.from({ length: LANTERNS }, (_, k) => `<span class="lantern-i${k < garden.lanterns ? ' on' : ''}">🏮</span>`).join('');
  }
}

function loop(t: number) {
  raf = requestAnimationFrame(loop);
  const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)); last = t;
  if (!running || paused) return;
  garden.step(dt);
  handle();
}

function start(m: ModeId) {
  mode = m;
  garden = new Garden(m);
  running = true; paused = false; lastSec = -1;
  hideAll();
  $('game').hidden = false;
  flowers.forEach(f => { f.dataset.kind = 'x'; });
  $('tip').textContent = m === 'night' ? 'Catch as many fireflies as you can in 60 seconds. Leave the bees alone!' : 'Every firefly that gets away costs a lantern. Leave the bees alone!';
  banner(MODE_NAME[m]);
  fit(); paint();
  last = performance.now();
  cancelAnimationFrame(raf); raf = requestAnimationFrame(loop);
}
function banner(text: string) { const b = $('banner'); b.textContent = text; flash(b, 'show'); }

function pause() {
  if (!running || paused) return;
  paused = true; show('paused');
}
function resume() { paused = false; hideAll(); last = performance.now(); }

function finish() {
  running = false;
  const prev = best.get(mode);
  const isBest = garden.score > prev;
  if (isBest) best.set(mode, garden.score);
  sfx('over');
  setTimeout(() => {
    $('end-title').textContent = mode === 'night' ? "Night's over!" : 'The lanterns are out!';
    $('end-score').textContent = String(garden.score);
    $('end-text').innerHTML = `${garden.caught} caught · best streak ${garden.bestCombo}<br>` +
      (isBest ? (prev ? `New best! (was ${prev})` : 'First score!') : `Your best is ${prev}.`);
    if (isBest && prev) setTimeout(() => sfx('best'), 300);
    show('end');
  }, 700);
}

// ---- overlays ----
const OVERLAYS = ['menu', 'how', 'paused', 'end'];
const anyOpen = () => OVERLAYS.some(o => !$(o).hidden);
function show(id: string) {
  for (const o of OVERLAYS) $(o).hidden = o !== id;
  if (id === 'end') (document.activeElement as HTMLElement | null)?.blur();
  else ($(id).querySelector('button') as HTMLElement | null)?.focus({ preventScroll: true });
}
function hideAll() { for (const o of OVERLAYS) $(o).hidden = true; }
function syncToggles() {
  const p = getPrefs();
  $('music-btn').setAttribute('aria-pressed', String(p.music)); $('music-btn').textContent = `♪ Music: ${p.music ? 'On' : 'Off'}`;
  $('sfx-btn').setAttribute('aria-pressed', String(p.sfx)); $('sfx-btn').textContent = `🔊 Sound: ${p.sfx ? 'On' : 'Off'}`;
}
function openMenu() {
  running = false; paused = false;
  $('game').hidden = true;
  const n = best.get('night'), k = best.get('keeper');
  $('records').textContent = n || k ? `Best: Firefly Night ${n} · Lantern Keeper ${k}` : '';
  syncToggles();
  show('menu');
}

const click = (id: string, fn: () => void) => $(id).addEventListener('click', () => { unlock(); sfx('click'); fn(); });
click('play-night', () => start('night'));
click('play-keeper', () => start('keeper'));
click('how-btn', () => show('how'));
click('how-close', () => { localStorage.setItem('glowpop.seenHow', '1'); openMenu(); });
click('pause', pause);
click('resume', resume);
click('restart', () => start(mode));
click('quit', openMenu);
click('end-primary', () => start(mode));
click('end-secondary', openMenu);
$('music-btn').addEventListener('click', () => { unlock(); setMusic(!getPrefs().music); syncToggles(); });
$('sfx-btn').addEventListener('click', () => { unlock(); setSfx(!getPrefs().sfx); syncToggles(); sfx('click'); });

addEventListener('keydown', e => {
  unlock();
  const k = e.key.toLowerCase();
  if (k === 'escape' || k === 'p') {
    if (running && !paused) return pause();
    if (paused) return resume();
    if (k === 'escape' && !$('how').hidden) { localStorage.setItem('glowpop.seenHow', '1'); return openMenu(); }
    if (k === 'escape' && !$('end').hidden) return openMenu();
    return;
  }
  if (!$('end').hidden) {
    if (k === 'enter' && document.activeElement === document.body) { e.preventDefault(); $('end-primary').click(); }
    return;
  }
  if (anyOpen() || !running || paused || e.repeat) return;
  const code = e.code.startsWith('Numpad') ? e.code.slice(6) : null;
  const key = code && code.length === 1 ? code : k;
  if (key in KEYS) { e.preventDefault(); tap(KEYS[key]); }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('blur', () => pause());

if (!localStorage.getItem('glowpop.seenHow')) show('how'); else openMenu();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  addEventListener('load', () => navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}));
}

(window as unknown as Record<string, unknown>).__glow = {
  get garden() { return garden; },
  start, tap,
};
