// E2E smoke test for v2: graphics + educational interactions.
// Run: node tests/e2e-v2.mjs (requires `vite preview` on :4173)
import puppeteer from 'puppeteer-core';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL = 'http://localhost:4173/solar-system/v2.html';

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
await new Promise((r) => setTimeout(r, 2500)); // textures + first frames

// 1. Loading screen disappears after textures load
check('loading screen hidden after load',
  await page.$eval('#loading', (el) => el.classList.contains('hidden')));

// 2. Scene renders (screenshot-size heuristic on the center region)
const centerShot = await page.screenshot({ clip: { x: 490, y: 250, width: 300, height: 300 } });
check('WebGL scene rendered (textured sun + stars)', centerShot.length > 3000, `${centerShot.length} bytes`);

// 3. Planet list includes the Moon (10 bodies)
const listCount = await page.$$eval('.planet-btn', (els) => els.length);
check('planet list has 10 bodies (Sun + 8 planets + Moon)', listCount === 10, `got ${listCount}`);

// 4. Info panel shows fun fact box
await page.click('.planet-btn[data-id="mars"]');
await new Promise((r) => setTimeout(r, 500));
check('info panel shows Mars with emoji', (await page.$eval('#info-name', (el) => el.textContent)).includes('Sao Hỏa'));
const funfact = await page.$eval('#funfact-text', (el) => el.textContent);
check('fun fact is shown in Vietnamese', funfact.includes('nhảy cao gấp 3'), funfact.slice(0, 40));
await page.click('#info-close');

// 5. Moon is selectable from the list
await page.click('.planet-btn[data-id="moon"]');
await new Promise((r) => setTimeout(r, 400));
check('Moon info panel opens', (await page.$eval('#info-name', (el) => el.textContent)).includes('Mặt Trăng'));
await page.click('#info-close');

// 6. Guided tour: starts at the Sun, navigates, narration changes language
await page.click('#btn-tour');
await new Promise((r) => setTimeout(r, 400));
check('tour panel opens at the Sun',
  (await page.$eval('#tour-name', (el) => el.textContent)) === 'Mặt Trời');
check('tour prev disabled on first stop', await page.$eval('#tour-prev', (el) => el.disabled));
const dots = await page.$$eval('#tour-dots .dot', (els) => els.length);
check('tour has 9 progress dots', dots === 9, `got ${dots}`);

await page.click('#tour-next');
await page.click('#tour-next');
await page.click('#tour-next'); // sun -> mercury -> venus -> earth
check('tour reaches Earth after 3 nexts',
  (await page.$eval('#tour-name', (el) => el.textContent)) === 'Trái Đất');

await page.click('#lang-en');
check('tour narration switches to English mid-tour',
  (await page.$eval('#tour-text', (el) => el.textContent)).includes('Our home'));
await page.click('#lang-vi');
await page.click('#tour-close');
check('tour closes', await page.$eval('#tour-panel', (el) => el.classList.contains('hidden')));

// 7. Quiz: full flow — answer all 10, score updates, result screen
await page.click('#btn-quiz');
await new Promise((r) => setTimeout(r, 300));
check('quiz opens with question 1',
  (await page.$eval('#quiz-progress', (el) => el.textContent)).includes('Câu 1/10'));

// Answer Q1 correctly (Mercury = option 0)
await page.click('#quiz-options .quiz-option:nth-child(1)');
check('correct answer marked green',
  await page.$eval('#quiz-options .quiz-option:nth-child(1)', (el) => el.classList.contains('correct')));
check('feedback says correct', (await page.$eval('#quiz-feedback', (el) => el.textContent)).includes('Đúng rồi'));

// Language switch mid-quiz re-renders the answered question
await page.click('#lang-en');
check('quiz question re-renders in English',
  (await page.$eval('#quiz-question', (el) => el.textContent)).includes('closest to the Sun'));
check('answered state survives language switch',
  (await page.$eval('#quiz-feedback', (el) => el.textContent)).includes('Correct'));
await page.click('#lang-vi');

// Walk through remaining questions, always clicking option 1 (index 0)
for (let i = 1; i < 10; i++) {
  await page.click('#quiz-next');
  await page.click('#quiz-options .quiz-option:nth-child(1)');
}
await page.click('#quiz-next'); // finish
check('quiz result screen appears',
  await page.$eval('#quiz-result', (el) => !el.classList.contains('hidden')));
const scoreText = await page.$eval('#quiz-score', (el) => el.textContent);
// Always answering option 0: correct for q1, q4, q10 => 3/10
check('score is 3/10 when always answering the first option', scoreText.includes('3/10'), scoreText);
await page.click('#quiz-retry');
check('retry resets to question 1',
  (await page.$eval('#quiz-progress', (el) => el.textContent)).includes('Câu 1/10'));
await page.click('#quiz-close');

// 8. Space weight calculator
await page.click('#btn-weight');
await new Promise((r) => setTimeout(r, 300));
check('weight panel opens', await page.$eval('#weight-panel', (el) => !el.classList.contains('hidden')));
const rows = await page.$$eval('.weight-row', (els) => els.length);
check('weight panel lists 10 bodies', rows === 10, `got ${rows}`);
await page.$eval('#weight-input', (el) => { el.value = ''; });
await page.type('#weight-input', '30');
const jupiterRow = await page.$$eval('.weight-row', (els) =>
  els.map((e) => e.textContent).find((s) => s.includes('Sao Mộc')));
check('30 kg child weighs 75.9 kg on Jupiter', jupiterRow.includes('75.9 kg'), jupiterRow);
const moonRow = await page.$$eval('.weight-row', (els) =>
  els.map((e) => e.textContent).find((s) => s.includes('Mặt Trăng')));
check('and 5.1 kg on the Moon', moonRow.includes('5.1 kg'), moonRow);
await page.click('#weight-close');

// 9. Core v1 features still work in v2
await page.click('#btn-pause');
check('pause still toggles', (await page.$eval('#btn-pause', (el) => el.textContent)) === 'Tiếp tục');
await page.click('#btn-pause');
const shotA = await page.screenshot({ clip: { x: 400, y: 200, width: 480, height: 400 } });
await new Promise((r) => setTimeout(r, 1200));
const shotB = await page.screenshot({ clip: { x: 400, y: 200, width: 480, height: 400 } });
check('animation running', Buffer.compare(Buffer.from(shotA), Buffer.from(shotB)) !== 0);

// 10. No console/page errors
check('no console or page errors', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '));

// Screenshots for the record
await page.click('.planet-btn[data-id="saturn"]');
await new Promise((r) => setTimeout(r, 1800));
await page.screenshot({ path: '/tmp/v2-saturn.png' });
await page.click('#btn-reset-view');
await new Promise((r) => setTimeout(r, 1500));
await page.screenshot({ path: '/tmp/v2-overview.png' });
await page.click('#btn-quiz');
await new Promise((r) => setTimeout(r, 300));
await page.screenshot({ path: '/tmp/v2-quiz.png' });

await browser.close();
console.log(failures === 0 ? '\nALL V2 E2E CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
