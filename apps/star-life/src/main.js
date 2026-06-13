import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { mountLangSwitch } from '@edu-playgrounds/shared';
import {
  MIN_MASS, MAX_MASS,
  luminosity, msRadius, temperature, lifetimeLabel, spectralClass,
  blackbodyRGB, remnant, diesInSupernova, appearanceAt, stageAt,
  hrPlotXY, REFERENCE_STARS,
} from './data.js';
import { i18n } from './i18n.js';

const { t } = i18n;

// ---------- renderer / scene ----------
const container = document.getElementById('scene-container');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 2, 16);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxDistance = 90;
controls.minDistance = 4;

scene.add(new THREE.AmbientLight(0xffffff, 0.25));

// starfield backdrop
const starGeo = new THREE.BufferGeometry();
const starCount = 1400;
const starPos = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  // deterministic scatter on a large sphere (no Math.random for reproducibility)
  const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i; // golden-angle spiral
  const r = 600;
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  starPos[i * 3 + 2] = r * Math.cos(phi);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
const starField = new THREE.Points(
  starGeo,
  new THREE.PointsMaterial({ color: 0x9fb3e6, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.7 }),
);
scene.add(starField);

// ---------- the star ----------
// A glowing sphere (emissive) + an additive halo sprite for the corona glow.
const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const star = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 48), starMat);
scene.add(star);

const starLight = new THREE.PointLight(0xffffff, 2, 0, 0);
scene.add(starLight);

function haloTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,0.9)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.35)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const halo = new THREE.Sprite(
  new THREE.SpriteMaterial({ map: haloTexture(), color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
);
halo.scale.set(6, 6, 1);
scene.add(halo);

// accretion-disk ring used only for the black-hole remnant
const ring = new THREE.Mesh(
  new THREE.RingGeometry(1.6, 3.4, 48),
  new THREE.MeshBasicMaterial({ color: 0xffae42, side: THREE.DoubleSide, transparent: true, opacity: 0.0 }),
);
ring.rotation.x = Math.PI * 0.46;
scene.add(ring);

// ---------- UI ----------
const slider = document.getElementById('value-slider');
const sliderLabel = document.getElementById('slider-label');
const sliderValue = document.getElementById('slider-value');
const playBtn = document.getElementById('play-btn');
const hintEl = document.getElementById('hint');
const infoStatus = document.getElementById('info-status');
const infoWhy = document.getElementById('info-why');
const hrInset = document.getElementById('hr-inset');
const hrCanvas = document.getElementById('hr-canvas');

const MODE_CONFIG = {
  explore: {
    slider: { min: MIN_MASS, max: MAX_MASS, step: 0.1, value: 1 },
    labelKey: 'massLabel', hintKey: 'exploreHint', whyKey: 'exploreWhy', playRate: 0,
  },
  life: {
    slider: { min: 0, max: 1, step: 0.002, value: 0.4 },
    labelKey: 'lifeLabel', hintKey: 'lifeHint', whyKey: 'lifeWhy', playRate: 0.12,
  },
  hr: {
    slider: { min: MIN_MASS, max: MAX_MASS, step: 0.1, value: 1 },
    labelKey: 'massLabel', hintKey: 'hrHint', whyKey: 'hrWhy', playRate: 0,
  },
};

let mode = 'explore';
let playing = false;
let lifeMass = 1; // the fixed birth mass while scrubbing a life in 'life' mode

function setMode(next) {
  mode = next;
  playing = false;
  const cfg = MODE_CONFIG[mode];
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  Object.assign(slider, cfg.slider);
  slider.value = cfg.slider.value;
  hrInset.hidden = mode !== 'hr';
  refreshTexts();
  update();
}

// ---------- helpers ----------
function colorFromTemp(tempK) {
  const c = blackbodyRGB(tempK);
  return new THREE.Color(c.r, c.g, c.b);
}

// Map a physical radius (R☉, spanning ~0.01 for white dwarfs to ~40 for
// giants) to a tame on-screen sphere radius. A log-ish compression keeps the
// Sun readable while a 40× giant only grows a few times bigger — and never
// past MAX_VISUAL so it can't overflow the camera framing.
const MAX_VISUAL = 4.2;
function visualRadius(radiusSolar) {
  const r = 0.7 + 1.15 * Math.log10(1 + Math.max(0.02, radiusSolar));
  return Math.min(MAX_VISUAL, r);
}

function applyStar(tempK, radiusSolar, lumSolar, opts = {}) {
  starMat.opacity = opts.opacity ?? 1;
  starMat.transparent = (opts.opacity ?? 1) < 1;
  const col = opts.color || colorFromTemp(tempK);
  starMat.color.copy(col);
  const r = opts.radius ?? visualRadius(radiusSolar);
  star.scale.setScalar(r);
  starLight.color.copy(col);
  starLight.intensity = 1.2 + 1.4 * Math.min(1, Math.log10(Math.max(1, lumSolar)) / 6);
  halo.material.color.copy(col);
  const haloScale = (opts.halo ?? 1) * r * 3.2;
  halo.scale.set(haloScale, haloScale, 1);
  halo.material.opacity = opts.haloOpacity ?? 0.75;
}

// ---------- HR diagram ----------
function drawHR(markTemp, markLum) {
  const ctx = hrCanvas.getContext('2d');
  const W = hrCanvas.width;
  const H = hrCanvas.height;
  const padL = 28, padB = 22, padT = 10, padR = 10;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  ctx.clearRect(0, 0, W, H);

  // background panel
  ctx.fillStyle = '#0a0e1c';
  ctx.fillRect(padL, padT, plotW, plotH);

  // main-sequence diagonal band (top-left hot/bright → bottom-right cool/faint)
  ctx.strokeStyle = 'rgba(122,162,255,0.4)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(padL + plotW * 0.08, padT + plotH * 0.08);
  ctx.lineTo(padL + plotW * 0.92, padT + plotH * 0.92);
  ctx.stroke();

  const place = (tempK, lum) => {
    const { x, y } = hrPlotXY(tempK, lum);
    return [padL + x * plotW, padT + y * plotH];
  };

  // reference stars
  ctx.font = '9px system-ui';
  for (const s of REFERENCE_STARS) {
    const [px, py] = place(s.tempK, s.lum);
    const c = blackbodyRGB(s.tempK);
    ctx.fillStyle = `rgb(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0})`;
    ctx.beginPath();
    ctx.arc(px, py, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,210,235,0.75)';
    ctx.fillText(t(s.id), px + 5, py + 3);
  }

  // "your star" marker
  if (markTemp && markLum) {
    const [px, py] = place(markTemp, markLum);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.stroke();
    const c = blackbodyRGB(markTemp);
    ctx.fillStyle = `rgb(${c.r * 255 | 0},${c.g * 255 | 0},${c.b * 255 | 0})`;
    ctx.beginPath();
    ctx.arc(px, py, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // axis labels
  ctx.fillStyle = 'rgba(150,163,189,0.85)';
  ctx.font = '10px system-ui';
  ctx.fillText(t('axisTemp'), padL + 4, H - 7);
  ctx.save();
  ctx.translate(10, padT + plotH);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(t('axisLum'), 0, 0);
  ctx.restore();
}

// ---------- update ----------
function massReadout(mass) {
  const tempK = temperature(mass);
  const L = luminosity(mass);
  const R = msRadius(mass);
  const life = lifetimeLabel(mass);
  const cls = spectralClass(tempK);
  const rem = remnant(mass);
  const sn = diesInSupernova(mass);
  return { tempK, L, R, life, cls, rem, sn };
}

function renderMassInfo(mass) {
  const { tempK, L, R, life, cls, rem, sn } = massReadout(mass);
  const lifeVal = life.value >= 100 ? Math.round(life.value) : life.value.toFixed(1);
  infoStatus.innerHTML = `
    <div class="row"><span class="label">${t('spectralType')}</span><strong>${cls}</strong></div>
    <div class="row"><span class="label">${t('temperature')}</span><strong>${Math.round(tempK).toLocaleString()} K</strong></div>
    <div class="row"><span class="label">${t('luminosity')}</span><strong>${L >= 100 ? Math.round(L).toLocaleString() : L.toFixed(2)} ${t('sunsBrightness')}</strong></div>
    <div class="row"><span class="label">${t('radius')}</span><strong>${R.toFixed(2)} ${t('sunsRadius')}</strong></div>
    <div class="row"><span class="label">${t('lifetime')}</span><strong>${lifeVal} ${life.unit}</strong></div>
    <div class="fate${sn ? ' supernova' : ''}">
      ${sn ? t('supernova') + '<br/>' : ''}${t(rem)}
    </div>`;
}

function update() {
  const v = parseFloat(slider.value);

  if (mode === 'explore' || mode === 'hr') {
    const mass = v;
    const { tempK, L, R, cls } = massReadout(mass);
    ring.material.opacity = 0;
    halo.visible = true;
    applyStar(tempK, R, L);
    sliderValue.textContent = `${mass.toFixed(1)} M☉ · ${cls}`;
    renderMassInfo(mass);
    if (mode === 'hr') drawHR(tempK, L);
  } else {
    // life mode: fixed birth mass, scrub through stages
    const mass = lifeMass;
    const progress = v;
    const baseTemp = temperature(mass);
    const baseR = msRadius(mass);
    const baseL = luminosity(mass);
    const app = appearanceAt(progress, baseTemp);
    const stage = stageAt(progress).id;

    if (stage === 'remnant') {
      const rem = remnant(mass);
      ring.material.opacity = rem === 'blackHole' ? 0.85 : 0;
      if (rem === 'blackHole') {
        applyStar(0, 0, 0, { color: new THREE.Color(0x05060c), radius: 0.5, halo: 0, haloOpacity: 0 });
        halo.visible = false;
      } else if (rem === 'neutronStar') {
        applyStar(0, 0, 0, { color: new THREE.Color(0x9fd0ff), radius: 0.35, haloOpacity: 0.9, halo: 1.4 });
        halo.visible = true;
      } else {
        applyStar(12000, 0.01, 0.001, { color: new THREE.Color(0xdfe9ff), radius: 0.4, haloOpacity: 0.6 });
        halo.visible = true;
      }
    } else if (stage === 'nebula') {
      // a diffuse collapsing cloud: faint core, big soft glow — not a solid star
      ring.material.opacity = 0;
      halo.visible = true;
      applyStar(app.tempK, baseR * app.radiusMul, baseL * app.lumMul, {
        radius: 2.6, halo: 2.6, haloOpacity: 0.5, opacity: 0.3,
      });
    } else {
      ring.material.opacity = 0;
      halo.visible = true;
      applyStar(app.tempK, baseR * app.radiusMul, baseL * app.lumMul, {
        haloOpacity: 0.75,
        halo: stage === 'giant' ? 1.4 : 1,
      });
    }

    const pct = Math.round(progress * 100);
    sliderValue.textContent = `${mass.toFixed(1)} M☉ · ${pct}%`;
    const rem = remnant(mass);
    const sn = diesInSupernova(mass);
    const stageLabel = t(stage);
    infoStatus.innerHTML = `
      <div class="row"><span class="label">${t('stage')}</span><strong>${stageLabel}</strong></div>
      ${stage === 'remnant'
        ? `<div class="fate${sn ? ' supernova' : ''}">${sn ? t('supernova') + '<br/>' : ''}${t(rem)}</div>`
        : `<div class="row"><span class="label">${t('spectralType')}</span><strong>${spectralClass(baseTemp)}</strong></div>`}`;
  }
}

function refreshTexts() {
  const cfg = MODE_CONFIG[mode];
  i18n.apply();
  sliderLabel.textContent = t(cfg.labelKey);
  hintEl.textContent = t(cfg.hintKey);
  infoWhy.textContent = t(cfg.whyKey);
  playBtn.textContent = playing ? t('pause') : t('play');
  playBtn.style.visibility = cfg.playRate > 0 ? 'visible' : 'hidden';
}

// ---------- wiring ----------
document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
slider.addEventListener('input', () => {
  if (mode !== 'life') {
    playing = false;
    lifeMass = parseFloat(slider.value); // remember the chosen mass for life mode
  }
  update();
});
playBtn.addEventListener('click', () => {
  playing = !playing;
  playBtn.textContent = playing ? t('pause') : t('play');
});
mountLangSwitch(i18n);
i18n.onChange(() => {
  refreshTexts();
  update();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- loop ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  if (playing && mode === 'life') {
    let v = parseFloat(slider.value) + MODE_CONFIG.life.playRate * dt;
    if (v >= 1) { v = 1; playing = false; playBtn.textContent = t('play'); }
    slider.value = v;
    update();
  }
  star.rotation.y += dt * 0.15;
  ring.rotation.z += dt * 0.25;
  starField.rotation.y += dt * 0.005;
  controls.update();
  renderer.render(scene, camera);
}

setMode('explore');
refreshTexts();
animate();
