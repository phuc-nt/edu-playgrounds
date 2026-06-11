import { describe, it, expect } from 'vitest';
import { langKeysMatch } from '@edu-playgrounds/shared';
import {
  DEG, MATERIALS, SPECTRUM,
  snell, criticalAngle, reflect, refract, nGlass, nWater,
  prismDeviation, rainbowAngle,
} from '../src/optics.js';
import { STRINGS } from '../src/i18n.js';

describe("Snell's law", () => {
  it('45° from air into water bends to ≈32.0°', () => {
    expect(snell(1, 1.333, 45 * DEG) / DEG).toBeCloseTo(32.04, 1);
  });

  it('straight-on rays do not bend', () => {
    expect(snell(1, 1.52, 0)).toBeCloseTo(0);
  });

  it('total internal reflection past the critical angle', () => {
    const crit = criticalAngle(1.333, 1);
    expect(crit / DEG).toBeCloseTo(48.6, 1);
    expect(snell(1.333, 1, crit + 2 * DEG)).toBeNull();
    expect(snell(1.333, 1, crit - 2 * DEG)).not.toBeNull();
  });

  it('no critical angle going from light to dense medium', () => {
    expect(criticalAngle(1, 1.333)).toBeNull();
  });
});

describe('vector optics', () => {
  const down = { x: 0, y: 1 };
  const up = { x: 0, y: -1 };

  it('reflection mirrors the direction across the normal', () => {
    const r = reflect(down, up);
    expect(r.x).toBeCloseTo(0);
    expect(r.y).toBeCloseTo(-1);
  });

  it('vector refraction matches scalar Snell at 45°', () => {
    const d = { x: Math.SQRT1_2, y: Math.SQRT1_2 };
    const out = refract(d, up, 1, 1.333);
    const angle = Math.atan2(out.x, out.y);
    expect(angle / DEG).toBeCloseTo(32.04, 1);
    expect(Math.hypot(out.x, out.y)).toBeCloseTo(1); // stays unit length
  });

  it('vector refraction returns null on TIR', () => {
    const theta = 60 * DEG; // beyond water→air critical angle
    const d = { x: Math.sin(theta), y: Math.cos(theta) };
    expect(refract(d, up, 1.333, 1)).toBeNull();
  });
});

describe('dispersion', () => {
  it('violet bends more than red in glass and water', () => {
    expect(nGlass(0.41)).toBeGreaterThan(nGlass(0.68));
    expect(nWater(0.41)).toBeGreaterThan(nWater(0.68));
  });

  it('prism minimum deviation for n=1.5, A=60° is ≈37°', () => {
    let min = Infinity;
    for (let a = 30; a <= 80; a += 0.1) {
      const d = prismDeviation(1.5, 60 * DEG, a * DEG);
      if (d !== null && d < min) min = d;
    }
    expect(min / DEG).toBeCloseTo(37.2, 0);
  });

  it('rainbow angle is ≈42° for red and ≈40.5° for violet', () => {
    const red = rainbowAngle(nWater(0.68)) / DEG;
    const violet = rainbowAngle(nWater(0.41)) / DEG;
    expect(red).toBeGreaterThan(41);
    expect(red).toBeLessThan(43.5);
    expect(violet).toBeGreaterThan(39.5);
    expect(violet).toBeLessThan(red);
  });
});

describe('data + i18n', () => {
  it('spectrum is ordered red → violet by wavelength', () => {
    for (let i = 1; i < SPECTRUM.length; i++) {
      expect(SPECTRUM[i].lambda).toBeLessThan(SPECTRUM[i - 1].lambda);
    }
  });

  it('every material has a translation in both languages', () => {
    for (const m of MATERIALS) {
      expect(STRINGS.en[m.id], m.id).toBeTruthy();
      expect(STRINGS.vi[m.id], m.id).toBeTruthy();
    }
  });

  it('en and vi dictionaries have identical keys', () => {
    expect(langKeysMatch(STRINGS)).toBe(true);
  });
});
