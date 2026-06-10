export const STRINGS = {
  en: {
    title: 'Solar System',
    speed: 'Speed',
    pause: 'Pause',
    resume: 'Resume',
    orbits: 'Orbits',
    labels: 'Labels',
    resetView: 'View full system',
    hint: 'Click a planet to explore • Drag to rotate • Scroll to zoom',
    paused: 'Paused',
    // fact labels
    diameter: 'Diameter',
    distanceFromSun: 'Distance from Sun',
    yearLength: 'Year length',
    moons: 'Moons',
    surfaceTemp: 'Surface temperature',
    age: 'Age',
    // fact units
    millionKm: 'million km',
    earthDays: 'Earth days',
    earthYears: 'Earth years',
  },
  vi: {
    title: 'Hệ Mặt Trời',
    speed: 'Tốc độ',
    pause: 'Tạm dừng',
    resume: 'Tiếp tục',
    orbits: 'Quỹ đạo',
    labels: 'Nhãn',
    resetView: 'Xem toàn cảnh',
    hint: 'Nhấp vào hành tinh để khám phá • Kéo để xoay • Lăn chuột để thu phóng',
    paused: 'Đang dừng',
    diameter: 'Đường kính',
    distanceFromSun: 'Khoảng cách tới Mặt Trời',
    yearLength: 'Độ dài một năm',
    moons: 'Vệ tinh',
    surfaceTemp: 'Nhiệt độ bề mặt',
    age: 'Tuổi',
    millionKm: 'triệu km',
    earthDays: 'ngày Trái Đất',
    earthYears: 'năm Trái Đất',
  },
};

let currentLang = 'vi';
const listeners = [];

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  if (!STRINGS[lang]) throw new Error(`Unsupported language: ${lang}`);
  currentLang = lang;
  listeners.forEach((fn) => fn(lang));
}

export function onLangChange(fn) {
  listeners.push(fn);
}

export function t(key) {
  const value = STRINGS[currentLang][key];
  if (value === undefined) throw new Error(`Missing i18n key: ${key}`);
  return value;
}

// Resolve a value that may be a plain string or an { en, vi } object.
export function localized(value) {
  if (value && typeof value === 'object') return value[currentLang];
  return value;
}

// Apply translations to all elements carrying data-i18n attributes.
export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}
