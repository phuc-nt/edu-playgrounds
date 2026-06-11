import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { mountLangSwitch } from '@edu-playgrounds/shared';
import {
  AXIAL_TILT_DEG, YEAR_DAYS, LUNAR_MONTH_DAYS, MARKERS, VIETNAM,
  northernSeason, OPPOSITE_SEASON, orbitAngle, phaseAt, illuminatedFraction,
  latLonToVector, approxDate,
} from './data.js';
import { i18n } from './i18n.js';

const { t } = i18n;

const ORBIT_R = 16;
const MOON_R = 4;
const EARTH_POS_FIXED = new THREE.Vector3(ORBIT_R, 0, 0); // phases & day-night modes

// ---------- renderer / scene ----------
const container = document.getElementById('scene-container');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
container.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 800);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxDistance = 120;

scene.add(new THREE.AmbientLight(0xffffff, 0.22));
const sunLight = new THREE.PointLight(0xffffff, 2.6, 0, 0);
scene.add(sunLight);

// ---------- textures with flat-color fallback ----------
const texLoader = new THREE.TextureLoader();
function mapOrColor(material, url, color) {
  texLoader.load(
    url,
    (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      material.map = tex;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    },
    undefined,
    () => material.color.set(color),
  );
}

// stars
const stars = new THREE.Mesh(
  new THREE.SphereGeometry(380, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0x0a0e1c, side: THREE.BackSide }),
);
mapOrColor(stars.material, 'textures/2k_stars_milky_way.jpg', 0x0a0e1c);
scene.add(stars);

// sun
const sunMat = new THREE.MeshBasicMaterial({ color: 0xffc24d });
mapOrColor(sunMat, 'textures/2k_sun.jpg', 0xffc24d);
const sun = new THREE.Mesh(new THREE.SphereGeometry(3, 48, 48), sunMat);
scene.add(sun);

// earth hierarchy: earthGroup (orbit position) > tiltGroup (23.5°) > spinGroup > mesh + pin
const earthGroup = new THREE.Group();
const tiltGroup = new THREE.Group();
tiltGroup.rotation.z = THREE.MathUtils.degToRad(AXIAL_TILT_DEG); // pole leans toward -X
const spinGroup = new THREE.Group();
const earthMat = new THREE.MeshLambertMaterial({ color: 0x2e6ddb });
mapOrColor(earthMat, 'textures/2k_earth_daymap.jpg', 0x2e6ddb);
const earth = new THREE.Mesh(new THREE.SphereGeometry(1.6, 48, 48), earthMat);
spinGroup.add(earth);

// Vietnam pin: small red cone sticking out of the surface
const pinDir = latLonToVector(VIETNAM.lat, VIETNAM.lon);
const pin = new THREE.Mesh(
  new THREE.ConeGeometry(0.09, 0.42, 12),
  new THREE.MeshBasicMaterial({ color: 0xff4d5e }),
);
const pinPos = new THREE.Vector3(pinDir.x, pinDir.y, pinDir.z);
pin.position.copy(pinPos.clone().multiplyScalar(1.78));
pin.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), pinPos.clone().normalize());
spinGroup.add(pin);

// axis line through the poles
const axis = new THREE.Mesh(
  new THREE.CylinderGeometry(0.02, 0.02, 5.2, 8),
  new THREE.MeshBasicMaterial({ color: 0x7aa2ff, transparent: true, opacity: 0.8 }),
);
tiltGroup.add(axis);
tiltGroup.add(spinGroup);
earthGroup.add(tiltGroup);
scene.add(earthGroup);

// moon, orbiting the earth group
const moonPivot = new THREE.Group();
const moonMat = new THREE.MeshLambertMaterial({ color: 0xb9b9c4 });
mapOrColor(moonMat, 'textures/2k_moon.jpg', 0xb9b9c4);
const moon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), moonMat);
moon.position.x = MOON_R;
moonPivot.add(moon);
earthGroup.add(moonPivot);

// orbit lines
function circleLine(radius, color, opacity) {
  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity }),
  );
}
const earthOrbitLine = circleLine(ORBIT_R, 0x7aa2ff, 0.35);
scene.add(earthOrbitLine);
const moonOrbitLine = circleLine(MOON_R, 0xb9b9c4, 0.35);
earthGroup.add(moonOrbitLine);

// season markers around the orbit (CSS2D labels)
const markerObjects = MARKERS.map((m) => {
  const el = document.createElement('div');
  el.className = 'orbit-marker';
  const label = new CSS2DObject(el);
  const a = orbitAngle(m.day);
  label.position.set(Math.cos(a) * ORBIT_R, 0.6, Math.sin(a) * ORBIT_R);
  scene.add(label);
  return { ...m, el, label };
});

// ---------- UI elements ----------
const slider = document.getElementById('time-slider');
const sliderLabel = document.getElementById('slider-label');
const sliderValue = document.getElementById('slider-value');
const playBtn = document.getElementById('play-btn');
const hintEl = document.getElementById('hint');
const infoStatus = document.getElementById('info-status');
const infoWhy = document.getElementById('info-why');
const moonInset = document.getElementById('moon-inset');
const moonCanvas = document.getElementById('moon-canvas');
const phaseName = document.getElementById('phase-name');
const phaseFraction = document.getElementById('phase-fraction');

// ---------- modes ----------
const MODE_CONFIG = {
  seasons: {
    slider: { min: 0, max: 365, step: 0.5, value: 172 },
    labelKey: 'dayOfYear',
    hintKey: 'seasonsHint',
    whyKey: 'seasonsWhy',
    playRate: 25, // slider units per second
    camera: [0, 16, 30],
    target: [0, 0, 0],
  },
  phases: {
    slider: { min: 0, max: 29.5, step: 0.1, value: 7.4 },
    labelKey: 'moonAge',
    hintKey: 'phasesHint',
    whyKey: 'phasesWhy',
    playRate: 2.5,
    camera: [ORBIT_R, 13, 0.01],
    target: [ORBIT_R, 0, 0],
  },
  daynight: {
    slider: { min: 0, max: 24, step: 0.1, value: 12 },
    labelKey: 'spinSpeed',
    hintKey: 'dayNightHint',
    whyKey: 'dayNightWhy',
    playRate: 2.2,
    camera: [ORBIT_R + 3.4, 1.8, 6.2],
    target: [ORBIT_R, 0, 0],
  },
};

let mode = 'seasons';
let playing = false;

function setMode(next) {
  mode = next;
  playing = false;
  const cfg = MODE_CONFIG[mode];
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  Object.assign(slider, cfg.slider);
  slider.value = cfg.slider.value;
  camera.position.set(...cfg.camera);
  controls.target.set(...cfg.target);

  earthOrbitLine.visible = mode === 'seasons';
  markerObjects.forEach((m) => (m.label.visible = mode === 'seasons'));
  moonOrbitLine.visible = mode === 'phases';
  moonPivot.visible = mode === 'phases';
  moonInset.hidden = mode !== 'phases';
  pin.visible = mode === 'daynight';

  if (mode !== 'seasons') earthGroup.position.copy(EARTH_POS_FIXED);
  refreshTexts();
  update();
}

// VN noon faces the sun (-X from the fixed earth position): see data.js notes.
function spinForHour(hour) {
  const lonRad = VIETNAM.lon * (Math.PI / 180);
  return -Math.PI / 2 - lonRad + ((hour - 12) / 24) * Math.PI * 2;
}

function drawMoonInset(age) {
  const ctx = moonCanvas.getContext('2d');
  const W = moonCanvas.width;
  const R = W / 2 - 6;
  const cx = W / 2;
  const cy = W / 2;
  ctx.clearRect(0, 0, W, W);
  // dark disc
  ctx.fillStyle = '#262b38';
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  // lit part
  const f = illuminatedFraction(age);
  const waxing = (age % LUNAR_MONTH_DAYS) < LUNAR_MONTH_DAYS / 2;
  ctx.save();
  if (!waxing) {
    ctx.translate(cx, cy);
    ctx.scale(-1, 1);
    ctx.translate(-cx, -cy);
  }
  ctx.fillStyle = '#f3f0e2';
  ctx.beginPath();
  ctx.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2, false); // lit limb (right)
  const term = R * (2 * f - 1); // signed terminator semi-axis
  ctx.ellipse(cx, cy, Math.abs(term), R, 0, Math.PI / 2, -Math.PI / 2, term > 0);
  ctx.fill();
  ctx.restore();
  // outline
  ctx.strokeStyle = 'rgba(122,162,255,.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.stroke();
}

// ---------- per-frame / per-input update ----------
function update() {
  const v = parseFloat(slider.value);

  if (mode === 'seasons') {
    const a = orbitAngle(v);
    earthGroup.position.set(Math.cos(a) * ORBIT_R, 0, Math.sin(a) * ORBIT_R);
    const { month, date } = approxDate(v);
    const north = northernSeason(v);
    sliderValue.textContent = `${t('date')}: ${date}/${month}`;
    const near = MARKERS.find((m) => Math.abs(m.day - v) < 5);
    markerObjects.forEach((m) => {
      m.el.textContent = `${m.emoji} ${t(m.id).split('—')[0].trim()}`;
      m.el.classList.toggle('current', near?.id === m.id);
    });
    infoStatus.innerHTML = `
      <div class="row"><span class="label">${t('vietnamSeason')}</span><strong>${t(north)}</strong></div>
      <div class="row"><span class="label">${t('southern')}</span><span>${t(OPPOSITE_SEASON[north])}</span></div>
      ${near ? `<div class="marker">${near.emoji} ${t(near.id)}</div>` : ''}`;
  } else if (mode === 'phases') {
    const angle = -(v / LUNAR_MONTH_DAYS) * Math.PI * 2 + Math.PI; // age 0 = between earth & sun
    moonPivot.rotation.y = angle;
    const phase = phaseAt(v);
    const f = Math.round(illuminatedFraction(v) * 100);
    sliderValue.textContent = `${v.toFixed(1)} / ${LUNAR_MONTH_DAYS}`;
    phaseName.textContent = `${phase.emoji} ${t(phase.id)}`;
    phaseFraction.textContent = `${t('illuminated')}: ${f}%`;
    drawMoonInset(v);
    infoStatus.innerHTML = `<div class="row"><span class="label">${t('phase')}</span><strong>${phase.emoji} ${t(phase.id)}</strong></div>`;
  } else {
    spinGroup.rotation.y = spinForHour(v);
    const pinWorld = new THREE.Vector3();
    pin.getWorldPosition(pinWorld);
    const normal = pinWorld.sub(earthGroup.position).normalize();
    const sunDir = sun.position.clone().sub(earthGroup.position).normalize();
    const day = normal.dot(sunDir) > 0;
    const hh = Math.floor(v).toString().padStart(2, '0');
    const mm = Math.floor((v % 1) * 60).toString().padStart(2, '0');
    sliderValue.textContent = `${hh}:${mm}`;
    infoStatus.innerHTML = `<div class="row"><strong>${t(day ? 'vnDay' : 'vnNight')}</strong></div>`;
  }
}

function refreshTexts() {
  const cfg = MODE_CONFIG[mode];
  i18n.apply();
  sliderLabel.textContent = mode === 'daynight' ? '🕐' : t(cfg.labelKey);
  hintEl.textContent = t(cfg.hintKey);
  infoWhy.textContent = t(cfg.whyKey);
  playBtn.textContent = playing ? t('pause') : t('play');
}

// ---------- wiring ----------
document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
slider.addEventListener('input', () => {
  playing = false;
  playBtn.textContent = t('play');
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
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- loop ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  if (playing) {
    const cfg = MODE_CONFIG[mode];
    let v = parseFloat(slider.value) + cfg.playRate * dt;
    const max = parseFloat(slider.max);
    if (v > max) v -= max;
    slider.value = v;
    update();
  }
  if (mode === 'seasons') spinGroup.rotation.y += dt * 0.6; // idle spin for life
  sun.rotation.y += dt * 0.02;
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

setMode('seasons');
refreshTexts();
animate();
