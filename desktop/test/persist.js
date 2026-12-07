const { _electron: electron } = require('playwright'); const path = require('path'), fs = require('fs');
const ud = fs.mkdtempSync('/tmp/algo-ud-'); const L = () => electron.launch({ args: ['--no-sandbox', '--user-data-dir=' + ud, path.join(__dirname, '..')] });
(async () => {
  let app = await L(); let win = await app.firstWindow(); await win.waitForLoadState('domcontentloaded');
  await win.evaluate(() => localStorage.setItem('probe', '1')); await win.waitForTimeout(3500);
  process.kill(app.process().pid, 'SIGKILL'); await new Promise(r => setTimeout(r, 1500));
  app = await L(); win = await app.firstWindow(); await win.waitForLoadState('domcontentloaded');
  const v = await win.evaluate(() => localStorage.getItem('probe')); console.log((v === '1' ? 'PASS' : 'FAIL') + ' progress survives a force-quit 3.5 s after the change: ' + v);
  await app.close(); if (v !== '1') process.exit(1);
})();
