/* Runs before the page. Tells quiz.js to load Python (Pyodide) from the app instead of the internet. */
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('PYODIDE_INDEX', 'app://algolingo/vendor/pyodide/');
contextBridge.exposeInMainWorld('ALGOLINGO_APP', { desktop: true });
