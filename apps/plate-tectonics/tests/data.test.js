import { describe, it, expect } from 'vitest';
import {
  BOUNDARIES,
  advanceStress,
  quakeMagnitude,
  spreadOffset,
  STRIPE_W,
  stripeIndexAt,
} from '../src/data.js';
import { STRINGS } from '../src/i18n.js';
import { langKeysMatch } from '@edu-playgrounds/shared';

describe('boundaries', () => {
  it('defines the three boundary types', () => {
    expect(BOUNDARIES.map((b) => b.id)).toEqual(['divergent', 'convergent', 'transform']);
  });

  it('every boundary has name, hint, why and example strings in both languages', () => {
    for (const { id } of BOUNDARIES) {
      for (const lang of ['vi', 'en']) {
        expect(STRINGS[lang][id]).toBeTruthy();
        expect(STRINGS[lang][`${id}Hint`]).toBeTruthy();
        expect(STRINGS[lang][`${id}Why`]).toBeTruthy();
        expect(STRINGS[lang][`${id}Example`]).toBeTruthy();
      }
    }
  });
});

describe('stick-slip stress model', () => {
  it('accumulates stress without slipping below the threshold', () => {
    const r = advanceStress(0, 1, 1);
    expect(r.slipped).toBe(false);
    expect(r.stress).toBeCloseTo(0.12);
    expect(r.magnitude).toBe(0);
  });

  it('faster plates build stress faster', () => {
    const slow = advanceStress(0, 1, 0.5).stress;
    const fast = advanceStress(0, 1, 3).stress;
    expect(fast).toBeGreaterThan(slow);
  });

  it('slips and resets to zero when stress crosses the threshold', () => {
    const r = advanceStress(0.95, 1, 1); // 0.95 + 0.12 >= 1
    expect(r.slipped).toBe(true);
    expect(r.stress).toBe(0);
    expect(r.magnitude).toBeGreaterThanOrEqual(4.5);
  });

  it('eventually slips when stepped repeatedly', () => {
    let stress = 0;
    let slipped = false;
    for (let i = 0; i < 200 && !slipped; i++) {
      const r = advanceStress(stress, 0.1, 1);
      stress = r.stress;
      slipped = r.slipped;
    }
    expect(slipped).toBe(true);
  });
});

describe('quake magnitude', () => {
  it('stays within the M4.5–7.5 toy range', () => {
    expect(quakeMagnitude(0)).toBe(4.5);
    expect(quakeMagnitude(1)).toBe(6);
    expect(quakeMagnitude(5)).toBe(7.5); // capped
  });

  it('is monotonic in accumulated stress', () => {
    expect(quakeMagnitude(1.5)).toBeGreaterThan(quakeMagnitude(1));
    expect(quakeMagnitude(1)).toBeGreaterThan(quakeMagnitude(0.5));
  });
});

describe('seafloor spreading', () => {
  it('offset grows linearly with time and speed', () => {
    expect(spreadOffset(2, 1)).toBeCloseTo(28);
    expect(spreadOffset(2, 2)).toBeCloseTo(spreadOffset(4, 1));
    expect(spreadOffset(0, 3)).toBe(0);
  });

  it('bands the crust into stripes by distance from the rift', () => {
    expect(stripeIndexAt(0)).toBe(0);
    expect(stripeIndexAt(STRIPE_W - 1)).toBe(0);
    expect(stripeIndexAt(STRIPE_W)).toBe(1);
    expect(stripeIndexAt(-STRIPE_W * 2.5)).toBe(2); // symmetric across the rift
  });
});

describe('i18n', () => {
  it('en and vi expose the same keys', () => {
    expect(langKeysMatch(STRINGS)).toBe(true);
  });
});
