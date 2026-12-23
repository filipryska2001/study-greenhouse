// The spreadsheet of a calculation question: the same one as in Finance and Business Analytics (js/sheet.js).
// It is a big file, so it is asked for after the page itself, and the question is already on the screen while it loads.
import { wireLayout } from '../layout.js';
import { wireAnswer, answerFrom, loadHelp, helpError } from '../ansfield.js';
import { loadObj, saveObj } from '../save.js';
import { esc } from '../core.js';

let S = null, asked = null;
const load = () => (asked ||= import('../sheet.js').then((m) => { S = m; }).catch((e) => { asked = null; throw e; }));
(globalThis.requestIdleCallback || setTimeout)(() => load().catch(() => {}));

export const sheetHTML = `<div class="panel right"><div class="sheethead"><h3 role="heading" aria-level="2">Spreadsheet</h3><div>
  <button type="button" class="btn small ghost" id="loadBtn" title="Fills in the numbers from the question for you (names in column A, values next to them)">Paste the data</button>
  <button type="button" class="btn small ghost" id="clearBtn">Clear</button></div></div>
  <div id="sheet"><p class="muted small">Loading the spreadsheet…</p></div>
  <p class="muted small">Start a formula with <code>=</code>, for example <code>=B1/B2</code>. While you type a formula, click a cell to put it in. Then select the cell with your result and press <b>← cell</b> next to the answer box.</p></div>`;

// the next page may have no spreadsheet: give it back the normal, scrolling page
export function leaveSheet() {
  document.documentElement.classList.remove('workview');
  const m = document.querySelector('main'); m?.style.removeProperty('--workh'); m?.style.removeProperty('--lw');
}

// The work on a question stays in this browser, as in the other courses: the sheet, the answer box and the open hints.
// One place per question type, one for the round and one for the lessons (these two only keep their last question).
export const WORK = 'rfl-ima-work-v1';
export function workOf(slot, seed, text) { // text = the question: after an update the same seed can give another one, and then the old work does not fit
  const w = loadObj(WORK)[slot];
  return w && typeof w === 'object' && (seed === undefined || w.seed === seed) && (text === undefined || w.q === text) ? w : null;
}
export const keepWork = (slot, st) => { const all = loadObj(WORK); if (st) all[slot] = st; else delete all[slot]; saveObj(WORK, all); };
export const hasWork = (st) => !!st && (!!String(st.num || '').trim() || Object.keys(st.raw || {}).length > 0);

const dataOf = (q) => { const d = {}; q.sheet[0].forEach((row, i) => row.forEach((v, c) => { d['ABCDEFGH'[c] + (i + 1)] = String(v); })); return d; };
// the question written like an exercise of the other courses: for the Excel download and for "Explain my mistake"
export const asExercise = (q) => ({ text: `${q.q}${q.table || ''}`, data: q.sheet[0], hints: q.hints, steps: q.steps.map((s, i) => ({ t: s.t, x: q.xl[i].f, v: String(+s.v.toFixed(6)) })), answers: [{ label: q.label, value: q.value, kind: 'num', dp: q.dp }] });

// "Explain my mistake" of the other courses reads the sheet and finds the wrong cell. Some of its sentences are about
// money and time. They do not fit here: then the steps are compared one by one instead.
const MONEY = /\b(money|periods?|years?|yearly|months?|monthly|growth factor|interest|rate|payments?|loan|cash|discount\w*|invest\w*|NPV|compound\w*)\b/i;
const text = (h) => h.replace(/<[^>]+>/g, ' ');
export function explainWith(explain, SheetModel, q, model, typed) {
  const cells = Object.fromEntries(q.xl.map((x) => [x.cell, x.f])), names = Object.fromEntries(q.xl.map((x, i) => [x.cell, q.steps[i].t.split(/\. /)[0].replace(/\.$/, '')]));
  try {
    const h = explain(asExercise(q), 0, model, typed, dataOf(q), { cells, names, answers: [q.xl[q.xl.length - 1].cell], lib: [], alts: [] });
    if (h && !MONEY.test(text(h)) && !/None of them gives/.test(h)) return h;
  } catch (_) { /* the simple way below */ }
  const given = dataOf(q), mine = Object.keys(model.raw).filter((c) => given[c] !== model.raw[c]), has = (v) => mine.find((c) => { const u = model.value(c); return typeof u === 'number' && Math.abs(u - v) <= 1e-6 * Math.max(1, Math.abs(v)); });
  const vals = q.steps.map((s, i) => (i === q.steps.length - 1 ? q.value : s.v)), at = vals.map(has), k = at.findIndex((c) => !c);
  if (!mine.length) return `<div class="xp"><p>Your spreadsheet is still empty, so I cannot see your steps. Press <b>Paste the data</b> and start with step 1: ${q.steps[0].t}</p><p>Formula: <code>${esc(q.xl[0].f)}</code></p></div>`;
  if (k < 0) return `<div class="xp"><p>All steps in your spreadsheet are right. The right answer is in cell ${at[at.length - 1]}. Select this cell and press <b>← cell</b>.</p></div>`;
  return `<div class="xp">${at.slice(0, k).map((c, i) => `<p>✓ Step ${i + 1} is right (your cell ${c}).</p>`).join('')}<p><b>Look at step ${k + 1}:</b> ${q.steps[k].t}</p><p>I do not find its result in your sheet. With the data pasted, the formula is <code>${esc(q.xl[k].f)}</code>.</p></div>`;
}

// grid = the two columns (none in a lesson). read(parse) gives the answer: a number, a cell name (B4) or { error }
// st = the saved work of this question, keep() saves it
export function wireSheet({ q, inp, cellBtn, grid, st, keep }) {
  const links = st.links && typeof st.links === 'object' ? st.links : (st.links = {}), box = document.getElementById('sheet');
  let view = null, field = null;
  const build = () => {
    if (!box.isConnected) return; // already at another question
    const model = new S.SheetModel(st.raw), copy = (x) => JSON.parse(JSON.stringify(x));
    view = new S.SheetView(box, model, (raw) => { st.raw = { ...raw }; keep(); field?.refresh(); }, { sizes: st.sizes, onSizes: (z) => { st.sizes = copy(z); keep(); }, fmt: st.fmt, onFmt: (f) => { st.fmt = copy(f); keep(); } });
    view.fbar.placeholder = 'Type a number or a formula like =B1/B2';
    field = wireAnswer(inp, 0, { view, links, save: keep });
    const set = (raw) => { view.setAll(raw); st.raw = { ...raw }; keep(); field.refresh(); };
    document.getElementById('loadBtn').onclick = () => { set({ ...model.raw, ...dataOf(q) }); };
    document.getElementById('clearBtn').onclick = () => { set({}); view.resetFmt(); };
    cellBtn.addEventListener('mousedown', (ev) => ev.preventDefault()); // the selected cell stays selected
    cellBtn.onclick = () => field.linkTo(view.sel, cellBtn);
    if (grid) wireLayout(grid);
  };
  if (S) build();
  else load().then(build).catch((e) => { console.error(e); if (box.isConnected && !view) box.innerHTML = '<p class="muted">The spreadsheet could not load. Check your internet and reload the page.</p>'; });
  const typed = (parse) => (t0) => {
    const t = String(t0).trim(), m = t.match(/^=?\$?([A-Za-z])\$?(\d{1,3})$/);
    if (!m || !view) return parse(t);
    const c = m[1].toUpperCase() + m[2], v = view.valueOf(c);
    if (typeof v === 'number') return { v, pct: false };
    return { error: v?.error ? `Cell ${c} shows ${v.error}, so there is no number yet. Look at the formula in this cell.` : `Cell ${c} is empty or has no number in it.` };
  };
  // reads the sheet and writes the explanation into el
  const explain = async (el) => {
    try {
      await loadHelp(load); if (!view) build();
      const X = await loadHelp(() => import('../explain.js')), l = links[0];
      el.innerHTML = explainWith(X.explain, S.SheetModel, q, view.model, l?.ref && inp.value.trim() === l.txt ? l.ref : inp.value);
      try { X.linkCells(el, view); } catch (_) {}
    } catch (e) { el.innerHTML = helpError(e); }
  };
  return { read: (parse) => answerFrom(inp.value, links[0], typed(parse)), explain };
}
