// Stellar astrophysics — pure math for the star life-cycle app. No DOM, no
// Three.js: every function here is unit-testable. Units are SOLAR unless noted
// (mass in M☉, luminosity in L☉, radius in R☉, temperature in kelvin).

export const SUN_TEMP_K = 5772; // the Sun's effective surface temperature
export const SUN_LIFETIME_GYR = 10; // main-sequence lifetime of a 1 M☉ star

// Mass range the app lets you explore, in solar masses. Below ~0.08 a body
// can't fuse hydrogen (brown dwarf); above ~150 stars are unstable.
export const MIN_MASS = 0.1;
export const MAX_MASS = 50;

// --- main-sequence scaling laws (textbook power laws) ---

// Luminosity rises steeply with mass: L ∝ M^3.5 over most of the range.
export function luminosity(mass) {
  return Math.pow(mass, 3.5);
}

// Main-sequence radius: R ∝ M^0.8 is a good rough fit for dwarfs.
export function msRadius(mass) {
  return Math.pow(mass, 0.8);
}

// Effective temperature from luminosity and radius via Stefan–Boltzmann:
// L ∝ R²·T⁴  →  T = T☉ · (L / R²)^(1/4).
export function temperature(mass) {
  const L = luminosity(mass);
  const R = msRadius(mass);
  return SUN_TEMP_K * Math.pow(L / (R * R), 0.25);
}

// Main-sequence lifetime: fuel ∝ M but burn rate ∝ L ∝ M^3.5, so
// t ∝ M / L = M^-2.5. Anchored to the Sun's ~10 Gyr.
export function lifetimeGyr(mass) {
  return SUN_LIFETIME_GYR * Math.pow(mass, -2.5);
}

// Human-friendly lifetime string (Gyr / Myr).
export function lifetimeLabel(mass) {
  const gyr = lifetimeGyr(mass);
  if (gyr >= 1) return { value: gyr, unit: 'Gyr' };
  return { value: gyr * 1000, unit: 'Myr' };
}

// --- spectral classification (the O B A F G K M sequence) ---

// Boundaries in kelvin (hot → cool). Returns the class letter for a temperature.
export const SPECTRAL_CLASSES = [
  { cls: 'O', minK: 30000, color: 0x9bb0ff },
  { cls: 'B', minK: 10000, color: 0xaabfff },
  { cls: 'A', minK: 7500, color: 0xcad7ff },
  { cls: 'F', minK: 6000, color: 0xf8f7ff },
  { cls: 'G', minK: 5200, color: 0xfff4e8 },
  { cls: 'K', minK: 3700, color: 0xffd2a1 },
  { cls: 'M', minK: 0, color: 0xffb56c },
];

export function spectralClass(tempK) {
  for (const s of SPECTRAL_CLASSES) {
    if (tempK >= s.minK) return s.cls;
  }
  return 'M';
}

// --- blackbody color (used for the 3D star material) ---

// Approximate RGB (0..1) of a blackbody at temperature T (kelvin), following
// Tanner Helland's widely-used fit, clamped to the visible 1000–40000 K range.
export function blackbodyRGB(tempK) {
  const t = Math.max(1000, Math.min(40000, tempK)) / 100;
  let r, g, b;

  if (t <= 66) {
    r = 255;
    g = 99.4708025861 * Math.log(t) - 161.1195681661;
  } else {
    r = 329.698727446 * Math.pow(t - 60, -0.1332047592);
    g = 288.1221695283 * Math.pow(t - 60, -0.0755148492);
  }
  if (t >= 66) {
    b = 255;
  } else if (t <= 19) {
    b = 0;
  } else {
    b = 138.5177312231 * Math.log(t - 10) - 305.0447927307;
  }

  const clamp = (v) => Math.max(0, Math.min(255, v)) / 255;
  return { r: clamp(r), g: clamp(g), b: clamp(b) };
}

// --- the end state: what a star becomes when it dies ---

// Remnant depends on initial mass. Thresholds are the standard textbook cuts:
// < 8 M☉ → white dwarf; 8–20 → neutron star; > 20 → black hole. (Low-mass
// stars below ~0.5 never become giants within the age of the universe, but we
// still classify their eventual white-dwarf fate.)
export const REMNANT_WHITE_DWARF = 'whiteDwarf';
export const REMNANT_NEUTRON_STAR = 'neutronStar';
export const REMNANT_BLACK_HOLE = 'blackHole';

export function remnant(mass) {
  if (mass < 8) return REMNANT_WHITE_DWARF;
  if (mass < 20) return REMNANT_NEUTRON_STAR;
  return REMNANT_BLACK_HOLE;
}

// Does the star end in a supernova? Only massive stars (≥ 8 M☉) do; lighter
// ones puff off a planetary nebula and settle as a white dwarf.
export function diesInSupernova(mass) {
  return mass >= 8;
}

// --- life-cycle stages (drives the timeline scrubber + 3D appearance) ---

// Five stages every star passes through, scaled to a 0..1 "life progress".
// Massive and low-mass stars share the same sequence; only the giant/remnant
// details differ. radiusMul/lumMul are MULTIPLIERS vs the main-sequence value
// so the 3D star can swell and shrink. absTemp, when present, OVERRIDES the
// computed temperature with a representative kelvin value — a red giant is cool
// (~3500 K) no matter how hot the star was on the main sequence.
export const STAGES = [
  { id: 'nebula', from: 0.0, to: 0.12, radiusMul: 6.0, lumMul: 0.05, absTemp: 1200 },
  { id: 'protostar', from: 0.12, to: 0.22, radiusMul: 2.5, lumMul: 0.4, absTemp: 3200 },
  { id: 'mainSequence', from: 0.22, to: 0.74, radiusMul: 1.0, lumMul: 1.0, absTemp: null },
  { id: 'giant', from: 0.74, to: 0.92, radiusMul: 40.0, lumMul: 800, absTemp: 3500 },
  { id: 'remnant', from: 0.92, to: 1.0, radiusMul: 0.02, lumMul: 0.001, absTemp: 15000 },
];

export function stageAt(progress) {
  const p = Math.max(0, Math.min(1, progress));
  for (const s of STAGES) {
    if (p < s.to) return s;
  }
  return STAGES[STAGES.length - 1];
}

// Smooth interpolation of stage values so the star morphs continuously rather
// than snapping between stages. `baseTempK` is the star's main-sequence
// temperature, used wherever a stage's absTemp is null. Returns
// { stage, radiusMul, lumMul, tempK }.
function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function appearanceAt(progress, baseTempK = SUN_TEMP_K) {
  const p = Math.max(0, Math.min(1, progress));
  const cur = stageAt(p);
  const idx = STAGES.indexOf(cur);
  const next = STAGES[Math.min(idx + 1, STAGES.length - 1)];
  const span = cur.to - cur.from || 1;
  const t = Math.max(0, Math.min(1, (p - cur.from) / span));
  const prev = STAGES[Math.max(idx - 1, 0)];
  const tempOf = (stage) => (stage.absTemp == null ? baseTempK : stage.absTemp);
  // Radius & luminosity ease TOWARD the next stage (a star swelling into a
  // giant grows smoothly). Temperature instead eases FROM the previous stage
  // into this one and then holds — a red giant stays red; it must not drift
  // toward the white-dwarf temperature while it's still a giant.
  const tempEase = Math.min(1, t / 0.3); // reach the stage temp in its first 30%
  return {
    stage: cur.id,
    radiusMul: lerp(cur.radiusMul, next.radiusMul, t * t),
    lumMul: lerp(cur.lumMul, next.lumMul, t * t),
    tempK: lerp(tempOf(prev), tempOf(cur), tempEase),
  };
}

// --- HR diagram placement ---
// The Hertzsprung–Russell diagram plots luminosity (log, up) against surface
// temperature (REVERSED: hot on the left). These map a star to 0..1 plot
// coordinates given the axis ranges the diagram draws.
export const HR_LOG_L_MIN = -4; // 10^-4 L☉ (faint white dwarfs / M dwarfs)
export const HR_LOG_L_MAX = 6; // 10^6 L☉ (luminous O stars / supergiants)
export const HR_TEMP_MIN = 2500;
export const HR_TEMP_MAX = 40000;

export function hrPlotXY(tempK, lum) {
  // x: hot (left, x=0) → cool (right, x=1); use log temperature
  const lt = Math.log10(Math.max(1, tempK));
  const x = (Math.log10(HR_TEMP_MAX) - lt) / (Math.log10(HR_TEMP_MAX) - Math.log10(HR_TEMP_MIN));
  // y: faint (bottom, y=1) → luminous (top, y=0); log luminosity
  const ll = Math.log10(Math.max(1e-6, lum));
  const y = (HR_LOG_L_MAX - ll) / (HR_LOG_L_MAX - HR_LOG_L_MIN);
  return { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
}

// A few real reference stars to scatter on the HR diagram for context.
export const REFERENCE_STARS = [
  { id: 'sun', tempK: 5772, lum: 1, mass: 1 },
  { id: 'sirius', tempK: 9940, lum: 25.4, mass: 2.06 },
  { id: 'betelgeuse', tempK: 3500, lum: 90000, mass: 16.5 },
  { id: 'proxima', tempK: 3042, lum: 0.0017, mass: 0.12 },
  { id: 'rigel', tempK: 12100, lum: 120000, mass: 21 },
];
