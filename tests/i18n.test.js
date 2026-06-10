// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { STRINGS, setLang, getLang, t, localized, onLangChange, applyTranslations } from '../src/i18n.js';

describe('i18n dictionaries', () => {
  it('en and vi have identical key sets', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.vi).sort());
  });

  it('no empty translations', () => {
    for (const lang of ['en', 'vi']) {
      for (const [key, value] of Object.entries(STRINGS[lang])) {
        expect(value.trim(), `${lang}.${key}`).not.toBe('');
      }
    }
  });
});

describe('i18n runtime', () => {
  beforeEach(() => setLang('vi'));

  it('t() returns the string for the current language', () => {
    expect(t('title')).toBe('Hệ Mặt Trời');
    setLang('en');
    expect(t('title')).toBe('Solar System');
  });

  it('t() throws on a missing key', () => {
    expect(() => t('nope')).toThrow(/Missing i18n key/);
  });

  it('setLang rejects unsupported languages', () => {
    expect(() => setLang('fr')).toThrow(/Unsupported language/);
    expect(getLang()).toBe('vi');
  });

  it('localized() resolves bilingual objects and passes strings through', () => {
    expect(localized({ en: 'Earth', vi: 'Trái Đất' })).toBe('Trái Đất');
    setLang('en');
    expect(localized({ en: 'Earth', vi: 'Trái Đất' })).toBe('Earth');
    expect(localized('12,756 km')).toBe('12,756 km');
  });

  it('notifies listeners on language change', () => {
    let seen = null;
    onLangChange((lang) => (seen = lang));
    setLang('en');
    expect(seen).toBe('en');
  });

  it('applyTranslations updates data-i18n elements in the DOM', () => {
    document.body.innerHTML = '<h1 data-i18n="title"></h1><button data-i18n="pause"></button>';
    applyTranslations();
    expect(document.querySelector('h1').textContent).toBe('Hệ Mặt Trời');
    setLang('en');
    applyTranslations();
    expect(document.querySelector('h1').textContent).toBe('Solar System');
    expect(document.querySelector('button').textContent).toBe('Pause');
  });
});
