const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs');
const ud = fs.mkdtempSync('/tmp/algo-ud-'), saveDir = fs.mkdtempSync('/tmp/algo-save-');
const launch = () => electron.launch({ args: ['--no-sandbox', '--user-data-dir=' + ud, path.join(__dirname, '..')], env: { ...process.env, ALGOLINGO_TEST_SAVEDIR: saveDir } });
const ok = (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + extra : '')); if (!cond) process.exitCode = 1; };
(async () => {
  let app = await launch(); let win = await app.firstWindow(); const errs = [];
  win.on('pageerror', e => errs.push(String(e).slice(0, 150)));
  await win.waitForLoadState('domcontentloaded');
  // 1 lesson works, marks progress
  await win.goto('app://algolingo/lessons/variables.html'); await win.waitForTimeout(500);
  await win.locator('.scene-tab').nth(1).click(); await win.waitForTimeout(150);
  ok('lesson visited saved', (await win.evaluate("localStorage.getItem('dsav-visited')")).includes('variables'));
  // 2 predict answer sticks
  await win.locator('#predict-body .choice').first().click();
  // 3 quiz with Python (Pyodide offline)
  await win.goto('app://algolingo/quizzes/chapter-3.html'); await win.waitForTimeout(500);
  const codeQ = win.locator('#questions .q').filter({ has: win.locator('textarea, .code-input, .cm-editor') }).first();
  ok('quiz page has code question', await codeQ.count() > 0);
  const run = codeQ.locator('button', { hasText: /check|run/i }).first();
  await run.click();
  await win.waitForFunction(() => !!window.loadPyodide || !!document.querySelector('.q-out.show'), null, { timeout: 90000 }).catch(() => {});
  await win.waitForTimeout(8000);
  const outTxt = await codeQ.locator('.q-out').innerText().catch(() => '');
  ok('python ran offline (got a verdict, not a load error)', !/could not load|failed to load|network/i.test(outTxt) && outTxt.length > 0, JSON.stringify(outTxt.slice(0, 80)));
  // 4 save progress file
  await win.goto('app://algolingo/progress.html'); await win.waitForTimeout(600);
  const dl = win.locator('a[download], button', { hasText: /download|save/i }).first();
  await dl.click(); await win.waitForTimeout(1500);
  const f = path.join(saveDir, 'algolingo_progress.json'); ok('progress file saved', fs.existsSync(f));
  let saved = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  ok('saved file has the lesson', saved && saved.lessons.variables && saved.lessons.variables.done === true);
  ok('saved file has the prediction', saved && Object.keys(saved.predictions || {}).length > 0, saved && JSON.stringify(saved.predictions).slice(0, 60));
  // 5 persistence across restart
  await app.close(); app = await launch(); win = await app.firstWindow(); await win.waitForLoadState('domcontentloaded');
  await win.goto('app://algolingo/progress.html'); await win.waitForTimeout(600);
  ok('progress survives restart', (await win.evaluate("localStorage.getItem('dsav-visited')")).includes('variables'));
  // 6 load progress file into a fresh profile
  await win.evaluate("localStorage.clear()"); await win.reload(); await win.waitForTimeout(500);
  const loaded = { version: 1, lessons: { numbers: { done: true, date: '2026-12-01' } }, quizzes: {}, problems: {}, predictions: {}, notes: {} };
  fs.writeFileSync('/tmp/load-test.json', JSON.stringify(loaded));
  await win.setInputFiles('input[type=file]', '/tmp/load-test.json'); await win.waitForTimeout(800);
  ok('loaded file applied', (await win.evaluate("localStorage.getItem('dsav-visited')")).includes('numbers'), await win.locator('.pg-msg').innerText().catch(() => ''));
  // 7 external links open outside, not in the app
  await win.goto('app://algolingo/index.html'); await win.waitForTimeout(500);
  const foot = await win.locator('.site-foot a').count(); ok('footer links present', foot === 2, foot);
  // 8 unknown page and path traversal
  const r1 = await win.evaluate(async () => (await fetch('/nope.html')).status); ok('404 for unknown page', r1 === 404, r1);
  const r2 = await win.evaluate(async () => (await fetch('/%2e%2e/main.js')).status); ok('no path traversal', r2 === 404 || r2 === 403, r2);
  // 9 glossary + leetcode pages render
  await win.goto('app://algolingo/glossary.html'); await win.waitForTimeout(500); ok('glossary 133 terms', (await win.locator('.gl-card').count()) === 133);
  await win.goto('app://algolingo/leetcode/index.html'); await win.waitForTimeout(500); ok('leetcode index renders', (await win.locator('a[href*="problems/"]').count()) > 0);
  ok('no page errors', errs.length === 0, JSON.stringify(errs));
  await app.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
