import { mountLangSwitch } from '@edu-playgrounds/shared';
import {
  DEG, MATERIALS, SPECTRUM,
  snell, criticalAngle, reflect, refract, nGlass, nWater, rainbowAngle,
} from './optics.js';
import { i18n } from './i18n.js';

const { t } = i18n;

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
let W = 0;
let H = 0;

function resize() {
  W = canvas.width = window.innerWidth;
  H = canvas.height = window.innerHeight;
  render();
}
window.addEventListener('resize', resize);

// ---------- state ----------
let mode = 'refraction';
let material = MATERIALS[0];
let fromDense = false; // refraction mode: ray travels medium → air

const slider = document.getElementById('angle-slider');
const sliderLabel = document.getElementById('slider-label');
const sliderValue = document.getElementById('slider-value');
const materialWrap = document.getElementById('material-wrap');
const materialSelect = document.getElementById('material');
const swapBtn = document.getElementById('swap-btn');
const tirBanner = document.getElementById('tir-banner');
const infoValues = document.getElementById('info-values');
const infoWhy = document.getElementById('info-why');
const hintEl = document.getElementById('hint');

const MODE_CONFIG = {
  refraction: { slider: { min: 1, max: 89, step: 0.5, value: 45 }, labelKey: 'angleIn', unit: '°' },
  prism: { slider: { min: 25, max: 75, step: 0.5, value: 48 }, labelKey: 'angleIn', unit: '°' },
  rainbow: { slider: { min: 1, max: 99, step: 0.5, value: 86 }, labelKey: 'impact', unit: '%' },
};

// ---------- drawing helpers ----------
function ray(x1, y1, x2, y2, color, width = 2.5, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.shadowColor = color;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

function arrowHead(x, y, dir, color) {
  const a = Math.atan2(dir.y, dir.x);
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-12, -5);
  ctx.lineTo(-12, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function angleArc(cx, cy, fromAngle, toAngle, r, color, label) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, fromAngle, toAngle, fromAngle > toAngle);
  ctx.stroke();
  const mid = (fromAngle + toAngle) / 2;
  ctx.fillStyle = color;
  ctx.font = '13px system-ui';
  ctx.fillText(label, cx + Math.cos(mid) * (r + 14) - 8, cy + Math.sin(mid) * (r + 14) + 4);
  ctx.restore();
}

// ---------- mode renderers ----------
function drawRefraction() {
  const cx = W / 2;
  const cy = H / 2;
  const theta1 = parseFloat(slider.value) * DEG;
  const n1 = fromDense ? material.n : 1;
  const n2 = fromDense ? 1 : material.n;
  const theta2 = snell(n1, n2, theta1);

  // media
  ctx.fillStyle = fromDense ? 'rgba(60, 130, 220, 0.25)' : 'rgba(13, 16, 30, 0)';
  ctx.fillRect(0, 0, W, cy);
  ctx.fillStyle = fromDense ? 'rgba(13, 16, 30, 0)' : 'rgba(60, 130, 220, 0.25)';
  ctx.fillRect(0, cy, W, H - cy);
  ctx.strokeStyle = 'rgba(160, 200, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(W, cy);
  ctx.stroke();

  // medium names
  ctx.fillStyle = 'rgba(238, 240, 250, 0.75)';
  ctx.font = '600 15px system-ui';
  const topName = fromDense ? t(material.id) : t('air');
  const botName = fromDense ? t('air') : t(material.id);
  ctx.fillText(`${topName}  (n = ${n1.toFixed(2)})`, 24, cy - 18);
  ctx.fillText(`${botName}  (n = ${n2.toFixed(2)})`, 24, cy + 32);

  // normal (dashed)
  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = 'rgba(165, 173, 200, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - H * 0.34);
  ctx.lineTo(cx, cy + H * 0.34);
  ctx.stroke();
  ctx.restore();

  const L = Math.min(W, H) * 0.36;
  // incident ray (from upper-left)
  const inDir = { x: Math.sin(theta1), y: Math.cos(theta1) };
  ray(cx - inDir.x * L, cy - inDir.y * L, cx, cy, '#fff7d6', 3);
  arrowHead(cx - inDir.x * L * 0.35, cy - inDir.y * L * 0.35, inDir, '#fff7d6');

  // reflected ray (always present, faint — strong on TIR)
  const reflDir = { x: Math.sin(theta1), y: -Math.cos(theta1) };
  const tir = theta2 === null;
  ray(cx, cy, cx + reflDir.x * L, cy + reflDir.y * L, '#fff7d6', tir ? 3 : 1.5, tir ? 1 : 0.35);

  // refracted ray
  if (!tir) {
    const refrDir = { x: Math.sin(theta2), y: Math.cos(theta2) };
    ray(cx, cy, cx + refrDir.x * L, cy + refrDir.y * L, '#7fd0ff', 3);
    arrowHead(cx + refrDir.x * L * 0.85, cy + refrDir.y * L * 0.85, refrDir, '#7fd0ff');
    angleArc(cx, cy, Math.PI / 2 - 0.001, Math.PI / 2 - theta2, 70, '#7fd0ff', 'θ₂');
  }
  angleArc(cx, cy, -Math.PI / 2 + theta1, -Math.PI / 2 + 0.001, 70, '#fff7d6', 'θ₁');

  tirBanner.hidden = !tir;

  const crit = criticalAngle(n1, n2);
  infoValues.innerHTML = `
    <div class="formula">n₁ · sin θ₁ = n₂ · sin θ₂</div>
    <div class="row"><span class="label">${t('angle1')} θ₁</span><span>${(theta1 / DEG).toFixed(1)}°</span></div>
    <div class="row"><span class="label">${t('angle2')} θ₂</span><span>${tir ? '—' : (theta2 / DEG).toFixed(1) + '°'}</span></div>
    ${crit !== null ? `<div class="row"><span class="label">${t('critical')}</span><span>${(crit / DEG).toFixed(1)}°</span></div>` : ''}`;
}

function prismGeometry() {
  const apexAngle = 60 * DEG;
  const cy = H * 0.52;
  const size = Math.min(W, H) * 0.34;
  const apex = { x: W / 2, y: cy - size * 0.62 };
  const half = Math.tan(apexAngle / 2) * size;
  const bl = { x: W / 2 - half, y: apex.y + size };
  const br = { x: W / 2 + half, y: apex.y + size };
  return { apex, bl, br, apexAngle };
}

function drawPrism() {
  const { apex, bl, br } = prismGeometry();
  const theta1 = parseFloat(slider.value) * DEG;

  // prism body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(apex.x, apex.y);
  ctx.lineTo(bl.x, bl.y);
  ctx.lineTo(br.x, br.y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(150, 190, 255, 0.14)';
  ctx.strokeStyle = 'rgba(180, 210, 255, 0.8)';
  ctx.lineWidth = 2;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // left face entry point + outward normal
  const E = { x: (apex.x + bl.x) / 2, y: (apex.y + bl.y) / 2 };
  const faceL = { x: bl.x - apex.x, y: bl.y - apex.y };
  const lenL = Math.hypot(faceL.x, faceL.y);
  const nL = { x: faceL.y / lenL, y: -faceL.x / lenL }; // points out-left
  const faceR = { x: br.x - apex.x, y: br.y - apex.y };
  const lenR = Math.hypot(faceR.x, faceR.y);
  let nR = { x: -faceR.y / lenR, y: faceR.x / lenR }; // points out-right
  if (nR.x < 0) nR = { x: -nR.x, y: -nR.y };

  // incident direction: rotate -nL by theta1 toward downward
  const base = Math.atan2(-nL.y, -nL.x);
  const inAngle = base + theta1;
  const inDir = { x: Math.cos(inAngle), y: Math.sin(inAngle) };
  ray(E.x - inDir.x * W, E.y - inDir.y * W, E.x, E.y, '#ffffff', 3);
  arrowHead(E.x - inDir.x * 60, E.y - inDir.y * 60, inDir, '#ffffff');

  let exited = 0;
  for (const c of SPECTRUM) {
    const n = nGlass(c.lambda);
    const d1 = refract(inDir, nL, 1, n);
    if (!d1) continue;
    // intersect ray E + t*d1 with right face line (apex→br)
    const det = d1.x * -faceR.y - d1.y * -faceR.x;
    if (Math.abs(det) < 1e-9) continue;
    const tHit = ((apex.x - E.x) * -faceR.y - (apex.y - E.y) * -faceR.x) / det;
    const X = { x: E.x + d1.x * tHit, y: E.y + d1.y * tHit };
    ray(E.x, E.y, X.x, X.y, c.color, 2, 0.8);
    const d2 = refract(d1, { x: -nR.x, y: -nR.y }, n, 1);
    if (!d2) continue;
    ray(X.x, X.y, X.x + d2.x * W, X.y + d2.y * W, c.color, 2.5);
    exited++;
  }

  infoValues.innerHTML = `
    <div class="row"><span class="label">${t('angle1')} θ₁</span><span>${(theta1 / DEG).toFixed(1)}°</span></div>
    <div class="row"><span class="label">n (${t('glass').replace(/^\S+\s/, '')})</span><span>${nGlass(0.68).toFixed(3)} → ${nGlass(0.41).toFixed(3)}</span></div>`;
  tirBanner.hidden = exited > 0;
}

function drawRainbow() {
  const c = { x: W * 0.56, y: H * 0.5 };
  const R = Math.min(W, H) * 0.27;
  const b = parseFloat(slider.value) / 100;

  // drop
  ctx.save();
  const grad = ctx.createRadialGradient(c.x - R * 0.3, c.y - R * 0.3, R * 0.1, c.x, c.y, R);
  grad.addColorStop(0, 'rgba(140, 190, 255, 0.25)');
  grad.addColorStop(1, 'rgba(60, 120, 220, 0.18)');
  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(180, 210, 255, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(c.x, c.y, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // entry point: horizontal ray from the left at height b above center
  const P1 = { x: c.x - R * Math.sqrt(Math.max(0, 1 - b * b)), y: c.y - R * b };
  const inDir = { x: 1, y: 0 };
  ray(0, P1.y, P1.x, P1.y, '#ffffff', 3);
  arrowHead(P1.x - 50, P1.y, inDir, '#ffffff');

  for (const col of SPECTRUM) {
    const n = nWater(col.lambda);
    const N1 = { x: (P1.x - c.x) / R, y: (P1.y - c.y) / R };
    const d1 = refract(inDir, N1, 1, n);
    if (!d1) continue;
    const chord1 = -2 * ((P1.x - c.x) * d1.x + (P1.y - c.y) * d1.y);
    const P2 = { x: P1.x + d1.x * chord1, y: P1.y + d1.y * chord1 };
    const N2 = { x: (P2.x - c.x) / R, y: (P2.y - c.y) / R };
    const d2 = reflect(d1, N2);
    const chord2 = -2 * ((P2.x - c.x) * d2.x + (P2.y - c.y) * d2.y);
    const P3 = { x: P2.x + d2.x * chord2, y: P2.y + d2.y * chord2 };
    const N3 = { x: (P3.x - c.x) / R, y: (P3.y - c.y) / R };
    const d3 = refract(d2, { x: -N3.x, y: -N3.y }, n, 1);
    ray(P1.x, P1.y, P2.x, P2.y, col.color, 1.8, 0.75);
    ray(P2.x, P2.y, P3.x, P3.y, col.color, 1.8, 0.75);
    if (d3) ray(P3.x, P3.y, P3.x + d3.x * W, P3.y + d3.y * W, col.color, 2.5);
  }

  const aRed = (rainbowAngle(nWater(0.68)) / DEG).toFixed(1);
  const aViolet = (rainbowAngle(nWater(0.41)) / DEG).toFixed(1);
  infoValues.innerHTML = `
    <div class="row"><span class="label">${t('impact')}</span><span>${Math.round(b * 100)}%</span></div>
    <div class="row"><span class="label">${t('rainbowAngleLabel')} 🔴</span><span>~${aRed}°</span></div>
    <div class="row"><span class="label">${t('rainbowAngleLabel')} 🟣</span><span>~${aViolet}°</span></div>`;
  tirBanner.hidden = true;
}

// ---------- render / wiring ----------
function render() {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0b0d18';
  ctx.fillRect(0, 0, W, H);
  if (mode === 'refraction') drawRefraction();
  else if (mode === 'prism') drawPrism();
  else drawRainbow();
  const cfg = MODE_CONFIG[mode];
  sliderValue.textContent = `${parseFloat(slider.value).toFixed(0)}${cfg.unit}`;
}

function setMode(next) {
  mode = next;
  const cfg = MODE_CONFIG[mode];
  document.querySelectorAll('.mode-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.mode === mode));
  Object.assign(slider, cfg.slider);
  slider.value = cfg.slider.value;
  materialWrap.style.display = mode === 'refraction' ? 'flex' : 'none';
  swapBtn.style.display = mode === 'refraction' ? 'inline-block' : 'none';
  refreshTexts();
  render();
}

function refreshTexts() {
  i18n.apply();
  const cfg = MODE_CONFIG[mode];
  sliderLabel.textContent = t(cfg.labelKey);
  hintEl.textContent = t(`${mode}Hint`);
  infoWhy.textContent = t(`${mode}Why`);
  swapBtn.textContent = t('swap');
  tirBanner.textContent = t('tir');
  // material picker options
  materialSelect.innerHTML = MATERIALS.map(
    (m) => `<option value="${m.id}" ${m.id === material.id ? 'selected' : ''}>${t(m.id)}</option>`,
  ).join('');
  render();
}

document.querySelectorAll('.mode-btn').forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.mode)));
slider.addEventListener('input', render);
materialSelect.addEventListener('change', () => {
  material = MATERIALS.find((m) => m.id === materialSelect.value);
  render();
});
swapBtn.addEventListener('click', () => {
  fromDense = !fromDense;
  render();
});
mountLangSwitch(i18n);
i18n.onChange(refreshTexts);

resize();
setMode('refraction');
