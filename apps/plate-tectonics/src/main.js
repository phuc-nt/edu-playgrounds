import { mountLangSwitch } from '@edu-playgrounds/shared';
import { advanceStress, spreadOffset, STRIPE_W } from './data.js';
import { i18n } from './i18n.js';

const { t } = i18n;

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
let W = 0;
let H = 0;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);

// ---------- state ----------
let mode = 'divergent';
let speed = 1;
let playing = true;
let simTime = 0;
let stress = 0;        // transform mode
let faultOffset = 0;   // permanent slip accumulated by quakes
let shake = 0;         // seconds of screen shake left
let lastMagnitude = 0;
const particles = [];  // volcano eruption + quake stars
let eruptTimer = 0;

const quakeBanner = document.getElementById('quake-banner');

// ---------- particles ----------
function spawnEruption(x, y) {
  for (let i = 0; i < 26; i++) {
    particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 90,
      vy: -120 - Math.random() * 130,
      life: 1.2 + Math.random() * 0.8,
      kind: 'lava',
    });
  }
}

function spawnQuakeStars(x, y) {
  for (let i = 0; i < 8; i++) {
    particles.push({
      x: x + (Math.random() - 0.5) * 120,
      y: y + (Math.random() - 0.5) * 60,
      vx: 0, vy: -22,
      life: 0.9,
      kind: 'star',
    });
  }
}

function stepParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) {
      particles.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'lava') p.vy += 220 * dt; // gravity
  }
}

function drawParticles() {
  for (const p of particles) {
    if (p.kind === 'lava') {
      ctx.fillStyle = `rgba(255, ${90 + Math.random() * 90 | 0}, 30, ${Math.min(p.life, 1)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.font = '18px system-ui';
      ctx.globalAlpha = Math.min(p.life * 1.4, 1);
      ctx.fillText('⚡', p.x, p.y);
      ctx.globalAlpha = 1;
    }
  }
}

// ---------- shared scenery ----------
function drawMantle(topY) {
  const g = ctx.createLinearGradient(0, topY, 0, H);
  g.addColorStop(0, '#8c2f10');
  g.addColorStop(0.5, '#c2510f');
  g.addColorStop(1, '#f5870f');
  ctx.fillStyle = g;
  ctx.fillRect(0, topY, W, H - topY);
  // slow convection swirls
  ctx.strokeStyle = 'rgba(255, 190, 90, 0.18)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const cx = (i + 0.5) * (W / 4);
    const cy = topY + (H - topY) * 0.55;
    const ph = simTime * 0.5 + i;
    ctx.beginPath();
    ctx.arc(cx, cy, 36 + Math.sin(ph) * 8, ph, ph + Math.PI * 1.4);
    ctx.stroke();
  }
}

function arrow(x, y, dx, label) {
  ctx.save();
  ctx.strokeStyle = '#ffd9a0';
  ctx.fillStyle = '#ffd9a0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + dx, y);
  ctx.stroke();
  const s = Math.sign(dx);
  ctx.beginPath();
  ctx.moveTo(x + dx + s * 10, y);
  ctx.lineTo(x + dx, y - 6);
  ctx.lineTo(x + dx, y + 6);
  ctx.closePath();
  ctx.fill();
  if (label) {
    ctx.font = '13px system-ui';
    ctx.fillText(label, x + dx / 2 - 14, y - 10);
  }
  ctx.restore();
}

// ---------- modes ----------
function drawDivergent() {
  const seaY = H * 0.34;
  const plateTop = H * 0.46;
  const plateBot = H * 0.62;
  const riftX = W / 2;
  const gap = 26;
  const off = spreadOffset(simTime, speed) % (STRIPE_W * 2);

  drawMantle(plateBot);

  // ocean above
  const sea = ctx.createLinearGradient(0, seaY, 0, plateTop);
  sea.addColorStop(0, '#15568f');
  sea.addColorStop(1, '#0a3766');
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaY, W, plateTop - seaY);
  ctx.fillStyle = '#0c1b33';
  ctx.fillRect(0, 0, W, seaY);

  // seafloor stripes (magnetic banding), anchored to the rift, moving outward
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < Math.ceil(W / 2 / STRIPE_W) + 2; i++) {
      const start = i * STRIPE_W + off / 2;
      const x = riftX + side * (gap / 2 + start);
      const wDraw = STRIPE_W;
      ctx.fillStyle = i % 2 === 0 ? '#4a4438' : '#615844';
      const xa = side === 1 ? x : x - wDraw;
      ctx.fillRect(xa, plateTop, wDraw, plateBot - plateTop);
    }
  }
  // young crust glow right next to the rift
  ctx.fillStyle = 'rgba(255, 130, 40, 0.55)';
  ctx.fillRect(riftX - gap / 2 - 8, plateTop, 8, plateBot - plateTop);
  ctx.fillRect(riftX + gap / 2, plateTop, 8, plateBot - plateTop);

  // rising magma column in the rift
  const pulse = 4 + Math.sin(simTime * 3) * 3;
  const mg = ctx.createLinearGradient(0, plateBot + 40, 0, plateTop - 10);
  mg.addColorStop(0, '#f5870f');
  mg.addColorStop(1, '#ffd23f');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.moveTo(riftX - gap / 2 - pulse, plateBot + 50);
  ctx.quadraticCurveTo(riftX - gap / 3, (plateTop + plateBot) / 2, riftX - 4, plateTop - 6);
  ctx.lineTo(riftX + 4, plateTop - 6);
  ctx.quadraticCurveTo(riftX + gap / 3, (plateTop + plateBot) / 2, riftX + gap / 2 + pulse, plateBot + 50);
  ctx.closePath();
  ctx.fill();

  // small pillow-lava mound on the sea floor
  ctx.fillStyle = '#3c342a';
  ctx.beginPath();
  ctx.ellipse(riftX, plateTop, gap * 1.6, 12, 0, Math.PI, 0);
  ctx.fill();

  arrow(riftX - 70, seaY + 24, -70, t('oceanPlate'));
  arrow(riftX + 70, seaY + 24, 70, '');

  // labels
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '13px system-ui';
  ctx.fillText(`🔥 ${t('magma')}`, riftX + 18, plateBot + 36);
  ctx.fillText(`🆕 ${t('newCrust')}`, riftX + gap / 2 + 16, plateTop - 14);
}

function drawConvergent() {
  const seaY = H * 0.30;
  const oceanTop = H * 0.44;
  const oceanBot = H * 0.52;
  const contTop = H * 0.40;
  const contBot = H * 0.60;
  const trenchX = W * 0.52;

  drawMantle(contBot);

  // sky + sea (left of the trench)
  ctx.fillStyle = '#16243d';
  ctx.fillRect(0, 0, W, contTop);
  const sea = ctx.createLinearGradient(0, seaY, 0, oceanTop);
  sea.addColorStop(0, '#15568f');
  sea.addColorStop(1, '#0a3766');
  ctx.fillStyle = sea;
  ctx.fillRect(0, seaY, trenchX, oceanTop - seaY);

  // subducting oceanic slab: horizontal then curving down under the continent
  const dashShift = (simTime * 30 * speed) % 24;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, oceanTop);
  ctx.lineTo(trenchX - 40, oceanTop);
  ctx.quadraticCurveTo(trenchX + 130, oceanTop + 10, W * 0.75, H * 0.86);
  ctx.lineTo(W * 0.68, H * 0.9);
  ctx.quadraticCurveTo(trenchX + 60, oceanBot + 30, trenchX - 60, oceanBot);
  ctx.lineTo(0, oceanBot);
  ctx.closePath();
  ctx.fillStyle = '#3c4452';
  ctx.fill();
  // motion dashes along the slab
  ctx.clip();
  ctx.strokeStyle = 'rgba(180, 200, 230, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 14]);
  ctx.lineDashOffset = -dashShift;
  ctx.beginPath();
  ctx.moveTo(0, (oceanTop + oceanBot) / 2);
  ctx.lineTo(trenchX - 30, (oceanTop + oceanBot) / 2);
  ctx.quadraticCurveTo(trenchX + 100, oceanTop + 30, W * 0.715, H * 0.87);
  ctx.stroke();
  ctx.restore();

  // continental plate with mountains + volcano
  const volX = W * 0.68;
  const volTopY = contTop - H * 0.085;
  ctx.beginPath();
  ctx.moveTo(trenchX - 10, contBot);
  ctx.lineTo(trenchX, contTop + 14);
  // coastal plain rising into a mountain range
  ctx.quadraticCurveTo(W * 0.60, contTop + 6, volX - 50, contTop - 24);
  ctx.lineTo(volX, volTopY);
  ctx.lineTo(volX + 50, contTop - 18);
  ctx.quadraticCurveTo(W * 0.84, contTop - 30, W * 0.88, contTop - 6);
  ctx.lineTo(W, contTop - 2);
  ctx.lineTo(W, contBot);
  ctx.closePath();
  ctx.fillStyle = '#6e5a40';
  ctx.fill();
  // snow caps
  ctx.fillStyle = '#efe9df';
  ctx.beginPath();
  ctx.moveTo(volX - 9, volTopY + 12);
  ctx.lineTo(volX, volTopY);
  ctx.lineTo(volX + 9, volTopY + 12);
  ctx.closePath();
  ctx.fill();

  // magma chamber + conduit
  const blobY = oceanBot + 46 + Math.sin(simTime * 2) * 5;
  ctx.fillStyle = '#f5870f';
  ctx.beginPath();
  ctx.ellipse(volX, blobY + 60, 36, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(volX - 5, volTopY + 8, 10, blobY + 40 - volTopY);

  // eruption every few seconds
  eruptTimer -= 0.016 * speed;
  if (eruptTimer <= 0) {
    spawnEruption(volX, volTopY + 4);
    if (Math.random() < 0.5) spawnQuakeStars(trenchX, oceanBot + 30);
    eruptTimer = 3 + Math.random() * 2;
  }

  arrow(trenchX * 0.35, seaY - 16, 80, t('oceanPlate'));
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '13px system-ui';
  ctx.fillText(t('continentPlate'), W * 0.78, contTop + 30);
  ctx.fillText(`🔥 ${t('magma')}`, volX + 46, blobY + 64);
}

function drawTransform() {
  // top-down view: upper plate moves right, lower moves left along a fault
  const faultY = H * 0.52;
  const bend = Math.min(stress, 1) * 46; // elastic bending before the quake

  ctx.fillStyle = '#3a5a2a';
  ctx.fillRect(0, 0, W, faultY);
  ctx.fillStyle = '#46682f';
  ctx.fillRect(0, faultY, W, H - faultY);

  // scattered trees
  ctx.font = '15px system-ui';
  for (let i = 0; i < 26; i++) {
    const x = ((i * 173) % W) + (i % 2 ? 13 : -6);
    const y = ((i * 97) % (H - 140)) + 70;
    if (Math.abs(y - faultY) > 30) ctx.fillText('🌲', x, y);
  }

  // the fault line
  ctx.strokeStyle = '#2a1f14';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, faultY);
  ctx.lineTo(W, faultY);
  ctx.stroke();

  // a road crossing the fault — bends elastically, then snaps with offset
  function roadPath(xBase) {
    ctx.beginPath();
    ctx.moveTo(xBase + faultOffset / 2 + bend / 2, 0);
    ctx.lineTo(xBase + faultOffset / 2 + bend / 2, faultY - 90);
    ctx.quadraticCurveTo(xBase + faultOffset / 2 + bend / 2, faultY, xBase, faultY);
    ctx.moveTo(xBase, faultY);
    ctx.quadraticCurveTo(xBase - faultOffset / 2 - bend / 2, faultY, xBase - faultOffset / 2 - bend / 2, faultY + 90);
    ctx.lineTo(xBase - faultOffset / 2 - bend / 2, H);
  }
  ctx.strokeStyle = '#8d8d96';
  ctx.lineWidth = 22;
  roadPath(W * 0.42);
  ctx.stroke();
  ctx.strokeStyle = '#f5d76e';
  ctx.lineWidth = 2;
  ctx.setLineDash([16, 14]);
  roadPath(W * 0.42);
  ctx.stroke();
  ctx.setLineDash([]);

  // a river too (same offsetting, farther right)
  ctx.strokeStyle = '#4f9fd8';
  ctx.lineWidth = 14;
  roadPath(W * 0.72);
  ctx.stroke();

  arrow(W * 0.16, faultY - 24, 70, '');
  arrow(W * 0.3, faultY + 30, -70, '');

  // stress meter
  const mx = W - 200;
  const my = 92;
  ctx.fillStyle = 'rgba(30, 18, 12, 0.8)';
  ctx.fillRect(mx - 12, my - 22, 184, 44);
  ctx.fillStyle = '#d4b8a4';
  ctx.font = '13px system-ui';
  ctx.fillText(`${t('stress')}:`, mx, my - 4);
  ctx.fillStyle = '#46321f';
  ctx.fillRect(mx, my + 2, 160, 10);
  const hue = 90 - Math.min(stress, 1) * 90;
  ctx.fillStyle = `hsl(${hue}, 85%, 55%)`;
  ctx.fillRect(mx, my + 2, 160 * Math.min(stress, 1), 10);
}

// ---------- render / loop ----------
function render() {
  ctx.save();
  if (shake > 0) {
    ctx.translate((Math.random() - 0.5) * shake * 18, (Math.random() - 0.5) * shake * 18);
  }
  ctx.clearRect(-20, -20, W + 40, H + 40);
  if (mode === 'divergent') drawDivergent();
  else if (mode === 'convergent') drawConvergent();
  else drawTransform();
  drawParticles();
  ctx.restore();
}

let last = performance.now();
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min((ts - last) / 1000, 0.05);
  last = ts;
  if (playing) {
    simTime += dt * speed;
    stepParticles(dt);
    if (shake > 0) shake -= dt * 2;
    if (mode === 'transform') {
      const res = advanceStress(stress, dt, speed);
      stress = res.stress;
      if (res.slipped) {
        faultOffset = Math.min(faultOffset + 46, 130);
        shake = 1;
        lastMagnitude = res.magnitude;
        spawnQuakeStars(W * 0.5, H * 0.52);
        quakeBanner.textContent = `${t('quake')} ${lastMagnitude}`;
        quakeBanner.hidden = false;
        setTimeout(() => (quakeBanner.hidden = true), 2600);
      }
    }
  }
  render();
}

// ---------- wiring ----------
function setMode(next) {
  mode = next;
  stress = 0;
  faultOffset = 0;
  particles.length = 0;
  eruptTimer = 0.5;
  quakeBanner.hidden = true;
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  refreshTexts();
}

function refreshTexts() {
  i18n.apply();
  document.getElementById('hint').textContent = t(`${mode}Hint`);
  document.getElementById('info-why').textContent = t(`${mode}Why`);
  document.getElementById('info-example').textContent = t(`${mode}Example`);
  document.getElementById('play-btn').textContent = playing ? t('pause') : t('play');
  if (!quakeBanner.hidden) quakeBanner.textContent = `${t('quake')} ${lastMagnitude}`;
}

document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
document.getElementById('speed').addEventListener('input', (e) => (speed = +e.target.value));
document.getElementById('play-btn').addEventListener('click', () => {
  playing = !playing;
  document.getElementById('play-btn').textContent = playing ? t('pause') : t('play');
});
mountLangSwitch(i18n);
i18n.onChange(refreshTexts);

resize();
setMode('divergent');
requestAnimationFrame(frame);
