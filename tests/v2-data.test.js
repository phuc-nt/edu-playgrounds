import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { SUN, PLANETS, MOON, MILKY_WAY_TEXTURE, TOUR_STOPS, QUIZ, weightOn } from '../src2/data.js';
import { STRINGS } from '../src2/i18n.js';

const PUBLIC = resolve(import.meta.dirname, '../public');

describe('v2 enriched planet data', () => {
  it('inherits all 8 planets from v1', () => {
    expect(PLANETS).toHaveLength(8);
    expect(PLANETS.map((p) => p.id)).toContain('earth');
  });

  it('every body has texture, emoji, gravity and a bilingual fun fact', () => {
    for (const body of [SUN, MOON, ...PLANETS]) {
      expect(body.texture, `${body.id} texture`).toMatch(/^\/textures\/.+\.(jpg|png)$/);
      expect(body.emoji, `${body.id} emoji`).toBeTruthy();
      expect(body.gravity, `${body.id} gravity`).toBeGreaterThan(0);
      expect(body.funFact?.en, `${body.id} funFact.en`).toBeTruthy();
      expect(body.funFact?.vi, `${body.id} funFact.vi`).toBeTruthy();
    }
  });

  it('all referenced texture files exist on disk', () => {
    const paths = [
      MILKY_WAY_TEXTURE,
      ...[SUN, MOON, ...PLANETS].map((b) => b.texture),
      PLANETS.find((p) => p.id === 'earth').cloudsTexture,
      PLANETS.find((p) => p.id === 'saturn').ringTexture,
    ];
    for (const p of paths) {
      expect(existsSync(resolve(PUBLIC, '.' + p)), p).toBe(true);
    }
  });

  it('earth gravity is the reference (1) and the Sun is the strongest', () => {
    expect(PLANETS.find((p) => p.id === 'earth').gravity).toBe(1);
    const all = [SUN, MOON, ...PLANETS];
    expect(Math.max(...all.map((b) => b.gravity))).toBe(SUN.gravity);
    expect(Math.min(...all.map((b) => b.gravity))).toBe(MOON.gravity);
  });
});

describe('guided tour', () => {
  it('visits the Sun and all 8 planets in order from the Sun outward', () => {
    expect(TOUR_STOPS.map((s) => s.id)).toEqual([
      'sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
    ]);
  });

  it('every stop has narration in both languages', () => {
    for (const stop of TOUR_STOPS) {
      expect(stop.text.vi, `${stop.id} vi`).toBeTruthy();
      expect(stop.text.en, `${stop.id} en`).toBeTruthy();
    }
  });
});

describe('quiz', () => {
  it('has at least 10 questions', () => {
    expect(QUIZ.length).toBeGreaterThanOrEqual(10);
  });

  it('every question has 4 bilingual options, a valid answer index and a bilingual explanation', () => {
    QUIZ.forEach((item, idx) => {
      expect(item.options, `q${idx} options`).toHaveLength(4);
      expect(item.answer, `q${idx} answer`).toBeGreaterThanOrEqual(0);
      expect(item.answer, `q${idx} answer`).toBeLessThan(4);
      for (const lang of ['en', 'vi']) {
        expect(item.q[lang], `q${idx} q.${lang}`).toBeTruthy();
        expect(item.explain[lang], `q${idx} explain.${lang}`).toBeTruthy();
        item.options.forEach((o, oi) => expect(o[lang], `q${idx} opt${oi}.${lang}`).toBeTruthy());
      }
    });
  });

  it('correct answers are spread across positions (not always the same button)', () => {
    const used = new Set(QUIZ.map((q) => q.answer));
    expect(used.size).toBeGreaterThanOrEqual(3);
  });
});

describe('weight calculator', () => {
  it('weight on Earth equals input', () => {
    expect(weightOn(30, 1)).toBe(30);
  });

  it('a 30 kg child weighs ~75.9 kg on Jupiter and ~5.1 kg on the Moon', () => {
    const jupiter = PLANETS.find((p) => p.id === 'jupiter');
    expect(weightOn(30, jupiter.gravity)).toBeCloseTo(75.9, 1);
    expect(weightOn(30, MOON.gravity)).toBeCloseTo(5.1, 1);
  });

  it('rounds to one decimal', () => {
    expect(weightOn(33.33, 0.38)).toBe(12.7);
  });
});

describe('v2 i18n', () => {
  it('en and vi key sets match (including inherited v1 keys)', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.vi).sort());
  });

  it('includes the new activity strings', () => {
    for (const key of ['tour', 'quiz', 'weight', 'didYouKnow', 'quizScore', 'weightFun']) {
      expect(STRINGS.en[key], `en.${key}`).toBeTruthy();
      expect(STRINGS.vi[key], `vi.${key}`).toBeTruthy();
    }
  });

  it('quizScore template contains placeholders in both languages', () => {
    expect(STRINGS.en.quizScore).toContain('{score}');
    expect(STRINGS.vi.quizScore).toContain('{total}');
  });
});
