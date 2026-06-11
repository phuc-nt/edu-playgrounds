// Pure simulation helpers for the water cycle. No DOM — fully unit-testable.
// Geometry is normalized to a canvas of size W×H.

export const SHORE_X = 0.52; // fraction of W where the beach starts
export const PEAK_X = 0.78;  // mountain peak
export const PEAK_Y = 0.30;  // peak elevation (fraction of H from the top)
export const SEA_Y = 0.72;   // water surface
export const RIGHT_Y = 0.56; // terrain height at the right edge
export const CONDENSE_Y = 0.22; // altitude where vapor becomes cloud
export const CLOUD_RAIN_AMOUNT = 10; // drops a cloud must hold before raining

// Ground/water surface y (in px) for an x position. Smaller y = higher.
export function surfaceY(x, W, H) {
  if (x <= SHORE_X * W) return SEA_Y * H;
  if (x <= PEAK_X * W) {
    const f = (x - SHORE_X * W) / ((PEAK_X - SHORE_X) * W);
    return SEA_Y * H + f * (PEAK_Y - SEA_Y) * H;
  }
  const f = (x - PEAK_X * W) / ((1 - PEAK_X) * W);
  return PEAK_Y * H + f * (RIGHT_Y - PEAK_Y) * H;
}

export function isOverOcean(x, W) {
  return x <= SHORE_X * W;
}

// Probability per second that one ocean drop evaporates, given heat 0–100.
export function evapRatePerSec(heat) {
  return 0.004 + (heat / 100) * 0.10;
}

// Cloud drift speed in px/s for a canvas width W, given wind 0–100.
export function driftSpeed(wind, W) {
  return (0.004 + (wind / 100) * 0.05) * W;
}

// Clouds only rain between the shore and just past the peak,
// so runoff always flows back down the seaward slope.
export function canRainAt(x, W) {
  return x > (SHORE_X + 0.04) * W && x < (PEAK_X + 0.04) * W;
}

export const STAGES = [
  { id: 'evaporation', emoji: '🌊', x: 0.26, y: 0.58 },
  { id: 'condensation', emoji: '☁️', x: 0.38, y: 0.14 },
  { id: 'precipitation', emoji: '🌧️', x: 0.68, y: 0.30 },
  { id: 'runoff', emoji: '🏞️', x: 0.60, y: 0.62 },
];
