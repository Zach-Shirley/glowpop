import { describe, expect, it } from 'vitest';
import { Garden, HOLES, LANTERNS, NIGHT_TIME } from '../src/engine';

const DT = 1 / 60;
/** A player who reacts after `delay` seconds and never taps bees. */
function play(g: Garden, delay: number, secs: number, tapBees = false) {
  for (let t = 0; t < secs && !g.over; t += DT) {
    g.step(DT);
    for (const p of [...g.peeks]) if (p.age >= delay && (p.kind !== 'bee' || tapBees)) g.tap(p.hole);
  }
}

describe('peeks', () => {
  it('spawns into free flowers only, never two in one flower', () => {
    const g = new Garden('night', 1);
    for (let t = 0; t < 30; t += DT) {
      g.step(DT);
      const holes = g.peeks.map(p => p.hole);
      expect(new Set(holes).size).toBe(holes.length);
      expect(holes.every(h => h >= 0 && h < HOLES)).toBe(true);
    }
  });
  it('catching scores, builds a combo and the multiplier', () => {
    const g = new Garden('night', 2);
    g.peeks = [{ hole: 0, kind: 'fly', age: 0, life: 9 }];
    g.tap(0);
    expect(g.score).toBe(10);
    g.combo = 5;
    g.peeks = [{ hole: 1, kind: 'gold', age: 0, life: 9 }];
    g.tap(1);
    expect(g.score).toBe(10 + 50 * 2);
  });
  it('tapping an empty flower breaks the combo but costs nothing else', () => {
    const g = new Garden('night', 3);
    g.combo = 7; g.tap(4);
    expect(g.combo).toBe(0);
    expect(g.drain()[0].type).toBe('whiff');
  });
  it('a bee costs 3 seconds at night and a lantern for the keeper', () => {
    const n = new Garden('night', 4);
    n.peeks = [{ hole: 2, kind: 'bee', age: 0, life: 9 }];
    n.tap(2);
    expect(n.time).toBe(NIGHT_TIME - 3);
    const k = new Garden('keeper', 4);
    k.peeks = [{ hole: 2, kind: 'bee', age: 0, life: 9 }];
    k.tap(2);
    expect(k.lanterns).toBe(LANTERNS - 1);
  });
  it('escaping fireflies cost the keeper a lantern; bees leaving are fine', () => {
    const k = new Garden('keeper', 5);
    k.peeks = [{ hole: 0, kind: 'bee', age: 0, life: 0.1 }, { hole: 1, kind: 'fly', age: 0, life: 0.1 }];
    k.step(0.2);
    expect(k.lanterns).toBe(LANTERNS - 1);
  });
});

describe('a whole night', () => {
  it('night mode ends at 60 seconds', () => {
    const g = new Garden('night', 6);
    play(g, 99, 61);
    expect(g.over).toBe(true);
    expect(g.drain().some(e => e.type === 'over')).toBe(true);
  });
  it('a quick player (0.35 s reactions) scores well and never runs out of fireflies to catch', () => {
    const g = new Garden('night', 7);
    play(g, 0.35, 61);
    expect(g.caught).toBeGreaterThan(60);
    expect(g.score).toBeGreaterThan(1000);
  });
  it('fireflies stay out long enough for a 0.5 s reaction even late at night', () => {
    const g = new Garden('night', 8);
    g.elapsed = NIGHT_TIME;  // full heat
    expect(g.lifeFor('fly')).toBeGreaterThan(0.8);
    expect(g.lifeFor('gold')).toBeGreaterThan(0.55);
  });
  it('the keeper lasts a long time with good reactions and ends when lanterns run out', () => {
    const good = new Garden('keeper', 9);
    play(good, 0.3, 120);
    expect(good.caught).toBeGreaterThan(100);
    const slow = new Garden('keeper', 9);
    play(slow, 5, 120);
    expect(slow.over).toBe(true);
    expect(slow.lanterns).toBe(0);
  });
  it('bees never crowd the garden', () => {
    const g = new Garden('night', 10);
    for (let t = 0; t < 60; t += DT) { g.step(DT); expect(g.peeks.filter(p => p.kind === 'bee').length).toBeLessThanOrEqual(2); }
  });
});
