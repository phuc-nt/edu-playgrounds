import { mountLangSwitch } from '@edu-playgrounds/shared';
import {
  SHORE_X, PEAK_X, SEA_Y, CONDENSE_Y, CLOUD_RAIN_AMOUNT, STAGES,
  surfaceY, isOverOcean, evapRatePerSec, driftSpeed, canRainAt,
} from './sim.js';
import { i18n } from './i18n.js';

const { t } = i18n;

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
let W = 0;
let H = 0;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  positionLabels();
}
window.addEventListener('resize', resize);

// ---------- world state ----------
const N_DROPS = 150;
const drops = [];
const clouds = [];
let heat = 55;
let wind = 45;
let playing = true;

function spawnOceanDrop(d = {}) {
  d.state = 'ocean';
  d.x = Math.random() * SHORE_X * 0.96 * W;
  d.y = SEA_Y * H + Math.random() * (H * 0.96 - SEA_Y * H);
  d.phase = Math.random() * Math.PI * 2;
  return d;
}

function init() {
  resize();
  drops.length = 0;
  clouds.length = 0;
  for (let i = 0; i < N_DROPS; i++) drops.push(spawnOceanDrop({}));
}

function nearestCloud(x, y) {
  let best = null;
  let bestD = 90;
  for (const c of clouds) {
    const d = Math.hypot(c.x - x, c.y - y);
    if (d < bestD) {
      best = c;
      bestD = d;
    }
  }
  return best;
}

// ---------- simulation step ----------
function step(dt) {
  const evapP = evapRatePerSec(heat) * dt;
  const drift = driftSpeed(wind, W) * dt;

  for (const d of drops) {
    d.phase += dt * 2;
    if (d.state === 'ocean') {
      d.x += Math.sin(d.phase) * 6 * dt;
      if (Math.random() < evapP && d.y < SEA_Y * H + 30) {
        d.state = 'vapor';
        d.vy = -(14 + Math.random() * 12);
      }
    } else if (d.state === 'vapor') {
      d.y += d.vy * dt;
      d.x += (Math.sin(d.phase * 1.7) * 10 + wind * 0.12) * dt;
      const targetY = CONDENSE_Y * H * (0.8 + 0.4 * Math.abs(Math.sin(d.phase)));
      if (d.y <= targetY) {
        const c = nearestCloud(d.x, d.y);
        if (c) c.amount += 1;
        else clouds.push({ x: d.x, y: d.y, amount: 1, seed: Math.random() * 9 });
        d.state = 'held'; // stored inside a cloud, redrawn when it rains
      }
    } else if (d.state === 'rain') {
      d.y += (120 + heat * 0.3) * dt;
      d.x += wind * 0.06 * dt;
      const ground = surfaceY(d.x, W, H);
      if (d.y >= ground) {
        if (isOverOcean(d.x, W)) spawnOceanDrop(d);
        else {
          d.state = 'river';
          d.y = ground;
        }
      }
    } else if (d.state === 'river') {
      d.x -= (30 + 50 * ((surfaceY(d.x - 4, W, H) - surfaceY(d.x, W, H)) / 10 + 0.4)) * dt;
      d.y = surfaceY(d.x, W, H) + 2;
      if (isOverOcean(d.x, W)) spawnOceanDrop(d);
    }
  }

  for (let i = clouds.length - 1; i >= 0; i--) {
    const c = clouds[i];
    c.x += drift;
    if (c.x > W + 80) c.x = -80; // recycle around, keeps the sky alive
    if (c.amount >= CLOUD_RAIN_AMOUNT && canRainAt(c.x, W) && Math.random() < 2.2 * dt * c.amount) {
      const held = drops.find((d) => d.state === 'held');
      if (held) {
        held.state = 'rain';
        held.x = c.x + (Math.random() - 0.5) * 70;
        held.y = c.y + 24;
        c.amount -= 1;
      }
    }
    if (c.amount <= 0) clouds.splice(i, 1);
  }
}

// ---------- drawing ----------
function draw() {
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#27537f');
  sky.addColorStop(0.55, '#5d92c2');
  sky.addColorStop(1, '#a8cbe0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // sun (size & glow scale with heat)
  const sunR = 26 + heat * 0.3;
  const glow = ctx.createRadialGradient(W * 0.1, H * 0.13, 6, W * 0.1, H * 0.13, sunR * 2.4);
  glow.addColorStop(0, 'rgba(255, 214, 90, 1)');
  glow.addColorStop(0.4, 'rgba(255, 190, 60, 0.55)');
  glow.addColorStop(1, 'rgba(255, 190, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(W * 0.1, H * 0.13, sunR * 2.4, 0, Math.PI * 2);
  ctx.fill();

  // mountain
  ctx.beginPath();
  ctx.moveTo(SHORE_X * W, SEA_Y * H);
  for (let x = SHORE_X * W; x <= W; x += 8) ctx.lineTo(x, surfaceY(x, W, H));
  ctx.lineTo(W, H);
  ctx.lineTo(SHORE_X * W, H);
  ctx.closePath();
  const rock = ctx.createLinearGradient(0, PEAK_X * H * 0.3, 0, H);
  rock.addColorStop(0, '#6c7c5d');
  rock.addColorStop(0.5, '#4e6448');
  rock.addColorStop(1, '#37503c');
  ctx.fillStyle = rock;
  ctx.fill();

  // snow cap
  ctx.beginPath();
  const capW = 0.045 * W;
  ctx.moveTo(PEAK_X * W - capW, surfaceY(PEAK_X * W - capW, W, H));
  for (let x = PEAK_X * W - capW; x <= PEAK_X * W + capW; x += 4) ctx.lineTo(x, surfaceY(x, W, H));
  ctx.closePath();
  ctx.fillStyle = '#eef5fb';
  ctx.fill();

  // ocean
  const sea = ctx.createLinearGradient(0, SEA_Y * H, 0, H);
  sea.addColorStop(0, '#2a7fc2');
  sea.addColorStop(1, '#0c3d6e');
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(0, SEA_Y * H);
  const now = performance.now() / 600;
  for (let x = 0; x <= SHORE_X * W + 4; x += 10) {
    ctx.lineTo(x, SEA_Y * H + Math.sin(x / 36 + now) * 3);
  }
  ctx.lineTo(SHORE_X * W + 4, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // river sheen on the seaward slope
  ctx.strokeStyle = 'rgba(120, 200, 255, 0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(SHORE_X * W + 6, surfaceY(SHORE_X * W + 6, W, H) + 2);
  for (let x = SHORE_X * W + 6; x < PEAK_X * W * 0.97; x += 10) {
    ctx.lineTo(x, surfaceY(x, W, H) + 2);
  }
  ctx.stroke();

  // clouds
  for (const c of clouds) {
    const s = 14 + Math.min(c.amount, 26) * 2.2;
    const dark = Math.min(c.amount / CLOUD_RAIN_AMOUNT, 1);
    ctx.fillStyle = `rgba(${250 - dark * 95}, ${250 - dark * 85}, ${252 - dark * 65}, 0.92)`;
    for (let i = 0; i < 5; i++) {
      const a = c.seed + i * 1.7;
      ctx.beginPath();
      ctx.arc(c.x + Math.cos(a) * s * 0.62, c.y + Math.sin(a) * s * 0.22, s * (0.55 + (i % 3) * 0.16), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // drops
  for (const d of drops) {
    if (d.state === 'held') continue;
    if (d.state === 'ocean') {
      ctx.fillStyle = 'rgba(170, 220, 255, 0.5)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.state === 'vapor') {
      ctx.fillStyle = 'rgba(235, 245, 255, 0.65)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.state === 'rain') {
      ctx.strokeStyle = 'rgba(150, 205, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 1.5, d.y - 9);
      ctx.stroke();
    } else if (d.state === 'river') {
      ctx.fillStyle = 'rgba(140, 215, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------- stage labels + info panel ----------
const labelsBox = document.getElementById('stage-labels');
const infoPanel = document.getElementById('info-panel');
const infoTitle = document.getElementById('info-title');
const infoText = document.getElementById('info-text');

const labelButtons = STAGES.map((s) => {
  const b = document.createElement('button');
  b.dataset.stage = s.id;
  b.addEventListener('click', () => {
    infoTitle.textContent = `${s.emoji} ${t(s.id)}`;
    infoText.textContent = t(`${s.id}Text`);
    infoPanel.hidden = false;
  });
  labelsBox.appendChild(b);
  return { ...s, el: b };
});

function positionLabels() {
  for (const l of labelButtons) {
    l.el.style.left = `${l.x * 100}%`;
    l.el.style.top = `${l.y * 100}%`;
  }
}

document.getElementById('info-close').addEventListener('click', () => (infoPanel.hidden = true));

// ---------- controls ----------
const playBtn = document.getElementById('play-btn');
document.getElementById('heat').addEventListener('input', (e) => (heat = +e.target.value));
document.getElementById('wind').addEventListener('input', (e) => (wind = +e.target.value));
playBtn.addEventListener('click', () => {
  playing = !playing;
  playBtn.textContent = playing ? t('pause') : t('play');
});

function refreshTexts() {
  i18n.apply();
  document.getElementById('hint').textContent = t('hint');
  document.getElementById('info-close').textContent = t('close');
  playBtn.textContent = playing ? t('pause') : t('play');
  for (const l of labelButtons) l.el.textContent = `${l.emoji} ${t(l.id)}`;
  // re-render open panel in the new language
  const openId = infoTitle.dataset.stage;
  if (!infoPanel.hidden && openId) {
    const s = STAGES.find((x) => x.id === openId);
    infoTitle.textContent = `${s.emoji} ${t(s.id)}`;
    infoText.textContent = t(`${s.id}Text`);
  }
}
// remember which stage the panel shows so language switches re-render it
labelButtons.forEach((l) => l.el.addEventListener('click', () => (infoTitle.dataset.stage = l.id)));

mountLangSwitch(i18n);
i18n.onChange(refreshTexts);

// ---------- loop ----------
let last = performance.now();
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min((ts - last) / 1000, 0.05);
  last = ts;
  if (playing) step(dt);
  draw();
}

init();
refreshTexts();
requestAnimationFrame(frame);
