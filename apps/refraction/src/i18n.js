import { createI18n } from '@edu-playgrounds/shared';

export const STRINGS = {
  en: {
    title: '🌈 Light: Refraction & Rainbows',
    modeRefraction: '📐 Refraction',
    modePrism: '🔺 Prism',
    modeRainbow: '🌈 Rainbow',
    angleIn: 'Incoming angle',
    impact: 'Where the ray hits the drop',
    material: 'Material',
    water: '💧 Water',
    glass: '🔷 Glass',
    diamond: '💎 Diamond',
    air: 'Air',
    swap: '🔄 Flip direction',
    tir: '✨ Total internal reflection! The light cannot escape — it bounces back like a mirror.',
    angle1: 'Angle in',
    angle2: 'Angle out',
    critical: 'Critical angle',
    refractionHint: 'Drag the slider to change the angle — watch the ray bend at the surface!',
    prismHint: 'White light hides all the colors. The prism bends each color differently and reveals them!',
    rainbowHint: 'A raindrop is a tiny prism! Move the ray to see how sunlight bounces inside it.',
    refractionWhy:
      'Light travels slower in water or glass than in air. When it crosses the surface at an angle, one side of the beam slows down first — so the beam bends. That is refraction! It is why a straw looks broken in a glass of water.',
    prismWhy:
      'Each color of light bends a slightly different amount — violet bends most, red bends least. A prism uses this to split white light into a rainbow of colors.',
    rainbowWhy:
      'Sunlight enters a raindrop, bounces off the back, and exits — bending on the way in and out. Each color exits at its own angle, close to 42°. Millions of drops together paint the rainbow across the sky!',
    rainbowAngleLabel: 'Exit angle',
    redExit: 'red ~42.4°',
    violetExit: 'violet ~40.5°',
  },
  vi: {
    title: '🌈 Ánh sáng: Khúc xạ & Cầu vồng',
    modeRefraction: '📐 Khúc xạ',
    modePrism: '🔺 Lăng kính',
    modeRainbow: '🌈 Cầu vồng',
    angleIn: 'Góc tia tới',
    impact: 'Vị trí tia chạm giọt nước',
    material: 'Chất liệu',
    water: '💧 Nước',
    glass: '🔷 Thủy tinh',
    diamond: '💎 Kim cương',
    air: 'Không khí',
    swap: '🔄 Đảo chiều tia sáng',
    tir: '✨ Phản xạ toàn phần! Ánh sáng không thoát ra được — nó bật ngược lại như gặp gương.',
    angle1: 'Góc tới',
    angle2: 'Góc khúc xạ',
    critical: 'Góc tới hạn',
    refractionHint: 'Kéo thanh trượt để đổi góc — xem tia sáng bị gãy khúc ở mặt nước nhé!',
    prismHint: 'Ánh sáng trắng giấu trong mình đủ bảy màu. Lăng kính bẻ cong mỗi màu một khác và làm chúng lộ ra!',
    rainbowHint: 'Giọt mưa chính là một lăng kính tí hon! Di chuyển tia sáng để xem nó nảy bên trong thế nào.',
    refractionWhy:
      'Ánh sáng đi trong nước hay thủy tinh chậm hơn trong không khí. Khi chiếu xiên qua mặt nước, một bên chùm sáng bị chậm lại trước — thế là chùm sáng bị bẻ cong. Đó là khúc xạ! Vì vậy chiếc ống hút trong cốc nước trông như bị gãy đấy.',
    prismWhy:
      'Mỗi màu bị bẻ cong một chút khác nhau — tím cong nhiều nhất, đỏ cong ít nhất. Lăng kính dùng điều này để tách ánh sáng trắng thành dải bảy màu.',
    rainbowWhy:
      'Tia nắng chui vào giọt mưa, đập vào mặt sau, rồi chui ra — bị bẻ cong cả lúc vào lẫn lúc ra. Mỗi màu thoát ra ở một góc riêng, gần 42°. Hàng triệu giọt mưa cùng nhau vẽ nên cầu vồng trên bầu trời!',
    rainbowAngleLabel: 'Góc tia ló',
    redExit: 'đỏ ~42,4°',
    violetExit: 'tím ~40,5°',
  },
};

export const i18n = createI18n(STRINGS);
