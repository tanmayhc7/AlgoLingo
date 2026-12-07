const { _electron: electron } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => {
  /* chapter 3, question 4: write count_down(n) */
  const item = { q: 4, solution: 'def count_down(n):\n    return list(range(n, 0, -1))', starter: 'def count_down(n):\n    pass' };
  const app = await electron.launch({ args: ['--no-sandbox', '--user-data-dir=' + fs.mkdtempSync('/tmp/algo-ud-'), path.join(__dirname, '..')] });
  const win = await app.firstWindow(); const ext = [];
  win.on('request', r => { if (!r.url().startsWith('app://') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) ext.push(r.url()); });
  await win.goto('app://algolingo/quizzes/chapter-3.html'); await win.waitForTimeout(500);
  const card = win.locator('#questions .q').nth(item.q - 1);
  await card.locator('textarea').fill(item.solution);
  await card.locator('button', { hasText: /check|run/i }).first().click();
  await win.waitForTimeout(15000);
  console.log('verdict after correct solution:', JSON.stringify((await card.locator('.q-out').innerText()).slice(0, 120)));
  await card.locator('textarea').fill(item.starter);
  await card.locator('button', { hasText: /check|run/i }).first().click(); await win.waitForTimeout(3000);
  console.log('verdict after starter:', JSON.stringify((await card.locator('.q-out').innerText()).slice(0, 120)));
  console.log('requests leaving the app:', ext);
  await app.close();
})();
