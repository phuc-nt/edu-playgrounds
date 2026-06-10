// v2 data: inherits the v1 dataset and enriches it with textures, surface
// gravity (relative to Earth), kid-friendly fun facts, the Moon, a quiz and
// a guided tour. Orbital math is re-exported unchanged from v1.
import { SUN as SUN_V1, PLANETS as PLANETS_V1 } from '../src/planets.js';
export { orbitalAngularSpeed, rotationAngularSpeed, orbitPosition } from '../src/planets.js';

const EXTRAS = {
  sun: {
    texture: '/textures/2k_sun.jpg',
    emoji: '☀️',
    gravity: 27.9,
    funFact: {
      en: 'About 1.3 million Earths could fit inside the Sun. If the Sun were a beach ball, Earth would be a tiny pea!',
      vi: 'Khoảng 1,3 triệu Trái Đất có thể nhét vừa bên trong Mặt Trời. Nếu Mặt Trời là quả bóng chuyền thì Trái Đất chỉ bé như hạt đậu!',
    },
  },
  mercury: {
    texture: '/textures/2k_mercury.jpg',
    emoji: '🪨',
    gravity: 0.38,
    funFact: {
      en: 'A day on Mercury is longer than its year! It also has wrinkles, like a dried apple.',
      vi: 'Một ngày trên Sao Thủy còn dài hơn cả một năm của nó! Bề mặt nó nhăn nheo như quả táo bị héo.',
    },
  },
  venus: {
    texture: '/textures/2k_venus_atmosphere.jpg',
    emoji: '🌕',
    gravity: 0.91,
    funFact: {
      en: 'Venus is hot enough to melt a pizza in seconds — about 465°C, hotter than your oven at home!',
      vi: 'Sao Kim nóng tới mức làm chảy chiếc bánh pizza trong vài giây — khoảng 465°C, nóng hơn cả lò nướng ở nhà em!',
    },
  },
  earth: {
    texture: '/textures/2k_earth_daymap.jpg',
    cloudsTexture: '/textures/2k_earth_clouds.jpg',
    emoji: '🌍',
    gravity: 1,
    funFact: {
      en: 'Earth is the only planet not named after a god. And it\'s the only place we know with chocolate… and life!',
      vi: 'Trái Đất là hành tinh duy nhất không được đặt theo tên một vị thần. Và là nơi duy nhất ta biết có sô-cô-la… và sự sống!',
    },
  },
  mars: {
    texture: '/textures/2k_mars.jpg',
    emoji: '🔴',
    gravity: 0.38,
    funFact: {
      en: 'On Mars you could jump 3 times higher than on Earth. Its sunsets are blue!',
      vi: 'Trên Sao Hỏa em có thể nhảy cao gấp 3 lần ở Trái Đất. Hoàng hôn ở đó có màu xanh dương!',
    },
  },
  jupiter: {
    texture: '/textures/2k_jupiter.jpg',
    emoji: '🟠',
    gravity: 2.53,
    funFact: {
      en: 'Jupiter is like the solar system\'s vacuum cleaner — its gravity catches comets so they don\'t hit Earth!',
      vi: 'Sao Mộc giống như chiếc máy hút bụi của hệ mặt trời — lực hút của nó tóm các sao chổi để chúng không đâm vào Trái Đất!',
    },
  },
  saturn: {
    texture: '/textures/2k_saturn.jpg',
    ringTexture: '/textures/2k_saturn_ring_alpha.png',
    emoji: '🪐',
    gravity: 1.07,
    funFact: {
      en: 'Saturn\'s rings are made of billions of ice chunks — some as small as candy, some as big as a school bus!',
      vi: 'Vành đai Sao Thổ làm từ hàng tỷ mảnh băng — có mảnh nhỏ như viên kẹo, có mảnh to bằng chiếc xe buýt trường học!',
    },
  },
  uranus: {
    texture: '/textures/2k_uranus.jpg',
    emoji: '🔵',
    gravity: 0.89,
    funFact: {
      en: 'Uranus rolls around the Sun lying on its side, like a bowling ball. It smells like rotten eggs!',
      vi: 'Sao Thiên Vương lăn quanh Mặt Trời trong tư thế nằm nghiêng, như quả bóng bowling. Nó còn có mùi trứng thối nữa!',
    },
  },
  neptune: {
    texture: '/textures/2k_neptune.jpg',
    emoji: '💙',
    gravity: 1.14,
    funFact: {
      en: 'Neptune\'s winds blow faster than a fighter jet — up to 2,100 km/h. And it may rain diamonds there!',
      vi: 'Gió trên Sao Hải Vương thổi nhanh hơn máy bay phản lực — tới 2.100 km/h. Ở đó có thể còn có mưa kim cương!',
    },
  },
};

export const SUN = { ...SUN_V1, ...EXTRAS.sun };
export const PLANETS = PLANETS_V1.map((p) => ({ ...p, ...EXTRAS[p.id] }));

export const MOON = {
  id: 'moon',
  name: { en: 'The Moon', vi: 'Mặt Trăng' },
  displayRadius: 0.27,
  orbitRadius: 1.9, // around Earth
  orbitalPeriodDays: 27.3,
  rotationPeriodHours: 655.7,
  texture: '/textures/2k_moon.jpg',
  emoji: '🌙',
  gravity: 0.17,
  color: 0xbbbbbb,
  description: {
    en: 'Earth\'s only natural satellite. Twelve astronauts have walked on it — the farthest humans have ever traveled.',
    vi: 'Vệ tinh tự nhiên duy nhất của Trái Đất. Đã có 12 phi hành gia đặt chân lên đây — nơi xa nhất con người từng đến.',
  },
  facts: {
    diameter: { value: '3,475 km' },
    yearLength: { value: '27.3 ', unit: 'earthDays' },
    moons: { value: '—' },
  },
  funFact: {
    en: 'The Moon is slowly drifting away from us — about 3.8 cm every year, the speed your fingernails grow!',
    vi: 'Mặt Trăng đang từ từ trôi xa chúng ta — mỗi năm khoảng 3,8 cm, đúng bằng tốc độ móng tay em mọc!',
  },
};

export const MILKY_WAY_TEXTURE = '/textures/2k_stars_milky_way.jpg';

// ---------- Guided tour (in order from the Sun outward) ----------
export const TOUR_STOPS = [
  {
    id: 'sun',
    text: {
      vi: 'Chào mừng em lên tàu vũ trụ! 🚀 Điểm dừng đầu tiên: Mặt Trời — ngôi sao khổng lồ của chúng ta. Nó to đến mức chứa được 1,3 triệu Trái Đất và cho chúng ta ánh sáng, hơi ấm mỗi ngày.',
      en: 'Welcome aboard the spaceship! 🚀 First stop: the Sun — our giant star. It is so big that 1.3 million Earths could fit inside, and it gives us light and warmth every day.',
    },
  },
  {
    id: 'mercury',
    text: {
      vi: 'Đây là Sao Thủy — hành tinh nhỏ nhất và chạy nhanh nhất! Nó chỉ cần 88 ngày để chạy hết một vòng quanh Mặt Trời, nên người La Mã đặt tên nó theo vị thần đưa thư có đôi giày cánh.',
      en: 'This is Mercury — the smallest and fastest planet! It races around the Sun in just 88 days, so the Romans named it after their messenger god with winged shoes.',
    },
  },
  {
    id: 'venus',
    text: {
      vi: 'Sao Kim — "ngôi sao" sáng nhất trên bầu trời đêm, nhưng thực ra là hành tinh nóng nhất! Mây của nó làm từ axit, và nó quay ngược chiều: ở đây Mặt Trời mọc đằng Tây đấy!',
      en: 'Venus — the brightest "star" in the night sky, but actually the hottest planet! Its clouds are made of acid, and it spins backwards: here the Sun rises in the west!',
    },
  },
  {
    id: 'earth',
    text: {
      vi: 'Nhà của chúng ta — Trái Đất! 🌍 Hành tinh xanh duy nhất có nước, không khí và sự sống. Nhìn kìa, có cả Mặt Trăng đang bay quanh nữa! Hãy luôn giữ gìn ngôi nhà xinh đẹp này nhé.',
      en: 'Our home — Earth! 🌍 The only blue planet with water, air, and life. Look, the Moon is circling around it too! Let\'s always take good care of this beautiful home.',
    },
  },
  {
    id: 'mars',
    text: {
      vi: 'Sao Hỏa — Hành tinh Đỏ! Màu đỏ là do bụi gỉ sắt phủ khắp nơi. Đây là nơi con người muốn đến thăm tiếp theo. Em có muốn trở thành phi hành gia đầu tiên đặt chân lên Sao Hỏa không?',
      en: 'Mars — the Red Planet! It\'s red because rusty iron dust covers everything. This is where humans want to visit next. Would you like to be the first astronaut to walk on Mars?',
    },
  },
  {
    id: 'jupiter',
    text: {
      vi: 'Ôi, Sao Mộc khổng lồ! Hành tinh lớn nhất, to hơn tất cả các hành tinh khác cộng lại. Vết đỏ lớn trên mình nó là một cơn bão đã thổi suốt hơn 300 năm — to hơn cả Trái Đất!',
      en: 'Wow, giant Jupiter! The biggest planet — larger than all the other planets combined. The big red spot on it is a storm that has raged for over 300 years — bigger than Earth itself!',
    },
  },
  {
    id: 'saturn',
    text: {
      vi: 'Sao Thổ — hành tinh đẹp nhất với chiếc vành đai lộng lẫy làm từ hàng tỷ viên băng lấp lánh. Nó nhẹ đến mức nếu có một bồn tắm đủ to, nó sẽ nổi lềnh bềnh trên nước!',
      en: 'Saturn — the most beautiful planet, with gorgeous rings made of billions of sparkling ice pieces. It\'s so light that if you had a big enough bathtub, it would float!',
    },
  },
  {
    id: 'uranus',
    text: {
      vi: 'Sao Thiên Vương — hành tinh "lười biếng" nằm nghiêng mà lăn! Nó màu xanh ngọc vì có khí mê-tan, và lạnh ơi là lạnh: âm 224 độ C. Nhớ mặc áo ấm nếu ghé thăm nhé!',
      en: 'Uranus — the "lazy" planet that rolls on its side! It\'s teal because of methane gas, and it is freezing cold: minus 224°C. Bring a warm coat if you visit!',
    },
  },
  {
    id: 'neptune',
    text: {
      vi: 'Điểm dừng cuối: Sao Hải Vương xanh thẳm — hành tinh xa nhất, nơi gió thổi nhanh hơn máy bay! Chuyến du hành kết thúc rồi. Em đã trở thành nhà thám hiểm vũ trụ thực thụ! 🏅',
      en: 'Last stop: deep-blue Neptune — the farthest planet, where winds blow faster than a jet plane! Our journey ends here. You are now a real space explorer! 🏅',
    },
  },
];

// ---------- Quiz (kid-friendly, bilingual) ----------
export const QUIZ = [
  {
    q: { vi: 'Hành tinh nào gần Mặt Trời nhất?', en: 'Which planet is closest to the Sun?' },
    options: [
      { vi: 'Sao Thủy', en: 'Mercury' },
      { vi: 'Sao Kim', en: 'Venus' },
      { vi: 'Trái Đất', en: 'Earth' },
      { vi: 'Sao Hỏa', en: 'Mars' },
    ],
    answer: 0,
    explain: { vi: 'Sao Thủy gần Mặt Trời nhất, chỉ cách 58 triệu km!', en: 'Mercury is closest, only 58 million km away!' },
  },
  {
    q: { vi: 'Hành tinh nào được gọi là "Hành tinh Đỏ"?', en: 'Which planet is called the "Red Planet"?' },
    options: [
      { vi: 'Sao Mộc', en: 'Jupiter' },
      { vi: 'Sao Hỏa', en: 'Mars' },
      { vi: 'Sao Kim', en: 'Venus' },
      { vi: 'Sao Thổ', en: 'Saturn' },
    ],
    answer: 1,
    explain: { vi: 'Sao Hỏa đỏ vì bụi gỉ sắt phủ khắp bề mặt.', en: 'Mars is red because rusty iron dust covers its surface.' },
  },
  {
    q: { vi: 'Hành tinh nào lớn nhất hệ Mặt Trời?', en: 'Which is the biggest planet in the solar system?' },
    options: [
      { vi: 'Trái Đất', en: 'Earth' },
      { vi: 'Sao Thổ', en: 'Saturn' },
      { vi: 'Sao Mộc', en: 'Jupiter' },
      { vi: 'Sao Hải Vương', en: 'Neptune' },
    ],
    answer: 2,
    explain: { vi: 'Sao Mộc to hơn tất cả các hành tinh khác cộng lại!', en: 'Jupiter is bigger than all other planets combined!' },
  },
  {
    q: { vi: 'Hành tinh nào có vành đai đẹp nổi tiếng?', en: 'Which planet is famous for its beautiful rings?' },
    options: [
      { vi: 'Sao Thổ', en: 'Saturn' },
      { vi: 'Sao Thủy', en: 'Mercury' },
      { vi: 'Trái Đất', en: 'Earth' },
      { vi: 'Sao Hỏa', en: 'Mars' },
    ],
    answer: 0,
    explain: { vi: 'Vành đai Sao Thổ làm từ hàng tỷ mảnh băng lấp lánh.', en: 'Saturn\'s rings are made of billions of sparkling ice chunks.' },
  },
  {
    q: { vi: 'Chúng ta đang sống trên hành tinh nào?', en: 'Which planet do we live on?' },
    options: [
      { vi: 'Sao Kim', en: 'Venus' },
      { vi: 'Mặt Trăng', en: 'The Moon' },
      { vi: 'Sao Hỏa', en: 'Mars' },
      { vi: 'Trái Đất', en: 'Earth' },
    ],
    answer: 3,
    explain: { vi: 'Trái Đất — ngôi nhà xanh duy nhất có sự sống!', en: 'Earth — our blue home, the only one with life!' },
  },
  {
    q: { vi: 'Hành tinh nào nóng nhất?', en: 'Which planet is the hottest?' },
    options: [
      { vi: 'Sao Thủy', en: 'Mercury' },
      { vi: 'Sao Kim', en: 'Venus' },
      { vi: 'Sao Mộc', en: 'Jupiter' },
      { vi: 'Mặt Trời', en: 'The Sun' },
    ],
    answer: 1,
    explain: { vi: 'Dù Sao Thủy gần Mặt Trời hơn, Sao Kim nóng nhất (465°C) vì lớp mây dày giữ nhiệt như cái chăn.', en: 'Though Mercury is closer to the Sun, Venus is hottest (465°C) — its thick clouds trap heat like a blanket.' },
  },
  {
    q: { vi: 'Hệ Mặt Trời có bao nhiêu hành tinh?', en: 'How many planets are in the solar system?' },
    options: [
      { vi: '7', en: '7' },
      { vi: '8', en: '8' },
      { vi: '9', en: '9' },
      { vi: '10', en: '10' },
    ],
    answer: 1,
    explain: { vi: 'Có 8 hành tinh. Sao Diêm Vương giờ được gọi là "hành tinh lùn".', en: 'There are 8 planets. Pluto is now called a "dwarf planet".' },
  },
  {
    q: { vi: 'Mặt Trời thực ra là gì?', en: 'What actually is the Sun?' },
    options: [
      { vi: 'Một hành tinh', en: 'A planet' },
      { vi: 'Một ngôi sao', en: 'A star' },
      { vi: 'Một mặt trăng', en: 'A moon' },
      { vi: 'Một sao chổi', en: 'A comet' },
    ],
    answer: 1,
    explain: { vi: 'Mặt Trời là một ngôi sao — quả cầu khí khổng lồ đang cháy sáng.', en: 'The Sun is a star — a giant ball of burning gas.' },
  },
  {
    q: { vi: 'Hành tinh nào xa Mặt Trời nhất?', en: 'Which planet is farthest from the Sun?' },
    options: [
      { vi: 'Sao Thiên Vương', en: 'Uranus' },
      { vi: 'Sao Thổ', en: 'Saturn' },
      { vi: 'Sao Hải Vương', en: 'Neptune' },
      { vi: 'Sao Mộc', en: 'Jupiter' },
    ],
    answer: 2,
    explain: { vi: 'Sao Hải Vương xa nhất — ánh sáng Mặt Trời mất hơn 4 tiếng mới tới nơi!', en: 'Neptune is farthest — sunlight takes over 4 hours to reach it!' },
  },
  {
    q: { vi: 'Vệ tinh tự nhiên của Trái Đất tên là gì?', en: 'What is Earth\'s natural satellite called?' },
    options: [
      { vi: 'Mặt Trăng', en: 'The Moon' },
      { vi: 'Sao Băng', en: 'A meteor' },
      { vi: 'Trạm vũ trụ', en: 'The space station' },
      { vi: 'Sao Kim', en: 'Venus' },
    ],
    answer: 0,
    explain: { vi: 'Mặt Trăng bay quanh Trái Đất mỗi vòng hết 27,3 ngày.', en: 'The Moon circles Earth once every 27.3 days.' },
  },
];

// Weight on another body = weight on Earth × that body's surface gravity.
export function weightOn(earthWeightKg, gravity) {
  return Math.round(earthWeightKg * gravity * 10) / 10;
}
