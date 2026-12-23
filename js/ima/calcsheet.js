// The spreadsheet of a calculation question: the same one as in Finance and Business Analytics (js/sheet.js).
// It is a big file, so it is asked for after the page itself, and the question is already on the screen while it loads.
import { wireLayout } from '../layout.js';
import { wireAnswer, answerFrom } from '../ansfield.js';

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

// What was typed stays when the page is reloaded in the middle of a round (only the last question, only in this tab)
const KEY = 'ima-sheet';
const kept = (key) => { try { const k = JSON.parse(sessionStorage.getItem(KEY)); return k && k.key === key && k.raw && typeof k.raw === 'object' ? k : null; } catch (_) { return null; } };

// grid = the two columns (none in a lesson). read(parse) gives the answer: a number, a cell name (B4) or { error }
export function wireSheet({ q, inp, cellBtn, grid, key, locked }) {
  const st = kept(key) || { key, raw: {} }, links = {}, box = document.getElementById('sheet');
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (_) {} };
  let view = null, field = null;
  const build = () => {
    if (!box.isConnected) return; // already at another question
    const model = new S.SheetModel(st.raw), copy = (x) => JSON.parse(JSON.stringify(x));
    view = new S.SheetView(box, model, (raw) => { st.raw = { ...raw }; keep(); field?.refresh(); }, { sizes: st.sizes, onSizes: (z) => { st.sizes = copy(z); keep(); }, fmt: st.fmt, onFmt: (f) => { st.fmt = copy(f); keep(); } });
    view.fbar.placeholder = 'Type a number or a formula like =B1/B2';
    field = wireAnswer(inp, 0, { view, links, save: () => {}, canRefresh: () => !locked() });
    const set = (raw) => { view.setAll(raw); st.raw = { ...raw }; keep(); field.refresh(); };
    document.getElementById('loadBtn').onclick = () => { const d = {}; q.sheet[0].forEach((row, i) => row.forEach((v, c) => { d['ABCDEFGH'[c] + (i + 1)] = String(v); })); set({ ...model.raw, ...d }); };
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
  return { read: (parse) => answerFrom(inp.value, links[0], typed(parse)) };
}
