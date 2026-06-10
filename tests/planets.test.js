import { describe, it, expect } from 'vitest';
import { SUN, PLANETS, orbitalAngularSpeed, rotationAngularSpeed, orbitPosition } from '../src/planets.js';
import { STRINGS } from '../src/i18n.js';

describe('planet data integrity', () => {
  it('has exactly 8 planets in order from the Sun', () => {
    expect(PLANETS.map((p) => p.id)).toEqual([
      'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
    ]);
  });

  it('orbit radii strictly increase with distance from the Sun', () => {
    for (let i = 1; i < PLANETS.length; i++) {
      expect(PLANETS[i].orbitRadius).toBeGreaterThan(PLANETS[i - 1].orbitRadius);
    }
  });

  it('orbital periods strictly increase with distance (Kepler ordering)', () => {
    for (let i = 1; i < PLANETS.length; i++) {
      expect(PLANETS[i].orbitalPeriodDays).toBeGreaterThan(PLANETS[i - 1].orbitalPeriodDays);
    }
  });

  it('every body has both Vietnamese and English name and description', () => {
    for (const body of [SUN, ...PLANETS]) {
      expect(body.name.en, `${body.id} name.en`).toBeTruthy();
      expect(body.name.vi, `${body.id} name.vi`).toBeTruthy();
      expect(body.description.en, `${body.id} description.en`).toBeTruthy();
      expect(body.description.vi, `${body.id} description.vi`).toBeTruthy();
    }
  });

  it('bilingual fact values cover both languages when localized', () => {
    for (const body of [SUN, ...PLANETS]) {
      for (const [key, fact] of Object.entries(body.facts)) {
        if (typeof fact.value === 'object') {
          expect(fact.value.en, `${body.id} ${key} en`).toBeTruthy();
          expect(fact.value.vi, `${body.id} ${key} vi`).toBeTruthy();
        }
      }
    }
  });

  it('every fact key and unit has a translation in both languages', () => {
    for (const body of [SUN, ...PLANETS]) {
      for (const [key, fact] of Object.entries(body.facts)) {
        expect(STRINGS.en[key], `en label for ${key}`).toBeTruthy();
        expect(STRINGS.vi[key], `vi label for ${key}`).toBeTruthy();
        if (fact.unit) {
          expect(STRINGS.en[fact.unit], `en unit ${fact.unit}`).toBeTruthy();
          expect(STRINGS.vi[fact.unit], `vi unit ${fact.unit}`).toBeTruthy();
        }
      }
    }
  });

  it('venus and uranus rotate retrograde (negative rotation period)', () => {
    const venus = PLANETS.find((p) => p.id === 'venus');
    const uranus = PLANETS.find((p) => p.id === 'uranus');
    expect(venus.rotationPeriodHours).toBeLessThan(0);
    expect(uranus.rotationPeriodHours).toBeLessThan(0);
  });
});

describe('orbital math', () => {
  it('completes one full orbit after exactly one period', () => {
    const start = orbitPosition(10, 365.25, 0);
    const end = orbitPosition(10, 365.25, 365.25);
    expect(end.x).toBeCloseTo(start.x, 6);
    expect(end.z).toBeCloseTo(start.z, 6);
    expect(end.angle - start.angle).toBeCloseTo(2 * Math.PI, 6);
  });

  it('is at the opposite side after half a period', () => {
    const start = orbitPosition(10, 100, 0);
    const half = orbitPosition(10, 100, 50);
    expect(half.x).toBeCloseTo(-start.x, 6);
    expect(half.z).toBeCloseTo(-start.z, 6);
  });

  it('stays on the orbit circle at all times', () => {
    for (const days of [0, 13.7, 88, 1000.5]) {
      const { x, z } = orbitPosition(24, 687, days, 1.23);
      expect(Math.hypot(x, z)).toBeCloseTo(24, 6);
    }
  });

  it('shorter periods give faster angular speeds', () => {
    expect(orbitalAngularSpeed(88)).toBeGreaterThan(orbitalAngularSpeed(365.25));
  });

  it('negative rotation period yields negative angular speed (retrograde)', () => {
    expect(rotationAngularSpeed(-5832.5)).toBeLessThan(0);
    expect(rotationAngularSpeed(23.9)).toBeGreaterThan(0);
  });
});
