// Astronomy data + pure math for Earth–Moon–Sun. No DOM here — fully unit-testable.

export const AXIAL_TILT_DEG = 23.5;
export const YEAR_DAYS = 365.25;
export const LUNAR_MONTH_DAYS = 29.53;

// Day-of-year anchors (non-leap year approximations used by textbooks).
export const MARKERS = [
  { id: 'marchEquinox', day: 79, emoji: '🌸' },   // ~Mar 20
  { id: 'juneSolstice', day: 172, emoji: '☀️' },  // ~Jun 21
  { id: 'septEquinox', day: 265, emoji: '🍂' },   // ~Sep 22
  { id: 'decSolstice', day: 355, emoji: '❄️' },   // ~Dec 21
];

// Season of the NORTHERN hemisphere for a given day of year (0-365).
// Southern hemisphere is always the opposite pair.
export function northernSeason(day) {
  const d = ((day % YEAR_DAYS) + YEAR_DAYS) % YEAR_DAYS;
  if (d < 79 || d >= 355) return 'winter';
  if (d < 172) return 'spring';
  if (d < 265) return 'summer';
  return 'autumn';
}

export const OPPOSITE_SEASON = {
  spring: 'autumn',
  summer: 'winter',
  autumn: 'spring',
  winter: 'summer',
};

// Angle of Earth on its orbit for a day of year. Day 172 (June solstice) maps
// to angle 0 = position +X, where the axis (leaning toward -X in world space)
// points the northern hemisphere at the Sun.
export function orbitAngle(day) {
  return ((day - 172) / YEAR_DAYS) * Math.PI * 2;
}

// Moon phase id for a given age in days since new moon (0 .. 29.53).
export const PHASES = [
  { id: 'newMoon', emoji: '🌑' },
  { id: 'waxingCrescent', emoji: '🌒' },
  { id: 'firstQuarter', emoji: '🌓' },
  { id: 'waxingGibbous', emoji: '🌔' },
  { id: 'fullMoon', emoji: '🌕' },
  { id: 'waningGibbous', emoji: '🌖' },
  { id: 'lastQuarter', emoji: '🌗' },
  { id: 'waningCrescent', emoji: '🌘' },
];

export function phaseAt(age) {
  const a = ((age % LUNAR_MONTH_DAYS) + LUNAR_MONTH_DAYS) % LUNAR_MONTH_DAYS;
  // 8 phases; the 4 "instant" phases (new, quarters, full) get a narrow window.
  const frac = a / LUNAR_MONTH_DAYS; // 0..1
  const idx = Math.round(frac * 8) % 8;
  return PHASES[idx];
}

// Illuminated fraction of the moon disc (0 = new, 1 = full).
export function illuminatedFraction(age) {
  const frac = (age % LUNAR_MONTH_DAYS) / LUNAR_MONTH_DAYS;
  return (1 - Math.cos(frac * Math.PI * 2)) / 2;
}

// Is it daytime at a point on Earth? sunDir and pointNormal are unit vectors
// in world space; daytime when the surface normal faces the sun.
export function isDaytime(sunDir, pointNormal) {
  return sunDir.x * pointNormal.x + sunDir.y * pointNormal.y + sunDir.z * pointNormal.z > 0;
}

// Da Nang, Vietnam — the "you are here" pin for day–night mode.
export const VIETNAM = { lat: 16.07, lon: 108.22 };

const DEG = Math.PI / 180;

// Convert lat/lon (degrees) to a unit vector matching how Three.js maps an
// equirectangular texture onto a SphereGeometry: the texture center (lon 0,
// Greenwich) faces +X and longitudes increase toward -Z.
export function latLonToVector(lat, lon) {
  const latR = lat * DEG;
  const lonR = lon * DEG;
  return {
    x: Math.cos(latR) * Math.cos(lonR),
    y: Math.sin(latR),
    z: -Math.cos(latR) * Math.sin(lonR),
  };
}

// Spin angle (rotation about +Y) so that local solar time at the given
// longitude matches `hour`. The pin sits at XZ angle -lonR in the spinning
// frame and a rotation s moves it to (-lonR - s); local noon must face the
// sun, which lies at angle PI (-X) as seen from the fixed earth position.
export function spinForHour(hour, lonDeg) {
  return Math.PI - lonDeg * DEG + ((hour - 12) / 24) * Math.PI * 2;
}

// ---------- eclipses ----------

// The Moon's real orbital inclination vs the ecliptic. In the scene the Moon
// is drawn ~15x too close, so at 5° the shadows would still connect every
// month; the display tilt is exaggerated to keep the geometry honest at toy
// scale (the i18n text quotes the real 5°).
export const MOON_INCLINATION_DEG = 5.14;
export const DISPLAY_TILT_DEG = 25;

// Moon position relative to Earth, in units of the orbit radius. Age 0 puts
// the Moon between Earth and Sun (toward -X); the orbit plane is tilted about
// the Z axis so new/full moon are exactly where the tilt lifts it off the
// Sun-Earth line.
export function moonLocalPos(age, tiltDeg = 0, r = 1) {
  const a = (((age % LUNAR_MONTH_DAYS) + LUNAR_MONTH_DAYS) % LUNAR_MONTH_DAYS / LUNAR_MONTH_DAYS) * Math.PI * 2;
  const x0 = -r * Math.cos(a);
  const z0 = -r * Math.sin(a);
  const f = tiltDeg * DEG;
  return { x: x0 * Math.cos(f), y: x0 * Math.sin(f), z: z0 };
}

// 'solar' | 'lunar' | 'none'. alignR is how close (in orbit-radius units) the
// Moon must sit to the Sun–Earth line for the shadows to connect. With real
// proportions (alignR ≈ earthRadius/moonDistance ≈ 1.7/60) the real 5.14°
// tilt correctly produces NO eclipse in an ordinary month.
export function eclipseAt(age, tiltDeg = 0, alignR = 0.35) {
  const p = moonLocalPos(age, tiltDeg, 1);
  if (Math.abs(p.y) > alignR) return 'none';
  const a = (((age % LUNAR_MONTH_DAYS) + LUNAR_MONTH_DAYS) % LUNAR_MONTH_DAYS / LUNAR_MONTH_DAYS) * Math.PI * 2;
  const c = Math.cos(a);
  if (c > 0.96) return 'solar';
  if (c < -0.96) return 'lunar';
  return 'none';
}

// ---------- eclipse light curves (smooth 0..1, drive lighting + inset) ----------

// Angular sizes in orbit-radius units. The Moon disc is drawn ~20% wider than
// the Sun so totality lasts a visible moment (real eclipses: up to ~7% wider);
// UMBRA_R matches the drawn shadow cone radius at the Moon's distance.
export const SUN_ANG_R = 0.16;
export const MOON_DISC_R = 0.19;
export const UMBRA_R = 0.3;
export const MOON_BODY_R = 0.14;

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

// Overlap area of two discs (separation d, radii r1 and r2) as a fraction of
// the r1 disc — the classic lens formula. This IS the eclipse magnitude.
export function discOverlapFraction(d, r1, r2) {
  if (d >= r1 + r2) return 0;
  if (d <= Math.abs(r2 - r1)) return r2 >= r1 ? 1 : (r2 * r2) / (r1 * r1);
  const d1 = (d * d + r1 * r1 - r2 * r2) / (2 * d);
  const d2 = d - d1;
  const seg = (r, x) =>
    r * r * Math.acos(Math.max(-1, Math.min(1, x / r))) - x * Math.sqrt(Math.max(r * r - x * x, 0));
  return clamp01((seg(r1, d1) + seg(r2, d2)) / (Math.PI * r1 * r1));
}

// Fraction of the Sun's disc hidden by the Moon, as seen from Earth.
export function solarObscuration(age, tiltDeg = 0) {
  const p = moonLocalPos(age, tiltDeg, 1);
  if (p.x > -0.3) return 0; // moon must sit on the sunward side
  const off = Math.hypot(p.y, p.z); // ⊥ distance from the sun-earth line
  return discOverlapFraction(off, SUN_ANG_R, MOON_DISC_R);
}

// How deep the Moon sits inside Earth's umbra: 0 outside, 1 fully immersed.
export function lunarImmersion(age, tiltDeg = 0) {
  const p = moonLocalPos(age, tiltDeg, 1);
  if (p.x < 0.3) return 0; // moon must sit on the anti-sun side
  const off = Math.hypot(p.y, p.z);
  return clamp01((UMBRA_R + MOON_BODY_R - off) / (2 * MOON_BODY_R));
}

export function approxDate(day) {
  const months = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let d = Math.floor(((day % 365) + 365) % 365);
  let m = 0;
  while (d >= months[m]) {
    d -= months[m];
    m++;
  }
  return { month: m + 1, date: d + 1 };
}
