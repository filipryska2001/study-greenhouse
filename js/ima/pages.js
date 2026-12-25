// Three pages to look things up: all limits and words, the long explanations of a unit, and the open mistakes.
// page.js loads this file only on their addresses and hands over what it already has (api). Nothing is saved here.
import { IMA } from '../plain.js';
import { T } from './lookup.js';

const link = (n) => `<a href="#/ima/u/${n}">Unit ${n}</a>`;
const calm = (ctx) => (ctx.reduceMotion() ? 'auto' : 'smooth');

// ---------- all limits and words ----------
// [name, limit, what is good, unit]. When a limit changes in a lesson or in lookup.js, change it here too
const HIGH = 'High', LOW = 'Low', MID = 'In the middle';
const GROUPS = [
  ['Data and sample', [
    ['Missing answers in one question', 'below 5%: you can put in the mean', LOW, 3],
    ['Missing answers of one person', 'more than 15%: take this person out', LOW, 3],
    ['Skewness and kurtosis', '−1 to +1 is very good, −2 to +2 is still accepted', 'Near 0', 3],
    ['Power', '80% or more', HIGH, 7],
    ['Sample size: inverse square root method', 'more than (2.486 ÷ smallest path)² people. For the 5% level and 80% power', HIGH, 7],
    ['Sample size: 10-times rule', '10 × the most arrows that point at one construct. Only a rough guide', HIGH, 7],
    ['Rounds of the PLS algorithm', '3,000 at most in SmartPLS 4. Older books say 300', '', 7],
    ['Bootstrap samples', '10,000. Older books say 5,000', HIGH, 9],
  ], [['Which people do you take out?', T.person]]],
  ['Tests and regression', [
    ['p-value', 'below 0.05 is significant at the 5% level', LOW, 4],
    ['t-value (two-sided)', '1.65 for the 10% level, 1.96 for 5%, 2.58 for 1%', HIGH, 4],
    ['95% confidence interval', 'zero is not inside: significant', 'Without zero', 4],
    ['VIF', 'below 3 is fine, from 3 be careful, 5 or more is a real problem', LOW, 5],
  ]],
  ['Factor analysis', [
    ['KMO', '0.50 or higher. From 0.80 it is really good', HIGH, 6],
    ['Bartlett’s test', 'p below 0.05', 'Low p', 6],
    ['Eigenvalue', 'above 1: keep the factor', HIGH, 6],
    ['Communality', 'above 0.50', HIGH, 6],
    ['Loading on a factor', '0.40 or more on one factor only', 'High on one', 6],
    ['Number of people', 'about 10 for every question', HIGH, 6],
  ], [['How do you read the loadings?', T.cross]]],
  ['Reflective constructs', [
    ['Loading', '0.708 or higher. Below 0.40 always delete the question', HIGH, 8],
    ['AVE', '0.50 or higher', HIGH, 8],
    ['Reliability (alpha, ρA, ρc)', '0.70 to 0.90. From 0.60 only in exploratory research. 0.95 or more is too high', MID, 8],
    ['HTMT', 'below 0.85 for different ideas, below 0.90 for ideas that are close', LOW, 8],
    ['Fornell-Larcker', 'the square root of the AVE is higher than all correlations with other constructs', HIGH, 8],
  ], [['What do you do with a low loading?', T.loading], ['What does the reliability mean?', T.rel]]],
  ['Formative constructs', [
    ['Path in the redundancy analysis', '0.708 or higher (0.70 is also used)', HIGH, 9],
    ['VIF of the questions', 'below 3 is fine, from 3 be careful, 5 or more is a real problem', LOW, 9],
    ['p-value of a weight', 'below 0.05: keep the question', LOW, 9],
    ['Loading, if the weight is not significant', '0.50 or higher: keep the question', HIGH, 9],
  ], [['Keep or delete a formative question?', T.weight]]],
  ['Structural model', [
    ['Path', 't above 1.96, or p below 0.05, or zero not in the 95% interval', 'Significant', 10],
    ['R²', '0.75 substantial, 0.50 moderate, 0.25 weak', HIGH, 10],
    ['f²', '0.02 small, 0.15 medium, 0.35 large', HIGH, 10],
    ['f² of a moderation', '0.005 small, 0.01 medium, 0.025 large', HIGH, 11],
    ['Q²predict', 'above 0: better than guessing the mean', HIGH, 10],
    ['RMSE and MAE', 'lower than the simple linear model (LM)', LOW, 10],
    ['BIC', 'the lowest one wins', LOW, 10],
    ['Difference between two groups (MGA)', 'p below 0.05: the paths are really different', '', 12],
  ], [['How much power to predict?', T.predict]]],
  ['NCA', [
    ['Effect size d', '0.1 or more. From 0.3 large, from 0.5 very large', HIGH, 13],
    ['p-value of d', 'below 0.05', LOW, 13],
  ], [['All sizes of d', T.d]]],
];

export function limitsPage({ app, ctx, crumbs }) {
  const byName = (a, b) => a[0].localeCompare(b[0], 'en', { sensitivity: 'base' });
  const tbl = (head, rows, cls = '') => `<div class="imatw imalim ${cls}"><table class="data imat"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
  ctx.setTitle('All limits and words');
  app.innerHTML = `${crumbs('Limits and words')}<div class="imalesson"><h1>All limits and words</h1>
    <p class="lead">Every limit of the course on one page, and the words you need. The test allows no notes, so train them by heart too.</p>
    <div class="imatabs"><button type="button" class="btn primary" id="hide" aria-pressed="false">Hide the limits</button><a class="btn ghost" href="#/ima/cards">Learn them with cards</a></div>
    <p class="muted small" id="hidenote" role="status"></p>
    <div class="imatabs" role="group" aria-label="Go to">${[...GROUPS.map((g) => g[0]), 'Words'].map((t, i) => `<button type="button" class="btn small ghost" data-to="${i}">${t}</button>`).join('')}</div>
    ${GROUPS.map(([t, rows, more = []], i) => `<section class="panel imatext" id="lim${i}"><h2 tabindex="-1">${t}</h2>${tbl(['Number', 'Limit', 'Good is'], rows.map(([n, l0, g, u]) => { const l = l0.replace(/^[a-z]{2}/, (x) => x[0].toUpperCase() + x[1]); return `<tr><td><b>${n}</b><br><small>${link(u)}</small></td><td class="lim" data-l="${l}">${l}</td><td>${g || '–'}</td></tr>`; }).join(''))}${more.map(([s, h]) => `<details class="imalook"><summary>${s}</summary>${h}</details>`).join('')}</section>`).join('')}
    <section class="panel imatext" id="lim${GROUPS.length}"><h2 tabindex="-1">Words</h2>${tbl(['Word', 'What it means'], [...IMA].sort(byName).map(([k, what, u]) => `<tr><td><b>${k}</b><br><small>${link(u)}</small></td><td>${what}</td></tr>`).join(''), 'words')}</section></div>`;
  const $$ = (s) => [...app.querySelectorAll(s)], btn = app.querySelector('#hide'), note = app.querySelector('#hidenote');
  $$('[data-to]').forEach((b) => { b.onclick = () => { const h = app.querySelector(`#lim${b.dataset.to} h2`); h.style.scrollMarginTop = `${(document.querySelector('.top')?.offsetHeight || 0) + 24}px`; h.scrollIntoView({ block: 'start', behavior: calm(ctx) }); h.focus({ preventScroll: true }); }; });
  // hidden: say the limit in your head, then tap to see it
  btn.onclick = () => {
    const on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Show all limits' : 'Hide the limits';
    note.textContent = on ? 'Say the limit in your head first. Then press Show.' : '';
    $$('.lim').forEach((td) => {
      if (!on) { td.textContent = td.dataset.l; return; }
      td.innerHTML = '<button type="button" class="btn small ghost">Show</button>'; const b = td.firstChild; b.setAttribute('aria-label', `Show the limit: ${td.previousElementSibling.querySelector('b').textContent}`);
      b.onclick = () => { td.textContent = td.dataset.l; td.tabIndex = -1; td.focus({ preventScroll: true }); };
    });
    $$('.imalook').forEach((d) => { d.open = false; d.hidden = on; });
  };
}

// ---------- read again: all long explanations of one unit ----------
export function readPage(u, api) {
  const { app, ctx, crumbs, uLink, UNITS, byId, deepText, plain, rest } = api, prev = UNITS[u.n - 2], next = UNITS[u.n], from = 4;
  ctx.setTitle(`Read and learn · ${u.title}`);
  app.innerHTML = `${crumbs(uLink(u), 'Read and learn')}<div class="imalesson"><p class="eyebrow">Unit ${u.n} · ${u.title}</p><h1>Read and learn</h1>
    <p class="lead">All long explanations of this unit. Open the one you want to read again.</p>
    <div id="texts"><p class="muted imawait" role="status">Loading the texts…</p></div>
    <div class="imatabs">${prev && prev.n >= from ? `<a class="btn ghost" href="#/ima/read/${prev.n}">← Unit ${prev.n}</a>` : ''}<a class="btn ghost" href="#/ima/u/${u.n}">Back to the unit</a>${next ? `<a class="btn ghost" href="#/ima/read/${next.n}">Unit ${next.n} →</a>` : ''}</div></div>`;
  const box = app.querySelector('#texts');
  const draw = (D) => {
    const asks = (k) => Object.entries(D.of).filter(([id, keys]) => byId[id] && keys.split(' ')[0] === k).map(([id]) => `<a href="#/ima/q/${id}">${plain(byId[id].title)}</a>`); // the questions with this idea
    box.innerHTML = `<section class="panel imadeep prose">${Object.entries(D.texts).map(([k, [t, h]]) => { const q = asks(k); return `<details data-k="${k}"><summary>${t}</summary>${deepText(h)}${q.length ? `<p class="small"><b>Practise it:</b> ${q.join(' · ')}</p>` : ''}</details>`; }).join('')}</section>`;
    const all = [...box.querySelectorAll('details')], want = all.find((d) => d.dataset.k === rest[2]);
    // the address follows the text that was opened, so a reload or Back from a question opens it again
    all.forEach((d) => { d.addEventListener('toggle', () => { const k = d.open ? d.dataset.k : all.find((x) => x.open)?.dataset.k; if (d.isConnected) history.replaceState(history.state, '', `#/ima/read/${u.n}${k ? `/${k}` : ''}`); }); });
    if (want) { want.open = true; want.style.scrollMarginTop = `${(document.querySelector('.top')?.offsetHeight || 0) + 12}px`; want.scrollIntoView({ block: 'start' }); want.querySelector('summary').focus({ preventScroll: true }); }
  };
  const load = () => import(`./deep/u${u.n}.js`).then((m) => { if (box.isConnected) draw(m.default); }).catch((e) => {
    console.error(e); if (!box.isConnected) return;
    box.innerHTML = '<div class="panel imatext"><p>The texts did not load. Check your internet and try again.</p><button type="button" class="btn small ghost">Try again</button></div>'; box.querySelector('button').onclick = load;
  });
  load();
}

// ---------- my mistakes: what is still wrong, and which units are weak ----------
export function mistakesPage({ app, ctx, crumbs, uLink, UNITS, ITEMS, KIND, S, plain, startRun }) {
  const of = (it) => S.items[it.id], missed = ITEMS.filter((it) => of(it)?.miss), FEW = 3; // below 3 answers a % says nothing
  const units = UNITS.map((u) => { const l = u.items.map(of).filter((p) => p && p.n > 0), n = l.reduce((a, p) => a + p.n, 0), ok = l.reduce((a, p) => a + p.ok, 0); return { u, n, pct: n >= FEW ? Math.round((100 * ok) / n) : null, miss: u.items.filter((it) => of(it)?.miss) }; })
    .filter((x) => x.n || x.miss.length).sort((a, b) => (a.pct ?? 101) - (b.pct ?? 101) || b.miss.length - a.miss.length || a.u.n - b.u.n);
  ctx.setTitle('My mistakes');
  const many = missed.length === 1 ? '1 question' : `${missed.length} questions`;
  app.innerHTML = `${crumbs('My mistakes')}<div class="imalesson"><h1>My mistakes</h1>
    ${missed.length ? `<p class="lead">You still have ${many} to repair. A question leaves this list when you get it right.</p>
    <div class="imatabs"><button type="button" class="btn primary" id="go">${missed.length > 10 ? 'Practise 10 of these' : 'Practise these'} →</button></div>`
    : `<p class="lead">${units.length ? 'No open mistakes. Well done!' : 'There is nothing here yet. Questions you get wrong will come to this page.'}</p>
    <div class="imatabs"><a class="btn primary" href="${units.length ? '#/ima/exam' : '#/ima'}">${units.length ? 'Try a mock exam' : 'Start practising'} →</a></div>`}
    ${units.length ? `<section class="panel imatext"><h2>Your units, the weakest first</h2><div class="imatw imalim"><table class="data imat"><thead><tr><th scope="col">Unit</th><th scope="col">Right answers</th><th scope="col">To repair</th></tr></thead><tbody>${units.map(({ u, n, pct, miss }) => `<tr><td>${uLink(u)}<br>${u.title}</td><td>${pct === null ? 'Too few answers' : `<b>${pct}%</b> of ${n}`}</td><td>${miss.length || '–'}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
    ${units.filter((x) => x.miss.length).map(({ u, miss }) => `<h2>Unit ${u.n}: ${u.title}</h2><div class="exlist">${miss.map((it) => `<a class="exrow" href="#/ima/q/${it.id}"><span class="extitle">${plain(it.title)}<span class="exch">${KIND[it.kind]}</span></span><span class="exstat">try again →</span></a>`).join('')}</div>`).join('')}</div>`;
  const go = app.querySelector('#go'); if (go) go.onclick = () => startRun('My mistakes', missed, 10, '#/ima/mistakes');
}
