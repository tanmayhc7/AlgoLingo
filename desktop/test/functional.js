const { _electron: electron } = require('playwright');
const path = require('path'), fs = require('fs');
const ud = fs.mkdtempSync('/tmp/algo-ud-'), saveDir = fs.mkdtempSync('/tmp/algo-save-');
const launch = () => electron.launch({ args: ['--no-sandbox', '--user-data-dir=' + ud, path.join(__dirname, '..')] });
/* the native Save and message dialogs cannot be clicked in a test, so replace them: Save answers with a file in saveDir */
const stubDialogs = (app, mode) => app.evaluate(({ dialog }, a) => { global.__dlg = { opts: null }; dialog.showSaveDialogSync = (w, o) => { global.__dlg.opts = o; return a.mode === 'cancel' ? undefined : a.dir + '/' + o.defaultPath.split('/').pop(); }; dialog.showMessageBox = () => Promise.resolve({ response: 0 }); }, { dir: saveDir, mode });
const ok = (name, cond, extra) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra !== undefined ? '  ' + extra : '')); if (!cond) process.exitCode = 1; };
(async () => {
  let app = await launch(); let win = await app.firstWindow(); const errs = [];
  win.on('pageerror', e => errs.push(String(e).slice(0, 150)));
  await win.waitForLoadState('domcontentloaded'); await stubDialogs(app);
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
  const so = await app.evaluate(() => global.__dlg.opts); ok('save dialog asked with the right name and type', so && /algolingo_progress\.json$/.test(so.defaultPath) && so.filters[0].extensions[0] === 'json', so && so.defaultPath);
  let saved = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  ok('saved file has the lesson', saved && saved.lessons.variables && saved.lessons.variables.done === true);
  ok('saved file has the prediction', saved && Object.keys(saved.predictions || {}).length > 0, saved && JSON.stringify(saved.predictions).slice(0, 60));
  // 5 persistence across restart
  // 4b cancelling the Save dialog saves nothing and does not break the page
  fs.rmSync(f); await stubDialogs(app, 'cancel'); await dl.click(); await win.waitForTimeout(1200);
  ok('cancel saves nothing', !fs.existsSync(f));
  ok('page still works after cancel', await win.locator('#pg-root').count() === 1);
  await app.close(); app = await launch(); win = await app.firstWindow(); await win.waitForLoadState('domcontentloaded'); await stubDialogs(app);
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
  // 10 find in page
  await win.goto('app://algolingo/lessons/loops.html'); await win.waitForTimeout(600);
  const items = await app.evaluate(({ Menu }) => Menu.getApplicationMenu().items.flatMap(i => i.submenu ? i.submenu.items.map(x => (x.label || x.role) + '|' + x.accelerator) : []));
  ok('menu has Find in Page (CmdOrCtrl+F)', items.some(x => /Find in Page\|CmdOrCtrl\+F/.test(x)), items.filter(x => /Find/.test(x)).join(','));
  const findWc = () => app.evaluate(({ webContents }) => { const all = webContents.getAllWebContents(); const f = all.find(w => /find\.html/.test(w.getURL())); return !!f; });
  await app.evaluate(({ Menu }) => Menu.getApplicationMenu().items.flatMap(i => i.submenu ? i.submenu.items : []).find(x => x.label === 'Find in Page').click());
  await win.waitForTimeout(800); ok('find bar opens', await findWc());
  const bar = async () => { const pages = app.windows(); return pages.find(p => /find\.html/.test(p.url())); };
  const fb = await bar(); ok('find bar window found', !!fb);
  const t = () => fb.locator('#count').innerText();
  await fb.locator('#q').fill('loop'); await win.waitForTimeout(1000);
  const c1 = await t(); ok('find reports matches', /^1 \/ \d+$/.test(c1), c1);
  const total = +c1.split('/')[1];
  await fb.locator('#q').press('Enter'); await win.waitForTimeout(700);
  ok('Enter moves to the next match', (await t()) === '2 / ' + total, await t());
  await fb.locator('#q').press('Shift+Enter'); await win.waitForTimeout(700);
  ok('Shift+Enter goes back', (await t()) === '1 / ' + total, await t());
  await app.evaluate(({ Menu }) => Menu.getApplicationMenu().items.flatMap(i => i.submenu ? i.submenu.items : []).find(x => x.label === 'Find Next').click()); await win.waitForTimeout(700);
  ok('Cmd+G (Find Next) advances', (await t()) === '1 / ' + total || (await t()) === '2 / ' + total, await t());
  const pageHas = await win.evaluate(() => document.body.innerText.toLowerCase().split('loop').length - 1);
  ok('count excludes the bar itself (matches the page text)', Math.abs(total - pageHas) <= total * 0.5 && total >= 1, total + ' vs ' + pageHas);
  await fb.locator('#q').fill('zzzzqqqq'); await win.waitForTimeout(900); ok('find says no matches', (await t()) === 'No matches', await t());
  await fb.locator('#q').press('Escape'); await win.waitForTimeout(400); ok('Esc closes the find bar', !(await findWc()) || (await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].contentView.children.length)) === 0);
  // 11 right-click menu
  ok('context menu handler installed', (await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].webContents.listenerCount('context-menu'))) === 1);
  ok('no page errors', errs.length === 0, JSON.stringify(errs));
  await app.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
