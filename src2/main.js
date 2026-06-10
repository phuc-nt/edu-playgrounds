import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  SUN, PLANETS, MOON, MILKY_WAY_TEXTURE, TOUR_STOPS, QUIZ,
  orbitalAngularSpeed, rotationAngularSpeed, weightOn,
} from './data.js';
import { t, setLang, localized, onLangChange, applyTranslations } from './i18n.js';

// ---------- Renderer & post-processing ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 3000);
camera.position.set(0, 38, 78);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight), 0.75, 0.7, 0.6
);
composer.addPass(bloomPass);
composer.addPass(new OutputPass());

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'absolute';
labelRenderer.domElement.style.top = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
document.getElementById('app').appendChild(labelRenderer.domElement);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 2;
controls.maxDistance = 400;

scene.add(new THREE.AmbientLight(0xffffff, 0.25));
const sunLight = new THREE.PointLight(0xfff4e0, 2200, 0, 2);
scene.add(sunLight);

// ---------- Texture loading (with graceful fallback to flat colors) ----------
const loadingEl = document.getElementById('loading');
const manager = new THREE.LoadingManager();
manager.onLoad = () => loadingEl.classList.add('hidden');
manager.onError = (url) => console.warn('Texture failed:', url);
setTimeout(() => loadingEl.classList.add('hidden'), 8000); // never block the app
const texLoader = new THREE.TextureLoader(manager);

function colorTexture(path, body, material) {
  return texLoader.load(
    path,
    (tex) => { tex.colorSpace = THREE.SRGBColorSpace; },
    undefined,
    () => { // fallback: flat v1-style color
      material.map = null;
      material.color.set(body.color ?? 0x888888);
      material.needsUpdate = true;
    }
  );
}

// ---------- Milky Way background ----------
{
  const tex = texLoader.load(MILKY_WAY_TEXTURE, (t2) => { t2.colorSpace = THREE.SRGBColorSpace; });
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 48, 48),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, color: 0x999999 })
  );
  scene.add(sky);
}

// Extra twinkling foreground stars
{
  const n = 1500;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 300 + Math.random() * 700;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pos[i * 3 + 2] = r * Math.cos(ph);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xdde6ff, size: 1.4 })));
}

// ---------- Sun ----------
const sunMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
sunMat.map = colorTexture(SUN.texture, SUN, sunMat);
const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(SUN.displayRadius, 64, 64), sunMat);
sunMesh.userData.body = SUN;
scene.add(sunMesh);

// ---------- Labels ----------
const labels = [];
function makeLabel(body, small = false) {
  const div = document.createElement('div');
  div.className = 'planet-label' + (small ? ' small' : '');
  div.textContent = localized(body.name);
  labels.push({ div, body });
  return new CSS2DObject(div);
}
sunMesh.add(makeLabel(SUN)).position.set(0, SUN.displayRadius + 1.6, 0);

// ---------- Planets ----------
const planetMeshes = [];
const orbitLines = [];
let earthMesh = null;
let cloudsMesh = null;

for (const p of PLANETS) {
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 });
  mat.map = colorTexture(p.texture, p, mat);

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(p.displayRadius, 48, 48), mat);
  mesh.userData.body = p;
  mesh.userData.phase = Math.random() * Math.PI * 2;
  mesh.userData.orbitSpeed = orbitalAngularSpeed(p.orbitalPeriodDays);
  mesh.userData.rotSpeed = rotationAngularSpeed(p.rotationPeriodHours);

  if (p.id === 'earth') {
    earthMesh = mesh;
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    cloudMat.map = colorTexture(p.cloudsTexture, p, cloudMat);
    cloudsMesh = new THREE.Mesh(new THREE.SphereGeometry(p.displayRadius * 1.02, 48, 48), cloudMat);
    mesh.add(cloudsMesh);
    // soft blue atmosphere rim
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(p.displayRadius * 1.08, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0x3f7fff, transparent: true, opacity: 0.13, side: THREE.BackSide })
    );
    mesh.add(atmo);
  }

  if (p.hasRings) {
    const inner = p.displayRadius * 1.35;
    const outer = p.displayRadius * 2.4;
    const geo = new THREE.RingGeometry(inner, outer, 96);
    // remap UVs radially so the ring texture strip wraps correctly
    const vec = new THREE.Vector3();
    for (let i = 0; i < geo.attributes.position.count; i++) {
      vec.fromBufferAttribute(geo.attributes.position, i);
      geo.attributes.uv.setXY(i, (vec.length() - inner) / (outer - inner), 1);
    }
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false,
    });
    ringMat.map = colorTexture(p.ringTexture, { color: 0xcdb88a }, ringMat);
    const ring = new THREE.Mesh(geo, ringMat);
    ring.rotation.x = Math.PI / 2.2;
    mesh.add(ring);
  }

  const label = makeLabel(p);
  label.position.set(0, p.displayRadius + 1.2, 0);
  mesh.add(label);

  scene.add(mesh);
  planetMeshes.push(mesh);

  const pts = [];
  for (let i = 0; i <= 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * p.orbitRadius, 0, Math.sin(a) * p.orbitRadius));
  }
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x55639a, transparent: true, opacity: 0.45 })
  );
  scene.add(line);
  orbitLines.push(line);
}

// ---------- The Moon (orbits Earth, clickable) ----------
const moonMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
moonMat.map = colorTexture(MOON.texture, MOON, moonMat);
const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(MOON.displayRadius, 32, 32), moonMat);
moonMesh.userData.body = MOON;
moonMesh.userData.phase = 0;
const moonLabel = makeLabel(MOON, true);
moonLabel.position.set(0, MOON.displayRadius + 0.55, 0);
moonMesh.add(moonLabel);
scene.add(moonMesh);

// ---------- Asteroid belt (between Mars and Jupiter) ----------
const beltGroup = new THREE.Group();
{
  const count = 650;
  const rockGeo = new THREE.DodecahedronGeometry(0.07, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8a7f72, roughness: 1 });
  const belt = new THREE.InstancedMesh(rockGeo, rockMat, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  for (let i = 0; i < count; i++) {
    const radius = 27.2 + Math.random() * 3.6;
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 1.1;
    const s = 0.5 + Math.random() * 1.6;
    e.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    q.setFromEuler(e);
    m.compose(
      new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius),
      q,
      new THREE.Vector3(s, s, s)
    );
    belt.setMatrixAt(i, m);
  }
  beltGroup.add(belt);
  scene.add(beltGroup);
}

// ---------- Simulation state ----------
const state = {
  paused: false,
  speedSlider: 1.3,
  elapsedDays: 0,
  selected: null,
  showOrbits: true,
  showLabels: true,
  tourIndex: -1,
  quizIndex: 0,
  quizScore: 0,
  quizAnswered: -1,
};

function daysPerSecond() {
  return Math.pow(10, state.speedSlider) / 2;
}

// ---------- Picking ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downAt = null;
const pickables = [sunMesh, ...planetMeshes, moonMesh];

canvas.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
  downAt = null;
  if (moved > 5) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickables, false);
  if (hits.length > 0) selectBody(hits[0].object);
});

// ---------- Selection & camera follow ----------
const infoPanel = document.getElementById('info-panel');
const planetList = document.getElementById('planet-list');
let followOffset = new THREE.Vector3();

function meshById(id) {
  return pickables.find((mh) => mh.userData.body.id === id);
}

function selectBody(mesh, { openInfo = true } = {}) {
  state.selected = mesh;
  const body = mesh.userData.body;
  const r = body.displayRadius;
  followOffset = new THREE.Vector3(r * 3.2, r * 1.6, r * 3.2);
  if (openInfo) {
    renderInfoPanel(body);
    infoPanel.classList.remove('hidden');
  }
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
  document.getElementById('info-name').textContent = `${body.emoji ?? ''} ${localized(body.name)}`;
  document.getElementById('info-desc').textContent = localized(body.description);
  const table = document.getElementById('info-facts');
  table.innerHTML = '';
  for (const [key, fact] of Object.entries(body.facts ?? {})) {
    const row = table.insertRow();
    row.insertCell().textContent = t(key);
    row.insertCell().textContent = localized(fact.value) + (fact.unit ? t(fact.unit) : '');
  }
  document.getElementById('funfact-text').textContent = localized(body.funFact);
}

// ---------- Planet list (Sun, planets, Moon nested after Earth) ----------
function buildPlanetList() {
  planetList.innerHTML = '';
  const order = [sunMesh, ...planetMeshes];
  const earthIdx = order.indexOf(earthMesh);
  order.splice(earthIdx + 1, 0, moonMesh);
  for (const mesh of order) {
    const body = mesh.userData.body;
    const btn = document.createElement('button');
    btn.className = 'planet-btn' + (body.id === 'moon' ? ' indent' : '');
    btn.dataset.id = body.id;
    btn.textContent = `${body.emoji ?? '•'} ${localized(body.name)}`;
    btn.addEventListener('click', () => selectBody(mesh));
    planetList.appendChild(btn);
  }
}

// ---------- Controls ----------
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

// ---------- Guided tour ----------
const tourPanel = document.getElementById('tour-panel');
const tourDots = document.getElementById('tour-dots');

function startTour() {
  closeQuiz();
  closeWeight();
  infoPanel.classList.add('hidden');
  state.tourIndex = 0;
  tourPanel.classList.remove('hidden');
  showTourStop();
}

function endTour() {
  state.tourIndex = -1;
  tourPanel.classList.add('hidden');
  resetView();
}

function showTourStop() {
  const stop = TOUR_STOPS[state.tourIndex];
  const mesh = meshById(stop.id);
  const body = mesh.userData.body;
  selectBody(mesh, { openInfo: false });
  document.getElementById('tour-emoji').textContent = body.emoji;
  document.getElementById('tour-name').textContent = localized(body.name);
  document.getElementById('tour-text').textContent = localized(stop.text);
  document.getElementById('tour-prev').disabled = state.tourIndex === 0;
  document.getElementById('tour-next').innerHTML =
    state.tourIndex === TOUR_STOPS.length - 1 ? `${t('finish')} 🏁` : `${t('next')} ▶`;
  tourDots.innerHTML = '';
  TOUR_STOPS.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.className = 'dot' + (i === state.tourIndex ? ' on' : '');
    tourDots.appendChild(dot);
  });
}

document.getElementById('btn-tour').addEventListener('click', startTour);
document.getElementById('tour-close').addEventListener('click', endTour);
document.getElementById('tour-prev').addEventListener('click', () => {
  if (state.tourIndex > 0) { state.tourIndex--; showTourStop(); }
});
document.getElementById('tour-next').addEventListener('click', () => {
  if (state.tourIndex < TOUR_STOPS.length - 1) { state.tourIndex++; showTourStop(); }
  else endTour();
});

// ---------- Quiz ----------
const quizOverlay = document.getElementById('quiz-overlay');
const quizResult = document.getElementById('quiz-result');

function startQuiz() {
  endTourIfRunning();
  closeWeight();
  state.quizIndex = 0;
  state.quizScore = 0;
  state.quizAnswered = -1;
  quizResult.classList.add('hidden');
  quizOverlay.classList.remove('hidden');
  renderQuiz();
}

function closeQuiz() {
  quizOverlay.classList.add('hidden');
}

function endTourIfRunning() {
  if (state.tourIndex >= 0) { state.tourIndex = -1; tourPanel.classList.add('hidden'); }
}

function renderQuiz() {
  const item = QUIZ[state.quizIndex];
  document.getElementById('quiz-progress').textContent =
    `${t('question')} ${state.quizIndex + 1}/${QUIZ.length} • ⭐ ${state.quizScore}`;
  document.getElementById('quiz-question').textContent = localized(item.q);
  const optsEl = document.getElementById('quiz-options');
  optsEl.innerHTML = '';
  item.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.textContent = localized(opt);
    if (state.quizAnswered >= 0) {
      btn.disabled = true;
      if (i === item.answer) btn.classList.add('correct');
      else if (i === state.quizAnswered) btn.classList.add('wrong');
    } else {
      btn.addEventListener('click', () => answerQuiz(i));
    }
    optsEl.appendChild(btn);
  });
  const feedback = document.getElementById('quiz-feedback');
  const nextBtn = document.getElementById('quiz-next');
  if (state.quizAnswered >= 0) {
    const ok = state.quizAnswered === item.answer;
    feedback.textContent = `${ok ? t('correct') : t('incorrect')} ${localized(item.explain)}`;
    feedback.className = ok ? 'ok' : 'bad';
    nextBtn.classList.remove('hidden');
    nextBtn.textContent = state.quizIndex === QUIZ.length - 1 ? `${t('finish')} 🏁` : t('nextQuestion');
  } else {
    feedback.textContent = '';
    nextBtn.classList.add('hidden');
  }
}

function answerQuiz(i) {
  state.quizAnswered = i;
  if (i === QUIZ[state.quizIndex].answer) state.quizScore++;
  renderQuiz();
}

function showQuizResult() {
  quizResult.classList.remove('hidden');
  const s = state.quizScore;
  const total = QUIZ.length;
  document.getElementById('quiz-medal').textContent = s >= 9 ? '🏆' : s >= 7 ? '🥇' : s >= 5 ? '🥈' : '🎖️';
  document.getElementById('quiz-score').textContent = t('quizScore', { score: s, total });
  document.getElementById('quiz-comment').textContent =
    s >= 9 ? t('quizGreat') : s >= 5 ? t('quizGood') : t('quizTryAgain');
}

document.getElementById('btn-quiz').addEventListener('click', startQuiz);
document.getElementById('quiz-close').addEventListener('click', closeQuiz);
document.getElementById('quiz-next').addEventListener('click', () => {
  if (state.quizIndex < QUIZ.length - 1) {
    state.quizIndex++;
    state.quizAnswered = -1;
    renderQuiz();
  } else {
    showQuizResult();
  }
});
document.getElementById('quiz-retry').addEventListener('click', startQuiz);

// ---------- Space weight calculator ----------
const weightPanel = document.getElementById('weight-panel');
const weightInput = document.getElementById('weight-input');

function openWeight() {
  endTourIfRunning();
  closeQuiz();
  infoPanel.classList.add('hidden');
  weightPanel.classList.remove('hidden');
  renderWeights();
}

function closeWeight() {
  weightPanel.classList.add('hidden');
}

function renderWeights() {
  const kg = Math.min(500, Math.max(1, parseFloat(weightInput.value) || 30));
  const bodies = [MOON, ...PLANETS, SUN];
  const el = document.getElementById('weight-results');
  el.innerHTML = '';
  for (const b of bodies) {
    const row = document.createElement('div');
    row.className = 'weight-row' + (b.id === 'earth' ? ' earth' : '');
    const name = document.createElement('span');
    name.textContent = `${b.emoji} ${localized(b.name)}`;
    const val = document.createElement('strong');
    val.textContent = `${weightOn(kg, b.gravity)} kg`;
    row.append(name, val);
    el.appendChild(row);
  }
  document.getElementById('weight-fun').textContent = t('weightFun');
}

document.getElementById('btn-weight').addEventListener('click', openWeight);
document.getElementById('weight-close').addEventListener('click', closeWeight);
weightInput.addEventListener('input', renderWeights);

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
    if (!infoPanel.classList.contains('hidden')) renderInfoPanel(state.selected.userData.body);
    document.querySelector(`.planet-btn[data-id="${state.selected.userData.body.id}"]`)?.classList.add('selected');
  }
  if (state.tourIndex >= 0) showTourStop();
  if (!quizOverlay.classList.contains('hidden') && quizResult.classList.contains('hidden')) renderQuiz();
  if (!quizResult.classList.contains('hidden')) showQuizResult();
  if (!weightPanel.classList.contains('hidden')) renderWeights();
});

// ---------- Animation loop ----------
const clock = new THREE.Clock();
const moonOrbitSpeed = orbitalAngularSpeed(MOON.orbitalPeriodDays);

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

  // Moon around Earth (slightly tilted orbit so it doesn't hide behind Earth)
  const ma = moonOrbitSpeed * state.elapsedDays;
  moonMesh.position.set(
    earthMesh.position.x + Math.cos(ma) * MOON.orbitRadius,
    Math.sin(ma) * 0.45,
    earthMesh.position.z + Math.sin(ma) * MOON.orbitRadius
  );
  moonMesh.rotation.y = ma; // tidally locked

  if (cloudsMesh) cloudsMesh.rotation.y += dt * 0.02;
  sunMesh.rotation.y += dt * 0.02;
  beltGroup.rotation.y += (state.paused ? 0 : dt * daysPerSecond() * orbitalAngularSpeed(1700));

  if (state.selected) {
    const target = state.selected.position;
    controls.target.lerp(target, 0.14);
    const desired = target.clone().add(followOffset);
    camera.position.lerp(desired, 0.07);
  }

  controls.update();
  composer.render();
  labelRenderer.render(scene, camera);
}

// ---------- Resize ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Init ----------
setLang('vi');
updateSpeedReadout();
animate();
