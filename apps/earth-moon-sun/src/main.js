import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { mountLangSwitch } from '@edu-playgrounds/shared';
import {
  AXIAL_TILT_DEG, YEAR_DAYS, LUNAR_MONTH_DAYS, MARKERS, VIETNAM,
  northernSeason, OPPOSITE_SEASON, orbitAngle, phaseAt, illuminatedFraction,
  latLonToVector, approxDate, spinForHour, DISPLAY_TILT_DEG,
  moonLocalPos, solarObscuration, lunarImmersion,
  SUN_ANG_R, MOON_DISC_R, MOON_BODY_R,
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

const SUN_INTENSITY = 2.6;
const AMBIENT_INTENSITY = 0.22;
const ambient = new THREE.AmbientLight(0xffffff, AMBIENT_INTENSITY);
scene.add(ambient);
const sunLight = new THREE.PointLight(0xffffff, SUN_INTENSITY, 0, 0);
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

// moon, orbiting the earth group; the tilt wrapper inclines the whole orbit
// (eclipse mode only — phases mode keeps it flat)
const moonOrbitTilt = new THREE.Group();
const moonPivot = new THREE.Group();
const moonMat = new THREE.MeshLambertMaterial({ color: 0xb9b9c4 });
mapOrColor(moonMat, 'textures/2k_moon.jpg', 0xb9b9c4);
const moon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), moonMat);
moon.position.x = MOON_R;
moonPivot.add(moon);
moonOrbitTilt.add(moonPivot);
earthGroup.add(moonOrbitTilt);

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
moonOrbitTilt.add(moonOrbitLine);

// ---------- eclipse shadow visuals ----------
const shadowMat = new THREE.MeshBasicMaterial({
  color: 0x05030f, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false,
});
// Earth's umbra: truncated cone pointing away from the sun (+X from earth)
const earthShadow = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.58, 7, 32, 1, true), shadowMat);
earthShadow.rotation.z = -Math.PI / 2; // +Y -> +X
earthShadow.position.set(3.5, 0, 0);
earthShadow.visible = false;
earthGroup.add(earthShadow);
// Moon's umbra: small cone cast toward earth, positioned per-frame in world space
const moonShadow = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.5, 3.1, 24, 1, true), shadowMat.clone());
moonShadow.material.opacity = 0.65;
moonShadow.visible = false;
scene.add(moonShadow);
// Dark patch where the moon's shadow lands on earth — soft-edged so it reads
// as a shadow, not a sticker; opacity/scale grow with obscuration per frame
function softShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  grad.addColorStop(0, 'rgba(4,5,10,0.95)');
  grad.addColorStop(0.55, 'rgba(4,5,10,0.7)');
  grad.addColorStop(1, 'rgba(4,5,10,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const eclipseSpot = new THREE.Mesh(
  new THREE.CircleGeometry(0.5, 32),
  new THREE.MeshBasicMaterial({
    map: softShadowTexture(), transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false,
  }),
);
eclipseSpot.visible = false;
scene.add(eclipseSpot);

const MOON_BASE = new THREE.Color(0xffffff);
const MOON_BLOOD = new THREE.Color(0xc23b1d);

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
const eclipseExtras = document.getElementById('eclipse-extras');
const btnSolar = document.getElementById('btn-solar');
const btnLunar = document.getElementById('btn-lunar');
const btnTilt = document.getElementById('btn-tilt');
const eclipseInset = document.getElementById('eclipse-inset');
const eclipseCanvas = document.getElementById('eclipse-canvas');
const eclipseProgress = document.getElementById('eclipse-progress');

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
  eclipse: {
    slider: { min: 0, max: 29.5, step: 0.05, value: 0 },
    labelKey: 'moonAge',
    hintKey: 'eclipseHint',
    whyKey: 'eclipseWhy',
    playRate: 1.6,
    camera: [ORBIT_R - 2, 3, 10.5],
    target: [ORBIT_R, 0, 0],
  },
};

let mode = 'seasons';
let playing = false;
let tilted = false;

// Cinematic eclipse sweep: t runs from -2.2 days up to 0 (exact alignment),
// slowing down as the discs start to overlap — like a slow-motion replay.
let eclipseAnim = null; // { center, t } | null

function startEclipseAnim(center) {
  tilted = false;
  playing = false;
  playBtn.textContent = t('play');
  eclipseAnim = { center, t: -2.2 };
  const L = LUNAR_MONTH_DAYS;
  slider.value = (((center - 2.2) % L) + L) % L;
  update();
}

function setMode(next) {
  mode = next;
  playing = false;
  eclipseAnim = null;
  const cfg = MODE_CONFIG[mode];
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  Object.assign(slider, cfg.slider);
  slider.value = cfg.slider.value;
  camera.position.set(...cfg.camera);
  controls.target.set(...cfg.target);

  earthOrbitLine.visible = mode === 'seasons';
  markerObjects.forEach((m) => (m.label.visible = mode === 'seasons'));
  const moonVisible = mode === 'phases' || mode === 'eclipse';
  moonOrbitLine.visible = moonVisible;
  moonPivot.visible = moonVisible;
  moonInset.hidden = mode !== 'phases';
  pin.visible = mode === 'daynight';
  earthShadow.visible = mode === 'eclipse';
  eclipseExtras.hidden = mode !== 'eclipse';
  eclipseInset.hidden = mode !== 'eclipse';
  if (mode !== 'eclipse') {
    moonOrbitTilt.rotation.z = 0;
    moonShadow.visible = false;
    eclipseSpot.visible = false;
    moonMat.color.set(0xffffff);
    sunLight.intensity = SUN_INTENSITY;
    ambient.intensity = AMBIENT_INTENSITY;
  }

  if (mode !== 'seasons') earthGroup.position.copy(EARTH_POS_FIXED);
  refreshTexts();
  update();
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

// "View from Earth" inset for eclipse mode. Near new moon: the Sun's disc with
// the Moon sliding across it, sky darkening for real only close to totality,
// corona flaring out at 100%. Near full moon: the Moon creeping through the
// umbra and turning copper-red. Offsets are the real angular offsets from the
// light-curve math, so the inset and the 3D scene always agree.
function drawEclipseInset(v, obs, imm) {
  const ctx = eclipseCanvas.getContext('2d');
  const W = eclipseCanvas.width;
  const H = eclipseCanvas.height;
  const cx = W / 2;
  const cy = H / 2;
  const p = moonLocalPos(v, tilted ? DISPLAY_TILT_DEG : 0, 1);
  ctx.clearRect(0, 0, W, H);

  if (p.x < 0) {
    // --- daytime sky, solar-eclipse side ---
    // The sky barely dims until ~90% coverage, then plunges — like real life.
    const dark = obs >= 0.995 ? 1 : Math.pow(obs, 3) * 0.88;
    const mix = (a, b) => Math.round(a + (b - a) * dark);
    ctx.fillStyle = `rgb(${mix(116, 6)},${mix(186, 8)},${mix(240, 20)})`;
    ctx.fillRect(0, 0, W, H);

    const RS = 32; // sun radius in px
    if (obs > 0.96) {
      // corona — only visible when the photosphere is fully hidden
      const glow = Math.min(1, (obs - 0.96) / 0.04);
      const grad = ctx.createRadialGradient(cx, cy, RS * 0.85, cx, cy, RS * 2.3);
      grad.addColorStop(0, `rgba(255,250,235,${0.9 * glow})`);
      grad.addColorStop(0.4, `rgba(215,222,255,${0.35 * glow})`);
      grad.addColorStop(1, 'rgba(215,222,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(cx, cy, RS, 0, Math.PI * 2);
    ctx.fill();
    // moon disc at its true angular offset (in units of the sun's radius)
    const mx = cx + (p.z / SUN_ANG_R) * RS;
    const my = cy - (p.y / SUN_ANG_R) * RS;
    ctx.fillStyle = dark > 0.5 ? '#06070d' : '#161927';
    ctx.beginPath();
    ctx.arc(mx, my, RS * (MOON_DISC_R / SUN_ANG_R), 0, Math.PI * 2);
    ctx.fill();
    eclipseProgress.textContent = `${t('sunCovered')}: ${Math.round(obs * 100)}%`;
  } else {
    // --- night sky, lunar-eclipse side ---
    ctx.fillStyle = '#070a18';
    ctx.fillRect(0, 0, W, H);
    const RM = 26; // moon radius in px
    ctx.fillStyle = '#d9d9e2';
    ctx.beginPath();
    ctx.arc(cx, cy, RM, 0, Math.PI * 2);
    ctx.fill();
    // umbra disc, clipped to the moon: dark while partial, copper at totality
    // (sunlight refracted through Earth's atmosphere — the blood moon)
    const scale = RM / MOON_BODY_R;
    const ux = cx - p.z * scale;
    const uy = cy + p.y * scale;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, RM, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = `rgba(${Math.round(36 + 130 * imm)},${Math.round(12 + 32 * imm)},${Math.round(12 + 14 * imm)},0.88)`;
    ctx.beginPath();
    ctx.arc(ux, uy, RM * 2.14, 0, Math.PI * 2); // UMBRA_R / MOON_BODY_R ≈ 2.14
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(122,162,255,.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, RM, 0, Math.PI * 2);
    ctx.stroke();
    eclipseProgress.textContent = `${t('moonInShadow')}: ${Math.round(imm * 100)}%`;
  }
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
  } else if (mode === 'eclipse') {
    const angle = -(v / LUNAR_MONTH_DAYS) * Math.PI * 2 + Math.PI;
    moonPivot.rotation.y = angle;
    moonOrbitTilt.rotation.z = tilted ? THREE.MathUtils.degToRad(DISPLAY_TILT_DEG) : 0;
    const tiltNow = tilted ? DISPLAY_TILT_DEG : 0;
    const obs = solarObscuration(v, tiltNow); // fraction of the sun hidden
    const imm = lunarImmersion(v, tiltNow); // how deep the moon sits in the umbra

    // the whole scene dims as the sun gets covered — daytime goes dark
    sunLight.intensity = SUN_INTENSITY * (1 - 0.8 * obs);
    ambient.intensity = AMBIENT_INTENSITY * (1 - 0.55 * obs);

    const moonWorld = new THREE.Vector3();
    moon.getWorldPosition(moonWorld);
    const sunToMoon = moonWorld.clone().normalize(); // sun is at the origin

    // moon's shadow cone: shown around new moon so kids see it hit OR miss
    const orbitFrac = ((v % LUNAR_MONTH_DAYS) + LUNAR_MONTH_DAYS) % LUNAR_MONTH_DAYS / LUNAR_MONTH_DAYS;
    const nearNew = Math.cos(orbitFrac * Math.PI * 2) > 0.9;
    moonShadow.visible = nearNew;
    if (nearNew) {
      moonShadow.position.copy(moonWorld).addScaledVector(sunToMoon, 1.55);
      moonShadow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), sunToMoon);
    }

    // soft shadow patch creeping over earth, deepening with coverage
    eclipseSpot.visible = obs > 0.02;
    if (eclipseSpot.visible) {
      const earthToMoon = moonWorld.clone().sub(earthGroup.position).normalize();
      eclipseSpot.position.copy(earthGroup.position).addScaledVector(earthToMoon, 1.63);
      eclipseSpot.lookAt(moonWorld);
      eclipseSpot.material.opacity = 0.25 + 0.7 * obs;
      const s = 0.55 + 0.45 * obs;
      eclipseSpot.scale.set(s, s, 1);
    }

    // blood moon: smooth tint as the moon sinks into the umbra
    moonMat.color.copy(MOON_BASE).lerp(MOON_BLOOD, imm);
    btnTilt.classList.toggle('active', tilted);

    drawEclipseInset(v, obs, imm);

    const phase = phaseAt(v);
    sliderValue.textContent = `${v.toFixed(1)} / ${LUNAR_MONTH_DAYS}`;
    const aligned = Math.abs(Math.cos(orbitFrac * Math.PI * 2)) > 0.96;
    if (obs >= 0.99) {
      infoStatus.innerHTML = `<div class="eclipse-banner solar">${t('solarNow')}</div>`;
    } else if (imm >= 0.99) {
      infoStatus.innerHTML = `<div class="eclipse-banner lunar">${t('lunarNow')}</div>`;
    } else if (obs > 0.02) {
      infoStatus.innerHTML = `<div class="row"><span class="label">${t('sunCovered')}</span><strong>${Math.round(obs * 100)}%</strong></div>`;
    } else if (imm > 0.08) {
      infoStatus.innerHTML = `<div class="row"><span class="label">${t('moonInShadow')}</span><strong>${Math.round(imm * 100)}%</strong></div>`;
    } else if (tilted && aligned) {
      infoStatus.innerHTML = `<div class="eclipse-banner miss">${t('eclipseMiss')}</div>`;
    } else {
      infoStatus.innerHTML = `<div class="row"><span class="label">${t('phase')}</span><strong>${phase.emoji} ${t(phase.id)}</strong></div>`;
    }
  } else {
    spinGroup.rotation.y = spinForHour(v, VIETNAM.lon);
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
  eclipseAnim = null;
  playBtn.textContent = t('play');
  update();
});
playBtn.addEventListener('click', () => {
  eclipseAnim = null;
  playing = !playing;
  playBtn.textContent = playing ? t('pause') : t('play');
});
btnSolar.addEventListener('click', () => startEclipseAnim(0)); // sweep into new moon
btnLunar.addEventListener('click', () => startEclipseAnim(LUNAR_MONTH_DAYS / 2)); // into full moon
btnTilt.addEventListener('click', () => {
  eclipseAnim = null;
  tilted = !tilted;
  update();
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
  if (eclipseAnim) {
    // cinematic sweep: cruise in, then slow-motion as the discs overlap,
    // and hold exactly at maximum eclipse
    const v = parseFloat(slider.value);
    const depth = Math.max(solarObscuration(v, 0), lunarImmersion(v, 0));
    const speed = depth > 0.85 ? 0.12 : depth > 0.3 ? 0.3 : 0.55; // days per second
    eclipseAnim.t = Math.min(0, eclipseAnim.t + speed * dt);
    const L = LUNAR_MONTH_DAYS;
    slider.value = (((eclipseAnim.center + eclipseAnim.t) % L) + L) % L;
    if (eclipseAnim.t >= 0) eclipseAnim = null;
    update();
  } else if (playing) {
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
