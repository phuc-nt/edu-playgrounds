import { describe, it, expect } from 'vitest';
import { langKeysMatch } from '@edu-playgrounds/shared';
import { PARAMS, SPECIES, mulberry32, createWorld, step, spawnRabbit, spawnFox } from '../src/sim.js';
import { STRINGS } from '../src/i18n.js';

const W = 800;
const H = 600;

function run(world, seconds, rand, dt = 0.1) {
  for (let t = 0; t < seconds; t += dt) step(world, dt, rand);
  return world;
}

describe('world creation', () => {
  it('creates the requested populations', () => {
    const w = createWorld(W, H, mulberry32(1), { grass: 50, rabbits: 10, foxes: 3 });
    expect(w.grass).toHaveLength(50);
    expect(w.rabbits).toHaveLength(10);
    expect(w.foxes).toHaveLength(3);
  });

  it('places everything inside the world bounds', () => {
    const w = createWorld(W, H, mulberry32(2), { grass: 40, rabbits: 10, foxes: 3 });
    for (const a of [...w.grass, ...w.rabbits, ...w.foxes]) {
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.x).toBeLessThanOrEqual(W);
      expect(a.y).toBeGreaterThanOrEqual(0);
      expect(a.y).toBeLessThanOrEqual(H);
    }
  });
});

describe('rabbits', () => {
  it('starve without grass', () => {
    const w = createWorld(W, H, mulberry32(3), { grass: 0, rabbits: 5, foxes: 0 });
    run(w, PARAMS.rabbitStartEnergy / PARAMS.rabbitDrain + 2, mulberry32(4));
    expect(w.rabbits).toHaveLength(0);
  });

  it('eat adjacent grass and gain energy', () => {
    const w = createWorld(W, H, mulberry32(5), { grass: 0, rabbits: 0, foxes: 0 });
    w.grass.push({ x: 100, y: 100, alive: true, regrow: 0 });
    const r = spawnRabbit(W, H, mulberry32(6), 100, 104);
    w.rabbits.push(r);
    step(w, 0.1, mulberry32(7));
    expect(w.grass[0].alive).toBe(false);
    expect(r.energy).toBeGreaterThan(PARAMS.rabbitStartEnergy);
  });

  it('reproduce when well fed', () => {
    const w = createWorld(W, H, mulberry32(8), { grass: 0, rabbits: 0, foxes: 0 });
    const r = spawnRabbit(W, H, mulberry32(9), 200, 200);
    r.energy = PARAMS.rabbitReproduceAt + 5;
    w.rabbits.push(r);
    step(w, 0.1, mulberry32(10));
    expect(w.rabbits.length).toBe(2);
  });

  it('population stays under the cap', () => {
    const w = createWorld(W, H, mulberry32(11), { grass: 300, rabbits: 60, foxes: 0 });
    run(w, 60, mulberry32(12));
    expect(w.rabbits.length).toBeLessThanOrEqual(PARAMS.rabbitCap);
  });
});

describe('foxes', () => {
  it('eat a rabbit within reach', () => {
    const w = createWorld(W, H, mulberry32(13), { grass: 0, rabbits: 0, foxes: 0 });
    w.rabbits.push(spawnRabbit(W, H, mulberry32(14), 300, 300));
    const f = spawnFox(W, H, mulberry32(15), 300, 306);
    w.foxes.push(f);
    step(w, 0.1, mulberry32(16));
    expect(w.rabbits).toHaveLength(0);
    expect(f.energy).toBeGreaterThan(PARAMS.foxStartEnergy);
  });

  it('starve without prey', () => {
    const w = createWorld(W, H, mulberry32(17), { grass: 0, rabbits: 0, foxes: 4 });
    run(w, PARAMS.foxStartEnergy / PARAMS.foxDrain + 2, mulberry32(18));
    expect(w.foxes).toHaveLength(0);
  });
});

describe('ecosystem dynamics', () => {
  it('grass regrows after being eaten', () => {
    const w = createWorld(W, H, mulberry32(19), { grass: 0, rabbits: 0, foxes: 0 });
    w.grass.push({ x: 50, y: 50, alive: false, regrow: 1 });
    run(w, 1.5, mulberry32(20));
    expect(w.grass[0].alive).toBe(true);
  });

  it('records population history over time', () => {
    const w = createWorld(W, H, mulberry32(21), { grass: 40, rabbits: 10, foxes: 2 });
    run(w, 5, mulberry32(22));
    expect(w.history.length).toBeGreaterThan(5);
    const point = w.history[0];
    expect(point).toHaveProperty('grass');
    expect(point).toHaveProperty('rabbits');
    expect(point).toHaveProperty('foxes');
  });

  it('a living ecosystem persists for a while', () => {
    const w = createWorld(W, H, mulberry32(23), { grass: 90, rabbits: 20, foxes: 4 });
    run(w, 20, mulberry32(24));
    expect(w.grass.length).toBeGreaterThan(0);
    expect(w.rabbits.length + w.foxes.length).toBeGreaterThan(0);
  });
});

describe('i18n', () => {
  it('en and vi dictionaries have identical keys', () => {
    expect(langKeysMatch(STRINGS)).toBe(true);
  });

  it('every species has a translation in both languages', () => {
    for (const s of SPECIES) {
      expect(STRINGS.en[s.id], s.id).toBeTruthy();
      expect(STRINGS.vi[s.id], s.id).toBeTruthy();
    }
  });
});
