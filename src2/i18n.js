// v2 i18n: same mechanism as v1, with extra strings for the educational
// activities. Imports the v1 dictionaries and extends them.
import { STRINGS as V1 } from '../src/i18n.js';

export const STRINGS = {
  en: {
    ...V1.en,
    loading: 'Loading the universe…',
    didYouKnow: 'Did you know?',
    tour: 'Space tour',
    quiz: 'Quiz',
    weight: 'Space scale',
    prev: 'Back',
    next: 'Next',
    finish: 'Finish',
    nextQuestion: 'Next question',
    playAgain: 'Play again',
    correct: 'Correct! 🎉',
    incorrect: 'Not quite! 😅',
    question: 'Question',
    weightTitle: 'Space scale',
    weightIntro: 'Type your weight to see how heavy you would be on other worlds!',
    weightFun: 'You weigh the same everywhere in your heart 💖 — only gravity changes!',
    quizScore: 'You got {score}/{total} right!',
    quizGreat: 'Amazing! You are a space expert! 🌟',
    quizGood: 'Great job! Keep exploring! 🚀',
    quizTryAgain: 'Nice try! Take the tour and play again! 💪',
  },
  vi: {
    ...V1.vi,
    loading: 'Đang tải vũ trụ…',
    didYouKnow: 'Bạn có biết?',
    tour: 'Du hành',
    quiz: 'Đố vui',
    weight: 'Cân vũ trụ',
    prev: 'Trước',
    next: 'Tiếp',
    finish: 'Kết thúc',
    nextQuestion: 'Câu tiếp theo',
    playAgain: 'Chơi lại',
    correct: 'Đúng rồi! 🎉',
    incorrect: 'Chưa đúng! 😅',
    question: 'Câu',
    weightTitle: 'Cân nặng vũ trụ',
    weightIntro: 'Nhập cân nặng của em để xem em nặng bao nhiêu trên các hành tinh khác!',
    weightFun: 'Ở đâu em cũng đáng yêu như nhau 💖 — chỉ có lực hút là thay đổi thôi!',
    quizScore: 'Em trả lời đúng {score}/{total} câu!',
    quizGreat: 'Tuyệt vời! Em là chuyên gia vũ trụ! 🌟',
    quizGood: 'Giỏi lắm! Tiếp tục khám phá nhé! 🚀',
    quizTryAgain: 'Cố gắng tốt lắm! Hãy đi du hành rồi chơi lại nhé! 💪',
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

export function t(key, params) {
  let value = STRINGS[currentLang][key];
  if (value === undefined) throw new Error(`Missing i18n key: ${key}`);
  if (params) {
    for (const [k, v] of Object.entries(params)) value = value.replace(`{${k}}`, v);
  }
  return value;
}

export function localized(value) {
  if (value && typeof value === 'object') return value[currentLang];
  return value;
}

export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}
