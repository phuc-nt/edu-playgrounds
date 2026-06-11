// Plate boundary data + stick-slip earthquake model. Pure, unit-testable.

export const BOUNDARIES = [
  { id: 'divergent', emoji: '↔️' },
  { id: 'convergent', emoji: '→←' },
  { id: 'transform', emoji: '⇄' },
];

// Stick-slip: stress builds with plate motion, then releases as an earthquake.
// Returns the new stress and whether a quake happened this step.
export function advanceStress(stress, dt, speed, threshold = 1) {
  const next = stress + dt * speed * 0.12;
  if (next >= threshold) {
    return { stress: 0, slipped: true, magnitude: quakeMagnitude(next) };
  }
  return { stress: next, slipped: false, magnitude: 0 };
}

// Toy magnitude: more accumulated stress = stronger quake (M 4.5 – 7.5).
export function quakeMagnitude(stress) {
  return Math.round((4.5 + Math.min(stress, 2) * 1.5) * 10) / 10;
}

// Seafloor spreading: distance a plate has moved after t seconds at the given
// speed knob (px/s baseline 14).
export function spreadOffset(t, speed) {
  return t * speed * 14;
}

// Width of one magnetic stripe of new crust, used to band the seafloor.
export const STRIPE_W = 46;

export function stripeIndexAt(distanceFromRift) {
  return Math.floor(Math.abs(distanceFromRift) / STRIPE_W);
}
