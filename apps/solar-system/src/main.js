import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { SUN, PLANETS, orbitalAngularSpeed, rotationAngularSpeed } from './planets.js';
import { t, setLang, getLang, localized, onLangChange, applyTranslations } from './i18n.js';

// ---------- Scene setup ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
document.getElementById('app').appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 38, 78);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 3;
controls.maxDistance = 300;

scene.add(new THREE.AmbientLight(0xffffff, 0.18));
const sunLight = new THREE.PointLight(0xffffff, 1400, 0, 2);
scene.add(sunLight);

// ---------- Starfield ----------
{
  const starCount = 3000;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 600 + Math.random() * 600;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xbfcaf0, size: 1.1, sizeAttenuation: true });
  scene.add(new THREE.Points(geo, mat));
}

// ---------- Sun ----------
const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(SUN.displayRadius, 48, 48),
  new THREE.MeshBasicMaterial({ color: SUN.color })
);
sunMesh.userData.body = SUN;
scene.add(sunMesh);

const sunGlow = new THREE.Mesh(
  new THREE.SphereGeometry(SUN.displayRadius * 1.25, 48, 48),
  new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.18, side: THREE.BackSide })
);
scene.add(sunGlow);

// ---------- Planets ----------
const planetMeshes = [];
const orbitLines = [];
const labels = [];

function makeLabel(body) {
  const div = document.createElement('div');
  div.className = 'planet-label';
  div.textContent = localized(body.name);
  const label = new CSS2DObject(div);
  labels.push({ div, body });
  return label;
}

sunMesh.add(makeLabel(SUN)).position.set(0, SUN.displayRadius + 1.4, 0);

for (const p of PLANETS) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(p.displayRadius, 36, 36),
    new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.85, metalness: 0.05 })
  );
  mesh.userData.body = p;
  mesh.userData.phase = Math.random() * Math.PI * 2;
  mesh.userData.orbitSpeed = orbitalAngularSpeed(p.orbitalPeriodDays);
  mesh.userData.rotSpeed = rotationAngularSpeed(p.rotationPeriodHours);

  if (p.hasRings) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(p.displayRadius * 1.4, p.displayRadius * 2.3, 64),
      new THREE.MeshBasicMaterial({ color: 0xcdb88a, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
    );
    ring.rotation.x = Math.PI / 2.4;
    mesh.add(ring);
  }

  const label = makeLabel(p);
  label.position.set(0, p.displayRadius + 1.1, 0);
  mesh.add(label);

  scene.add(mesh);
  planetMeshes.push(mesh);

  // Orbit line
  const pts = [];
  for (let i = 0; i <= 128; i++) {
    const a = (i / 128) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * p.orbitRadius, 0, Math.sin(a) * p.orbitRadius));
  }
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x44507a, transparent: true, opacity: 0.6 })
  );
  scene.add(line);
  orbitLines.push(line);
}

// ---------- Simulation state ----------
const state = {
  paused: false,
  // slider value 0..3 maps to days/second exponentially: 10^v - bit shifted so 0 => 0.5
  speedSlider: 1.3,
  elapsedDays: 0,
  selected: null, // mesh being followed, or null
  showOrbits: true,
  showLabels: true,
};

function daysPerSecond() {
  return Math.pow(10, state.speedSlider) / 2; // slider 1.3 => ~10 days/s
}

// ---------- Interaction: picking ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = null;

canvas.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
  downAt = null;
  if (moved > 5) return; // it was a drag, not a click
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([sunMesh, ...planetMeshes], false);
  if (hits.length > 0) selectBody(hits[0].object);
});

// ---------- Selection & camera follow ----------
const infoPanel = document.getElementById('info-panel');
const planetList = document.getElementById('planet-list');
let followOffset = new THREE.Vector3();

function selectBody(mesh) {
  state.selected = mesh;
  const body = mesh.userData.body;
  // Position camera at a distance proportional to body size
  const r = body.displayRadius;
  followOffset = new THREE.Vector3(r * 3.2, r * 1.8, r * 3.2);
  renderInfoPanel(body);
  infoPanel.classList.remove('hidden');
  document.querySelectorAll('.planet-btn').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.id === body.id);
  });
}

function clearSelection() {
  state.selected = null;
  infoPanel.classList.add('hidden');
  document.querySelectorAll('.planet-btn').forEach((b) => b.classList.remove('selected'));
}

function resetView() {
  clearSelection();
  controls.target.set(0, 0, 0);
  camera.position.set(0, 38, 78);
}

function renderInfoPanel(body) {
  document.getElementById('info-name').textContent = localized(body.name);
  document.getElementById('info-desc').textContent = localized(body.description);
  const table = document.getElementById('info-facts');
  table.innerHTML = '';
  for (const [key, fact] of Object.entries(body.facts)) {
    const row = table.insertRow();
    row.insertCell().textContent = t(key);
    const val = localized(fact.value) + (fact.unit ? t(fact.unit) : '');
    row.insertCell().textContent = val;
  }
}

// ---------- UI: planet list ----------
function buildPlanetList() {
  planetList.innerHTML = '';
  for (const mesh of [sunMesh, ...planetMeshes]) {
    const body = mesh.userData.body;
    const btn = document.createElement('button');
    btn.className = 'planet-btn';
    btn.dataset.id = body.id;
    const dot = document.createElement('span');
    dot.className = 'planet-dot';
    dot.style.background = '#' + body.color.toString(16).padStart(6, '0');
    btn.appendChild(dot);
    btn.appendChild(document.createTextNode(localized(body.name)));
    btn.addEventListener('click', () => selectBody(mesh));
    planetList.appendChild(btn);
  }
}

// ---------- UI: controls ----------
const speedInput = document.getElementById('speed');
const speedValue = document.getElementById('speed-value');
const btnPause = document.getElementById('btn-pause');
const btnOrbits = document.getElementById('btn-orbits');
const btnLabels = document.getElementById('btn-labels');

function updateSpeedReadout() {
  const dps = daysPerSecond();
  speedValue.textContent = dps >= 1 ? `${Math.round(dps)} d/s` : `${dps.toFixed(1)} d/s`;
}

speedInput.addEventListener('input', () => {
  state.speedSlider = parseFloat(speedInput.value);
  updateSpeedReadout();
});

btnPause.addEventListener('click', () => {
  state.paused = !state.paused;
  btnPause.textContent = state.paused ? t('resume') : t('pause');
  btnPause.classList.toggle('toggled', state.paused);
});

btnOrbits.addEventListener('click', () => {
  state.showOrbits = !state.showOrbits;
  orbitLines.forEach((l) => (l.visible = state.showOrbits));
  btnOrbits.classList.toggle('toggled', state.showOrbits);
});

btnLabels.addEventListener('click', () => {
  state.showLabels = !state.showLabels;
  labels.forEach(({ div }) => (div.style.display = state.showLabels ? '' : 'none'));
  btnLabels.classList.toggle('toggled', state.showLabels);
});

document.getElementById('info-close').addEventListener('click', clearSelection);
document.getElementById('btn-reset-view').addEventListener('click', resetView);

// ---------- Language ----------
document.getElementById('lang-vi').addEventListener('click', () => setLang('vi'));
document.getElementById('lang-en').addEventListener('click', () => setLang('en'));

onLangChange((lang) => {
  document.documentElement.lang = lang;
  document.getElementById('lang-vi').classList.toggle('active', lang === 'vi');
  document.getElementById('lang-en').classList.toggle('active', lang === 'en');
  applyTranslations();
  btnPause.textContent = state.paused ? t('resume') : t('pause');
  labels.forEach(({ div, body }) => (div.textContent = localized(body.name)));
  buildPlanetList();
  if (state.selected) {
    renderInfoPanel(state.selected.userData.body);
    document.querySelector(`.planet-btn[data-id="${state.selected.userData.body.id}"]`)?.classList.add('selected');
  }
});

// ---------- Animation loop ----------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);

  if (!state.paused) {
    state.elapsedDays += dt * daysPerSecond();
  }

  for (const mesh of planetMeshes) {
    const { body, phase, orbitSpeed, rotSpeed } = mesh.userData;
    const angle = phase + orbitSpeed * state.elapsedDays;
    mesh.position.set(Math.cos(angle) * body.orbitRadius, 0, Math.sin(angle) * body.orbitRadius);
    mesh.rotation.y = rotSpeed * state.elapsedDays;
  }
  sunMesh.rotation.y += dt * 0.05;
  sunGlow.position.copy(sunMesh.position);

  if (state.selected) {
    const target = state.selected.position;
    controls.target.lerp(target, 0.12);
    const desired = target.clone().add(followOffset);
    camera.position.lerp(desired, 0.06);
  }

  controls.update();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

// ---------- Resize ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Init ----------
setLang('vi');
updateSpeedReadout();
animate();
