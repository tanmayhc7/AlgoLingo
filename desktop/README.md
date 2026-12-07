# AlgoLingo for Mac

The same site as https://tanmayhc7.github.io/AlgoLingo/, in its own window, and it works offline. Everything is bundled: all lessons, quizzes, the glossary, the Python runtime for the quiz code questions, and both fonts.

## Install
1. Download `AlgoLingo-<version>-universal.dmg` (Apple Silicon and Intel).
2. Open it and drag **AlgoLingo** onto **Applications**.
3. First launch: the app is not notarised, so macOS may refuse a double click. Right-click the app, choose **Open**, then **Open** again. If macOS says the app is "damaged", run `xattr -dr com.apple.quarantine /Applications/AlgoLingo.app` once.

## Progress
Same as the website. Progress lives inside the app (it survives restarts and updates). **Go > Progress** (Cmd+Shift+P) opens the Progress page: *Download* asks where to save `algolingo_progress.json`; *Import* loads one (Merge adds, Replace makes the app match the file).

## Build it yourself
The DMG is built by the `Build Mac app (DMG)` workflow on a macOS runner. Locally on a Mac: `cd desktop && npm ci && npm run dist` (the DMG appears in `desktop/dist`). `npm start` runs it without packaging. `node test/functional.js` drives the app with Playwright (needs a display).

## How it works
`Edit > Find in Page` (Cmd+F) searches the open page. Glossary is Cmd+Shift+K.

`main.js` serves the site from `app://algolingo/` (so `fetch` and localStorage behave exactly as on the web), blocks the Google Fonts and CDN requests in favour of the bundled copies, opens outside links in the default browser, and turns the progress download into a Save dialog. `scripts/prepare-site.js` copies the website unchanged into `site/` at build time.
