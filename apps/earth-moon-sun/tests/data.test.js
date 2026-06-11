import { describe, it, expect } from 'vitest';
import { langKeysMatch } from '@edu-playgrounds/shared';
import {
  YEAR_DAYS, LUNAR_MONTH_DAYS, MARKERS,
  northernSeason, OPPOSITE_SEASON, orbitAngle, phaseAt,
  illuminatedFraction, isDaytime, latLonToVector, approxDate,
} from '../src/data.js';
import { STRINGS } from '../src/i18n.js';

describe('seasons', () => {
  it('maps textbook anchor days to the right northern season', () => {
    expect(northernSeason(100)).toBe('spring');
    expect(northernSeason(200)).toBe('summer');
    expect(northernSeason(300)).toBe('autumn');
    expect(northernSeason(10)).toBe('winter');
    expect(northernSeason(360)).toBe('winter');
  });

  it('southern hemisphere is always the opposite', () => {
    for (const [a, b] of Object.entries(OPPOSITE_SEASON)) {
      expect(OPPOSITE_SEASON[b]).toBe(a);
    }
  });

  it('June solstice sits at orbit angle 0 (+X, axis toward the Sun)', () => {
    expect(orbitAngle(172)).toBeCloseTo(0);
    // December solstice is half an orbit away
    expect(Math.abs(orbitAngle(355) - Math.PI)).toBeLessThan(0.07);
  });

  it('all four markers carry an i18n key in both languages', () => {
    for (const m of MARKERS) {
      expect(STRINGS.en[m.id], m.id).toBeTruthy();
      expect(STRINGS.vi[m.id], m.id).toBeTruthy();
    }
  });
});

describe('moon phases', () => {
  it('new moon at age 0, full moon mid-cycle', () => {
    expect(phaseAt(0).id).toBe('newMoon');
    expect(phaseAt(LUNAR_MONTH_DAYS / 2).id).toBe('fullMoon');
  });

  it('quarters at 1/4 and 3/4 of the cycle', () => {
    expect(phaseAt(LUNAR_MONTH_DAYS * 0.25).id).toBe('firstQuarter');
    expect(phaseAt(LUNAR_MONTH_DAYS * 0.75).id).toBe('lastQuarter');
  });

  it('illuminated fraction: 0 new, 1 full, 1/2 at quarters', () => {
    expect(illuminatedFraction(0)).toBeCloseTo(0);
    expect(illuminatedFraction(LUNAR_MONTH_DAYS / 2)).toBeCloseTo(1);
    expect(illuminatedFraction(LUNAR_MONTH_DAYS / 4)).toBeCloseTo(0.5);
  });

  it('every phase id is translated in both languages', () => {
    for (let age = 0; age < LUNAR_MONTH_DAYS; age += 0.5) {
      const { id } = phaseAt(age);
      expect(STRINGS.en[id], id).toBeTruthy();
      expect(STRINGS.vi[id], id).toBeTruthy();
    }
  });
});

describe('day & night', () => {
  it('point facing the sun has day, opposite has night', () => {
    const sunDir = { x: 1, y: 0, z: 0 };
    expect(isDaytime(sunDir, { x: 1, y: 0, z: 0 })).toBe(true);
    expect(isDaytime(sunDir, { x: -1, y: 0, z: 0 })).toBe(false);
  });

  it('lat/lon conversion gives unit vectors, poles on the Y axis', () => {
    const v = latLonToVector(16.07, 108.22);
    expect(Math.hypot(v.x, v.y, v.z)).toBeCloseTo(1);
    expect(latLonToVector(90, 0).y).toBeCloseTo(1);
    expect(latLonToVector(-90, 0).y).toBeCloseTo(-1);
  });
});

describe('calendar + i18n', () => {
  it('approxDate maps day numbers to sensible dates', () => {
    expect(approxDate(0)).toEqual({ month: 1, date: 1 });
    expect(approxDate(172)).toEqual({ month: 6, date: 22 });
    expect(approxDate(364)).toEqual({ month: 12, date: 31 });
  });

  it('year constants are sane', () => {
    expect(YEAR_DAYS).toBeCloseTo(365.25);
    expect(LUNAR_MONTH_DAYS).toBeCloseTo(29.53);
  });

  it('en and vi dictionaries have identical keys', () => {
    expect(langKeysMatch(STRINGS)).toBe(true);
  });
});
