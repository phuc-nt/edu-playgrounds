import { createI18n } from '@edu-playgrounds/shared';

export const STRINGS = {
  en: {
    title: 'Night Sky',
    modeSky: '🌃 Sky from a place',
    modeSphere: '🔭 Celestial sphere',
    modeTour: '✨ Famous constellations',

    placeLabel: 'Where are you?',
    timeLabel: 'Time of night',
    dateLabel: 'Day of year',
    play: '▶ Time-lapse',
    pause: '⏸ Pause',

    skyHint: 'Pick a city and drag the time — watch the whole sky wheel overhead through the night.',
    sphereHint: 'This is the celestial sphere: every star pinned to one giant ball around Earth. Spin it!',
    tourHint: 'Tap a constellation to fly to it. Those stars only LOOK close — they’re wildly far apart.',

    skyWhy:
      'Stars rise in the east and set in the west — but it’s really the EARTH turning, not the sky. From the North Pole stars circle overhead and never set; from the equator they rise straight up. Your latitude decides what you can see.',
    sphereWhy:
      'For thousands of years people imagined the stars fixed to a giant sphere around Earth. They’re not — they sit at wildly different distances — but the “celestial sphere” is still a handy map, because all we can tell from here is each star’s direction.',
    tourWhy:
      'A constellation is a line-of-sight illusion. The stars of Orion’s belt look like a neat row, but some are hundreds of light-years farther than others — they’re not neighbors at all. Different cultures drew totally different pictures from the same stars.',

    // readouts
    visibleStars: 'Stars above the horizon',
    brightest: 'Brightest up now',
    facing: 'Facing',
    altitude: 'Height above horizon',
    constellation: 'Constellation',
    notUp: 'below the horizon right now',
    localTime: 'Local time',

    // compass
    north: 'N', east: 'E', south: 'S', west: 'W',
    zenith: 'straight up (zenith)',

    // places
    hanoi: 'Hà Nội', hcmc: 'Hồ Chí Minh City', tokyo: 'Tokyo',
    london: 'London', sydney: 'Sydney', equator: 'Equator', northPole: 'North Pole',

    // constellation names (English)
    Ori: 'Orion (the Hunter)',
    UMa: 'Ursa Major (Great Bear / Big Dipper)',
    UMi: 'Ursa Minor (Little Bear)',
    Cas: 'Cassiopeia (the W)',
    Cyg: 'Cygnus (the Swan)',
    Lyr: 'Lyra',
    Aql: 'Aquila (the Eagle)',
    Sco: 'Scorpius',
    Sgr: 'Sagittarius',
    Leo: 'Leo (the Lion)',
    Tau: 'Taurus (the Bull)',
    Gem: 'Gemini (the Twins)',
    CMa: 'Canis Major (Great Dog)',
    Cru: 'Crux (Southern Cross)',
    Boo: 'Boötes',
    And: 'Andromeda',
  },
  vi: {
    title: 'Bầu trời đêm',
    modeSky: '🌃 Trời từ một nơi',
    modeSphere: '🔭 Thiên cầu',
    modeTour: '✨ Chòm sao nổi tiếng',

    placeLabel: 'Em đang ở đâu?',
    timeLabel: 'Giờ trong đêm',
    dateLabel: 'Ngày trong năm',
    play: '▶ Tua thời gian',
    pause: '⏸ Dừng',

    skyHint: 'Chọn một thành phố rồi kéo giờ — xem cả bầu trời quay tròn trên đầu suốt đêm.',
    sphereHint: 'Đây là thiên cầu: mọi ngôi sao gắn lên một quả cầu khổng lồ quanh Trái Đất. Xoay thử nhé!',
    tourHint: 'Bấm vào một chòm sao để bay tới. Các sao đó chỉ TRÔNG gần nhau — thật ra cách nhau rất xa.',

    skyWhy:
      'Sao mọc ở đằng đông, lặn ở đằng tây — nhưng thật ra là TRÁI ĐẤT quay, không phải bầu trời. Ở Bắc Cực, sao quay vòng trên đầu và không bao giờ lặn; ở xích đạo, sao mọc thẳng lên. Vĩ độ nơi em đứng quyết định em thấy được gì.',
    sphereWhy:
      'Suốt hàng nghìn năm, con người tưởng các sao gắn cố định lên một quả cầu khổng lồ quanh Trái Đất. Không phải vậy — chúng cách ta những khoảng rất khác nhau — nhưng “thiên cầu” vẫn là tấm bản đồ tiện lợi, vì từ Trái Đất ta chỉ biết được HƯỚNG của mỗi ngôi sao.',
    tourWhy:
      'Chòm sao là ảo ảnh theo đường ngắm. Ba sao trên thắt lưng Orion trông thẳng hàng, nhưng có sao xa hơn sao kia hàng trăm năm ánh sáng — chúng chẳng hề gần nhau. Mỗi nền văn hóa lại vẽ những hình hoàn toàn khác từ cùng những ngôi sao đó.',

    visibleStars: 'Số sao trên đường chân trời',
    brightest: 'Sao sáng nhất đang mọc',
    facing: 'Đang nhìn về',
    altitude: 'Độ cao trên chân trời',
    constellation: 'Chòm sao',
    notUp: 'đang ở dưới chân trời',
    localTime: 'Giờ địa phương',

    north: 'B', east: 'Đ', south: 'N', west: 'T',
    zenith: 'ngay trên đỉnh đầu (thiên đỉnh)',

    hanoi: 'Hà Nội', hcmc: 'TP Hồ Chí Minh', tokyo: 'Tokyo',
    london: 'London', sydney: 'Sydney', equator: 'Xích đạo', northPole: 'Bắc Cực',

    Ori: 'Lạp Hộ (Orion — Thợ Săn)',
    UMa: 'Đại Hùng (Gấu Lớn / Bắc Đẩu)',
    UMi: 'Tiểu Hùng (Gấu Nhỏ)',
    Cas: 'Tiên Hậu (Cassiopeia — hình chữ W)',
    Cyg: 'Thiên Nga (Cygnus)',
    Lyr: 'Thiên Cầm (Lyra — cây đàn)',
    Aql: 'Thiên Ưng (Aquila — Đại Bàng)',
    Sco: 'Thiên Yết (Bọ Cạp)',
    Sgr: 'Nhân Mã (Sagittarius)',
    Leo: 'Sư Tử (Leo)',
    Tau: 'Kim Ngưu (Con Bò)',
    Gem: 'Song Tử (Cặp Sinh Đôi)',
    CMa: 'Đại Khuyển (Chó Lớn)',
    Cru: 'Nam Thập Tự (Chữ Thập Phương Nam)',
    Boo: 'Mục Phu (Boötes)',
    And: 'Tiên Nữ (Andromeda)',
  },
};

export const i18n = createI18n(STRINGS);
