/* Copies the website into desktop/site/ (unchanged) and adds the two things the web page loads from the
   internet, so the app works offline: the Pyodide runtime for the quiz code questions, and the two fonts. */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.resolve(__dirname, '..', 'site');
const SKIP = new Set(['.git', '.github', '.gitignore', 'desktop', 'qa-bug-hunt', 'node_modules', 'scripts']);

fs.rmSync(OUT, { recursive: true, force: true });
function copy(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (src === ROOT && SKIP.has(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copy(s, d); else fs.copyFileSync(s, d);
  }
}
copy(ROOT, OUT);

const nm = path.resolve(__dirname, '..', 'node_modules');
const py = path.join(OUT, 'vendor', 'pyodide');
fs.mkdirSync(py, { recursive: true });
for (const f of ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'])
  fs.copyFileSync(path.join(nm, 'pyodide', f), path.join(py, f));

const fonts = path.join(OUT, 'vendor', 'fonts');
fs.mkdirSync(fonts, { recursive: true });
let css = '';
for (const [pkg, family] of [['familjen-grotesk', 'Familjen Grotesk'], ['spline-sans-mono', 'Spline Sans Mono']]) {
  for (const w of [400, 500, 600, 700]) {
    const file = `${pkg}-latin-${w}-normal.woff2`;
    fs.copyFileSync(path.join(nm, '@fontsource', pkg, 'files', file), path.join(fonts, file));
    css += `@font-face{font-family:'${family}';font-style:normal;font-weight:${w};font-display:swap;src:url(${file}) format('woff2');}\n`;
  }
}
fs.writeFileSync(path.join(fonts, 'fonts.css'), css);
console.log('site ready:', OUT);
