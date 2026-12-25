// International Market Analytics: all pages of the course. app.js hands every address under #/ima to render().
import { parseAnswer, candidates, rng, newSeed } from '../core.js';
import { KEY, UNITS, ITEMS, PAPER, byId, KIND, makeQ, S, reload, save, holdRun, level, due, daysSince, mark, skip, unitStats, sawStep, pickItems, buildTest, testQ, dropped, sawVersion, freshSeed, newNumbers, again as startedAgain } from './bank.js';
import { load, loaded, hasNumbers, caseLine } from './variations.js';
import FORMULAS from './formulas.js';
import { deepOf, deepText, FROM } from './deep.js';
import { imaWords, wordsHTML } from '../plain.js';
import { leaveSheet, workOf, workKey, keepWork, hasWork, asExercise } from './calcsheet.js';
import { lookup } from './lookup.js';
import { toolOf, toolsHTML, wireTools, howHTML, solution, scriptOf } from './tools.js';
import { checkCalc, hintsFor, fmt, num, minus, partWhy, orderWhy, xlLine, xlList, xlNote } from './kit.js';
import { place } from './cells.js';
import { wireAsk, hasAsk, ASK_LATER, askQuestion, askCard, cellsText } from '../askai.js';

// the course's own stylesheet; wait for it (at most 2 seconds) so that nothing flashes without style
await new Promise((ok) => {
  if (document.getElementById('imaCss')) return ok();
  const l = document.createElement('link'); l.id = 'imaCss'; l.rel = 'stylesheet'; l.href = 'css/ima.css'; l.onload = l.onerror = ok; setTimeout(ok, 2000);
  document.head.appendChild(l);
});

let app, ctx, clock = 0, shown = null; // shown = the test that is on the screen
const $ = (s, el = app) => el.querySelector(s), $$ = (s, el = app) => [...el.querySelectorAll(s)];
const pad = (n) => String(n).padStart(2, '0');
const go = (hash) => { if (location.hash === hash) render(app, hash.replace(/^#\/ima\/?/, '').split('/').filter(Boolean), ctx); else location.hash = hash; };
// ---------- the formulas on the right, as in the other courses. Not in the mock exam: the real test allows no notes. ----------
// The limits stay folded: many questions ask for exactly these numbers.
const limits = (u) => `<details class="mixrecap"><summary>Rules and limits to remember</summary><div class="imatw"><table class="data imat">${u.cards.map((c) => `<tr><td>${c[0]}</td><td>${c[1]}</td></tr>`).join('')}</table></div></details>`;
const formulasOf = (u) => `${FORMULAS[u.n] || '<p class="muted">This unit has no formulas.</p>'}${limits(u)}`;
const fBtn = '<button type="button" class="btn ghost small imafbtn" id="recapBtn" title="Formulas (F)">Formulas</button>';
// u = the unit, or null in a mix: then all units are listed, closed, because finding the right one is part of the task
const fPanel = (u) => `<dialog id="recapDlg" class="drawer" data-u="${u ? u.n : 'mix'}" aria-label="Formulas"><div class="dlghead"><b>${u ? `Unit ${u.n} formulas` : 'Formulas'}</b><button type="button" class="btn small ghost" id="closeDlg">Close</button></div><div class="recapbody">${u ? formulasOf(u)
  : `<p class="muted small">Which unit do you need? Open it here.</p>${UNITS.map((x) => `<details class="mixrecap"><summary>Unit ${x.n}: ${x.title}</summary>${formulasOf(x)}</details>`).join('')}`}</div></dialog>`;
// draws a page with the panel. The next question of a round keeps the panel as it was: open or closed, and at the same place
function withPanel(html, u) {
  const was = document.getElementById('recapDlg'), keep = was && was.dataset.u === String(u ? u.n : 'mix') && { open: was.open, top: was.scrollTop, unfolded: [...was.querySelectorAll('details')].map((d) => d.open) };
  leaveSheet(); app.innerHTML = html + fPanel(u); document.body.classList.remove('drawer-open');
  const dlg = $('#recapDlg'), toggle = ctx.wireFormulas(); ctx.pageKeys.f = toggle;
  if (!keep) { if (!u || FORMULAS[u.n]) ctx.startFormulas(dlg, toggle); return; }
  dlg.classList.add('still'); $$('details', dlg).forEach((d, i) => { d.open = keep.unfolded[i]; });
  ctx.startFormulas(dlg, toggle, keep.open); dlg.scrollTop = keep.top;
}
// the search box or a window (settings, shortcuts, report) is open: the page behind it must not react to keys
const busy = () => !!document.querySelector('dialog[open]:not(.drawer),#palette');
const over = (T) => Date.now() >= T.start + T.min * 60000; // the time of this test is up
// scroll only as far as needed, so that el stands between the top bar and the bottom bar
function reveal(el) {
  if (!el) return;
  if (document.documentElement.classList.contains('workview')) return el.scrollIntoView({ block: 'nearest', behavior: ctx.reduceMotion() ? 'auto' : 'smooth' }); // beside a spreadsheet the question scrolls on its own
  const r = el.getBoundingClientRect(), bar = document.getElementById('fbbar'), top = (document.querySelector('.top')?.offsetHeight || 0) + 12;
  const low = bar && getComputedStyle(bar).position !== 'static' ? innerHeight - bar.offsetHeight : innerHeight, by = r.top < top ? r.top - top : Math.min(r.bottom - low + 14, r.top - top);
  if (r.top < top || by > 0) window.scrollBy({ top: by, behavior: ctx.reduceMotion() ? 'auto' : 'smooth' });
}
// the same test went on in another tab (bank.js has taken it over): draw it again, or this tab would work on an old copy
window.addEventListener('storage', (ev) => {
  if ((ev.key === KEY || ev.key === null) && shown && ctx?.isCurrent() && location.hash === '#/ima/exam/run' && S.exam.cur !== shown) render(app, ['exam', 'run'], ctx);
});
const LV = ['New', 'Tried', 'Practised', 'Mastered'];
// ---------- the question of each type that stood on the screen last, with the answer: { seed, a }. Only in this browser tab. ----------
// Back, the arrow to the question before and a reload show it again as it was, with the reason. A link to practise gives a new one.
const LASTQ = 'rfl-ima-last';
const lastQs = () => { try { const x = JSON.parse(sessionStorage.getItem(LASTQ)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch (_) { return {}; } };
const keepLast = (id, x) => { try { const all = lastQs(); if (x) all[id] = { ...x, at: Date.now() }; else delete all[id]; sessionStorage.setItem(LASTQ, JSON.stringify(all)); } catch (_) { /* then a reload gives a new question, as before */ } };
const lastQ = (id) => { const all = lastQs(), x = Object.hasOwn(all, id) ? all[id] : null; return x && Number.isSafeInteger(x.seed) && x.seed > 0 && Date.now() - x.at < 43200000 ? x : null; }; // after 12 hours it is a new visit
let want = null; // { id, seed }: the link that was clicked asks for exactly this version (a missed question)
document.addEventListener('click', (ev) => {
  const a = ev.target.closest?.('main a[href^="#/ima/q/"]'); if (!a || a.closest('.exbtns') || a.getAttribute('href') === location.hash || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  const id = a.getAttribute('href').slice(8), seed = +a.dataset.seed; keepLast(id, null); want = seed > 0 ? { id, seed } : null;
}, true);
// does this answer belong to this question? (one place in the list, or one for every line)
const fits = (q, a) => { const ok = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  return q.kind === 'mc' ? ok(a, q.o.length) : q.kind === 'read' ? Array.isArray(a) && a.length === q.parts.length && a.every((v, i) => ok(v, q.parts[i].o.length)) : q.kind === 'order' ? Array.isArray(a) && a.length === q.list.length && q.list.every((_, i) => a.includes(i)) : false; };
// answers as a group of radio buttons: one Tab stop, the arrow keys go to the next answer and pick it (as screen readers announce it)
const stops = (bs) => { const on = bs.findIndex((b) => b.getAttribute('aria-checked') === 'true'); bs.forEach((b, i) => { b.tabIndex = i === Math.max(0, on) ? 0 : -1; }); };
function arrows(bs, sideways = true) {
  stops(bs);
  bs.forEach((b, i) => b.addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const d = ev.key === 'ArrowDown' || (sideways && ev.key === 'ArrowRight') ? 1 : ev.key === 'ArrowUp' || (sideways && ev.key === 'ArrowLeft') ? -1 : 0;
    if (!d) return;
    ev.preventDefault(); ev.stopPropagation(); const n = bs[(i + d + bs.length) % bs.length]; n.click(); n.focus();
  }));
}
// a new question on the same page: keyboard and screen reader start at its title, not at the top of the window
const toTitle = () => { const h = $('h1,[aria-level="1"]'); if (h && !app.contains(document.activeElement)) { h.tabIndex = -1; h.focus({ preventScroll: true }); } };
const segs = (lv) => `<div class="segs">${lv.map((v) => `<i class="lv${v}"></i>`).join('')}</div>`;
const crumbs = (...x) => `<nav class="crumbs"><a href="#/ima">Market Analytics</a>${x.map((c) => ` <span>/</span> ${c}`).join('')}</nav>`;
const uLink = (u) => `<a href="#/ima/u/${u.n}">Unit ${u.n}</a>`;
const short = (t) => { const s = plain(t.replace(caseLine, '')); return s.slice(0, 130) + (s.length > 130 ? '…' : ''); };
const plain = (t) => t.replace(/<br>/g, ' ').replace(/<\/?[a-z][^>]*>/gi, '');
// "t-value" and "p < 0.001" stay on one line. Only when a text is drawn: the search and the word help compare the plain text. Not inside a picture or a tag
const nb = (h) => h.split(/(<svg[\s\S]*?<\/svg>)/).map((t, i) => (i % 2 ? t : t.replace(/(^|[^\w-])([tpzfFQ]-(?:values?|tests?)\b|(?:p|t|d|n|β|R²|f²) (?:=|<|>|&lt;|&gt;) [−-]?\d+(?:\.\d+)?%?)(?![^<]*>)/g, '$1<span class="imanb">$2</span>'))).join('');
const stop = (t) => (/[.!?"”’]\s*$/.test(plain(t)) ? t : `${t}.`); // a full stop, when there is none

export const calm = (rest) => ['run', 'q', 'cards', 'oral', 'report'].includes(rest[0]) || (rest[0] === 'u' && !!rest[2]) || (rest[0] === 'exam' && !!rest[1]);
// words that students type, but that do not stand in the title of the step
const WORDS = {
  '1-5': 'latent variable indicator item', '1-6': 'measurement invariance equivalence translation', '2-2': 'random sample probability sampling stratified cluster', '2-3': 'convenience snowball quota', '2-6': 'likert common method bias',
  '3-1': 'nominal ordinal interval ratio likert', '3-2': 'mean median standard deviation', '3-5': 'straight-lining', '3-6': 'skewness kurtosis normal distribution',
  '4-1': 'null hypothesis significance', '4-2': 'significance significant', '4-3': 'standard error', '4-4': 'confidence interval significant', '4-5': 'type 1 type 2 error power', '4-6': 'effect size', '4-7': 't-test anova chi-square Levene',
  '5-1': 'regression coefficient', '5-2': 'residual least squares', '5-3': 'adjusted R²', '5-4': 'beta standardized', '5-5': 'collinearity multicollinearity VIF tolerance', '5-6': 'assumptions heteroscedasticity control variable',
  '6-2': 'Bartlett sampling adequacy', '6-3': 'eigenvalue Kaiser scree plot parallel analysis', '6-4': 'cross-loading communality', '6-5': 'varimax oblimin rotation', '6-6': 'principal component',
  '7-1': 'structural equation model', '7-2': 'exogenous endogenous inner outer model measurement structural', '7-3': 'indicator', '7-4': 'covariance LISREL AMOS', '7-5': 'sample size power inverse square root ten times rule', '7-6': 'algorithm weights',
  '8-1': 'measurement model reflective', '8-2': 'outer loading indicator reliability item', '8-3': 'internal consistency composite reliability Cronbach alpha rho', '8-4': 'Cronbach alpha composite reliability formula calculate', '8-5': 'convergent validity average variance extracted', '8-6': 'discriminant validity HTMT', '8-7': 'discriminant validity',
  '9-1': 'resampling significance', '9-2': 't-value p-value confidence interval', '9-3': 'redundancy analysis', '9-4': 'collinearity VIF', '9-5': 'outer weights significance', '9-6': 'reflective formative',
  '10-1': 'structural model collinearity', '10-2': 'significance beta', '10-3': 'coefficient of determination', '10-4': 'effect size', '10-5': 'Q² Q²predict blindfolding RMSE MAE holdout prediction', '10-6': 'SRMR model fit BIC goodness of fit',
  '11-2': 'indirect effect direct total', '11-3': 'full partial complementary competitive', '11-4': 'parallel serial multiple mediation', '11-5': 'interaction term', '11-6': 'two-stage approach simple slope',
  '12-1': 'importance performance map', '12-2': 'multigroup analysis', '12-3': 'measurement invariance', '12-4': 'higher-order construct', '12-5': 'FIMIX POS unobserved heterogeneity segments',
  '13-1': 'necessary condition analysis NCA', '13-3': 'CE-FDH CR-FDH', '13-4': 'effect size', '14-1': 'part 1 part 2', '14-3': 'checklist reporting',
};
export const search = () => [
  ...UNITS.map((u) => ({ title: `Unit ${u.n}: ${u.title}`, sub: plain(u.blurb), href: `#/ima/u/${u.n}` })),
  { title: 'Numbers by heart', sub: 'cards with all the limits', href: '#/ima/cards' },
  { title: 'Mock exam', sub: 'multiple choice with a clock', href: '#/ima/exam' },
  { title: 'Oral questions', sub: 'train the 10-minute oral', href: '#/ima/oral' },
  { title: 'Worked report', sub: 'a full results part, step by step', href: '#/ima/report/1' },
  { title: 'All limits and words', sub: 'every limit and every word of the course on one page', href: '#/ima/limits' },
  { title: 'My mistakes', sub: 'missed questions and weak units', href: '#/ima/mistakes' },
  ...UNITS.filter((u) => u.n >= FROM).map((u) => ({ title: `Read and learn: ${u.title}`, sub: `the longer explanations of unit ${u.n}`, href: `#/ima/read/${u.n}` })),
  ...UNITS.flatMap((u) => u.lesson.map((l, i) => ({ title: plain(l.t), sub: `lesson · unit ${u.n}, ${u.title}`, href: `#/ima/u/${u.n}/learn/${i + 1}`, words: WORDS[`${u.n}-${i + 1}`] }))),
  ...UNITS.flatMap((u) => u.cards.map((c) => ({ title: plain(c[0]), sub: `card · unit ${u.n} · ${plain(c[1])}`, href: `#/ima/cards/${u.n}` }))),
  ...ITEMS.map((it) => ({ title: plain(it.title), sub: `unit ${it.u} · ${KIND[it.kind]}`, href: `#/ima/q/${it.id}` })),
];

// the units whose questions this page shows: their texts must be there first (variations.js)
const unitsFor = (rest, u) => (u && rest[2] === 'learn' ? [u.n] : rest[0] === 'q' && Object.hasOwn(byId, rest[1] || '') ? [byId[rest[1]].u] : rest[0] === 'run' ? (S.run?.list || []).map((x) => byId[x.id].u) : rest[0] === 'exam' && rest[1] === 'run' ? (S.exam.cur?.list || []).map((x) => byId[x.id].u) : []);
const fetchTexts = (units) => load(units).catch(() => new Promise((ok) => setTimeout(ok, 700)).then(() => load(units)));
let turn = 0;
function waitFor(units, then) {
  if (loaded(units)) return then();
  const me = ++turn, at = location.hash, still = () => me === turn && location.hash === at;
  app.innerHTML = '<p class="muted imawait" role="status">Loading the questions…</p>';
  fetchTexts(units).then(() => { if (still()) then(); }, () => {
    if (!still()) return;
    app.innerHTML = '<section class="panel imaend"><h1>The questions did not load</h1><p class="muted">Check your internet and try again. Your progress is safe.</p><button type="button" class="btn primary" id="retry">Try again</button></section>';
    $('#retry').onclick = () => waitFor(units, then);
  });
}
export function render(el, rest, c) {
  app = el; ctx = c; clearInterval(clock); turn++;
  reload(); // another tab may have saved something
  document.body.classList.remove('hasbar'); document.onkeydown = null; shown = null;
  if (rest[0] !== 'q') want = null;
  const u = rest[0] === 'u' && UNITS.find((x) => String(x.n) === rest[1]);
  const need = unitsFor(rest, u); if (!loaded(need)) return waitFor(need, () => render(el, rest, c));
  if (u && rest[2] === 'learn') return lesson(u, Math.min(u.lesson.length, Math.max(1, Math.trunc(+rest[3]) || 1)) - 1);
  if (u) return unit(u);
  if (rest[0] === 'q' && Object.hasOwn(byId, rest[1] || '')) { const w = want; want = null; return single(byId[rest[1]], w?.id === rest[1] ? w.seed : null, !!w); }
  if (rest[0] === 'run') return S.run ? run() : location.replace('#/ima');
  if (EXTRA[rest[0]]) return extra(rest);
  if (rest[0] === 'read') { const r = UNITS.find((x) => String(x.n) === rest[1]); return r && r.n >= FROM ? extra(rest, r) : location.replace(r ? `#/ima/u/${r.n}` : '#/ima'); }
  if (rest[0] === 'cards') return cards(rest[1]);
  if (rest[0] === 'exam') return rest[1] === 'run' && S.exam.cur ? (S.exam.cur.done ? testResult() : test()) : testStart();
  if (rest.length) return location.replace('#/ima');
  home();
}

// ---------- pages in their own files, loaded only here: limits and words, my mistakes, read and learn, oral questions, the worked report ----------
const EXTRA = Object.assign(Object.create(null), {
  limits: () => import('./pages.js').then((P) => P.limitsPage), mistakes: () => import('./pages.js').then((P) => P.mistakesPage),
  oral: () => import('./oral.js').then((P) => P.oralPage), report: () => import('./report.js').then((P) => P.reportPage),
});
function extra(rest, u) {
  const me = ++turn, at = location.hash, still = () => me === turn && location.hash === at;
  leaveSheet(); document.body.classList.remove('drawer-open');
  app.innerHTML = '<p class="muted imawait" role="status">Loading…</p>';
  (u ? import('./pages.js').then((P) => (api) => P.readPage(u, api)) : EXTRA[rest[0]]()).then((draw) => {
    if (!still()) return;
    const api = { app, ctx, rest, deepOf, deepText, crumbs, uLink, UNITS, ITEMS, byId, KIND, get S() { return S; }, save, ORAL: UNITS[13].oral, level, due, unitStats, LV, plain, startRun, busy }; // S: always the newest, another tab may have saved something
    draw(api);
    toTitle();
  }).catch((e) => {
    console.error(e); if (!still()) return;
    app.innerHTML = '<section class="panel imaend"><h1>This page did not load</h1><p class="muted">Check your internet and try again. Your progress is safe.</p><button type="button" class="btn primary" id="retry">Try again</button></section>';
    $('#retry').onclick = () => extra(rest, u);
  });
}

// ---------- course home ----------
// this course's own slides in "What you get" (the drawings use the same classes as GALLERY in app.js)
const SLIDES = [
  { k: 'Lessons', t: 'One small step at a time.', p: 'Every lesson is a few short pages in easy words. After each page, one quick question shows if it is clear.',
    v: '<div class="vhints"><span>✓ · What is a construct?</span><span>2 · What is a loading?</span><span class="dim">3 · When is it high enough?</span></div>' },
  { k: 'Read the output', t: 'Judge tables like in SmartPLS.', p: 'You get a table with new numbers and say what is fine and what is not, as in the test and in your report.',
    v: '<div class="vsheet"><span></span><span>Construct</span><span>AVE</span><span>1</span><span>Trust</span><span>0.68</span><span>2</span><span>Quality</span><span>0.57</span><span>3</span><span>Price</span><span class="vsel">0.43 too low</span></div>' },
  { k: 'Four programs', t: 'Calculate in Excel, SPSS, SmartPLS or R.', p: 'Every calculation has the four programs next to it. You choose one, and the hints and the solution use its language.',
    v: '<div class="vsheet"><span></span><span>A</span><span>B</span><span>1</span><span>Effect</span><span>0.24</span><span>2</span><span>Standard error</span><span>0.08</span><span>3</span><span>t-value</span><span class="vsel">=B1/B2</span></div>' },
  { k: 'Explained answers', t: 'See why it was wrong.', p: 'After every answer you read the reason in simple words. From unit 4 on, a longer text explains the idea behind it.',
    v: '<div class="vfb"><span class="vbad">✕ The AVE of 0.43 is fine</span><span class="vtip">The AVE should be at least 0.50. Then the construct explains half or more of its questions.</span><span class="vok">✓ The AVE of 0.43 is too low</span></div>' },
  { k: 'Mock exam', t: 'A new test every time.', p: 'Multiple choice with a clock and no help, a score in % and all the answers explained at the end.',
    v: '<div class="vring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100"/></svg><b>78<small>%</small></b></div>' },
];
function home() {
  ctx.setTitle('International Market Analytics');
  const st = UNITS.map(unitStats), done = st.reduce((a, s) => a + s.done, 0), total = ITEMS.length;
  const share = (u) => st[u.n - 1].done / st[u.n - 1].total, open = UNITS.find((u, i) => st[i].seen < st[i].lessons || share(u) < 0.6), next = open || UNITS.reduce((a, u) => (share(u) < share(a) ? u : a)), ns = st[next.n - 1];
  const again = ITEMS.filter((it) => due(it.id)).length, best = Math.max(0, ...S.exam.hist.map((x) => x.pct));
  const fresh = !done && !Object.values(S.seen).some((x) => x.length);
  const round = S.run && !S.run.over, known = ALL.filter(cardDue).length, wrong = ITEMS.filter((it) => S.items[it.id]?.miss).length;
  // when many questions wait, they come before the next lesson, once a day
  const first = !round && again >= 10 && (!S.rep || daysSince(S.rep) > 0);
  const cont = round ? { href: '#/ima/run', title: S.run.title, sub: roundLine(S.run) }
    : first ? { href: '#/ima', title: 'Repeat 10 questions', sub: `You got them wrong or may have forgotten them.${open ? ` Then go on with unit ${next.n}.` : ''}` }
    : ns.seen < ns.lessons ? { href: `#/ima/u/${next.n}/learn/${firstUnseen(next)}`, title: next.title, sub: `Lesson · unit ${next.n}, about ${ns.lessons - ns.seen} short steps left` }
      : !open ? { href: '#/ima/exam', title: 'Mock exam', sub: 'You have done all lessons and most questions' }
      : { href: `#/ima/u/${next.n}`, title: `Practise: ${next.title}`, sub: `Unit ${next.n} · ${ns.done} of ${ns.total} right so far` };
  const H = ctx.home, cur = S.exam.cur && !S.exam.cur.done, late = cur && over(S.exam.cur);
  const slide = (k) => H.GALLERY.find((g) => g.k === k);
  // the same blocks in the same order as the other courses (renderHome in app.js)
  app.innerHTML = `
    <section class="homehero">
      <div class="hero">
        <nav class="crumbs"><a href="#/">All courses</a> <span>/</span> Market Analytics</nav>
        <p class="eyebrow">Study Greenhouse · SDU · 10 ECTS</p>
        <h1>Market Analytics</h1>
        <p class="lead">From zero to PLS-SEM: short lessons in easy words, with a question after every step. You need no maths or statistics before you start. Then train for the multiple-choice test until the rules sit.</p>
        <div class="herobtns">
          <a class="btn primary big" href="${cont.href}">${fresh ? 'Start practising' : 'Continue'} →</a>
          <a class="btn mockbtn big" href="#/ima/exam">${H.EXAMICON}Try a mock exam</a>
        </div>
        <p class="muted small">Progress is saved in this browser only. No account needed.</p>
      </div>
      ${H.todayPanel({ done, total, mastered: st.reduce((a, s) => a + s.lv.filter((v) => v === 3).length, 0), cont, contName: fresh || first ? 'Up next' : 'Pick up where you left off', note: `5 right quiz answers = 1 exercise.${S.credit ? ` You have ${S.credit} of 5.` : ''}` })}
    </section>

    ${fresh ? '' : `<section class="review">
      <div class="sechead"><h2>Review</h2></div>
      <div class="panel mixcard"><div><h3>${again ? `${again} to repeat` : 'Nothing to repeat'}</h3><p class="muted small">${again ? 'Questions you got wrong or may have forgotten.' : 'Questions you get wrong come back here.'}${wrong ? ` <a href="#/ima/mistakes">See my mistakes</a>` : ''}</p></div>
        <button type="button" class="btn primary" id="again" ${again ? '' : 'disabled'}>Repeat them →</button></div>
      <div class="panel mixcard"><div><h3>Mix of 10</h3><p class="muted small">Ten questions from different units, so you practise finding the right rule.</p></div>
        <button type="button" class="btn primary" id="mix">Start a mix →</button></div>
      ${known ? `<div class="panel mixcard"><div><h3>${known} card${known > 1 ? 's' : ''} to repeat</h3><p class="muted small">The rules and limits you must know by heart.</p></div>
        <a class="btn primary" href="#/ima/cards/due">Repeat the cards →</a></div>` : ''}
    </section>`}
    <div class="sechead reveal"><h2>Your path</h2><span class="legend">${[['lv1', 'Tried'], ['lv2', 'Practised'], ['lv3', 'Mastered (right 3× in a row)']].map(([c, w]) => `<span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap"><i class="${c}"></i>${w}</span>`).join(' ')}</span></div>
    ${H.examCard({ href: '#/ima/exam', eye: 'Ready to test yourself?', t: 'Mock exam', btn: late ? 'See your result' : cur ? 'Continue your exam' : 'Start a mock exam',
      p: dropped ? 'The questions were updated while your test was open, so that test cannot go on. Please start a new one. Sorry!' : 'Multiple choice with a clock and no help, like the real test. New questions every time, and all the answers explained at the end.',
      facts: ['30 questions', '60 minutes', 'No notes, no calculator', ...(best ? [`Best so far: <b>${best}%</b>`] : [])] })}
    <section class="cards lecgrid">
      ${UNITS.map((u, i) => { const s = st[i], full = s.done === s.total;
        return `<a class="card ${u === open && !full ? 'next' : ''} ${full ? 'complete' : ''}" href="#/ima/u/${u.n}">
        <div class="cardtop"><span class="cardnum">${pad(u.n)}</span>${full ? '<span class="pill okpill">✓ Complete</span>' : u === open ? '<span class="pill">Up next</span>' : ''}${ctx.ring(s.done / s.total, { size: 40, w: 4 })}</div>
        <div class="cardtitle">${u.title}</div><div class="cardmeta">${u.blurb}</div>${segs(s.lv)}
        <div class="cardmeta">Lesson ${s.seen} / ${s.lessons} · ${s.done} / ${s.total} questions</div></a>`; }).join('')}
    </section>

    <section class="reveal" aria-label="More ways to train">
      <div class="sechead"><h2>More ways to train</h2></div>
      <div class="imatools">
        <button type="button" class="panel imatool" id="tables"><b>Read the output</b><span>Tables like in SmartPLS. You judge them.</span></button>
        <button type="button" class="panel imatool" id="calcs"><b>Small calculations</b><span>AVE, f², VIF, t-value and more, with new numbers.</span></button>
        <button type="button" class="panel imatool" id="paper"><b>Pen and paper</b><span>Calculate like in the test: no program, answers to pick from.</span></button>
        <a class="panel imatool" href="#/ima/cards"><b>Numbers by heart</b><span>All the limits on cards. The test allows no notes.</span></a>
        <a class="panel imatool" href="#/ima/limits"><b>All limits and words</b><span>One page to look things up, by topic.</span></a>
        <a class="panel imatool" href="#/ima/oral"><b>Oral questions</b><span>Train the 10 minutes alone with the examiner.</span></a>
        <a class="panel imatool" style="grid-column: 1 / -1" href="#/ima/report/1"><b>Worked report</b><span>A full results part, step by step.</span></a>
      </div>
      <p class="muted small imanote">For your daily goal, 5 right quiz answers count as one exercise. A calculation, a table or an ordering task counts as one. The course is made from the public SDU course page and the course books, in our own words. The real lecture plan comes in February 2027, so the order may change. The course book is the 3rd edition of the PLS-SEM primer: where the older edition gives another number, the lesson says so. Always trust your lecturer first.</p>
    </section>

    ${H.galleryHTML([...SLIDES, slide('Streak'), slide('Leaderboard')])}

    ${H.boardHTML}`;
  const start = (title, pool, n = 10, more) => startRun(title, pool, n, '#/ima', more), repeat = () => start(REPEAT, ITEMS.filter((it) => due(it.id)));
  if (!fresh) {
    $('#mix').onclick = () => start(MIX, mixPool());
    $('#again').onclick = repeat;
  }
  if (first) $$('.contcard, .herobtns a.primary').forEach((a) => a.addEventListener('click', (ev) => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); repeat(); })); // a round has no address before it starts
  // tables and calculations: from the units the student has started; a beginner gets all of them, with a warning
  const some = (title, pool, n, more) => { const own = pool.filter((it) => st[it.u - 1].seen || st[it.u - 1].done); if (own.length < 4) ctx.toast('Some of these come from units you have not read yet.', 5000); start(title, own.length < 4 ? pool : own, n, more); };
  $('#tables').onclick = () => some('Read the output', ITEMS.filter((it) => it.kind === 'read' && it.u >= 3 && it.u <= 13), 6);
  $('#calcs').onclick = () => some('Small calculations', ITEMS.filter((it) => it.kind === 'calc'), 8);
  $('#paper').onclick = () => some(ON_PAPER, PAPER, 10, { paper: 1 });
  H.wire();
}
const firstUnseen = (u) => { for (let i = 0; i < u.lesson.length; i++) if (!sawStep(u, i)) return i + 1; return 1; };

// ---------- one unit ----------
function unit(u) {
  const s = unitStats(u), left = s.lessons - s.seen, nextU = UNITS[u.n];
  load([u.n]).catch(() => {}); // the student probably goes to a question next
  ctx.setTitle(u.title);
  app.innerHTML = `${crumbs(`Unit ${u.n}`)}
    <section class="lechead"><div><p class="eyebrow">Unit ${pad(u.n)}</p><h1>${u.title}</h1><p class="lead">${u.blurb}</p>${segs(s.lv)}</div>${ctx.ring(s.done / s.total, { size: 104, w: 9, label: `${Math.round((100 * s.done) / s.total)}%`, cls: 'bigring' })}</section>
    <section class="imasteps">
      <a class="panel imastep ${left ? 'now' : ''}" href="#/ima/u/${u.n}/learn/${firstUnseen(u)}"><span class="exnum">${left ? 1 : '✓'}</span><div><b>${s.seen ? (left ? 'Go on with the lesson' : 'Read the lesson again') : 'Take the lesson'}</b><span>${u.lesson.length} short steps, each with one question</span></div></a>
      <button type="button" class="panel imastep ${left ? '' : 'now'}" id="prac"><span class="exnum">2</span><div><b>Practise 10 questions</b><span>First the ones you got wrong, then new ones</span></div></button>
      <a class="panel imastep" href="#/ima/cards/${u.n}"><span class="exnum">3</span><div><b>Learn the cards</b><span>${u.cards.length} cards with the most important rules</span></div></a>
      ${u.oral ? '<a class="panel imastep" href="#/ima/oral"><span class="exnum">4</span><div><b>Oral questions</b><span>Say your answer out loud, then compare</span></div></a>' : ''}
    </section>
    <h2>The lesson</h2>
    <div class="exlist">${u.lesson.map((l, i) => `<a class="exrow" href="#/ima/u/${u.n}/learn/${i + 1}"><span class="exnum">${sawStep(u, i) ? '✓' : i + 1}</span><span class="extitle">${l.t}</span></a>`).join('')}${u.n >= FROM ? `<a class="exrow" href="#/ima/read/${u.n}"><span class="exnum">+</span><span class="extitle">Read and learn<span class="exch">All longer explanations of this unit</span></span></a>` : ''}${u.n === 14 ? '<a class="exrow" href="#/ima/report/1"><span class="exnum">+</span><span class="extitle">A full results part, step by step<span class="exch">Worked report with invented data</span></span></a>' : ''}</div>
    <h2>All question types</h2>
    <p class="muted small">Every question has at least 10 other versions. Open one and press <b>New question</b> as often as you like.${u.items.some((it) => it.extra) ? ' <b>Extra</b> means: from the course book. We do not know yet if the test asks it, so the mock exam leaves it out.' : ''}</p>
    <div class="exlist">${u.items.map((it) => { const lv = level(it.id); return `<a class="exrow lvrow${lv}" href="#/ima/q/${it.id}"><span class="extitle">${plain(it.title)}<span class="exch">${KIND[it.kind]}${it.extra ? ' · Extra' : ''}</span></span><span class="lvchip lv${lv}">${LV[lv]}</span></a>`; }).join('')}</div>
    ${nextU ? `<p class="imanext"><a class="btn ghost" href="#/ima/u/${nextU.n}">Next unit: ${nextU.title} →</a></p>` : ''}`;
  $('#prac').onclick = () => startRun(`Unit ${u.n}: ${u.title}`, u.items, 10, `#/ima/u/${u.n}`);
}

// ---------- a lesson: one step per page, with a quick question ----------
// x = the question under the text, a = its answer (after Undo). Without it: one that the student has not seen
function lesson(u, i, x = null) {
  const l = u.lesson[i], last = i + 1 === u.lesson.length;
  ctx.setTitle(`${l.t} · ${u.title}`); ctx.setLast(u.title, `Market Analytics · unit ${u.n}, step ${i + 1} of ${u.lesson.length}`);
  withPanel(`${crumbs(uLink(u), 'Lesson')}
    <div class="imalesson"><div class="imatop"><p class="eyebrow">Unit ${u.n} · step ${i + 1} of ${u.lesson.length}</p>${fBtn}</div>
    <div class="imadots" role="navigation" aria-label="Steps">${u.lesson.map((x, k) => `<a href="#/ima/u/${u.n}/learn/${k + 1}" class="${k === i ? 'cur' : sawStep(u, k) ? 'on' : ''}" aria-label="Step ${k + 1}: ${x.t}${sawStep(u, k) ? ', done' : ''}" ${k === i ? 'aria-current="step"' : ''}></a>`).join('')}</div>
    <h1>${l.t}</h1><div class="panel imatext prose">${nb(l.h)}${wordsHTML(imaWords(l.h, { before: u.n }))}</div>
    <h2 class="imaq">Quick question</h2><div id="q"></div>${last && u.n >= FROM ? `<p class="muted small">Do you want to know more? <a href="#/ima/read/${u.n}">Read the longer explanations of unit ${u.n}</a></p>` : ''}</div>
    ${ctx.feedbackBar(`${i ? `<a class="btn ghost big" href="#/ima/u/${u.n}/learn/${i}">← Back</a>` : ''}<button type="button" class="btn ghost big hidden" id="newBtn" title="Another question on this step (N)">↻ New question</button><button class="btn primary big" id="check">Check</button><a class="btn primary big hidden" id="next" href="${last ? `#/ima/u/${u.n}` : `#/ima/u/${u.n}/learn/${i + 2}`}">${last ? 'Finish the lesson' : 'Next step'} →</a>`)}`, u);
  const seen = () => { if (!sawStep(u, i)) { S.seen[u.n].push(l.k); save(); } };
  const now = x || { id: l.c, seed: freshSeed(l.c) };
  let gave = now.a ?? null;
  const again = () => { const h = $('.imaq'); h.tabIndex = -1; h.focus({ preventScroll: true }); h.scrollIntoView({ block: 'start', behavior: ctx.reduceMotion() ? 'auto' : 'smooth' }); };
  $('#newBtn').onclick = () => {
    const was = workOf('_lesson', now.seed), here = location.hash;
    const seed = freshSeed(l.c, now), note = startedAgain ? ` ${ALL_SEEN}` : '';
    lesson(u, i, { id: l.c, seed }); again();
    ctx.toastUndo(`New question.${note}`, () => { if (location.hash !== here) return; if (was) keepWork('_lesson', was); lesson(u, i, { ...now, a: gave }); again(); });
  };
  ask(now, { focus: false, lesson: true, given: gave, onDone: (ok, a) => {
    gave = a; seen(); $('#newBtn').classList.remove('hidden'); if (last && S.seen[u.n].length === u.lesson.length) ctx.toast('Lesson done. Now practise 10 questions.');
    if (last) ctx.setLast(u.title, `Market Analytics · unit ${u.n}`, `#/ima/u/${u.n}`); else ctx.setLast(u.lesson[i + 1].t, `Market Analytics · unit ${u.n}, step ${i + 2} of ${u.lesson.length}`, `#/ima/u/${u.n}/learn/${i + 2}`); // the start page goes on with the next step
  } });
  if (gave !== null || (x && workOf('_lesson', now.seed)?.tried)) $('#newBtn').classList.remove('hidden');
}

// ---------- the question on screen. Works for all four kinds. ----------
// the longer explanation of the idea (deep.js): the main one is open, close ideas are folded
// wide: a button that opens it in a window, because beside a spreadsheet the column is narrow
const deepHTML = (l, wide) => (l.length ? `<section class="panel imadeep prose" aria-label="Longer explanation"><p class="eyebrow">Read and learn</p>${wide ? '<button type="button" class="btn small ghost imawideb">Read it in a wide window</button>' : ''}<h2>${l[0].title}</h2>${l[0].html}${l.slice(1).map((d) => `<details><summary>Also read: ${d.title}</summary>${d.html}</details>`).join('')}</section>` : '');
// needs #q, #check and #next on the page. onDone(ok) is called once, after the first check.
// slot: where the work on a calculation is kept (see calcsheet.js)
// given = the answer from before: the question is drawn as it was after it, and counts no second time. tried: the same for a calculation
// paper: as in the mock exam, a calculation with answers to pick. round: a wrong one comes back in this round
function ask(x, { onDone = () => {}, focus = true, lesson = false, slot = '_lesson', given = null, tried = false, paper = false, round = false } = {}) {
  sawVersion(x);
  const it = byId[x.id], q = paper ? testQ(x) : makeQ(x.id, x.seed), box = $('#q'), btn = $('#check'), next = $('#next');
  document.body.classList.add('hasbar');
  let hints = hintsFor(q), locked = false; const old = fits(q, given);
  const calc = q.kind === 'calc', st = (calc && workOf(slot, x.seed, q)) || { seed: x.seed, raw: {} }, keep = () => { if (calc) keepWork(slot, st); };
  if (calc) { st.q = q.q; st.k = workKey(q); }
  let first = !old && !tried && !st.tried; // only the first try counts, also after a reload or Undo
  const later = round ? 'You get it once more at the end of this round.' : 'This question comes back later.';
  let open = Math.min(hints.length, Math.max(0, Math.trunc(+st.open) || 0)); const shut = new Set(Array.isArray(st.shut) ? st.shut : []); // hints: how many are open, and which of them are folded again
  const say = { mc: 'Pick one answer', calc: 'Work it out and type the number', read: 'Pick one answer in every line', order: 'Tap the steps in the right order' }[q.kind];
  ctx.setFeedback('', lesson ? 'First read, then answer' : say, q.kind === 'mc' ? '<span class="kbd">1</span>–<span class="kbd">' + q.o.length + '</span> picks, <span class="kbd">Enter ↵</span> checks' : '<span class="kbd">Enter ↵</span> checks');
  const body = { mc: mcHTML, calc: calcHTML, read: readHTML, order: orderHTML }[q.kind](q);
  const seen = [q.q, q.label, q.table, ...(q.o || []).map((o) => o.t), ...(q.parts || []).flatMap((p) => [p.label, ...p.o]), ...(q.list || [])].join(' ; '); // what stands on the page before the answer
  const card = `<div class="panel imaq1 prose"><p class="imaqt" id="qt">${nb(q.q)}</p>${q.fig || ''}${q.table || ''}${lookup(x.id)}${body}${wordsHTML(imaWords(seen, { before: it.u }))}<div class="imafb" id="fb" role="status"></div></div>`, notes = lesson ? '' : ctx.notesHTML(`ima/${x.id}`);
  const below = `<div id="askai">${ASK_LATER}</div><div id="hints"></div>${calc ? `<div class="panel solution imasol hidden" id="solution"></div>` : ''}<div id="deep"></div>${calc ? '' : notes}`, report = `<p class="reportrow">${ctx.reportButton()}</p>`;
  // a calculation has a spreadsheet: beside the question as in the other courses, in a lesson under it
  box.innerHTML = !calc ? card + below + report : lesson ? `${card}${toolsHTML(toolOf(st))}${below}${report}` : `<div class="exgrid"><div class="left">${card}${below}</div><div class="rightcol">${toolsHTML(toolOf(st))}${notes}</div></div>`;
  if (calc && !lesson) $('#fbbar').insertAdjacentHTML('beforebegin', report); // at the top right, as in the other courses
  if (!lesson) ctx.wireNotes(`ima/${x.id}`);
  const rep = document.getElementById('reportBtn'); if (rep) rep.onclick = () => ctx.openReport(`Market Analytics unit ${it.u} · ${plain(it.title).slice(0, 80)} (${x.id})`, x.seed);
  // hint 3 and the solution name the cells where the student has the numbers, also when they were not pasted
  let sheet = null;
  const cellNames = () => {
    if (!calc) return; const p = place(q, st.raw, sheet?.Model()), filled = Object.keys(st.raw || {}).length > 0;
    $$('[data-xl]', box).forEach((el) => { const k = el.dataset.xl, h = k === 'list' ? xlList(p, filled) : k === 'note' ? xlNote(p, filled) : xlLine(p.steps[+k]); if (el.innerHTML !== h) el.innerHTML = h; });
  };
  const drawHints = () => {
    const el = $('#hints'); if (!hints.length || locked) { el.innerHTML = ''; return; }
    const name = hints.length === 3 ? ['Where to start', 'What is what', 'The steps'] : ['A small push'];
    el.innerHTML = `<div class="panel hints"><h3 role="heading" aria-level="2">Hints</h3><p class="muted small">Open a hint only when you are stuck.</p>${hints.map((t, i) => (i >= open ? `<button type="button" class="hint closed" ${i === open ? '' : 'disabled'}><span class="hn">${i + 1}</span><span>${i === open ? 'Show hint' : 'Hint'}${hints.length > 1 ? ` ${i + 1}` : ''}</span><span class="hk">${name[i]}</span></button>`
      : shut.has(i) ? `<button type="button" class="hint reopen" data-i="${i}"><span class="hn">${i + 1}</span><span>Hint ${i + 1} is closed</span><span class="hk">Show it again</span></button>`
      : `<div class="hint open"><span class="hn">${i + 1}</span><div>${t}${wordsHTML(imaWords(t, { before: it.u, skip: seen }))}</div><button type="button" class="hintx" data-i="${i}" aria-label="Close hint ${i + 1}" title="Close this hint">×</button></div>`)).join('')}</div>`;
    const at = (i) => { const h = $$('.hint', el)[i]; if (h.tagName !== 'BUTTON') h.tabIndex = -1; h.focus({ preventScroll: true }); }; // the new hint is read out; Tab goes to the next one
    const saved = () => { st.open = open; st.shut = [...shut]; keep(); };
    const b = $('.hint.closed:not([disabled])', el); if (b) b.onclick = () => { open++; saved(); drawHints(); at(open - 1); };
    cellNames();
    $$('.hintx, .hint.reopen', el).forEach((h) => { h.onclick = () => { const i = +h.dataset.i; if (h.classList.contains('hintx')) shut.add(i); else shut.delete(i); saved(); drawHints(); at(i); }; });
  };
  drawHints();
  const fb = $('#fb'), told = imaWords(seen, { before: it.u });
  const long = it.u >= FROM; let deep = deepOf(x.id, it.u), told2 = false; deep.catch(() => {}); // asked for now, so that it is there at once after the answer
  const learn = () => {
    const el = $('#deep', box); if (told2 || !long) return; told2 = true;
    el.innerHTML = '<p class="muted" role="status">Loading the explanation…</p>';
    deep.then((l) => {
      el.innerHTML = deepHTML(l, calc && !lesson); const b = $('.imawideb', el); if (!b) return;
      b.onclick = () => { const d = document.createElement('dialog'); d.className = 'imawide'; d.setAttribute('aria-label', 'Read and learn'); d.innerHTML = `<div class="dlghead"><b>Read and learn</b><button type="button" class="btn small ghost">Close</button></div><div class="prose">${deepHTML(l).replace(/<p class="eyebrow">.*?<\/p>/, '')}</div>`; app.appendChild(d); $('button', d).onclick = () => d.close(); d.onclose = () => { d.remove(); b.focus({ preventScroll: true }); }; d.showModal(); };
    }, () => {
      el.innerHTML = '<div class="panel"><p role="status">The longer explanation did not load. Your answer is saved.</p><button type="button" class="btn small ghost">Try again</button></div>';
      $('button', el).onclick = () => { deep = deepOf(x.id, it.u); told2 = false; learn(); };
    });
  };
  let ans = null; // what the student picked: onDone gets it, so that the page can show it again later
  // "Ask AI": from the first answer on, also when the page comes back with an old answer
  const showAsk = () => { const el = $('#askai', box); if (!el || hasAsk(el)) return;
    wireAsk(el, () => {
      const about = { ans, title: named(it) ? it.title : '' }; if (!calc) return askQuestion(q, about);
      const t = toolOf(st), p = sheet.read((v) => parseAnswer(v.replace('−', '-'))), c = !p || p.error ? null : q.pct ? [p.v, ...(p.alt !== undefined ? [p.alt] : []), ...(!p.pct && Math.abs(p.v) < 1 ? [p.v * 100] : [])] : candidates(p, 'num');
      return askQuestion(q, { ...about, num: $('#num', box).value, ok: !!c && checkCalc(q, c).ok, shown: fmt(q), steps: q.steps.map((s) => `${s.t} ${s.shown} = ${minus(num(s.v))}`), work: t === 'xl' ? cellsText(st.raw) : scriptOf(q, st)?.text || '' });
    }, ctx.toast); };
  // read = false: the longer text would give the method away, or push the spreadsheet down, while the student still tries
  const finish = (ok, title, text, read = true) => {
    if (first) { first = false; if (calc) { st.tried = 1; keep(); } const give = mark(x.id, ok); onDone(ok, ans); if (give && ctx.recordSolve(give)) ctx.celebrate(); }
    if (read) learn();
    showAsk();
    ctx.setFeedback(ok ? 'ok' : 'bad', title, text);
    next.classList.remove('hidden');
  };
  const lock = () => { locked = true; btn.classList.add('hidden'); next.classList.replace('ghost', 'primary'); drawHints(); if (old) return; next.focus({ preventScroll: true }); reveal($('#fb:not(:empty)') || $('.imarow.bad') || $('.imarow')); };
  // beside a spreadsheet the question scrolls on its own
  const pane = () => (document.documentElement.classList.contains('workview') ? $('.exgrid > .left', box) : null);
  let held = false; // Space scrolls while there is more to read, also when Next is a button (a round)
  next.addEventListener('keydown', (ev) => {
    if (ev.repeat && ev.key !== ' ') ev.preventDefault(); // Enter held a little too long must not jump over the reason
    const el = pane() || document.scrollingElement;
    if (ev.key !== ' ' || (!(held && ev.repeat) && el.scrollTop + el.clientHeight >= el.scrollHeight - 8)) return;
    ev.preventDefault(); held = true; el.scrollBy({ top: el.clientHeight * 0.75, behavior: ctx.reduceMotion() ? 'auto' : 'smooth' });
  });
  next.addEventListener('keyup', (ev) => { if (ev.key === ' ' && held) ev.preventDefault(); held = false; });
  const missing = (el, title, text) => { reveal(el); ctx.setFeedback('', title, text); };
  const show = (html, cls) => { fb.className = 'imafb ' + cls; fb.innerHTML = nb(html) + wordsHTML(imaWords(html).filter((w) => !told.includes(w))); };

  let check;
  if (q.kind === 'mc') {
    const ops = $$('.imao', box); let sel = -1;
    const pick = (i) => { if (locked) return; sel = i; ops.forEach((o, k) => { o.classList.toggle('sel', k === i); o.setAttribute('aria-checked', k === i); }); stops(ops); };
    ops.forEach((o, i) => { o.onclick = () => pick(i); }); arrows(ops); if (old) pick(given);
    document.onkeydown = keys((k) => { if (+k >= 1 && +k <= ops.length) pick(+k - 1); });
    check = () => {
      if (sel < 0) return missing($('.imaos'), 'Pick one answer first', 'Not sure? Open the hint, or take your best guess. A wrong guess also teaches you something.');
      const ok = q.o[sel].ok, right = q.o.findIndex((o) => o.ok), work = q.steps ? stepsList(q) : ''; ans = sel;
      ops.forEach((o, i) => { o.disabled = true; if (i === right) o.classList.add('right'); else if (i === sel) o.classList.add('wrong'); });
      show((ok ? `<p><b>Why:</b> ${q.why}</p>` : `<p><b>Your answer:</b> ${q.o[sel].why}</p><p><b>The right one:</b> ${q.steps ? '' : `<b>${stop(q.o[right].t)}</b> `}${q.why}</p>`) + work, ok ? 'ok' : 'bad');
      finish(ok, ok ? 'Right!' : 'Not this one', ok ? (long ? 'Read the explanation below, then go on.' : 'Read the short reason, then go on.') : `${long ? 'Read why, and the explanation below.' : 'Read why.'} ${later}`); lock();
    };
  }
  if (q.kind === 'calc') {
    const inp = $('#num', box); if (focus && !st.done && matchMedia('(hover: hover)').matches) inp.focus({ preventScroll: true }); // not on phones: the keyboard would cover the question
    if (typeof st.num === 'string') inp.value = st.done && st.good ? st.good : st.num;
    inp.addEventListener('input', () => { st.num = inp.value; keep(); });
    // the hints and the solution speak the language of the program that is open: Excel, SPSS, SmartPLS or R
    const onTool = (t) => {
      const base = hintsFor(q); hints = t === 'xl' ? base : [...base.slice(0, -1), `${base[base.length - 1].replace(/<div data-xl="list">[\s\S]*$/, '')}${howHTML(q, x.id, t)}`];
      $('#solution', box).innerHTML = stepsHTML(q, solution(q, x.id, t)); drawHints(); cellNames();
    };
    sheet = wireTools({ q, id: x.id, inp, cellBtn: $('#cell', box), grid: $('.exgrid', box), st, keep, changed: cellNames, onTool, undo: ctx.toastUndo }); cellNames();
    const sol = $('#solution', box), solBtn = document.createElement('button');
    solBtn.type = 'button'; solBtn.id = 'solBtn'; solBtn.className = 'btn ghost big'; solBtn.textContent = 'Show solution'; solBtn.title = 'Show solution (S)'; btn.before(solBtn);
    const mine = () => { inp.classList.remove('okin', 'badin'); inp.removeAttribute('aria-invalid'); };
    // changed after it was right: it can be checked again, as in the other courses
    inp.addEventListener('input', () => { mine(); if (!btn.classList.contains('hidden')) return; btn.classList.remove('hidden'); next.classList.replace('primary', 'ghost'); });
    sol.tabIndex = 0; sol.setAttribute('role', 'region'); sol.setAttribute('aria-label', 'Step-by-step solution');
    solBtn.onclick = () => {
      sol.classList.remove('hidden'); sol.scrollIntoView({ block: 'start', behavior: ctx.reduceMotion() ? 'auto' : 'smooth' }); sol.focus({ preventScroll: true });
      if (first) { finish(false, 'Here are the steps', `Compare them with yours. ${later}`); next.classList.replace('primary', 'ghost'); } // seen before the first try: not solved
      else learn();
    };
    const solved = (msg) => {
      inp.classList.add('okin'); inp.classList.remove('badin'); inp.setAttribute('aria-invalid', 'false');
      show(`<p><b>${msg}</b>${q.verdict ? `<br>${q.verdict}` : ''}</p>`, 'ok'); sol.classList.remove('hidden');
      const once = first; finish(true, 'Right!', once || level(x.id) !== 1 ? (long ? 'Compare your steps with the solution. The explanation is under it.' : 'Compare your steps with the solution.') : $('#numBtn') ? 'The first try counts. To get “Practised”, press New numbers and solve it at once.' : 'You found the right way. Well done.');
      btn.classList.add('hidden'); next.classList.replace('ghost', 'primary');
    };
    document.onkeydown = keys(() => {});
    check = () => {
      const unread = (html) => { show(`<p>${html}</p>`, 'near'); ctx.setFeedback('', 'Type a number', 'Then press Check.'); reveal($('.imanum')); };
      const p = sheet.read((t) => parseAnswer((q.up ? t.replace(/(\d)\s+[a-z]+\.?$/i, '$1') : t).replace('−', '-'))); let c = null; // "511 people" is a number too
      if (p?.error) return unread(p.error);
      if (p) { c = q.pct ? (p.alt !== undefined ? [p.v, p.alt] : [p.v]) : candidates(p, 'num'); if (q.pct && !p.pct && Math.abs(p.v) < 1) c.push(p.v * 100); }
      let r = checkCalc(q, c);
      if (!r.ok && !r.empty) { const other = sheet.misread(); if (other) r = { ok: false, msg: other }; } // in SmartPLS: another cell of the report was clicked
      if (r.empty) return unread(inp.value.trim() ? 'I cannot read this as a number. Type a number, for example 0.512, or a cell of the spreadsheet, for example B4.'.replace(/, or a cell.*/, (t) => (toolOf(st) === 'xl' ? t : '.')) : r.msg);
      if (r.ok) { st.done = 1; st.good = inp.value; keep(); solved(r.msg); next.focus({ preventScroll: true }); return reveal(fb); }
      inp.classList.remove('okin'); inp.classList.add('badin'); inp.setAttribute('aria-invalid', 'true');
      show(`<p><b>How to fix it:</b> ${r.msg}</p><button type="button" class="btn small ghost xpbtn" id="xp">Explain my mistake</button><div class="xpbox hidden" id="xpbox"></div>`, 'bad');
      const xb = $('#xp'), xo = $('#xpbox');
      xb.onclick = async () => {
        if (xb.hasAttribute('aria-busy')) return;
        if (!xo.classList.contains('hidden')) { xo.classList.add('hidden'); xb.textContent = 'Explain my mistake'; return; }
        xb.setAttribute('aria-busy', 'true'); xb.textContent = 'Reading your work…';
        await new Promise((ok) => setTimeout(ok, 30)); // the button is drawn first: the reading can take a moment
        await sheet.explain(xo); xb.removeAttribute('aria-busy'); xb.textContent = 'Hide explanation'; xo.classList.remove('hidden');
      };
      finish(false, 'Not yet', 'Read the tip and try again. You can also go on.', false);
      btn.textContent = 'Check again'; next.classList.replace('primary', 'ghost'); reveal(fb); // one green button: try again
    };
    if (st.done) solved(`Correct: ${fmt(q)}`);
    else if (!first) { showAsk(); next.classList.remove('hidden'); next.classList.replace('primary', 'ghost'); ctx.setFeedback('', 'Go on with this question', 'You tried it before. Correct your work and check again.'); }
  }
  if (q.kind === 'read') {
    const sel = q.parts.map(() => -1), rows = $$('.imarow', box);
    rows.forEach((row, i) => $$('button', row).forEach((b, k) => { b.onclick = () => { if (locked) return; sel[i] = k; $$('button', row).forEach((o, m) => { o.classList.toggle('sel', m === k); o.setAttribute('aria-checked', m === k); }); stops($$('button', row)); row.classList.remove('todo'); }; }));
    rows.forEach((row) => arrows($$('button', row)));
    if (old) given.forEach((k, i) => $$('button', rows[i])[k].click());
    document.onkeydown = keys(() => {});
    check = () => {
      if (sel.some((s) => s < 0)) { rows.forEach((row, i) => row.classList.toggle('todo', sel[i] < 0)); return missing($('.imarow.todo'), 'Some lines have no answer yet', 'Pick one answer in every line.'); }
      let good = 0; ans = [...sel];
      q.parts.forEach((p, i) => { const ok = sel[i] === p.a; if (ok) good++; rows[i].classList.add(ok ? 'ok' : 'bad'); $$('button', rows[i]).forEach((b, k) => { b.disabled = true; if (k === p.a) b.classList.add('right'); else if (k === sel[i]) b.classList.add('wrong'); }); $('.imawhy', rows[i]).innerHTML = nb(partWhy(p, sel[i])); });
      const ok = good === q.parts.length;
      finish(ok, ok ? 'All right!' : `${good} of ${q.parts.length} right`, ok ? 'The reasons stand under each line.' : `Read the reason under each line. ${later}`); lock();
    };
  }
  if (q.kind === 'order') {
    const sel = [], bs = $$('.imaord', box);
    const draw = () => bs.forEach((b, k) => { const p = sel.indexOf(q.mix[k]); $('.exnum', b).textContent = p < 0 ? '' : p + 1; b.classList.toggle('sel', p >= 0); });
    bs.forEach((b, k) => { b.onclick = () => { if (locked) return; const v = q.mix[k], p = sel.indexOf(v); if (p >= 0) sel.splice(p, 1); else sel.push(v); draw(); }; });
    document.onkeydown = keys((k) => { if (+k >= 1 && +k <= bs.length) bs[+k - 1].click(); });
    if (old) { sel.push(...given); draw(); }
    check = () => {
      if (sel.length < q.list.length) return missing($('.imaos'), 'Not all steps have a number yet', 'Tap every step. Tap a step again to take it back.');
      const ok = sel.every((v, i) => v === i); ans = [...sel];
      bs.forEach((b, k) => { b.disabled = true; b.classList.add(sel.indexOf(q.mix[k]) === q.mix[k] ? 'right' : 'wrong'); });
      show(`${ok ? '' : `<p><b>The right order:</b></p><ol>${q.list.map((t) => `<li>${t}</li>`).join('')}</ol><p><b>Your order:</b> ${orderWhy(q, sel).join(' ')}</p>`}<p><b>Why:</b> ${q.why}</p>`, ok ? 'ok' : 'bad');
      finish(ok, ok ? 'Right order!' : 'Not this order', ok ? 'Read the short reason, then go on.' : `Compare with the right order. ${later}`); lock();
    };
  }
  btn.onclick = check; if (old) check();
  // the letters from the "?" list: H next hint, N new numbers or question, Shift + N new question (calculations), S solution (calculations)
  Object.assign(ctx.pageKeys, { h: () => { $('.hint.closed:not([disabled])')?.click(); reveal($('#hints')); }, n: () => ((calc && $('#numBtn')) || $('#newBtn:not(.hidden)'))?.click(), s: () => $('#solBtn')?.click(), ...(calc && { N: () => $('#newBtn:not(.hidden)')?.click() }) });
  function keys(more) { return (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || busy() || ev.target.closest?.('.sheet,.suggest,.prog,.toolsw,.notes')) return; // the spreadsheet and the notes have their own keys
    const el = pane(); // the focus is in the bottom bar after Check: the usual keys must still scroll the solution
    if (el && (ev.target === document.body || ev.target.closest?.('#fbbar'))) { const by = { ArrowDown: 60, ArrowUp: -60, PageDown: el.clientHeight * 0.85, PageUp: el.clientHeight * -0.85, Home: -1e6, End: 1e6 }[ev.key]; if (by) { ev.preventDefault(); el.scrollBy({ top: by }); return; } }
    if (ev.key === 'Enter') { if (ev.repeat) return; if (!locked && ev.target.closest?.('.imao:not(.sel),.imasel button:not(.sel)')) return; // Enter on an answer picks it, a second Enter checks
      if (ev.target.closest?.('a,button,summary') && !ev.target.closest('.imao,.imarow,.imaord')) return; ev.preventDefault(); if (locked || btn.classList.contains('hidden')) next.click(); else check(); return; }
    if (!ev.target.closest?.('input,textarea')) more(ev.key);
  }; }
}
const mcHTML = (q) => `<div class="imaos" role="radiogroup" aria-labelledby="qt">${q.o.map((o, i) => `<button type="button" class="imao" role="radio" aria-checked="false"><span class="exnum">${i + 1}</span><span>${nb(o.t)}</span></button>`).join('')}</div>`;
const calcHTML = (q) => `<div class="imanum"><label for="num">${nb(q.label)}</label><input id="num" aria-describedby="qt fb" autocomplete="off" placeholder="${q.up || q.dp === 0 ? 'e.g. 120 or B4' : q.pct ? 'e.g. 35.5% or B4' : q.dp === 1 ? 'e.g. 35.5 or B4' : q.dp === 2 ? 'e.g. 0.51 or B4' : 'e.g. 0.512 or B4'}"><button type="button" class="btn small ghost cellbtn" id="cell" title="Use the selected spreadsheet cell">← cell</button><span class="muted small">${q.up || q.dp === 0 ? 'A whole number' : `${q.dp} decimal${q.dp === 1 ? '' : 's'}`}</span></div>`;
const readHTML = (q) => `<p class="imapick">Pick <b>one</b> answer in every line. Only one is right.</p><div class="imarows">${q.parts.map((p, i) => `<div class="imarow"><div class="imalab" id="lab${i}">${nb(minus(p.label))}</div><div class="imasel" role="radiogroup" aria-labelledby="lab${i}" aria-describedby="why${i}">${p.o.map((t) => `<button type="button" role="radio" aria-checked="false">${nb(t)}</button>`).join('')}</div><div class="imawhy" id="why${i}"></div></div>`).join('')}</div>`;
const orderHTML = (q) => `<p class="imapick">Tap the steps in the right order. Tap a step again to take it back.</p><div class="imaos">${q.mix.map((v) => `<button type="button" class="imao imaord"><span class="exnum"></span><span>${q.list[v]}</span></button>`).join('')}</div>`;
// way = solution() of tools.js: the same steps in SPSS, SmartPLS or R. Without it: the cells of the spreadsheet
const stepsHTML = (q, way = null, p = !way && q.xl && place(q)) => `<h3>Step-by-step solution</h3>${way?.head || ''}<ol>${q.steps.map((s, i) => `<li><div>${s.t}</div><code class="xl">${s.shown} = ${minus(num(s.v))}${q.up && i === q.steps.length - 1 ? `, rounded up: ${fmt(q)}` : ''}</code>${p ? `<div class="imaxl" data-xl="${i}">${xlLine(p.steps[i])}</div>` : way?.step?.(i) || ''}</li>`).join('')}</ol>${way?.foot || ''}${p ? `<p class="muted small" data-xl="note">${xlNote(p)}</p>` : ''}<div class="final">${q.label.replace(/ in %$/, '')}: <b>${fmt(q)}</b></div>${q.verdict ? `<p class="imaverdict">${q.verdict}</p>` : ''}`;

const stepsList = (q) => `<ol>${q.steps.map((s) => `<li>${s.t}<br><code>${s.shown} = ${minus(num(s.v))}</code></li>`).join('')}</ol>`;

const saveText = (name, t) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
const named = (it) => it.kind !== 'mc' || !!it.fresh; // the others have no title of their own
const ALL_SEEN = 'You have seen all versions of this question. Now they start again.';
// ---------- one question type on its own ----------
// next = the new question or the new numbers that the student asked for. link: it comes from a list of missed questions
function single(it, next = null, link = false) {
  const u = UNITS[it.u - 1], k = u.items.indexOf(it), pv = u.items[k - 1], nx = u.items[k + 1], calc = it.kind === 'calc';
  // a question from this visit stands there again, with its answer. A calculation that is still open goes on with the same numbers
  const was = next ? null : lastQ(it.id), old = calc && workOf(it.id), mine = old && !next && old.seed > 0 && (was?.seed === old.seed || (!old.done && hasWork(old)));
  const on = mine ? workOf(it.id, old.seed, makeQ(it.id, old.seed)) : null, seed = on ? on.seed : next || was?.seed || freshSeed(it.id);
  if (mine && !on && !old.done && hasWork(old)) { keepWork('_old', { ...old, id: it.id }); keepWork(it.id, null); ctx.toast('The numbers of this question changed in an update. Your open work does not fit any more, so you start with a new question.', 9000); }
  if (link && next && old && old.seed !== next && !old.done && hasWork(old)) { keepWork(it.id, null); ctx.toastUndo('You had open work on another version of this question.', () => { keepWork(it.id, old); keepLast(it.id, { seed: old.seed }); go(`#/ima/q/${it.id}`); }); }
  if (was?.seed !== seed) keepLast(it.id, { seed });
  const given = was?.seed === seed ? was.a ?? null : null, kind = KIND[makeQ(it.id, seed).kind];
  const arrow = (to, sign, name, key) => `<a class="btn ghost iconish ${to ? '' : 'off'}" ${to ? `href="#/ima/q/${to.id}"` : ''} title="${name} question ( ${key} )" aria-label="${name} question">${sign}</a>`;
  const lv = level(it.id), eye = `${kind}${it.extra ? ' · <span title="From the course book. We do not know yet if the test asks it, so the mock exam leaves it out.">Extra</span>' : ''} · question ${k + 1} of ${u.items.length} · <span class="lvchip lv${lv}">${LV[lv]}</span>`, hasName = named(it); // a fixed quiz question has no other title than itself
  ctx.setTitle(plain(it.title).slice(0, 60)); ctx.setLast(plain(it.title).slice(0, 80), `Market Analytics · unit ${u.n}`);
  withPanel(`${crumbs(uLink(u), kind)}<div class="imalesson"><div class="exhead"><div>${hasName ? `<p class="eyebrow">${eye}</p><h1>${it.title}</h1>` : `<h1 class="eyebrow">${eye}</h1>`}</div>
      <div class="exbtns">${arrow(pv, '←', 'Previous', '[')}${arrow(nx, '→', 'Next', ']')}<button type="button" class="btn ghost" id="recapBtn" title="Formulas (F)">Formulas</button>${hasNumbers(it) ? `<button type="button" class="btn ghost" id="numBtn" title="The same question with new numbers${calc ? ' (N)' : ''}">↻ New numbers</button>` : ''}<button type="button" class="btn ghost" id="newBtn" title="Another question on the same idea ${calc ? '(Shift + N)' : '(N)'}">↻ New question</button>${calc ? '<button type="button" class="btn ghost" id="dlBtn" title="Download your work on this question: an Excel file with the question, your formulas and the solution. In RStudio and SPSS you get your script instead">↓ Download</button>' : ''}</div></div>
    <nav class="lecpath" aria-label="Questions in this unit">${u.items.map((x) => `<a href="#/ima/q/${x.id}" class="lv${level(x.id)} ${x === it ? 'cur' : ''}" title="${plain(x.title).replace(/"/g, '&quot;')}" aria-label="${plain(x.title).replace(/"/g, '&quot;')}, ${LV[level(x.id)].toLowerCase()}" ${x === it ? 'aria-current="page"' : ''}></a>`).join('')}</nav>
    <div id="q"></div></div>
    ${ctx.feedbackBar(`<button class="btn primary big" id="check">Check</button><a class="btn primary big hidden" id="next" href="${nx ? `#/ima/q/${nx.id}` : `#/ima/u/${u.n}`}">${nx ? 'Next <span class="imalong">question </span>' : 'Back to the unit '}→</a>`)}`, u);
  const change = (s, said, note = false) => {
    const w = calc && workOf(it.id), l = lastQ(it.id), a = l?.seed === seed && (l.a != null || w?.tried) ? l : null;
    keepWork(it.id, null); single(it, s); window.scrollTo(0, 0); toTitle();
    if (note) said = `${said} ${ALL_SEEN}`;
    if (note && !hasWork(w) && !a) ctx.toast(ALL_SEEN, 5000);
    if (hasWork(w) || a) ctx.toastUndo(said, () => { if (w) keepWork(it.id, a ? w : { ...w, done: 0 }); keepLast(it.id, a || (w && { seed: w.seed })); go(`#/ima/q/${it.id}`); });
  };
  const x = { id: it.id, seed }, num = $('#numBtn');
  $('#newBtn').onclick = () => { const s = freshSeed(it.id, x); change(s, 'New question.', startedAgain); }; if (num) num.onclick = () => change(newNumbers(x), 'New numbers.');
  const dl = $('#dlBtn'); if (dl) dl.onclick = () => { const w = workOf(it.id, seed) || {}, own = scriptOf(makeQ(it.id, seed), w); if (own) return saveText(`${plain(it.title).replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase()}.${own.ext}`, own.text); ctx.download({ n: u.n, title: u.title, course: { ...ctx.course, unit: 'Unit' }, recap: FORMULAS[u.n] || '' }, { title: plain(it.title), ch: u.title }, asExercise(makeQ(it.id, seed), w.raw), { sheet: w.raw, sizes: w.sizes, fmt: w.fmt, inputs: [w.num || ''] }); };
  Object.assign(ctx.pageKeys, { '[': () => { if (pv) go(`#/ima/q/${pv.id}`); }, ']': () => { if (nx) go(`#/ima/q/${nx.id}`); } });
  ask(x, { slot: it.id, given, onDone: (ok, a) => { keepLast(it.id, { seed, a }); // the level above the question shows the new state at once
    const v = level(it.id), chip = $('.exhead .lvchip'), dot = $('.lecpath .cur'); chip.className = `lvchip lv${v}`; chip.textContent = LV[v]; dot.className = `lv${v} cur`; } });
  // the answer box has the focus from the start: Shift + N works there too, as long as it is empty
  if (calc) $('#num')?.addEventListener('keydown', (ev) => { if (ev.key === 'N' && ev.shiftKey && !ev.repeat && !ev.ctrlKey && !ev.metaKey && !ev.altKey && !ev.target.value) { ev.preventDefault(); $('#newBtn:not(.hidden)')?.click(); } });
}

// ---------- a practice round ----------
// a mix: from the units the student has started, spread over them. The unit is only named after the answer: finding it is part of the task
const MIX = 'Mix', REPEAT = 'Repeat', MISSED = 'What you missed', ON_PAPER = 'Pen and paper', MISTAKES = 'My mistakes';
const mixPool = () => { const known = UNITS.filter((u) => { const s = unitStats(u); return s.seen || s.done; }).flatMap((u) => u.items); return known.length >= 10 ? known : UNITS[0].items; };
let closed = null; // the open round that a new one has just replaced: the first question of the new one offers Undo
// more = { paper: 1 }: calculations as in the mock exam, with answers to pick and without a program
function startRun(title, pool, n, back, more = {}) {
  if (!pool.length) return;
  const units = pool.map((it) => it.u);
  if (!loaded(units)) { if (startRun.busy) return; startRun.busy = true; fetchTexts(units).then(() => { startRun.busy = false; startRun(title, pool, n, back, more); }, () => { startRun.busy = false; ctx.toast('The questions did not load. Check your internet and try again.'); }); return; }
  closed = S.run && !S.run.over && (S.run.i || S.run.list[0].r !== null) ? { run: S.run, work: workOf('_round') } : null;
  S.run = { title, back, list: pickItems(pool, n, title === MIX).map((x) => ({ ...x, again: 0, r: null, a: null })), i: 0, over: 0, paper: more.paper ? 1 : 0 };
  save(); go('#/ima/run');
}
// "Question 3 of 10 · 2 to repeat at the end": the missed ones are counted on their own, so that the goal does not run away
function roundLine(R) {
  const more = R.list.filter((x) => x.again).length, n = R.list.length - more;
  return R.i >= R.list.length ? 'See your result' : R.i < n ? `Question ${R.i + 1} of ${n}${more ? ` · ${more} to repeat at the end` : ''}` : `Repeat ${R.i - n + 1} of ${more}`;
}
function run() {
  const R = S.run;
  if (R.over || R.i >= R.list.length) return runEnd();
  holdRun(R); const x = R.list[R.i], it = byId[x.id], q = R.paper ? testQ(x) : makeQ(x.id, x.seed);
  if (x.r !== null && q.kind !== 'calc' && !fits(q, x.a)) { R.i++; save(); return run(); } // answered, but the answer is not there any more (an update)
  ctx.setTitle(R.title); ctx.setLast(R.title, 'Market Analytics · practice');
  const which = R.title === MIX ? null : UNITS[it.u - 1], ended = ` · this was unit ${it.u}: ${UNITS[it.u - 1].title}`;
  const draw = R.paper ? (html) => { leaveSheet(); app.innerHTML = html; document.body.classList.remove('drawer-open'); } : (html) => withPanel(html, which); // on paper: no formulas, as in the test
  draw(`${crumbs(`<a href="${R.back}">${ctx.esc(R.title)}</a>`)}
    <div class="imalesson"><div class="imabar" role="progressbar" aria-valuenow="${R.i}" aria-valuemin="0" aria-valuemax="${R.list.length}" aria-label="Progress"><i style="width:${(100 * R.i) / R.list.length}%"></i></div>
    <div class="imatop"><h1 class="eyebrow">${roundLine(R)}${which ? ` · ${which.title}` : x.r !== null ? ended : ''}</h1>${R.paper ? '' : fBtn}</div><div id="q"></div></div>
    ${ctx.feedbackBar(`<button class="btn ghost big" id="quit">Stop</button><button class="btn primary big" id="check">Check</button><button class="btn primary big hidden" id="next">Next →</button>`)}`);
  $('#quit').onclick = () => { S.run = null; save(); roundOver(R.back); location.hash = R.back; };
  $('#next').onclick = () => { R.i++; save(); run(); window.scrollTo(0, 0); toTitle(); };
  // answered before the page was reloaded: it stands there again with its answer and its reason
  ask(x, { slot: '_round', paper: !!R.paper, round: !x.again, given: x.a, tried: x.r !== null, onDone: (ok, a) => {
    x.r = ok ? 1 : 0; x.a = a; if (!which) $('h1').append(ended);
    if (!ok && !x.again) R.list.push({ id: x.id, seed: freshSeed(x.id, x), again: 1, r: null, a: null }); // a wrong one comes once more at the end
    save();
  } });
  if (closed) {
    const c = closed; closed = null;
    ctx.toastUndo(`Your open round “${ctx.esc(c.run.title)}” was closed.`, () => { S.run = c.run; save(); keepWork('_round', c.work); go('#/ima/run'); });
  }
}
// after a round, "Pick up where you left off" on the start page leads to the unit or the course home, not to a round that is gone
const roundOver = (back) => { if (back === '#/ima/exam/run') return ctx.setLast('Test result', 'Market Analytics · mock exam', back); const m = /^#\/ima\/u\/(\d+)$/.exec(back), u = m && UNITS[m[1] - 1]; ctx.setLast(u ? u.title : 'Your path', u ? `Market Analytics · unit ${u.n}` : 'Market Analytics · course home', back); };
// the round stays saved until a new one starts: Back or a reload shows its result again
function runEnd() {
  holdRun(null);
  const R = S.run, now = !R.over, base = R.list.filter((x) => !x.again), good = base.filter((x) => x.r === 1).length, pct = Math.round((100 * good) / base.length);
  const m = /^#\/ima\/u\/(\d+)$/.exec(R.back), nu = m && UNITS[m[1]], us = m && unitStats(UNITS[m[1] - 1]), on = nu && us.done >= us.total * 0.6; // the same limit as "Next" on the course home
  // Repeat goes on with the rest of what waits, not with new questions
  const rest = R.title === REPEAT ? ITEMS.filter((it) => due(it.id)) : R.title === MISSED ? base.map((x) => byId[x.id]).filter((it) => S.items[it.id]?.miss) : R.title === MISTAKES ? ITEMS.filter((it) => S.items[it.id]?.miss) : null, over = rest && !rest.length;
  const wrong = base.filter((x) => x.r === 0), fixed = R.list.filter((x) => x.again && x.r === 1).length, since = (x) => S.items[x.id] && !S.items[x.id].miss, open = rest ? [] : wrong.filter((x) => !since(x));
  ctx.setTitle('Your result');
  document.body.classList.remove('hasbar', 'drawer-open'); document.onkeydown = null; leaveSheet();
  app.innerHTML = `${crumbs(ctx.esc(R.title))}
    <section class="panel result imaend"><div class="resulthead">${ctx.ring(pct / 100, { size: 120, w: 10, label: `${pct}%`, cls: pct >= 70 ? 'done' : '' })}<div><p class="eyebrow">${ctx.esc(R.title)}</p><h2 role="heading" aria-level="1">${pct >= 90 ? 'Excellent!' : pct >= 70 ? 'Good work!' : pct >= 40 ? 'Getting there.' : 'A good start.'}</h2><p class="muted">${good} of ${base.length} right the first time${wrong.length ? `. ${fixed} of ${wrong.length} right when they came back` : ''}.</p></div></div>
    <div class="checkrow">${on ? `<a class="btn primary" href="#/ima/u/${nu.n}">Next unit: ${nu.title} →</a>` : ''}${open.length ? `<button class="btn ${on ? 'ghost' : 'primary'}" id="fix">Practise the ${open.length === 1 ? 'one' : open.length} you missed</button>` : ''}${over ? '' : `<button class="btn ${on || open.length ? 'ghost' : 'primary'}" id="more">${rest ? `Go on: ${rest.length} left to repeat` : '10 more'}</button>`}<a class="btn ${over ? 'primary' : 'ghost'}" href="${R.back}">${over ? 'All done' : 'Done'}</a></div></section>
    ${wrong.length ? `<h2>Look at these again</h2><p class="muted small">You get the same question that you missed.</p><div class="exlist">${wrong.map((x) => `<a class="exrow resrow ${since(x) ? '' : 'miss'}" href="#/ima/q/${x.id}" data-seed="${x.seed}"><span class="extitle">${short((R.paper ? testQ(x) : makeQ(x.id, x.seed)).q)}<span class="exch">Unit ${byId[x.id].u} · ${UNITS[byId[x.id].u - 1].title}</span></span><span class="exstat">${since(x) ? '✓ right since' : 'try again →'}</span></a>`).join('')}</div>` : ''}`;
  roundOver(R.back);
  if ($('#more')) $('#more').onclick = () => startRun(R.title, rest || (R.paper ? PAPER : R.title === MIX ? mixPool() : null) || (m ? UNITS[m[1] - 1].items : ITEMS.filter((it) => base.some((x) => byId[x.id].kind === it.kind) && (S.items[it.id] || S.seen[it.u].length))), 10, R.back, R);
  if ($('#fix')) $('#fix').onclick = () => startRun(MISSED, open.map((x) => byId[x.id]), open.length, R.back, R);
  if (!now) return;
  if (pct >= 70) ctx.celebrate();
  R.over = 1; if (R.title === REPEAT) S.rep = Date.now();
  save(); toTitle();
}

// ---------- cards to learn by heart ----------
const ALL = UNITS.flatMap((u) => u.cards.map((c, i) => ({ k: `${u.n}-${i}`, u, f: c[0], b: c[1], num: !!c[2] })));
const cardWait = (p) => Date.now() - p.last > [0, 0.4, 2, 5, 12][p.box] * 86400000;
const cardDue = (c) => !!S.cards[c.k] && cardWait(S.cards[c.k]); // known before, and time to repeat
function cards(which) {
  if (which === 'due' && !ALL.some(cardDue)) which = undefined;
  const u = UNITS.find((x) => String(x.n) === which), pool = u ? ALL.filter((c) => c.u === u) : which === 'all' ? ALL : which === 'due' ? ALL.filter(cardDue) : ALL.filter((c) => c.num);
  const name = u ? u.title : which === 'all' ? 'All cards' : which === 'due' ? 'Cards to repeat' : 'Numbers by heart';
  const fresh = (c) => !S.cards[c.k] || cardWait(S.cards[c.k]), mix = (l) => (u ? l : rng(newSeed()).shuffle(l)); // the cards of one unit keep their order
  let queue = mix(pool.filter(fresh)).sort((a, b) => (S.cards[a.k]?.box || 0) - (S.cards[b.k]?.box || 0));
  const all = !queue.length; if (all) queue = mix(pool.slice());
  const start = queue.length, missed = new Set(); let open = false;
  ctx.setTitle(name);
  app.innerHTML = `${crumbs(u ? uLink(u) : 'Cards', u ? 'Cards' : name)}<div class="imalesson"><h1>${name}</h1>
    <p class="muted">Say the answer in your head first. Then turn the card and be honest.</p>
    <div class="imatabs"><a href="#/ima/cards" class="btn small ${u || which === 'all' || which === 'due' ? 'ghost' : ''}">Numbers and limits</a><a href="#/ima/cards/all" class="btn small ${which === 'all' ? '' : 'ghost'}">All cards</a>${u ? `<a href="#/ima/cards/${u.n}" class="btn small">Unit ${u.n}</a>` : ''}${which === 'due' ? '<a href="#/ima/cards/due" class="btn small">To repeat</a>' : ''}<a href="#/ima/limits" class="btn small ghost">All limits and words, by topic</a></div>
    <div id="card" aria-live="polite"></div>
    <details class="panel imaall"><summary>See everything on one page</summary><div class="imatw"><table class="data imat">${pool.map((c) => `<tr><td>${c.f}</td><td>${c.b}</td></tr>`).join('')}</table></div></details></div>`;
  const el = $('#card');
  const draw = () => {
    if (!queue.length) { document.onkeydown = null; el.innerHTML = `<div class="panel imacard"><p class="imaf">All ${start} cards done.</p><p class="muted">You knew ${start - missed.size} of ${start} at once. The cards come back after some time, so that you do not forget them.</p><a class="btn primary" href="${u ? `#/ima/u/${u.n}` : '#/ima'}">Done</a></div>`; return; }
    const c = queue[0];
    el.innerHTML = `<p class="muted small">${all ? 'Nothing to repeat right now, but you can go through them again. ' : ''}${queue.length} left · unit ${c.u.n}<span class="imakeys"> · <span class="kbd">Space</span> turns, <span class="kbd">1</span> not yet, <span class="kbd">2</span> I knew it</span></p><button type="button" class="panel imacard ${open ? 'open' : ''}" ${open ? 'disabled' : ''}><span class="imaf">${c.f}</span>${open ? `<span class="imab">${c.b}</span>` : '<span class="muted small">Tap to see the answer</span>'}</button>
      <div class="checkrow">${open ? '<button class="btn ghost big" id="no">Not yet</button><button class="btn primary big" id="yes">I knew it</button>' : ''}</div>${open ? '<div id="cardask"></div>' : ''}`;
    if (open) wireAsk($('#cardask', el), () => askCard(c.f, c.b), ctx.toast, 'card');
    if (el.dataset.used) $(open ? '#yes' : '.imacard', el).focus({ preventScroll: true }); // keyboard and screen reader stay on the card
    const turn = () => { open = true; el.dataset.used = 1; draw(); };
    // the card goes one step up only when it was time for it: four rounds in one evening are one step, not four
    const rate = (ok) => { const up = fresh(c), p = S.cards[c.k] ||= { box: 0, last: 0 }; p.box = !ok ? 0 : up ? Math.min(4, p.box + 1) : p.box; if (up || !ok) p.last = Date.now(); save(); queue.shift(); if (!ok) { queue.push(c); missed.add(c.k); } open = false; draw(); };
    if (open) { $('.checkrow', el).scrollIntoView({ block: 'nearest' }); $('#yes').onclick = () => rate(true); $('#no').onclick = () => rate(false); } else $('.imacard', el).onclick = turn;
    document.onkeydown = (ev) => { if (ev.ctrlKey || ev.metaKey || busy() || ev.target.closest?.('input') || (!/^[12]$/.test(ev.key) && ev.target.closest?.('a,button,summary'))) return; if (!open && (ev.key === ' ' || ev.key === 'Enter')) { ev.preventDefault(); turn(); } else if (open && ev.key === '1') rate(false); else if (open && (ev.key === '2' || ev.key === 'Enter')) { ev.preventDefault(); rate(true); } };
  };
  draw();
}

// ---------- practice test ----------
const SIZES = { full: [30, 60], short: [10, 20] };
function testStart() {
  const cur = S.exam.cur && !S.exam.cur.done, late = cur && over(S.exam.cur), hist = S.exam.hist;
  ctx.setTitle('Mock exam');
  app.innerHTML = `${crumbs('Mock exam')}<section class="hero"><p class="eyebrow">Exam part 1</p><h1>Mock exam</h1>
    <p class="lead">The real test is one hour of multiple choice without any help. Here you train the same thing: a clock, no hints, and the answers only at the end.</p></section>
    ${dropped ? '<div class="panel imatext prose"><p>The questions were updated while your test was open, so it cannot go on. Please start a new one. Sorry!</p></div>' : ''}
    <section class="imasteps">
      ${cur ? `<a class="panel imastep now" href="#/ima/exam/run"><span class="exnum">→</span><div><b>${late ? 'See your result' : 'Go on with your test'}</b><span>${late ? 'The time of your last test is over' : 'The clock is still running'}</span></div></a>` : ''}
      <button type="button" class="panel imastep ${cur ? '' : 'now'}" data-s="full"><span class="exnum">30</span><div><b>Full test</b><span>30 questions, 60 minutes, units 1 to 13</span></div></button>
      <button type="button" class="panel imastep" data-s="short"><span class="exnum">10</span><div><b>Short test</b><span>10 questions, 20 minutes</span></div></button>
    </section>
    <div class="panel imatext prose"><h2>Good to know</h2><ul><li>Put your notes and your calculator away. You can solve the calculations with pen and paper, or by looking at which answer makes sense.</li><li>There are no minus points here. So always answer.</li><li>We do not know how many questions the real test has, or how many you need to pass. We use <b>30 questions</b> and <b>60%</b> as a guess. Ask your lecturer.</li></ul></div>
    ${hist.length ? `<h2>Your tests</h2><div class="exlist">${hist.slice(-6).reverse().map((h) => `${S.exam.cur?.done === h.at ? '<a class="exrow" href="#/ima/exam/run">' : '<div class="exrow">'}<span class="extitle">${h.n} questions<span class="exch">${new Date(h.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</span></span>${S.exam.cur?.done === h.at ? '<span class="exstat">See all answers →</span>' : ''}<span class="lvchip lv${h.pct >= 60 ? 3 : 1}">${h.pct}%</span>${S.exam.cur?.done === h.at ? '</a>' : '</div>'}`).join('')}</div>` : ''}`;
  $$('[data-s]').forEach((b) => { b.onclick = async () => {
    const running = () => S.exam.cur && !S.exam.cur.done; if (testStart.busy) return;
    if (running() && !over(S.exam.cur) && !window.confirm('You have a test running. Start a new one?')) return;
    // the questions of all units: the new test draws from them, and a test whose time is over must be counted first
    const here = () => ctx.isCurrent() && location.hash === '#/ima/exam', say = $('span', $('div', b)), was = say.textContent;
    testStart.busy = true; say.textContent = 'Loading the questions…';
    try { await fetchTexts(UNITS.map((u) => u.n)); } catch (_) { if (here()) { say.textContent = was; ctx.toast('The questions did not load. Check your internet and try again.'); } return; } finally { testStart.busy = false; }
    if (!here()) return;
    if (running() && over(S.exam.cur)) { const give = grade(true); if (give) ctx.recordSolve(give); ctx.toast('The time of your last test was over. Its result is saved under “Your tests”.', 6000); }
    const [n, min] = SIZES[b.dataset.s]; S.exam.cur = { list: buildTest(n), start: Date.now(), min, i: 0, done: 0, late: 0 }; S.lost = 0; save(); go('#/ima/exam/run');
  }; });
}
function test() {
  const T = shown = S.exam.cur, n = T.list.length; T.i = Math.min(T.i, n - 1);
  const leftMs = () => Math.min(T.min * 60000, T.start + T.min * 60000 - Date.now()); // never more than the full time, also when the computer clock was set back
  if (leftMs() <= 0) return handIn(true);
  const x = T.list[T.i], q = testQ(x);
  ctx.setTitle('Mock exam'); document.body.classList.add('hasbar');
  app.innerHTML = `${crumbs('<a href="#/ima/exam">Mock exam</a>')}
    <div class="imalesson"><div class="imatop"><h1 class="eyebrow">Question ${T.i + 1} of ${n}</h1><button type="button" class="btn ghost small imaflag" id="flag" title="Mark this question for later (M)"></button><span class="examclock" id="clk" role="timer"></span></div>
    <div class="imadots" role="group" aria-label="All questions">${T.list.map((y, k) => `<button type="button" ${k === T.i ? 'aria-current="step"' : 'tabindex="-1"'}></button>`).join('')}</div>
    <div class="panel imaq1 prose"><p class="imaqt" id="qt">${nb(q.q)}</p>${q.fig || ''}${q.table || ''}${mcHTML(q)}</div></div>
    ${ctx.feedbackBar(`<button class="btn ghost big" id="back" ${T.i ? '' : 'disabled'}>← Back</button><button class="btn ${T.i + 1 < n ? 'primary' : 'ghost'} big" id="fwd" ${T.i + 1 < n ? '' : 'disabled'}>Next →</button><button class="btn ${T.i + 1 < n ? 'ghost' : 'primary'} big" id="hand">Hand in</button>`)}`;
  const bar = (y, k) => { const d = $$('.imadots button')[k]; d.className = `${k === T.i ? 'cur' : y.a !== null ? 'on' : ''}${y.f ? ' flag' : ''}`; d.setAttribute('aria-label', `Question ${k + 1}${y.a !== null ? ', answered' : ''}${y.f ? ', marked' : ''}`); };
  T.list.forEach(bar);
  const flag = $('#flag'), drawFlag = () => { flag.textContent = x.f ? 'Marked' : 'Mark for later'; flag.setAttribute('aria-pressed', !!x.f); flag.classList.toggle('on', !!x.f); };
  const status = () => { const a = T.list.filter((y) => y.a !== null).length, f = T.list.filter((y) => y.f).length; ctx.setFeedback('', `${a} of ${n} answered${f ? ` · ${f} marked` : ''}`, 'You can go back and change an answer until you hand in.'); };
  const ops = $$('.imao'), pick = (i, first) => { if (!first) { x.a = i; save(); bar(x, T.i); } ops.forEach((o, k) => { o.classList.toggle('sel', k === i); o.setAttribute('aria-checked', k === i); }); stops(ops); status(); };
  drawFlag(); if (x.a !== null) pick(x.a, true); else status();
  flag.onclick = () => { if (x.f) delete x.f; else x.f = 1; save(); drawFlag(); bar(x, T.i); status(); };
  ops.forEach((o, i) => { o.onclick = () => pick(i); }); arrows(ops, false); // left and right go to another question here
  const to = (i) => { if (i < 0 || i >= n) return; T.i = i; save(); clearInterval(clock); test(); window.scrollTo(0, 0); toTitle(); };
  $$('.imadots button').forEach((b, k) => { b.onclick = () => to(k); });
  $('#back').onclick = () => to(T.i - 1); $('#fwd').onclick = () => to(T.i + 1);
  $('#hand').onclick = () => {
    const nos = (is) => T.list.flatMap((y, k) => (is(y) ? [k + 1] : [])), e = nos((y) => y.a === null), m = nos((y) => y.f);
    const names = (l) => { const some = l.slice(0, 8), more = l.length - some.length; return `${l.length > 1 ? 'uestions' : 'uestion'} ${more ? `${some.join(', ')} and ${more} more` : some.length > 1 ? `${some.slice(0, -1).join(', ')} and ${some[some.length - 1]}` : some[0]}`; };
    const said = `${e.length ? `Q${names(e)} ${e.length > 1 ? 'have' : 'has'} no answer. ` : ''}${m.length ? `You marked q${names(m)}. ` : ''}`;
    if (window.confirm(said ? `${said}Hand in now?` : 'Hand in your test?')) handIn(); else if (said) to((e[0] || m[0]) - 1); // go on with the first open one, or the first marked one
  };
  document.onkeydown = (ev) => { if (ev.ctrlKey || ev.metaKey || ev.altKey || busy()) return; if (ev.key === 'Enter' && (ev.repeat || ev.target.closest?.('.imao:not(.sel)'))) return; if (+ev.key >= 1 && +ev.key <= ops.length) pick(+ev.key - 1); else if (ev.key === 'm' || ev.key === 'M') { if (!ev.repeat) flag.click(); } else if (ev.key === 'ArrowRight' || (ev.key === 'Enter' && !ev.target.closest?.('#back,#fwd,#hand,#flag,.imadots,a'))) { ev.preventDefault(); to(T.i + 1); } else if (ev.key === 'ArrowLeft') to(T.i - 1); };
  const tick = () => { const el = document.getElementById('clk'); if (!el || !ctx.isCurrent()) return clearInterval(clock); const ms = leftMs(); if (ms <= 0) { clearInterval(clock); ctx.toast('Time is up. Your test is handed in.'); return handIn(true); } const s = Math.ceil(ms / 1000); el.textContent = `${Math.floor(s / 60)}:${pad(s % 60)}`; el.classList.toggle('low', s < 300); };
  clearInterval(clock); tick(); clock = setInterval(tick, 500); toTitle();
}
function handIn(late) {
  clearInterval(clock); reload(); // another tab may have handed in this test a moment ago
  const T = S.exam.cur; if (!T) return testStart(); if (T.done) return testResult();
  const give = grade(late);
  if (give) ctx.recordSolve(give);
  testResult(true);
}
// counts the answers of the open test and saves the result. Gives the number of solved tasks
function grade(late) {
  const T = S.exam.cur; let good = 0, give = 0;
  T.late = late ? 1 : 0;
  // a question without an answer is no try, but it comes back under "to repeat"
  T.list.forEach((x) => { const ok = x.a !== null && !!testQ(x).o[x.a]?.ok; if (ok) good++; if (x.a !== null) give += mark(x.id, ok); else skip(x.id); });
  T.done = Date.now(); S.exam.hist = S.exam.hist.concat([{ pct: Math.round((100 * good) / T.list.length), n: T.list.length, at: T.done }]).slice(-20); save();
  return give;
}
function testResult(now) {
  shown = S.exam.cur; document.body.classList.remove('hasbar'); document.onkeydown = null; window.scrollTo(0, 0);
  const T = S.exam.cur, rows = T.list.map((x) => { const q = testQ(x); return { x, q, ok: x.a !== null && !!q.o[x.a]?.ok, u: byId[x.id].u }; });
  const good = rows.filter((r) => r.ok).length, pct = Math.round((100 * good) / rows.length), pass = pct >= 60;
  const per = UNITS.map((u) => ({ u, r: rows.filter((r) => r.u === u.n) })).filter((x) => x.r.length).map((x) => ({ ...x, g: x.r.filter((r) => r.ok).length }));
  const weak = per.filter((x) => x.g < x.r.length).sort((a, b) => a.g / a.r.length - b.g / b.r.length).slice(0, 3);
  // the question types that were wrong, from the weakest units first
  const share = Object.fromEntries(per.map((x) => [x.u.n, x.g / x.r.length])), missed = rows.filter((r) => !r.ok).sort((a, b) => share[a.u] - share[b.u]).slice(0, 5);
  const since = (r) => { const p = S.items[r.x.id]; return !!p && !p.miss && p.last > T.done; };
  ctx.setTitle('Test result');
  app.innerHTML = `${crumbs('<a href="#/ima/exam">Mock exam</a>', 'Result')}
    <section class="panel result"><div class="resulthead">${ctx.ring(pct / 100, { size: 120, w: 10, label: `${pct}%`, cls: pass ? 'done' : '' })}<div><p class="eyebrow">${rows.length} questions</p><h2 role="heading" aria-level="1">${pct >= 85 ? 'Excellent!' : pass ? 'That is a pass here.' : 'Not a pass yet.'}</h2><p class="muted">${good} of ${rows.length} right. Our guess for passing is 60%.</p>${T.late ? '<p class="muted">The time ran out, so the test was handed in for you. Questions without an answer count as wrong.</p>' : ''}</div></div>
    ${weak.length ? `<p>Work on these first: ${weak.map((x) => `<a href="#/ima/u/${x.u.n}">${x.u.title}</a> (${x.g} of ${x.r.length})`).join(', ')}.</p>` : ''}
    <div class="checkrow">${good < rows.length ? '<button class="btn primary" id="fix">Practise what you missed</button>' : ''}<a class="btn ghost" href="#/ima/exam">New test</a><a class="btn ghost" href="#/ima">Course home</a></div></section>
    ${missed.length ? `<section class="panel nextbox"><h2>Practise these next</h2><p class="muted">These question types cost you points. You get a new question on the same idea. They also wait for you under “to repeat”.</p><div class="revlist">${missed.map((r) => `<a class="revitem ${since(r) ? 'isdone' : ''}" href="#/ima/q/${r.x.id}">${since(r) ? '<span class="revwhy">✓ Right since</span>' : ''}<b>${short(r.q.q)}</b><span class="muted small">Unit ${r.u} · ${UNITS[r.u - 1].title}</span></a>`).join('')}</div></section>` : ''}
    <h2>Every question</h2>
    ${rows.map(({ x, q, ok }, i) => `<details class="panel imares ${ok ? 'ok' : 'bad'}"><summary><span class="exnum">${ok ? '✓' : '✕'}</span><span>${i + 1}. ${short(q.q)}</span></summary><div class="prose"><p>${q.q}</p>${q.fig || ''}${q.table || ''}
      <p><b>Your answer:</b> ${x.a === null || !q.o[x.a] ? 'none' : q.o[x.a].t}${!ok && x.a !== null && q.o[x.a]?.why ? `. ${q.o[x.a].why}` : ''}</p>${ok ? '' : `<p><b>Right answer:</b> ${q.o.find((o) => o.ok).t}</p>`}<p><b>Why:</b> ${q.why}</p>${q.steps ? stepsList(q) : ''}<p><a href="#/ima/q/${x.id}">Practise this one →</a></p><div class="imaask" data-i="${i}"></div><div class="imamore" data-id="${x.id}"></div></div></details>`).join('')}`;
  // the longer explanation comes when a question is opened
  $$('.imares').forEach((d) => d.addEventListener('toggle', () => { const el = $('.imaask', d), { x, q } = rows[+el.dataset.i]; if (d.open && !el.childElementCount) wireAsk(el, () => askQuestion(q, { ans: x.a, steps: q.steps ? q.steps.map((s) => `${s.t} ${s.shown} = ${minus(num(s.v))}`) : [] }), ctx.toast, 'question'); }));
  $$('.imares').forEach((d) => d.addEventListener('toggle', async () => { const el = $('.imamore', d); if (d.open && !el.innerHTML) el.innerHTML = deepHTML(await deepOf(el.dataset.id, byId[el.dataset.id].u).catch(() => [])); }));
  const f = $('#fix'); if (f) f.onclick = () => startRun(MISSED, rows.filter((r) => !r.ok).map((r) => byId[r.x.id]), rows.length, '#/ima/exam/run');
  if (now) toTitle(); if (now && pass) ctx.celebrate();
}
