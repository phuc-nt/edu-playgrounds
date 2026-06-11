import { createI18n } from '@edu-playgrounds/shared';

export const STRINGS = {
  en: {
    title: '🌋 Plate Tectonics',
    divergent: '↔️ Pulling apart',
    convergent: '→← Colliding',
    transform: '⇄ Sliding past',
    speed: 'Plate speed',
    play: '▶ Play',
    pause: '⏸ Pause',
    divergentHint: 'The plates pull apart — magma rises up and hardens into brand-new sea floor!',
    convergentHint: 'The ocean plate dives under the continent — making volcanoes and mountains!',
    transformHint: 'The plates grind past each other. Watch the stress build up… then SNAP!',
    divergentWhy:
      'Where plates pull apart, hot melted rock (magma) rises from below to fill the gap. It cools into new crust — the sea floor grows wider every year, about as fast as your fingernails grow!',
    convergentWhy:
      'When an ocean plate meets a continent, the heavier ocean plate dives underneath. Deep down it melts, and the magma pushes up through cracks — that is how volcanoes are born. The squeeze also folds the land into mountains!',
    transformWhy:
      'These plates slide past each other, but their rough edges get stuck. Stress builds for years… then the rocks suddenly snap and slip — that jolt is an earthquake!',
    divergentExample: '🌍 Real example: the Mid-Atlantic Ridge — the Atlantic Ocean widens ~2.5 cm every year.',
    convergentExample: '🌍 Real examples: the Andes mountains; Mount Fuji in Japan; the Himalayas (two continents colliding!).',
    transformExample: '🌍 Real example: the San Andreas Fault in California.',
    stress: 'Stress',
    quake: '⚡ EARTHQUAKE! Magnitude',
    oceanPlate: 'Ocean plate',
    continentPlate: 'Continental plate',
    magma: 'Magma',
    newCrust: 'New crust',
  },
  vi: {
    title: '🌋 Kiến tạo mảng',
    divergent: '↔️ Tách xa nhau',
    convergent: '→← Va vào nhau',
    transform: '⇄ Trượt qua nhau',
    speed: 'Tốc độ mảng',
    play: '▶ Chạy',
    pause: '⏸ Dừng',
    divergentHint: 'Hai mảng tách xa nhau — magma trào lên và đông cứng thành đáy biển mới tinh!',
    convergentHint: 'Mảng đại dương chui xuống dưới lục địa — tạo ra núi lửa và núi cao!',
    transformHint: 'Hai mảng nghiến qua nhau. Xem ứng suất tích dần… rồi RẮC!',
    divergentWhy:
      'Nơi hai mảng tách ra, đá nóng chảy (magma) từ dưới sâu trào lên lấp đầy khe hở. Nó nguội đi thành vỏ mới — đáy biển mỗi năm một rộng ra, nhanh cỡ… móng tay em mọc đấy!',
    convergentWhy:
      'Khi mảng đại dương gặp lục địa, mảng đại dương nặng hơn nên chui xuống dưới. Xuống sâu nó bị nung chảy, magma len lên theo khe nứt — núi lửa ra đời như thế. Lực ép còn xô đất đá dồn lại thành những dãy núi!',
    transformWhy:
      'Hai mảng này trượt qua nhau, nhưng mép đá gồ ghề bị mắc kẹt. Ứng suất tích lũy hàng năm trời… rồi đá đột ngột gãy và trượt — cú giật đó chính là động đất!',
    divergentExample: '🌍 Ví dụ thật: Sống núi giữa Đại Tây Dương — đại dương rộng thêm ~2,5 cm mỗi năm.',
    convergentExample: '🌍 Ví dụ thật: dãy Andes; núi Phú Sĩ ở Nhật; dãy Himalaya (hai lục địa va nhau!).',
    transformExample: '🌍 Ví dụ thật: đứt gãy San Andreas ở California, Mỹ.',
    stress: 'Ứng suất',
    quake: '⚡ ĐỘNG ĐẤT! Cường độ',
    oceanPlate: 'Mảng đại dương',
    continentPlate: 'Mảng lục địa',
    magma: 'Magma',
    newCrust: 'Vỏ mới',
  },
};

export const i18n = createI18n(STRINGS);
