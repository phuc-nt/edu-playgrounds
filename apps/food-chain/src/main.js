import { mountLangSwitch } from '@edu-playgrounds/shared';
import { SPECIES, createWorld, step, spawnRabbit, spawnFox } from './sim.js';
import { i18n } from './i18n.js';

const { t } = i18n;

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const chart = document.getElementById('chart');
const chartCtx = chart.getContext('2d');

let W = 0;
let H = 0;
let world;
let playing = true;
let speed = 1;
let banner = null; // 'extinctFoxes' | 'extinctRabbits'

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);

function reset() {
  world = createWorld(W, H, Math.random, { grass: 90, rabbits: 20, foxes: 4 });
  banner = null;
  document.getElementById('event-banner').hidden = true;
}

// ---------- drawing ----------
function draw() {
  // meadow background
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2e4a1e');
  g.addColorStop(1, '#1c2e14');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (const gr of world.grass) {
    if (gr.alive) {
      ctx.font = '16px system-ui';
      ctx.fillText('🌿', gr.x, gr.y);
    } else {
      ctx.fillStyle = 'rgba(120, 100, 60, 0.5)';
      ctx.beginPath();
      ctx.arc(gr.x, gr.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.font = '20px system-ui';
  for (const r of world.rabbits) ctx.fillText('🐰', r.x, r.y);
  ctx.font = '22px system-ui';
  for (const f of world.foxes) ctx.fillText('🦊', f.x, f.y);
}

function drawChart() {
  const cw = chart.width;
  const ch = chart.height;
  chartCtx.clearRect(0, 0, cw, ch);
  const hist = world.history;
  if (hist.length < 2) return;
  const maxVal = Math.max(
    10,
    ...hist.map((h) => Math.max(h.grass, h.rabbits, h.foxes)),
  );
  const keys = { grass: '#46c46a', rabbits: '#e8d3b5', foxes: '#ff8c42' };
  for (const [key, color] of Object.entries(keys)) {
    chartCtx.strokeStyle = color;
    chartCtx.lineWidth = 1.8;
    chartCtx.beginPath();
    hist.forEach((h, i) => {
      const x = (i / (hist.length - 1)) * cw;
      const y = ch - (h[key] / maxVal) * (ch - 6) - 3;
      i === 0 ? chartCtx.moveTo(x, y) : chartCtx.lineTo(x, y);
    });
    chartCtx.stroke();
  }
}

function updateLegend() {
  const counts = {
    grass: world.grass.filter((g) => g.alive).length,
    rabbit: world.rabbits.length,
    fox: world.foxes.length,
  };
  document.getElementById('legend').innerHTML = SPECIES.map(
    (s) => `<span><span class="dot" style="background:${s.color}"></span>${t(s.id)}: <strong>${counts[s.id]}</strong></span>`,
  ).join('');
}

function checkEvents() {
  const bannerEl = document.getElementById('event-banner');
  if (!banner && world.foxes.length === 0 && world.time > 3) {
    banner = 'extinctFoxes';
  } else if (banner !== 'extinctRabbits' && world.rabbits.length === 0 && world.time > 3) {
    banner = 'extinctRabbits';
  }
  if (banner) {
    bannerEl.textContent = t(banner);
    bannerEl.hidden = false;
  }
}

// ---------- controls ----------
const playBtn = document.getElementById('play-btn');
document.getElementById('add-grass').addEventListener('click', () => {
  for (let i = 0; i < 10; i++) {
    world.grass.push({ x: Math.random() * W, y: Math.random() * H, alive: true, regrow: 0 });
  }
});
document.getElementById('add-rabbit').addEventListener('click', () => {
  for (let i = 0; i < 5; i++) world.rabbits.push(spawnRabbit(W, H, Math.random));
  if (banner === 'extinctRabbits') { banner = null; document.getElementById('event-banner').hidden = true; }
});
document.getElementById('add-fox').addEventListener('click', () => {
  for (let i = 0; i < 2; i++) world.foxes.push(spawnFox(W, H, Math.random));
  if (banner === 'extinctFoxes') { banner = null; document.getElementById('event-banner').hidden = true; }
});
document.getElementById('remove-foxes').addEventListener('click', () => {
  world.foxes.length = 0;
});
document.getElementById('speed').addEventListener('input', (e) => (speed = +e.target.value));
playBtn.addEventListener('click', () => {
  playing = !playing;
  playBtn.textContent = playing ? t('pause') : t('play');
});
document.getElementById('reset-btn').addEventListener('click', reset);

function refreshTexts() {
  i18n.apply();
  document.getElementById('hint').textContent = t('hint');
  document.getElementById('chart-title').textContent = t('chartTitle');
  document.getElementById('why-text').textContent = t('whyText');
  document.getElementById('add-grass').textContent = t('addGrass');
  document.getElementById('add-rabbit').textContent = t('addRabbit');
  document.getElementById('add-fox').textContent = t('addFox');
  document.getElementById('remove-foxes').textContent = t('removeFoxes');
  document.getElementById('reset-btn').textContent = t('reset');
  playBtn.textContent = playing ? t('pause') : t('play');
  updateLegend();
  if (banner) document.getElementById('event-banner').textContent = t(banner);
}

mountLangSwitch(i18n);
i18n.onChange(refreshTexts);

// ---------- loop ----------
let last = performance.now();
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min((ts - last) / 1000, 0.05);
  last = ts;
  if (playing) {
    step(world, dt * speed, Math.random);
    checkEvents();
  }
  draw();
  drawChart();
  updateLegend();
}

resize();
reset();
refreshTexts();
requestAnimationFrame(frame);
