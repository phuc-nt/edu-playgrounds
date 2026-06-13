import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { mountLangSwitch } from '@edu-playgrounds/shared';
import {
  PLACES, julianDate, lstDeg, equatorialToHorizontal, isAboveHorizon,
  raDecToVector, magnitudeToSize, colorIndexRGB, DEG,
} from './data.js';
import { i18n } from './i18n.js';

const { t } = i18n;
const SPHERE_R = 100; // radius of the celestial sphere in scene units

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
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 400);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;

// The whole sky lives under skyGroup; we rotate skyGroup to orient the sphere
// for the observer (sky mode) or leave it identity (sphere mode).
const skyGroup = new THREE.Group();
scene.add(skyGroup);

// ---------- data ----------
let STARS = []; // [hip, raDeg, decDeg, mag, ci, proper]
let CONS = []; // [{ iau, english, native, lines: [[hip,...]] }]
const hipIndex = new Map(); // hip -> star array index

let starPoints = null;
let starColorAttr = null;
const baseColors = []; // {r,g,b} per star, for horizon dimming
const starVecs = []; // unit vectors (RA/Dec) per star

// faint background sphere so the sky isn't pure black
const bgSphere = new THREE.Mesh(
  new THREE.SphereGeometry(SPHERE_R * 1.4, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0x060912, side: THREE.BackSide }),
);
scene.add(bgSphere);

// ---------- constellation lines + labels ----------
const conLineGroup = new THREE.Group();
skyGroup.add(conLineGroup);
const conLabelGroup = new THREE.Group();
skyGroup.add(conLabelGroup);
const starLabelGroup = new THREE.Group();
skyGroup.add(starLabelGroup);

// horizon ring + compass (sky mode only)
const horizon = new THREE.Mesh(
  new THREE.RingGeometry(SPHERE_R * 0.992, SPHERE_R * 1.01, 96),
  new THREE.MeshBasicMaterial({ color: 0x2a3566, side: THREE.DoubleSide, transparent: true, opacity: 0.6 }),
);
horizon.rotation.x = Math.PI / 2;
scene.add(horizon);

const compassGroup = new THREE.Group();
scene.add(compassGroup);
const COMPASS = [
  { key: 'north', az: 0 }, { key: 'east', az: 90 },
  { key: 'south', az: 180 }, { key: 'west', az: 270 },
];
const compassLabels = COMPASS.map((c) => {
  const el = document.createElement('div');
  el.className = 'con-label';
  const obj = new CSS2DObject(el);
  // azimuth measured from north (−Z) toward east (+X)
  const a = c.az * DEG;
  obj.position.set(Math.sin(a) * SPHERE_R * 0.96, 1, -Math.cos(a) * SPHERE_R * 0.96);
  compassGroup.add(obj);
  return { ...c, el };
});

// ---------- build the star cloud once data loads ----------
function buildStars() {
  const n = STARS.length;
  const positions = new Float32Array(n * 3);
  const colors = new Float32Array(n * 3);
  const sizes = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const s = STARS[i];
    const v = raDecToVector(s[1], s[2]);
    starVecs.push(v);
    positions[i * 3] = v.x * SPHERE_R;
    positions[i * 3 + 1] = v.y * SPHERE_R;
    positions[i * 3 + 2] = v.z * SPHERE_R;
    const c = colorIndexRGB(s[4]);
    baseColors.push(c);
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
    sizes[i] = magnitudeToSize(s[3], 2.4);
    if (s[0]) hipIndex.set(s[0], i);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  starColorAttr = geo.getAttribute('color');

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uScale: { value: window.innerHeight / 2 } },
    vertexShader: `
      attribute float size;
      varying vec3 vColor;
      uniform float uScale;
      void main() {
        vColor = color;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = size * (uScale / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor;
      void main() {
        vec2 d = gl_PointCoord - vec2(0.5);
        float r = length(d);
        if (r > 0.5) discard;
        float a = smoothstep(0.5, 0.0, r);
        gl_FragColor = vec4(vColor, a);
      }`,
    vertexColors: true,
  });
  starPoints = new THREE.Points(geo, mat);
  skyGroup.add(starPoints);
}

// labels for the brightest named stars
const NAMED_LABEL_MAG = 1.6;
function buildStarLabels() {
  for (let i = 0; i < STARS.length; i++) {
    const s = STARS[i];
    if (!s[5] || s[3] > NAMED_LABEL_MAG) continue;
    const el = document.createElement('div');
    el.className = 'star-label';
    el.textContent = s[5];
    const obj = new CSS2DObject(el);
    const v = starVecs[i];
    obj.position.set(v.x * SPHERE_R, v.y * SPHERE_R, v.z * SPHERE_R);
    obj.userData.starIndex = i;
    starLabelGroup.add(obj);
  }
}

function buildConstellations() {
  const lineMat = new THREE.LineBasicMaterial({ color: 0x5f7adf, transparent: true, opacity: 0.5 });
  for (const con of CONS) {
    const group = new THREE.Group();
    group.userData.iau = con.iau;
    const pts = [];
    let cx = 0, cy = 0, cz = 0, cn = 0;
    for (const seg of con.lines) {
      const segPts = [];
      for (const hip of seg) {
        const idx = hipIndex.get(hip);
        if (idx == null) continue;
        const v = starVecs[idx];
        segPts.push(new THREE.Vector3(v.x * SPHERE_R, v.y * SPHERE_R, v.z * SPHERE_R));
        cx += v.x; cy += v.y; cz += v.z; cn++;
      }
      for (let i = 0; i + 1 < segPts.length; i++) {
        pts.push(segPts[i], segPts[i + 1]);
      }
    }
    if (pts.length) {
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      group.add(new THREE.LineSegments(geo, lineMat.clone()));
    }
    // centroid label
    if (cn) {
      const el = document.createElement('div');
      el.className = 'con-label';
      el.dataset.iau = con.iau;
      const obj = new CSS2DObject(el);
      const len = Math.hypot(cx, cy, cz) || 1;
      obj.position.set((cx / len) * SPHERE_R * 0.9, (cy / len) * SPHERE_R * 0.9, (cz / len) * SPHERE_R * 0.9);
      obj.userData.iau = con.iau;
      conLabelGroup.add(obj);
    }
    conLineGroup.add(group);
  }
}

// ---------- UI ----------
const slider = document.getElementById('time-slider');
const sliderLabel = document.getElementById('slider-label');
const sliderValue = document.getElementById('slider-value');
const playBtn = document.getElementById('play-btn');
const hintEl = document.getElementById('hint');
const infoStatus = document.getElementById('info-status');
const infoWhy = document.getElementById('info-why');
const placeBox = document.getElementById('place-box');
const placeSelect = document.getElementById('place-select');
const placeLabel = document.getElementById('place-label');
const tourList = document.getElementById('tour-list');

for (const p of PLACES) {
  const opt = document.createElement('option');
  opt.value = p.id;
  placeSelect.appendChild(opt);
}

const MODE_CONFIG = {
  sky: { hintKey: 'skyHint', whyKey: 'skyWhy', labelKey: 'timeLabel', playRate: 0.6 },
  sphere: { hintKey: 'sphereHint', whyKey: 'sphereWhy', labelKey: 'timeLabel', playRate: 0.6 },
  tour: { hintKey: 'tourHint', whyKey: 'tourWhy', labelKey: 'timeLabel', playRate: 0 },
};

let mode = 'sky';
let playing = false;
let place = PLACES[0];
let selectedCon = null;
const DOY = 172; // fixed day of year (we vary the hour); June solstice evening

function currentLst() {
  const hour = parseFloat(slider.value);
  const jd = julianDate(2026, 6, 21, ((hour - place.lon / 15) + 48) % 24);
  return lstDeg(jd, place.lon);
}

// In sky mode we orient skyGroup so the observer's local sky maps onto the
// scene: +Y = zenith, −Z = north horizon. The rotation is the inverse of the
// equatorial→horizontal transform, applied as two rotations (LST about the
// pole, then tilt by colatitude).
function orientSky() {
  const lst = currentLst();
  if (mode === 'sky') {
    skyGroup.rotation.set(0, 0, 0);
    // rotate by hour angle of the meridian, then tilt the pole to the latitude
    skyGroup.rotateZ((90 - place.lat) * DEG); // tilt pole down to altitude = latitude
    skyGroup.rotateY(-lst * DEG - Math.PI / 2); // spin to the right sidereal time
  } else {
    skyGroup.rotation.set(0, -lst * DEG, 0); // gentle spin only
  }
}

// ---------- modes ----------
function setMode(next) {
  mode = next;
  playing = false;
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  placeBox.hidden = mode !== 'sky';
  tourList.hidden = mode !== 'tour';
  horizon.visible = mode === 'sky';
  compassGroup.visible = mode === 'sky';
  conLabelGroup.visible = mode !== 'sky';
  selectedCon = null;
  highlightConstellation(null);

  if (mode === 'sky') {
    camera.fov = 75; // wide immersive field, as if lying on your back
    camera.position.set(0, 0, 0.01); // stand at the center of the sky dome
    controls.target.set(0, 9, -6); // look up toward the south-ish sky
    controls.maxDistance = 0.5;
    controls.minDistance = 0.01;
  } else {
    camera.fov = 55;
    camera.position.set(0, 30, 150);
    controls.target.set(0, 0, 0);
    controls.maxDistance = 260;
    controls.minDistance = 20;
  }
  camera.updateProjectionMatrix();
  refreshTexts();
  update();
}

function highlightConstellation(iau) {
  conLineGroup.children.forEach((g) => {
    const on = iau == null || g.userData.iau === iau;
    g.children.forEach((c) => { c.material.opacity = iau == null ? 0.5 : (on ? 0.95 : 0.08); });
  });
  conLabelGroup.children.forEach((o) => {
    o.element.style.opacity = iau == null || o.userData.iau === iau ? '1' : '0.25';
  });
  document.querySelectorAll('#tour-list button').forEach((b) => b.classList.toggle('active', b.dataset.iau === iau));
}

function flyToConstellation(con) {
  selectedCon = con.iau;
  highlightConstellation(con.iau);
  // aim the camera at the constellation centroid
  let cx = 0, cy = 0, cz = 0, cn = 0;
  for (const seg of con.lines) for (const hip of seg) {
    const idx = hipIndex.get(hip);
    if (idx == null) continue;
    const v = starVecs[idx];
    cx += v.x; cy += v.y; cz += v.z; cn++;
  }
  if (!cn) return;
  const len = Math.hypot(cx, cy, cz) || 1;
  const dir = new THREE.Vector3(cx / len, cy / len, cz / len);
  camera.position.copy(dir.clone().multiplyScalar(SPHERE_R * 0.45));
  camera.position.y += 8;
  controls.target.copy(dir.multiplyScalar(SPHERE_R));
  renderConInfo(con);
}

function buildTourList() {
  tourList.innerHTML = '';
  for (const con of CONS) {
    const btn = document.createElement('button');
    btn.dataset.iau = con.iau;
    btn.textContent = t(con.iau);
    btn.addEventListener('click', () => flyToConstellation(con));
    tourList.appendChild(btn);
  }
}

// ---------- per-frame update ----------
function update() {
  orientSky();

  if (mode === 'sky') {
    // count stars above the horizon and find the brightest visible
    const lst = currentLst();
    let visible = 0;
    let best = null;
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const { alt } = equatorialToHorizontal(s[1], s[2], place.lat, lst);
      const up = isAboveHorizon(alt);
      // dim sub-horizon stars instead of removing them (keeps the cloud whole)
      const f = up ? 1 : 0.06;
      const c = baseColors[i];
      starColorAttr.setXYZ(i, c.r * f, c.g * f, c.b * f);
      if (up) {
        visible++;
        if (s[5] && (!best || s[3] < best.mag)) best = { name: s[5], mag: s[3], alt };
      }
    }
    starColorAttr.needsUpdate = true;
    // hide star labels for stars below the horizon
    starLabelGroup.children.forEach((o) => {
      const s = STARS[o.userData.starIndex];
      const { alt } = equatorialToHorizontal(s[1], s[2], place.lat, lst);
      o.element.style.display = isAboveHorizon(alt) ? '' : 'none';
    });

    const hh = Math.floor(parseFloat(slider.value)).toString().padStart(2, '0');
    const mm = Math.floor((parseFloat(slider.value) % 1) * 60).toString().padStart(2, '0');
    sliderValue.textContent = `${hh}:${mm}`;
    infoStatus.innerHTML = `
      <div class="big">${t(place.id)} · ${place.lat.toFixed(0)}°</div>
      <div class="row"><span class="label">${t('visibleStars')}</span><strong>${visible}</strong></div>
      ${best ? `<div class="row"><span class="label">${t('brightest')}</span><strong>${best.name}</strong></div>` : ''}`;
  } else {
    // sphere / tour: full brightness, no horizon culling
    if (starColorAttr) {
      for (let i = 0; i < STARS.length; i++) {
        const c = baseColors[i];
        starColorAttr.setXYZ(i, c.r, c.g, c.b);
      }
      starColorAttr.needsUpdate = true;
    }
    starLabelGroup.children.forEach((o) => { o.element.style.display = ''; });
    const hh = Math.floor(parseFloat(slider.value)).toString().padStart(2, '0');
    sliderValue.textContent = `${hh}:00`;
    if (mode === 'tour' && selectedCon) {
      const con = CONS.find((c) => c.iau === selectedCon);
      if (con) renderConInfo(con);
    } else if (mode === 'sphere') {
      infoStatus.innerHTML = `<div class="big">${STARS.length} ${t('visibleStars').toLowerCase()}</div>`;
    } else {
      infoStatus.innerHTML = `<div class="big">${t('modeTour')}</div>`;
    }
  }
}

function renderConInfo(con) {
  // count member stars we actually drew, and find the brightest
  const hips = new Set();
  for (const seg of con.lines) for (const h of seg) hips.add(h);
  let best = null;
  for (const h of hips) {
    const idx = hipIndex.get(h);
    if (idx == null) continue;
    const s = STARS[idx];
    if (s[5] && (!best || s[3] < best.mag)) best = { name: s[5], mag: s[3] };
  }
  infoStatus.innerHTML = `
    <div class="big">${t(con.iau)}</div>
    ${best ? `<div class="row"><span class="label">${t('brightest')}</span><strong>${best.name}</strong></div>` : ''}`;
}

function refreshTexts() {
  const cfg = MODE_CONFIG[mode];
  i18n.apply();
  sliderLabel.textContent = t(cfg.labelKey);
  hintEl.textContent = t(cfg.hintKey);
  infoWhy.textContent = t(cfg.whyKey);
  playBtn.textContent = playing ? t('pause') : t('play');
  placeLabel.textContent = t('placeLabel');
  for (const opt of placeSelect.options) opt.textContent = t(opt.value);
  compassLabels.forEach((c) => { c.el.textContent = t(c.key); });
  if (CONS.length) buildTourList();
}

// ---------- wiring ----------
document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
slider.addEventListener('input', () => { playing = false; playBtn.textContent = t('play'); update(); });
playBtn.addEventListener('click', () => { playing = !playing; playBtn.textContent = playing ? t('pause') : t('play'); });
placeSelect.addEventListener('change', () => {
  place = PLACES.find((p) => p.id === placeSelect.value) || PLACES[0];
  update();
});
mountLangSwitch(i18n);
i18n.onChange(() => { refreshTexts(); update(); });

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
  if (starPoints) starPoints.material.uniforms.uScale.value = window.innerHeight / 2;
});

// ---------- loop ----------
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  if (playing) {
    let v = parseFloat(slider.value) + MODE_CONFIG[mode].playRate * dt;
    const max = parseFloat(slider.max);
    if (v > max) v -= max;
    slider.value = v;
    update();
  }
  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

// ---------- load data, then start ----------
Promise.all([
  fetch('./data/stars.json').then((r) => r.json()),
  fetch('./data/constellations.json').then((r) => r.json()),
]).then(([stars, cons]) => {
  STARS = stars;
  CONS = cons;
  buildStars();
  buildStarLabels();
  buildConstellations();
  buildTourList();
  setMode('sky');
  refreshTexts();
  animate();
}).catch((err) => {
  infoStatus.innerHTML = `<div class="big">⚠️ ${err.message}</div>`;
  animate();
});
