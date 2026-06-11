// Combined E2E smoke for the five canvas apps: loads each one from the built
// dist served on :4173, verifies the canvas is actually drawing, the VI⇄EN
// switch works, and no console/page errors fire.
// Run: npx serve dist -l 4173 & node tests/e2e-apps.mjs
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'http://localhost:4173';

const APPS = [
  { path: '/earth-moon-sun/', titleVi: 'Trái Đất', titleEn: 'Earth' },
  { path: '/water-cycle/', titleVi: 'Vòng tuần hoàn của nước', titleEn: 'The Water Cycle' },
  { path: '/refraction/', titleVi: 'Khúc xạ', titleEn: 'Refraction' },
  { path: '/food-chain/', titleVi: 'Chuỗi thức ăn', titleEn: 'Food Chain' },
  { path: '/plate-tectonics/', titleVi: 'Kiến tạo mảng', titleEn: 'Plate Tectonics' },
];

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--use-angle=swiftshader', '--window-size=1280,800'],
});

for (const app of APPS) {
  console.log(`\n— ${app.path}`);
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto(BASE + app.path, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 1800));

  // Default language is Vietnamese
  check('html lang is vi', (await page.$eval('html', (el) => el.lang)) === 'vi');
  const h1vi = await page.$eval('h1', (el) => el.textContent);
  check('VI title', h1vi.includes(app.titleVi), h1vi);

  // Canvas is drawing. readPixels is blank without preserveDrawingBuffer, so
  // use the screenshot-size heuristic: a flat 400x400 PNG is tiny; a live
  // scene compresses much larger.
  const shot = await page.screenshot({ clip: { x: 440, y: 200, width: 400, height: 400 } });
  check('canvas has rendered content', shot.length > 3000, `${shot.length} bytes`);

  // Switch to English — title and lang attribute follow
  await page.click('#lang-en');
  await new Promise((r) => setTimeout(r, 300));
  check('html lang switches to en', (await page.$eval('html', (el) => el.lang)) === 'en');
  const h1en = await page.$eval('h1', (el) => el.textContent);
  check('EN title', h1en.includes(app.titleEn), h1en);

  // Mode tabs (all five apps have either .mode-btn or .stage-btn navigation)
  const modeBtns = await page.$$('.mode-btn');
  if (modeBtns.length > 1) {
    await modeBtns[1].click();
    await new Promise((r) => setTimeout(r, 800));
    check('second mode activates', await page.$$eval('.mode-btn', (els) =>
      els[1].classList.contains('active')));
  }

  check('no console or page errors', errors.length === 0, errors.slice(0, 2).join(' | '));
  await page.close();
}

await browser.close();
console.log(failures === 0 ? '\nALL APP E2E CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
