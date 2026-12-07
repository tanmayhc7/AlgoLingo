// Launches the real app (main.js) with Playwright and checks the offline basics.
const { _electron: electron } = require('playwright');
const path = require('path');
(async () => {
  const ud = require('fs').mkdtempSync('/tmp/algo-ud-');
  const app = await electron.launch({ args: ['--no-sandbox', '--user-data-dir=' + ud, path.join(__dirname, '..')], env: { ...process.env } });
  const win = await app.firstWindow();
  const errs = []; win.on('pageerror', e => errs.push(String(e).slice(0, 150))); win.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 150)); });
  await win.waitForLoadState('domcontentloaded'); await win.waitForTimeout(1200);
  console.log('url', win.url(), '| title', await win.title());
  console.log('fonts', await win.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + f.weight).slice(0, 8); }));
  console.log('lesson count on home', await win.locator('a[href*="lessons/"]').count());
  await win.screenshot({ path: '/tmp/app-home.png' });
  console.log('errors', errs);
  await app.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
