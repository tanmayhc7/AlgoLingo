<div align="center">

<a href="https://tanmayhc7.github.io/AlgoLingo/"><img src="docs/readme/banner.svg" alt="AlgoLingo: watch the code run, and the memory move" width="100%"></a>

<br>

<a href="https://tanmayhc7.github.io/AlgoLingo/"><img alt="Open the live site" src="https://img.shields.io/badge/Open_the_live_site-FFD23F?style=for-the-badge&logo=githubpages&logoColor=12162b&labelColor=FFD23F&color=FFD23F"></a>
&nbsp;
<a href="https://github.com/tanmayhc7/AlgoLingo/releases/latest"><img alt="Download for Mac" src="https://img.shields.io/badge/Download_for_Mac-3A3FC9?style=for-the-badge&logo=apple&logoColor=white"></a>

<br>

<img alt="38 chapters" src="https://img.shields.io/badge/chapters-38-3A3FC9?style=flat-square">
<img alt="110 lessons" src="https://img.shields.io/badge/lessons-110-3A3FC9?style=flat-square">
<img alt="38 quizzes" src="https://img.shields.io/badge/quizzes-38-0F7A72?style=flat-square">
<img alt="Python and C side by side" src="https://img.shields.io/badge/Python_%2B_C-side_by_side-0F7A72?style=flat-square&logo=python&logoColor=white">
<img alt="No build step" src="https://img.shields.io/badge/build_step-none-12162b?style=flat-square">
<a href="LICENSE"><img alt="License AGPL-3.0" src="https://img.shields.io/badge/license-AGPL--3.0-12162b?style=flat-square"></a>

<br><br>

**An interactive way to learn Python and data structures and algorithms, built for someone coming from C.**<br>
Every lesson runs the same program in both languages, one line at a time,<br>
and shows you what happens in memory underneath.

</div>

<br>

<p align="center">
  <img src="docs/readme/hero.jpg" alt="AlgoLingo home page: Python tags pointing at objects next to C boxes with addresses" width="92%">
</p>

## ✨ Why it's different

<table>
<tr>
<td width="50%" valign="top">

### 🧠 See the memory, not just the output
Python names are drawn as tags on objects. C variables are drawn as boxes with addresses. Step forward and back and watch references move, objects get freed and pointers change. Dummy addresses can be switched off.

</td>
<td width="50%" valign="top">

### 🔁 Python and C, side by side
Each lesson pairs the Python with its C twin and one sentence of narration per step for each, so you learn the new language through the one you already know.

</td>
</tr>
<tr>
<td valign="top">

### 🎬 Algorithms in motion
Sorts, searches, two pointers, sliding windows and more play as animations with a scrubber, live counters for comparisons and swaps, and the running line highlighted in both languages.

</td>
<td valign="top">

### 🎯 Built for interviews
Every lesson ends with an **Interview depth** section: edge cases, complexity, internals and mid, senior and staff-level questions with follow-ups. Chapter quizzes run your code as real Python.

</td>
</tr>
</table>

## 📸 A look inside

<table>
<tr>
<td width="50%"><img src="docs/readme/lesson-variables.jpg" alt="Variables lesson: two Python names pointing at int objects, next to C boxes"></td>
<td width="50%"><img src="docs/readme/lesson-linked-list.jpg" alt="Linked list lesson in dark mode: inserting node 9 after node 2"></td>
</tr>
<tr>
<td align="center"><sub><b>Names and objects.</b> <code>b = a</code> makes a second tag, not a copy.</sub></td>
<td align="center"><sub><b>Structure mode.</b> Insert in the middle of a linked list: two arrows change.</sub></td>
</tr>
<tr>
<td colspan="2"><img src="docs/readme/lesson-sorting.jpg" alt="Bubble sort animation with Python and C code highlighted at the current line"></td>
</tr>
<tr>
<td colspan="2" align="center"><sub><b>Algorithms in motion.</b> Bubble sort with the early-exit flag, scrubbable frame by frame.</sub></td>
</tr>
</table>

## 🗺️ The curriculum

Ten phases, 38 chapters and 110 lessons. The full plan is in [CURRICULUM.md](CURRICULUM.md), and [DESIGN.md](DESIGN.md) holds the design principles and working rules.

| | Phase | Chapters | What you learn |
|:-:|---|:-:|---|
| 🐍 | **Python foundations** | 1–7 | Names, types, control flow, functions, memory and arrays, hashing, the toolbox |
| 🧱 | **Core data structures** | 8–11 | Linked lists, stacks and queues, trees, heaps and tries, drawn as nodes and pointers |
| 🕸️ | **Graphs, DP and analysis** | 12–15 | BFS and DFS, topological sort, Dijkstra, union-find, dynamic programming, complexity |
| 🏛️ | **Object-oriented design** | 16–18 | Classes, dunder methods, inheritance and the MRO, iterators, generators, decorators, dataclasses |
| 🎬 | **Algorithms in motion** | 19–21 | Sorting, binary search, two pointers, sliding window, prefix sums, Kadane, greedy intervals |
| 🚀 | **Advanced algorithms** | 22–27 | Kruskal and Prim, Bellman-Ford, Floyd-Warshall, A\*, quickselect, radix sort, KMP, backtracking, Fenwick and segment trees |
| 🤖 | **Python for applied AI** | 28–31 | JSON and JSONL, text chunking, HTTP retries, asyncio, type hints, context managers, tests with fakes |
| 🧩 | **Building with models** | 32–34 | LLM API basics and cost, structured output, tool calling, the agent loop, embeddings and retrieval, evals |
| 🔬 | **Advanced concepts** | 35–37 | AVL trees, skip lists, Bloom filters, k-D trees, threads and the GIL, floats, Unicode, classic patterns |
| 🔢 | **Number theory** | 38 | gcd and lcm, primes and the sieve, modular arithmetic, fast exponentiation, modular inverses |

## 🧰 What else is in the box

- **🏆 LeetCode Visualizer.** `leetcode/` holds step-through interview problems grouped by pattern, built with the same engine. Seven problems from the 100 Must-Do DSA Questions checklist are built so far (arrays and hashing, two pointers, stack, linked list).
- **📝 Chapter quizzes.** Multiple choice, write, complete-the-blank and debug questions. Code answers run as real Python in the browser with Pyodide, so a syntax error shows up as the real Python error and a loop that never ends is stopped.
- **📖 Glossary.** [`glossary.html`](glossary.html) explains the jargon in plain words, and terms in lessons link to it automatically.
- **💾 Progress as a file.** Progress is saved in the browser, and [`progress.html`](progress.html) downloads it as `algolingo_progress.json` and imports it back (Merge or Replace). A copy of that file in the repo is read on every page, so a person or an LLM can mark things done by editing it. See [PROGRESS.md](PROGRESS.md).
- **🌗 Light and dark themes,** and it works on a phone.

## 🍎 AlgoLingo for Mac

The same site as a standalone app that works fully offline: every lesson, quiz and glossary card, with the Python runtime and fonts bundled. It adds Find in page (⌘F), a Go menu with shortcuts and a right-click menu.

**[Download the DMG from Releases →](https://github.com/tanmayhc7/AlgoLingo/releases/latest)** One universal build for Apple Silicon and Intel. Install steps and build notes are in [desktop/README.md](desktop/README.md).

## ▶️ Run it locally

There's no build step.

```sh
git clone https://github.com/tanmayhc7/AlgoLingo.git
cd AlgoLingo
open index.html        # or double-click it
```

Fonts load from Google Fonts and fall back to system fonts when offline. The quiz code questions load Pyodide from a CDN the first time you press **Check**, so they need an internet connection (the Mac app bundles it).

**Controls:** <kbd>Step</kbd> <kbd>Back</kbd> <kbd>Play</kbd> <kbd>Reset</kbd>, or the <kbd>←</kbd> <kbd>→</kbd> arrow keys. Untick "Show addresses" to hide the dummy memory addresses.

<details>
<summary><b>🛠️ For contributors: layout, adding lessons, animations and quizzes</b></summary>

### Layout

```
index.html               module map
lessons/*.html           one page per lesson
assets/chapters.js       the course outline: chapters and lessons, read by the home page and lesson nav
assets/engine.js         step engine: snapshots, Python and C stages, structure (ds) mode, animation, controls
assets/algo.js           Phase 5 player: tracer, bars that slide, scrubber, code beside the animation
assets/style.css         tokens, light and dark themes, layout
assets/lessons/*.js      lesson data: the code and what changes in memory at each step
desktop/                 the Mac app (Electron) and its build
CURRICULUM.md            what each lesson covers and the open decisions
```

### Adding a lesson

Copy `lessons/variables.html` and `assets/lessons/variables.js`. A lesson is plain data: for each scene, the Python and C code and a list of steps. Each step names the highlighted lines, one sentence of narration per language, and the memory changes (the op list is documented at the top of the data file). The engine handles stepping back, freeing unreferenced objects and the animation.

### Algorithm animations (Phase 5)

A lesson with `mode: 'algo'` uses `assets/algo.js` (page mounts with `DSAV.mountAlgo`). Each scene supplies `input` (numbers), `pyCode`/`cCode`, and `run(T)`, which executes the algorithm in JavaScript and records frames: `T.frame(pl, cl, say, opts)` with `opts` = `cmp`, `swp`, `sorted`, `pivot`, `found`, `dim`, `min`, `mark` (position lists), `ptr` ({name: position}), `band` ([lo, hi]) and `vars`. `T.swap(i, j)` reorders; `T.cmps` and `T.swaps` are the counters. An optional `keys` object renames the legend labels. Make a new page by copying an existing algo lesson page.

### Chapter quizzes

Each quiz is a page in `quizzes/` with its questions in `assets/quizzes/chapter-N.js`. Question types: `mcq`, `write`, `complete` (with `___` blanks) and `debug` (buggy starter code). Code answers are checked against the test list in the data file. Add a quiz by copying `quizzes/chapter-1.html` and its data file, then set `quiz:` on the chapter in `assets/chapters.js`.

### Glossary

To add a term, add an entry to `assets/glossary-data.js`.

</details>

## 📜 License

GNU Affero General Public License v3.0 (AGPL-3.0). See [LICENSE](LICENSE). If you run a modified version of this site for others over a network, you must offer them the modified source.

<div align="center">
<br>
<a href="https://tanmayhc7.github.io/AlgoLingo/"><img src="assets/logo.svg" width="40" alt="AlgoLingo logo"></a>
<br>
<sub>Made for people who learned to think in pointers.</sub>
</div>
