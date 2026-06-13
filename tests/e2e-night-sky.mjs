// E2E + screenshots for night-sky: the star cloud loads and renders, the sky
// mode reports visible stars from a place, changing place/time updates the
// count, the celestial-sphere and constellation-tour modes work, and the
// VI⇄EN switch flips everything — with no console errors.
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

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

await page.goto('http://localhost:4173/night-sky/', { waitUntil: 'networkidle0' });
// wait for the data fetch + build to finish (info panel fills in)
await page.waitForFunction(() => /\d/.test(document.querySelector('#info-status')?.textContent || ''), { timeout: 8000 }).catch(() => {});
await new Promise((r) => setTimeout(r, 1500));

check('html lang is vi', (await page.$eval('html', (el) => el.lang)) === 'vi');
check('VI title', (await page.$eval('h1', (el) => el.textContent)).includes('Bầu trời'));

// sky mode: a place is shown with a visible-star count
const s0 = await status();
check('sky mode shows a visible-star count', /\d{2,}/.test(s0), s0.replace(/\s+/g, ' ').trim().slice(0, 60));
check('place picker is visible', (await page.$eval('#place-box', (el) => el.hidden)) === false);
await page.screenshot({ path: '/tmp/sky-hanoi.png' });

// the count of visible stars from Sydney (south) should differ from Hanoi (north)
const countFrom = async (placeId) => {
  await page.select('#place-select', placeId);
  await new Promise((r) => setTimeout(r, 400));
  const m = (await status()).match(/(\d{3,})/);
  return m ? parseInt(m[1], 10) : -1;
};
const hanoi = await countFrom('hanoi');
const sydney = await countFrom('sydney');
check('visible-star counts differ by hemisphere', hanoi > 0 && sydney > 0 && hanoi !== sydney, `Hà Nội=${hanoi} Sydney=${sydney}`);
await page.screenshot({ path: '/tmp/sky-sydney.png' });

// north pole: should still show stars (circumpolar)
const pole = await countFrom('northPole');
check('north pole shows circumpolar stars', pole > 100, `${pole}`);

// celestial sphere mode
await page.click('.mode-btn[data-mode="sphere"]');
await new Promise((r) => setTimeout(r, 600));
check('sphere mode hides the place picker', (await page.$eval('#place-box', (el) => el.hidden)) === true);
await page.screenshot({ path: '/tmp/sky-sphere.png' });

// constellation tour: list is present, clicking Orion focuses it
await page.click('.mode-btn[data-mode="tour"]');
await new Promise((r) => setTimeout(r, 500));
const tourCount = await page.$$eval('#tour-list button', (els) => els.length);
check('tour lists the famous constellations', tourCount >= 10, `${tourCount}`);
await page.click('#tour-list button[data-iau="Ori"]');
await new Promise((r) => setTimeout(r, 700));
check('selecting Orion shows it in the panel', (await status()).includes('Lạp Hộ') || (await status()).includes('Orion'));
check('Orion button is highlighted', await page.$eval('#tour-list button[data-iau="Ori"]', (el) => el.classList.contains('active')));
await page.screenshot({ path: '/tmp/sky-orion.png' });

// language switch
await page.click('#lang-en');
await new Promise((r) => setTimeout(r, 300));
check('html lang switches to en', (await page.$eval('html', (el) => el.lang)) === 'en');
check('tour list re-renders in English', (await page.$eval('#tour-list button[data-iau="Ori"]', (el) => el.textContent)).includes('Orion'));

check('no console or page errors', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
console.log(failures === 0 ? '\nNIGHT-SKY E2E PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
