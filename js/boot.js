// Runs before the page is drawn: sets the saved theme and the "motion off" choice, so nothing flashes.
// It lives in its own file so the page can forbid all inline scripts (a safety rule in index.html).
// Moving to the new address. Saved progress lives per web address, so progress made on the old
// address (filipryska2001.github.io) is not seen on studygreenhouse.me by itself. On the first visit to
// the new address with nothing saved yet, we hop once to the old address's hand-off page (the
// filipryska2001.github.io repo, ruc-finance-lab/index.html). It reads the old saved progress and comes
// straight back with it in the part of the link after #, which is never sent to any server. Runs before
// app.js, so the app starts with the moved progress already in place.
// Marks that JavaScript runs, so the plain text in <main> (for search engines) stays hidden until the app draws the page.
document.documentElement.classList.add('js');
(function () {
  var BRIDGE = 'https://filipryska2001.github.io/ruc-finance-lab/';
  if (location.protocol !== 'https:' || !/(^|\.)studygreenhouse\.me$/.test(location.hostname)) return; // http has its own storage: wait for https
  // Search engines never have saved progress, so they would always be sent to the hand-off page, which says
  // "noindex". Google then dropped the home page from search. Never send robots there.
  if (navigator.webdriver || /bot|crawl|spider|slurp|google|bingpreview|lighthouse|headlesschrome/i.test(navigator.userAgent || '')) return;
  try {
    var has = function () { return ['rfl-progress-v1', 'rfl-state-v1', 'rfl-activity-v1', 'rfl-notes-v1', 'rfl-tests-v1', 'rfl-exam-v1', 'rfl-ima-v1'].some(function (k) { return localStorage.getItem(k); }); };
    var m = /^#move=([A-Za-z0-9_-]*)(?:&to=(.*))?$/.exec(location.hash);
    var asked = localStorage.getItem('rfl-moved-in-v1') === 'asked';
    // only data this browser asked for is used: a crafted link could otherwise fill in someone else's data
    if (m && asked) {
      localStorage.setItem('rfl-moved-in-v1', 'done');
      if (m[1] && m[1] !== 'none' && !has()) {
        var json = decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/'))));
        var data = JSON.parse(json);
        Object.keys(data).forEach(function (k) {
          var v = data[k];
          if (/^rfl-(progress-v1|state-v1|tests-v1|exam-v1|activity-v1|notes-v1|done-v1|lb-v1|layout-v1|ribbon-v1|scene-v1|theme|motion)$/.test(k) && typeof v === 'string' && v.length < 5e6) localStorage.setItem(k, v);
        });
        sessionStorage.setItem('rfl-moved-toast', '1');
      }
      var to = m[2] ? decodeURIComponent(m[2]) : '';
      history.replaceState(null, '', location.pathname + location.search + (/^#\/[^#]*$/.test(to) ? to : ''));
    } else if (!localStorage.getItem('rfl-moved-in-v1') && !has()) {
      localStorage.setItem('rfl-moved-in-v1', 'asked'); // only ever once, so a failed hop can never loop
      location.replace(BRIDGE + '?send=1&to=' + encodeURIComponent(m ? (m[2] ? decodeURIComponent(m[2]) : '') : location.hash));
    } else if (m) {
      history.replaceState(null, '', location.pathname + location.search + (m[2] && /^#\/[^#]*$/.test(decodeURIComponent(m[2])) ? decodeURIComponent(m[2]) : ''));
    }
  } catch (e) {}
})();
try {
  var t = localStorage.getItem('rfl-theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  if (localStorage.getItem('rfl-motion') === 'off') document.documentElement.classList.add('nomotion');
} catch (e) {}
// The start page loads only what it shows. When the page opens inside a course (a lecture, an exercise, the exam),
// the files of that course are asked for right away, so they download side by side with the rest. Without this the browser
// finds them one after the other, as each file names the next. A new file of a course belongs in this list too.
(function () {
  var at = (/^#\/?(l|exam|finance|bada|ima)(\/|$)/.exec(location.hash) || [])[1], files = [];
  if (!at) return;
  var many = function (path, n) { for (var i = 1; i <= n; i++) files.push(path + i); };
  if (at === 'ima') { files.push('ima/page', 'ima/bank', 'ima/variations', 'ima/vartext', 'ima/orderwhy', 'ima/kit', 'ima/figs', 'ima/calcsheet', 'ima/tools', 'ima/tools/translate', 'ima/tools/pls', 'ima/tools/rlang', 'ima/cells', 'ima/formulas', 'ima/deep', 'layout', 'ansfield'); many('ima/units/u', 14); }
  else files.push('sheet', 'fin', 'arith', 'ribbon', 'sheetmenu', 'sheetpics', 'sheetink', 'sheetfind', 'lectures/h', 'refs/helper');
  if (at === 'l' || at === 'exam' || at === 'finance') { many('lectures/l', 9); many('refs/l', 9); }
  if (at === 'exam') files.push('exam', 'exam-problems');
  if (at === 'bada') { files.push('bada/kit', 'solver'); many('bada/lectures/l', 12); }
  var ask = function (rel, href) { var l = document.createElement('link'); l.rel = rel; l.href = href; if (rel === 'preload') l.as = 'style'; document.head.appendChild(l); };
  // Wait for the first frame: before that the stylesheet needs the line for itself, or the page stays white longer.
  requestAnimationFrame(function () {
    files.forEach(function (f) { ask('modulepreload', 'js/' + f + '.js'); });
    if (at === 'ima') ask('preload', 'css/ima.css');
  });
})();
// If a file of the site got lost on the way, the page would stay empty. Reload once by itself; if that does not help, say so.
// "Once" counts for each version of the site (the number behind boot.js?v=), so after the next update there is a new try.
var bootVersion = (/[?&]v=([^&]+)/.exec((document.currentScript || {}).src || '') || [])[1] || '0';
window.addEventListener('load', function () {
  setTimeout(function () {
    var tried = true; // no reload when this browser cannot remember that it has tried
    try {
      if (window.APPOK) { sessionStorage.removeItem('rfl-again'); return; }
      tried = sessionStorage.getItem('rfl-again') === bootVersion; sessionStorage.setItem('rfl-again', bootVersion);
    } catch (e) { if (window.APPOK) return; tried = true; }
    if (!tried) {
      // Right after an update the browser can still hold some old files for up to 10 minutes, and old and new files do
      // not fit together. So get every script fresh from the server first, then reload.
      var again = function () { location.reload(); };
      try {
        var urls = performance.getEntriesByType('resource').map(function (e) { return e.name; })
          .filter(function (u, i, all) { return u.indexOf(location.origin + '/') === 0 && /\.js(\?|$)/.test(u) && all.indexOf(u) === i; });
        setTimeout(again, 8000);
        Promise.all(urls.map(function (u) { return fetch(u, { cache: 'reload' }).catch(function () {}); })).then(again);
      } catch (e) { again(); }
      return;
    }
    var app = document.getElementById('app'), p = document.createElement('p');
    p.textContent = 'The page could not load completely. Check your internet and reload the page. If that does not help, update your browser.';
    app.textContent = ''; app.appendChild(p);
  }, 300);
});
