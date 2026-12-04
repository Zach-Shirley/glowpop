// Glowpop rules: fireflies peek out of night flowers for a moment. Tap them before they fade.
// Golden moths are worth extra. Sleepy bees must be left alone.

export const HOLES = 9;
export type Kind = 'fly' | 'gold' | 'bee';
export type ModeId = 'night' | 'keeper';
export interface Peek { hole: number; kind: Kind; age: number; life: number }
export type Event =
  | { type: 'catch'; hole: number; kind: Kind; points: number }
  | { type: 'sting'; hole: number }
  | { type: 'escape'; hole: number }
  | { type: 'whiff'; hole: number }
  | { type: 'lantern'; left: number }
  | { type: 'over' };

export const NIGHT_TIME = 60;
export const LANTERNS = 3;

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

export class Garden {
  peeks: Peek[] = [];
  score = 0;
  combo = 0;
  bestCombo = 0;
  caught = 0;
  elapsed = 0;
  time: number;          // seconds left (night mode)
  lanterns = LANTERNS;   // keeper mode
  over = false;
  events: Event[] = [];
  private r: () => number;
  private nextSpawn = 0.6;

  constructor(public mode: ModeId, seed = Date.now()) {
    this.r = rng(seed);
    this.time = mode === 'night' ? NIGHT_TIME : Infinity;
  }

  /** 0 at the start, rising to 1 as the night goes on. */
  get heat() {
    return this.mode === 'night' ? Math.min(1, this.elapsed / NIGHT_TIME) : Math.min(1, this.caught / 90);
  }
  get multiplier() { return 1 + Math.min(4, Math.floor(this.combo / 5)); }
  /** How long a peek stays out. */
  lifeFor(kind: Kind) {
    const base = 1.6 - 0.75 * this.heat;
    return kind === 'gold' ? base * 0.7 : kind === 'bee' ? base * 1.3 : base;
  }
  private interval() { return 0.85 - 0.5 * this.heat; }

  step(dt: number) {
    if (this.over) return;
    this.elapsed += dt;
    if (this.mode === 'night') {
      this.time = Math.max(0, this.time - dt);
      if (this.time === 0) { this.end(); return; }
    }
    for (const p of this.peeks) p.age += dt;
    for (const p of this.peeks.filter(p => p.age >= p.life)) {
      this.peeks.splice(this.peeks.indexOf(p), 1);
      if (p.kind !== 'bee') {
        this.combo = 0;
        this.events.push({ type: 'escape', hole: p.hole });
        if (this.mode === 'keeper' && p.kind === 'fly') this.loseLantern();
        if (this.over) return;
      }
    }
    this.nextSpawn -= dt;
    if (this.nextSpawn <= 0) {
      this.spawn();
      // sometimes two at once later in the night
      if (this.r() < 0.35 * this.heat) this.spawn();
      this.nextSpawn = this.interval() * (0.75 + this.r() * 0.5);
    }
  }

  spawn() {
    const free = Array.from({ length: HOLES }, (_, i) => i).filter(i => !this.peeks.some(p => p.hole === i));
    if (!free.length) return;
    const hole = free[Math.floor(this.r() * free.length)];
    const bees = this.peeks.filter(p => p.kind === 'bee').length;
    const roll = this.r();
    let kind: Kind = 'fly';
    if (this.elapsed > 4 && roll < 0.12 + 0.12 * this.heat && bees < 2) kind = 'bee';
    else if (roll > 0.94) kind = 'gold';
    this.peeks.push({ hole, kind, age: 0, life: this.lifeFor(kind) });
  }

  tap(hole: number) {
    if (this.over) return;
    const p = this.peeks.find(q => q.hole === hole);
    if (!p) { this.combo = 0; this.events.push({ type: 'whiff', hole }); return; }
    this.peeks.splice(this.peeks.indexOf(p), 1);
    if (p.kind === 'bee') {
      this.combo = 0;
      this.events.push({ type: 'sting', hole });
      if (this.mode === 'night') this.time = Math.max(0, this.time - 3);
      else this.loseLantern();
      return;
    }
    this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.caught++;
    const points = (p.kind === 'gold' ? 50 : 10) * this.multiplier;
    this.score += points;
    this.events.push({ type: 'catch', hole, kind: p.kind, points });
  }

  private loseLantern() {
    this.lanterns--;
    this.events.push({ type: 'lantern', left: this.lanterns });
    if (this.lanterns <= 0) this.end();
  }
  private end() { this.over = true; this.peeks = []; this.events.push({ type: 'over' }); }
  drain() { const e = this.events; this.events = []; return e; }
}
