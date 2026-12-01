/* Theme toggle shared by every page. Follows the system by default; the choice is remembered. */
(function () {
  'use strict';
  var root = document.documentElement;
  var KEY = 'dsav-theme';
  /* where the site root is, so shared pieces work from any folder depth */
  var SRC = document.currentScript && document.currentScript.src;
  var BASE = SRC ? SRC.replace(/assets\/site\.js[^\/]*$/, '') : '';

  try {
    var saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
  } catch (e) {
    /* storage can be blocked; the page still works */
  }

  function current() {
    var t = root.getAttribute('data-theme');
    if (t) return t;
    return window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  /* Glossary link in the header, and the script that links jargon to it */
  document.addEventListener('DOMContentLoaded', function () {
    var top = document.querySelector('header.top');
    var theme = document.getElementById('theme');
    if (top && theme && BASE) {
      var tools = document.createElement('div');
      tools.className = 'top-tools';
      var g = document.createElement('a');
      g.className = 'tool';
      g.href = BASE + 'glossary.html';
      g.textContent = 'Glossary';
      if (/\/glossary\.html$/.test(location.pathname)) g.setAttribute('aria-current', 'page');
      top.insertBefore(tools, theme);
      tools.appendChild(g);
      var pr = document.createElement('a');
      pr.className = 'tool';
      pr.href = BASE + 'progress.html';
      pr.textContent = 'Progress';
      if (/\/progress\.html$/.test(location.pathname)) pr.setAttribute('aria-current', 'page');
      tools.appendChild(pr);
      tools.appendChild(theme);
    }
    if (!document.querySelector('.site-foot')) {
      var f = document.createElement('footer');
      f.className = 'site-foot';
      f.innerHTML = '<span>More from the same workshop</span>' +
        '<a href="https://tanmayhc7.github.io/bheja-frAI/" target="_blank" rel="noopener">bheja frAI</a>' +
        '<a href="https://tanmayhc7.github.io/SystemDesign101/" target="_blank" rel="noopener">System Design 101</a>';
      document.body.appendChild(f);
    }
    if (BASE) {
      window.SITE_BASE = BASE;
      var pj = document.createElement('script');
      pj.src = BASE + 'assets/progress.js';
      document.body.appendChild(pj);
      window.GLOSSARY_BASE = BASE;
      var a = document.createElement('script');
      a.src = BASE + 'assets/glossary-data.js';
      a.onload = function () {
        var b = document.createElement('script');
        b.src = BASE + 'assets/glossary.js';
        document.body.appendChild(b);
      };
      document.body.appendChild(a);
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme');
    if (!btn) return;
    function label() {
      btn.textContent = current() === 'dark' ? 'Light mode' : 'Dark mode';
    }
    label();
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try {
        localStorage.setItem(KEY, next);
      } catch (e) {
        /* ignore */
      }
      label();
    });
  });

  /* ---------- motion and progress ---------- */
  var DONE = 'dsav-visited';
  function getDone() {
    try { return JSON.parse(localStorage.getItem(DONE) || '[]'); } catch (e) { return []; }
  }
  function markDone(id) {
    var d = getDone();
    if (d.indexOf(id) < 0) {
      d.push(id);
      try { localStorage.setItem(DONE, JSON.stringify(d)); } catch (e) { /* ignore */ }
      /* remember the day, so the progress file can say when */
      try {
        var t = new Date(), ds = JSON.parse(localStorage.getItem('dsav-dates') || '{}') || {};
        ds[id] = t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
        localStorage.setItem('dsav-dates', JSON.stringify(ds));
      } catch (e) { /* ignore */ }
    }
  }
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.addEventListener('DOMContentLoaded', function () {
    document.documentElement.classList.add('js-motion');

    /* (visits are still recorded, but completion now comes from the chapter quiz) */
    if (window.LESSON && window.LESSON.id) {
      var id = window.LESSON.id;
      var armed = false;
      document.addEventListener('click', function (e) {
        if (armed) return;
        var b = e.target.closest && e.target.closest('button');
        if (b && b.id !== 'theme') { armed = true; markDone(id); }
      });
    }

    /* a lesson is completed when every question of its chapter quiz has been answered */
    var done = [];
    if (window.CHAPTERS) {
      window.CHAPTERS.forEach(function (c) {
        var m = c.quiz && c.quiz.match(/chapter-(\d+)/);
        var ok = false;
        try { ok = !!(m && localStorage.getItem('dsav-qdone-' + m[1])); } catch (e) { /* ignore */ }
        if (ok) c.lessons.forEach(function (l) { done.push(l.id); });
      });
    }
    var pills = document.querySelectorAll('a.pill.ready[data-id], .pill.here[data-id]');
    Array.prototype.forEach.call(pills, function (p) {
      if (done.indexOf(p.getAttribute('data-id')) >= 0) p.classList.add('done');
    });

    /* chapter badge: lessons opened out of total; green once the chapter quiz is fully answered */
    var visited = getDone();
    Array.prototype.forEach.call(document.querySelectorAll('.status[data-ids]'), function (b) {
      var ids = b.getAttribute('data-ids').split(',');
      var q = b.getAttribute('data-quiz'), quizDone = false;
      try { quizDone = !!(q && localStorage.getItem('dsav-qdone-' + q)); } catch (e) { /* ignore */ }
      var n = quizDone ? ids.length : ids.filter(function (i) { return visited.indexOf(i) >= 0; }).length;
      b.textContent = n + ' / ' + ids.length;
      b.classList.toggle('complete', quizDone);
    });

    /* home page: headline words, progress bar, scroll reveal */
    var h1 = document.querySelector('.hero h1');
    if (h1 && !calm && !h1.dataset.split) {
      h1.dataset.split = '1';
      var words = h1.textContent.split(' ');
      h1.textContent = '';
      words.forEach(function (w, i) {
        var span = document.createElement('span');
        span.className = 'word';
        span.style.animationDelay = 80 + i * 70 + 'ms';
        span.textContent = w;
        h1.appendChild(span);
        h1.appendChild(document.createTextNode(' '));
      });
    }

    var track = document.getElementById('progress');
    if (track && window.CHAPTERS) {
      var all = [];
      window.CHAPTERS.forEach(function (c) {
        c.lessons.forEach(function (l) { if (l.href) all.push(l); });
      });
      var seen = all.filter(function (l) { return done.indexOf(l.id) >= 0; }).length;
      var next = all.filter(function (l) { return done.indexOf(l.id) < 0; })[0];
      document.getElementById('progress-label').textContent = seen + ' of ' + all.length + ' lessons completed';
      var nl = document.getElementById('progress-next');
      if (next) {
        nl.href = next.href;
        nl.textContent = seen ? 'Continue: ' + next.title : 'Start: ' + next.title;
      } else {
        nl.hidden = true;
      }
      track.hidden = false;
      var fill = document.getElementById('progress-fill');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { fill.style.width = (all.length ? (seen / all.length) * 100 : 0) + '%'; });
      });
    }

    var cards = document.querySelectorAll('.chapter');
    if (cards.length) {
      if (calm || !('IntersectionObserver' in window)) {
        Array.prototype.forEach.call(cards, function (c) { c.classList.add('in'); });
      } else {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
          });
        }, { threshold: 0.12 });
        Array.prototype.forEach.call(cards, function (c, i) {
          c.style.transitionDelay = Math.min(i, 4) * 60 + 'ms';
          io.observe(c);
        });
      }
    }

    /* depth section: Q&A answers open smoothly, section reveals on scroll */
    var depth = document.getElementById('depth');
    if (depth && !calm && 'IntersectionObserver' in window) {
      depth.classList.add('reveal');
      var io2 = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { depth.classList.add('in'); io2.disconnect(); }
      }, { threshold: 0.05 });
      io2.observe(depth);
    }
  });
})();
