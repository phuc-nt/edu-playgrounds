// Agent-based grass–rabbit–fox ecosystem. Pure logic, injectable RNG — unit-testable.

export const PARAMS = {
  grassRegrowSec: 9,
  grassEnergy: 26,
  rabbitSpeed: 46,
  rabbitVision: 110,
  rabbitDrain: 7,
  rabbitStartEnergy: 55,
  rabbitReproduceAt: 95,
  rabbitEatRadius: 10,
  rabbitCap: 140,
  foxSpeed: 60,
  foxVision: 150,
  foxDrain: 6,
  foxStartEnergy: 70,
  foxEnergyPerRabbit: 45,
  foxReproduceAt: 130,
  foxEatRadius: 12,
  foxCap: 45,
};

// Deterministic RNG for tests; UI passes Math.random.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(W, H, rand, { grass = 80, rabbits = 18, foxes = 4 } = {}) {
  const world = { W, H, time: 0, grass: [], rabbits: [], foxes: [], history: [], histTimer: 0 };
  // grass on a jittered grid so the meadow looks natural but stays spread out
  const cols = Math.ceil(Math.sqrt(grass * (W / H)));
  const rows = Math.ceil(grass / cols);
  let placed = 0;
  for (let r = 0; r < rows && placed < grass; r++) {
    for (let c = 0; c < cols && placed < grass; c++) {
      world.grass.push({
        x: ((c + 0.2 + rand() * 0.6) / cols) * W,
        y: ((r + 0.2 + rand() * 0.6) / rows) * H,
        alive: true,
        regrow: 0,
      });
      placed++;
    }
  }
  for (let i = 0; i < rabbits; i++) world.rabbits.push(spawnRabbit(W, H, rand));
  for (let i = 0; i < foxes; i++) world.foxes.push(spawnFox(W, H, rand));
  return world;
}

export function spawnRabbit(W, H, rand, x, y) {
  return {
    x: x ?? rand() * W,
    y: y ?? rand() * H,
    dir: rand() * Math.PI * 2,
    energy: PARAMS.rabbitStartEnergy,
  };
}

export function spawnFox(W, H, rand, x, y) {
  return {
    x: x ?? rand() * W,
    y: y ?? rand() * H,
    dir: rand() * Math.PI * 2,
    energy: PARAMS.foxStartEnergy,
  };
}

function nearest(agent, items, vision, pred = () => true) {
  let best = null;
  let bestD = vision;
  for (const it of items) {
    if (!pred(it)) continue;
    const d = Math.hypot(it.x - agent.x, it.y - agent.y);
    if (d < bestD) {
      best = it;
      bestD = d;
    }
  }
  return { target: best, dist: bestD };
}

function moveToward(a, target, speed, dt, rand, W, H) {
  if (target) a.dir = Math.atan2(target.y - a.y, target.x - a.x);
  else a.dir += (rand() - 0.5) * 2.4 * dt * 3; // wander
  a.x += Math.cos(a.dir) * speed * dt;
  a.y += Math.sin(a.dir) * speed * dt;
  // soft walls: turn around at the edges
  if (a.x < 8) { a.x = 8; a.dir = 0; }
  if (a.x > W - 8) { a.x = W - 8; a.dir = Math.PI; }
  if (a.y < 8) { a.y = 8; a.dir = Math.PI / 2; }
  if (a.y > H - 8) { a.y = H - 8; a.dir = -Math.PI / 2; }
}

export function step(world, dt, rand) {
  const P = PARAMS;
  const { W, H } = world;
  world.time += dt;

  // grass regrows
  for (const g of world.grass) {
    if (!g.alive) {
      g.regrow -= dt;
      if (g.regrow <= 0) g.alive = true;
    }
  }

  // rabbits: seek grass, eat, reproduce, starve
  const newRabbits = [];
  for (const r of world.rabbits) {
    const { target, dist } = nearest(r, world.grass, P.rabbitVision, (g) => g.alive);
    moveToward(r, target, P.rabbitSpeed, dt, rand, W, H);
    if (target && dist < P.rabbitEatRadius) {
      target.alive = false;
      target.regrow = P.grassRegrowSec;
      r.energy += P.grassEnergy;
    }
    r.energy -= P.rabbitDrain * dt;
    if (r.energy >= P.rabbitReproduceAt && world.rabbits.length + newRabbits.length < P.rabbitCap) {
      r.energy /= 2;
      const baby = spawnRabbit(W, H, rand, r.x + (rand() - 0.5) * 20, r.y + (rand() - 0.5) * 20);
      baby.energy = r.energy;
      newRabbits.push(baby);
    }
  }
  world.rabbits = world.rabbits.concat(newRabbits).filter((r) => r.energy > 0);

  // foxes: hunt rabbits
  const newFoxes = [];
  for (const f of world.foxes) {
    const { target, dist } = nearest(f, world.rabbits, P.foxVision);
    moveToward(f, target, P.foxSpeed, dt, rand, W, H);
    if (target && dist < P.foxEatRadius) {
      target.energy = 0; // eaten
      f.energy += P.foxEnergyPerRabbit;
    }
    f.energy -= P.foxDrain * dt;
    if (f.energy >= P.foxReproduceAt && world.foxes.length + newFoxes.length < P.foxCap) {
      f.energy /= 2;
      const cub = spawnFox(W, H, rand, f.x + (rand() - 0.5) * 24, f.y + (rand() - 0.5) * 24);
      cub.energy = f.energy;
      newFoxes.push(cub);
    }
  }
  world.rabbits = world.rabbits.filter((r) => r.energy > 0);
  world.foxes = world.foxes.concat(newFoxes).filter((f) => f.energy > 0);

  // population history every half second of sim time
  world.histTimer += dt;
  if (world.histTimer >= 0.5) {
    world.histTimer = 0;
    world.history.push({
      t: world.time,
      grass: world.grass.filter((g) => g.alive).length,
      rabbits: world.rabbits.length,
      foxes: world.foxes.length,
    });
    if (world.history.length > 480) world.history.shift();
  }
  return world;
}

export const SPECIES = [
  { id: 'grass', emoji: '🌿', color: '#46c46a' },
  { id: 'rabbit', emoji: '🐰', color: '#e8d3b5' },
  { id: 'fox', emoji: '🦊', color: '#ff8c42' },
];
