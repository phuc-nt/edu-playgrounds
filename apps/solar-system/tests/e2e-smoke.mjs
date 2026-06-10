// E2E smoke test: drives the built app in headless Chrome.
// Run: node tests/e2e-smoke.mjs (requires `vite preview` on :4173)
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL = 'http://localhost:4173/solar-system/v1.html';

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

const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800 });

const consoleErrors = [];
page.on('pageerror', (e) => consoleErrors.push(e.message));
page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));

await page.goto(URL, { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 1500));

// 1. Page loads with Vietnamese as default language
check('default title is Vietnamese',
  (await page.$eval('h1', (el) => el.textContent)) === 'Hệ Mặt Trời');
check('html lang is vi', (await page.$eval('html', (el) => el.lang)) === 'vi');

// 2. Planet list rendered (Sun + 8 planets)
const listCount = await page.$$eval('.planet-btn', (els) => els.length);
check('planet list has 9 bodies', listCount === 9, `got ${listCount}`);

// 3. WebGL canvas is actually drawing. readPixels outside the render loop is
// blank without preserveDrawingBuffer, so use a screenshot-size heuristic:
// a solid black 300x300 PNG compresses to <1 kB; sun + stars is far larger.
const centerShot = await page.screenshot({ clip: { x: 490, y: 250, width: 300, height: 300 } });
check('WebGL canvas has rendered content at center (sun)',
  centerShot.length > 3000, `${centerShot.length} bytes`);

// 4. Click Earth in the planet list -> info panel opens with Vietnamese content
await page.click('.planet-btn[data-id="earth"]');
await new Promise((r) => setTimeout(r, 600));
check('info panel visible after selecting Earth',
  await page.$eval('#info-panel', (el) => !el.classList.contains('hidden')));
check('info panel shows Vietnamese name',
  (await page.$eval('#info-name', (el) => el.textContent)) === 'Trái Đất');
const factRows = await page.$$eval('#info-facts tr', (els) => els.length);
check('info panel lists facts', factRows >= 4, `got ${factRows} rows`);

// 5. Switch to English -> UI and panel update
await page.click('#lang-en');
check('title switches to English',
  (await page.$eval('h1', (el) => el.textContent)) === 'Solar System');
check('open info panel re-renders in English',
  (await page.$eval('#info-name', (el) => el.textContent)) === 'Earth');
check('fact labels translated',
  await page.$$eval('#info-facts td', (tds) => tds.some((td) => td.textContent === 'Diameter')));

// 6. Switch back to Vietnamese
await page.click('#lang-vi');
check('switches back to Vietnamese',
  (await page.$eval('#info-name', (el) => el.textContent)) === 'Trái Đất');

// 7. Pause toggles label between Tạm dừng/Tiếp tục
await page.click('#btn-pause');
check('pause button shows resume label',
  (await page.$eval('#btn-pause', (el) => el.textContent)) === 'Tiếp tục');
await page.click('#btn-pause');

// 8. Planets actually move over time
const posA = await page.screenshot({ clip: { x: 400, y: 200, width: 480, height: 400 } });
await new Promise((r) => setTimeout(r, 1200));
const posB = await page.screenshot({ clip: { x: 400, y: 200, width: 480, height: 400 } });
check('scene changes over time (animation running)',
  Buffer.compare(Buffer.from(posA), Buffer.from(posB)) !== 0);

// 9. Orbit/label toggles do not crash; labels hide
await page.click('#btn-orbits');
await page.click('#btn-labels');
const labelHidden = await page.$eval('.planet-label', (el) => el.style.display === 'none');
check('labels hidden after toggle', labelHidden);
await page.click('#btn-orbits');
await page.click('#btn-labels');

// 10. Reset view closes panel
await page.click('#btn-reset-view');
check('reset view hides info panel',
  await page.$eval('#info-panel', (el) => el.classList.contains('hidden')));

// 11. No console/page errors throughout
check('no console or page errors', consoleErrors.length === 0, consoleErrors.join(' | '));

// Final screenshots for the record
await page.click('.planet-btn[data-id="saturn"]');
await new Promise((r) => setTimeout(r, 1500));
await page.screenshot({ path: '/tmp/solar-saturn.png' });
await page.click('#lang-en');
await page.screenshot({ path: '/tmp/solar-saturn-en.png' });

await browser.close();
console.log(failures === 0 ? '\nALL E2E CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
