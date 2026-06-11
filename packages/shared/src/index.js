// Shared bilingual i18n factory used by every edu-playgrounds app.
// Each app owns its STRINGS dict; this provides the runtime around it.
export function createI18n(STRINGS, initial = 'vi') {
  let lang = initial;
  const listeners = [];

  const api = {
    get lang() {
      return lang;
    },
    setLang(next) {
      if (!STRINGS[next]) throw new Error(`Unsupported language: ${next}`);
      lang = next;
      document.documentElement.lang = next;
      listeners.forEach((fn) => fn(next));
    },
    onChange(fn) {
      listeners.push(fn);
    },
    t(key, params) {
      let value = STRINGS[lang][key];
      if (value === undefined) throw new Error(`Missing i18n key: ${key}`);
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          value = value.replaceAll(`{${k}}`, v);
        }
      }
      return value;
    },
    // Resolve a value that may be a plain string or an { en, vi } object.
    localized(value) {
      if (value && typeof value === 'object') return value[lang];
      return value;
    },
    // Apply translations to all elements carrying data-i18n attributes.
    apply(root = document) {
      root.querySelectorAll('[data-i18n]').forEach((el) => {
        el.textContent = api.t(el.dataset.i18n);
      });
    },
  };
  return api;
}

// Wire the standard VI/EN switch buttons (#lang-vi / #lang-en) to an i18n instance.
export function mountLangSwitch(i18n) {
  const buttons = { vi: document.getElementById('lang-vi'), en: document.getElementById('lang-en') };
  for (const [code, btn] of Object.entries(buttons)) {
    btn?.addEventListener('click', () => i18n.setLang(code));
  }
  i18n.onChange((lang) => {
    for (const [code, btn] of Object.entries(buttons)) {
      btn?.classList.toggle('active', code === lang);
    }
  });
}

// Sanity helper used by app test suites: assert en/vi key parity.
export function langKeysMatch(STRINGS) {
  const en = Object.keys(STRINGS.en).sort();
  const vi = Object.keys(STRINGS.vi).sort();
  return en.length === vi.length && en.every((k, i) => k === vi[i]);
}
