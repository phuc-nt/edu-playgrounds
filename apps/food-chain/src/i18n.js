import { createI18n } from '@edu-playgrounds/shared';

export const STRINGS = {
  en: {
    title: '🦊 Food Chain: Grass · Rabbits · Foxes',
    grass: '🌿 Grass',
    rabbit: '🐰 Rabbits',
    fox: '🦊 Foxes',
    addGrass: '+10 🌿',
    addRabbit: '+5 🐰',
    addFox: '+2 🦊',
    removeFoxes: 'What if foxes disappear?',
    reset: '↺ Restart',
    play: '▶ Play',
    pause: '⏸ Pause',
    speed: 'Speed',
    hint: 'Watch the populations rise and fall — then try removing the foxes!',
    chartTitle: 'Population over time',
    extinctRabbits: '🐰 The rabbits are gone! With nothing to eat, the foxes will starve too…',
    extinctFoxes: '🦊 The foxes are gone! Watch the rabbits multiply… until the grass runs out.',
    whyText:
      'Grass feeds rabbits, rabbits feed foxes. If foxes disappear, rabbits multiply fast and eat ALL the grass — then the rabbits starve too. Every creature in a food chain matters, even the predators!',
  },
  vi: {
    title: '🦊 Chuỗi thức ăn: Cỏ · Thỏ · Cáo',
    grass: '🌿 Cỏ',
    rabbit: '🐰 Thỏ',
    fox: '🦊 Cáo',
    addGrass: '+10 🌿',
    addRabbit: '+5 🐰',
    addFox: '+2 🦊',
    removeFoxes: 'Nếu cáo biến mất thì sao?',
    reset: '↺ Chơi lại',
    play: '▶ Chạy',
    pause: '⏸ Dừng',
    speed: 'Tốc độ',
    hint: 'Quan sát số lượng từng loài lên xuống — rồi thử cho cáo biến mất xem!',
    chartTitle: 'Số lượng theo thời gian',
    extinctRabbits: '🐰 Thỏ biến mất rồi! Không còn gì để ăn, cáo cũng sẽ đói…',
    extinctFoxes: '🦊 Cáo biến mất rồi! Xem thỏ sinh sôi… cho đến khi cỏ bị ăn sạch.',
    whyText:
      'Cỏ nuôi thỏ, thỏ nuôi cáo. Nếu cáo biến mất, thỏ sinh sôi rất nhanh và ăn SẠCH cỏ — rồi chính thỏ cũng bị đói. Trong chuỗi thức ăn, loài nào cũng quan trọng, kể cả kẻ săn mồi!',
  },
};

export const i18n = createI18n(STRINGS);
