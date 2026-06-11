// E2E for earth-moon-sun eclipse mode with realistic light + cinematic sweep.
// The preset buttons start an ~6-12s slow-motion animation into totality, so
// banners are awaited with waitForFunction instead of fixed sleeps.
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

const status = () => page.$eval('#info-status', (el) => el.textContent);
const waitStatus = (needle, timeout) =>
  page
    .waitForFunction(
      (n) => document.querySelector('#info-status')?.textContent.includes(n),
      { timeout },
      needle,
    )
    .then(() => true)
    .catch(() => false);

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

await page.goto('http://localhost:4173/earth-moon-sun/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 2000));

// eclipse mode opens at age 0 (new moon, flat orbit) -> instant solar eclipse
await page.click('.mode-btn[data-mode="eclipse"]');
await new Promise((r) => setTimeout(r, 1000));
check('solar banner on entering eclipse mode', (await status()).includes('NHẬT THỰC'));
const insetHidden = await page.$eval('#eclipse-inset', (el) => el.hidden);
check('view-from-Earth inset is visible', insetHidden === false);

// "watch solar eclipse" -> sweep with partial percentages, then totality
await page.click('#btn-solar');
check('partial phase shows sun-covered %', await waitStatus('Mặt Trời bị che', 10000));
await page.screenshot({ path: '/tmp/ems-eclipse-partial.png' });
check('animation reaches solar totality', await waitStatus('NHẬT THỰC', 25000));
await new Promise((r) => setTimeout(r, 600));
const progress1 = await page.$eval('#eclipse-progress', (el) => el.textContent);
check('inset progress reads 100% at totality', progress1.includes('100%'), progress1);
await page.screenshot({ path: '/tmp/ems-eclipse-solar.png' });

// tilt the orbit at the same alignment -> shadows miss, no eclipse
await page.click('#btn-tilt');
await new Promise((r) => setTimeout(r, 600));
check('tilted orbit shows the miss message', (await status()).includes('KHÔNG'));
await page.screenshot({ path: '/tmp/ems-eclipse-miss.png' });
await page.click('#btn-tilt'); // tilt back off

// "watch lunar eclipse" -> sweep into the blood moon
await page.click('#btn-lunar');
check('partial phase shows moon-in-shadow %', await waitStatus('trong bóng tối', 15000));
check('animation reaches lunar totality', await waitStatus('NGUYỆT THỰC', 25000));
await new Promise((r) => setTimeout(r, 600));
await page.screenshot({ path: '/tmp/ems-eclipse-lunar.png' });

check('no console or page errors', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
console.log(failures === 0 ? '\nECLIPSE E2E PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
