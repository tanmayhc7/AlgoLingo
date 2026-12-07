'use strict';
const { app, BrowserWindow, WebContentsView, Menu, protocol, session, shell, dialog, screen, ipcMain } = require('electron');
const fs = require('fs');
const path = require('path');

const HOST = 'app://algolingo';
const SITE = path.join(__dirname, 'site');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.wasm': 'application/wasm', '.zip': 'application/zip',
  '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8'
};

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }
]);

function resolveFile(urlPath) {
  var rel;
  try { rel = decodeURIComponent(urlPath); } catch (e) { return null; }
  if (rel.endsWith('/')) rel += 'index.html';
  var full = path.normalize(path.join(SITE, rel));
  if (full !== SITE && !full.startsWith(SITE + path.sep)) return null; /* no way out of the site folder */
  return full;
}

async function serve(request) {
  var url = new URL(request.url);
  if (url.host !== 'algolingo') return new Response('Not found', { status: 404 });
  var full = resolveFile(url.pathname);
  if (!full) return new Response('Forbidden', { status: 403 });
  try {
    if (fs.statSync(full).isDirectory()) full = path.join(full, 'index.html');
    var data = await fs.promises.readFile(full);
    return new Response(data, { headers: { 'content-type': TYPES[path.extname(full).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache' } });
  } catch (e) {
    return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
  }
}

var win = null;
function stateFile() { return path.join(app.getPath('userData'), 'window.json'); }
function loadState() {
  try {
    var s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    var ok = screen.getAllDisplays().some(function (d) {
      var b = d.workArea; return s.x >= b.x - 50 && s.y >= b.y - 50 && s.x < b.x + b.width && s.y < b.y + b.height;
    });
    if (s.width >= 700 && s.height >= 500) return ok ? s : { width: s.width, height: s.height };
  } catch (e) { /* first run */ }
  return { width: 1280, height: 860 };
}
function saveState() {
  if (!win || win.isDestroyed() || win.isMinimized() || win.isFullScreen()) return;
  try { fs.writeFileSync(stateFile(), JSON.stringify(win.getBounds())); } catch (e) { /* not important */ }
}

function isApp(u) { return u.indexOf(HOST + '/') === 0 || u === HOST; }
function openOutside(u) { if (/^(https?:|mailto:)/i.test(u)) shell.openExternal(u); }

function createWindow() {
  var st = loadState();
  win = new BrowserWindow({
    width: st.width, height: st.height, x: st.x, y: st.y, minWidth: 700, minHeight: 500,
    title: 'AlgoLingo', backgroundColor: '#14152b', show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  });
  win.once('ready-to-show', function () { win.show(); });
  win.on('close', saveState);
  win.on('closed', function () { win = null; findView = null; findOpen = false; });
  win.webContents.setWindowOpenHandler(function (d) { if (!isApp(d.url)) openOutside(d.url); else win.loadURL(d.url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', function (e, u) { if (!isApp(u)) { e.preventDefault(); openOutside(u); } });
  win.webContents.on('page-title-updated', function (e, t) { e.preventDefault(); win.setTitle(t && t !== 'AlgoLingo' ? t + ' - AlgoLingo' : 'AlgoLingo'); });
  wireFind(win.webContents);
  wireContextMenu(win.webContents);
  win.loadURL(HOST + '/index.html');
}

/* the progress file: the page offers it as a download, so ask where to save it and say where it went */
function wireDownloads(ses) {
  ses.on('will-download', function (e, item) {
    var name = item.getFilename() || 'algolingo_progress.json';
    var target = dialog.showSaveDialogSync(win || undefined, {
      title: 'Save progress file', defaultPath: path.join(app.getPath('documents'), name), filters: [{ name: 'JSON', extensions: ['json'] }]
    });
    if (!target) { item.cancel(); return; } /* the person pressed Cancel */
    item.setSavePath(target);
    item.once('done', function (ev, state) {
      if (state === 'completed') {
        dialog.showMessageBox(win || undefined, { type: 'info', message: 'Progress saved', detail: target, buttons: ['OK', 'Show in Finder'], defaultId: 0 })
          .then(function (r) { if (r.response === 1) shell.showItemInFolder(target); });
      } else if (state === 'interrupted') {
        dialog.showErrorBox('Could not save the progress file', 'Try again and pick a different folder.');
      }
    });
  });
}

/* Find in page (Cmd+F): the bar is a small separate view on top of the page, so the search never finds the bar's own text */
var findView = null, findOpen = false, lastFind = '';
function findStep(forward) { if (!findOpen || !lastFind) return openFind(); win.webContents.findInPage(lastFind, { forward: forward, findNext: true }); }
function placeFind() {
  if (!findView || !win) return;
  var b = win.getContentBounds();
  findView.setBounds({ x: Math.max(0, b.width - 372), y: 10, width: 360, height: 42 });
}
function openFind() {
  if (!win) return;
  if (!findView) {
    findView = new WebContentsView({ webPreferences: { preload: path.join(__dirname, 'find-preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false } });
    findView.setBackgroundColor('#00000000');
    findView.webContents.loadFile(path.join(__dirname, 'find.html'));
  }
  if (!findOpen) { win.contentView.addChildView(findView); findOpen = true; }
  placeFind();
  findView.webContents.focus();
  findView.webContents.send('find:focus');
}
function closeFind() {
  if (!win || !findOpen) return;
  win.contentView.removeChildView(findView);
  findOpen = false;
  win.webContents.stopFindInPage('clearSelection');
  win.webContents.focus();
}
function wireFind(wc) {
  ipcMain.on('find:run', function (e, text, forward, next) {
    if (findView && e.sender === findView.webContents && text) { lastFind = text; wc.findInPage(text, { forward: forward, findNext: next }); }
  });
  ipcMain.on('find:clear', function () { wc.stopFindInPage('clearSelection'); });
  ipcMain.on('find:close', closeFind);
  wc.on('found-in-page', function (e, r) { if (findView) findView.webContents.send('find:result', { matches: r.matches, active: r.activeMatchOrdinal }); });
  wc.on('did-start-navigation', function (d) { if (d.isMainFrame && !d.isSameDocument) closeFind(); });
  win.on('resize', placeFind);
}

/* right-click menu: copy, paste and friends */
function wireContextMenu(wc) {
  wc.on('context-menu', function (e, p) {
    var t = [];
    if (p.isEditable) t.push({ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' });
    else {
      if (p.selectionText) t.push({ role: 'copy' });
      if (p.linkURL && /^https?:/i.test(p.linkURL)) t.push({ label: 'Open link in browser', click: function () { shell.openExternal(p.linkURL); } });
      t.push({ role: 'selectAll' });
    }
    Menu.buildFromTemplate(t).popup({ window: win });
  });
}

function go(p) { return function () { if (win) win.loadURL(HOST + p); }; }
function buildMenu() {
  var mac = process.platform === 'darwin';
  var tpl = [
    mac ? { label: 'AlgoLingo', submenu: [{ role: 'about' }, { type: 'separator' }, { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' }, { type: 'separator' }, { role: 'quit' }] } : { label: 'File', submenu: [{ role: 'quit' }] },
    { label: 'Edit', submenu: [{ role: 'undo' }, { role: 'redo' }, { type: 'separator' }, { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }, { type: 'separator' },
      { label: 'Find in Page', accelerator: 'CmdOrCtrl+F', click: openFind },
      { label: 'Find Next', accelerator: 'CmdOrCtrl+G', click: function () { findStep(true); } },
      { label: 'Find Previous', accelerator: 'CmdOrCtrl+Shift+G', click: function () { findStep(false); } }] },
    { label: 'Go', submenu: [
      { label: 'Home', accelerator: 'CmdOrCtrl+Shift+H', click: go('/index.html') },
      { label: 'Progress (save or load a file)', accelerator: 'CmdOrCtrl+Shift+P', click: go('/progress.html') },
      { label: 'Glossary', accelerator: 'CmdOrCtrl+Shift+K', click: go('/glossary.html') },
      { label: 'LeetCode', accelerator: 'CmdOrCtrl+Shift+L', click: go('/leetcode/index.html') },
      { type: 'separator' },
      { label: 'Back', accelerator: 'CmdOrCtrl+[', click: function () { if (win && win.webContents.navigationHistory.canGoBack()) win.webContents.navigationHistory.goBack(); } },
      { label: 'Forward', accelerator: 'CmdOrCtrl+]', click: function () { if (win && win.webContents.navigationHistory.canGoForward()) win.webContents.navigationHistory.goForward(); } }
    ] },
    { label: 'View', submenu: [{ role: 'reload' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }].concat(app.isPackaged ? [] : [{ type: 'separator' }, { role: 'toggleDevTools' }]) },
    { role: 'windowMenu' }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(tpl));
}

if (!app.requestSingleInstanceLock()) { app.quit(); } else {
  app.on('second-instance', function () { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.setName('AlgoLingo');
  app.whenReady().then(function () {
    protocol.handle('app', serve);
    var ses = session.defaultSession;
    /* the web page asks Google for two fonts: use the copies inside the app, and never touch the network */
    ses.webRequest.onBeforeRequest({ urls: ['https://fonts.googleapis.com/*', 'https://fonts.gstatic.com/*'] }, function (d, cb) {
      if (d.url.indexOf('fonts.googleapis.com') >= 0 && d.resourceType === 'stylesheet') cb({ redirectURL: HOST + '/vendor/fonts/fonts.css' });
      else cb({ cancel: true });
    });
    wireDownloads(ses);
    /* progress is kept in localStorage, which Chromium writes lazily: flush it so a force-quit loses nothing */
    setInterval(function () { ses.flushStorageData(); }, 2000);
    app.on('before-quit', function () { ses.flushStorageData(); });
    buildMenu();
    createWindow();
    app.on('activate', function () { if (!BrowserWindow.getAllWindows().length) createWindow(); });
  });
  app.on('window-all-closed', function () { if (process.platform !== 'darwin') app.quit(); });
}
