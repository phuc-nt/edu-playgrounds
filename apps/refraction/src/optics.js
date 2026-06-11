// Pure geometric optics. Angles in radians unless suffixed Deg. No DOM.

export const DEG = Math.PI / 180;

export const MATERIALS = [
  { id: 'water', n: 1.333, emoji: '💧' },
  { id: 'glass', n: 1.52, emoji: '🔷' },
  { id: 'diamond', n: 2.417, emoji: '💎' },
];

// Snell's law: returns refraction angle, or null on total internal reflection.
export function snell(n1, n2, theta1) {
  const s = (n1 / n2) * Math.sin(theta1);
  if (Math.abs(s) > 1) return null;
  return Math.asin(s);
}

// Critical angle going from dense (n1) to light (n2); null if n1 <= n2.
export function criticalAngle(n1, n2) {
  if (n1 <= n2) return null;
  return Math.asin(n2 / n1);
}

// ---- vector form (2D). dir and normal are unit vectors; normal points
// from medium 2 toward medium 1 (against the incoming ray side). ----
export function reflect(d, n) {
  const dot = d.x * n.x + d.y * n.y;
  return { x: d.x - 2 * dot * n.x, y: d.y - 2 * dot * n.y };
}

export function refract(d, n, n1, n2) {
  const eta = n1 / n2;
  const cosI = -(d.x * n.x + d.y * n.y);
  const sinT2 = eta * eta * (1 - cosI * cosI);
  if (sinT2 > 1) return null; // total internal reflection
  const cosT = Math.sqrt(1 - sinT2);
  return {
    x: eta * d.x + (eta * cosI - cosT) * n.x,
    y: eta * d.y + (eta * cosI - cosT) * n.y,
  };
}

// ---- dispersion (Cauchy approximation, wavelength in micrometers) ----
export function nGlass(lambdaUm) {
  return 1.5046 + 0.0042 / (lambdaUm * lambdaUm);
}

export function nWater(lambdaUm) {
  return 1.3247 + 0.0033 / (lambdaUm * lambdaUm);
}

export const SPECTRUM = [
  { id: 'red', lambda: 0.68, color: '#ff3b30' },
  { id: 'orange', lambda: 0.61, color: '#ff9500' },
  { id: 'yellow', lambda: 0.58, color: '#ffd60a' },
  { id: 'green', lambda: 0.53, color: '#34c759' },
  { id: 'blue', lambda: 0.47, color: '#0a84ff' },
  { id: 'indigo', lambda: 0.45, color: '#5856d6' },
  { id: 'violet', lambda: 0.41, color: '#bf5af2' },
];

// Deviation of a ray through a prism with apex angle A (radians), or null
// if the ray cannot exit the second face (TIR).
export function prismDeviation(n, apex, theta1) {
  const r1 = snell(1, n, theta1);
  if (r1 === null) return null;
  const r2 = apex - r1;
  const theta2 = snell(n, 1, r2);
  if (theta2 === null) return null;
  return theta1 + theta2 - apex;
}

// Primary-rainbow deviation for impact parameter b (0..1):
// refract in, one internal reflection, refract out.
export function rainbowDeviation(n, b) {
  const i = Math.asin(b);
  const r = Math.asin(b / n);
  return Math.PI + 2 * i - 4 * r;
}

// The rainbow angle (radians above the antisolar point) for refractive index n:
// 180° minus the minimum deviation over all impact parameters.
export function rainbowAngle(n) {
  let min = Infinity;
  for (let b = 0.01; b < 1; b += 0.001) {
    const d = rainbowDeviation(n, b);
    if (d < min) min = d;
  }
  return Math.PI - min;
}
