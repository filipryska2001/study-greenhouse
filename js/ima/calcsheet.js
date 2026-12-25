// The spreadsheet of a calculation question: the same one as in Finance and Business Analytics (js/sheet.js).
// It is a big file, so it is asked for after the page itself, and the question is already on the screen while it loads.
import { wireLayout } from '../layout.js';
import { wireAnswer, answerFrom, loadHelp, helpError } from '../ansfield.js';
import { loadObj, saveObj } from '../save.js';
import { esc, parseAnswer } from '../core.js';
import { place, homeData } from './cells.js';
import { xlMissing, mistakeOf, lower, num, minus } from './kit.js';

let S = null, asked = null, onScreen = null; // onScreen = { box, st }: the sheet that is on the page
const load = () => (asked ||= import('../sheet.js').then((m) => { S = m; }).catch((e) => { asked = null; throw e; }));
(globalThis.requestIdleCallback || setTimeout)(() => load().catch(() => {}));

export const sheetHTML = `<div class="sheethead"><h3 role="heading" aria-level="2">Spreadsheet</h3><div>
  <button type="button" class="btn small ghost" id="loadBtn" title="Fills in the numbers from the question for you (names in column A, values next to them)">Paste the data</button>
  <button type="button" class="btn small ghost" id="clearBtn" disabled>Clear</button></div></div>
  <div class="small" id="commaNote" role="status"></div>
  <div id="sheet"><p class="muted small">Loading the spreadsheet…</p></div>
  <p class="muted small">Start a formula with <code>=</code>, for example <code>=B1/B2</code>. While you type a formula, click a cell to put it in. Then select the cell with your result and press <b>← cell</b> next to the answer box. With the keyboard: press <span class="kbd">Esc</span> and then <span class="kbd">Tab</span> to leave the sheet.</p>`;

// the next page may have no spreadsheet: give it back the normal, scrolling page
export function leaveSheet() {
  document.documentElement.classList.remove('workview');
  const m = document.querySelector('main'); m?.style.removeProperty('--workh'); m?.style.removeProperty('--lw');
}

// The work on a question stays in this browser, as in the other courses: the sheet, the answer box and the open hints.
// One place per question type, one for the round and one for the lessons (these two only keep their last question).
export const WORK = 'rfl-ima-work-v1';
// After an update the same seed can give another question, and then the old work does not fit. What counts are the numbers, not the
// words: k = the numbers of the sheet and the answer. Work from before k was there has only the text: the same numbers in the same order.
export const workKey = (q) => JSON.stringify([q.sheet[0].map((row) => row.slice(1).map(Number)), +q.value.toFixed(9)]);
const numbersIn = (t) => (String(t).replace(/<[^>]+>/g, ' ').match(/\d+(?:\.\d+)?/g) || []).join(' ');
export const fitsWork = (w, q) => (w.k ? w.k === workKey(q) : w.q === q.q || (!!numbersIn(q.q) && numbersIn(w.q) === numbersIn(q.q)));
export function workOf(slot, seed, q) { // q = the question that this seed gives today
  const w = loadObj(WORK)[slot];
  return w && typeof w === 'object' && (seed === undefined || w.seed === seed) && (q === undefined || fitsWork(w, q)) ? w : null;
}
export const keepWork = (slot, st) => { const all = loadObj(WORK); if (st) all[slot] = st; else delete all[slot]; saveObj(WORK, all); };
export const hasWork = (st) => !!st && (!!String(st.num || '').trim() || Object.keys(st.raw || {}).length > 0 || !!st.r?.script || !!st.spss?.vars?.length || !!st.pls?.calc);

// the question written like an exercise of the other courses: for the Excel download and for "Explain my mistake"
export const asExercise = (q, raw) => { const p = place(q, raw, S?.SheetModel), up = (i) => (q.up && i === q.steps.length - 1 ? `, rounded up: ${q.value}` : ''); return { text: `${q.q}${q.table || ''}`, data: q.sheet[0], hints: q.hints, steps: q.steps.map((s, i) => ({ t: s.t, x: p.steps[i].f, v: `${+s.v.toFixed(6)}${up(i)}` })), answers: [{ label: q.label, value: q.value, kind: 'num', dp: q.dp }] }; };

// "Explain my mistake" of the other courses reads the sheet and finds the wrong cell. Some of its sentences are about
// money and time. They do not fit here: then the steps are compared one by one instead.
const MONEY = /\b(money|returns?|periods?|years?|yearly|months?|monthly|growth factor|interest|rate|payments?|loan|cash|discount\w*|invest\w*|NPV|compound\w*)\b/i;
const unesc = (f) => f.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const text = (h) => h.replace(/<[^>]+>/g, ' ');

// "2,486" is 2486 in the sheet, as in Excel in English. A Danish student means 2.486. Only when the question has just that number
export function commaNote(q, raw) {
  const ask = q.sheet[0].flat().filter((v) => typeof v === 'number').map(Math.abs);
  for (const [c, v] of Object.entries(raw)) {
    const t = String(v).trim(); if (!/^[-−+]?\d{1,3},\d{3}$/.test(t)) continue;
    const point = t.replace(',', '.'); if (ask.includes(Math.abs(parseFloat(point.replace('−', '-'))))) return `Cell <b>${c}</b> is read as ${esc(t.replace(',', ''))}, because a comma splits thousands here. Type <code>${esc(point)}</code> with a point.`;
  }
  return '';
}

// the parts of a formula in any order: B1*B2 and B2*B1 are the same advice, B1/SQRT(B1) and SQRT(B1) are not
const parts = (f) => (String(f).toUpperCase().match(/[A-Z]+\d*|\d+(?:\.\d+)?|[-+*/^:]/g) || []).sort().join(' ');
// a formula with a range names only its first and last cell in "It uses ...". Here all of them: "It uses 0.65, 0.71 and 0.82 (cells B1 to D1)"
const allCells = (h, model) => h.replace(/(Type this formula instead: <code>=([^<]*)<\/code>(?:(?!<\/li>)[^])*<\/li><li>In numbers: <code>[^<]*<\/code>\. )It uses (?:(?!<\/li>)[^])*(?=<\/li>)/g, (all, a, f) => {
  const m = f.match(/[A-Z]\d+:[A-Z]\d+/g); if (!m) return all;
  const [x, y] = m[0].split(':'), list = []; if (m.some((r) => r !== m[0]) || (x[0] !== y[0] && x.slice(1) !== y.slice(1))) return a.replace(/ $/, '');
  for (let c = x.charCodeAt(0); c <= y.charCodeAt(0); c++) for (let r = +x.slice(1); r <= +y.slice(1); r++) list.push(num(model.value(String.fromCharCode(c) + r)));
  const rest = [...new Set(f.replace(/[A-Z]\d+:[A-Z]\d+/g, '').match(/[A-Z]\d+/g) || [])];
  return `${a}It uses ${list.slice(0, -1).join(', ')} and ${list[list.length - 1]} (cells <code>${x}</code> to <code>${y}</code>)${rest.map((c) => `, ${num(model.value(c))} (cell <code>${c}</code>)`).join('')}.`;
});

// The formula that puts the answer in cell end right: a step in the cell where it went wrong, or the whole calculation in the answer cell.
// Gives the card with the repair, or '' when it is not clear which cell is wrong
function repair(q, p, model, end) {
  const raw = model.raw, mine = Object.keys(raw).filter((c) => String(raw[c])[0] === '='), last = q.steps.length - 1, uses = (f, c) => new RegExp(`\\b${c}\\b`).test(f); if (!p.holds || !mine.includes(end)) return '';
  const wrong = mine.filter((c) => !p.steps.some((s) => s.mine && s.cell === c)); let fix = null;
  p.steps.forEach((s, k) => { if (s.mine || fix) return; const c = wrong.find((x) => !uses(s.f, x) && p.holds({ [x]: s.f }, end)); if (c) fix = [c, s.f, last ? `This cell must do step ${k + 1}: ${lower(q.steps[k].t.split(/\. /)[0])}.` : '']; });
  // several cells: then the mistake is in one of them, and the engine looks for it
  if (!fix && !mine.some((c) => uses(String(raw[end]).toUpperCase(), c)) && p.one.length <= 45 && p.holds({ [end]: p.one }, end)) fix = [end, p.one, last ? 'Here is the whole calculation in one cell.' : ''];
  if (!fix) return '';
  const [c, f, say] = fix, abs = /\bABS\(/i.test(raw[c]) && !/\bABS\(/i.test(f) ? '<li>Leave out ABS: the number must keep its own sign.</li>' : '', out = new (model.constructor)({ ...raw, [c]: f }).value(end);
  return `<div class="xp-bad"><b>Where it goes wrong:</b> cell <b>${c}</b><p class="xp-how"><b>How to fix it, step by step:</b></p><ol class="xp-steps"><li>Click cell ${c}. You typed <code>${esc(raw[c])}</code>.</li>${say ? `<li>${say}</li>` : ''}${abs}<li>Type this formula instead: <code>${esc(f)}</code></li><li>Press Enter.${typeof out === 'number' ? ` ${end} then shows <b>${minus(num(out))}</b>.` : ''}</li></ol></div><p class="xp-check">✓ I tried this on your own sheet. With this change, ${end} gives the right answer.</p>`;
}
// The answer is the number of a typical mistake: the text of that mistake says it best. typed = a cell name or a number
function knownMistake(q, model, typed) {
  const cell = String(typed).replace(/[=$\s]/g, '').toUpperCase(), isCell = /^[A-Z]\d{1,3}$/.test(cell), value = isCell ? model.value(cell) : parseAnswer(String(typed).replace('−', '-'))?.v;
  const shows = (c) => { const v = model.value(c); return typeof v === 'number' && Math.abs(v - value) <= 0.006 * Math.abs(value); };
  return { end: isCell ? cell : Object.keys(model.raw).find((c) => String(model.raw[c])[0] === '=' && shows(c)), why: mistakeOf(q, value, isCell ? null : (String(typed).match(/[.,](\d+)/)?.[1] || '').length) };
}
// the steps that are there, and the first one that is missing
function nextStep(q, p, raw) {
  const k = Math.max(0, p.steps.findIndex((s) => !s.mine)), ok = p.steps.slice(0, k), s = p.steps[k];
  const paste = p.found ? '' : `${Object.keys(raw).length ? 'Press <b>Clear</b> and then <b>Paste the data</b>' : 'Press <b>Paste the data</b>'}. `;
  return `${ok.map((x, i) => `<p>✓ Step ${i + 1} is right (your cell ${x.cell}).</p>`).join('')}<p><b>Look at step ${k + 1}:</b> ${q.steps[k].t.replace(/\.$/, '')}.</p><p>${paste}Type in ${s.cell}: <code>${esc(s.f)}</code>${xlMissing(p) && `.${xlMissing(p)}`}</p>`;
}
export function explainWith(explain, SheetModel, q, model, typed) {
  const raw = model.raw, p = place(q, raw, SheetModel), home = homeData(q), moved = p.found && !p.home;
  // the solution moves to the cells where the student has the numbers. With a number missing there, the engine cannot follow
  const at = q.xl.map((x) => (moved ? p.ref[x.cell] : x)), cells = Object.fromEntries(at.map((x) => [x.cell, x.f])), noun = (i) => q.steps[i].n || `result of step ${i + 1}`, names = Object.fromEntries(at.map((x, i) => [x.cell, noun(i)])), comma = commaNote(q, raw);
  if (comma) return `<div class="xp"><p>${comma}</p><p>Then look at your answer again.</p></div>`;
  const { end: from, why } = knownMistake(q, model, typed), head = `<div class="xp"><h4>Let's find the mistake in "${esc(q.label)}"</h4>${why && `<p>${why}</p>`}`, fix = from ? repair(q, p, model, from) : '';
  if (why && fix) return `${head}${fix}</div>`;
  if (!moved || p.whole) try {
    let h = explain({ ...asExercise(q), steps: q.steps.map((s, i) => ({ t: noun(i), x: p.steps[i].f, v: String(+s.v.toFixed(6)) })) }, 0, model, typed, moved ? p.data : home, { cells, names, answers: [at[at.length - 1].cell], lib: [], alts: [] });
    // the engine knows squares from the variance. In a question about loadings that reason is wrong
    if (h && !/standard deviation/i.test(q.q)) h = h.replace(/<b>Take the square root\.<\/b> Your result is a variance \(squared numbers\)\. The standard deviation is its square root:/g, '<b>The square root is still missing:</b>').replace(/The difference (?=<code>)/g, '').replace(/(<b>Square it\.<\/b>) [^<.]* is a standard deviation\. This place needs [^<]*?\(\^2\)\./g, '$1 This step needs the number times itself (^2).');
    // in =1-B1 the student took 1 minus something: there is no "- 1" to look for
    if (h) h = h.replace(/In <code>([A-Z]?\d[\d.]*)-(?![^<]*-\1<)([^<]*)<\/code> the part <code>- \1<\/code>/g, 'In <code>$1-$2</code> the part <code>$1 −</code>');
    // never name an empty cell of the solution as if the student had a number there
    const t = h && text(h), empty = t && Object.keys(home).some((c) => c[0] !== 'A' && raw[c] === undefined && new RegExp(`\\b${c}\\b`).test(t));
    // The engine can take one number for another when they are equal by chance (n − 1 = 3 and the mean = 3). Its formula must also
    // hold with other numbers. If it does not, but the formula of a step does in the same cell, that step is the right advice.
    const end = String(typed).replace(/[=$\s]/g, '').toUpperCase(), one = t && t.match(/Click cell ([A-Z]\d+)[^]*?Type this formula instead:\s*(=\S+)/);
    // A question with one step has only one good formula: the engine must not build another one around the student's.
    const odd = one && at.length === 1 && parts(unesc(one[2])) !== parts(at[0].f);
    // =-(B2-B1) is right, but =B1-B2 is what the student should learn
    const flip = one && /^=-\(/.test(unesc(one[2]));
    if (one && p.holds && !/Mistake 1 of/.test(t) && (odd || flip || !p.holds({ [one[1]]: unesc(one[2]) }, end))) {
      const k = at.findIndex((x) => p.holds({ [one[1]]: x.f }, end));
      if (k >= 0) return `<div class="xp"><p><b>Look at cell ${one[1]}.</b> It must do step ${k + 1}: ${q.steps[k].t.replace(/\.$/, '')}.</p><p>You typed <code>${esc(raw[one[1]])}</code>. Type this formula instead: <code>${esc(at[k].f)}</code></p></div>`;
    }
    if (h && !empty && !MONEY.test(t) && !/None of them gives/.test(h)) return allCells(why ? h.replace('</h4>', `</h4><p>${why}</p>`) : h, model);
  } catch (_) { /* the simple way below */ }
  if (fix) return `${head}${fix}</div>`;
  if (why) return `${head}${nextStep(q, p, raw)}</div>`;
  const given = p.data, mine = Object.keys(raw).filter((c) => given[c] !== raw[c]), has = (v) => mine.find((c) => { const u = model.value(c); return typeof u === 'number' && Math.abs(u - v) <= 1e-6 * Math.max(1, Math.abs(v)); });
  const vals = q.steps.map((s, i) => (i === q.steps.length - 1 ? q.value : s.v)), got = vals.map(has), k = got.findIndex((c) => !c), paste = Object.keys(raw).length ? 'press <b>Clear</b> and then <b>Paste the data</b>' : 'press <b>Paste the data</b>';
  if (!mine.length) return `<div class="xp"><p>${p.found ? 'Your spreadsheet has only the numbers of the question, so I cannot see your steps. Start' : `Your spreadsheet is still empty, so I cannot see your steps. Press <b>Paste the data</b> and start`} with step 1: ${q.steps[0].t}</p><p>Type in ${p.steps[0].cell}: <code>${esc(p.steps[0].f)}</code></p></div>`;
  if (got[got.length - 1]) return `<div class="xp"><p>The right answer is already in your spreadsheet, in cell ${got[got.length - 1]}. Select this cell and press <b>← cell</b>.</p></div>`;
  return `<div class="xp">${got.slice(0, k).map((c, i) => `<p>✓ Step ${i + 1} is right (your cell ${c}).</p>`).join('')}<p><b>Look at step ${k + 1}:</b> ${q.steps[k].t.replace(/\.$/, '')}.</p><p>I do not find its result in your sheet. ${p.found ? '' : `The easy way: ${paste}. `}Type in ${p.steps[k].cell}: <code>${esc(p.steps[k].f)}</code>${xlMissing(p) && `.${xlMissing(p)}`}</p></div>`;
}

// On paper only the rows with something in them, and one empty row below. With nothing in the sheet it is left out (css/ima.css, @media print)
globalThis.addEventListener?.('beforeprint', () => {
  const box = document.getElementById('sheet'), rows = box ? [...box.querySelectorAll('.gridwrap table.grid tr')].slice(1) : []; if (!onScreen?.box.isConnected || !rows.length) return;
  const last = Math.max(0, ...Object.entries(onScreen.st.raw || {}).filter(([, v]) => String(v).trim()).map(([c]) => +c.replace(/\D/g, '')));
  (box.closest('.panel') || box).classList.toggle('imaoff', !last && box.offsetParent !== null); // with SPSS, SmartPLS or RStudio open the sheet is hidden, and their work must be on the paper
  rows.forEach((tr, i) => tr.classList.toggle('imaoff', i > last));
});

// grid = the two columns (none in a lesson). read(parse) gives the answer: a number, a cell name (B4) or { error }
// st = the saved work of this question, keep() saves it, changed() runs after every change in the sheet
export function wireSheet({ q, inp, cellBtn, grid, st, keep, changed = () => {} }) {
  const links = st.links && typeof st.links === 'object' ? st.links : (st.links = {}), box = document.getElementById('sheet');
  const loadBtn = document.getElementById('loadBtn'), clearBtn = document.getElementById('clearBtn'), note = document.getElementById('commaNote');
  onScreen = { box, st };
  const look = () => { const t = commaNote(q, st.raw || {}); if (note && note.innerHTML !== t) note.innerHTML = t; };
  // on a phone more than one number must be visible: a narrow column A, until the student sets a width
  const slim = window.innerWidth < 700 && !Object.keys(st.sizes?.cols || {}).length ? { ...st.sizes, cols: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [i, i ? 62 : 88])) } : st.sizes;
  let view = null, field = null, want = false;
  loadBtn.onclick = () => { want = true; loadBtn.textContent = 'Loading…'; }; // the sheet is still on its way: the click is not lost
  const build = () => {
    if (!box.isConnected) return; // already at another question
    const model = new S.SheetModel(st.raw), copy = (x) => JSON.parse(JSON.stringify(x));
    view = new S.SheetView(box, model, (raw) => { st.raw = { ...raw }; keep(); field?.refresh(); look(); changed(); }, { sizes: slim, onSizes: (z) => { st.sizes = copy(z); keep(); }, fmt: st.fmt, onFmt: (f) => { st.fmt = copy(f); keep(); } });
    view.fbar.placeholder = 'Type a number or a formula like =B1/B2';
    field = wireAnswer(inp, 0, { view, links, save: keep });
    const set = (raw) => { view.setAll(raw); st.raw = { ...raw }; keep(); field.refresh(); look(); changed(); };
    loadBtn.textContent = 'Paste the data'; loadBtn.onclick = () => { set({ ...model.raw, ...homeData(q) }); };
    clearBtn.disabled = false; clearBtn.onclick = () => { set({}); view.resetFmt(); };
    cellBtn.addEventListener('mousedown', (ev) => ev.preventDefault()); // the selected cell stays selected
    cellBtn.onclick = () => field.linkTo(view.sel, cellBtn);
    if (grid) wireLayout(grid);
    look(); if (want) loadBtn.onclick(); else changed(); // the saved sheet can be read now
  };
  if (S) build();
  else (function get() {
    load().then(build).catch((e) => {
      console.error(e); if (!box.isConnected || view) return;
      box.innerHTML = '<p class="muted">The spreadsheet could not load. Check your internet and try again.</p><button type="button" class="btn small ghost">Try again</button>';
      box.querySelector('button').onclick = () => { box.innerHTML = '<p class="muted small">Loading the spreadsheet…</p>'; get(); };
    });
  }());
  const typed = (parse) => (t0) => {
    const t = String(t0).trim(), m = t.match(/^=?\$?([A-Za-z])\$?(\d{1,3})$/);
    if (!m || !view) return parse(t);
    const c = m[1].toUpperCase() + m[2], v = view.valueOf(c);
    if (typeof v === 'number') return { v, pct: false };
    return { error: v?.error ? `Cell ${c} shows ${v.error}, so there is no number yet. ${/\^\s*\d+\s*:/.test(st.raw?.[c] || '') ? 'A power cannot stand inside a range. Put it after the range, like =SUM(B1:D1^2), or use =SUMSQ(B1:D1).' : 'Look at the formula in this cell.'}` : `Cell ${c} is empty or has no number in it.` };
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
  return { read: (parse) => answerFrom(inp.value, links[0], typed(parse)), explain, Model: () => S?.SheetModel };
}
