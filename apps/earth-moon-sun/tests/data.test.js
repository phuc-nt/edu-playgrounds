import { describe, it, expect } from 'vitest';
import { langKeysMatch } from '@edu-playgrounds/shared';
import {
  YEAR_DAYS, LUNAR_MONTH_DAYS, MARKERS, VIETNAM,
  northernSeason, OPPOSITE_SEASON, orbitAngle, phaseAt,
  illuminatedFraction, isDaytime, latLonToVector, approxDate,
  spinForHour, moonLocalPos, eclipseAt, MOON_INCLINATION_DEG, DISPLAY_TILT_DEG,
  discOverlapFraction, solarObscuration, lunarImmersion, SUN_ANG_R, MOON_DISC_R,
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

  it('matches Three.js equirectangular mapping: Greenwich at +X, east toward -Z', () => {
    const greenwich = latLonToVector(0, 0);
    expect(greenwich.x).toBeCloseTo(1);
    expect(greenwich.z).toBeCloseTo(0);
    // Vietnam (108°E) is past 90°E: behind the +X face, on the -Z side, north
    const vn = latLonToVector(VIETNAM.lat, VIETNAM.lon);
    expect(vn.x).toBeCloseTo(-0.3007, 3);
    expect(vn.y).toBeCloseTo(0.2768, 3);
    expect(vn.z).toBeCloseTo(-0.9128, 3);
  });

  it('spinForHour puts local noon facing the sun and has a 24h period', () => {
    // pin's XZ angle in the spinning frame is -lonR; world angle = -lonR - spin
    const lonR = VIETNAM.lon * (Math.PI / 180);
    const worldAngleAtNoon = -lonR - spinForHour(12, VIETNAM.lon);
    expect(Math.cos(worldAngleAtNoon)).toBeCloseTo(-1); // -X = toward the sun
    expect(spinForHour(24, VIETNAM.lon) - spinForHour(0, VIETNAM.lon)).toBeCloseTo(Math.PI * 2);
    // 6 hours later = a quarter turn
    expect(spinForHour(18, VIETNAM.lon) - spinForHour(12, VIETNAM.lon)).toBeCloseTo(Math.PI / 2);
  });
});

describe('eclipses', () => {
  it('moon sits between earth and sun at age 0, opposite at full moon', () => {
    const newMoon = moonLocalPos(0);
    expect(newMoon.x).toBeCloseTo(-1); // toward the sun (-X from earth)
    expect(newMoon.y).toBeCloseTo(0);
    const fullMoon = moonLocalPos(LUNAR_MONTH_DAYS / 2);
    expect(fullMoon.x).toBeCloseTo(1);
    const quarter = moonLocalPos(LUNAR_MONTH_DAYS / 4);
    expect(Math.abs(quarter.z)).toBeCloseTo(1);
  });

  it('tilting the orbit lifts new/full moon off the sun-earth line', () => {
    const p = moonLocalPos(0, DISPLAY_TILT_DEG);
    expect(Math.abs(p.y)).toBeCloseTo(Math.sin(DISPLAY_TILT_DEG * Math.PI / 180), 5);
  });

  it('flat orbit: solar eclipse at new moon, lunar at full, none at quarters', () => {
    expect(eclipseAt(0, 0)).toBe('solar');
    expect(eclipseAt(LUNAR_MONTH_DAYS / 2, 0)).toBe('lunar');
    expect(eclipseAt(LUNAR_MONTH_DAYS / 4, 0)).toBe('none');
  });

  it('display tilt makes the shadows miss at both alignments', () => {
    expect(eclipseAt(0, DISPLAY_TILT_DEG)).toBe('none');
    expect(eclipseAt(LUNAR_MONTH_DAYS / 2, DISPLAY_TILT_DEG)).toBe('none');
  });

  it('with REAL proportions the real 5.14° tilt correctly skips an ordinary month', () => {
    const realAlignR = 1.7 / 60; // earth shadow radius / moon distance, in orbit units
    expect(eclipseAt(0, MOON_INCLINATION_DEG, realAlignR)).toBe('none');
    expect(eclipseAt(0, 0, realAlignR)).toBe('solar'); // aligned node -> eclipse
  });
});

describe('eclipse light curves', () => {
  it('disc overlap: 0 when separated, 1 when the bigger disc swallows the smaller', () => {
    expect(discOverlapFraction(SUN_ANG_R + MOON_DISC_R, SUN_ANG_R, MOON_DISC_R)).toBe(0);
    expect(discOverlapFraction(1, 0.1, 0.1)).toBe(0);
    expect(discOverlapFraction(0, SUN_ANG_R, MOON_DISC_R)).toBe(1); // moon disc is wider
    expect(discOverlapFraction(0, 1, 0.5)).toBeCloseTo(0.25); // area ratio when r2 < r1
  });

  it('disc overlap is partial in between and shrinks as the discs separate', () => {
    const mid = discOverlapFraction(0.15, SUN_ANG_R, MOON_DISC_R);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(1);
    expect(discOverlapFraction(0.1, SUN_ANG_R, MOON_DISC_R)).toBeGreaterThan(
      discOverlapFraction(0.2, SUN_ANG_R, MOON_DISC_R),
    );
  });

  it('solar obscuration: total at flat new moon, partial nearby, zero away and when tilted', () => {
    expect(solarObscuration(0, 0)).toBe(1);
    const partial = solarObscuration(0.6, 0);
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(1);
    expect(solarObscuration(2.5, 0)).toBe(0); // moon well clear of the sun
    expect(solarObscuration(LUNAR_MONTH_DAYS / 2, 0)).toBe(0); // wrong side entirely
    expect(solarObscuration(0, DISPLAY_TILT_DEG)).toBe(0); // tilt lifts the moon off the line
  });

  it('lunar immersion: full at flat full moon, zero at new moon, graze at most when tilted', () => {
    expect(lunarImmersion(LUNAR_MONTH_DAYS / 2, 0)).toBe(1);
    expect(lunarImmersion(0, 0)).toBe(0);
    expect(lunarImmersion(LUNAR_MONTH_DAYS / 2, DISPLAY_TILT_DEG)).toBeLessThan(0.08);
    const partial = lunarImmersion(LUNAR_MONTH_DAYS / 2 + 1.8, 0);
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(1);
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
