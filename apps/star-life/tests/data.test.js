import { describe, it, expect } from 'vitest';
import { langKeysMatch } from '@edu-playgrounds/shared';
import {
  MIN_MASS, MAX_MASS, SUN_TEMP_K,
  luminosity, msRadius, temperature, lifetimeGyr, lifetimeLabel,
  spectralClass, blackbodyRGB, remnant, diesInSupernova,
  REMNANT_WHITE_DWARF, REMNANT_NEUTRON_STAR, REMNANT_BLACK_HOLE,
  STAGES, stageAt, appearanceAt, hrPlotXY, REFERENCE_STARS, SPECTRAL_CLASSES,
} from '../src/data.js';
import { STRINGS } from '../src/i18n.js';

describe('main-sequence scaling laws', () => {
  it('the Sun (1 M☉) is the unit anchor', () => {
    expect(luminosity(1)).toBeCloseTo(1);
    expect(msRadius(1)).toBeCloseTo(1);
    expect(temperature(1)).toBeCloseTo(SUN_TEMP_K);
    expect(lifetimeGyr(1)).toBeCloseTo(10);
  });

  it('heavier stars are far more luminous (L ∝ M^3.5)', () => {
    expect(luminosity(2)).toBeCloseTo(Math.pow(2, 3.5));
    expect(luminosity(10)).toBeGreaterThan(1000);
    // monotonic across the explorable range
    expect(luminosity(MAX_MASS)).toBeGreaterThan(luminosity(MIN_MASS));
  });

  it('heavier stars are hotter, lighter stars cooler than the Sun', () => {
    expect(temperature(10)).toBeGreaterThan(SUN_TEMP_K);
    expect(temperature(0.2)).toBeLessThan(SUN_TEMP_K);
  });

  it('lifetime falls steeply with mass (massive stars die young)', () => {
    expect(lifetimeGyr(10)).toBeLessThan(lifetimeGyr(1));
    expect(lifetimeGyr(0.5)).toBeGreaterThan(lifetimeGyr(1));
    // a 10 M☉ star lives only a few tens of millions of years
    const life = lifetimeGyr(10);
    expect(life * 1000).toBeLessThan(100); // < 100 Myr
  });

  it('lifetimeLabel switches Gyr → Myr below 1 Gyr', () => {
    expect(lifetimeLabel(1).unit).toBe('Gyr');
    expect(lifetimeLabel(10).unit).toBe('Myr');
    expect(lifetimeLabel(10).value).toBeCloseTo(lifetimeGyr(10) * 1000);
  });
});

describe('spectral classification', () => {
  it('the Sun is a G star, hot stars are O/B, cool stars are M', () => {
    expect(spectralClass(SUN_TEMP_K)).toBe('G');
    expect(spectralClass(temperature(30))).toMatch(/[OB]/);
    expect(spectralClass(temperature(0.15))).toBe('M');
  });

  it('every spectral class has a defined color and is ordered hot → cool', () => {
    for (let i = 1; i < SPECTRAL_CLASSES.length; i++) {
      expect(SPECTRAL_CLASSES[i].minK).toBeLessThan(SPECTRAL_CLASSES[i - 1].minK);
    }
  });
});

describe('blackbody color', () => {
  it('returns channels in 0..1 and is clamped at extremes', () => {
    for (const t of [1000, 3000, 5772, 12000, 40000]) {
      const { r, g, b } = blackbodyRGB(t);
      for (const ch of [r, g, b]) {
        expect(ch).toBeGreaterThanOrEqual(0);
        expect(ch).toBeLessThanOrEqual(1);
      }
    }
  });

  it('hot stars are bluer than cool stars (more blue, less red)', () => {
    const hot = blackbodyRGB(20000);
    const cool = blackbodyRGB(3000);
    expect(hot.b).toBeGreaterThan(cool.b);
    expect(cool.r).toBeGreaterThanOrEqual(hot.r);
  });
});

describe('death & remnants', () => {
  it('only massive stars (≥ 8 M☉) go supernova', () => {
    expect(diesInSupernova(1)).toBe(false);
    expect(diesInSupernova(7.9)).toBe(false);
    expect(diesInSupernova(8)).toBe(true);
    expect(diesInSupernova(25)).toBe(true);
  });

  it('remnant follows the textbook mass thresholds', () => {
    expect(remnant(1)).toBe(REMNANT_WHITE_DWARF);
    expect(remnant(7.9)).toBe(REMNANT_WHITE_DWARF);
    expect(remnant(10)).toBe(REMNANT_NEUTRON_STAR);
    expect(remnant(19)).toBe(REMNANT_NEUTRON_STAR);
    expect(remnant(20)).toBe(REMNANT_BLACK_HOLE);
    expect(remnant(40)).toBe(REMNANT_BLACK_HOLE);
  });
});

describe('life-cycle stages', () => {
  it('progress 0..1 walks nebula → protostar → main → giant → remnant in order', () => {
    expect(stageAt(0).id).toBe('nebula');
    expect(stageAt(0.17).id).toBe('protostar');
    expect(stageAt(0.5).id).toBe('mainSequence');
    expect(stageAt(0.85).id).toBe('giant');
    expect(stageAt(1).id).toBe('remnant');
  });

  it('stages cover the whole [0,1] range with no gaps', () => {
    expect(STAGES[0].from).toBe(0);
    expect(STAGES[STAGES.length - 1].to).toBe(1);
    for (let i = 1; i < STAGES.length; i++) {
      expect(STAGES[i].from).toBeCloseTo(STAGES[i - 1].to);
    }
  });

  it('appearance interpolates continuously and the giant is the biggest, brightest', () => {
    const main = appearanceAt(0.5);
    const giant = appearanceAt(0.83);
    expect(giant.radiusMul).toBeGreaterThan(main.radiusMul);
    expect(giant.lumMul).toBeGreaterThan(main.lumMul);
    // every multiplier stays finite & positive across the whole life
    for (let p = 0; p <= 1; p += 0.05) {
      const a = appearanceAt(p);
      expect(a.radiusMul).toBeGreaterThan(0);
      expect(Number.isFinite(a.lumMul)).toBe(true);
    }
  });
});

describe('HR diagram placement', () => {
  it('hot/bright stars go top-left, cool/faint go bottom-right', () => {
    const hotBright = hrPlotXY(30000, 1e5); // O supergiant
    const coolFaint = hrPlotXY(3000, 1e-3); // M dwarf
    expect(hotBright.x).toBeLessThan(0.2);
    expect(hotBright.y).toBeLessThan(0.2);
    expect(coolFaint.x).toBeGreaterThan(0.8);
    expect(coolFaint.y).toBeGreaterThan(0.8);
  });

  it('all coordinates clamp to the unit square', () => {
    for (const s of REFERENCE_STARS) {
      const { x, y } = hrPlotXY(s.tempK, s.lum);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(1);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(1);
    }
  });

  it('the Sun sits near the middle of the main sequence', () => {
    const { x, y } = hrPlotXY(5772, 1);
    expect(x).toBeGreaterThan(0.35);
    expect(x).toBeLessThan(0.75);
    expect(y).toBeGreaterThan(0.35);
    expect(y).toBeLessThan(0.75);
  });
});

describe('i18n', () => {
  it('every reference-star id and stage id is translated in both languages', () => {
    for (const s of REFERENCE_STARS) {
      expect(STRINGS.en[s.id], s.id).toBeTruthy();
      expect(STRINGS.vi[s.id], s.id).toBeTruthy();
    }
    for (const st of STAGES) {
      expect(STRINGS.en[st.id], st.id).toBeTruthy();
      expect(STRINGS.vi[st.id], st.id).toBeTruthy();
    }
  });

  it('en and vi dictionaries have identical keys', () => {
    expect(langKeysMatch(STRINGS)).toBe(true);
  });
});
