// Visual check for earth-moon-sun: screenshots of day-night pin + eclipse mode.
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: 'new',
  args: ['--use-angle=swiftshader', '--window-size=1280,800'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await page.goto('http://localhost:4173/earth-moon-sun/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2000));

// day-night mode: pin should sit on Vietnam at local noon
await page.click('.mode-btn[data-mode="daynight"]');
await new Promise((r) => setTimeout(r, 1500));
await page.screenshot({ path: '/tmp/ems-daynight.png' });

// eclipse mode: default = new moon, flat orbit -> solar eclipse
await page.click('.mode-btn[data-mode="eclipse"]');
await new Promise((r) => setTimeout(r, 1200));
await page.screenshot({ path: '/tmp/ems-eclipse-solar.png' });
const banner1 = await page.$eval('#info-status', (el) => el.textContent);

// lunar eclipse preset
await page.click('#btn-lunar');
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: '/tmp/ems-eclipse-lunar.png' });
const banner2 = await page.$eval('#info-status', (el) => el.textContent);

// tilt on at new moon -> miss
await page.click('#btn-solar');
await page.click('#btn-tilt');
await new Promise((r) => setTimeout(r, 800));
await page.screenshot({ path: '/tmp/ems-eclipse-miss.png' });
const banner3 = await page.$eval('#info-status', (el) => el.textContent);

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}
check('solar eclipse banner at new moon', banner1.includes('NHẬT THỰC'), banner1);
check('lunar eclipse banner at full moon', banner2.includes('NGUYỆT THỰC'), banner2);
check('tilted orbit shows the miss message', banner3.includes('KHÔNG'), banner3);
check('no console or page errors', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
console.log(failures === 0 ? '\nECLIPSE E2E PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
