import { createI18n } from '@edu-playgrounds/shared';

export const STRINGS = {
  en: {
    title: '💧 The Water Cycle',
    heat: '☀️ Sun heat',
    wind: '💨 Wind',
    play: '▶ Play',
    pause: '⏸ Pause',
    hint: 'Turn up the sun and the wind, then click each label to learn what happens there!',
    close: 'Close ✕',
    evaporation: 'Evaporation',
    condensation: 'Condensation',
    precipitation: 'Rain',
    runoff: 'Runoff',
    evaporationText:
      'The sun heats the sea, and tiny invisible water particles float up into the sky like steam from hot soup. Hotter sun = faster evaporation — try the slider!',
    condensationText:
      'High in the sky it is cold. The water vapor huddles together around dust and becomes tiny droplets — that is what a cloud is made of!',
    precipitationText:
      'When a cloud collects too many droplets, they become heavy and fall down as rain (or snow on cold mountain tops!).',
    runoffText:
      'Rainwater runs down the mountain into streams and rivers, and the rivers carry it back to the sea. Then the cycle starts all over again — the same water, traveling forever!',
  },
  vi: {
    title: '💧 Vòng tuần hoàn của nước',
    heat: '☀️ Sức nóng Mặt Trời',
    wind: '💨 Gió',
    play: '▶ Chạy',
    pause: '⏸ Dừng',
    hint: 'Tăng nắng và gió lên, rồi nhấp vào từng nhãn để tìm hiểu chuyện gì xảy ra ở đó nhé!',
    close: 'Đóng ✕',
    evaporation: 'Bốc hơi',
    condensation: 'Ngưng tụ',
    precipitation: 'Mưa rơi',
    runoff: 'Dòng chảy',
    evaporationText:
      'Mặt Trời sưởi ấm mặt biển, những hạt nước nhỏ xíu vô hình bay lên trời như hơi bốc lên từ bát phở nóng. Nắng càng to, nước bốc hơi càng nhanh — em thử kéo thanh trượt xem!',
    condensationText:
      'Trên cao trời rất lạnh. Hơi nước túm tụm lại quanh các hạt bụi li ti và biến thành những giọt nước tí hon — đám mây chính là hàng tỉ giọt nước như thế đấy!',
    precipitationText:
      'Khi đám mây gom quá nhiều giọt nước, chúng nặng dần rồi rơi xuống thành mưa (trên đỉnh núi lạnh thì thành tuyết!).',
    runoffText:
      'Nước mưa chảy từ trên núi xuống thành suối, thành sông, rồi sông đưa nước về lại biển. Và vòng tuần hoàn lại bắt đầu — vẫn là những hạt nước ấy, du hành mãi mãi!',
  },
};

export const i18n = createI18n(STRINGS);
