// The three practice programs on the screen. They look like the real ones where it helps to find things again later
// (names of menus, tables and buttons), and they never pretend to be the real programs.
import { esc } from '../../core.js';
import { calc, num } from '../kit.js';
import { R, read, fmtNums } from './rlang.js';
import { Spss, FUNCTIONS, nameError } from './spss.js';
import { inR, inSpss } from './translate.js';
import { project, tablesOf, cellOf, wayTo, placesOf, CALCS } from './pls.js';

await new Promise((ok) => {
  if (document.getElementById('toolsCss')) return ok();
  const l = document.createElement('link'); l.id = 'toolsCss'; l.rel = 'stylesheet'; l.href = 'css/ima-tools.css'; l.onload = l.onerror = ok; setTimeout(ok, 2000); document.head.appendChild(l);
});

const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), text = (x) => (typeof x === 'string' ? x : '');
const btn = (a, t, cls = '', title = '') => `<button type="button" class="btn small ${cls || 'ghost'}" data-a="${a}"${title ? ` title="${title}"` : ''}>${t}</button>`;
const frame = (name, tools, body, foot, menu = '') => `<div class="pgwin"><div class="pgtop"><b>${name}</b><span class="muted small">practice version</span>${menu}<div class="pgtools">${tools}</div></div>${body}</div><p class="muted small">${foot}</p>`;
// a number the student can click, to take it as the answer
const nb = (v, s) => `<button type="button" class="pgn" data-v="${v}" title="Click, then press ← number next to the answer box">${esc(s)}</button>`;
const close = (a, b) => typeof a === 'number' && Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));

// what all three have: clicking a number marks it, and "← number" puts it in the answer box
function picker(el, put, last, say) {
  let pick = null;
  const mark = (b) => { el.querySelectorAll('.pgn.on').forEach((x) => x.classList.remove('on')); pick = b; b?.classList.add('on'); };
  el.addEventListener('click', (ev) => { const b = ev.target.closest('.pgn'); if (b) mark(b); });
  return { mark, take: () => { const b = pick?.isConnected && pick.offsetParent ? pick : last(); if (b) { mark(b); put(+b.dataset.v, b); } else say('First click the number you want to use.'); } };
}
// how much of the window the bottom bar covers
const barHeight = () => { const b = document.getElementById('fbbar'); return b && getComputedStyle(b).position !== 'static' ? b.offsetHeight : 0; };
// the right value, but with fewer decimals (2 or more)
const rounded = (a, b) => typeof a === 'number' && a !== 0 && [2, 3, 4, 5, 6].some((d) => Math.abs(a - +a.toFixed(d)) < 1e-12 && Math.abs(a - b) <= 0.5 * 10 ** -d + 1e-12);
// brackets around each part of a line that has + or -: the lines that then give one of the numbers in want: [line, is a power next to the new brackets]. ev(text) → number
function brackets(src, ev, want) {
  const t = [...src.matchAll(/\d+\.?\d*|[A-Za-z_][\w.]*|\*\*|[-+*/^(),]/g)].map((m) => [m[0], m.index, m.index + m[0].length]), out = new Map(); if (t.length > 40) return [];
  for (let i = 0; i < t.length; i++) for (let j = i + 2, sign = false; j < t.length; j++) {
    let deep = 0; if (/^[-+]$/.test(t[j - 1][0])) sign = true; if (!sign || t.slice(i, j + 1).some(([x]) => (deep += x === '(' ? 1 : x === ')' ? -1 : 0) < 0) || deep) continue;
    const s = `${src.slice(0, t[i][1])}(${src.slice(t[i][1], t[j][2])})${src.slice(t[j][2])}`; let v; try { v = ev(s); } catch (_) { continue; } if (want.some((w) => close(v, w))) out.set(s, /(\*\*|\^)\s*$/.test(src.slice(0, t[i][1])) || /^\s*(\*\*|\^)/.test(src.slice(t[j][2])));
  }
  return [...out];
}
// the steps of the question against the numbers the student has made. names → value. parts: the smaller calculations inside the lines.
// mend = { lines: [{ n, s, v }] the calculations as the student wrote them, ev, put(n, s): such a line in the language of the program }
function compare(q, made, data, codes, word, parts, mend) {
  const wrong = data.find(([n, v]) => made.has(n) && !close(made.get(n), v));
  if (wrong) return `<p><b>Look at ${esc(wrong[0])}:</b> you have ${num(made.get(wrong[0]))}, but the question says ${num(wrong[1])}.</p>`;
  const given = new Set(data.map((d) => d[0])), mine = [...made].filter(([n]) => !given.has(n)), end = q.steps.length - 1;
  const line = (t) => `<code>${esc(t.length > 70 ? `${t.slice(0, 68)}…` : t)}</code>`;
  const at = q.steps.map((s, i) => {
    const is = (v) => close(v, s.v) || (i === end && close(v, q.value)), a = mine.find(([, v]) => is(v)); if (a) return { n: `<b>${esc(a[0])}</b>`, v: a[1] };
    const o = mine.find(([, v]) => rounded(v, s.v)); if (o) return { n: `<b>${esc(o[0])}</b>`, v: o[1], short: true };
    const p = parts.find((x) => is(x.v)); return p ? { n: line(p.s), v: p.v, inside: !(p.whole && !p.n) } : null;
  });
  const ticks = () => at.map((x, i) => (x ? `<p>✓ Step ${i + 1} is right (${x.n}).${x.short ? ' You rounded here. Round only at the end.' : ''}</p>` : '')).join('');
  if (!at[end]) { // are only the brackets missing? Said only when exactly one place gives the right number
    const want = [q.steps[at.findIndex((x) => !x)].v, q.steps[end].v, q.value];
    for (const l of mend.lines) {
      if (!/[-+]/.test(l.s)) continue; const fix = brackets(l.s, mend.ev, q.steps.some((s) => close(l.v, s.v)) ? want.slice(1) : want); if (fix.length !== 1) continue; // 1 / 1 - r2 gives the number of step 1 by chance: then only the end counts
      return `${q.steps.some((s) => close(l.v, s.v)) ? '' : ticks()}<p><b>Brackets are missing.</b> ${word.slice(3)} does ${fix[0][1] ? 'the power' : 'times and divide'} before plus and minus. Write:</p><p><code>${esc(mend.put(l.n, fix[0][0]))}</code></p>`;
    }
  }
  if (!mine.length && !at.some(Boolean)) return `<p>I do not see a calculation yet. Press <b>Paste the data</b> and start with step 1: ${q.steps[0].t}</p><p>${word}: <code>${esc(codes[0])}</code></p>`;
  const z = at[end];
  if (z?.inside) return `<p>The right answer is already in your line: ${z.n}. But the line goes on after it. Use only this part.</p>`;
  if (z) return `<p>Your calculation is right. The answer is in ${z.n}. ${q.up && !close(z.v, q.value) ? 'Round it up to the next whole number.' : z.short ? 'But you rounded it. Take the full number and round only at the end.' : 'Click its number and press <b>← number</b>.'}</p>`;
  const k = at.findIndex((x) => !x);
  return `${ticks()}<p><b>Look at step ${k + 1}:</b> ${q.steps[k].t}</p><p>I do not find its result (${num(q.steps[k].v)}) in your work. ${word}: <code>${esc(codes[k])}</code></p>`;
}

// ---------- an editor with coloured words, for R and SPSS ----------
const paint = (src, lang) => esc(src).replace(lang === 'r' ? /(#[^\n]*)|(&quot;[^\n]*?&quot;)|(&lt;-|-&gt;)|([A-Za-z.][\w.]*)(?=\()|(\b\d+\.?\d*\b)/g : /(^\*[^\n]*)|(&quot;[^\n]*?&quot;)|(^\s*[A-Z]{3,}\b|\/[A-Z]+)|([A-Za-z]+)(?=\()|(\b\d+\.?\d*\b)/gim, (m, c, s, a, f, n) => `<i class="${c ? 'c' : s ? 's' : a ? 'a' : f ? 'f' : n ? 'n' : ''}">${m}</i>`);
const editorHTML = (label) => `<div class="pged"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${label}"></textarea></div>`;
function editor(el, lang, value, onChange, onRun) {
  const ta = el.querySelector('textarea'), pre = el.querySelector('pre'), draw = () => { pre.innerHTML = `${paint(ta.value, lang)}\n`; }, sync = () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; };
  const set = (v) => { ta.value = v; draw(); sync(); onChange(v); };
  ta.value = value; draw(); ta.addEventListener('input', () => { draw(); onChange(ta.value); }); ta.addEventListener('scroll', sync);
  ta.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); ev.stopPropagation(); onRun(); } });
  return { ta, set, add: (t) => set(`${ta.value.replace(/\s+$/, '')}${ta.value.trim() ? '\n' : ''}${t}\n`) };
}

// ---------- RStudio ----------
const RWORDS = [['x <- 5', 'saves 5 under the name x'], ['c(1, 2, 3)', 'puts numbers together'], ['sum(x)', 'adds them up'], ['mean(x)', 'the mean'], ['sd(x)', 'standard deviation'], ['var(x)', 'variance'], ['length(x)', 'how many numbers'], ['sqrt(x)', 'square root'], ['x^2', 'x squared'], ['x[2]', 'the second number of x'], ['ceiling(x)', 'rounds up to a whole number'], ['round(x, 3)', '3 decimals']];
function rstudio({ el, q, st, keep, put, undo }) {
  const S = st.r = obj(st.r), T = inR(q); let M = new R(), hist = [], hi = 0;
  S.script = text(S.script); S.log = Array.isArray(S.log) ? S.log.filter((x) => typeof x === 'string').slice(-60) : [];
  el.innerHTML = frame('RStudio', btn('paste', 'Paste the data', '', 'Writes the numbers of the question into your script') + btn('clear', 'Clear'),
    `<div class="pgr"><section class="pgsrc"><div class="pgbar"><span>Script</span><div>${btn('run', 'Run', '', 'Run this line, or the lines you have marked (Ctrl + Enter)')}${btn('all', 'Run all', 'primary')}</div></div>${editorHTML('R script')}</section>
    <section class="pgcon"><div class="pgbar"><span>Console</span></div><div class="pgout" role="log" aria-label="Console" tabindex="0"></div><label class="pgin"><span aria-hidden="true">&gt;</span><input spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Type one line of R and press Enter"></label></section>
    <section class="pgenv"><div class="pgbar"><span>Environment</span></div><div class="pgvals"></div><details><summary>Useful words in R</summary><dl>${RWORDS.map(([a, b]) => `<dt><code>${esc(a)}</code></dt><dd>${b}</dd>`).join('')}</dl></details></section></div>`,
    'Write your steps in the script and press <b>Run all</b>. Then click the number with your result and press <b>← number</b> next to the answer box.');
  const $ = (s) => el.querySelector(s), out = $('.pgout'), inp = $('.pgin input');
  const say = (s) => { out.insertAdjacentHTML('beforeend', `<div class="tip">${esc(s)}</div>`); out.scrollTop = 1e6; };
  // without a click: the result of the last line that ran, never an older number and never a number of the question
  const newest = () => { const v = M.last?.t === 'num' && M.last.v.length === 1 ? M.last.v[0] : null; if (v === null || T.data.some((d) => d.startsWith(`${M.lastName} <-`))) return null; return [...(M.lastName ? $(`.pgvals [data-n="${CSS.escape(M.lastName)}"]`) : out)?.querySelectorAll('.pgn') || []].filter((b) => +b.dataset.v === v).pop(); };
  const P = picker(el, put, newest, say);
  const env = () => {
    $('.pgvals').innerHTML = M.env.size ? `<table>${[...M.env].map(([n, x]) => { const s = x.t === 'num' ? fmtNums(x.v) : x.v.map(String); return `<tr data-n="${esc(n)}"><td>${esc(n)}</td><td>${x.v.length > 1 ? `<span class="muted">num [1:${x.v.length}]</span> ` : ''}${s.slice(0, 8).map((t, i) => (x.t === 'num' && typeof x.v[i] === 'number' ? nb(x.v[i], t) : esc(t))).join(' ')}${s.length > 8 ? ' …' : ''}</td></tr>`; }).join('')}</table>` : '<p class="muted small">Empty. Names you make with &lt;- appear here.</p>';
  };
  const run = (src, quiet) => {
    if (!src.trim()) return;
    const L = M.run(src); if (!quiet) { S.log.push(src); S.log = S.log.slice(-60); keep(); }
    out.insertAdjacentHTML('beforeend', L.map((l) => (l.k === 'in' ? `<div class="in">${l.more ? '+' : '&gt;'} ${esc(l.s)}</div>` : l.k === 'out' ? `<div>${l.parts.map((p) => (typeof p.v === 'number' ? nb(p.v, p.s) : esc(p.s))).join('')}</div>` : `<div class="${l.k}">${esc(l.s)}</div>`)).join(''));
    while (out.children.length > 300) out.firstChild.remove();
    env(); out.scrollTop = 1e6; if (quiet) return;
    P.mark(null); // a new result: the number clicked before is old
    const b = out.getBoundingClientRect(); if (b.top > innerHeight - barHeight() - 70 || b.bottom < 130) out.scrollIntoView({ block: 'nearest' });
  };
  const line = () => { // the marked text, or the whole statement at the cursor (it may go over several lines); then the cursor goes to the next line
    const { ta } = E, a = ta.selectionStart, b = ta.selectionEnd, v = ta.value; if (a !== b) return run(v.slice(a, b));
    const start = (i) => v.lastIndexOf('\n', i - 1) + 1, stop = (i) => { const e = v.indexOf('\n', i); return e < 0 ? v.length : e; };
    let s = start(a), e = stop(a);
    while (e < v.length && !/^\s*[^#\s]/.test(v.slice(s, e))) { s = e + 1; e = stop(s); } // empty lines and comments: go to the next line of code
    const x = read(v).list.find((l) => start(l.at) <= s && l.end > s); if (x) { s = start(x.at); e = stop(x.end); }
    const t = v.slice(s, e), n = Math.min(v.length, e + 1); if (!t.trim()) return say('There is no line to run here. Write one, or put the cursor on a line.');
    run(t); ta.focus({ preventScroll: true }); ta.setSelectionRange(n, n);
  };
  const E = editor($('.pged'), 'r', S.script, (v) => { S.script = v; keep(); }, line);
  const act = {
    run: line, all: () => { if (!E.ta.value.trim()) return say('The script is empty. Press "Paste the data" to start.'); run(E.ta.value); },
    paste: () => { const miss = T.data.filter((d) => !E.ta.value.includes(d)); if (miss.length) E.set(`# The numbers of the question\n${miss.join('\n')}\n\n${E.ta.value.replace(/^\s+/, '')}`); run(T.data.join('\n')); E.ta.focus({ preventScroll: true }); E.ta.setSelectionRange(E.ta.value.length, E.ta.value.length); },
    clear: () => {
      const was = { script: S.script, log: S.log }, fill = (o) => { M = new R(); S.log = o.log; E.set(o.script); out.innerHTML = ''; hist = []; hi = 0; o.log.forEach((c) => run(c, true)); env(); P.mark(null); keep(); };
      fill({ script: '', log: [] }); if (was.script.trim() || was.log.length) undo?.('RStudio is empty now.', () => { if (el.isConnected) fill(was); });
    },
  };
  el.addEventListener('click', (ev) => { const a = ev.target.closest('[data-a]'); if (a) act[a.dataset.a]?.(); });
  inp.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') { const v = inp.value; inp.value = ''; if (v.trim()) { hist.push(v); run(v); } hi = hist.length; } else if (ev.key === 'ArrowUp' && hi > 0) { ev.preventDefault(); inp.value = hist[--hi]; } else if (ev.key === 'ArrowDown' && hi < hist.length) { ev.preventDefault(); inp.value = hist[++hi] || ''; } else if (ev.key === 'l' && ev.ctrlKey) { ev.preventDefault(); out.innerHTML = ''; }
  });
  S.log.forEach((c) => run(c, true)); env();
  const N = T.N, data = N.rows.flatMap((r) => (r.vec ? [] : r.each.map((n, i) => [n, +r.vals[i]])));
  return { take: P.take, valueOf: (n) => { const x = M.env.get(n); return x?.t === 'num' && x.v.length === 1 ? x.v[0] : undefined; },
    explain: () => {
      const vec = N.rows.find((r) => r.vec && M.env.has(r.vec) && (M.env.get(r.vec).v.length !== r.vals.length || M.env.get(r.vec).v.some((v, i) => !close(v, +r.vals[i]))));
      if (vec) return `<p><b>Look at ${esc(vec.vec)}:</b> the question says ${vec.vals.join(', ')}. You have ${fmtNums(M.env.get(vec.vec).v).join(', ')}.</p>`;
      const made = new Map([...M.env].filter(([, x]) => x.t === 'num' && x.v.length === 1).map(([n, x]) => [n, x.v[0]])), parts = [...M.parts].flatMap(([n, l]) => l.map((x, i) => ({ ...x, n, whole: i === l.length - 1 })));
      const done = [...made.values(), ...parts.filter((x) => x.whole && !x.n).map((x) => x.v)].some((v) => close(v, q.value));
      if (M.stopped && !done) return `<p><b>Your script stopped at this line:</b> <code>${esc(M.stopped.slice(0, 200))}</code></p><p>The console shows why. Repair this line first, then press <b>Run all</b>.</p>`;
      const C = new R(); C.env = new Map(M.env); // a copy: the work of the student stays as it is
      return compare(q, made, data, T.code, 'In R', parts, { lines: parts.filter((x) => x.whole), put: (n, s) => (n ? `${n} <- ${s}` : s),
        ev: (s) => { const { list, err } = read(s), v = err || list.length !== 1 ? null : C.ev(list[0].e); return v?.t === 'num' && v.v.length === 1 ? v.v[0] : null; } });
    } };
}

// ---------- SPSS ----------
const MENU = {
  Transform: [['compute', 'Compute Variable…']],
  Analyze: [['desc', 'Descriptive Statistics → Descriptives…'], ['freq', 'Descriptive Statistics → Frequencies…'], ['reg', 'Regression → Linear…'], ['fac', 'Dimension Reduction → Factor…'], ['rel', 'Scale → Reliability Analysis…']],
};
const NEEDS = { reg: ['Linear Regression', 'the coefficients, their t-values, R² and VIF'], fac: ['Factor Analysis', 'eigenvalues, loadings and communalities'], rel: ['Reliability Analysis', "Cronbach's alpha"] };
const OUTMAX = 60;
function spss({ el, q, st, keep, put, undo }) {
  const S = st.spss = obj(st.spss), T = inSpss(q), D = new Spss(S); let out = [], view = 'data', cur = [0, 0], dlg = null, opener = null;
  S.syn = text(S.syn); S.cmp = [text(S.cmp?.[0]), text(S.cmp?.[1])]; S.log = Array.isArray(S.log) ? S.log.filter((x) => typeof x === 'string').slice(-60) : [];
  const TABS = [['data', 'Data View'], ['vars', 'Variable View'], ['syn', 'Syntax'], ['out', 'Output']];
  el.innerHTML = frame('SPSS Statistics', btn('paste', 'Paste the data', '', 'Fills the numbers of the question into the Data View') + btn('clear', 'Clear'),
    `<div class="pgmenu" role="group" aria-label="Menus">${Object.keys(MENU).map((m) => `<div><button type="button" data-menu="${m}" aria-expanded="false">${m}</button><div class="pgdrop hidden">${MENU[m].map(([a, t]) => `<button type="button" data-a="${a}">${t}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="pgdlg hidden"></div><div class="pgbody"></div><div class="pgtabs"><div role="tablist" aria-label="Views">${TABS.map(([k, t]) => `<button type="button" role="tab" data-tab="${k}">${t}</button>`).join('')}</div><span class="pgstat" role="status"></span></div>`,
    T.raw ? 'All answers stand in one column. Use <b>Analyze → Descriptive Statistics → Descriptives</b>. Then click the number in the table and press <b>← number</b> next to the answer box.'
      : 'Every number has its own column. Use <b>Transform → Compute Variable</b>, or write commands in <b>Syntax</b>. The table shows few decimals: click a cell to see the full number. Then press <b>← number</b> next to the answer box.');
  const $ = (s) => el.querySelector(s), body = $('.pgbody'), box = $('.pgdlg'), stat = (t) => { $('.pgstat').textContent = t; };
  const P = picker(el, put, () => { if (view === 'data') return body.querySelector('td.cur .pgn'); if (view === 'out') { const l = [...body.querySelectorAll('table')].pop()?.querySelectorAll('.pgn'); return l?.length === 1 ? l[0] : null; } return null; }, // a table has many numbers: the student must choose
    (t) => stat(D.wait.length ? 'The result is not calculated yet. Write EXECUTE. in Syntax and run it.' : t));
  const store = () => { S.vars = D.vars; S.rows = D.rows; keep(); };
  const f = (v, d) => (v === null || v === undefined ? '.' : (+v).toFixed(d));
  const rest = (t = '') => stat(D.wait.length ? 'Transformations pending: run EXECUTE.' : t);
  const land = () => (view === 'out' ? body.querySelector('.pgouts') : view === 'data' ? body.querySelector('td.cur') : null)?.focus({ preventScroll: true }); // after a command the keyboard goes on at the result

  const dataView = () => {
    const C = D.vars.length + Math.max(1, 5 - D.vars.length), Rn = Math.max(6, D.rows.length + 2), v = D.rows[cur[0]]?.[cur[1]], name = D.vars[cur[1]]?.name, was = body.querySelector('.pggrid')?.scrollLeft || 0;
    body.innerHTML = `<div class="pgcell"><span>${cur[0] + 1} : ${name ? esc(name) : 'new'}</span><input inputmode="decimal" aria-label="Value of the selected cell" value="${v === null || v === undefined ? '' : +v.toPrecision(10)}"></div>
      <div class="pggrid"><table><thead><tr><th></th>${Array.from({ length: C }, (_, c) => `<th scope="col" class="${D.vars[c] ? '' : 'no'}">${D.vars[c] ? esc(D.vars[c].name) : 'var'}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: Rn }, (_, r) => `<tr><th scope="row" class="${r < D.rows.length ? '' : 'no'}">${r + 1}</th>${Array.from({ length: C }, (_, c) => { const x = D.rows[r]?.[c], on = r === cur[0] && c === cur[1]; return `<td data-r="${r}" data-c="${c}" class="${on ? 'cur' : ''}" tabindex="${on ? 0 : -1}">${x === undefined ? '' : x === null ? '.' : `<span class="pgn" data-v="${x}">${f(x, D.vars[c].dec)}</span>`}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`;
    const ed = $('.pgcell input'), shown = ed.value, [R0, C0] = cur, move = (r, c, focus) => { cur = [Math.max(0, Math.min(Rn - 1, r)), Math.max(0, Math.min(C - 1, c))]; dataView(); const td = body.querySelector('td.cur'); if (focus) td.focus({ preventScroll: false }); };
    const write = () => {
      if (ed.value === shown) return true;
      const t = ed.value.trim().replace(',', '.'), v2 = t === '' || t === '.' ? null : +t; if (v2 !== null && !isFinite(v2)) { stat('Type a number here. Names of variables go in the Variable View.'); return false; }
      if (v2 === (D.rows[R0]?.[C0] ?? null)) return true;
      D.flush(); while (D.vars.length <= C0) { let k = 1; while (D.at(`VAR${String(k).padStart(5, '0')}`) >= 0) k++; D.add(`VAR${String(k).padStart(5, '0')}`); }
      while (D.rows.length <= R0) D.rows.push(D.vars.map(() => null)); D.rows[R0][C0] = v2; store(); return true;
    };
    ed.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); if (write()) move(cur[0] + 1, cur[1], true); } if (ev.key === 'Escape') dataView(); });
    ed.addEventListener('change', () => { if (body.contains(ed) && write()) setTimeout(() => view === 'data' && !body.contains(document.activeElement) && dataView()); });
    body.querySelectorAll('td').forEach((td) => { td.onclick = () => move(+td.dataset.r, +td.dataset.c, true); td.ondblclick = () => { $('.pgcell input').focus(); }; });
    body.querySelector('table').onkeydown = (ev) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return; const a = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Enter: [1, 0] }[ev.key];
      if (a) { ev.preventDefault(); move(cur[0] + a[0], cur[1] + a[1], true); } else if (/^[-\d.,]$/.test(ev.key)) { ev.preventDefault(); const e2 = $('.pgcell input'); e2.focus(); e2.value = ev.key; } else if (ev.key === 'Delete' || ev.key === 'Backspace') { ev.preventDefault(); $('.pgcell input').value = ''; write(); dataView(); body.querySelector('td.cur').focus(); }
    };
    const on = body.querySelector('td.cur .pgn'), g = body.querySelector('.pggrid'), td = body.querySelector('td.cur'), side = body.querySelector('tbody th').offsetWidth; P.mark(on);
    g.scrollLeft = Math.max(Math.min(was, td.offsetLeft - side), td.offsetLeft + td.offsetWidth - g.clientWidth + 2); // the chosen cell is always on the screen
  };
  const varView = () => {
    body.innerHTML = D.vars.length ? `<div class="pggrid"><table class="pgvar"><thead><tr><th></th><th>Name</th><th>Type</th><th>Decimals</th><th>Label</th></tr></thead><tbody>${D.vars.map((v, i) => `<tr><th scope="row">${i + 1}</th><td><input data-i="${i}" data-k="name" value="${esc(v.name)}" aria-label="Name of variable ${i + 1}"></td><td>Numeric</td><td><input type="number" min="0" max="8" data-i="${i}" data-k="dec" value="${v.dec}" aria-label="Decimals of ${esc(v.name)}"></td><td><input data-i="${i}" data-k="label" value="${esc(v.label)}" aria-label="Label of ${esc(v.name)}"></td></tr>`).join('')}</tbody></table></div><p class="muted small pgnote">Decimals only changes what you see. SPSS always calculates with the full number.</p>` : '<p class="muted small pgnote">There are no variables yet. Press <b>Paste the data</b>.</p>';
    body.querySelectorAll('input').forEach((x) => { x.onchange = () => { const v = D.vars[+x.dataset.i], k = x.dataset.k; if (k === 'name') { const bad = nameError(x.value.trim()) || (D.vars.some((o) => o !== v && o.name.toLowerCase() === x.value.trim().toLowerCase()) ? 'There is already a variable with this name.' : ''); if (bad) { stat(bad); x.value = v.name; return; } D.flush(); const was = v.name; v.name = x.value.trim(); if (v.name !== was) S.log = [...S.log, `RENAME VARIABLES (${was} = ${v.name}).`].slice(-60); } else if (k === 'dec') { v.dec = Math.min(8, Math.max(0, Math.trunc(+x.value) || 0)); x.value = v.dec; } else v.label = x.value; stat(''); store(); }; });
  };
  const table = (t) => `<table class="pgpiv"><caption>${esc(t.t)}</caption><thead><tr><th></th>${t.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${!c ? '' : c.v === null ? '.' : nb(c.v, f(c.v, c.d))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const outView = () => { body.innerHTML = `<div class="pgout pgouts" tabindex="0" aria-label="Output">${out.length ? out.map((o) => (o.log ? `<pre class="log">${esc(o.log)}</pre>` : o.err ? `<pre class="err">${esc(o.err)}</pre>${o.tip ? `<div class="tip">${esc(o.tip)}</div>` : ''}` : o.tip ? `<div class="tip">${esc(o.tip)}</div>` : table(o))).join('') : '<p class="muted small">Nothing here yet. Tables from the Analyze menu and messages appear here.</p>'}</div>`; body.firstChild.scrollTop = 1e6; };
  const synView = () => {
    body.innerHTML = `<div class="pgbar"><span>Every command ends with a period (.)</span><div>${btn('runsel', 'Run line', '', 'Runs the command of the cursor, or what you have marked (Ctrl + Enter)')}${btn('runall', 'Run all', 'primary')}</div></div>${editorHTML('SPSS syntax')}`;
    const sel = () => { const { ta } = E, v = ta.value; if (ta.selectionStart !== ta.selectionEnd) return exec(v.slice(ta.selectionStart, ta.selectionEnd)); let at = 0; for (const c of v.match(/[^]*?\.[ \t]*\n|[^]+$/g) || []) { if (ta.selectionStart <= at + c.length - (c.endsWith('\n') ? 1 : 0)) return exec(c); at += c.length; } stat('Put the cursor on a command first.'); };
    const E = editor($('.pged'), 's', S.syn, (v) => { S.syn = v; keep(); }, sel); synView.sel = sel;
  };
  const show = (v) => { view = v; el.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === v)); P.mark(null); ({ data: dataView, vars: varView, syn: synView, out: outView })[v](); };
  const exec = (src) => {
    if (!src.trim()) return stat('There is nothing to run yet.');
    const had = el.contains(document.activeElement), r = D.run(src); out = [...out, ...r].slice(-OUTMAX); if (!r.some((x) => x.err)) S.log = [...S.log, src.trim()].slice(-60); store();
    const said = r.some((x) => x.err || x.t || x.tip), i = D.new ? D.at(D.new) : -1;
    if (said) show('out'); else { if (i >= 0) cur = [0, i]; if (i >= 0 || view === 'data') show('data'); }
    const n = D.new && D.vars[i]?.name, v = D.rows[0]?.[i]; if (had) land();
    if (r.some((x) => x.err)) stat('Error: see the Output.'); else rest(n ? `${n} ${v === null || v === undefined ? 'has no value.' : `= ${num(v)}`}` : r.some((x) => x.t) ? 'The table is in the Output.' : ''); return !r.some((x) => x.err);
  };

  // ---- the windows of the menus ----
  const shut = () => { const back = box.contains(document.activeElement); dlg = null; box.classList.add('hidden'); box.innerHTML = ''; if (back) opener?.focus({ preventScroll: true }); };
  const openDlg = (name, html, wire) => { dlg = name; box.innerHTML = html; box.classList.remove('hidden'); wire?.(); box.querySelector('input,textarea,select,button')?.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest' }); const f = box.querySelector('.pgfeet'); f.style.scrollMarginBottom = `${barHeight() + 10}px`; f.scrollIntoView({ block: 'nearest' }); }; // OK must not hide under the bottom bar
  const names = () => D.vars.map((v) => `<button type="button" data-ins="${esc(v.name)}">${esc(v.name)}</button>`).join('') || '<span class="muted small">No variables yet. Press Paste the data.</span>';
  const feet = `<div class="pgfeet">${btn('dok', 'OK', 'primary')}${btn('dpaste', 'Paste', '', 'Writes the command into Syntax and does not run it')}${btn('dcancel', 'Cancel')}</div>`;
  let make = null; // the command of the open window
  const compute = () => openDlg('compute', `<h4>Compute Variable</h4><div class="pgcomp"><label>Target Variable<input class="tv" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="e.g. step1"></label><span aria-hidden="true">=</span><label>Numeric Expression<textarea class="ne" rows="2" spellcheck="false" autocapitalize="off"></textarea></label></div>
      <div class="pgins"><div><small>Variables</small>${names()}</div><div><small>Signs</small>${['+', '-', '*', '/', '**', '(', ')'].map((k) => `<button type="button" data-ins="${k}">${k}</button>`).join('')}</div><div><small>Functions</small>${FUNCTIONS.map(([x, t]) => `<button type="button" data-ins="${x}" title="${t}">${x.replace('( )', '')}</button>`).join('')}</div></div><p class="pgerr" role="alert"></p>${feet.replace('</div>', `${btn('dreset', 'Reset', '', 'Empties both fields')}</div>`)}`, () => {
    const ne = box.querySelector('.ne'), tv = box.querySelector('.tv'), err = box.querySelector('.pgerr'); [tv.value, ne.value] = S.cmp; tv.select(); // like SPSS: the last entry is still there
    tv.onkeydown = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); ne.focus(); } };
    box.querySelectorAll('[data-ins]').forEach((b) => { b.onmousedown = (ev) => ev.preventDefault(); b.onclick = () => { const x = b.dataset.ins, a = ne.selectionStart, e = ne.selectionEnd, pad = /^(\+|-|\*|\/)$/.test(x) ? ` ${x} ` : x.replace('( )', '()'); ne.setRangeText(pad, a, e, 'end'); if (/\( \)$/.test(x)) ne.setSelectionRange(ne.selectionEnd - 1, ne.selectionEnd - 1); ne.focus(); }; });
    make = () => { const t = tv.value.trim(), e = ne.value.trim().replace(/\s*\n\s*/g, ' ').replace(/\.$/, ''), bad = !t ? 'Give the new variable a name under Target Variable.' : nameError(t) || (!e ? 'Write the calculation under Numeric Expression.' : /^=/.test(e) ? 'Leave out the = sign here. SPSS puts it in for you.' : ''); if (bad) { err.textContent = bad; return null; } S.cmp = [t, e]; keep(); return `COMPUTE ${t} = ${e}.\nEXECUTE.`; };
    make.try = (c) => { const r = new Spss({ vars: D.vars, rows: D.rows }).run(c).find((x) => x.err); if (r) err.textContent = r.tip || r.err; return !r; };
  });
  const pickVars = (title, cmd, stats) => openDlg(title, `<h4>${title}</h4><div class="pgpick"><fieldset><legend>Variable(s)</legend>${D.vars.map((v, i) => `<label><input type="checkbox" name="v" value="${esc(v.name)}" ${D.vars.length === 1 ? 'checked' : ''}> ${esc(v.name)}</label>`).join('') || '<span class="muted small">No variables yet. Press Paste the data.</span>'}</fieldset><fieldset><legend>${cmd === 'FREQUENCIES' ? 'Statistics' : 'Options'}</legend>${stats.map(([k, t, on]) => `<label><input type="checkbox" name="s" value="${k}" ${on ? 'checked' : ''}> ${t}</label>`).join('')}</fieldset></div><p class="pgerr" role="alert"></p>${feet}`, () => {
    make = () => { const g = (n) => [...box.querySelectorAll(`[name=${n}]:checked`)].map((x) => x.value), v = g('v'), s = g('s'); if (!v.length) { box.querySelector('.pgerr').textContent = 'Pick at least one variable.'; return null; } return `${cmd} VARIABLES=${v.join(' ')}${s.length ? `\n  /STATISTICS=${s.join(' ')}` : ''}.`; };
    make.try = () => true;
  });
  const act = {
    paste: () => {
      // a column that got another name comes back: the file for the real SPSS then needs a line that makes it again
      const back = T.vars.filter(([n, ...v]) => v.length === 1 && D.at(n) < 0 && S.log.some((c) => c.startsWith(`RENAME VARIABLES (${n} = `))).map(([n, v]) => `COMPUTE ${n} = ${v}.`); if (back.length) S.log = [...S.log, ...back].slice(-60);
      D.load(T.vars); out.push({ log: '* The numbers of the question are in the Data View.' }); cur = [0, 0]; store(); show('data'); rest(`Data pasted: ${T.vars.length} ${T.vars.length === 1 ? 'variable' : 'variables'}.`); if (dlg === 'compute') { const a = box.querySelector('.tv').value, b = box.querySelector('.ne').value; compute(); box.querySelector('.tv').value = a; box.querySelector('.ne').value = b; } },
    clear: () => {
      D.flush(); const was = { vars: D.vars, rows: D.rows, out, syn: S.syn, log: S.log, cmp: S.cmp }, fill = (o) => { D.vars = o.vars; D.rows = o.rows; D.wait = []; D.parts.clear(); out = o.out; S.syn = o.syn; S.log = o.log; S.cmp = o.cmp; cur = [0, 0]; shut(); store(); show('data'); stat(''); };
      fill({ vars: [], rows: [], out: [], syn: '', log: [], cmp: ['', ''] }); if (was.vars.length || was.syn.trim() || was.out.length) undo?.('SPSS is empty now.', () => { if (el.isConnected) fill(was); });
    },
    dreset: () => { S.cmp = ['', '']; keep(); box.querySelector('.ne').value = ''; const t = box.querySelector('.tv'); t.value = ''; t.focus(); box.querySelector('.pgerr').textContent = ''; },
    compute, desc: () => pickVars('Descriptives', 'DESCRIPTIVES', [['MEAN', 'Mean', 1], ['STDDEV', 'Std. deviation', 1], ['VARIANCE', 'Variance'], ['MIN', 'Minimum', 1], ['MAX', 'Maximum', 1], ['SUM', 'Sum']]), freq: () => pickVars('Frequencies', 'FREQUENCIES', [['MEAN', 'Mean'], ['MEDIAN', 'Median'], ['STDDEV', 'Std. deviation'], ['VARIANCE', 'Variance'], ['MINIMUM', 'Minimum'], ['MAXIMUM', 'Maximum']]),
    dok: () => { const c = make?.(); if (c && make.try(c)) { shut(); exec(c); } }, dpaste: () => { const c = make?.(); if (c) { S.syn = `${S.syn.replace(/\s+$/, '')}${S.syn.trim() ? '\n' : ''}${c}\n`; keep(); shut(); show('syn'); } }, dcancel: shut,
    runall: () => exec(S.syn), runsel: () => synView.sel(),
  };
  for (const k of Object.keys(NEEDS)) act[k] = () => openDlg(k, `<h4>${NEEDS[k][0]}</h4><p>In the real SPSS, this window gives you ${NEEDS[k][1]}. It needs the answers of all people. This question only gives a few numbers, so use <b>Transform → Compute Variable</b> here.</p><div class="pgfeet">${btn('compute', 'Open Compute Variable', 'primary')}${btn('dcancel', 'Close')}</div>`);
  const menus = (open) => el.querySelectorAll('[data-menu]').forEach((b) => { if (b === open) opener = b; const on = b === open && b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); b.nextElementSibling.classList.toggle('hidden', !on); });
  el.addEventListener('click', (ev) => { const m = ev.target.closest('[data-menu]'); menus(m); if (m) return; const t = ev.target.closest('[data-tab]'); if (t) { show(t.dataset.tab); return rest(); } const a = ev.target.closest('[data-a]'); if (a) act[a.dataset.a]?.(); });
  el.addEventListener('keydown', (ev) => { if (ev.key !== 'Escape') return; const m = el.querySelector('[data-menu][aria-expanded=true]'); if (m) { menus(null); m.focus(); } else if (dlg) shut(); });
  const outside = (ev) => { if (!el.isConnected) document.removeEventListener('click', outside); else if (!el.contains(ev.target)) menus(null); }; document.addEventListener('click', outside);
  show('data');
  const first = () => D.rows[0] || [];
  return { take: P.take, valueOf: (n) => { D.flush(); const i = D.at(n); return i >= 0 && D.rows.length === 1 ? D.rows[0][i] ?? undefined : undefined; },
    explain: () => {
      D.flush();
      if (T.raw) {
        const i = D.at(T.raw), have = i < 0 ? [] : D.rows.map((r) => r[i]).filter((v) => v !== null), want = T.vars[0].slice(1);
        if (!have.length) return '<p>The Data View is still empty. Press <b>Paste the data</b>, then open <b>Analyze → Descriptive Statistics → Descriptives</b>.</p>';
        if (have.length !== want.length || have.some((v, k) => v !== want[k])) return `<p><b>Look at the column ${esc(T.raw)}:</b> the question says ${want.join(', ')}. You have ${have.join(', ')}.</p>`;
        return `<p>Your data is right. Open <b>Analyze → Descriptive Statistics → Descriptives</b>, take ${esc(T.raw)} and press OK. The number you need is the <b>${esc(q.label)}</b> in the table, not one of its neighbours.</p>`;
      }
      const made = new Map(D.vars.map((v, i) => [v.name, first()[i]]).filter((x) => typeof x[1] === 'number'));
      if (made.size && !T.vars.some(([n]) => D.at(n) >= 0) && ![...made.values()].some((v) => close(v, q.value))) return `<p>Your columns have other names than in my help. Press <b>Paste the data</b>, or change the names in the <b>Variable View</b> to ${T.vars.map(([n]) => `<b>${esc(n)}</b>`).join(', ')}.</p>`;
      if (!D.parts.size && S.log.length) { const X = new Spss(); X.load(T.vars); S.log.forEach((c) => X.run(c)); X.flush(); D.parts = X.parts; } // after a reload: work the lines out again
      return compare(q, made, T.vars.map(([n, v]) => [n, +v]), T.code, 'In SPSS', [...D.parts].filter(([n]) => D.at(n) >= 0).flatMap(([n, l]) => l.map((x, i) => ({ ...x, n, whole: i === l.length - 1 }))),
        { lines: [...D.parts].filter(([n, l]) => D.at(n) >= 0 && l.length).map(([n, l]) => ({ ...l[l.length - 1], n })), put: (n, s) => `COMPUTE ${n} = ${s}.`, ev: (s) => D.expr(s)(first()) });
    } };
}

// ---------- SmartPLS ----------
const wrap = (t) => t.split(' ').reduce((l, w) => { const e = `${l[l.length - 1]} ${w}`.trim(); if (e.length <= 10 || !l[l.length - 1]) l[l.length - 1] = e; else l.push(w); return l; }, ['']).map((w) => cut(w, 13));
const cut = (t, n = 15) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);
const short = (t) => (t.length > 14 ? t.replace(/^(.{8}).*?(_\d+)?$/, '$1…$2') : t); // the number at the end stays: it tells the questions apart
// the model as a drawing: blue circles for constructs, yellow boxes for indicators. The numbers appear after a calculation.
function modelSVG(d, done) {
  const T = (x, y, t, c = '', a = 'middle') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${c}">${esc(t)}</text>`, W = 640;
  const line = (x1, y1, x2, y2, c = '') => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" marker-end="url(#pgarr)" class="${c}"/>`, box = (x, y, w, t) => `<rect x="${(x - w / 2).toFixed(1)}" y="${(y - 11).toFixed(1)}" width="${w}" height="22" rx="2" class="mv"/>${T(x, y + 4, t, 'mvt')}`;
  let H = 300, g = '';
  if (d.kind === 'reg') { H = Math.max(120, d.xs.length * 34 + 20); d.xs.forEach((x, i) => { const y = 27 + i * 34 + (H - 20 - d.xs.length * 34) / 2; g += line(220, y, 408, H / 2) + box(150, y, 140, x); }); g += box(480, H / 2, 140, d.y); } else if (d.kind === 'pca') {
    const n = Math.min(d.k, 8); H = n * 28 + 20; for (let i = 0; i < n; i++) { const y = 24 + i * 28; g += line(396, H / 2, 254, y) + box(180, y, 140, i === n - 1 && d.k > n ? `… question_${d.k}` : `question_${i + 1}`); } g += `<circle cx="440" cy="${H / 2}" r="42" class="lv"/>${T(440, H / 2 + 4, 'PCA', 'lvt')}`;
  } else {
    const { edges } = d, names = d.names.filter((c) => !c.includes(' x ')), into = (c) => edges.filter((e) => e[1] === c && names.includes(e[0])), depth = {}; names.forEach((c) => { depth[c] = into(c).length ? 1 + Math.max(...into(c).map((e) => depth[e[0]])) : 0; });
    const max = Math.max(...Object.values(depth)), at = {}, col = Array.from({ length: max + 1 }, (_, k) => names.filter((c) => depth[c] === k)); H = Math.max(...col.map((c) => c.length)) > 2 ? 440 : max > 1 ? 340 : 290;
    col.forEach((l, k) => l.forEach((c, i) => { at[c] = [max ? 170 + (k * 300) / max : 320, l.length > 1 ? 72 + (i * (H - 144)) / (l.length - 1) : k === max ? H / 2 + (max > 1 ? 40 : 0) : k ? 88 : H / 2]; }));
    const num = (x, y, v) => { if (done) g += T(x, y, v.toFixed(3), 'num'); };
    edges.forEach(([a, b, v]) => {
      if (a.includes(' x ')) { // a moderator has no circle of its own: its line goes to the middle of the arrow that it changes
        const [w, x] = a.split(' x ').map((k) => at[k]), t = at[b], mx = (x[0] + t[0]) / 2, my = (x[1] + t[1]) / 2, L = Math.hypot(mx - w[0], my - w[1]); g += line(w[0] + ((mx - w[0]) / L) * 33, w[1] + ((my - w[1]) / L) * 33, mx, my - 2, 'path'); num(w[0] + (mx - w[0]) * 0.6, w[1] + (my - w[1]) * 0.6 + 4, v); return;
      }
      const [x1, y1] = at[a], [x2, y2] = at[b], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; g += line(x1 + ux * 33, y1 + uy * 33, x2 - ux * 37, y2 - uy * 37, 'path'); const k = edges.some(([m, y]) => y === b && m.endsWith(` x ${a}`)) ? 0.72 : 0.45; num(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k - 6, v);
    });
    names.forEach((c) => { const [x, y] = at[c], k = depth[c], n = d.ind[c].length, left = k === 0, side = left ? -1 : k === max ? 1 : 0, link = (x1, y1, x2, y2) => { g += d.form?.includes(c) ? line(x2, y2, x1, y1, 'thin') : line(x1, y1, x2, y2, 'thin'); }; // formative: from the question to the circle
      d.ind[c].slice(0, 6).forEach((m, i) => { const w = 92, off = (i - (n - 1) / 2); if (side) { const bx = left ? 50 : 590, by = y + off * 27; link(x + side * 32, y + off * 8, bx - side * (w / 2 + 3), by); g += box(bx, by, w, short(m)); if (done) g += T((x + side * 32 + bx - side * 46) / 2, by + off * -4 - 4, d.loads[c][i].toFixed(2), 'num s'); } else { const up = y < H / 2 ? -1 : 1, bx = x + off * 98, by = y + up * 66; link(x + off * 14, y + up * 31, bx, by - up * 14); g += box(bx, by, w, short(m)); } });
      g += `<circle cx="${x}" cy="${y}" r="32" class="lv"/>${[...wrap(c), ...(done && d.R[c] ? [d.R[c].toFixed(3)] : [])].map((t, i, l) => T(x, y + 4 + (i - (l.length - 1) / 2) * 13, t, 'lvt')).join('')}`; });
  }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="The model of this project"><defs><marker id="pgarr" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>${g}</svg>`;
}
const SETS = { [CALCS.PLS]: 'Path weighting scheme, standardized results, 3,000 iterations', [CALCS.BT]: '10,000 subsamples, percentile bootstrap, two tailed test, significance level 0.05', [CALCS.IPMA]: 'All predecessors of the last construct', [CALCS.NCA]: 'Ceiling line CE-FDH, standard settings', [CALCS.REG]: 'Two tailed test, significance level 0.05, with intercept', [CALCS.PCA]: 'Standardized results' };
const USE = { [CALCS.PLS]: 'paths, loadings, reliability, R², f², VIF', [CALCS.BT]: 'standard errors, t-values and p-values', [CALCS.IPMA]: 'importance and performance from 0 to 100', [CALCS.NCA]: 'which conditions are necessary', [CALCS.REG]: 'coefficients, R² and VIF', [CALCS.PCA]: 'eigenvalues and loadings' };
function smartpls({ el, q, id, st, keep, put, undo }) {
  const S = st.pls = obj(st.pls), p = project(q, id), DV = CALCS.DATA, calcs = Object.keys(p.run).filter((c) => c !== DV); let ask = '';
  if (!Object.hasOwn(p.run, S.calc)) S.calc = ''; S.sum = text(S.sum);
  el.innerHTML = frame('SmartPLS', btn('clear', 'Start again'), `<div class="pgstat" role="status"></div><div class="pgdlg hidden"></div><div class="pgbody"></div>`,
    `SmartPLS has no formulas. You choose a calculation and read the right number in the report. ${p.goal ? 'Click this number and press <b>← number</b> next to the answer box.' : 'For this question you must finish by hand.'}`,
    `<div class="pgmenu" role="group" aria-label="Toolbar"><button type="button" data-a="model">${p.draw ? 'Model' : 'Project'}</button>${p.run[DV] ? '<button type="button" data-a="data">Data</button>' : ''}${calcs.length ? '<div><button type="button" data-menu aria-expanded="false">Calculate</button><div class="pgdrop hidden">' + calcs.map((c, i) => `<button type="button" data-calc="${i}"><b>${esc(c)}</b><small>${USE[c]}</small></button>`).join('') + '</div></div>' : ''}</div>`);
  el.insertAdjacentHTML('beforeend', '<div class="pgcalc"><label><b>Your calculator</b> <span class="muted small">(not part of SmartPLS)</span><input spellcheck="false" autocomplete="off" placeholder="e.g. 0.8^2 + 0.7^2" aria-describedby="pgsum"></label><output id="pgsum"></output></div>');
  const $ = (s) => el.querySelector(s), body = $('.pgbody'), box = $('.pgdlg'), sumIn = $('.pgcalc input'), res = $('.pgcalc output');
  const say = (t) => { $('.pgstat').textContent = t; };
  // the cell of the report that went into the answer box: a click tells more than the number, which can stand in many places
  const P = picker(el, (v, b) => { const [r, c] = (b.dataset.at || '').split(','), t = r && tablesOf(p, S.calc)[S.at]; S.from = t ? { v, calc: S.calc, t: t.t, row: t.rows[r][0], col: t.cols[c] } : null; put(v, b); }, () => res.querySelector('.pgn'), (t) => { res.textContent = t; });
  const work = () => { S.sum = sumIn.value; const t = sumIn.value.toLowerCase().replace(/−/g, '-').replace(/√\s*(\d+(?:[.,]\d+)?)/g, 'sqrt($1)').replace(/√/g, 'sqrt').replace(/×|x/g, '*').replace(/(\d+(?:[.,]\d+)?)\s*%/g, '($1/100)').replace(/÷/g, '/').replace(/²/g, '^2').replace(/(\d),(\d)/g, '$1.$2').trim(); if (!t) { res.textContent = ''; return; } try { const v = calc(t); if (!isFinite(v)) throw 0; res.innerHTML = `= ${nb(v, num(v, 6))}`; } catch (_) { res.innerHTML = '<span class="muted small">I cannot read this yet. Use + - * / ^ ( ) and sqrt( ).</span>'; } };
  sumIn.value = S.sum; sumIn.addEventListener('input', () => { work(); keep(); }); work();
  const about = p.about ? `<p class="pgabout">${p.about}</p>` : '';
  const shut = () => { ask = ''; box.classList.add('hidden'); };
  const report = () => {
    const l = tablesOf(p, S.calc), i = Math.min(l.length - 1, Math.max(0, Math.trunc(+S.at) || 0)), t = l[i]; S.at = i;
    const big = (v, c) => (/sample size/.test(c) ? String(v) : v.toFixed(Number.isInteger(v) && (S.calc === DV || /original|possible/.test(t.t + c)) ? 0 : 3));
    const gs = [...new Set(l.map((x) => x.g))], name = (x) => esc(x).replace(/ -&gt; /g, ' <span class="pgar">-&gt;</span> ').replace(/ &lt;- /g, ' <span class="pgar">&lt;-</span> ');
    const list = (x, k) => `${x.sub && x.sub !== l[k - 1]?.sub ? `<i>${x.sub}</i>` : ''}<button type="button" data-tb="${k}" class="${x.sub ? 'sub' : ''}" ${k === i ? 'aria-current="true"' : ''}>${esc(x.t)}</button>`;
    // where there is little room (css), a select box stands in place of the list
    body.innerHTML = `${about}<div class="pgrw"><div class="pgrep"><nav aria-label="Report">${gs.map((g) => `<b>${g}</b>${l.map((x, k) => (x.g === g ? list(x, k) : '')).join('')}`).join('')}</nav>
      <label class="pgsel"><b>Report</b><select>${gs.map((g) => `<optgroup label="${g}">${l.map((x, k) => (x.g === g ? `<option value="${k}" ${k === i ? 'selected' : ''}>${x.sub && !/interval/.test(x.t) ? `${x.sub} → ` : ''}${esc(x.t)}</option>` : '')).join('')}</optgroup>`).join('')}</select></label>
      <div class="pgres"><div class="pgtab" tabindex="0" role="region" aria-label="${esc(t.t)}"><table class="pgpiv"><caption>${esc(t.t)}<small>${esc(S.calc)}</small></caption><thead><tr><th></th>${t.cols.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r, n) => `<tr><th scope="row">${name(r[0])}</th>${r.slice(1).map((v, k) => `<td>${v === null || v === undefined ? '' : nb(v, big(v, t.cols[k])).replace('<button', `<button data-at="${n},${k}"`)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="muted small pgmore">More columns: scroll the table to the side.</p>${t.note ? `<p class="muted small pgnote">${t.note}</p>` : ''}</div></div></div>`;
    body.querySelector('select').onchange = (ev) => { S.at = +ev.target.value; keep(); report(); body.querySelector('select').focus({ preventScroll: true }); };
    wide.disconnect(); wide.observe(body.querySelector('.pgtab'));
  };
  const wide = new ResizeObserver(([e]) => { const t = e.target; t.parentElement.classList.toggle('more', t.scrollWidth > t.clientWidth + 1); });
  const draw = () => {
    el.querySelectorAll('.pgmenu > button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === (S.calc === DV ? 'data' : S.calc ? 'report' : 'model')));
    if (S.calc) return report();
    body.innerHTML = `${about}<div class="pgmodel" tabindex="0" role="region" aria-label="Model">${p.draw ? modelSVG(p.draw, S.did) : '<p class="muted small">This project has only data and no model. Open <b>Data</b>.</p>'}</div>${p.draw ? '<p class="muted small pgnote pgswipe">Swipe to see the whole model.</p>' : ''}${calcs.length ? `<p class="muted small pgnote">${S.did && p.draw?.kind === 'pls' ? 'The numbers in the model come from the PLS-SEM algorithm. ' : ''}Press <b>Calculate</b> to start a calculation.</p>` : ''}`;
  };
  const menu = (on) => { const m = $('[data-menu]'); if (m) { m.setAttribute('aria-expanded', on); m.nextElementSibling.classList.toggle('hidden', !on); } };
  el.addEventListener('click', (ev) => {
    const g = (s) => ev.target.closest(s), m = g('[data-menu]'); if (m) return menu(m.getAttribute('aria-expanded') !== 'true'); menu(false); say('');
    const c = g('[data-calc]'); if (c) { ask = calcs[+c.dataset.calc]; box.innerHTML = `<h4>${esc(ask)}</h4><p class="small">Settings: ${SETS[ask]}.</p><div class="pgfeet">${btn('start', 'Start calculation', 'primary')}${btn('cancel', 'Cancel')}</div>`; box.classList.remove('hidden'); box.querySelector('button').focus({ preventScroll: true }); return; }
    const t = g('[data-tb]'); if (t) { S.at = +t.dataset.tb; keep(); report(); body.querySelector(`[data-tb="${S.at}"]`).focus({ preventScroll: true }); return; }
    const a = g('[data-a]')?.dataset.a; if (!a) return;
    if (a === 'start') { S.calc = ask; S.at = 0; if (ask === CALCS.PLS) S.did = 1; shut(); } else if (a === 'cancel') return shut(); else if (a === 'model') S.calc = ''; else if (a === 'data') { S.calc = DV; S.at = 0; } else if (a === 'clear') {
      const was = { calc: S.calc, did: S.did, at: S.at, sum: S.sum }, fill = (o) => { Object.assign(S, o); sumIn.value = o.sum; work(); shut(); };
      fill({ calc: '', did: 0, at: 0, sum: '' }); if (was.calc || was.did || was.sum) undo?.('SmartPLS is back at the start.', () => { if (el.isConnected) { fill(was); keep(); draw(); } });
    }
    keep(); draw(); if (a === 'start') say('Calculation finished. The report is open.');
  });
  el.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { menu(false); shut(); } });
  const outside = (ev) => { if (!el.isConnected) document.removeEventListener('click', outside); else if (!el.contains(ev.target)) menu(false); }; document.addEventListener('click', outside);
  draw();
  const onlyLine = (f) => { const g = p.goal; return !!g && f.calc === g.calc && f.t === g.t && f.col === g.col && f.row !== g.row; }; // the right column, but another line
  return { take: P.take,
    // the student took a cell of the report, but not the one of the question: which one it was. For the page, before it judges the number
    misread: (v) => { const f = obj(S.from), g = p.goal; return !g || f.v !== v || (f.calc === g.calc && f.t === g.t && f.row === g.row && f.col === g.col) ? '' : onlyLine(f) ? `This is the right column, but you took the line <b>${esc(f.row)}</b>. The question asks for the line <b>${esc(g.row)}</b>.` : `You took <b>${esc(f.col)}</b> of <b>${esc(f.row)}</b>. The question asks for another number: <b>${esc(q.label)}</b>.`; },
    explain: (v) => {
    const go = (g) => `<p><b>Go here:</b> ${esc(wayTo(p, g))}. Line <b>${esc(g.row)}</b>, column <b>${esc(g.col)}</b>.</p>`;
    // first the cell that was clicked, then the typical mistakes of the question, then the table of the answer. A number that only
    // looks like one of another report is not named: that would be a guess
    const own = p.goal, tol = 0.55 * 10 ** -Math.min(4, Math.max(1, q.dp)), from = obj(S.from).v === v && cellOf(p, S.from) !== undefined ? S.from : null, slip = from || !isFinite(v) ? null : (q.mist || []).find(([m]) => isFinite(m) && Math.abs(m - v) <= tol);
    const near = [own, ...(p.take || [])].filter(Boolean), hit = from || (slip || !isFinite(v) ? null : placesOf(p, v, q.dp).find((x) => near.some((g) => g.calc === x.calc && g.t === x.t)));
    const read = hit ? `<p>Your number is <b>${esc(hit.col)}</b> of <b>${esc(hit.row)}</b> (${esc(wayTo(p, hit))}).</p>` : slip ? `<p>${slip[1]}</p>` : own && isFinite(v) ? '<p>I do not find your number in this report.</p>' : ''; // finished by hand: it cannot stand there
    if (own) return `${read}<p>${hit && onlyLine(hit) ? 'The column is right, but this is the wrong line' : `The question asks for: <b>${esc(q.label)}</b>`}.</p>${go(own)}`;
    const byHand = `<ol>${q.steps.map((s) => `<li>${s.t}<br><code>${esc(s.open)}</code></li>`).join('')}</ol>`;
    if (!p.take) return `${read}<p><b>Do ${q.steps.length > 1 ? 'these steps' : 'this step'} again with Your calculator</b> and compare:</p>${byHand}`;
    return `${read}${hit ? `<p>${p.take.some((g) => g.calc === hit.calc && g.t === hit.t && g.row === hit.row && g.col === hit.col) ? 'You need this number, but it is not the answer yet.' : 'This is not a number that you need here.'}</p>` : ''}<p><b>Take these numbers from the report:</b></p><ul>${p.take.map((g) => `<li>${esc(g.row)}: ${esc(g.col)} = ${num(cellOf(p, g), 3)}</li>`).join('')}</ul>${p.hand ? `<p><b>Then:</b> ${p.hand}.</p>` : `<p><b>Then work it out with Your calculator:</b></p>${byHand}`}`;
  } };
}

export const start = (t, o) => ({ r: rstudio, spss, pls: smartpls })[t](o);
