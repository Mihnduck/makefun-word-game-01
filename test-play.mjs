// Vowel Market — local play test + screenshot capture (dev tool, not part of the entry).
// Serves game/ over HTTP, drives it in Playwright Headless Shell, and checks:
//  - the three staged shots render (howto / play / end) with no console errors;
//  - a full interactive game plays end to end (buy a vowel, wrong guess, right
//    guess, next round, all 8 rounds, end screen) by solving each word from
//    the skeleton + category + word bank, exactly as a player would;
//  - no network request leaves the machine.
// Captures the 3 gate screenshots (JPEG, quality 85) into screenshots/.
// Usage: node test-play.mjs   (expects serve.ts running on :8080, or starts it)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORD_BANK } from './game/src/words.js';
import { VOWELS } from './game/src/config.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8080;
const BASE = `http://localhost:${PORT}`;
const BINARY = process.env.CHROME_HEADLESS_SHELL
  || (process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell');

const report = { startedAt: new Date().toISOString(), checks: {}, consoleErrors: [], requests: [], shots: {} };
const check = (name, ok, extra = '') => { report.checks[name] = !!ok; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`); };

// ---- start the static server (serve.ts) ----
const server = spawn('node', ['serve.ts', '--port', String(PORT)], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = '';
server.stdout.on('data', (d) => { serverLog += d; });
server.stderr.on('data', (d) => { serverLog += d; });
await new Promise((resolve) => {
  const t = setInterval(() => { if (serverLog.includes('http://localhost')) { clearInterval(t); resolve(); } }, 100);
  setTimeout(() => { clearInterval(t); resolve(); }, 5000);
});
console.log('server:', serverLog.trim().split('\n')[0] || '(no log yet)');

function shotInfo(p) {
  if (!fs.existsSync(p)) return null;
  const st = fs.statSync(p);
  const buf = fs.readFileSync(p);
  // JPEG SOF0 (0xFFC0) at offset 2: height (2 bytes) then width (2 bytes), big-endian.
  let width = null, height = null;
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc2) { height = buf.readUInt16BE(i + 5); width = buf.readUInt16BE(i + 7); break; }
      const len = buf.readUInt16BE(i + 2);
      i += 2 + len;
    }
  }
  const info = { bytes: st.size, width, height };
  if (width && height) {
    info.longSide = Math.max(width, height);
    info.shortSide = Math.min(width, height);
    info.gateOk = st.size <= 262144 && info.longSide <= 1280 && info.shortSide >= 480;
  }
  return info;
}

// Solve a word from the skeleton the page shows: letters shown are consonants
// plus bought vowels; '_' marks hidden vowels. Match against the word bank.
function solveFromSkeleton(skeleton, category) {
  const pattern = skeleton.replace(/ /g, '');
  const matches = WORD_BANK.filter(([word, cat]) => {
    if (cat !== category) return false;
    if (word.length !== pattern.length) return false;
    for (let i = 0; i < word.length; i++) {
      if (pattern[i] !== '_' && pattern[i] !== word[i]) return false;
    }
    return true;
  });
  return matches.length === 1 ? matches[0][0] : null;
}

const browser = await chromium.launch({ executablePath: BINARY, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on('console', (m) => { if (m.type() === 'error') report.consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => report.consoleErrors.push(String(e)));
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost')) report.requests.push(r.url()); });

  // ---- Shot 1: how to play ----
  await page.goto(`${BASE}/?shot=howto&seed=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  const h1 = await page.textContent('h1');
  const ruleCount = await page.evaluate(() => document.querySelectorAll('.rules ol li').length);
  check('howto renders title', h1 === 'VOWEL MARKET', h1);
  check('howto shows 4 rules', ruleCount === 4, `${ruleCount} rules`);
  await page.screenshot({ path: path.join(ROOT, 'screenshots', '1-howto.jpg'), type: 'jpeg', quality: 85 });
  report.shots['1-howto.jpg'] = shotInfo(path.join(ROOT, 'screenshots', '1-howto.jpg'));

  // ---- Shot 2: a round in progress ----
  await page.goto(`${BASE}/?shot=play&seed=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  const tiles = await page.evaluate(() => document.querySelectorAll('.tile').length);
  const boughtDisabled = await page.evaluate(() => document.querySelectorAll('.vowel[disabled]').length);
  const msg = await page.textContent('.message');
  const potText = await page.textContent('.hud-item.pot strong');
  const clueText = await page.textContent('.clue');
  const playBottom = await page.evaluate(() => document.querySelector('.progress').getBoundingClientRect().bottom);
  check('play shows word tiles', tiles >= 4, `${tiles} tiles`);
  check('play shows bought vowels disabled', boughtDisabled === 2, `${boughtDisabled} disabled`);
  check('play shows a strike in feedback', /strike 1 of 3/.test(msg), msg);
  check('play pot reduced below 100', !potText.startsWith('100'), potText);
  check('play clue uses singular vowel for 1 hidden', /1 vowel still hidden/.test(clueText), clueText);
  check('play screen is vertically balanced', playBottom > 600, `content ends at ${Math.round(playBottom)}px of 800`);
  await page.screenshot({ path: path.join(ROOT, 'screenshots', '2-play.jpg'), type: 'jpeg', quality: 85 });
  report.shots['2-play.jpg'] = shotInfo(path.join(ROOT, 'screenshots', '2-play.jpg'));

  // ---- Shot 3: end of game ----
  await page.goto(`${BASE}/?shot=end&seed=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 10000 });
  const endTitle = await page.textContent('h1');
  const endStats = await page.textContent('.stats');
  const endBottom = await page.evaluate(() => document.querySelector('.end .ghost').getBoundingClientRect().bottom);
  check('end shows a rating title', endTitle.length > 3, endTitle);
  check('end shows 7 of 8 words solved', /7 \/ 8/.test(endStats), endStats.replace(/\s+/g, ' '));
  check('end screen is vertically balanced', endBottom > 550, `content ends at ${Math.round(endBottom)}px of 800`);
  await page.screenshot({ path: path.join(ROOT, 'screenshots', '3-end.jpg'), type: 'jpeg', quality: 85 });
  report.shots['3-end.jpg'] = shotInfo(path.join(ROOT, 'screenshots', '3-end.jpg'));

  // ---- Interactive full game: play all 8 rounds as a player would ----
  await page.goto(BASE + '/', { waitUntil: 'load' });
  await page.waitForSelector('[data-action="start"]', { timeout: 10000 });
  await page.click('[data-action="start"]');
  let solvedRounds = 0;
  for (let round = 1; round <= 8; round++) {
    await page.waitForSelector('.word .tile', { timeout: 10000 });
    const skeleton = await page.evaluate(() => [...document.querySelectorAll('.word .tile')].map((t) => t.textContent.trim() || '_').join(' '));
    const category = await page.evaluate(() => document.querySelector('.clue strong').textContent);
    const word = solveFromSkeleton(skeleton, category);
    check(`round ${round}: word solvable from skeleton+category`, !!word, `${skeleton} (${category}) -> ${word}`);
    if (!word) break;
    // Buy the first vowel the word holds.
    const vowel = VOWELS.find((v) => word.includes(v));
    const potBefore = await page.evaluate(() => document.querySelector('.hud-item.pot strong').textContent);
    await page.click(`[data-vowel="${vowel}"]`);
    const potAfter = await page.evaluate(() => document.querySelector('.hud-item.pot strong').textContent);
    check(`round ${round}: buying ${vowel} reduces the pot`, potBefore !== potAfter, `${potBefore} -> ${potAfter}`);
    // One wrong guess first (a different bank word of the same length; some
    // lengths have only one bank word, so fall back to a same-length non-word
    // with the first letter changed, exactly as shots.js does).
    const wrong = WORD_BANK.map((w) => w[0]).find((w) => w.length === word.length && w !== word)
      || `Z${word.slice(1)}`;
    await page.fill('#guess-input', wrong);
    await page.click('.guess button[type="submit"]');
    const strikeMsg = await page.textContent('.message');
    check(`round ${round}: wrong guess costs a strike`, /strike 1 of 3/.test(strikeMsg), strikeMsg);
    // Then the right guess.
    await page.fill('#guess-input', word);
    await page.click('.guess button[type="submit"]');
    const okMsg = await page.textContent('.message');
    check(`round ${round}: right guess banks the pot`, /^Correct!/.test(okMsg), okMsg);
    // The round is over and the guess box is disabled: keyboard focus must
    // land on the way forward, not fall to the page body. (Round 8's button
    // is still data-action="next" — labelled "See my score".)
    const focusAction = await page.evaluate(() => document.activeElement?.dataset?.action || '');
    check(`round ${round}: focus moves to next after round ends`, focusAction === 'next', `focused: ${focusAction || document.activeElement?.tagName}`);
    solvedRounds++;
    await page.waitForSelector('[data-action="next"], [data-action="again"]', { timeout: 10000 });
    const nextBtn = await page.$('[data-action="next"]');
    if (nextBtn) await page.click('[data-action="next"]');
  }
  check('all 8 rounds solved interactively', solvedRounds === 8, `${solvedRounds}/8`);
  const finalTitle = await page.textContent('h1');
  const finalStats = await page.textContent('.stats');
  check('end screen after interactive game', /\/ 8/.test(finalStats), `${finalTitle} — ${finalStats.replace(/\s+/g, ' ')}`);
  // Play again works.
  await page.click('[data-action="again"]');
  await page.waitForSelector('.word .tile', { timeout: 10000 });
  check('Play again starts a new game', true);

  check('no console errors', report.consoleErrors.length === 0, report.consoleErrors.join(' | '));
  check('no network requests', report.requests.length === 0, report.requests.join(', '));
  for (const [name, info] of Object.entries(report.shots)) {
    check(`screenshot ${name} meets the gate`, !!info && info.gateOk === true, info ? `${info.width}x${info.height}, ${info.bytes} B` : 'missing');
  }
} finally {
  await browser.close();
  server.kill();
}

report.finishedAt = new Date().toISOString();
report.allChecksPass = Object.values(report.checks).every(Boolean) && report.consoleErrors.length === 0;
fs.writeFileSync(path.join(ROOT, 'test-report.json'), JSON.stringify(report, null, 2));
console.log('\nALL CHECKS:', report.allChecksPass ? 'PASS' : 'FAIL');
process.exit(report.allChecksPass ? 0 : 1);
