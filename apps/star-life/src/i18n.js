import { createI18n } from '@edu-playgrounds/shared';

export const STRINGS = {
  en: {
    title: 'Star Life Cycle',
    modeExplore: '🔭 Explore by mass',
    modeLife: '⏳ A star’s life',
    modeHR: '📊 HR diagram',

    massLabel: 'Star mass (× the Sun)',
    lifeLabel: 'Life progress',
    play: '▶ Play',
    pause: '⏸ Pause',

    exploreHint: 'Drag the mass slider — heavier stars are hotter, bluer, brighter… and die far sooner.',
    lifeHint: 'Scrub one star’s whole life: nebula → star → giant → remnant. (Set its birth mass in “Explore” first.)',
    hrHint: 'Every star sits somewhere on this map of brightness vs. temperature. Find yours!',

    exploreWhy:
      'A star’s mass decides almost everything. Heavier stars burn their fuel furiously: they shine thousands of times brighter, glow blue-white instead of red — and run out in a few million years instead of billions. Mass is destiny.',
    lifeWhy:
      'Stars are NOT eternal and they don’t “burn” like fire. They fuse hydrogen into helium for most of their life, swell into a giant when the core fuel runs low, then end as a white dwarf, neutron star, or black hole — set by their birth mass.',
    hrWhy:
      'The Hertzsprung–Russell diagram is astronomy’s most important chart. Hot stars sit left, bright stars sit up. Most stars live on the diagonal “main sequence”; giants sit top-right, tiny white dwarfs bottom-left.',

    // readouts
    luminosity: 'Brightness',
    temperature: 'Surface temp',
    radius: 'Radius',
    lifetime: 'Lifetime',
    spectralType: 'Spectral type',
    sunsBrightness: '× the Sun',
    sunsRadius: '× the Sun',
    stage: 'Stage',
    fate: 'Final fate',

    // stages
    nebula: 'Gas cloud (nebula)',
    protostar: 'Protostar',
    mainSequence: 'Main sequence',
    giant: 'Giant',
    remnant: 'Remnant',

    // remnants / fate
    whiteDwarf: '⚪ White dwarf — a slowly cooling ember',
    neutronStar: '🔵 Neutron star — a city-sized super-dense core',
    blackHole: '🕳️ Black hole — gravity so strong even light can’t escape',
    supernova: '💥 Goes supernova first!',
    noSupernova: 'Puffs off a planetary nebula',

    // HR reference star names
    sun: 'Sun',
    sirius: 'Sirius',
    betelgeuse: 'Betelgeuse',
    proxima: 'Proxima',
    rigel: 'Rigel',
    axisTemp: 'Hotter →← Cooler',
    axisLum: 'Brighter ↑',
    yourStar: 'Your star',
  },
  vi: {
    title: 'Vòng đời ngôi sao',
    modeExplore: '🔭 Khám phá theo khối lượng',
    modeLife: '⏳ Cuộc đời một ngôi sao',
    modeHR: '📊 Biểu đồ HR',

    massLabel: 'Khối lượng sao (× Mặt Trời)',
    lifeLabel: 'Tiến trình cuộc đời',
    play: '▶ Chạy',
    pause: '⏸ Dừng',

    exploreHint: 'Kéo thanh khối lượng — sao càng nặng càng nóng, càng xanh, càng sáng… và chết càng sớm.',
    lifeHint: 'Tua cả đời một ngôi sao: tinh vân → sao → sao khổng lồ → tàn tích. (Chọn khối lượng lúc sinh ở “Khám phá” trước.)',
    hrHint: 'Mỗi ngôi sao nằm ở một chỗ trên bản đồ độ sáng – nhiệt độ này. Tìm sao của em nhé!',

    exploreWhy:
      'Khối lượng quyết định gần như mọi thứ của một ngôi sao. Sao càng nặng càng đốt nhiên liệu dữ dội: sáng gấp hàng nghìn lần, phát ánh xanh-trắng thay vì đỏ — và cạn nhiên liệu chỉ sau vài triệu năm thay vì hàng tỉ năm. Khối lượng là số phận.',
    lifeWhy:
      'Ngôi sao KHÔNG vĩnh cửu, và cũng KHÔNG “cháy” như lửa. Phần lớn đời mình nó tổng hợp hydro thành heli; khi lõi gần cạn nhiên liệu nó phình thành sao khổng lồ, rồi kết thúc thành sao lùn trắng, sao neutron hay lỗ đen — tùy khối lượng lúc sinh ra.',
    hrWhy:
      'Biểu đồ Hertzsprung–Russell là bản đồ quan trọng nhất của thiên văn. Sao nóng nằm bên trái, sao sáng nằm phía trên. Đa số sao nằm trên đường chéo “dải chính”; sao khổng lồ ở góc trên-phải, sao lùn trắng tí hon ở góc dưới-trái.',

    luminosity: 'Độ sáng',
    temperature: 'Nhiệt độ bề mặt',
    radius: 'Bán kính',
    lifetime: 'Tuổi thọ',
    spectralType: 'Loại quang phổ',
    sunsBrightness: '× Mặt Trời',
    sunsRadius: '× Mặt Trời',
    stage: 'Giai đoạn',
    fate: 'Kết cục',

    nebula: 'Đám mây khí (tinh vân)',
    protostar: 'Tiền sao',
    mainSequence: 'Dải chính',
    giant: 'Sao khổng lồ',
    remnant: 'Tàn tích',

    whiteDwarf: '⚪ Sao lùn trắng — than hồng nguội dần',
    neutronStar: '🔵 Sao neutron — lõi siêu đặc chỉ nhỏ như một thành phố',
    blackHole: '🕳️ Lỗ đen — hấp dẫn mạnh đến mức ánh sáng cũng không thoát ra',
    supernova: '💥 Nổ siêu tân tinh trước đã!',
    noSupernova: 'Thổi bay lớp vỏ thành tinh vân hành tinh',

    sun: 'Mặt Trời',
    sirius: 'Sao Thiên Lang',
    betelgeuse: 'Sao Tâm Túc (Betelgeuse)',
    proxima: 'Proxima',
    rigel: 'Sao Sâm Túc (Rigel)',
    axisTemp: 'Nóng hơn →← Lạnh hơn',
    axisLum: 'Sáng hơn ↑',
    yourStar: 'Sao của em',
  },
};

export const i18n = createI18n(STRINGS);
