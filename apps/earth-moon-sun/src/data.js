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

// Convert lat/lon (degrees) to a unit vector on a sphere where lon 0 faces +Z.
export function latLonToVector(lat, lon) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = lon * (Math.PI / 180);
  return {
    x: Math.sin(phi) * Math.sin(theta),
    y: Math.cos(phi),
    z: Math.sin(phi) * Math.cos(theta),
  };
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
