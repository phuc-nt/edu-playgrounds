import { describe, it, expect } from 'vitest';
import { langKeysMatch } from '@edu-playgrounds/shared';
import {
  SHORE_X, PEAK_X, SEA_Y, PEAK_Y, STAGES, CLOUD_RAIN_AMOUNT,
  surfaceY, isOverOcean, evapRatePerSec, driftSpeed, canRainAt,
} from '../src/sim.js';
import { STRINGS } from '../src/i18n.js';

const W = 1000;
const H = 800;

describe('terrain profile', () => {
  it('is flat sea up to the shore', () => {
    expect(surfaceY(0, W, H)).toBeCloseTo(SEA_Y * H);
    expect(surfaceY(SHORE_X * W, W, H)).toBeCloseTo(SEA_Y * H);
  });

  it('rises monotonically from shore to peak', () => {
    let prev = surfaceY(SHORE_X * W, W, H);
    for (let x = SHORE_X * W + 10; x <= PEAK_X * W; x += 10) {
      const y = surfaceY(x, W, H);
      expect(y).toBeLessThanOrEqual(prev);
      prev = y;
    }
    expect(surfaceY(PEAK_X * W, W, H)).toBeCloseTo(PEAK_Y * H);
  });

  it('the peak is the highest point', () => {
    for (let x = 0; x <= W; x += 25) {
      expect(surfaceY(x, W, H)).toBeGreaterThanOrEqual(PEAK_Y * H - 1e-9);
    }
  });

  it('classifies ocean vs land', () => {
    expect(isOverOcean(W * 0.2, W)).toBe(true);
    expect(isOverOcean(W * 0.8, W)).toBe(false);
  });
});

describe('weather knobs', () => {
  it('more heat means faster evaporation', () => {
    expect(evapRatePerSec(100)).toBeGreaterThan(evapRatePerSec(50));
    expect(evapRatePerSec(50)).toBeGreaterThan(evapRatePerSec(0));
    expect(evapRatePerSec(0)).toBeGreaterThan(0); // never fully stops
  });

  it('more wind means faster cloud drift', () => {
    expect(driftSpeed(100, W)).toBeGreaterThan(driftSpeed(0, W));
  });

  it('rain only falls between shore and just past the peak', () => {
    expect(canRainAt(W * 0.2, W)).toBe(false); // over ocean
    expect(canRainAt(W * 0.65, W)).toBe(true); // seaward slope
    expect(canRainAt(W * 0.95, W)).toBe(false); // far side
  });

  it('clouds need several drops before raining', () => {
    expect(CLOUD_RAIN_AMOUNT).toBeGreaterThanOrEqual(5);
  });
});

describe('i18n', () => {
  it('en and vi dictionaries have identical keys', () => {
    expect(langKeysMatch(STRINGS)).toBe(true);
  });

  it('every stage has a name and an explanation in both languages', () => {
    for (const s of STAGES) {
      for (const lang of ['en', 'vi']) {
        expect(STRINGS[lang][s.id], `${lang}/${s.id}`).toBeTruthy();
        expect(STRINGS[lang][`${s.id}Text`], `${lang}/${s.id}Text`).toBeTruthy();
      }
    }
  });
});
