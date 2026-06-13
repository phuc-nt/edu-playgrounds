// E2E + screenshots for star-life: the 3D star renders, mass changes the
// readouts, life mode plays through to a remnant, HR mode shows the diagram,
// and the VI⇄EN switch works — all with no console errors.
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
const setSlider = (val) =>
  page.$eval('#value-slider', (el, v) => {
    el.value = v;
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, val);

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

await page.goto('http://localhost:4173/star-life/', { waitUntil: 'networkidle0' });
await new Promise((r) => setTimeout(r, 1800));

check('html lang is vi', (await page.$eval('html', (el) => el.lang)) === 'vi');
check('VI title', (await page.$eval('h1', (el) => el.textContent)).includes('Vòng đời'));

// explore mode: the Sun (1 M☉) is a G star
check('Sun reads as a G star', (await page.$eval('#slider-value', (el) => el.textContent)).includes('G'));
await page.screenshot({ path: '/tmp/star-explore-sun.png' });

// heavy star -> O/B class, supernova fate
await setSlider(30);
await new Promise((r) => setTimeout(r, 300));
const heavy = await page.$eval('#slider-value', (el) => el.textContent);
check('30 M☉ is an O or B star', /·\s*[OB]/.test(heavy), heavy);
check('massive star shows supernova fate', (await status()).includes('siêu tân tinh'));
await page.screenshot({ path: '/tmp/star-explore-massive.png' });

// red dwarf -> M class
await setSlider(0.2);
await new Promise((r) => setTimeout(r, 300));
check('0.2 M☉ is an M star', (await page.$eval('#slider-value', (el) => el.textContent)).includes('M'));

// HR mode: diagram visible
await page.click('.mode-btn[data-mode="hr"]');
await new Promise((r) => setTimeout(r, 400));
check('HR diagram inset is visible', (await page.$eval('#hr-inset', (el) => el.hidden)) === false);
await page.screenshot({ path: '/tmp/star-hr.png' });

// life mode: set a massive birth mass in explore, then play to remnant
await page.click('.mode-btn[data-mode="explore"]');
await setSlider(25); // black-hole progenitor
await page.click('.mode-btn[data-mode="life"]');
await new Promise((r) => setTimeout(r, 300));
await setSlider(0.05); // nebula
check('life starts in the nebula stage', (await status()).includes('tinh vân'));
await page.screenshot({ path: '/tmp/star-life-nebula.png' });
await setSlider(0.83); // giant
await new Promise((r) => setTimeout(r, 300));
check('life reaches the giant stage', (await status()).includes('khổng lồ'));
await page.screenshot({ path: '/tmp/star-life-giant.png' });
await setSlider(1); // remnant
await new Promise((r) => setTimeout(r, 300));
check('25 M☉ ends as a black hole', (await status()).includes('Lỗ đen'));
await page.screenshot({ path: '/tmp/star-life-blackhole.png' });

// language switch
await page.click('#lang-en');
await new Promise((r) => setTimeout(r, 300));
check('html lang switches to en', (await page.$eval('html', (el) => el.lang)) === 'en');
check('EN content present', (await status()).includes('Black hole'));

check('no console or page errors', errors.length === 0, errors.slice(0, 2).join(' | '));
await browser.close();
console.log(failures === 0 ? '\nSTAR-LIFE E2E PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
