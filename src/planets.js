// Planet data. Distances/sizes use display units (not to scale with each other,
// but ordered and proportioned for a readable scene). Physical facts are real.
export const SUN = {
  id: 'sun',
  name: { en: 'The Sun', vi: 'Mặt Trời' },
  displayRadius: 5,
  color: 0xffcc33,
  description: {
    en: 'The star at the center of our solar system. It contains 99.86% of the system\'s mass and its gravity holds everything in orbit.',
    vi: 'Ngôi sao ở trung tâm hệ mặt trời. Nó chiếm 99,86% khối lượng toàn hệ và lực hấp dẫn của nó giữ mọi thiên thể trên quỹ đạo.',
  },
  facts: {
    diameter: { value: '1,392,700 km' },
    surfaceTemp: { value: '5,505 °C' },
    age: { value: { en: '~4.6 billion years', vi: '~4,6 tỷ năm' } },
  },
};

export const PLANETS = [
  {
    id: 'mercury',
    name: { en: 'Mercury', vi: 'Sao Thủy' },
    displayRadius: 0.5,
    orbitRadius: 10,
    orbitalPeriodDays: 88,
    rotationPeriodHours: 1407.6,
    color: 0x9c8e84,
    description: {
      en: 'The smallest planet and closest to the Sun. A year on Mercury lasts just 88 Earth days, but a single day lasts 59 Earth days.',
      vi: 'Hành tinh nhỏ nhất và gần Mặt Trời nhất. Một năm trên Sao Thủy chỉ dài 88 ngày Trái Đất, nhưng một ngày lại kéo dài tới 59 ngày Trái Đất.',
    },
    facts: {
      diameter: { value: '4,879 km' },
      distanceFromSun: { value: '57.9 ', unit: 'millionKm' },
      yearLength: { value: '88 ', unit: 'earthDays' },
      moons: { value: '0' },
    },
  },
  {
    id: 'venus',
    name: { en: 'Venus', vi: 'Sao Kim' },
    displayRadius: 0.9,
    orbitRadius: 14,
    orbitalPeriodDays: 225,
    rotationPeriodHours: -5832.5,
    color: 0xe8c468,
    description: {
      en: 'The hottest planet, wrapped in thick clouds of sulfuric acid. It spins backwards compared to most planets.',
      vi: 'Hành tinh nóng nhất, bao phủ bởi những đám mây axit sulfuric dày đặc. Nó tự quay ngược chiều so với hầu hết các hành tinh.',
    },
    facts: {
      diameter: { value: '12,104 km' },
      distanceFromSun: { value: '108.2 ', unit: 'millionKm' },
      yearLength: { value: '225 ', unit: 'earthDays' },
      moons: { value: '0' },
    },
  },
  {
    id: 'earth',
    name: { en: 'Earth', vi: 'Trái Đất' },
    displayRadius: 1,
    orbitRadius: 19,
    orbitalPeriodDays: 365.25,
    rotationPeriodHours: 23.9,
    color: 0x3f7fbf,
    description: {
      en: 'Our home — the only known world with liquid water oceans on its surface and life.',
      vi: 'Ngôi nhà của chúng ta — thế giới duy nhất được biết có đại dương nước lỏng trên bề mặt và sự sống.',
    },
    facts: {
      diameter: { value: '12,756 km' },
      distanceFromSun: { value: '149.6 ', unit: 'millionKm' },
      yearLength: { value: '365.25 ', unit: 'earthDays' },
      moons: { value: '1' },
    },
  },
  {
    id: 'mars',
    name: { en: 'Mars', vi: 'Sao Hỏa' },
    displayRadius: 0.7,
    orbitRadius: 24,
    orbitalPeriodDays: 687,
    rotationPeriodHours: 24.6,
    color: 0xc1572f,
    description: {
      en: 'The Red Planet, colored by iron oxide dust. Home to Olympus Mons, the tallest volcano in the solar system.',
      vi: 'Hành tinh Đỏ, nhuộm màu bởi bụi oxit sắt. Nơi có Olympus Mons — ngọn núi lửa cao nhất hệ mặt trời.',
    },
    facts: {
      diameter: { value: '6,792 km' },
      distanceFromSun: { value: '227.9 ', unit: 'millionKm' },
      yearLength: { value: '687 ', unit: 'earthDays' },
      moons: { value: '2' },
    },
  },
  {
    id: 'jupiter',
    name: { en: 'Jupiter', vi: 'Sao Mộc' },
    displayRadius: 2.6,
    orbitRadius: 33,
    orbitalPeriodDays: 4333,
    rotationPeriodHours: 9.9,
    color: 0xc9a06c,
    description: {
      en: 'The largest planet — more than twice the mass of all other planets combined. Its Great Red Spot is a storm bigger than Earth.',
      vi: 'Hành tinh lớn nhất — nặng hơn gấp đôi tất cả các hành tinh khác cộng lại. Vết Đỏ Lớn của nó là một cơn bão to hơn cả Trái Đất.',
    },
    facts: {
      diameter: { value: '142,984 km' },
      distanceFromSun: { value: '778.6 ', unit: 'millionKm' },
      yearLength: { value: '11.9 ', unit: 'earthYears' },
      moons: { value: '95' },
    },
  },
  {
    id: 'saturn',
    name: { en: 'Saturn', vi: 'Sao Thổ' },
    displayRadius: 2.2,
    orbitRadius: 42,
    orbitalPeriodDays: 10759,
    rotationPeriodHours: 10.7,
    color: 0xe3cf9e,
    hasRings: true,
    description: {
      en: 'Famous for its spectacular rings made of ice and rock. It is the least dense planet — it would float in water.',
      vi: 'Nổi tiếng với vành đai ngoạn mục làm từ băng và đá. Đây là hành tinh có mật độ thấp nhất — nó có thể nổi trên nước.',
    },
    facts: {
      diameter: { value: '120,536 km' },
      distanceFromSun: { value: '1,433.5 ', unit: 'millionKm' },
      yearLength: { value: '29.5 ', unit: 'earthYears' },
      moons: { value: '146' },
    },
  },
  {
    id: 'uranus',
    name: { en: 'Uranus', vi: 'Sao Thiên Vương' },
    displayRadius: 1.6,
    orbitRadius: 50,
    orbitalPeriodDays: 30687,
    rotationPeriodHours: -17.2,
    color: 0x9fd6d9,
    description: {
      en: 'An ice giant that rotates on its side, likely knocked over by an ancient collision. Its seasons last 21 years each.',
      vi: 'Một hành tinh băng khổng lồ quay nghiêng hẳn sang một bên, có lẽ do một vụ va chạm cổ xưa. Mỗi mùa của nó kéo dài 21 năm.',
    },
    facts: {
      diameter: { value: '51,118 km' },
      distanceFromSun: { value: '2,872.5 ', unit: 'millionKm' },
      yearLength: { value: '84 ', unit: 'earthYears' },
      moons: { value: '28' },
    },
  },
  {
    id: 'neptune',
    name: { en: 'Neptune', vi: 'Sao Hải Vương' },
    displayRadius: 1.55,
    orbitRadius: 57,
    orbitalPeriodDays: 60190,
    rotationPeriodHours: 16.1,
    color: 0x4666e0,
    description: {
      en: 'The most distant planet, with the fastest winds in the solar system — up to 2,100 km/h. It was discovered by mathematics before it was seen.',
      vi: 'Hành tinh xa nhất, với những cơn gió nhanh nhất hệ mặt trời — lên tới 2.100 km/h. Nó được tìm ra bằng toán học trước khi được nhìn thấy.',
    },
    facts: {
      diameter: { value: '49,528 km' },
      distanceFromSun: { value: '4,495.1 ', unit: 'millionKm' },
      yearLength: { value: '165 ', unit: 'earthYears' },
      moons: { value: '16' },
    },
  },
];

// Angular speed (radians per simulated Earth day) for a planet's orbit.
export function orbitalAngularSpeed(orbitalPeriodDays) {
  return (2 * Math.PI) / orbitalPeriodDays;
}

// Rotation speed in radians per simulated Earth day. Negative = retrograde.
export function rotationAngularSpeed(rotationPeriodHours) {
  return (2 * Math.PI) / (rotationPeriodHours / 24);
}

// Position on a circular orbit after `elapsedDays`, given a phase offset.
export function orbitPosition(orbitRadius, orbitalPeriodDays, elapsedDays, phase = 0) {
  const angle = phase + orbitalAngularSpeed(orbitalPeriodDays) * elapsedDays;
  return { x: Math.cos(angle) * orbitRadius, z: Math.sin(angle) * orbitRadius, angle };
}
