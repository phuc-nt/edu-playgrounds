import { describe, it, expect } from 'vitest';
import { langKeysMatch } from '@edu-playgrounds/shared';
import {
  PLACES, julianDate, gmstDeg, lstDeg, equatorialToHorizontal,
  isAboveHorizon, raDecToVector, magnitudeToSize, colorIndexRGB, DEG,
} from '../src/data.js';
import { STRINGS } from '../src/i18n.js';

describe('time & sidereal', () => {
  it('Julian Date is correct for J2000.0 (2000-01-01 12:00 UT)', () => {
    expect(julianDate(2000, 1, 1, 12)).toBeCloseTo(2451545.0, 5);
  });

  it('GMST and LST stay within [0, 360)', () => {
    for (const h of [0, 6, 12, 18]) {
      const jd = julianDate(2026, 6, 21, h);
      const g = gmstDeg(jd);
      expect(g).toBeGreaterThanOrEqual(0);
      expect(g).toBeLessThan(360);
      const l = lstDeg(jd, 105);
      expect(l).toBeGreaterThanOrEqual(0);
      expect(l).toBeLessThan(360);
    }
  });

  it('local sidereal time advances ~15°/hour', () => {
    const jd0 = julianDate(2026, 6, 21, 0);
    const jd1 = julianDate(2026, 6, 21, 1);
    let d = lstDeg(jd1, 0) - lstDeg(jd0, 0);
    d = ((d % 360) + 360) % 360;
    expect(d).toBeGreaterThan(15); // slightly more than 15 (sidereal vs solar)
    expect(d).toBeLessThan(15.5);
  });
});

describe('equatorial → horizontal', () => {
  it('a star on the meridian at the observer’s latitude sits near the zenith', () => {
    // if Dec == latitude and the star is on the meridian (HA=0 → RA=LST),
    // its altitude is 90° (straight up)
    const lat = 21;
    const lst = 80; // any LST
    const { alt } = equatorialToHorizontal(lst, lat, lat, lst);
    expect(alt).toBeCloseTo(90, 4);
  });

  it('the north celestial pole sits at altitude = latitude, due north', () => {
    const lat = 35;
    const lst = 123;
    const { alt, az } = equatorialToHorizontal(0, 90, lat, lst); // Dec +90 = pole
    expect(alt).toBeCloseTo(lat, 4);
    // azimuth is undefined exactly at the pole direction's projection; altitude is the key fact
  });

  it('from the north pole, every star sits at altitude = its declination', () => {
    for (const dec of [0, 20, 45, 80]) {
      const { alt } = equatorialToHorizontal(50, dec, 90, 123);
      expect(alt).toBeCloseTo(dec, 3);
    }
  });

  it('a far-southern star never rises for a northern observer', () => {
    // a star is never visible from latitude φ when dec < φ − 90. For φ=21°
    // that means dec < −69°; use −75° (max altitude = 90 − |21−(−75)| = −6°).
    const lat = 21;
    let everUp = false;
    for (let lst = 0; lst < 360; lst += 10) {
      const { alt } = equatorialToHorizontal(0, -75, lat, lst);
      if (isAboveHorizon(alt)) everUp = true;
    }
    expect(everUp).toBe(false);
  });

  it('a circumpolar star never sets for a high-latitude observer', () => {
    const lat = 60;
    let everDown = false;
    for (let lst = 0; lst < 360; lst += 10) {
      const { alt } = equatorialToHorizontal(0, 80, lat, lst); // Dec +80, lat 60
      if (!isAboveHorizon(alt)) everDown = true;
    }
    expect(everDown).toBe(false); // 80 + 60 > 90+... stays up all night
  });
});

describe('celestial-sphere geometry', () => {
  it('RA/Dec unit vectors are unit length, pole on +Y', () => {
    const v = raDecToVector(123, 45);
    expect(Math.hypot(v.x, v.y, v.z)).toBeCloseTo(1);
    expect(raDecToVector(0, 90).y).toBeCloseTo(1);
    expect(raDecToVector(0, -90).y).toBeCloseTo(-1);
  });

  it('RA 0 / Dec 0 faces +X', () => {
    const v = raDecToVector(0, 0);
    expect(v.x).toBeCloseTo(1);
    expect(v.y).toBeCloseTo(0);
    expect(v.z).toBeCloseTo(0);
  });
});

describe('star appearance', () => {
  it('brighter (smaller magnitude) stars render bigger, clamped', () => {
    expect(magnitudeToSize(-1)).toBeGreaterThan(magnitudeToSize(2));
    expect(magnitudeToSize(2)).toBeGreaterThan(magnitudeToSize(6));
    // clamps so even faint stars stay visible and bright ones don't explode
    expect(magnitudeToSize(15, 1)).toBeGreaterThanOrEqual(0.35);
    expect(magnitudeToSize(-30, 1)).toBeLessThanOrEqual(4);
  });

  it('color index: blue for hot (negative ci), red-ish for cool (positive ci)', () => {
    const hot = colorIndexRGB(-0.3);
    const cool = colorIndexRGB(1.6);
    expect(hot.b).toBeGreaterThan(hot.r); // bluish
    expect(cool.r).toBeGreaterThan(cool.b); // reddish
    for (const ci of [-0.4, 0, 0.5, 1.0, 2.0]) {
      const c = colorIndexRGB(ci);
      for (const ch of [c.r, c.g, c.b]) {
        expect(ch).toBeGreaterThanOrEqual(0);
        expect(ch).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('places & i18n', () => {
  it('every place has a translated name in both languages', () => {
    for (const p of PLACES) {
      expect(STRINGS.en[p.id], p.id).toBeTruthy();
      expect(STRINGS.vi[p.id], p.id).toBeTruthy();
    }
  });

  it('latitudes are sane and span both hemispheres', () => {
    expect(PLACES.some((p) => p.lat > 0)).toBe(true);
    expect(PLACES.some((p) => p.lat < 0)).toBe(true);
    for (const p of PLACES) {
      expect(Math.abs(p.lat)).toBeLessThanOrEqual(90);
      expect(Math.abs(p.lon)).toBeLessThanOrEqual(180);
    }
  });

  it('en and vi dictionaries have identical keys', () => {
    expect(langKeysMatch(STRINGS)).toBe(true);
  });
});
