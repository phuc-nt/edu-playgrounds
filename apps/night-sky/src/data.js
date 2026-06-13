// Spherical astronomy — pure math for the night-sky app. No DOM, no Three.js.
// Equatorial (RA/Dec) ⇄ horizontal (altitude/azimuth) for an observer at a
// given latitude and local sidereal time. Everything here is unit-testable.

export const DEG = Math.PI / 180;
export const HOURS_TO_DEG = 15; // 24 h of RA span 360°

// A handful of well-known cities so kids can pick "where am I".
export const PLACES = [
  { id: 'hanoi', lat: 21.03, lon: 105.85 },
  { id: 'hcmc', lat: 10.82, lon: 106.63 },
  { id: 'tokyo', lat: 35.68, lon: 139.69 },
  { id: 'london', lat: 51.51, lon: -0.13 },
  { id: 'sydney', lat: -33.87, lon: 151.21 },
  { id: 'equator', lat: 0, lon: 0 },
  { id: 'northPole', lat: 89.9, lon: 0 },
];

// Greenwich Mean Sidereal Time (degrees) for a given Julian Date. Standard
// IAU polynomial; good to arc-seconds for our purposes.
export function gmstDeg(jd) {
  const d = jd - 2451545.0; // days from J2000.0
  let gmst = 280.46061837 + 360.98564736629 * d;
  gmst = ((gmst % 360) + 360) % 360;
  return gmst;
}

// Local Sidereal Time (degrees): GMST plus the observer's longitude (east +).
export function lstDeg(jd, lonDeg) {
  return (((gmstDeg(jd) + lonDeg) % 360) + 360) % 360;
}

// Convert a calendar date + UTC hour to a Julian Date. monthIndex is 1..12.
export function julianDate(year, month, day, utcHour = 0) {
  let y = year;
  let m = month;
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const jd0 = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;
  return jd0 + utcHour / 24;
}

// Equatorial (RA, Dec in degrees) → horizontal (altitude, azimuth in degrees)
// for an observer at `latDeg` with local sidereal time `lstDegrees`.
// Azimuth is measured from North, increasing toward the East (0=N, 90=E).
export function equatorialToHorizontal(raDeg, decDeg, latDeg, lstDegrees) {
  const ha = (((lstDegrees - raDeg) % 360) + 360) % 360; // hour angle, degrees
  const H = ha * DEG;
  const dec = decDeg * DEG;
  const lat = latDeg * DEG;

  const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(H);
  const alt = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

  const az = Math.atan2(
    -Math.cos(dec) * Math.sin(H),
    Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(H),
  );
  let azDeg = az / DEG;
  azDeg = ((azDeg % 360) + 360) % 360;
  return { alt: alt / DEG, az: azDeg };
}

// A star is "up" (visible) when its altitude is above the horizon.
export function isAboveHorizon(altDeg) {
  return altDeg > 0;
}

// Unit vector on the celestial sphere from RA/Dec (degrees). Used to place the
// star on a Three.js Points cloud. +Y is the north celestial pole; RA sweeps
// around the equator. (Pure geometry — independent of observer.)
export function raDecToVector(raDeg, decDeg) {
  const ra = raDeg * DEG;
  const dec = decDeg * DEG;
  return {
    x: Math.cos(dec) * Math.cos(ra),
    y: Math.sin(dec),
    z: -Math.cos(dec) * Math.sin(ra),
  };
}

// --- star appearance ---

// Apparent size of a star marker from its magnitude: brighter (smaller mag) →
// bigger. Clamped so the faintest naked-eye stars stay visible.
export function magnitudeToSize(mag, base = 1) {
  const s = base * Math.pow(2.0, (2.5 - mag) / 2.5);
  return Math.max(base * 0.35, Math.min(base * 4, s));
}

// Color index B−V → an approximate RGB (0..1). Negative ci = hot blue stars,
// positive ci = cool red stars. A simple piecewise ramp through the spectral
// colors, good enough to make Betelgeuse red and Rigel blue.
export function colorIndexRGB(ci) {
  const c = Math.max(-0.4, Math.min(2.0, ci));
  // anchor colors from blue (hot) to red (cool)
  const stops = [
    { ci: -0.4, r: 0.61, g: 0.70, b: 1.0 },
    { ci: 0.0, r: 0.79, g: 0.84, b: 1.0 },
    { ci: 0.4, r: 1.0, g: 0.97, b: 0.92 },
    { ci: 0.8, r: 1.0, g: 0.89, b: 0.71 },
    { ci: 1.4, r: 1.0, g: 0.76, b: 0.50 },
    { ci: 2.0, r: 1.0, g: 0.63, b: 0.42 },
  ];
  for (let i = 1; i < stops.length; i++) {
    if (c <= stops[i].ci) {
      const a = stops[i - 1];
      const b = stops[i];
      const t = (c - a.ci) / (b.ci - a.ci);
      return { r: a.r + (b.r - a.r) * t, g: a.g + (b.g - a.g) * t, b: a.b + (b.b - a.b) * t };
    }
  }
  const last = stops[stops.length - 1];
  return { r: last.r, g: last.g, b: last.b };
}
