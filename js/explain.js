// "Explain my mistake": reads the student's own spreadsheet and points to the place where the work goes wrong.
// No AI involved. It (1) matches the cells with the results of the solution steps, (2) follows the answer cell back
// through the cells it uses, and (3) inspects the formulas it cannot confirm: function, arguments, brackets, sign.
// Rule of the house: say less rather than guess. A cell is only called wrong when there is a concrete finding.
import { parse, FUNC_HELP } from './sheet.js';
import { esc, close, parseAnswer, candidates } from './core.js';
import { SheetModel, clock, startWork, workDone, makeCx, findFixes, setStop, ast as astOf, ser as serOf, nf, tidy, chainOf, dataOf } from './diagnose.js';
import { alignFix, sev, dirtAfter, stepPath, strong, stepNamesOf, numText } from './align.js';
import { helper, layouts } from './refs/helper.js';
import { libMatch, typedSlip, alsoWrong, mapFormula, linkNumbers, linkFormula, linkWhole } from './libcheck.js';
import { rootCause, sturdy, moveUp, steps2, copySlip, untype, shift, spoilsRight, lockRows, rowMates, shift as shiftOf, moved, wide, wideAll, helperSlip, firmFix, KEEP, setKeep, fineCells, pairRepair, powShift, allMoved, luckOf, luckyLayout } from './rootcause.js';
import { sumDiff, partText, ideaText, guessLine, bigIdea, contrast } from './reasons.js';
import { findAfter, swapAfter } from './rx.js';

// the model solution sheet of an exercise (refs/l<n>.js), or null
// dir: the folder of a course other than Finance, e.g. 'bada/'
export async function loadRef(lec, id, ex, dir = '') {
  if (ex.ref) return ex.ref; // exercises written with bada/kit.js bring their own model sheet
  let ref = null;
  try { const m = await (dir ? import(`./${dir}refs/l${lec}.js`) : import(`./refs/l${lec}.js`)); const f = m.default[id]; ref = f ? f(ex, helper(ex)) : null; } catch (_) { return null; }
  // the library of typical mistakes for this exercise (js/mistakes/l<n>.js), if there is one
  if (ref) try { const m = await (dir ? import(`./${dir}mistakes/l${lec}.js`) : import(`./mistakes/l${lec}.js`)); const f = m.default[id]; ref.lib = f ? f(ex, helper(ex), ref) || [] : []; } catch (_) { ref.lib = []; }
  if (ref) layouts(ref);
  return ref;
}

const sameV = (u, v) => typeof u === 'number' && typeof v === 'number' && Math.abs(u - v) <= 1e-7 * Math.max(1e-6, Math.abs(v));
// which of the good ways did the student follow? First the one whose known mistakes explain the whole answer. Then the
// one where the smallest change of the student's own formulas makes the answer right.
function pickLayout(raw, data, ref, ai, ansRef) {
  if (!ref || !ref.alts || !ref.alts.length || !ansRef) return ref;
  const all = [ref, ...ref.alts], hits = all.map((r) => { try { const m = libMatch({ raw, data, ref: r, ai, ansRef }); return m && m.full ? m : null; } catch (_) { return null; } });
  const S = new SheetModel(raw), val = (c) => { try { return S.value(c); } catch (_) { return NaN; } }, mine = chainOf(raw, ansRef).filter((c) => data[c] === undefined);
  const known = all.map((r) => { const M = new SheetModel({ ...data, ...r.cells }), vs = chainOf({ ...data, ...r.cells }, r.answers[ai]).map((c) => { try { return M.value(c); } catch (_) { return NaN; } }); return mine.filter((c) => vs.some((v) => sameV(val(c), v))).length; });
  const full = all.map((_, i) => i).filter((i) => hits[i]);
  // a layout with typed numbers cannot move along with the question: every lucky formula would pass its tests
  const wd = [moved(data, 7), moved(data, 29)], go = (r, d) => { try { return new SheetModel({ ...data, ...r.cells, ...d }).value(r.answers[ai]); } catch (_) { return NaN; } }, moves = all.map((r, i) => i === 0 || wd.every((d) => { const u = go(ref, d); return typeof u !== 'number' || sameV(go(r, d), u); }));
  const lk = (i) => { try { return luckyLayout(all[i], ref, data, ai); } catch (_) { return false; } };
  // the known mistake that sits earliest in the student's sheet
  if (full.length) { const up = (i) => chainOf(raw, hits[i].hits[0].cell).length; full.sort((x, y) => hits[x].hits.length - hits[y].hits.length || (lk(x) ? 1 : 0) - (lk(y) ? 1 : 0) || up(x) - up(y) || known[y] - known[x] || x - y); return all[full[0]]; }
  // a repair that spoils another right ANSWER of the student is not the way to go
  const hurts = (set) => { try { const M = new SheetModel({ ...data, ...ref.cells }), av = ref.answers.filter((_, j) => j !== ai).map((c) => M.value(c)).filter((v) => typeof v === 'number' && ![0, 1].includes(v)), ok = (v) => av.some((x) => sameV(v, x)), S1 = new SheetModel({ ...raw, ...set }); return Object.keys(raw).some((c) => data[c] === undefined && !(c in set) && !mine.includes(c) && String(raw[c])[0] === '=' && ok(val(c)) && !ok(S1.value(c))); } catch (_) { return false; } };
  let best = null; const t0 = clock();
  all.forEach((r, i) => {
    if (!moves[i] || (best && clock() - t0 > 500)) return;
    let rc = null; try { rc = rootCause({ raw, data, ref: r, ai, ansRef, budgetMs: 200 }); } catch (_) { rc = null; }
    if (!rc) return;
    const list = rc.group ? rc.fixes.slice(0, 1) : rc.fixes, cost = list.reduce((t, f) => t + steps2(String(raw[f.cell]), f.raw).d, 0) + 2 * (list.length - 1) + (r !== ref && hurts(rc.set) ? 30 : 0) + (lk(i) ? 2.5 : 0);
    if (!best || cost < best.cost - 1e-9) best = { r, cost };
  });
  if (best) return best.r;
  known.forEach((_, i) => { if (!moves[i]) known[i] = -1; else if (lk(i)) known[i] -= 0.5; });
  return all[known.indexOf(Math.max(...known))];
}

const FIN = ['PV', 'FV', 'PMT', 'NPER', 'RATE', 'NPV', 'IRR', 'EFFECT', 'NOMINAL'];
const WHAT = {
  PV: 'what money is worth <b>today</b> (present value)', FV: 'what money grows to at a <b>later date</b> (future value)',
  PMT: 'the size of a <b>regular payment</b>', NPER: 'the <b>number of periods</b>', RATE: 'the <b>interest rate</b> per period',
  NPV: 'the value today of a list of <b>different</b> cash flows', IRR: 'the <b>rate</b> that makes the NPV zero',
  EFFECT: 'the <b>effective</b> yearly rate from a quoted rate', NOMINAL: 'the <b>quoted</b> rate from an effective rate',
};
const ARGWORD = { rate: 'the interest rate per period', nper: 'the number of periods', pmt: 'the payment each period', pv: 'the amount today', fv: 'the amount at the end', type: 'when payments come (0 = end, 1 = start of the period)' };
const num = (x) => (Math.abs(x) >= 1000 ? x.toLocaleString('en-US', { maximumFractionDigits: 2 }) : (+x.toFixed(Math.abs(x) < 1 ? 6 : 4)).toString());
const strip = (html) => String(html).replace(/<[^>]+>/g, '');
const short = (html, k = 110) => { const t = strip(html); return esc(t.length > k ? t.slice(0, k) + '…' : t); };

// first number of a step result such as "1,177.05", "12.34% per half-year", "3.46 years"
function stepValue(v) {
  const m = String(v ?? '').replace(/−/g, '-').match(/^\s*(-?\d[\d,]*(?:\.\d+)?)(\s*%)?/);
  if (!m) return null;
  const dec = (m[1].split('.')[1] || '').length, pct = !!m[2];
  return { value: parseFloat(m[1].replace(/,/g, '')) / (pct ? 100 : 1), tol: 0.6 * Math.pow(10, -dec) / (pct ? 100 : 1), sd: m[1].replace(/[^\d]/g, '').replace(/^0+/, '').length };
}
const near = (u, v, tol = 0) => Math.abs(u - v) <= Math.max(tol, 0.002 * Math.abs(v), 1e-9);

function walk(n, f) {
  if (!n || typeof n !== 'object') return;
  f(n);
  if (n.k === 'bin') { walk(n.l, f); walk(n.r, f); } else if (n.k === 'neg' || n.k === 'pct') walk(n.e, f); else if (n.k === 'fn') n.args.forEach((a) => walk(a, f));
}
function refsOf(ast) {
  const out = new Set();
  walk(ast, (n) => {
    if (n.k === 'ref') out.add(n.v);
    if (n.k === 'range') {
      const c1 = n.a.charCodeAt(0), c2 = n.b.charCodeAt(0), r1 = +n.a.slice(1), r2 = +n.b.slice(1);
      if (Math.max(r1, r2) > 60) return;
      for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) out.add(String.fromCharCode(c) + r);
    }
  });
  return [...out];
}
const fnsOf = (ast) => { const out = []; walk(ast, (n) => { if (n.k === 'fn') out.push(n); }); return out; };
const tryParse = (src) => { try { return parse(String(src).replace(/^\s*=/, '')); } catch (_) { return null; } };
const evalNode = (model, node) => { try { const v = model.evalAst(node, new Set()); return v === undefined ? 0 : Array.isArray(v) ? v : v; } catch (_) { return NaN; } };
const finNames = (x) => (String(x || '').toUpperCase().match(/[A-Z][A-Z.]*(?=\()/g) || []).filter((f) => FIN.includes(f));

// ---- brackets and order of operations ----
function bracketNotes(raw) {
  const t = raw.replace(/\s/g, '').toUpperCase(), out = [];
  const REF = '\\$?[A-Z]\\$?\\d+', NUM = '\\d*\\.?\\d+%?';
  if (new RegExp(`/1\\+`).test(t)) out.push('Your formula has <code>/1+…</code>. Excel divides by 1 first and adds the rest afterwards. Put the sum in brackets: <code>/(1+r)</code>.');
  if (new RegExp(`(^|[^(\\w.])1\\+(${REF}|${NUM})\\^`).test(t)) out.push('In <code>1+r^t</code> only r is raised to the power. Put the sum in brackets: <code>(1+r)^t</code>.');
  if (new RegExp(`\\^-?(1|${REF})/(${REF}|\\d)`).test(t)) out.push('A fraction as a power needs brackets, like <code>^(1/12)</code>. Without them Excel raises to the first number and then divides.');
  return out;
}

// ---- compare the arguments of one function call with the solution's call ----
function argNotes(fn, mine, want) {
  const names = (FUNC_HELP[fn]?.[0] || '').split(',').map((x) => x.trim().replace(/[[\]]/g, ''));
  const out = [], nm = (i) => names[i] || `argument ${i + 1}`;
  const a = mine.map((x) => (typeof x === 'number' ? x : NaN)), b = want.map((x) => (typeof x === 'number' ? x : NaN));
  const k = Math.min(a.length, b.length, 4);
  if (k >= 2 && a.slice(0, k).every(isFinite) && b.slice(0, k).every(isFinite)) {
    const sa = a.slice(0, k).map(Math.abs).sort((x, y) => x - y), sb = b.slice(0, k).map(Math.abs).sort((x, y) => x - y);
    const perm = sa.every((x, i) => near(x, sb[i])), moved = a.slice(0, k).filter((x, i) => !near(Math.abs(x), Math.abs(b[i]))).length;
    if (perm && moved >= 2) return { notes: [`You have the right numbers, but in the <b>wrong order</b>. ${fn} wants them like this: <code>${fn}(${FUNC_HELP[fn][0]})</code>. You wrote them as ${a.slice(0, k).map(num).join(', ')}.`], diff: moved, idx: [] };
  }
  let diff = 0, omit = false; const idx = [];
  for (let i = 0; i < b.length; i++) {
    if (!isFinite(b[i])) continue;
    const mi = i < a.length ? a[i] : 0;
    if (!isFinite(mi) || near(Math.abs(mi), Math.abs(b[i]))) continue;
    diff++;
    let why = '';
    const ratio = b[i] !== 0 ? mi / b[i] : NaN, name = nm(i);
    if (/rate/.test(name)) {
      if ([12, 2, 4, 52, 365].some((m) => near(ratio, m))) why = ` You used the rate for a whole year. The periods here are shorter, so divide the yearly rate by ${Math.round(ratio)}.`;
      else if (near(ratio, 100)) why = ' It looks like you typed the percentage as a whole number. Type 6% or 0.06, not 6.';
      else if ([1 / 12, 1 / 2, 1 / 4].some((m) => near(ratio, m))) why = ' You divided the rate, but here one period is a whole year.';
    } else if (/nper/.test(name)) {
      if ([12, 2, 4].some((m) => near(1 / ratio, m))) why = ` You used the number of years. There are ${Math.round(1 / ratio)} payments each year, so multiply the years by ${Math.round(1 / ratio)}.`;
      else if (Math.abs(Math.abs(mi - b[i]) - 1) < 1e-9) why = ' You are one period off. Count the payments from the first to the last.';
    } else if (/type/.test(name)) why = b[i] === 1 ? ' Payments come at the <b>start</b> of each period here, so this must be 1.' : ' Payments come at the <b>end</b> of each period here, so this must be 0 or left empty.';
    else if (b[i] === 0) why = ' There is no such cash flow in this step, so this should be 0 or left empty.';
    else if (mi === 0) { why = ' You left this out, but this step needs it.'; omit = true; }
    out.push(`<b>${esc(name)}</b>, ${ARGWORD[name] || `argument ${i + 1}`}: you have ${num(mi)}, but it should be ${num(Math.abs(b[i]))}.${why}`);
    idx.push(i);
  }
  return { notes: out, diff, idx, omit };
}

// ---- what a formula uses, in plain words ----
function usesNote(cell, nameCell) {
  const refs = [...new Set(refsOf(cell.ast))].slice(0, 6);
  return `Your formula uses ${refs.map(nameCell).join(', ')}. Ask yourself: are these the numbers this step needs, and is each one in the right place?`;
}

// ---- error cells ----
const KNOWN = Object.keys(FUNC_HELP);
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function errNotes(cell, model, cells) {
  const e = cell.err, raw = cell.raw, notes = [];
  // the error may come from a cell this formula points to
  const from = cell.ast ? refsOf(cell.ast).map((r) => cells[r]).find((c) => c && c.err) : null;
  if (from && from !== cell) return [`The error comes from cell <b>${from.ref}</b>, which this formula uses. Fix ${from.ref} first.`];
  if (e === '#NAME?') {
    const names = (raw.toUpperCase().match(/[A-Z][A-Z0-9.]*(?=\s*\()/g) || []).filter((n) => !KNOWN.includes(n));
    const words = (raw.toUpperCase().match(/[A-Z]{2,}[A-Z0-9]*/g) || []).filter((n) => !KNOWN.includes(n) && !/^[A-Z]\d+$/.test(n));
    const bad = names[0] || words[0];
    if (bad) {
      const best = KNOWN.map((k) => ({ k, d: lev(bad, k) })).sort((x, y) => x.d - y.d)[0];
      notes.push(names.length ? `The sheet does not know the function <b>${esc(bad)}</b>.${best && best.d <= 2 ? ` Did you mean <b>${best.k}</b>? <code>${best.k}(${FUNC_HELP[best.k][0] || ''})</code>` : ' Check the spelling, or pick the function from the Formulas tab.'}` : `The sheet reads <b>${esc(bad)}</b> as a name it does not know. ${best && best.d <= 2 ? `Did you mean the function <b>${best.k}</b>? A function needs brackets: <code>${best.k}(…)</code>.` : 'Text cannot be used in a calculation. Point to a cell, like B2, or type a number.'}`);
    } else notes.push('The sheet does not know a name in this formula. Check how the function is spelled.');
  } else if (e === '#DIV/0!') {
    const empty = cell.ast ? refsOf(cell.ast).filter((r) => model.raw[r] === undefined || model.raw[r] === '') : [];
    notes.push(empty.length ? `The formula divides by an empty cell: <b>${empty.join(', ')}</b> has nothing in it. Check that you point to the right cell.` : 'The formula divides by zero. Check the cell or the part that you divide by: it gives 0.');
  } else if (e === '#NUM!') {
    const f = cell.ast ? fnsOf(cell.ast).find((q) => ['RATE', 'NPER', 'IRR'].includes(q.name)) : null;
    const short = cell.ast ? fnsOf(cell.ast).find((q) => FUNC_HELP[q.name] && q.args.filter((x) => x && x.k !== 'empty').length < FUNC_HELP[q.name][0].split(',').filter((x) => !x.includes('[')).length) : null;
    if (short) notes.push(`<b>${short.name}</b> is not finished. It needs these parts, with a comma between them: <code>${short.name}(${FUNC_HELP[short.name][0]})</code>. The parts in [ ] can be left out.`);
    else if (f && f.name === 'IRR') notes.push('IRR needs both money you pay (a minus number) and money you receive (plus numbers) in its range. Start the range at year 0, where the amount you pay is a negative number.');
    else if (f) {
      const v = f.args.map((x) => evalNode(model, x)), idx = f.name === 'RATE' ? [1, 2, 3] : [1, 2, 3], nm = FUNC_HELP[f.name][0].split(',').map((x) => x.trim().replace(/[\[\]]/g, ''));
      const money = idx.map((i) => ({ i, v: v[i] })).filter((q) => typeof q.v === 'number' && q.v !== 0);
      if (money.length >= 2 && (money.every((q) => q.v > 0) || money.every((q) => q.v < 0))) notes.push(`All the amounts in ${f.name} have the same sign (${money.map((q) => `${nm[q.i]} = ${num(q.v)}`).join(', ')}). ${f.name} needs money going both ways: what you <b>pay</b> is a minus number and what you <b>receive</b> is a plus number. Put a minus in front of one of them, for example the ${nm[money[0].i]}.`);
      else notes.push(`${f.name} cannot find an answer with these numbers. Check the sign of each amount (what you pay is minus, what you receive is plus) and that each number is in the right place: <code>${f.name}(${FUNC_HELP[f.name][0]})</code>.`);
    } else notes.push('The sheet cannot work this out with these numbers. A square root or LN of a negative number is a common reason. Check the numbers that go into the function.');
  } else if (e === '#CIRC!') notes.push('The formula points back to its own cell. A formula cannot use its own result.');
  else if (e === '#VALUE!') notes.push('The formula uses a cell with text, or an empty place where a number is needed. Check every cell it points to.');
  else if (e === '#REF!') notes.push('The formula points to a cell that does not exist. Check the cell names.');
  else {
    if (/\d,\d/.test(raw) && !/\d,\d{3}(?!\d)/.test(raw)) notes.push('Write decimals with a <b>point</b>: 0.05, not 0,05. In this sheet the comma splits the parts of a function.');
    else if (/\d,\d{3}(?!\d)/.test(raw)) notes.push('Do not use a comma inside a big number: write 12000, not 12,000. The comma splits the parts of a function. For decimals, use a point: 0.05.');
    else if (/[×÷]|\d\s*x\s*\d/i.test(raw)) notes.push('Use <code>*</code> to multiply and <code>/</code> to divide.');
    else if (/[+\-*/^,(]\s*$/.test(raw)) notes.push('The formula stops too early. Something is missing at the end.');
    else if (/[A-Z]\d+\s*\^\s*\d+\s*:\s*\$?[A-Z]/i.test(raw)) notes.push('A range is only two cell names with <b>:</b> between them, like <code>B1:D1</code>. Put the power after the range: <code>=SUM(B1:D1^2)</code>, or use <code>=SUMSQ(B1:D1)</code>.');
    else notes.push('The sheet cannot read this formula. Check the brackets and the commas.');
  }
  return notes;
}

// ---- main ----
let born = 0; // when this explanation started
let BAN = null; // known mistakes that were tried and cannot be repaired in the cell that was found
let ORIG = {}; // the sheet as the student typed it
let inTyped = false; // while the second mistake of a sheet with a typed helper is looked for
let keepMore = ''; // a cell that is put right already while the rest is explained
let typedAs = null; // the cell that the student typed as a number, while its known mistake is explained
// ex: generated exercise, ai: index of the answer, model: the student's SheetModel, typed: text in the answer box, dataRaw: the given cells
export function explain(ex, ai, model, typed, dataRaw, refSheet = null) {
  startWork(); ORIG = { ...model.raw };
  let tip = ''; const ref0 = refSheet; if (refSheet && globalThis.__XP_LINK !== 0) refSheet = linkNumbers(refSheet, dataRaw);
  // a mistake from the library that is made with typed numbers must be matched on the sheet as it is
  const known = (S, set) => { const c0 = String(typed).replace(/[=$\s]/g, '').toUpperCase(), full = (raw) => [...new Set([refSheet, ...(refSheet.alts || []), ref0, ...((ref0 && ref0.alts) || [])])].some((r) => { try { const m = libMatch({ raw, data: dataRaw, ref: r, ai, ansRef: c0 }); return m && m.full; } catch (_) { return false; } }); return full({ ...S.raw }) && !full({ ...S.raw, ...set }); };
  if (refSheet && globalThis.__XP_TYPED !== 0) {
    const cell = String(typed || '').replace(/[=$\s]/g, '').toUpperCase();
    try { const set = /^[A-Z]\d{1,3}$/.test(cell) && untype({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ansRef: cell }); if (set && !known(model, set)) { model = new SheetModel({ ...model.raw, ...set }); const ks = Object.keys(set); tip = `<p class="muted small">Tip: you typed numbers by hand in ${ks.length > 3 ? 'several cells' : ks.join(' and ')}. I read them as the cells they come from. Click the cells instead of typing: then a wrong number is easier to see.</p>`; } } catch (er) { if (globalThis.__XP_DEBUG) throw er; }
  }
  // numbers of the question typed in another size (28 for 28%): the known mistakes with typed numbers fit only the sheet as it was written
  if (ref0 !== refSheet && /^[A-Z]\d{1,3}$/.test(String(typed || '').replace(/[=$\s]/g, '').toUpperCase())) try {
    const c0 = String(typed).replace(/[=$\s]/g, '').toUpperCase(), D = new SheetModel(dataRaw), gv = Object.keys(dataRaw).map((c) => D.value(c)).filter((v) => typeof v === 'number' && v !== 0 && ![1, 2, 12, 100].includes(v));
    const typedNo = chainOf({ ...model.raw }, c0).filter((c) => dataRaw[c] === undefined).some((c) => findAfter(model.raw[c], 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').map((t) => (t.endsWith('%') ? parseFloat(t) / 100 : +t)).some((v) => ![0, 1, 2, 12, 100].includes(v) && gv.some((g) => [1, 100, 0.01].some((k) => Math.abs(g * k - v) <= 1e-9 * Math.abs(v)))));
    if (typedNo) { const full = (R) => [R, ...(R.alts || [])].some((r) => { const m = libMatch({ raw: { ...model.raw }, data: dataRaw, ref: r, ai, ansRef: c0 }); return m && m.full; }); if (!full(refSheet) && full(ref0)) refSheet = ref0; }
  } catch (_) {}
  // a wrong step typed as a number: when it is exactly the number of one known mistake, explain that mistake
  if (refSheet && globalThis.__XP_TYPEDSLIP !== 0) try {
    const c0 = String(typed || '').replace(/[=$\s]/g, '').toUpperCase(), ts = /^[A-Z]\d{1,3}$/.test(c0) && typedSlip({ raw: { ...model.raw }, data: dataRaw, refs: [refSheet, ...(refSheet.alts || [])], ai, ansRef: c0 });
    if (ts) {
      typedAs = ts; setStop(clock() + 1100 * (globalThis.__XP_SLOW || 1)); let h = '';
      try { h = explainSheet(ex, ai, new SheetModel({ ...model.raw, ...ts.set }), typed, dataRaw, refSheet); } finally { typedAs = null; setStop(Infinity); }
      if (/^<div class="xp" data-dx="lib1/.test(h) && h.includes(`cell <b>${ts.cell}</b><p class="xp-what">`)) return h.replace('data-dx="lib1:', 'data-dx="lib1:typed-');
    }
  } catch (er) { typedAs = null; if (globalThis.__XP_DEBUG) throw er; }
  setStop(clock() + 1100 * (globalThis.__XP_SLOW || 1));
  try { let h = explainSheet(ex, ai, model, typed, dataRaw, refSheet); h = rateSign(ex.answers[ai], model, typed, dataRaw, h) || h; return tip && /^<div class="xp" data-dx="(lib|root|copy|fix|step)/.test(h) ? h.replace(/<\/div>$/, `${tip}</div>`) : h; } finally { setStop(Infinity); }
}
// RATE gives #NUM! when all its money amounts have the same sign: that comes first, whatever else is wrong
function rateSign(a, model, typed, dataRaw, h) {
  try {
    const c0 = String(typed || '').replace(/[=$\s]/g, '').toUpperCase(); if (!/^[A-Z]\d{1,3}$/.test(c0) || /\bminus\b/i.test(strip(h))) return '';
    const v0 = model.value(c0); if (!v0 || !v0.error) return '';
    for (const c of chainOf({ ...model.raw }, c0)) {
      if (dataRaw[c] !== undefined || !/RATE\(/i.test(String(model.raw[c]))) continue; let v; try { v = model.value(c); } catch (_) { continue; } if (!v || v.error !== '#NUM!') continue;
      const t = tryParse(model.raw[c]), f = t && fnsOf(t).find((q) => q.name === 'RATE'); if (!f || f.args.length < 3) continue;
      const nm = ['', 'pmt', 'pv', 'fv'], m = [1, 2, 3].map((i) => ({ i, v: f.args[i] ? evalNode(model, f.args[i]) : 0 })).filter((q) => typeof q.v === 'number' && q.v !== 0); if (m.length < 2 || !(m.every((q) => q.v > 0) || m.every((q) => q.v < 0))) continue;
      const q = m.find((x) => x.i === 2) || m[0], s0 = serOf(f.args[q.i]);
      return `<div class="xp" data-dx="fix1:ratesign"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${c !== c0 ? `<p>Your answer cell ${c0} builds on ${c}. The mistake is in ${c}.</p>` : ''}<div class="xp-bad"><b>Where it goes wrong:</b> cell <b>${c}</b><p class="xp-what"><b>What is wrong:</b> <b>RATE cannot find a rate.</b> RATE needs money that goes both ways: what you pay is a minus number, what you receive is a plus number. Here all amounts have the same sign: ${m.map((x) => `${nm[x.i]} = ${num(x.v)}`).join(', ')}. So RATE gives an error.</p><p class="xp-how"><b>How to fix it, step by step:</b></p><ol class="xp-steps"><li>Click cell ${c}.</li><li>Put a minus in front of the amount at the ${nm[q.i]} place: <code>${esc(f.args[q.i].k === 'ref' || f.args[q.i].k === 'num' ? `-${s0}` : `-(${s0})`)}</code>.</li><li>Press Enter. The error goes away. When the answer is still not right, click Explain again.</li></ol></div></div>`;
    }
  } catch (_) {} return '';
}
// =B5/E1*1 below =B4/E1*C4: the 1 stands for a number of this row, so the cell is more than a weight
const timesOne = (raw, data, c) => { const f = String(raw[c] ?? '').replace(/[\s$]/g, ''), m = f.match(/^=(.+)\*1$/); if (!m) return false; const sk = (x) => x.replace(/\d+/g, '#'); return [-1, 1].some((d) => { const y = c[0] + (+c.slice(1) + d), g = String(raw[y] ?? '').replace(/[\s$]/g, '').match(/^=(.+)\*[A-Z]\d+$/); return data[y] === undefined && !!g && sk(g[1]) === sk(m[1]); }); };
// a cell that is right is never named as the mistake. Only when no other repair exists the search looks at all cells again
function explainSheet(ex, ai, model, typed, dataRaw, refSheet) {
  const old = KEEP, c0 = String(typed || '').replace(/[=$\s]/g, '').toUpperCase(); let keep = new Set(), typedOk = {};
  if (refSheet && refSheet.answers && globalThis.__XP_KEEP !== 0 && /^[A-Z]\d{1,3}$/.test(c0) && model.raw[c0] !== undefined) { try { const m = fineCells({ ...model.raw }, dataRaw, [refSheet, ...(refSheet.alts || [])], c0, ai); keep = new Set([...m.keys()].filter((c) => m.strong.has(c) && !timesOne(model.raw, dataRaw, c))); m.forEach((f, c) => { if (f && !typedAs && !timesOne(model.raw, dataRaw, c)) typedOk[c] = f; });
      // a right cell with typed numbers does not move along when the tests change the question: read it as the step that it is. Not when a known mistake fits only the sheet as it is
      if (Object.keys(typedOk).length) { const full = (raw) => [refSheet, ...(refSheet.alts || [])].some((r) => { const q = libMatch({ raw, data: dataRaw, ref: r, ai, ansRef: c0 }); return q && q.full; }), S2 = new SheetModel({ ...model.raw, ...typedOk }); if (!sameV(S2.value(c0), model.value(c0)) || (full({ ...model.raw }) && !full({ ...S2.raw }))) typedOk = {}; else model = S2; } } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
  if (keepMore) keep.add(keepMore);
  const tk = clock(); try { setKeep(keep); const h = explainSheet0(ex, ai, model, typed, dataRaw, refSheet); if (!keep.size || /^<div class="xp" data-dx="(?:lib|root|copy|fix)/.test(h)) return h; if (clock() - tk > 900) return h; setKeep(new Set()); const g = explainSheet0(ex, ai, model, typed, dataRaw, refSheet); return /^<div class="xp" data-dx="(?:lib|root|copy|fix)/.test(g) ? g : h; } finally { setKeep(old); }
}
function explainSheet0(ex, ai, model, typed, dataRaw, refSheet) {
  if (!inTyped) born = clock(); const lateBy = (ms) => clock() - born > ms * (globalThis.__XP_SLOW || 1);
  const mainRef = refSheet, refSheet0 = refSheet;
  if (refSheet && refSheet.alts && refSheet.alts.length && globalThis.__XP_ALT !== 0) {
    const cell = String(typed || '').replace(/[=$\s]/g, '').toUpperCase();
    try { refSheet = pickLayout({ ...model.raw }, dataRaw, refSheet, ai, /^[A-Z]\d{1,3}$/.test(cell) ? cell : null); } catch (er) { if (globalThis.__XP_DEBUG) throw er; }
  }
  const a = ex.answers[ai], out = [];
  const given = new SheetModel(dataRaw), givenVals = new Set(Object.values(dataRaw).map(String));
  // numbers the student typed in themselves count as given when they equal a number from the question (6% and 0.06 are the same)
  const givenNums = Object.keys(dataRaw).map((r) => { try { return given.value(r); } catch (_) { return null; } }).filter((x) => typeof x === 'number');

  // 1. the cells
  const cells = {};
  Object.keys(model.raw).forEach((ref) => {
    let v; try { v = model.value(ref); } catch (_) { v = { error: '#CIRC!' }; }
    const raw = String(model.raw[ref]), isF = raw[0] === '=';
    cells[ref] = { ref, raw, v, isF, isGiven: !isF && (givenVals.has(raw) || (typeof v === 'number' && givenNums.some((g) => Math.abs(g - v) <= 1e-9 * Math.max(1, Math.abs(g))))), err: v && v.error, ast: isF ? tryParse(raw) : null };
  });
  const byPos = (x, y) => x.ref.slice(1) - y.ref.slice(1) || x.ref.localeCompare(y.ref);
  const work = Object.values(cells).filter((c) => typeof c.v === 'number' && !c.isGiven).sort(byPos);

  // 2. checkpoints: the results of the solution steps, in order, plus the answers
  const cps = [];
  ex.steps.forEach((st, j) => { const sv = st.v ? stepValue(strip(st.v)) : null; if (sv) cps.push({ j, st, ...sv }); });
  ex.answers.forEach((b, j) => {
    const c = cps.find((q) => q.ans === undefined && near(q.value, b.value, q.tol));
    if (c) { c.ans = j; c.kind = b.kind; c.exact = b.value; return; }
    // the answer may be the second result of a step, such as "12.1% and 14.3%"
    const sj = ex.steps.findIndex((st) => st.v && (strip(st.v).replace(/−/g, '-').match(/-?\d[\d,]*(?:\.\d+)?\s*%?/g) || []).some((s0) => { const q = stepValue(s0); return q && near(q.value, b.value, q.tol); }));
    if (sj >= 0) cps.push({ j: sj + 0.5, st: ex.steps[sj], value: b.value, tol: 0, ans: j, kind: b.kind, exact: b.value });
    else cps.push({ j: 1000 + j, st: { t: esc(b.label) }, value: b.value, tol: 0, ans: j, kind: b.kind, exact: b.value });
  });
  cps.sort((x, y) => x.j - y.j);
  // the formula of a step; when a step shows two formulas, the one that gives this result
  const stepAst = (cp) => {
    const parts = String(cp.st.x || '').split(/\s+and\s+|\s{2,}|;/).map((x) => x.trim()).filter(Boolean);
    for (const x of parts.length > 1 ? parts : [String(cp.st.x || '')]) {
      const ast = tryParse(x), v = ast ? evalNode(given, ast) : NaN;
      if (ast && typeof v === 'number' && (near(v, cp.value, cp.tol) || near(-v, cp.value, cp.tol))) return ast;
    }
    return null;
  };
  const hit = (v, c) => (c.exact !== undefined ? close(v, c.exact, c.kind, c.ans !== undefined ? ex.answers[c.ans].dp : undefined) : near(v, c.value, c.tol));
  const myCp = cps.find((c) => c.ans === ai);
  const relevant = cps.filter((c) => c.j <= myCp.j);
  const matchAny = (v) => cps.find((c) => hit(v, c));
  const cellFor = (cp) => work.find((w) => hit(w.v, cp));
  // numbers that appear inside the text of the solution steps (helper values such as a monthly rate)
  const soft = [];
  ex.steps.forEach((st) => (st.x || st.v) && (strip(st.t).replace(/−/g, '-').match(/-?\d[\d,]*(?:\.\d+)?%?/g) || []).forEach((s0) => {
    const pct = s0.endsWith('%'), body = s0.replace(/[%,]/g, ''), dec = (body.split('.')[1] || '').length, v = parseFloat(body) / (pct ? 100 : 1);
    if (isFinite(v) && (Math.abs(parseFloat(body)) > 12 || dec > 0)) soft.push({ v, tol: 0.6 * Math.pow(10, -dec) / (pct ? 100 : 1) });
  }));
  const isSoft = (v) => soft.some((q) => Math.abs(v - q.v) <= Math.max(q.tol, 1e-9 * Math.abs(q.v)));
  // a cell is trusted when it is given, matches a step, shows a helper value of the solution, or feeds a cell that matches a step
  const trusted = new Set();
  const trust = (c) => { if (!c || trusted.has(c.ref)) return; trusted.add(c.ref); if (c.ast) refsOf(c.ast).forEach((r) => trust(cells[r])); };
  Object.values(cells).forEach((c) => { if (c.isF && typeof c.v === 'number' && matchAny(c.v)) trust(c); });
  const isOk = (c) => c.isGiven || trusted.has(c.ref) || (typeof c.v === 'number' && (!!matchAny(c.v) || isSoft(c.v)));

  // 3. which cell is the student's answer?
  const t = String(typed || '').trim(), m = t.match(/^=?\$?([A-Za-z])\$?(\d{1,3})$/);
  let ansCell = m ? cells[(m[1] + m[2]).toUpperCase()] || null : null, typedC = [];
  if (!m) { typedC = candidates(parseAnswer(t), a.kind); ansCell = work.find((c) => typedC.some((u) => near(c.v, u, 0.006) && Math.abs(c.v - u) <= 0.006 * Math.max(1, Math.abs(u)))) || null; }
  // a rate typed without the % sign: 0.5 can be 50% or 0.5%. It is 50% when that is clearly the size of the right answer.
  const p0 = m ? null : parseAnswer(t), asPart = a.kind === 'pct' && p0 && !p0.error && !p0.pct && p0.alt === undefined && Math.abs(p0.v) <= 1 && p0.v / a.value > 0.2 && p0.v / a.value < 5;
  const myValue = ansCell && typeof ansCell.v === 'number' ? ansCell.v : asPart ? p0.v : typedC.length ? typedC[typedC.length - 1] : null;

  // 4. what is already right
  const found = relevant.filter((c) => c !== myCp).map((c) => ({ c, cell: cellFor(c) })).filter((x) => x.cell);
  const lastFound = relevant.reduce((mx, c, i) => (c !== myCp && cellFor(c) ? i : mx), -1);
  const missing = relevant.filter((c, i) => i > lastFound && !cellFor(c));
  const nextStep = missing[0] || myCp;
  const relFns = [...new Set(relevant.flatMap((c) => finNames(c.st.x)))];

  // 4b. try small repairs of the student's own formulas: a finding counts only when the sheet then gives the right answer
  let rep = null, cx = null;
  const stepNames = refSheet ? stepNamesOf(dataRaw, refSheet) : null;
  try { cx = makeCx({ raw: { ...model.raw }, data: dataRaw, ansRef: ansCell ? ansCell.ref : '', a, targets: [], soft, text: '', stepNames }); } catch (_) { cx = null; }
  const nameCell = (ref) => { try { return cx ? cx.cell(ref) : `<code>${ref}</code>`; } catch (_) { return `<code>${ref}</code>`; } };
  // ----- step-by-step pieces of a finding -----
  const ROLE = { rate: 'the interest rate per period', nper: 'the number of periods', pmt: 'the payment every period', pv: 'the amount today', fv: 'the amount at the end', type: 'payments at the end (0) or start (1)', number1: 'a number', number2: 'another number' };
  // a formula read out in words: which cells it uses and, inside a function, which job each number has
  const wordsOf = (raw) => {
    const t = typeof raw === 'string' && raw[0] === '=' ? astOf(raw) : null; if (!t) return '';
    const parts = [];
    (function go(n) {
      if (!n) return;
      if (n.k === 'fn' && FUNC_HELP[n.name] && n.args.length && n.args.length <= 6 && n.args.every((x) => x.k !== 'range')) {
        const names = FUNC_HELP[n.name][0].split(',').map((x) => x.trim().replace(/[[\]]/g, ''));
        if (names.length >= n.args.length && !names.some((x) => x === '...')) {
          parts.push(`<b>${n.name}</b> gets ${n.args.map((x, i) => `${ROLE[names[i]] ? `${names[i]} (${ROLE[names[i]]})` : names[i]} = ${x.k === 'ref' ? nameCell(x.v) : x.k === 'neg' && x.e.k === 'ref' ? `minus ${nameCell(x.e.v)}` : `<code>${esc(serOf(x))}</code>`}`).join(', ')}.`);
          return;
        }
      }
      ['l', 'r', 'e'].forEach((k) => n[k] && go(n[k])); (n.args || []).forEach(go);
    })(t);
    if (parts.length) return parts.join(' ');
    const refs = [...new Set((raw.match(/\$?[A-Z]\$?\d+/g) || []).map((x) => x.replace(/\$/g, '')))].slice(0, 5);
    return refs.length ? `It uses ${refs.map(nameCell).join(', ')}.` : '';
  };
  // a formula written with its numbers instead of cell names: =B1*(1+B2*B3) -> 5,500 × (1 + 10.5% × 33)
  let negIn = ''; // the last numbers line in which "minus a negative number" was written as a plus
  const numsOf = (raw, prior) => {
    const t = typeof raw === 'string' && raw[0] === '=' ? astOf(raw) : null; if (!t || !/[A-Z]\$?\d/.test(raw)) return '';
    let M = model; if (prior && Object.keys(prior).length) { try { M = new SheetModel({ ...model.raw, ...prior }); } catch (_) { M = model; } }
    // 3+--57,354 reads badly: minus a minus is a plus
    try { const x = numText(t, { num: (r) => { const v = M.value(r); return typeof v === 'number' ? v : NaN; } }, (r, v) => (cx ? cx.pctLike(r, v, model.raw) : false)).replace(/([+\-*\/(,]\s*)--/g, '$1').replace(/\+\s*-/g, '- '), y = x.replace(/-\s*-/g, '+ '); negIn = x !== y ? y : ''; return y; } catch (_) { return ''; }
  };
  // the value a cell shows after a change
  const afterVal = (cell, set, prior) => { try { const v = new SheetModel({ ...model.raw, ...(prior || {}), ...set }).value(cell); return typeof v === 'number' ? nf(v) + (a.kind === 'pct' && ansCell && cell === ansCell.ref && Math.abs(v) < 10 ? ` (that is ${+(v * 100).toFixed(2)}%)` : '') : ''; } catch (_) { return ''; } };
  // a formula for a whole column needs $ signs on the cells that stay the same in every row. Returns the formulas with $
  // for this cell and its rows, or null when it is not one pattern for all rows
  const fillRows = (cell, f, mates, asks, prior) => {
    const near = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr), raw0 = { ...model.raw, ...(prior || {}), [cell]: f }, val1 = (r, c) => { try { return new SheetModel(r).value(c); } catch (_) { return NaN; } };
    if (dataRaw[cell] !== undefined) return null;
    const fits = (L) => { const all = { ...raw0, ...(mates || {}) }, A = new SheetModel(all), B = new SheetModel({ ...all, ...L }); return Object.keys(L).every((c) => { try { const u = A.value(c), w = B.value(c); return typeof u !== 'number' || (typeof w === 'number' && Math.abs(u - w) <= 1e-9 * Math.max(1e-6, Math.abs(u))); } catch (_) { return false; } }); };
    if (mates && Object.keys(mates).length) { const L = lockRows([[cell, tidy(f)], ...Object.entries(mates).map(([c, r]) => [c, tidy(r)])]); return L && fits(L) ? L : null; }
    const run = rowMates(model.raw, dataRaw, cell), old = String(model.raw[cell] || ''), had = new Set((old.match(/\$?[A-Z]\$\d+/g) || []).map((x) => x.replace(/\$/g, '')));
    if (!asks && !run.length) return null;
    const v = val1(raw0, cell), free = new Set((old.match(/\$?[A-Z]\$?\d{1,3}(?![\d(])/g) || []).filter((x) => !x.includes('$'))); free.forEach((x) => had.delete(x));
    const keeps = (g) => !run.length || (String(g).match(/\$?[A-Z]\$?\d{1,3}(?![\d(])/g) || []).every((x) => { const b = x.replace(/\$/g, ''); return free.has(b) ? !x.includes('$') : had.has(b) ? x.includes('$') : true; });
    if (refSheet) {
      const M = new SheetModel({ ...dataRaw, ...refSheet.cells }), mv = (R) => { try { return M.value(R); } catch (_) { return NaN; } };
      const steps = Object.keys(refSheet.cells).filter((R) => { const w = mv(R); return typeof w === 'number' && typeof v === 'number' && Math.abs(w - v) <= 1e-9 * Math.max(1e-6, Math.abs(v)); });
      const DIR = run.length ? [[Math.sign(run[0].charCodeAt(0) - cell.charCodeAt(0)), Math.sign(+run[0].slice(1) - +cell.slice(1))]] : [[0, 1], [0, -1]];
      for (const R of steps) for (const [dc, dr] of DIR) for (const [mc, mr] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const q = near(cell, dc, dr), R2 = near(R, mc, mr); if (!refSheet.cells[R2] || dataRaw[q] !== undefined || (dr || dc) !== (mr || mc)) continue;
        if (!run.length && model.raw[q] !== undefined && String(model.raw[q])[0] !== '=') continue;
        const g = mapFormula(refSheet, dataRaw, { ...raw0 }, R2, q), L = g && lockRows([[cell, tidy(f)], [q, tidy(g)]]);
        if (L && keeps(L[cell]) && shiftOf(L[cell], dc, dr) !== L[cell] && fits({ [cell]: L[cell] })) return { [cell]: L[cell] };
      }
    }
    if (run.length && refSheet && run[0][0] === cell[0]) {
      // the same formula in the rows below: numbers in this row move along, the others stay
      const g = f.replace(/\$?[A-Z]\$?\d{1,3}(?![\d(])/g, (x) => { const b = x.replace(/\$/g, ''); return free.has(b) || (!had.has(b) && b.slice(1) === cell.slice(1)) ? b : `$${b[0]}$${b.slice(1)}`; }), M = new SheetModel({ ...dataRaw, ...refSheet.cells }), mv = Object.keys(refSheet.cells).map((R) => { try { return M.value(R); } catch (_) { return NaN; } }), A = new SheetModel({ ...raw0, ...Object.fromEntries([cell, ...run].map((q) => [q, shiftOf(g, 0, +q.slice(1) - +cell.slice(1))])) });
      if (shiftOf(g, 0, 1) !== g && [cell, ...run].every((q) => { let u; try { u = A.value(q); } catch (_) { u = NaN; } return typeof u === 'number' && mv.some((w) => typeof w === 'number' && Math.abs(w - u) <= 1e-9 * Math.max(1e-6, Math.abs(u))); }) && fits({ [cell]: g })) return { [cell]: g };
    }
    // no second row to compare with: the $ signs of the student's own formula stay
    const locked = f.replace(/\$?[A-Z]\$?\d{1,3}(?![\d(])/g, (x) => { const b = x.replace(/\$/g, ''); return had.has(b) || x.includes('$') ? `$${b[0]}$${b.slice(1)}` : b; });
    const oldR = new Set((old.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []));
    return (locked.match(/\$?[A-Z]\$?\d{1,3}(?![\d(])/g) || []).every((x) => x.includes('$') || oldR.has(x)) && shiftOf(locked, 0, 1) !== locked && run.length ? { [cell]: locked } : null;
  };
  // "the total cost" reads well, "the all the dividends" or "the anna, damaged houses" does not: then the name stands alone
  const lowName = (x) => (/^(Anna|Bo|Tobin)\b/.test(x) ? x : x.replace(/^[A-Z](?=[a-z])/, (q) => q.toLowerCase()));
  const afterThe = (x) => !(PLANS.test(x) || /^(the|a|an|all|both|one|your|what|how|who|where|which|when|if|people|next year|used|saved|accept|start|check|few|many|flop and|success and|discounting approach|combination approach|reinvestment approach|anna|bo|tobin)\b/i.test(x) || /^[a-z]\d?$/i.test(x) || /^(\(|[PN]\(|\d+(\.\d+)? )/.test(x) || /^[A-Z][a-zæøåé]+( [a-zæøåé]+)?, (?!row |share |year )/.test(x));
  const goalText = (stepName) => {
    const t = String(stepName), cutAt = (x) => { const i = x.indexOf(':'); return i > 0 && i < 60 ? [x.slice(0, i), x.slice(i + 1).trim()] : [x, '']; };
    let [head, rest] = cutAt(t); if (PLANS.test(head) && rest) { const [h2, r2] = cutAt(rest); head = `${head}: ${h2}`; rest = r2; }
    head = head.replace(/\.$/, ''); rest = rest.replace(/\.$/, '');
    if (afterThe(head) && !PLANS.test(head.split(':')[0])) return `This cell should work out the <b>${lowName(head)}</b>${rest ? `: ${rest}` : ''}.`;
    return `This cell should show: <b>${head}</b>.${rest ? ` ${rest.replace(/^[a-z](?=[a-z-]* )/, (q) => q.toUpperCase())}.` : ''}`;
  };
  // is there another cell in this column or row with the same formula?
  const sameShape1 = (cell) => { const f = String(model.raw[cell] ?? ''); return f[0] === '=' && (rowMates({ ...model.raw }, dataRaw, cell).length > 0 || Object.keys(model.raw).some((c) => c !== cell && c[0] === cell[0] && dataRaw[c] === undefined && shiftOf(f, 0, +c.slice(1) - +cell.slice(1)).replace(/\s/g, '') === String(model.raw[c]).replace(/\s/g, ''))); };
  // a number in the new formula that the student has in a cell of his own, used in the old formula already: point to that cell
  const ownCells = (c, r) => { try { const old = String(model.raw[c] ?? ''); if (typeof r !== 'string' || r[0] !== '=' || old[0] !== '=') return r; const has = new Set(findAfter(old, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()')), refs = [...new Set(old.match(/\$?[A-Z]\$?\d{1,3}(?![\d(:])/g) || [])].filter((x) => { const b = x.replace(/\$/g, ''); return dataRaw[b] === undefined && !new RegExp(`(?:^|[^A-Z])${b}(?!\\d)`).test(r.replace(/\$/g, '')) && typeof model.value(b) === 'number'; });
    return refs.length ? swapAfter(r, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()', (t) => { const v = t.endsWith('%') ? parseFloat(t) / 100 : +t; if (has.has(t) || (Number.isInteger(v) && v <= 12) || [100, 365].includes(v)) return t; const m = refs.filter((x) => model.value(x.replace(/\$/g, '')) === v); return m.length === 1 ? m[0] : t; }) : r; } catch (_) { return r; } };
  // (1+B2)^24*(1+B2) is (1+B2)^B3 when B3 is 25
  const powUp = (r, c) => { try { if (typeof r !== 'string' || r[0] !== '=' || !/\^\d+\s*\*/.test(r)) return r; const m = r.match(/^(.*?)(\([^()]+\)|\$?[A-Z]\$?\d+)\^(\d+)\s*\*\s*(\([^()]+\)|\$?[A-Z]\$?\d+)$/); if (!m || m[2].replace(/\s/g, '') !== m[4].replace(/\s/g, '')) return r; const ns = Object.keys(dataRaw).filter((q) => given.value(q) === +m[3] + 1), old = String(model.raw[c] ?? '').replace(/\$/g, ''), n1 = ns.length === 1 ? ns : ns.filter((q) => new RegExp(`(?:^|[^A-Z])${q}(?!\\d)`).test(old)); return n1.length === 1 ? `${m[1]}${m[2]}^${n1[0]}` : r; } catch (_) { return r; } };
  // sentences that talk about a table or about brackets the student does not have
  const hasTable = (() => { try { return Object.keys(model.raw).some((c) => [0, 1, 2, 3].every((i) => { const q = c[0] + (+c.slice(1) + i); return dataRaw[q] === undefined && String(model.raw[q] ?? '').trim() !== ''; }) || (dataRaw[c] === undefined && rowMates({ ...model.raw }, dataRaw, c).length >= 2)); } catch (_) { return true; } })();
  const fitText = (t, cell, r) => { const x = String(t), fs = `${model.raw[cell] ?? ''}${r || ''}`; 
    const parts = x.match(/[^.!?]*(?:[.!?](?!\s|$|<)[^.!?]*)*[.!?]?(?:<\/b>)?\s*/g) || [x]; if (parts.join('') !== x || parts.length < 3) return x;
    const keep = parts.filter((q) => !((!hasTable && /\b(?:year-by-year table|in (?:a|your) table|table row|in the table)\b/i.test(q)) || (r && !/\(/.test(fs) && /\bbrackets?\b/i.test(q)))); return keep.filter((q) => q.trim()).length >= 2 ? keep.join('') : x; };
  // one mistake as numbered steps: what you wrote, what goes wrong, what the step should do, how to fix it
  const stepCard = (title, cell, whatWrong, stepName, set0, prior, mates = null) => {
    // numbers of the question typed into the new formula: point to their cells
    if (set0) set0 = Object.fromEntries(Object.entries(set0).map(([c, r]) => [c, typeof r === 'string' && r[0] === '=' && r !== model.raw[c] ? linkFormula(r, dataRaw, String(model.raw[c] ?? ''), c) : r]));
    if (set0) set0 = Object.fromEntries(Object.entries(set0).map(([c, r]) => [c, typeof r === 'string' && r !== model.raw[c] ? linkWhole(r, dataRaw, c) : r]));
    if (mates) mates = Object.fromEntries(Object.entries(mates).map(([c, r]) => [c, typeof r === 'string' && r !== model.raw[c] ? linkWhole(r, dataRaw, c) : r]));
    if (set0) set0 = Object.fromEntries(Object.entries(set0).map(([c, r]) => [c, ownCells(c, r)])); if (mates) mates = Object.fromEntries(Object.entries(mates).map(([c, r]) => [c, ownCells(c, r)]));
    if (set0) set0 = Object.fromEntries(Object.entries(set0).map(([c, r]) => [c, powUp(r, c)]));
    whatWrong = whatWrong.map((t) => fitText(t, cell, set0 && set0[cell])); if (stepName && !hasTable) stepName = String(stepName).replace(/:\s*the row of [^:.]*in the table\.?$/i, '');
    // show the repair in its plainest form, as long as every changed cell still gives the same number
    let set = set0;
    if (set0) { const t = {}; Object.keys(set0).forEach((r) => { t[r] = typeof set0[r] === 'string' && set0[r][0] === '=' && !set0[r].includes('$') && !(String(model.raw[r] ?? '').length > 3 && set0[r].startsWith(String(model.raw[r]).trim())) ? tidy(set0[r]) : set0[r]; }); try { const A = new SheetModel({ ...model.raw, ...set0 }), B = new SheetModel({ ...model.raw, ...t }); if (Object.keys(set0).every((r) => { const u = A.value(r), w = B.value(r); return typeof u === 'number' && typeof w === 'number' && Math.abs(u - w) <= 1e-9 * Math.max(1, Math.abs(u)); })) set = t; } catch (_) {} }
    const FILL = /\s*(?:Then|And|Now)? ?(?:fill|copy) (?:it|the formula|this|this formula) (?:down|to the right)[^.<]*\./gi, asks = whatWrong.some((t) => /(?:fill|copy) (?:it|the formula|this|this formula) (?:down|to the right)/i.test(t));
    if (set && typeof set[cell] === 'string' && set[cell][0] === '=') {
      const L = fillRows(cell, set[cell], mates, asks, prior);
      if (L) { set = { ...set, [cell]: L[cell] }; if (mates) mates = Object.fromEntries(Object.keys(mates).map((r) => [r, L[r] || mates[r]])); }
      else if (asks) whatWrong = whatWrong.map((t) => t.replace(FILL, ''));
    }
    // the other rows: listed below already, or not there at all
    { const REST = / ?Correct the (?:other|later) (?:rows|years) in the same way\.(?!\w)/g; if (whatWrong.some((t) => t.search(REST) >= 0) && ((set && set[cell] && mates && Object.keys(mates).length) || !sameShape1(cell))) whatWrong = whatWrong.map((t) => t.replace(REST, '')); }
    const c = cells[cell], was = typedAs && typedAs.cell === cell ? nf(typedAs.v) : c ? (c.err ? esc(c.err) : typeof c.v === 'number' ? nf(c.v) : '') : '';
    if (set) Object.assign(shownFix, set, mates || {});
    const newRaw = set && set[cell], nv = set ? afterVal(cell, set, prior) : '';
    const out = [`<div class="xp-bad"><b>${title}</b> cell <b>${cell}</b>`];
    out.push(`<p class="xp-what"><b>What is wrong:</b> ${whatWrong.join(' ')}</p>`);
    if (newRaw) {
      // most of the text: how to fix it, one small step at a time, with the numbers
      const bare1 = /^=\$?[A-Z]\$?\d+$/.test(String(newRaw)), nn = bare1 ? '' : numsOf(newRaw, prior), w = bare1 ? '' : prior && Object.keys(prior).length ? '' : wordsOf(newRaw), li = [];
      li.push(`<li>Click cell ${cell}${was ? ` (it shows ${was} now)` : ''}.</li>`);
      if (stepName) li.push(`<li>${goalText(stepName)}</li>`);
      li.push(`<li>Type this formula instead: <code>${esc(newRaw)}</code></li>`);
      if (nn) li.push(`<li>In numbers: <code>${esc(nn)}</code>${nn === negIn && /\b(subtract|minus|take away)/i.test(`${whatWrong.join(' ')} ${stepName || ''}`) ? ' (minus a negative number is plus)' : ''}.${w ? ` ${w}` : ''}</li>`);
      else if (w) li.push(`<li>${w}</li>`);
      const extra = Object.keys(set).filter((r) => r !== cell && !(mates && mates[r]));
      if (extra.length) li.push(`<li>It needs ${extra.length > 1 ? 'these helper cells' : 'a helper cell'} too: ${extra.map((r) => `${r} <code>${esc(set[r])}</code>`).join(', ')}.</li>`);
      li.push(`<li>Press Enter.${nv && nv !== was ? ` ${cell} now shows <b>${nv}</b>${was ? ` instead of ${was}` : ''}.` : ''}</li>`);
      const ml = mates ? Object.keys(mates).sort((x, y) => (x[0] === y[0] ? +x.slice(1) - +y.slice(1) : x < y ? -1 : 1)) : [], line1 = ml.length > 2 && (ml.every((r, i) => r[0] === cell[0] && +r.slice(1) === +cell.slice(1) + i + 1) ? 'down' : ml.every((r, i) => r.slice(1) === cell.slice(1) && r.charCodeAt(0) === cell.charCodeAt(0) + i + 1) ? 'to the right' : ''), gapOk = () => { try { const c1 = +cell.slice(1), z = +ml[ml.length - 1].slice(1); for (let r = c1 + 1; r <= z; r++) { const q = cell[0] + r; if (mates[q]) continue; const g = shiftOf(String(set[cell]), 0, r - c1), u = model.value(q), w = new SheetModel({ ...model.raw, [q]: g }).value(q); if (dataRaw[q] !== undefined || typeof u !== 'number' || u !== w) return false; } return true; } catch (_) { return false; } }, line2 = line1 || (ml.length > 3 && ml.every((r) => r[0] === cell[0] && +r.slice(1) > +cell.slice(1)) && gapOk() ? 'down' : ''), okFill = line2 && ml.every((r) => shiftOf(String(set[cell]), r.charCodeAt(0) - cell.charCodeAt(0), +r.slice(1) - +cell.slice(1)) === mates[r]);
      if (okFill) li.push(`<li>${line1 ? `The same mistake is in cells ${ml[0]} to ${ml[ml.length - 1]}` : `Cells ${ml[0]} to ${ml[ml.length - 1]} have the same formula`}. Copy the new formula ${line2} from ${cell} to ${ml[ml.length - 1]}.${/\$/.test(set[cell]) ? ' The $ signs keep the cells that must stay the same in every row.' : ''} Then ${ml[0]} is <code>${esc(mates[ml[0]])}</code>.</li>`);
      else if (ml.length > 2 && [cell, ...ml].every((r) => r[0] === cell[0]) && (() => { const n = [cell, ...ml].map((r) => +r.slice(1)).sort((x, y) => x - y); return n.every((q, i) => !i || q === n[i - 1] + 1); })() && ml.every((r) => shiftOf(String(set[cell]), 0, +r.slice(1) - +cell.slice(1)) === mates[r])) {
        const all = [cell, ...ml].sort((x, y) => +x.slice(1) - +y.slice(1)); li.push(`<li>The same mistake is in all the cells ${all[0]} to ${all[all.length - 1]}. The easy way: type <code>${esc(mates[all[0]])}</code> in ${all[0]} and copy it down to ${all[all.length - 1]}.${/\$/.test(set[cell]) ? ' The $ signs keep the cells that must stay the same in every row.' : ''}</li>`);
      }
      else if (mates) { const ms = Object.keys(mates), sketch = (f) => String(f).replace(/[$\s]/g, '').replace(/[A-Z]\d+/g, 'x'); const kin = ms.every((r) => sketch(mates[r]) === sketch(set[cell])), all1 = ms.map((r) => `${r} <code>${esc(String(mates[r]).includes('$') ? mates[r] : tidy(String(mates[r])))}</code>`).join(', '); li.push(kin ? `<li>The same mistake is in ${ms.length === 1 ? 'cell' : 'cells'} ${ms.join(', ')}. Fix ${ms.length === 1 ? 'it' : 'them'} the same way: ${all1}.</li>` : ms.every((r) => sketch(mates[r]).replace(/\d+/g, '#') === sketch(set[cell]).replace(/\d+/g, '#')) ? `<li>The same mistake is in ${ms.length === 1 ? 'cell' : 'cells'} ${ms.join(', ')}. The right ${ms.length === 1 ? 'formula there' : 'formulas there'}: ${all1}.</li>` : `<li>${ms.length === 1 ? 'One more cell must' : 'These cells must'} change too${ms.length === 1 ? '' : ', each with its own formula'}: ${all1}.</li>`); }
      if (ansCell && ansCell.ref !== cell) { const av = afterVal(ansCell.ref, mates ? { ...set, ...mates } : set, prior); if (av) li.push(`<li>Your answer cell ${ansCell.ref} then shows ${av}.</li>`); }
      out.push(`<p class="xp-how"><b>How to fix it, step by step:</b></p><ol class="xp-steps">${li.join('')}</ol>`);
    }
    return out.join('') + '</div>';
  };
  // the whole way to the answer: every step of the model, with the student's cell that shows it
  const shownFix = {}; // all formulas shown so far
  const pathHtml = (bad) => {
    if (!refSheet) return '';
    const ps = stepPath({ ...model.raw }, dataRaw, refSheet, ai, null, bad || []); if (ps.length < 2) return '';
    const nm = (t) => { const x = String(t || ''); const i = x.indexOf(':'); return i > 0 && i < 60 ? [x.slice(0, i), x.slice(i + 1).trim()] : [x, '']; };
    // the repaired sheet may take another way than the model solution: a step of the solution that it never shows is not "missing"
    let after = null; if (ansCell && Object.keys(shownFix).length && ps.some((p) => !p.cell && !p.chance && p.ref !== refSheet.answers[ai]) && rightAt(shownFix)) after = new Map(stepPath({ ...model.raw, ...shownFix }, dataRaw, refSheet, ai, null, []).map((p) => [p.ref, p]));
    const other = (p) => { const q = after && p.ref !== refSheet.answers[ai] && after.get(p.ref); return !!q && !q.cell && !q.chance; };
    const rows = ps.map((p, i) => {
      const [n, h] = nm(p.name);
      const mark = p.cell ? `<span class="xp-ok">✓ done right in your cell ${p.cell}</span>` : p.chance ? `<span>This step gives ${nf(p.value)}.</span>` : other(p) ? `<span>This step gives ${nf(p.value)}. It does not need a cell of its own.</span>` : `<span class="xp-no">✗ not on your sheet yet: this step should give ${nf(p.value)}</span>`;
      return `<li><b>${esc(n || 'Step ' + (i + 1))}</b>${h ? `: ${esc(h)}` : ''} ${mark}</li>`;
    });
    return `<details class="xp-path"><summary><b>The whole way to the answer, step by step</b></summary><ol>${rows.join('')}</ol></details>`;
  };
  // a lucky repair gives the right number only for these numbers (a cell that happens to be 1 or 0, two prices that
  // happen to be equal, LN(1) = 0 ...). Test every repair on the same sheet with slightly changed question numbers:
  // it must still give what the model solution gives there.
  // a repair that does nothing in one of its parts: ×100%, ÷100%, B3-B3, B3/B3, --, MAX(B4-B4,0)
  const noop = (set) => Object.values(set).some((r) => { const x = String(r).replace(/\s|\$/g, '').toUpperCase(); return /[*/]100%/.test(x) || /--/.test(x) || /(?:^|[^A-Z])([A-Z]{1,2}\d+)([-/])\1(?![\d])/.test(x) || /[*/]1(?![\d.%])/.test(x) || /\+0(?![\d.])/.test(x) || /^=(\d+)-[A-Z]+\d+-\1$/.test(x); });
  const zeroLuck = (set) => { try { const z = Object.keys(dataRaw).filter((c) => String(dataRaw[c]).trim() === '0'), used = z.filter((c) => Object.values(set).some((r) => new RegExp(`(?:^|[^A-Z])${c}(?!\\d)`).test(String(r).replace(/\$/g, '')))); if (!used.length) return false; const d = Object.fromEntries(used.map((c, i) => [c, String(1.37 + 0.41 * i)])), u = new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }).value(refSheet.answers[ai]), v = new SheetModel({ ...model.raw, ...set, ...d }).value(ansCell.ref); return typeof u === 'number' && typeof v === 'number' && Math.abs(u - v) > 1e-7 * Math.max(1e-6, Math.abs(u)); } catch (_) { return false; } };
  // a typed number put right (0.1 -> 0.1%) stays a typed number: it cannot move along when the question's numbers move
  const typedFix = (set) => Object.values(set).every((r) => String(r)[0] !== '=' && givenNums.some((g) => { const v = parseFloat(r) / (/%\s*$/.test(String(r)) ? 100 : 1); return Math.abs(g - v) <= 1e-9 * Math.max(1e-6, Math.abs(g)); }));
  const robust = (set) => {
    if (typedFix(set)) return true;
    if (globalThis.__XP_NOOP !== 0 && noop(set)) return false;
    if (!refSheet || !ansCell || !Array.isArray(refSheet.answers) || !refSheet.answers[ai]) return true;
    const dataCells = Object.keys(dataRaw);
    if (dataCells.some((c) => String(model.raw[c] ?? '') !== String(dataRaw[c]))) return true; // the student moved or changed the data: no fair test
    const givens = dataCells.map((c) => parseFloat(String(dataRaw[c]).replace('%', ''))).filter((v) => isFinite(v) && Math.abs(v) > 1 && ![12, 100, 365, 360].includes(Math.abs(v)));
    const typedIn = Object.entries({ ...model.raw, ...set }).some(([c, r]) => typeof r === 'string' && r[0] === '=' && [...r.matchAll(/(?:^|[^A-Z$\d.])(\d+(?:\.\d+)?)/g)].some((t) => givens.includes(+t[1])));
    if (typedIn) return true; // numbers of the question typed into a formula would not move with the data
    for (const seed of (globalThis.__XP_R5 !== 0 ? [7, 13, 29, 41, 53] : [7, 13])) {
      const ints = seed >= 41; // the last two tests also move whole numbers (strike = price 80, 2 shares, ...)
      let k = seed; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647);
      const pd = {};
      dataCells.forEach((c) => {
        const r = String(dataRaw[c]), pct = /%\s*$/.test(r), v = parseFloat(r.replace('%', ''));
        if (!isFinite(v) || !/^\s*-?[\d.]+\s*%?\s*$/.test(r)) { pd[c] = r; return; }
        // a cell that holds 0 or 1 is where lucky repairs hide (drop a 0, multiply by a 1): move it too
        if (!pct && (v === 0 || v === 1) && globalThis.__XP_R01 !== 0) { pd[c] = String(v === 0 ? +(0.03 + 0.05 * rnd()).toFixed(6) : +(1 + 0.03 + 0.05 * rnd()).toFixed(6)); return; }
        if (!pct && Number.isInteger(v) && Math.abs(v) < 100 && !(ints && Math.abs(v) >= 2 && Math.abs(v) !== 12)) { pd[c] = r; return; } // years, counts, shares: keep
        const g0 = 0.02 + 0.06 * rnd(), nv = v * (!pct && v > 0.9 && v < 1 ? 1 - g0 : 1 + g0); pd[c] = pct ? `${+nv.toFixed(6)}%` : String(+nv.toPrecision(10));
      });
      let mv, sv;
      try { mv = new SheetModel({ ...pd, ...refSheet.cells }).value(refSheet.answers[ai]); sv = new SheetModel({ ...model.raw, ...set, ...pd }).value(ansCell.ref); } catch (_) { if (ints) continue; return true; }
      if (typeof mv !== 'number' || !isFinite(mv)) { if (ints) continue; return true; }
      if (typeof sv !== 'number' || !isFinite(sv) || Math.abs(sv - mv) > 1e-6 * Math.max(1, Math.abs(mv))) return false;
    }
    return true;
  };
  // a repair at a cell that only patches what a helper cell gives (D4 -> D4*B1, D3 -> D2*B6) belongs IN that helper cell:
  // the mistake is there. Move it there when the sheet then still gives the right answer, also with changed numbers.
  const lucky = (set) => { try {
    // numbers of the question typed into the formulas do not move along: no fair test
    const big = new Set(givenNums.map(Math.abs).filter((v) => v > 12 && v !== 100 && v !== 365)); if (chainOf({ ...model.raw, ...set }, ansCell.ref).some((c) => dataRaw[c] === undefined && [...`${set[c] ?? ''} ${model.raw[c]}`.matchAll(/(?:^|[^A-Z$\d.])(\d+(?:\.\d+)?)/g)].some((t) => big.has(+t[1]) || !Number.isInteger(+t[1])))) return false;
    return !typedFix(set) && !!(refSheet && ansCell) && sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set, fair: true }) === false || Object.keys(set).some((c) => c !== ansCell.ref && dataRaw[String(model.raw[c]).replace(/[=$\s]/g, '')] !== undefined && /\^/.test(String(set[c]))) || spoilsRight({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, set }); } catch (_) { return false; } };
  // a tiny leftover is no right answer (B1*B3 + 0.8/5000000). Only functions that search for a rate, and typed rounded numbers, may be off a little
  const slack = (refSheet && Object.values(refSheet.cells || {}).some((f) => /(?:RATE|IRR|NORM)/i.test(String(f)))) || Object.keys(model.raw).some((c) => dataRaw[c] === undefined && (/(?:RATE|IRR|NORM)/i.test(String(model.raw[c])) || /\d\.\d{3,}/.test(String(model.raw[c]))));
  // the same sheet with all big amounts made small: a leftover that was too small to see (0.79 / 5,000,000) shows then
  const leftover = (set) => { try { const d = {}; Object.keys(dataRaw).forEach((c, i) => { const v = Number(dataRaw[c]); if (Math.abs(v) > 10000) d[c] = String(+(v / 10 ** Math.floor(Math.log10(Math.abs(v))) + 0.13 * i).toPrecision(8)); }); if (!Object.keys(d).length || slack) return false; const u = new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }).value(refSheet.answers[ai]), v = new SheetModel({ ...model.raw, ...set, ...d }).value(ansCell.ref), w = new SheetModel({ ...model.raw, ...d }).value(ansCell.ref); return typeof u === 'number' && typeof v === 'number' && w !== model.value(ansCell.ref) && Math.abs(u - v) > 1e-9 * Math.max(1e-6, Math.abs(u)); } catch (_) { return false; } };
  const rightAt = (set) => { try { const mv = new SheetModel({ ...dataRaw, ...refSheet.cells }).value(refSheet.answers[ai]), sv = new SheetModel({ ...model.raw, ...set }).value(ansCell.ref); return typeof mv === 'number' && typeof sv === 'number' && Math.abs(mv - sv) <= (slack ? 1e-6 : 2e-9) * Math.max(1, Math.abs(mv)); } catch (_) { return false; } };
  // the sheet with every typed number of the question read as its cell, only for tests: 50000 is ABS(B2), 0.6 is 1-B1
  const linkAny = () => { const R0 = { ...model.raw }, gs = Object.keys(dataRaw).filter((c) => c[0] !== 'A').map((c) => [c, given.value(c)]).filter(([, v]) => typeof v === 'number' && v !== 0); for (const c of chainOf(R0, ansCell.ref)) { if (dataRaw[c] !== undefined || String(R0[c] ?? '')[0] !== '=') continue; R0[c] = swapAfter(String(R0[c]), 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()', (t) => { const v = t.endsWith('%') ? parseFloat(t) / 100 : +t; if ([0, 1, 2, 12, 100, 365].includes(v)) return t; const e = (x) => Math.abs(x - v) <= 1e-12 * v, p = gs.filter(([, g]) => e(g)), n = gs.filter(([, g]) => e(-g)), q = v < 1 ? gs.filter(([, g]) => e(1 - g)) : []; return p.length === 1 ? p[0][0] : !p.length && n.length === 1 ? `ABS(${n[0][0]})` : !p.length && !n.length && q.length === 1 ? `(1-${q[0][0]})` : t; }); } return R0; };
  // an odd formula for the answer (B5/B5, numbers typed out, far longer than needed): the formula of the solution written in the student's cells
  const typedIn = (f, was = '') => new Set(typedNos(f, was)).size, typedNos = (f, was) => findAfter(String(f).replace(/(\bIRR\([A-Z]\d+:[A-Z]\d+),\s*[\d.]+\)/g, '$1)'), 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').filter((t) => { const v = parseFloat(t); return !String(was).includes(t) && (!Number.isInteger(v) || (v > 12 && ![100, 365].includes(v))); });
  const nested = (f) => { let bad = false; (function go(q, d) { if (!q) return; const k = q.k === 'bin' && q.op === '/'; if (k && d > 0) bad = true; const n = k && q.r.k === 'bin' ? 1 : 0; if (q.k === 'bin') { go(q.l, d); go(q.r, n ? 1 : d); } else kidsA(q).forEach((x) => go(x, d)); })(astOf(String(f)), 0); return bad; };
  const tame = (f, cell) => { try {
    if (!f || !ansCell || cell !== ansCell.ref || !mainRef || !mainRef.answers) return f; const was = String(model.raw[cell]), f1 = linkFormula(tidy(String(f)), dataRaw, was, cell), odd = noop({ [cell]: f1 }) || typedIn(f1, was) || nested(f1), rank = (g) => g.length + 40 * (noop({ [cell]: g }) ? 1 : 0) + 25 * typedIn(g, was) + 15 * (nested(g) ? 1 : 0); if (!odd && f1.length < 50) return f;
    let best = null, st1; for (const r of [mainRef, ...(mainRef.alts || [])]) { const g0 = mapFormula(r, dataRaw, { ...model.raw }, r.answers[ai], cell), g = g0 && linkFormula(tidy(g0), dataRaw, was, cell); if (!g || (best && rank(g) >= best.k) || noop({ [cell]: g }) || !rightAt({ [cell]: g }) || sturdy({ raw: { ...model.raw }, data: dataRaw, ref: mainRef, ai, ansRef: cell, set: { [cell]: g } }) === false && (st1 === undefined ? (st1 = sturdy({ raw: { ...model.raw }, data: dataRaw, ref: mainRef, ai, ansRef: cell, set: { [cell]: f1 } })) : st1) !== false) continue; best = { g, k: rank(g) }; }
    return best && best.g !== f1 && (odd ? best.k < rank(f1) : best.k * 2 < rank(f1)) ? best.g : f;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return f; } };
  const modelVals = (() => { try { const M = new SheetModel({ ...dataRaw, ...(refSheet ? refSheet.cells : {}) }); return refSheet ? Object.keys(refSheet.cells).map((c) => M.value(c)).filter((v) => typeof v === 'number') : []; } catch (_) { return []; } })();
  const pushDown = (cell, newRaw) => {
    if (!refSheet || !ansCell || typeof newRaw !== 'string' || newRaw[0] !== '=') return null;
    const o = astOf(String(model.raw[cell] || '')), n = astOf(newRaw); if (!o || !n) return null;
    const kids = (q) => (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || q.k === 'pct' ? [q.e] : q.k === 'fn' ? q.args : []);
    const sameShape = (x, y) => x.k === y.k && (x.k !== 'bin' || x.op === y.op) && (x.k !== 'fn' || (x.name === y.name && x.args.length === y.args.length)) && (x.k !== 'ref' || x.v === y.v) && (x.k !== 'num' || x.v === y.v);
    const spot = (x, y) => { if (!sameShape(x, y)) return [x, y]; const kx = kids(x), ky = kids(y), d = kx.map((q, i) => (serOf(q) === serOf(ky[i]) ? -1 : i)).filter((i) => i >= 0); return d.length === 1 ? spot(kx[d[0]], ky[d[0]]) : null; };
    const sp = spot(o, n); if (!sp) return null;
    const [os, ns] = sp; if (os.k !== 'ref') return null;
    const R = os.v.replace(/\$/g, ''), rr = model.raw[R];
    if (KEEP.has(R) || typeof rr !== 'string' || rr[0] !== '=' || dataRaw[R] !== undefined) return null;
    if (rowMates({ ...model.raw }, dataRaw, R).length >= 2) return null;
    const rAst = astOf(rr); if (!rAst) return null;
    const subst = (q) => (q.k === 'ref' && q.v.replace(/\$/g, '') === R ? rAst : q.k === 'bin' ? { ...q, l: subst(q.l), r: subst(q.r) } : q.k === 'neg' || q.k === 'pct' ? { ...q, e: subst(q.e) } : q.k === 'fn' ? { ...q, args: q.args.map(subst) } : q);
    const raw2 = tidy('=' + serOf(subst(ns))), set = { [R]: raw2 };
    if (new RegExp(`(^|[^A-Z$])\\$?${R[0]}\\$?${R.slice(1)}(?!\\d)`).test(raw2.slice(1))) return null; // would point at itself
    let v; try { v = new SheetModel({ ...model.raw, ...set }).value(R); } catch (_) { return null; }
    const isStep = (x) => typeof x === 'number' && modelVals.some((m) => Math.abs(m - x) <= 1e-9 * Math.max(1, Math.abs(m)));
    if (typeof v !== 'number' || isStep(model.value(R))) return null; // a helper that shows a step of the model is right: leave it
    // every other cell that shows a step of the model must still show it
    try { const A = new SheetModel({ ...model.raw, ...set }); if (Object.keys(model.raw).some((c) => c !== R && dataRaw[c] === undefined && isStep(model.value(c)) && !isStep(A.value(c)))) return null; } catch (_) { return null; }
    return rightAt(set) && robust(set) && !lucky(set) ? { cell: R, raw: raw2, from: cell } : null;
  };
  // the smallest change of the student's OWN formulas that brings a cell to its model value: one named slip (a lost
  // bracket, a wrong sign, a swapped cell). It must also hold on the whole sheet and with moved question numbers.
  const slipFor = (cell, target, step = null) => {
    if (typeof target !== 'number' || !isFinite(target)) return null;
    let r; try { r = findFixes(makeCx({ raw: { ...model.raw }, data: dataRaw, ansRef: cell, a: { value: target, kind: 'num' }, targets: [], soft, text: '', stepNames }), 120); } catch (_) { return null; }
    if (!r || !r.done || r.fixes.length !== 1) return null;
    const g = r.fixes[0], set = g.set || { [g.ref]: g.raw };
    const fits = step ? sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: cell, set, step }) === true : rightAt(set) && robust(set) && sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) !== false;
    if (fits && sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: step ? cell : ansCell.ref, set, step }) === false) return null;
    return fits ? { ref: g.ref, set, kind: g.kind, cost: g.cost, say: g.say() } : null;
  };
  // a big model sheet (a simulation with many rows) makes this search too slow; the other searches still run there
  const heavy = () => Object.keys(refSheet.cells).length + Object.keys(dataRaw).length > 48;
  // a big sheet: one helper cell (and the rows below it) must hold one step of the solution, then everything is right
  const oneStep = () => { let l0 = null; try { l0 = libMatch({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref }); } catch (_) { l0 = null; } if (l0 && l0.full) return null;
    const R0 = { ...model.raw }, M = new SheetModel({ ...dataRaw, ...refSheet.cells }), way = chainOf({ ...dataRaw, ...refSheet.cells }, refSheet.answers[ai]).filter((R) => refSheet.cells[R] !== undefined && dataRaw[R] === undefined && R !== refSheet.answers[ai]), good = [];
    for (const c of chainOf(R0, ansCell.ref).filter((x) => x !== ansCell.ref && dataRaw[x] === undefined && !KEEP.has(x) && String(R0[x])[0] === '=').slice(0, 8)) for (const R of way.slice(0, 40)) { if (lateBy(1000)) return null; const w = M.value(R); if (typeof w !== 'number' || sameV(w, model.value(c)) || !rightAt({ [c]: String(w) })) continue;
      const f = mapFormula(refSheet, dataRaw, R0, R, c); if (!f || noop({ [c]: f }) || !rightAt({ [c]: f }) || !holdsAll({ [c]: f }) || spoilsRight({ raw: R0, data: dataRaw, ref: refSheet, set: { [c]: f } })) continue; good.push({ cell: c, step: R, raw: f, d: steps2(String(R0[c]), f).d }); }
    if (!good.length) return null; const g = good.sort((x, y) => x.d - y.d)[0]; if (g.d > 8) return null; const more = {};
    for (const x of rowMates(R0, dataRaw, g.cell)) { const n = +x.slice(1) - +g.cell.slice(1), R = g.step[0] + (+g.step.slice(1) + n); if (x[0] !== g.cell[0] || refSheet.cells[R] === undefined) continue; const f = mapFormula(refSheet, dataRaw, R0, R, x); if (f) more[x] = f; }
    const list = [{ cell: g.cell, step: g.step, raw: g.raw }, ...Object.entries(more).map(([cell, raw]) => ({ cell, step: null, raw }))]; return { isStep: {}, fixes: list, set: Object.fromEntries(list.map((x) => [x.cell, x.raw])), group: list.length > 1 ? list.map((x) => x.cell) : undefined, two: false, moved: true, helper: false }; };
  let rcMemo; const rootOf = () => { if (rcMemo !== undefined) return rcMemo; rcMemo = null; if (refSheet && ansCell && !hit(ansCell.v, myCp) && globalThis.__XP_ROOT !== 0 && heavy()) { try { const hs = helperSlip({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, budgetMs: 400 }); hsMemo = hs; if (hs) { const list = [hs.cell, ...Object.keys(hs.set).filter((c) => c !== hs.cell)]; rcMemo = { isStep: {}, fixes: list.map((c) => ({ cell: c, step: c === hs.cell ? hs.step : null, raw: hs.set[c] })), set: hs.set, group: list.length > 1 ? list : undefined, two: false, moved: true, helper: true, first: true }; } if (!rcMemo) rcMemo = oneStep(); } catch (er) { if (globalThis.__XP_DEBUG) throw er; } } else if (refSheet && ansCell && !hit(ansCell.v, myCp) && globalThis.__XP_ROOT !== 0) { try { rcMemo = rootCause({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref }); } catch (er) { if (globalThis.__XP_DEBUG) throw er; }
    if (rcMemo && !rcMemo.group && rcMemo.fixes.length === 1) { const f = rcMemo.fixes[0], up = moveUp({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, cell: f.cell, good: f.raw, isStep: rcMemo.isStep }); if (up) rcMemo = { ...rcMemo, fixes: [{ cell: up.cell, step: up.step, raw: up.raw }], set: { [up.cell]: up.raw }, moved: true }; }
    if (!rcMemo || (!rcMemo.group && !rcMemo.moved && rcMemo.fixes.length === 1)) { try { const f = rcMemo ? rcMemo.fixes[0] : null, hs = helperSlip({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, isStep: rcMemo && rcMemo.isStep }); hsMemo = hs;
      if (hs && (!f || (f.cell !== hs.cell && ((rowMates({ ...model.raw }, dataRaw, f.cell).length && !(f.cell in hs.set)) || (chainOf({ ...model.raw }, f.cell).includes(hs.cell) && steps2(String(model.raw[f.cell]), f.raw).d >= 3))))) { const list = Object.keys(hs.set), g = list.length > 1; rcMemo = { ...(rcMemo || { isStep: {} }), fixes: [hs.cell, ...list.filter((c) => c !== hs.cell)].map((c) => ({ cell: c, step: c === hs.cell ? hs.step : null, raw: hs.set[c] })), set: hs.set, group: g ? list : undefined, two: false, moved: true, helper: true }; } } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
    // the plain formula of the main solution, when another layout only gives a longer one
    if (rcMemo && !rcMemo.helper && !rcMemo.group && rcMemo.fixes.length === 1 && rcMemo.fixes[0].cell === ansCell.ref && mainRef !== refSheet && mainRef.answers && mainRef.answers[ai]) { try { const g = mapFormula(mainRef, dataRaw, { ...model.raw }, mainRef.answers[ai], ansCell.ref), f = rcMemo.fixes[0]; if (g && g.length < f.raw.length && rightAt({ [f.cell]: g }) && steps2(String(model.raw[f.cell]), g).d < steps2(String(model.raw[f.cell]), f.raw).d && firmFix({ raw: { ...model.raw }, data: dataRaw, ref: mainRef, ai, ansRef: ansCell.ref, set: { [f.cell]: g } }) === true) { rcMemo = { ...rcMemo, fixes: [{ ...f, raw: g }], set: { [f.cell]: g } }; } } catch (_) {} }
    // a cell that shows the same number before and after is right: it is no mistake
    if (rcMemo && !rcMemo.group && rcMemo.fixes.length > 1) { try { const S1 = new SheetModel({ ...model.raw, ...rcMemo.set }), keep = rcMemo.fixes.filter((f) => { const u = model.value(f.cell), w = S1.value(f.cell); return !(typeof u === 'number' && typeof w === 'number' && ![0, 1].includes(u) && Math.abs(u - w) <= 1e-9 * Math.max(1e-9, Math.abs(w))); }), set = Object.fromEntries(keep.map((f) => [f.cell, f.raw])); if (keep.length && keep.length < rcMemo.fixes.length && rightAt(set)) rcMemo = { ...rcMemo, fixes: keep, set, two: keep.length > 1 }; } catch (_) {} }
    // one of the two repairs is enough: the other cell is fine, it only holds numbers of the question typed by hand (50000 for -B2, 0.6 for 1-B1)
    // a repair of single cells out of a row with one formula, each in its own way: chance, no guess
    if (rcMemo && !rcMemo.group && rcMemo.fixes.length > 2 && rcMemo.fixes.some((f) => rowMates({ ...model.raw }, dataRaw, f.cell).filter((c) => !rcMemo.fixes.some((g) => g.cell === c)).length > 1)) rcMemo = null;
    if (rcMemo && !rcMemo.group && rcMemo.fixes.length > 1) { try { const L = linkAny(), ok = rcMemo.fixes.find((f) => rightAt({ [f.cell]: f.raw }) && new SheetModel({ ...L, [f.cell]: f.raw }).value(ansCell.ref) !== undefined && sturdy({ raw: { ...L, [f.cell]: f.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: {} }) === true); if (ok) rcMemo = { ...rcMemo, fixes: [ok], set: { [ok.cell]: ok.raw }, two: false, moved: true }; } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
    // the blamed cell is a step of the solution, worked out right: then the answer cell uses it in the wrong place
    if (rcMemo && !rcMemo.group && rcMemo.fixes.length === 1 && rcMemo.fixes[0].cell !== ansCell.ref) { try { const f = rcMemo.fixes[0], own = String(model.raw[f.cell]), ds = [dataRaw, moved(dataRaw, 7), moved(dataRaw, 29)], num = (x) => typeof x === 'number' && ![0, 1].includes(x);
      if (/[-+*/^(]/.test(own.slice(1)) && Object.keys(refSheet.cells).some((R) => R !== refSheet.answers[ai] && ds.every((d) => { const u = new SheetModel({ ...model.raw, ...d }).value(f.cell), w = new SheetModel({ ...d, ...refSheet.cells }).value(R); return num(u) && num(w) && Math.abs(u - w) <= 1e-9 * Math.max(1e-9, Math.abs(w)); }))) { const g = mapFormula(refSheet, dataRaw, { ...model.raw }, refSheet.answers[ai], ansCell.ref), set = g ? { [ansCell.ref]: g } : null; if (set && steps2(String(model.raw[ansCell.ref]), g).d <= 3 && rightAt(set) && holdsAll(set)) rcMemo = { ...rcMemo, fixes: [{ cell: ansCell.ref, step: refSheet.answers[ai], raw: g }], set, moved: true, helper: false }; } } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
    if (refSheet && ansCell && rcMemo && !rcMemo.group && String(model.raw[ansCell.ref])[0] === '=') { const own = String(model.raw[ansCell.ref]).trim(), f = rcMemo.fixes[0]; for (const t of ['-1', '+1']) { const set = { [ansCell.ref]: own + t }; if ((rcMemo.two || f.cell !== ansCell.ref || steps2(own, f.raw).d > 1.5) && Object.values(refSheet.cells).some((x) => new RegExp(`\\${t[0]}\\s*1\\s*$`).test(String(x))) && rightAt(set) && !noop(set) && ![0, 1].includes(ansCell.v)) { rcMemo = { ...rcMemo, fixes: [{ cell: ansCell.ref, step: refSheet.answers[ai], raw: own + t }], set, two: false, moved: true, helper: false, dug: true }; break; } } }
    // one helper cell with a plain formula in it puts everything right, while the other repair rewrites a later cell or needs two cells
    if (refSheet && ansCell && (!rcMemo || (!rcMemo.helper && !rcMemo.dug))) { const f = rcMemo && rcMemo.fixes[0], g = dig(ansCell.ref, refSheet.answers[ai], {}, '', 1300); if (g && (g.lax || holdsAll({ [g.cell]: g.raw })) && (!f || (f.cell !== g.cell && !rcMemo.group && (rcMemo.two || digBetter({ ...g, d: g.d + 1 }, f.cell, f.raw))))) { if (globalThis.__XP_DIGLOG) globalThis.__XP_DIGLOG('root', f, g); rcMemo = { isStep: (rcMemo && rcMemo.isStep) || {}, fixes: [{ cell: g.cell, step: null, raw: g.raw }], set: { [g.cell]: g.raw }, two: false, moved: true, helper: true, dug: true }; } }
  } return rcMemo; };
  let hsMemo; const helperOf = () => { if (hsMemo !== undefined) return hsMemo; hsMemo = null; if (!refSheet || !ansCell || globalThis.__XP_HELPER === 0) return null; try { const rc = rootOf(); hsMemo = helperSlip({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, isStep: rc && rc.isStep }); } catch (er) { if (globalThis.__XP_DEBUG) throw er; } return hsMemo; };
  // the cell that is blamed uses a helper cell, and one small change in that helper puts everything right: the mistake is there.
  // Not when the blamed cell itself is as easy to repair
  const inHelper = (cell) => { const hs = helperOf(); if (!hs || hs.cell === cell || !chainOf({ ...model.raw }, cell).includes(hs.cell)) return null; let here = null; try { here = helperSlip({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, only: cell, budgetMs: 200 }); } catch (_) { here = null; } return (here && here.cost <= hs.cost - 0.4) || (here && !hs.step && !hs.known && here.cost <= hs.cost + 0.3) || noop(hs.set) || zeroLuck(hs.set) ? null : hs; };
  // the known mistake was found in cell X by its number, but the step went wrong in a helper cell that X uses, or in a cell
  // that only copies X. prior = the other repairs. Returns { cell, raw, copy } or null
  const holdsAll = (set) => { try { return rightAt(set) && sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) !== false && !spoilsRight({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, set }) && !noop(set); } catch (_) { return false; } };
  const kidsA = (q) => (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || q.k === 'pct' ? [q.e] : q.k === 'fn' ? q.args : []), nk = (q) => serOf(q).replace(/[\s$]/g, ''), okStep = (v) => typeof v === 'number' && v !== 0 && modelVals.some((m) => Math.abs(m - v) <= 1e-9 * Math.max(1e-6, Math.abs(m)));
  // a copy of X that only needs one more number of the question: X − B7, X × B1
  const oneMore = (c, X, prior = {}) => { const g = Object.keys(dataRaw).filter((y) => y !== X && typeof model.value(y) === 'number'); for (const y of g) for (const op of ['-', '+', '*', '/']) { const f = `=${X}${op}${y}`; if (rightAt({ ...prior, [c]: f }) && holdsAll({ ...prior, [c]: f }) && firmFix({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: { ...prior, [c]: f } }) !== false) return f; } return ''; };
  const relocate = (cell, good, prior = {}) => { try { 
    if (typeof good !== 'string' || good[0] !== '=' || rowMates({ ...model.raw }, dataRaw, cell).length) return null;
    const o = astOf(String(model.raw[cell])), n = astOf(good); if (!o || !n) return null;
    const isF = (c) => dataRaw[c] === undefined && String(model.raw[c] ?? '')[0] === '=', BARE = /^=\s*\$?[A-Z]\$?\d{1,3}\s*$/, bareR = (c) => String(model.raw[c]).replace(/[=$\s]/g, '');
    // 1. a cell further on only copies this one: the piece that is still missing belongs there
    const up = chainOf({ ...model.raw }, ansCell.ref), q = up.find((c) => c !== cell && isF(c) && BARE.test(String(model.raw[c])) && bareR(c) === cell);
    if (q && o.k !== 'ref' && o.k !== 'num') {
      const fac = (t, s = 1, out = []) => { if (t.k === 'bin' && t.op === '*') { fac(t.l, s, out); fac(t.r, s, out); } else if (t.k === 'bin' && t.op === '/') { fac(t.l, s, out); fac(t.r, -s, out); } else out.push([s, t]); return out; };
      const a = fac(o), b = fac(n); let all = true; a.forEach(([s0, t]) => { const i = b.findIndex(([s1, u]) => s0 === s1 && nk(t) === nk(u)); if (i >= 0) b.splice(i, 1); else all = false; });
      let f = ''; if (all && b.length === 1 && a.length > 1) f = `=${cell}${b[0][0] > 0 ? '*' : '/'}${['bin', 'neg'].includes(b[0][1].k) && b[0][1].op !== '^' ? `(${serOf(b[0][1])})` : serOf(b[0][1])}`;
      else { const sub = (t) => (nk(t) === nk(o) ? { k: 'ref', v: cell } : t.k === 'bin' ? { ...t, l: sub(t.l), r: sub(t.r) } : t.k === 'neg' || t.k === 'pct' ? { ...t, e: sub(t.e) } : t.k === 'fn' ? { ...t, args: t.args.map(sub) } : t), g = '=' + serOf(sub(n)); if (g.replace(/[=()]/g, '') !== cell && refsOf(astOf(g) || { k: 'num' }).includes(cell)) f = g; }
      if (f && f !== `=${cell}` && !(q in prior) && holdsAll({ ...prior, [q]: f })) return { cell: q, raw: f, copy: cell };
      if (!(q in prior) && good.length > 16 && /[-+*/^(]/.test(String(model.raw[cell]).slice(1))) { const s1 = oneMore(q, cell, prior); if (s1) return { cell: q, raw: s1, copy: cell }; }
    }
    // 2. one place differs, and there the student uses a helper cell of his own
    const sh = (x, y) => x.k === y.k && (x.k !== 'bin' || x.op === y.op) && (x.k !== 'fn' || (x.name === y.name && x.args.length === y.args.length)) && x.k !== 'ref' && x.k !== 'num' && x.k !== 'range';
    const spots = (x, y) => (nk(x) === nk(y) ? [] : sh(x, y) ? kidsA(x).flatMap((k, i) => spots(k, kidsA(y)[i])) : [[x, y]]), sp = spots(o, n); if (!sp.length || new Set(sp.map(([x, y]) => `${nk(x)}|${nk(y)}`)).size !== 1 || sp[0][0].k !== 'ref') return null;
    const H = nk(sp[0][0]), T = sp[0][1]; if (dataRaw[H] !== undefined || KEEP.has(H) || model.raw[H] === undefined || H in prior || (okStep(model.value(H)) && !BARE.test(String(model.raw[H]))) || rowMates({ ...model.raw }, dataRaw, H).length || refsOf(T).some((r) => { const b = r.replace(/\$/g, ''); return b === H || chainOf({ ...model.raw }, b).includes(H); })) return null;
    if (T.k === 'ref' && String(model.raw[H])[0] === '=' && !BARE.test(String(model.raw[H])) && isF(nk(T))) return null; // the right cell is there already: the wrong one was clicked
    const f = `=${serOf(T)}`; if (!isF(H) && !(typeof model.value(H) === 'number' && String(model.raw[H]).trim() !== '')) return null;
    if (!holdsAll({ ...prior, [H]: f })) return null;
    if (BARE.test(String(model.raw[H]))) { const s1 = oneMore(H, bareR(H), prior); if (s1 && s1.length < f.length) return { cell: H, raw: s1 }; }
    return { cell: H, raw: f };
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };

  // the known step is worked out in cell X with a formula that is fine, but a helper cell that X uses holds the wrong number.
  // For each helper: the number it must hold so that X is right (worked out backwards), and a plain formula that gives it: a part
  // of the solution's formulas, a cell of the question, or the formula of the row above or below. It must also fit with other numbers.
  let digN = null; const digRef = (r) => (r ? linkNumbers(r, dataRaw) : r), digNodes = () => { if (digN) return digN; const out = new Map(), parts = new Set(), add = (n) => { const f = serOf(n).replace(/\$/g, ''); if (f.length <= 60 && !out.has(f)) out.set(f, n); };
    const rs = [refSheet, mainRef, ...((mainRef && mainRef.alts) || [])].filter((r, i, l) => r && r.answers && r.answers[ai] && l.indexOf(r) === i).map(digRef), t0 = clock();
    for (const r of rs) for (const c of chainOf({ ...dataRaw, ...r.cells }, r.answers[ai]).filter((q) => r.cells[q] !== undefined)) {
      if (clock() - t0 > 60 || out.size > 500) break;
      const inl = (q, d) => { if (d > 7) throw 0; if (q.k === 'ref') { const R = q.v.replace(/\$/g, ''); if (r.cells[R] !== undefined && dataRaw[R] === undefined) { const t = astOf(String(r.cells[R])); if (!t) throw 0; return inl(t, d + 1); } return { k: 'ref', v: R }; } if (q.k === 'range') { if (refsOf(q).some((R) => r.cells[R.replace(/\$/g, '')] !== undefined && dataRaw[R.replace(/\$/g, '')] === undefined)) throw 0; return q; } return q.k === 'bin' ? { ...q, l: inl(q.l, d), r: inl(q.r, d) } : q.k === 'neg' || q.k === 'pct' ? { ...q, e: inl(q.e, d) } : q.k === 'fn' ? { ...q, args: q.args.map((x) => inl(x, d)) } : q; };
      let t = null; try { t = inl(astOf(String(r.cells[c])), 0); } catch (_) { t = null; } if (!t) continue;
      (function go(n) { if (n.k === 'bin' || n.k === 'fn') { add(n); parts.add(serOf(n).replace(/\$/g, '')); if (n.k === 'bin' && '*/'.includes(n.op) && n.l.k === 'neg') add({ ...n, l: n.l.e }); } kidsA(n).forEach(go); })(t);
    }
    const ds = Object.keys(dataRaw).filter((c) => typeof model.value(c) === 'number').slice(0, 16), ty = (x) => add(astOf('=' + x));
    ds.forEach((c) => { ty(c); const v = model.value(c); if (v > 0 && v < 1) { ty(`1+${c}`); ty(`1-${c}`); ty(`${c}/12`); ty(`1+${c}/12`); } });
    for (const r of ds) { const v = model.value(r); if (!(v > 0 && v < 1)) continue; for (const n of ds) { const k = model.value(n); if (!Number.isInteger(k) || k < 1 || k > 60) continue; ty(`${r}/${n}`); ty(`1+${r}/${n}`); ty(`(1+${r})^${n}`); for (const c of ds) if (c !== r && c !== n && Math.abs(model.value(c)) > 60) ty(`${c}/(1+${r})^${n}`); } }
    return (digN = [...out.entries()].slice(0, 900).map(([f, n]) => { let v = NaN; try { v = evalNode(model, n); } catch (_) {} return { f, v, part: parts.has(f) }; }).filter((x) => typeof x.v === 'number' && isFinite(x.v))); };
  // EFFECT cuts the number of periods to a whole number: then the moved numbers of periods must be whole numbers too
  const cuts = () => refSheet && [refSheet, mainRef].some((r) => r && Object.values(r.cells).some((f) => /\b(?:EFFECT|NOMINAL)\(/i.test(String(f)))), wholeN = (d) => (cuts() ? Object.fromEntries(Object.entries(d).map(([c, v]) => [c, /^\s*\d{1,3}\s*$/.test(String(dataRaw[c])) && isFinite(+v) ? String(Math.max(1, Math.round(+v))) : v])) : d);
  const dig = (X, R, prior = {}, good0 = '', lim = 950) => { if (globalThis.__XP_DIG === 0 || lateBy(lim)) return null; try {
    const t0 = clock(), TN = (r) => chainOf(r, X).concat(X).filter((c) => dataRaw[c] === undefined).some((c) => findAfter(String(r[c]), 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').some((t) => { const v = parseFloat(t); return v > 12 && ![100, 365].includes(v) || !Number.isInteger(v); })), linkOk = TN(model.raw) && !TN(linkedRaw(true)), R0 = { ...(linkOk ? linkedRaw(true) : model.raw), ...prior }, W = [dataRaw, moved(dataRaw, 7), moved(dataRaw, 29), moved(dataRaw, 53, 1), wide(dataRaw, 101 * 7919), wideAll(dataRaw, 307 * 7919)].map(wholeN), val = (raw, c) => { try { return new SheetModel(raw).value(c); } catch (_) { return NaN; } }, isN = (v) => typeof v === 'number' && isFinite(v), eq = (u, v) => isN(u) && isN(v) && Math.abs(u - v) <= 1e-7 * Math.max(1e-7, Math.abs(v));
    const base = { ...dataRaw, ...digRef(refSheet).cells }, goal = W.map((d) => val({ ...base, ...d }, R)); if (!isN(goal[0]) || dataRaw[X] !== undefined || String(R0[X])[0] !== '=' || eq(val(R0, X), goal[0])) return null;
    const twinV = (H) => { const rawH = String(R0[H]); return rawH[0] === '=' && /[-+*/^(]/.test(rawH.slice(1)) && okStep(val(R0, H)) && Object.keys(R0).some((c) => c !== H && dataRaw[c] === undefined && String(R0[c])[0] === '=' && !chainOf(R0, c).includes(H) && !chainOf(R0, H).includes(c) && eq(val(R0, c), val(R0, H)) && eq(val({ ...R0, ...W[1] }, c), val({ ...R0, ...W[1] }, H))); };
    const hs = chainOf(R0, X).filter((c) => c !== X && (!KEEP.has(c) || twinV(c)) && dataRaw[c] === undefined && !(c in prior) && isN(val(R0, c)) && String(R0[c]).trim() !== '').slice(0, 9), good = [];
    const more = []; { const t = good0 && astOf(String(good0)); if (t) (function go(n) { if (n.k === 'bin' || n.k === 'fn') { const f = serOf(n).replace(/\$/g, ''), v = f.length <= 60 ? evalNode(model, n) : NaN; if (isN(v)) more.push({ f, v }); } kidsA(n).forEach(go); })(t); }
    // numbers typed into the formulas do not move along with the question: then one very exact match must do
    const LT = ['A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()'], fixedN = chainOf(R0, X).concat(X).filter((c) => dataRaw[c] === undefined).some((c) => findAfter(String(R0[c]), ...LT).some((t) => { const v = parseFloat(t); return v > 12 && ![100, 365].includes(v) || !Number.isInteger(v); }));
    const partOk = digNodes().filter((q) => q.part && ![0, 1].includes(q.v));
    for (const H of hs) {
      if (clock() - t0 > 160) break; const h0 = val(R0, H), rawH = String(R0[H]); const twin0 = twinV(H); const isSt = !twin0 && okStep(h0) && (!/\b(?:RATE|IRR)\(/i.test(rawH) || Object.keys(refSheet.cells).some((q) => /\b(?:RATE|IRR)\(/i.test(String(refSheet.cells[q])) && eq(mainStepVal(q), h0))); if (isSt && (String(R0[X]).replace(/[=$\s]/g, '') === H || refSheet.answers.some((q) => eq(mainStepVal(q), h0)))) continue; const zero = h0 === 0 && X === ansCell.ref && !Object.keys(prior).length && !good0 && /^=?\s*0\s*$/.test(rawH); if ([0, 1].includes(h0) && rawH[0] !== '=' && !zero) continue;
      if (rawH[0] === '=' && !isSt && !twin0 && !timesOne(R0, dataRaw, H) && partOk.some((q) => eq(q.v, h0) && /[-+*/^(]/.test(q.f) && /\b(?:RATE|IRR)\(/i.test(rawH) === /\b(?:RATE|IRR)\(/i.test(q.f))) continue; // the helper shows a part of the solution: it is fine
      if (dataRaw[rawH.replace(/[=$\s]/g, '')] !== undefined && refSheet.cells && !/[-+*/^(]/.test(rawH.slice(1))) { /* a bare copy of a number of the question: only a step that is missing here */ }
      const sib = rowMates(R0, dataRaw, H), g = (h) => { const v = val({ ...R0, [H]: String(h) }, X); return isN(v) ? v - goal[0] : NaN; }, cs = [];
      // the formula of the rows next to it
      for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const y = String.fromCharCode(H.charCodeAt(0) + dc) + (+H.slice(1) + dr), fy = String(R0[y] ?? ''); if (dataRaw[y] !== undefined || fy[0] !== '=' || !/[A-Z]\$?\d/.test(fy)) continue; const f = shiftOf(fy, -dc, -dr); if (f !== fy && !refsOf(astOf(f) || { k: 'num' }).some((r) => r.replace(/\$/g, '') === H || R0[r.replace(/\$/g, '')] === undefined)) cs.push({ f, like: y }); }
      // the steps of the solution, written with the student's own cells
      if (linkOk && !isSt) for (const R1 of Object.keys(refSheet.cells)) { const w = mainStepVal(R1); if (typeof w !== 'number' || w === 0 || eq(w, h0) || !eq(val({ ...R0, [H]: String(w) }, X), goal[0])) continue; const f = mapFormula(refSheet, dataRaw, R0, R1, H); if (f && f.length <= 40) cs.push({ f }); }
      // a typed 1 where 0, 2 or 12 belongs
      if (rawH[0] === '=' && (!sib.length || /\*\s*1\s*$/.test(rawH))) for (const [i, t] of findAfter(rawH, ...LT).entries()) if (/^\d+$/.test(t) && +t <= 12) for (const v of [0, 1, 2, 12]) if (v !== +t) { let k = -1; cs.push({ f: swapAfter(rawH, ...LT, (x) => (++k === i ? String(v) : x)), one: true, lit: true }); }
      if (isSt && !cs.length) continue;
      if (!sib.length && !isSt) {
        let a = h0, b = h0 !== 0 ? h0 * 1.01 : 0.01, fa = g(a), fb = g(b); for (let i = 0; i < 40 && isN(fa) && isN(fb) && fa !== fb && Math.abs(fb) > 1e-10 * Math.max(1e-6, Math.abs(goal[0])); i++) { let c = b - fb * (b - a) / (fb - fa), fc = g(c), n = 0; while ((!isN(fc) || Math.abs(fc) > 4 * Math.abs(fb)) && n++ < 12) { c = (c + b) / 2; fc = g(c); } a = b; fa = fb; b = c; fb = fc; }
        if (isN(b) && isN(fb) && Math.abs(fb) <= 1e-8 * Math.max(1e-6, Math.abs(goal[0]))) { const eqs = more.concat(digNodes()).filter((q) => Math.abs(q.v - b) <= 1e-6 * Math.max(1e-9, Math.abs(b))); eqs.forEach((q) => cs.push({ f: tidy('=' + q.f.replace(/\(2\s*\*\s*6\)/g, '12')) })); if (zero) digNodes().filter((q) => q.part && b < 0 && Math.abs(q.v + b) <= 1e-6 * Math.abs(b)).forEach((q) => cs.push({ f: tidy(/^[A-Z]+\([^()]*\)$/.test(q.f) ? '=-' + q.f : `=-(${q.f})`) })); if (![0, 1].includes(b) && String(+Math.abs(eqs.length ? eqs[0].v : 0).toPrecision(9)).replace(/^0\.0*|\.|0+$/g, '').length >= 4 && [1, 2].every((i) => { const vs = eqs.map((q) => val({ ...dataRaw, ...W[i], Z199: '=' + q.f }, 'Z199')); return vs.every((v) => eq(v, vs[0])); })) cs.forEach((q) => { if (!q.like) q.one = true; }); else { const bare = eqs.filter((q) => /^[A-Z]\d+$/.test(q.f)); if (bare.length === 1) cs.forEach((q) => { if (q.f === '=' + bare[0].f) q.one = true; }); } }
      }
      // the same formula with one other number in it, and that number is a good step of the student: 100*0.1 and E2*B3
      if (rawH[0] === '=') for (const q of cs) { const t0h = astOf(rawH), t1h = astOf(q.f); let odd = [], ok = !!t0h && !!t1h; (function go(x, y) { if (!ok) return; const kx = x.k === 'bin' ? kidsA(x) : [], ky = y.k === 'bin' ? kidsA(y) : []; if (kx.length || ky.length) { if (x.op !== y.op || kx.length !== ky.length) { ok = false; return; } kx.forEach((n, i) => go(n, ky[i])); } else if (!eq(evalNode(model, x), evalNode(model, y))) odd.push(y); })(t0h || {}, t1h || {}); if (ok && t1h.k === 'bin' && odd.length === 1) { const c = serOf(odd[0]).replace(/\$/g, ''); if (/^[A-Z]\d+$/.test(c) && dataRaw[c] === undefined && okStep(model.value(c))) q.same = q.one = true; } }
      const seen = new Set(); if (globalThis.__XP_PD) globalThis.__XP_PD('dig', X, H, isSt, h0, fixedN, cs.map((q) => q.f));
      for (const q of cs) {
        if (clock() - t0 > 260) break; if (seen.has(q.f)) continue; seen.add(q.f); const set = { ...prior, [H]: q.f }; let n = 0;
        if (!W.every((d, i) => { if (i && !isN(goal[i])) return true; n++; return eq(val({ ...R0, ...d, [H]: q.f }, X), goal[i]); }) || n < 3) { if (!(q.same && linkOk) && (!fixedN || !(q.like || q.one)) || !eq(val({ ...R0, [H]: q.f }, X), goal[0])) continue; q.lax = true; }
        const own = new Set((rawH.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || [])), us = (q.f.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []);
        if (spoilsRight({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, set: { [H]: q.f } }) || noop({ [H]: q.f })) continue;
        good.push({ cell: H, raw: q.f, like: q.like || '', lax: !!q.lax, same: !!q.same, set, d: q.same ? 1 : (rawH[0] === '=' ? steps2(rawH, q.f).d : 1) + (/(?:^|[^A-Z\d.])12(?![\d.])/.test(q.f) && Object.keys(dataRaw).some((c) => String(dataRaw[c]).trim() === '12') ? 0.5 : 0), u: us.filter((x) => !own.has(x)).length, l: q.f.length });
      }
    }
    good.sort((x, y) => x.d - y.d || x.u - y.u || x.l - y.l); return good[0] || null;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };
  // ----- the last look at a repair: is this the right cell, and is this the shortest formula? -----
  const proven = (set) => holdsAll(set) && firmFix({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) !== false && !zeroLuck(set);
  const foldW = [dataRaw, moved(dataRaw, 7), moved(dataRaw, 29), moved(dataRaw, 53, 1), wide(dataRaw, 101 * 7919), wideAll(dataRaw, 307 * 7919), wideAll(dataRaw, 503 * 7919)].map(wholeN), noZero = Object.fromEntries(Object.entries(dataRaw).map(([c, r], i) => [c, String(r).trim() === '0' ? String(0.37 + 0.11 * i) : r])), valIn = (S, x) => { try { const v = typeof x === 'string' ? S.value(x) : S.evalAst(x, new Set()); return typeof v === 'number' && isFinite(v) ? v : NaN; } catch (_) { return NaN; } };
  const allSame = (u, w) => { let n = 0; for (let i = 0; i < u.length; i++) { if (Number.isNaN(u[i]) && Number.isNaN(w[i])) continue; if (!(Math.abs(u[i] - w[i]) <= 1e-9 * Math.max(1e-9, Math.abs(w[i])))) return false; n++; } return n >= 5 && new Set(w.map((v) => +v.toPrecision(9))).size > 2; };
  // the same formula, shorter: a part that the student has in a cell of his own already becomes that cell
  const foldOwn = (f, cell, set) => { try {
    const t = astOf(String(f)); if (!t || String(f).length < 12) return f; const R0 = { ...model.raw, ...set, [cell]: f }, bare = String(f).replace(/\$/g, ''), used = (c) => new RegExp(`(?:^|[^A-Z])${c}(?!\\d)`).test(bare);
    const peers = rowMates({ ...model.raw }, dataRaw, cell), mine = new Set(refsOf(astOf(String(model.raw[cell])) || { k: 'num' }).map((r) => r.replace(/\$/g, ''))), cs = Object.keys(R0).sort((x, y) => mine.has(y) - mine.has(x)).filter((c) => dataRaw[c] === undefined && c !== cell && !(c in set) && !peers.includes(c) && String(R0[c])[0] === '=' && typeof model.value(c) === 'number' && ![0, 1].includes(model.value(c)) && (used(c) || !(c[0] === cell[0] && +c.slice(1) > +cell.slice(1))) && !chainOf(R0, c).includes(cell)).slice(0, 30); if (!cs.length) return f;
    const S = foldW.map((d) => new SheetModel({ ...R0, ...d })), cv = cs.map((c) => S.map((X) => valIn(X, c))), size = (n) => 1 + kidsA(n).reduce((m, x) => m + size(x), 0); let left = 60;
    const go = (n, top) => { if (!['bin', 'fn', 'neg'].includes(n.k)) return n; if (!top && n.k !== 'neg' && left-- > 0) { const v = S.map((X) => valIn(X, n)), near1 = (q) => q.k !== 'num' && S.every((X, j) => Number.isNaN(v[j]) || Math.abs(valIn(X, q) - v[j]) <= 1e-9 * Math.max(1e-9, Math.abs(v[j]))), zero0 = (q) => q.k === 'ref' && String(dataRaw[q.v.replace(/\$/g, '')] ?? '').trim() === '0', dn = kidsA(n).some(near1) && !(n.k === 'bin' && '+-'.includes(n.op) && kidsA(n).some(zero0)) ? dataOf({ ...R0, Z199: '=' + serOf(n) }, 'Z199', dataRaw) : null, i = cv.findIndex((w, j) => allSame(v, w) && (dn === null || dataOf(R0, cs[j], dataRaw) === dn)); if (i >= 0) return { k: 'ref', v: cs[i] }; } return n.k === 'bin' ? { ...n, l: go(n.l), r: go(n.r) } : n.k === 'neg' ? { ...n, e: go(n.e) } : { ...n, args: n.args.map((x) => go(x)) }; };
    const g = tidy('=' + serOf(go(t, true))); return g.replace(/\s/g, '').length < String(f).replace(/[\s$]/g, '').length ? g : f;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return f; } };
  // the whole step is only one cell times (plus, minus, divided by) another one: =D1*B2 and not =B1*B2-(B1-D1)*B2
  const shortPair = (f, cell, set, fix = '') => { try {
    const tx = strip(fix), tm = /[×÷*/]|\btimes\b|\bmultipl|\bdivid/i.test(tx), ts = / [+−-] |\bminus\b|\bplus\b|\badd\b|\bsubtract/i.test(tx), fits = (o) => ('*/'.includes(o) ? tm || !ts : ts && !tm || (!tm && !ts));
    const len = (x) => String(x).replace(/[\s$]/g, '').length; if (len(f) < 13 || rowMates({ ...model.raw }, dataRaw, cell).length) return f; const R0 = { ...model.raw, ...set, [cell]: f }, S = [...foldW, noZero].map((d) => new SheetModel({ ...R0, ...d })), goal = S.map((X) => valIn(X, cell));
    const own = Object.keys(R0).filter((c) => dataRaw[c] === undefined && c !== cell && String(R0[c])[0] === '=' && okStep(model.value(c)) && !(c[0] === cell[0] && +c.slice(1) > +cell.slice(1)) && !chainOf(R0, c).includes(cell)).slice(0, 14), cs = [...own, ...Object.keys(dataRaw).filter((c) => typeof model.value(c) === 'number').slice(0, 20)], V = cs.map((c) => S.map((X) => valIn(X, c)));
    if (own.some((c, i) => allSame(V[i], goal))) return f; // a cell of his own holds this step already: D3-B2 would only undo another step
    let best = null; const d0 = steps2(String(model.raw[cell]), String(f)).d;
    for (let i = 0; i < own.length; i++) for (let j = 0; j < cs.length; j++) if (i !== j) for (const op of ['*', '/', '+', '-', 'r/', 'r-']) { if (!fits(op.slice(-1))) continue; const r = op[0] === 'r', o = op.slice(-1), fn = (x, y) => (o === '*' ? x * y : o === '/' ? x / y : o === '+' ? x + y : x - y), q = r ? [j, i] : [i, j]; if (Math.abs(fn(V[q[0]][0], V[q[1]][0]) - goal[0]) > 1e-9 * Math.max(1e-9, Math.abs(goal[0])) || !allSame(V[q[0]].map((x, w) => fn(x, V[q[1]][w])), goal)) continue; const g = `=${cs[q[0]]}${o}${cs[q[1]]}`, d = steps2(String(model.raw[cell]), g).d; if (/\b(?:MAX|MIN|IF)\(/i.test(String(f)) && !q.some((x) => /\b(?:MAX|MIN|IF)\(/i.test(String(R0[cs[x]])))) continue; if (d <= d0 && (!best || d < best.d)) best = { g, d }; }
    return best && len(f) - len(best.g) >= 5 ? best.g : f;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return f; } };
  // two helper cells next to each other are wrong and the cell that uses both is fine: one small change in each of them
  const twoHelpers = (X, q0) => { try {
    const R0 = { ...model.raw }, hs = [...new Set(refsOf(astOf(String(R0[X])) || { k: 'num' }).map((r) => r.replace(/\$/g, '')))].filter((c) => dataRaw[c] === undefined && !KEEP.has(c) && String(R0[c] ?? '')[0] === '=' && typeof model.value(c) === 'number' && !okStep(model.value(c)) && !rowMates(R0, dataRaw, c).length); if (hs.length !== 2 || chainOf(R0, hs[0]).includes(hs[1]) || chainOf(R0, hs[1]).includes(hs[0])) return null;
    const cand = (H) => digNodes().filter((q) => q.part && q.f.length <= 40 && !sameV(q.v, model.value(H))).map((q) => ({ f: foldOwn('=' + q.f, H, {}) })).concat(q0 && q0.H === H ? [{ f: q0.fH }] : []).map((q) => ({ ...q, d: steps2(String(R0[H]), q.f).d })).filter((q) => q.d <= 3).sort((x, y) => x.d - y.d).slice(0, 10), A = cand(hs[0]), B = cand(hs[1]); let best = null;
    for (const x of A) for (const y of B) { if (best && x.d + y.d >= best.d) continue; const set = { [hs[0]]: x.f, [hs[1]]: y.f }; if (!rightAt(set) || rightAt({ [hs[0]]: x.f }) || rightAt({ [hs[1]]: y.f }) || !proven(set)) continue; best = { d: x.d + y.d, l: [[hs[0], x.f], [hs[1], y.f]] }; }
    if (!best) return null; const l = best.l.sort((x, y) => +x[0].slice(1) - +y[0].slice(1) || (x[0] < y[0] ? -1 : 1)).map(([c, f]) => ({ cell: c, raw: f, d: differs(R0[c], f, null, c) })); return l.every((q) => q.d.sure && !/works out something else|Two parts are wrong|this is another number/i.test(q.d.t)) ? l : null;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };
  // the known text says "you multiplied", but the named cell holds no times: the cell that uses it does (D1 =(1+B4)^B5 is fine, D2 =B2*D1 must divide)
  const opMove = (h, f) => { try {
    const w = strip(h.why).match(/\bYou (?:also |only |then )?(multipl|divid|add|subtract)/i); if (!w || !f || h.cell === ansCell.ref) return null; const op = { multipl: '*', divid: '/', add: '+', subtract: '-' }[w[1].toLowerCase()], inv = { '*': '/', '/': '*', '+': '-', '-': '+' }[op];
    const hasOp = (n) => (n.k === 'bin' && n.op === op) || kidsA(n).some(hasOp), t = astOf(String(model.raw[h.cell])); if (!t || hasOp(t) || rowMates({ ...model.raw }, dataRaw, h.cell).length) return null;
    const ds = chainOf({ ...model.raw }, ansCell.ref).filter((c) => c !== h.cell && dataRaw[c] === undefined && refsOf(astOf(String(model.raw[c])) || { k: 'num' }).some((r) => r.replace(/\$/g, '') === h.cell)); if (ds.length !== 1 || rowMates({ ...model.raw }, dataRaw, ds[0]).length) return null;
    let n = 0; const is = (q) => q.k === 'ref' && q.v.replace(/\$/g, '') === h.cell, go = (q) => (q.k === 'bin' && q.op === op && (is(q.r) || (is(q.l) && '*+'.includes(op))) ? (n++, { ...q, op: inv, l: is(q.r) ? q.l : q.r, r: is(q.r) ? q.r : q.l }) : q.k === 'bin' ? { ...q, l: go(q.l), r: go(q.r) } : q.k === 'neg' || q.k === 'pct' ? { ...q, e: go(q.e) } : q.k === 'fn' ? { ...q, args: q.args.map(go) } : q), g = tidy('=' + serOf(go(astOf(String(model.raw[ds[0]])))));
    return n === 1 && proven({ [ds[0]]: g }) ? { cell: ds[0], raw: g } : null;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };
  // the formula of the student is the right one with one part too many at the end: name that part
  const tailOf = (cell, f) => { if (ORIG[cell] !== model.raw[cell]) return ''; const w = (x) => String(x).replace(/[\s$]/g, ''), r = w(model.raw[cell]), g = w(f); if (r[0] !== '=' || g.length < 3 || /^=-?\d/.test(g) ) return ''; for (const p of [g, `=(${g.slice(1)})`]) if (r.length > p.length && r.startsWith(p)) { const z = r.slice(p.length); if (/^[-+*/]/.test(z) && !/^[-+*/][^-+*/(]*[-+*/]/.test(z)) return z; } return ''; };
  // a formula in X that leaves the helper out (writes everything anew) is no better than a repair of the helper itself
  // the two formulas are the same, only a typed number stands where the other one has a cell with that number
  const typedOnly = (p, q) => { const t = astOf(String(p)), u = astOf(String(q)); let ok = !!t && !!u; (function go(x, y) { if (!ok) return; const kx = kidsA(x), ky = kidsA(y); if (kx.length || ky.length) { if (x.k !== y.k || x.op !== y.op || x.name !== y.name || kx.length !== ky.length) { ok = false; return; } kx.forEach((n, i) => go(n, ky[i])); } else if (serOf(x) !== serOf(y) && !(x.k !== 'range' && y.k !== 'range' && sameV(evalNode(model, x), evalNode(model, y)))) ok = false; })(t || {}, u || {}); return ok; };
  const cutOff = (g) => { const w = (x) => String(x).replace(/[\s$]/g, ''), r = w(model.raw[g.cell]), f = w(g.raw); return f.length > 4 && r.length > f.length && r.startsWith(f) && /^[-+*/]/.test(r.slice(f.length)); };
  const digBetter = (g, X, good) => { if (!good || cutOff(g)) return true; const d = steps2(String(model.raw[X]), good).d, uses = new RegExp(`(?:^|[^A-Z])${g.cell}(?!\\d)`).test(String(good).replace(/\$/g, '')); return d + (uses ? 0 : 4) >= g.d; };
  // the words "x = a × b" next to a formula that divides: two stories. Then the words go, the formula stays
  const storyOf = (fix, f) => { const m = strip(fix).replace(/\([^()]*\)/g, 'x').match(/ = ([^.;]*)/), t = astOf(f); if (!m || !t || t.k !== 'bin') return false; const w = m[1], ops = [[/[×*]/, '*'], [/[÷/]/, '/'], [/ [−-] /, '-'], [/ \+ /, '+']].filter(([r]) => r.test(w)).map(([, o]) => o), top = '+-'.includes(t.op) ? ['+', '-'] : ['*', '/']; if (!ops.length || t.op === '^') return false; const sum = ops.some((o) => '+-'.includes(o)); return !sum && '*/'.includes(t.op) && !ops.includes(t.op) && !ops.some((o) => serOf(t).replace(/\([^()]*\)/g, 'x').includes(o)); };
  // the helper would need a wholly different formula, while the plain formula of the step fits in the cell that was found
  const farOff = (g, good) => { const r = String(model.raw[g.cell]); if (r[0] !== '=' || g.like || g.same || !good || cutOff(g) || String(good).length > 45) return false; const s = steps2(r, g.raw); return s.d >= 5 && s.rel > 0.6; };
  const keepFix = (h, r, f) => { const x = strip(h.fix || ''), fn = (x.match(/[A-Z][A-Z.]+(?=\()/g) || []); return !fn.some((n) => !String(f).toUpperCase().includes(n + '(')) && !/ = /.test(x) ? h.fix : ''; };
  const digHit = (h0, g) => { const h = { ...h0, fix: String(model.raw[g.cell])[0] === '=' ? keepFix(h0, '', g.raw) : h0.fix }, r = String(model.raw[g.cell]), out = { ...h, cell: g.cell, helper: true, raw: g.raw, cells: [], slip: digSay(g) }; if (r[0] !== '=') return out;
    // the known text talks about other numbers than the student used: then the difference in the helper cell is the reason
    let w = ''; try { w = dataOf({ ...dataRaw, ...refSheet.cells, ...(h.over || { [h.step]: h.wrong }) }, h.step, dataRaw); } catch (_) { w = ''; } const d = differs(r, g.raw, null, g.cell); const few = /\bone (?:\w+ )?(?:year|month|period|day|half-year|payment)s? (?:too|less|more|early|late)/i.test(strip(h.why)) && !(/[-+]\s*1(?![\d.])/.test(r + model.raw[h.cell]) || findAfter(r + ' ' + model.raw[h.cell], 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').some((t) => /^\d+$/.test(t) && givenNums.some((g) => Number.isInteger(g) && Math.abs(g - +t) === 1)));
    if (((w && w !== dataOf({ ...model.raw }, h.cell, dataRaw)) || few) && d.t) return { ...out, slip: '', why: d.t, fix: '' }; return out; };
  // steps: also a cell with only a typed number (=25) that is one step of the solution
  const linkR = {}; const linkedRaw = (steps = false) => { if (linkR[steps]) return linkR[steps]; const out = { ...model.raw }, bare = []; for (const c of chainOf(out, ansCell.ref)) { if (dataRaw[c] !== undefined || String(out[c] ?? '').trim() === '') continue; if (/^=?\s*\d+(?:\.\d+)?%?$/.test(String(out[c]).trim())) { bare.push(c); continue; } if (String(out[c])[0] !== '=') continue; const f = linkWhole(String(out[c]), dataRaw, c); if (f !== out[c] && sameV(evalNode(model, astOf(f)), model.value(c))) out[c] = f; }
    if (steps) for (const c of bare) { const v = model.value(c); if ([0, 1, 2, 12, 100].includes(v) || givenNums.includes(v)) continue; const fs = new Set(); for (const r of [refSheet, mainRef, ...(mainRef.alts || [])]) { if (fs.size) break; const M = new SheetModel({ ...dataRaw, ...r.cells }); for (const R of Object.keys(r.cells)) { let w; try { w = M.value(R); } catch (_) { continue; } if (sameV(w, v)) { const f = mapFormula(r, dataRaw, out, R, c); if (f) fs.add(f); } } } if (fs.size === 1) out[c] = [...fs][0]; }
    return (linkR[steps] = out); };
  // two cells are wrong, each by one small change (js/rootcause.js, pairRepair)
  let pairMemo = {}; const pairFor = (X, ms = 300, lim = 1300) => { if (globalThis.__XP_PAIR === 0 || !refSheet || !ansCell || typedAs || inTyped || lateBy(lim)) return null; if (X in pairMemo) return pairMemo[X];
    const parts = digNodes().filter((q) => q.part && q.f.length <= 40).slice(0, 60).map((q) => ({ f: q.f })), extraX = (H, f) => { const R1 = { ...model.raw, [H]: f }, S = new SheetModel(R1), v = S.value(H), out = []; if (lateBy(2000)) return out; const f1 = mapFormula(refSheet, dataRaw, R1, X === ansCell.ref ? refSheet.answers[ai] : 'none', X); if (!f1) return out; out.push(f1); if (!refsOf(astOf(f1) || { k: 'num' }).some((r) => r.replace(/\$/g, '') === H)) for (const y of new Set(refsOf(astOf(f1) || { k: 'num' }).map((r) => r.replace(/\$/g, '')))) if (dataRaw[y] === undefined && Math.abs(S.value(y) - v) <= 1e-9 * Math.abs(v)) out.push(swapAfter(f1.replace(/\$/g, ''), 'A-Z', `${y}(?!\\d)`, H)); return out; };
    // numbers of the question that are typed into the formulas are read as their cells: only then the tests with other numbers work
    const L0 = linkedRaw(); const extraH = (H) => { const out = new Set(); for (const r of [mainRef, ...(mainRef.alts || [])]) { if (lateBy(1900)) break; const M = new SheetModel({ ...dataRaw, ...r.cells }), v0 = model.value(H); for (const R of chainOf({ ...dataRaw, ...r.cells }, r.answers[ai] || '')) { if (r.cells[R] === undefined || dataRaw[R] !== undefined) continue; let v; try { v = M.value(R); } catch (_) { continue; } if (typeof v !== 'number' || v === 0 || sameV(v, v0) ) continue; const f = mapFormula(r, dataRaw, L0, R, H); if (f && f.length <= 40) out.add(f.replace(/\$/g, '')); } if (out.size > 12) break; } return [...out]; };
    return (pairMemo[X] = pairRepair({ raw: L0, data: dataRaw, extraH, ref: refSheet, ai, ansRef: ansCell.ref, X, parts, extraX, budgetMs: ms })); };
  const pairHtml = (hs) => `<div class="xp" data-dx="lib2:${hs.map((h) => h.id).join('+')}"><h4>Let's find the mistake in "${esc(a.label)}"</h4><p>There are <b>2 mistakes</b> on the way to your answer in ${ansCell.ref}. Fix them in this order: the answer only comes out right when both of them are fixed.</p>${hs.map((h, i) => stepCard(`Mistake ${i + 1} of 2:`, h.cell, [`${h.why}${h.fix ? ` <b>To fix it:</b> ${h.fix}` : ''}`], h.helper ? '' : refSheet.names && refSheet.names[h.step], { [h.cell]: h.raw }, i ? { [hs[0].cell]: hs[0].raw } : null, null)).join('')}${pathHtml(hs.map((h) => h.cell))}<p class="xp-check">✓ I tried this on your own sheet. With both changes, ${ansCell.ref} gives the right answer.</p><p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
  // how the wrong helper cell is told in one sentence
  const PV1 = (r, g) => { const t = astOf(String(r)), n = astOf(String(g)); if (!t || !n || t.k !== 'bin' || n.k !== 'bin' || t.op !== '/' || n.op !== '/' || n.r.k !== 'bin' || n.r.op !== '^' || n.r.r.k !== 'ref') return ''; const a = [t.l, n.l, t.r, n.r.l].map((x) => evalNode(model, x)); return Math.abs(a[0] - a[1]) < 1e-9 * Math.abs(a[1]) && Math.abs(a[2] - a[3]) < 1e-12 && model.value(n.r.r.v) > 1 ? `<b>Discounted for one year only.</b> You divided ${nf(a[0])} by ${nf(a[2])} once. But this money comes later. It must be divided by ${nf(a[2])} once for every year of waiting. So put the number of years, ${nameCell(n.r.r.v)}, in the power.` : ''; };
  const digSay = (g) => { const r = String(model.raw[g.cell]), v = model.value(g.cell); return r[0] !== '=' ? `<b>The number in ${g.cell} is wrong.</b> You typed ${esc(r)} there by hand.` : ''; };
  // a range that stops too early, goes on too far or is moved by some rows: with the right range everything is right.
  // Returns { cell, raw, mates, text } or null
  const rangeSlip = () => { try {
    const R0 = { ...model.raw }, t0 = clock(), chain = chainOf(R0, ansCell.ref).filter((c) => dataRaw[c] === undefined && /[A-Z]\$?\d+:\$?[A-Z]/.test(String(R0[c]))); if (!chain.length) return null;
    const bareT = (t) => t.replace(/\$/g, ''), RG = /\$?[A-Z]\$?\d{1,3}:\$?[A-Z]\$?\d{1,3}/g, list = [...new Set(chain.flatMap((c) => (String(R0[c]).match(RG) || []).map(bareT)))].slice(0, 8), isN = (c) => typeof model.value(c) === 'number' && String(R0[c] ?? '').trim() !== '', good = [];
    const cellsOf = (a, b) => refsOf({ k: 'range', a, b }), dollar = (t, x) => (t.includes('$') ? `$${x[0]}$${x.slice(1)}` : x);
    for (const r of list) {
      const [a, b] = r.split(':'), v = a[0] === b[0], one = v || a.slice(1) === b.slice(1); if (!one) continue;
      const who = chain.filter((c) => (String(R0[c]).match(RG) || []).some((t) => bareT(t) === r)); if (who.some((c) => rowMates(R0, dataRaw, c).length)) continue; // a filled column of sums is another story
      const go = (c, k) => (v ? c[0] + (+c.slice(1) + k) : String.fromCharCode(c.charCodeAt(0) + k) + c.slice(1)), okC = (c) => c[0] >= 'A' && c[0] <= 'Z' && +c.slice(1) > 0 && isN(c) && !who.some((w) => w === c || chainOf(R0, c).includes(w)), len = v ? +b.slice(1) - +a.slice(1) : b.charCodeAt(0) - a.charCodeAt(0); if (len < 0) continue;
      let lo = 0, hi = 0; while (lo > -12 && okC(go(a, lo - 1))) lo--; while (hi < 14 && okC(go(b, hi + 1))) hi++;
      if (!good.length && who.length === 1 && len > 1) { const c = who[0], f = String(R0[c]).replace(/\s/g, ''), m = f.match(/AVERAGE\((\$?[A-Z]\$?\d+:\$?[A-Z]\$?\d+)\)/i); if (m && bareT(m[1]) === r && dataRaw[a] === undefined) { const ys = Object.keys(dataRaw).filter((y) => isN(y)).filter((y) => { const st = { [c]: f.replace(m[0], `AVERAGE(${y},${m[1]})`) }; return rightAt(st) && holdsAll(st); }); if (ys.length === 1) good.push({ r, who: [c], avg: ys[0], set: { [c]: f.replace(m[0], `AVERAGE(${ys[0]}, ${m[1]})`) } }); } }
      if (good.length) break;
      const tries = []; for (let i = lo; i <= len; i++) for (let j = -len; j <= hi; j++) if ((i || j) && i <= len + j) tries.push([i, j, Math.abs(i) + Math.abs(j)]);
      tries.sort((x, y) => x[2] - y[2]);
      for (const [i, j] of tries) {
        if (clock() - t0 > 220) break; const a2 = go(a, i), b2 = go(b, j), cut = Math.max(i, 0) + Math.max(-j, 0);
        // a list that must be cut by more than one cell, or to one cell, is only a range slip when the solution uses that same list
        if (a2 === b2 || ((i > 0 || j < 0) && who.some((c) => /COUNTIF|SUMIF|FREQUENCY/i.test(String(R0[c])))) || (cut > 1 && !Object.values(refSheet.cells).some((f) => bareT(String(f)).replace(/\s/g, '').includes(`${a2}:${b2}`)))) continue;
        const sw = (out) => Object.fromEntries(who.map((c) => [c, String(R0[c]).replace(RG, (t) => { if (bareT(t) !== r) return t; const [p, q] = t.split(':'); return out(p, q); })]));
        const set = sw((p, q) => `${dollar(p, a2)}:${dollar(q, b2)}`); if (rightAt(set) && holdsAll(set) && firmFix({ raw: R0, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) !== false) { let A2 = a2, B2 = b2, st = set; const kin = (x, y) => isN(x) && dataRaw[x] === undefined && String(R0[x])[0] === '=' && shiftOf(String(R0[y]), x.charCodeAt(0) - y.charCodeAt(0), +x.slice(1) - +y.slice(1)) === String(R0[x]);
          for (const k of [-1, 1]) for (let x = go(k < 0 ? A2 : B2, k); kin(x, k < 0 ? A2 : B2) && okC(x); x = go(x, k)) { const s2 = sw((p, q) => `${dollar(p, k < 0 ? x : A2)}:${dollar(q, k < 0 ? B2 : x)}`); if (!rightAt(s2) || !holdsAll(s2)) break; if (k < 0) A2 = x; else B2 = x; st = s2; }
          good.push({ r, a2: A2, b2: B2, set: st, who, v }); break; }
      }
      if (good.length && good[0].a2) { const now = new Set(cellsOf(good[0].a2, good[0].b2)); for (const x of cellsOf(a, b).filter((c) => !now.has(c) && dataRaw[c] === undefined && String(R0[c])[0] === '=')) for (const d of [-1, 1]) { const y = go(x, d); if (!cellsOf(a, b).includes(y) || !now.has(y) || String(R0[y])[0] !== '=') continue; const f = shiftOf(String(R0[y]), y === x ? 0 : x.charCodeAt(0) - y.charCodeAt(0), +x.slice(1) - +y.slice(1)); if (f.replace(/\s/g, '') === String(R0[x]).replace(/\s/g, '') || !timesOne(R0, dataRaw, x) || !proven({ [x]: f })) continue; if (refsOf(astOf(f)).some((r) => !isN(r.replace(/\$/g, '')))) return null; return { cell: x, raw: f, mates: null, row: true, text: `<b>This row breaks the pattern.</b> You wrote <code>${esc(String(R0[x]))}</code>, but ${y} next to it is <code>${esc(String(R0[y]))}</code>. ${x} must use its own number too, ${refsOf(astOf(f)).map((r) => r.replace(/\$/g, '')).filter((r) => !refsOf(astOf(String(R0[x]))).some((q) => q.replace(/\$/g, '') === r)).map(nameCell).join(' and ')}, and not 1.` }; } }
      // year 0 stands inside NPV: take it out and add it after
      if (!good.length && len > 0) for (const c of who) { const f = String(R0[c]).replace(/\s/g, ''), m = f.match(/NPV\(([^,()]+),(\$?[A-Z]\$?\d+):(\$?[A-Z]\$?\d+)\)/i); if (!m || bareT(`${m[2]}:${m[3]}`) !== r || model.value(a) >= 0) continue; const f2 = f.replace(m[0], `(NPV(${m[1]},${dollar(m[2], go(a, 1))}:${m[3]})+${a})`), g = tidy(f2), set = { [c]: g }; if (rightAt(set) && holdsAll(set)) good.push({ r, set, who: [c], npv: true, first: go(a, 1), a }); }
    }
    if (!good.length) return null; const g = good[0], [c0, ...more] = g.who, h = g.set, say = (c) => { const v = model.value(c); if (typeof v !== 'number') return c; const x = nameCell(c); return dataRaw[c] === undefined && refSheet.answers[ai] && x.toLowerCase().includes(String(refName(refSheet.answers[ai]) || '~').toLowerCase()) ? `${nf(v)} (cell ${c})` : x; }, l1 = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);
    const names = (l) => (l.length <= 2 ? l1(l.map(say)) : l.length <= 5 ? `the cells ${l1(l)}` : `the cells ${l[0]} to ${l[l.length - 1]}`);
    if (g.avg) return { cell: c0, raw: h[c0], mates: null, text: `<b>One number is left out of the average.</b> Your average uses the cells <code>${g.r}</code>. It leaves out ${say(g.avg)}. That number belongs in the average too.` };
    if (g.npv) return { cell: c0, raw: h[c0], mates: null, text: `<b>Year 0 is inside NPV.</b> Your range <code>${g.r}</code> starts with ${say(g.a)}, the money of today. NPV treats the first number as money that comes after one year. So everything is discounted one year too much. Start the range at ${g.first} and add ${g.a} outside NPV.` };
    const [a, b] = g.r.split(':'), was = cellsOf(a, b), now = cellsOf(g.a2, g.b2), miss = now.filter((x) => !was.includes(x)), extra = was.filter((x) => !now.includes(x)), code = `<code>${g.r}</code>`;
    const head = !extra.length ? '<b>The range is too short.</b>' : !miss.length ? '<b>The range is too long.</b>' : '<b>The range is in the wrong place.</b>';
    const tx = [miss.length ? `${code} leaves out ${names(miss)}.` : '', extra.length ? `${miss.length ? 'It' : code} also takes in ${names(extra)}, and ${extra.length === 1 ? 'that does' : 'they do'} not belong in this step.` : ''].filter(Boolean).join(' ');
    return { cell: c0, raw: h[c0], mates: more.length ? Object.fromEntries(more.map((c) => [c, h[c]])) : null, text: `${head} ${tx} It must be <code>${g.a2}:${g.b2}</code>.` };
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };
  const PLANS = /^(plan|mix|case|option|way|method|choice|contract|project|part) \w{1,2}$/i;
  const refName = (R) => { const x = String((refSheet && refSheet.names && refSheet.names[R]) || ''), i = x.indexOf(':'); const hd = i > 0 && i < 70 ? x.slice(0, i) : x; if (PLANS.test(hd) && x.slice(i + 1).trim()) return `${x.slice(i + 1).split(/[.:]/)[0].trim()} (${hd.replace(/^[A-Z](?=[a-z])/, (q) => q.toLowerCase())})`; return lowName(hd); };
  // a formula told in words, with the names of its cells: "takes rent (B1) times 12 and adds deposit (B3)"
  const inWords = (raw, verb = ['takes', 'adds', 'subtracts']) => {
    const t = astOf(String(raw)); if (!t || t.k === 'num') return '';
    const cellW = (R) => { const q = R.replace(/\$/g, ''); const m = String(nameCell(q)).match(/\((.*), cell <code>/), v = model.value(q); return m ? `${m[1]} (${q})` : typeof v === 'number' ? `cell ${q} (${nf(v)})` : `cell ${q}`; };
    const size = (n) => 1 + [n.l, n.r, n.e, ...(n.args || [])].filter(Boolean).reduce((s, x) => s + size(x), 0), leaf = (n) => ['num', 'ref', 'pct', 'range'].includes(n.k);
    const rangeW = (n) => `cells ${String(n.a).replace(/\$/g, '')} to ${String(n.b).replace(/\$/g, '')}`;
    const FN = { SUM: 'the sum of', AVERAGE: 'the plain average of', MAX: 'the largest of', MIN: 'the smallest of', SQRT: 'the square root of', ABS: 'the size (without a minus sign) of', COUNT: 'how many numbers are in', MEDIAN: 'the middle one of', LN: 'the logarithm (LN) of' };
    const w = (n, d) => {
      if (n.k === 'num') return nf(n.v); if (n.k === 'pct') return n.e.k === 'num' ? `${n.e.v}%` : `${w(n.e, d)} percent`;
      if (n.k === 'ref') return cellW(n.v); if (n.k === 'range') return rangeW(n);
      if (n.k === 'neg') return `minus ${w(n.e, d)}`;
      const code = `<code>${esc(serOf(n))}</code>`; if (d > 2 || size(n) > 11) return code;
      const p = (x) => (leaf(x) || x.k === 'fn' ? w(x, d + 1) : `(${w(x, d + 1)})`);
      if (n.k === 'bin') { const W = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by' }; if (W[n.op]) return `${n.op === '+' || n.op === '*' ? (n.l.k === 'bin' && n.l.op === n.op ? w(n.l, d) : p(n.l)) : p(n.l)} ${W[n.op]} ${p(n.r)}`; if (n.op === '^') return n.r.k === 'num' && n.r.v === 2 ? `the square of ${p(n.l)}` : `${p(n.l)} to the power of ${p(n.r)}`; return code; }
      if (n.k === 'fn' && FN[n.name] && n.args.length) return `${FN[n.name]} ${n.args.map((x) => w(x, d + 1)).join(' and ')}`;
      if (n.k === 'fn' && n.name === 'SUMPRODUCT' && n.args.length === 2 && n.args.every((x) => x.k === 'range')) return `every number in ${rangeW(n.args[0])} times the one in ${rangeW(n.args[1])}, added up`;
      if (n.k === 'fn' && n.name === 'ROUND') return `${w(n.args[0], d + 1)}, rounded`;
      return code;
    };
    const terms = []; (function add(n, s) { if (n.k === 'bin' && (n.op === '+' || n.op === '-') && terms.length < 6 && size(n) > 3) { add(n.l, s); add(n.r, n.op === '+' ? s : -s); } else terms.push([s, n]); })(t, 1);
    if (terms.length > 5) return `${verb[0]} <code>${esc(serOf(t))}</code>`;
    const l = terms.map(([s, n], i) => (i ? `${s > 0 ? verb[1] : verb[2]} ${w(n, 1)}` : `${verb[0]} ${s < 0 ? 'minus ' : ''}${w(n, 1)}`));
    return l.length === 1 ? l[0] : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`;
  };
  const tell = (raw) => { const x = inWords(raw); return x ? `Your formula ${x}.` : ''; };
  const sayPart = (q) => { if (['num', 'pct', 'range'].includes(q.k)) return ''; const x = inWords('=' + serOf(q), ['', 'plus', 'minus']).trim(); return x && !x.includes('<code>') ? `: ${x.replace(/, plus/g, ' plus').replace(/ and (plus|minus)/g, ' $1')}` : ''; };
  const need = (raw) => { const x = inWords(raw, ['take', 'add', 'subtract']); return /^take <code>/.test(x) && x.endsWith('</code>') ? x.replace(/^take/, 'use') : x; };
  // the sheet shows another step of the model solution here, also with other numbers in the question
  const showsStep = (cell, step) => { try {
    if (!refSheet || Object.keys(dataRaw).some((c) => String(model.raw[c] ?? '') !== String(dataRaw[c]))) return '';
    const w = [dataRaw, moved(dataRaw, 7), moved(dataRaw, 29), moved(dataRaw, 53, 1), wide(dataRaw, 101 * 7919)].map((d) => [new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }), new SheetModel({ ...model.raw, ...d })]), v = (S, c) => { try { return S.value(c); } catch (_) { return NaN; } };
    if ([0, 1].includes(w[0][1].value(cell))) return '';
    return Object.keys(refSheet.cells).find((R) => R !== step && refName(R) && refName(R) !== refName(step) && w.every(([M, S]) => { const p = v(M, R), q = v(S, cell); return typeof p === 'number' && typeof q === 'number' && Math.abs(p - q) <= 1e-7 * Math.max(1e-6, Math.abs(p)); })) || '';
  } catch (_) { return ''; } };
  // what differs between the student's formula and the right one, in words
  // returns { t: text, sure: a concrete finding }
  const GUESS = (mine, the, exact, avg) => `<b>This is a guess.</b> You tried numbers by hand${avg ? ` and took the middle of them` : ''} and stopped at ${mine}. A guess comes close, but it is not exact. ${the[0].toUpperCase() + the.slice(1)} is ${exact}. Let a formula work it out.`;
  // a typed number that other cells of the student test (a price or a rate put into a formula to see what comes out)
  const guessUsed = (cell) => { const v = model.value(cell), ty = (c) => dataRaw[c] === undefined && String(model.raw[c] ?? '').trim() !== '' && typeof model.value(c) === 'number' && !chainOf({ ...model.raw }, c).some((q) => dataRaw[q] !== undefined); return Object.keys(model.raw).some((c) => c !== cell && ty(c) && Math.abs(model.value(c) - v) < 1e-9 * Math.max(1, Math.abs(v)) && [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([x, y]) => { const q = String.fromCharCode(c.charCodeAt(0) + x) + (+c.slice(1) + y); return q !== cell && ty(q) && model.value(q) !== model.value(c); })); };
  // the one place where two formulas differ, told by what is missing or extra there
  const plainWhy = (r, g) => { try {
    const o = astOf(String(r)), n = astOf(String(g)); if (!o || !n) return ''; const K = (q) => serOf(q).replace(/[\s$]/g, ''), kd = (q) => (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || q.k === 'pct' ? [q.e] : q.k === 'fn' ? q.args : []), say = (q) => (q.k === 'ref' && cx ? cx.cell(q.v.replace(/\$/g, '')) : `<code>${esc(serOf(q))}</code>`), V = (q) => evalNode(model, q), eqV = (x, y) => { const u = V(x), w = V(y); return typeof u === 'number' && typeof w === 'number' && w !== 0 && Math.abs(u - w) <= 1e-12 * Math.abs(w); };
    const at = (x, y) => {
      if (K(x) === K(y)) return null; const hundred = x.k === 'bin' && '*/'.includes(x.op) && x.r.k === 'num' && x.r.v === 100, x0 = hundred ? x.l : x;
      if (x0.k === 'bin' && y.k === 'bin' && x0.op === '/' && y.op === '/' && K(x0.l) === K(y.r) && K(x0.r) === K(y.l)) return [`<b>The division is upside down.</b> You divided ${say(x0.l)} by ${say(x0.r)}. It must be the other way round: ${say(y.l)} divided by ${say(y.r)}.${hundred ? ' Then you do not need the 100 either.' : ''}`];
      if (y.k === 'bin' && y.op === '^' && y.r.k === 'num' && y.r.v === 2) { const u = x.k === 'neg' ? x.e : x; if (K(u) === K(y.l)) return [`<b>The square is missing.</b> The difference <code>${esc(serOf(y.l))}</code> must be multiplied by itself: put ^2 behind it.${x.k === 'neg' ? ' Only turning the sign is not enough.' : ''}`]; }
      if (y.k === 'bin' && y.op === '^' && y.l.k === 'bin' && y.l.op === '+' && x.k === 'bin' && x.op === '+' && K(x.l) === K(y.l.l) && x.r.k === 'bin' && x.r.op === '*' && [[x.r.l, x.r.r], [x.r.r, x.r.l]].some(([p, q]) => (K(p) === K(y.r) || eqV(p, y.r)) && K(q) === K(y.l.r))) return [`<b>This is simple interest.</b> You multiplied the rate by the number of years. But interest is also earned on earlier interest. So the number of years belongs in the power: <code>${esc(serOf(y))}</code>.`];
      if (x.k === 'fn' && y.k === 'fn' && x.name === 'EXP' && y.name === 'EXP' && x.args.length === 1 && y.args.length === 1) { const p = x.args[0], w = K(y.args[0]).replace(/[()]/g, ''), b = K(p), m = w.startsWith(b + '*') ? w.slice(b.length + 1).match(/^([A-Z]\d+)\/12$/) : null; if (m) return [`<b>The time is missing.</b> You used the rate for one whole year. But it is only ${nf(model.value(m[1]))} months. So multiply the rate by the months divided by 12.`]; }
      if (y.k === 'ref' && dataRaw[y.v.replace(/\$/g, '')] === undefined && x.k === 'bin' && /[A-Z]\d/.test(K(x))) { const c = y.v.replace(/\$/g, ''), t = astOf(String(model.raw[c] ?? '')), m = t && serOf(t).replace(/[\s$]/g, '').match(/^(\d+(?:\.\d+)?)\*(.+)$/); if (m && m[2] === K(x) && +m[1] !== 1) return [`<b>The ${m[1]} is missing.</b> You used <code>${esc(serOf(x))}</code> alone. This step needs ${m[1]} times that number. You have it already, in cell ${c}.`]; }
      if (x.k === y.k && (x.k !== 'bin' || x.op === y.op) && (x.k !== 'fn' || (x.name === y.name && x.args.length === y.args.length))) { const a = kd(x), b = kd(y); if (!a.length) return ['']; const l = a.map((q, i) => at(q, b[i])).filter(Boolean); return l.length === 1 ? l[0] : ['']; }
      return ['']; };
    const flip = o.k === 'neg' ? o.e : o.k === 'bin' && '*/'.includes(o.op) && o.l.k === 'neg' ? { ...o, l: o.l.e } : null; if (flip && !(n.k === 'neg' || (n.k === 'bin' && n.l.k === 'neg'))) { const w = at(flip, n); if (w && /square is missing/.test(w[0])) return `${w[0]} Only turning the sign with a minus is not enough.`; }
    { const g = [-1, 1].find((k) => { const t = powShift(o, k); return t && tidy('=' + serOf(t)).replace(/[\s()$]/g, '') === tidy('=' + serOf(n)).replace(/[\s()$]/g, ''); }); if (g) return `<b>Every power is one too ${g < 0 ? 'high' : 'low'}.</b> A power counts the years between the day the money comes and the day you work it out for. In your formula each amount gets one year too ${g < 0 ? 'many' : 'few'}.`; }
    if (o.k === 'bin' && o.op === '/' && o.l.k === 'bin' && o.l.op === '-' && K(o.r) === K(o.l.l)) { const q = n.k === 'bin' && n.op === '-' && n.r.k === 'num' && n.r.v === 1 && n.l.k === 'bin' && n.l.op === '/' && K(n.l.l) === K(o.l.l) && K(n.l.r) === K(o.l.r) ? n.l.r : n.k === 'bin' && n.op === '/' && K(n.l) === K(o.l) && K(n.r) === K(o.l.r) ? n.r : null; if (q) return `<b>Divided by the wrong number.</b> You divided the change by ${say(o.r)}, the number at the end. But a change in percent is compared with the number it started from. That is ${say(q)}.`; }
    if (o.k === 'fn' && o.name === 'ABS' && o.args.length === 1 && K(o.args[0]) === K(n)) return `<b>The minus sign is lost.</b> ABS takes the minus away. But ${say(n)} must keep its own sign here.`;
    { const prod = (q, l) => (q.k === 'bin' && q.op === '*' ? (prod(q.l, l), prod(q.r, l)) : l.push(q), l), one = (q) => (q.k === 'bin' && q.op === '+' && [q.l, q.r].some((x) => x.k === 'num' && x.v === 1) ? [q.l, q.r].find((x) => x.k === 'ref') : null), w = prod(n, []), r1 = w.length > 1 && w.every(one) ? w.map((q) => one(q).v.replace(/\$/g, '')).sort().join() : '', mine = r1 ? (o.k === 'fn' && o.name === 'PRODUCT' ? refsOf(o) : prod(o, []).every((q) => q.k === 'ref') ? prod(o, []).map((q) => q.v) : []).map((x) => x.replace(/\$/g, '')).sort().join() : '';
      if (r1 && r1 === mine) return `<b>The 1 is missing.</b> You multiplied the returns themselves. But a return is only the change. With ${nameCell(r1.split(',')[0])}, 1 becomes 1 plus that return. So add 1 to every return first, and then multiply.`; }
    { const ex = n.k === 'fn' && n.name === 'EFFECT' && n.args.length === 2 ? n.args : null, p = ex && o.k === 'bin' && o.op === '-' && o.r.k === 'num' && o.r.v === 1 && o.l.k === 'bin' && o.l.op === '^' ? o.l : null; if (p && p.l.k === 'bin' && p.l.op === '+' && p.l.l.k === 'num' && p.l.l.v === 1 && eqV(p.l.r, ex[0]) && eqV(p.r, ex[1])) return `<b>The rate is not divided.</b> You added the whole yearly rate ${say(ex[0])} in every one of the ${nf(V(ex[1]))} periods. Each period only earns a small part of it: the yearly rate divided by ${nf(V(ex[1]))}. EFFECT does this division for you.`; }
    { const q = o.k === 'bin' && o.op === '-' && o.l.k === 'num' && o.l.v === 1 && o.r.k === 'bin' && o.r.op === '/' ? o.r : null, s = q && n.k === 'bin' && n.op === '/' && n.r.k === 'bin' && n.r.op === '+' ? n : null; if (s && K(s.l) === K(q.r) && [s.r.l, s.r.r].some((x) => K(x) === K(q.l)) && [s.r.l, s.r.r].some((x) => K(x) === K(q.r))) return `<b>Divided by the wrong total.</b> You divided ${say(q.l)} by ${say(q.r)} and took that away from 1. But a share is always a part of the whole. The whole is both together: <code>${esc(serOf(s.r))}</code>.`; }
    const z = at(o, n); return z && z[0] ? z[0] : '';
  } catch (_) { return ''; } };
  // typed numbers read as the cells of the new formula at the same place: 560-7*150 next to C2+G1*B2 is C2-G1*B2
  const readAs = (p, q) => { const t = astOf(String(p)), u = astOf(String(q)); let ok = !!t && !!u, n = 0; const go = (x, y) => { if (!ok) return x; if (x.k === 'bin' && y.k === 'bin') return { ...x, l: go(x.l, y.l), r: go(x.r, y.r) }; if (x.k === 'bin' || y.k === 'bin') { ok = false; return x; } if (x.k === 'num' && refsOf(y).length === 1 && serOf(y).replace(/[A-Z$\d]/g, '') === '' && sameV(evalNode(model, y), x.v)) { n++; return y; } if (serOf(x) !== serOf(y)) ok = false; return x; }; const r = t && u ? go(t, u) : null; return ok && n ? '=' + serOf(r) : String(p); };
  const differs = (oldRaw, newRaw, step, cell) => {
    { const r = String(oldRaw)[0] === '=' ? readAs(oldRaw, newRaw) : ''; if (r && r !== String(oldRaw) && r.replace(/\$/g, '') !== String(newRaw).replace(/[$\s]/g, '')) oldRaw = r; }
    { const z = plainWhy(oldRaw, newRaw); if (z) return { sure: true, t: z }; }
    { const m = String(oldRaw).replace(/[\s$]/g, '').match(/^=([A-Z]\d+)\+(\d+(?:\.\d+)?)$/), g = m && String(newRaw).replace(/[\s$]/g, '').match(/^=([A-Z]\d+)\*\(1\+([A-Z]\d+)\)$/); if (g && g[1] === m[1] && Math.abs(model.value(g[2]) * 100 - +m[2]) < 1e-9) return { sure: true, t: `<b>A percent is not an amount.</b> You added ${m[2]}, as if it were money. But the question says ${m[2]}%. To grow by ${m[2]}% you multiply by (1 + ${m[2]}%).` }; }
    { const x = PV1(oldRaw, newRaw); if (x) return { sure: true, t: x }; const w1 = (r) => String(r).replace(/\s/g, ''); if (w1(newRaw) === w1(oldRaw) + '-1' && !/^=[^()]*[+-][^()]*$/.test(w1(oldRaw))) return { sure: true, t: '<b>Minus 1 is missing.</b> At the end you still need to subtract 1. Without it you have a growth factor (1 + the rate), not the rate itself.' }; }
    const say = (r) => (cx ? cx.cell(r) : r), name = refName(step), the = name ? `the <b>${esc(name)}</b>` : 'the right number';
    const o = astOf(String(oldRaw)), n = astOf(String(newRaw)), bare = (q) => q.v.replace(/\$/g, '');
    const kids = (q) => (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || (q.k === 'pct' && q.e.k !== 'num') ? [q.e] : q.k === 'fn' ? q.args : []);
    const refs = (q) => [...new Set(refsOf(q).map((r) => r.replace(/\$/g, '')))], behind = (l) => new Set(l.flatMap((r) => chainOf({ ...model.raw }, r).concat(r)));
    const target = step ? new SheetModel({ ...dataRaw, ...refSheet.cells }).value(step) : new SheetModel({ ...model.raw, [cell]: newRaw }).value(cell), mine = model.value(cell), isN = (v) => typeof v === 'number' && isFinite(v);
    const loose = (op) => ({ '>=': '>', '<=': '<' }[op] || op), key = (q) => serOf(q).replace(/[\s$]/g, '').replace(/>=/g, '>').replace(/<=/g, '<');
    const same1 = (x, y) => x.k === y.k && (x.k !== 'bin' || loose(x.op) === loose(y.op)) && (x.k !== 'fn' || (x.name === y.name && x.args.length === y.args.length)) && kids(x).length === kids(y).length;
    const numV = (q) => (q.k === 'num' ? q.v : q.k === 'pct' && q.e.k === 'num' ? q.e.v / 100 : q.k === 'ref' ? model.value(bare(q)) : NaN), typedSame = (x, y) => (x.k !== 'ref' && y.k === 'ref' && Math.abs(numV(x) - numV(y)) <= 1e-9 * Math.abs(numV(y))) || (x.k === 'num' && !Number.isInteger(x.v) && y.k === 'bin' && Math.abs(x.v - val(y)) <= 1e-9 * Math.abs(x.v));
    const val = (q) => { try { return new SheetModel({ ...model.raw, Z199: `=${serOf(q)}` }).value('Z199'); } catch (_) { return NaN; } };
    // B4*B3/12 and B4*(B3/12), or E2 and SQRT(E1): written in another way, but the same number from the same cells
    const equalPart = (x, y) => { if (x.k === 'num' || y.k === 'num') return false; const as = (u, w) => u.k === 'ref' && dataRaw[key(u)] === undefined && astOf(String(model.raw[key(u)] || '')) && key(astOf(String(model.raw[key(u)]))) === key(w); if (as(x, y) || as(y, x)) return true; const p = val(x), q = val(y), rx = refs(x), ry = refs(y); return isN(p) && isN(q) && p !== 0 && Math.abs(p - q) <= 1e-12 * Math.abs(q) && (key(x).replace(/[()]/g, '') === key(y).replace(/[()]/g, '') || (rx.length === ry.length && rx.every((r) => ry.includes(r)) && !Number.isInteger(p)) || (x.k === 'ref' && !dataRaw[key(x)] && !Number.isInteger(p))); };
    const spots = (x, y) => (key(x) === key(y) || typedSame(x, y) || equalPart(x, y) ? [] : y.k === 'fn' && y.name === 'MAX' && y.args.length === 2 && y.args[0].k === 'num' && y.args[0].v === 0 && !(x.k === 'fn' && x.name === 'MAX') && same1(x, y.args[1]) ? spots(x, y.args[1]) : !same1(x, y) || !kids(x).length ? [[x, y]] : kids(x).flatMap((q, i) => spots(q, kids(y)[i])));
    if (o && n && n.k === 'bin' && '+-'.includes(n.op) && o.k !== 'ref' && o.k !== 'num') { const vo = val(o), hitP = (q) => isN(vo) && ![0, 1].includes(vo) && Math.abs(val(q) - vo) <= 1e-12 * Math.abs(vo) && refs(o).some((r) => refs(q).includes(r)), rest = hitP(n.l) ? n.r : n.op === '+' && hitP(n.r) ? n.l : null; if (rest && ['ref', 'num', 'bin'].includes(rest.k) && key(o) !== key(n)) return { sure: true, t: `<b>A piece is missing.</b> <code>${esc(serOf(o))}</code> is only one part of this step. You still need to ${n.op === '+' ? 'add' : 'subtract'} ${rest.k === 'ref' ? say(bare(rest)) : `<code>${esc(serOf(rest))}</code>`}. ${name ? `Then you have ${the}.` : ''}` }; }
    if (o && n) { const l1 = spots(o, n); if (l1.length === 1) { const [x, y] = l1[0];
      if (x.k === 'num' && y.k === 'bin' && y.op === '+' && y.r.k === 'ref' && y.l.k === 'num' && y.l.v === 1) { const w = model.value(bare(y.r)); if (w < 0 && w > -1 && Math.abs(1 - w - x.v) < 1e-9) return { sure: true, t: `<b>A loss makes the money smaller.</b> You used the factor ${nf(x.v)}. But ${say(bare(y.r))} is a minus number. So the factor is 1 minus ${nf(-w)}, and that is ${nf(1 + w)}.` }; }
    } }
    if (String(oldRaw)[0] !== '=' || !o || !refs(o).length) {
      const nums = []; const walkN = (q) => { if (!q) return; if (q.k === 'pct' && q.e.k === 'num') { nums.push(q.e.v / 100); return; } if (q.k === 'num') nums.push(q.v); kids(q).forEach(walkN); }; walkN(o);
      const single = String(oldRaw)[0] !== '=' || (o && (o.k === 'num' || o.k === 'pct')), exact = isN(target) ? nf(target) : '';
      if (single && isN(mine) && isN(target)) {
        if (Math.abs(mine - 1 - target) < 1e-6) return { sure: true, t: `<b>Still 1 too much.</b> You typed ${nf(mine)}. That is a growth factor (1 + the rate). Take away 1 to get ${the}: ${nf(mine)} − 1 = ${nf(mine - 1)}.` };
        const dg = (String(mine).split('.')[1] || '').length;
        if (Math.abs(mine / target - 1) < 0.35 && (Math.abs(mine - target) > 0.5001 * 10 ** -dg || String(mine).replace(/^[-0.]+/, '').length < 2) && guessUsed(cell) && !givenNums.some((g) => Math.abs(g - mine) <= 1e-9 * Math.max(1, Math.abs(g)))) return { sure: true, t: GUESS(nf(mine), the, exact) };
        const plainSum = dg <= 2 && Math.abs(mine / target - 1) > 0.005 && givenNums.some((g) => [g - 1, 1 - g].some((w) => w !== 0 && Math.abs(w - mine) < 1e-9)); // 1.4 minus 1 is 0.4: that is no rounding
        if (!plainSum) if (Math.abs(mine / target - 1) < 0.005 || (Math.abs(mine / target - 1) < 0.05 && Math.abs(mine - target) <= 1.0001 * 10 ** -dg)) return { sure: true, t: `<b>Rounded too early.</b> You typed ${nf(mine)} by hand. The exact number is ${exact}. A small rounding in the middle of the work moves the final answer. So let Excel work out ${the} with a formula and keep all decimals.` };
        if (mine !== 0 && Math.abs(mine / target + 1) < 0.005) return { sure: true, t: `<b>Wrong sign.</b> You typed ${nf(mine)}. The size is right, but ${the} is a ${target > 0 ? 'plus' : 'minus'} number: ${exact}. Work it out with a formula from the numbers of the question.` };
        // the typed number is the exact result of another step: say which one
        const dn = String(+Math.abs(mine).toPrecision(12)).replace(/^0\.0*|\./g, '').length, twin = refSheet && dn >= 3 && !givenNums.some((g) => Math.abs(g - mine) <= 1e-9 * Math.max(1, Math.abs(g))) ? [...new Set(Object.keys(refSheet.cells).filter((R) => { const w = mainStepVal(R); return R !== step && typeof w === 'number' && refName(R) && refName(R) !== name && Math.abs(w - mine) <= Math.max(1e-9 * Math.abs(w), 0.5001 * 10 ** -dg); }).map(refName))] : [];
        if (twin.length === 1) return { sure: true, t: `<b>This is another number.</b> You typed ${nf(mine)}. That is the ${esc(twin[0])}. This cell needs ${the}, and that is ${exact}. Work it out with a formula from the numbers of the question.` };
        return { sure: true, t: `<b>Typed number.</b> You typed ${nf(mine)} here, but ${the} is ${exact}. Work it out with a formula from the numbers of the question.` };
      }
      if (o && n) { const sp = spots(o, n); if (sp.length && sp.length <= 2 && sp.every(([x, y]) => isN(numV(x)) && x.k !== 'ref' && y.k === 'ref')) return { sure: true, t: sp.map(([x, y]) => `<b>Typing mistake.</b> You typed ${nf(numV(x))}. This place needs ${say(bare(y))}.`).join(' ') + ' Click the cell instead of typing the number, then this cannot happen.' }; }
      // one number too many in a row of typed numbers: 0 - 2.5 - 0.5 where 0 - 2.5 is needed
      if (o && n && isN(target)) { const tm = (q, s = 1, l = []) => { if (q.k === 'bin' && '+-'.includes(q.op)) { tm(q.l, s, l); tm(q.r, q.op === '+' ? s : -s, l); } else l.push([s, val(q)]); return l; }, a1 = tm(o), b1 = tm(n).map(([s, v]) => s * v); if (a1.length === b1.length + 1 && a1.every(([, v]) => isN(v)) && a1.length > 2) { const left = a1.slice(); b1.forEach((w) => { const i = left.findIndex(([s, v]) => Math.abs(s * v - w) < 1e-9 * Math.max(1, Math.abs(w))); if (i >= 0) left.splice(i, 1); }); if (left.length === 1 && left[0][1] !== 0) { const [s, v] = left[0], cs = Object.keys(dataRaw).filter((c) => given.value(c) === v); return { sure: true, t: `<b>One number too many.</b> You also ${s > 0 ? 'add' : 'subtract'} ${cs.length === 1 ? say(cs[0]) : nf(v)}. That does not belong in this step. Leave it out. ${name ? `This cell should give ${the}.` : ''}`.trim() }; } } }
      return { sure: false, t: `You typed the numbers of the question into this formula by hand, and the result ${isN(mine) ? `(${nf(mine)}) ` : ''}is not ${the}. Click the cells instead of typing: then you see which number goes where.` };
    }
    if (!n) return { sure: false, t: '' };
    if (o.k === 'ref' || (o.k === 'fn' && /^(AVERAGE|MEDIAN)$/.test(o.name))) {
      const rs = refs(o), typed = rs.length > 0 && rs.every((r) => dataRaw[r] === undefined && !/^=.*[A-Z]\$?\d/i.test(String(model.raw[r] ?? '')) && isN(model.value(r)));
      if (typed && isN(mine) && isN(target) && Math.abs(mine / target - 1) < 0.3) return { sure: true, t: GUESS(nf(mine), the, nf(target), o.k === 'fn') };
    }
    // a typed number that is a rounded copy of another step of the solution
    const known = (v, exact) => { const d = (String(v).split('.')[1] || '').length; if (!refSheet || (d < 2 && Math.abs(v) < 100)) return ''; const M = new SheetModel({ ...dataRaw, ...refSheet.cells }); const R = Object.keys(refSheet.cells).find((c) => { const w = M.value(c); return typeof w === 'number' && Math.abs(w - v) <= 0.5001 * 10 ** -d && Math.abs(w - v) * 10 < Math.abs(exact - v) && refName(c); }); return R ? `the ${esc(refName(R))}` : ''; };
    const T = { say, val, nf, esc, known, inExp: /EXP\(/i.test(String(newRaw)) && !/(PV|FV|PMT|NPER|RATE)\(/i.test(String(newRaw)) }, ends = name ? `This cell should give ${the}.` : '';
    if (o.k !== 'ref') { const s = sumDiff(o, n, T); if (s) return { sure: true, t: `${s} ${ends}` }; }
    if (o.k === 'bin' && '*/'.includes(o.op) && key(o.l) === key(n)) return { sure: true, t: `<b>One piece too many.</b> You also ${o.op === '*' ? 'multiply' : 'divide'} by ${o.r.k === 'ref' ? say(bare(o.r)) : `<code>${esc(serOf(o.r))}</code>`}. That does not belong in this step. Leave it out.${ends ? ` ${ends}` : ''}` };
    const lone = spots(o, n); if (lone.length === 1) {
      const [x, y] = lone[0];
      if (x.k === 'fn' && y.k === 'fn' && x.name === 'IRR' && y.name === 'IRR' && x.args.length === 1 && y.args.length === 2 && key(x.args[0]) === key(y.args[0])) return { sure: true, t: `<b>No starting guess in IRR.</b> With these cash flows more than one rate makes the NPV zero. IRR starts searching at a low rate and stops at the first one it finds${isN(mine) ? `: ${nf(mine, true)}` : ''}. This cell needs ${isN(target) ? `the other one, ${nf(target, true)}` : 'the other one'}. The second place in IRR is a starting guess: a guess of ${esc(serOf(y.args[1]))} makes Excel search near the other rate.` };
      if (x.k === 'bin' && x.op === '+' && y.k === 'fn' && /^(MAX|MIN)$/.test(y.name) && y.args.length === 2 && [[0, 1], [1, 0]].some(([i, j]) => key(x.l) === key(y.args[i]) && key(x.r) === key(y.args[j]))) return { sure: true, t: `<b>You added two numbers that do not belong together.</b> Only one of the two can happen. So take the ${y.name === 'MAX' ? 'larger' : 'smaller'} of them with ${y.name}, and do not add them.` };
    }
    const sp = spots(o, n), list = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`), whole = sp.length === 1 && sp[0][0] === o;
    if (sp.length && sp.length <= 4 && sp.every(([x, y]) => x.k === 'ref' && y.k === 'ref') && !whole && !sp.some(([x]) => sp.some(([, y]) => bare(x) === bare(y)))) {
      const us = [...new Set(sp.map(([x]) => bare(x)))], need = [...new Set(sp.map(([, y]) => bare(y)))];
      return { sure: true, t: us.length === 1 ? `<b>Wrong cell.</b> You used ${say(us[0])}. This place needs ${say(need[0])}.` : `<b>Wrong cells.</b> You used ${list(us.map(say))}. This step needs ${list(need.map(say))}.` };
    }
    if (sp.length === 1 && sp[0][0].k === sp[0][1].k && sp[0][0].k === 'fn' && sp[0][0].name === sp[0][1].name && whole && sp[0][0].args.length !== sp[0][1].args.length) { const [x, y] = sp[0]; return { sure: true, t: `<b>${x.args.length < y.args.length ? 'Something is missing' : 'Too much'} in ${x.name}.</b> You wrote <code>${esc(serOf(x))}</code>. It must be <code>${esc(serOf(y))}</code>.` }; }
    if (sp.length > 1 && sp.every(([x, y]) => x.k === 'bin' && y.k === 'bin' && x.op !== y.op && x.op === sp[0][0].op && y.op === sp[0][1].op && key(x.l) === key(y.l) && key(x.r) === key(y.r))) {
      const W = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'divided by', '^': 'to the power of' }, [x, y] = sp[0];
      if (W[x.op] && W[y.op]) return { sure: true, t: `<b>Wrong operation.</b> In ${sp.length} places you use ${W[x.op]} (${esc(x.op)}). It must be ${W[y.op]} (${esc(y.op)}), for example <code>${esc(serOf(y))}</code> and not <code>${esc(serOf(x))}</code>.` };
    }
    if (sp.length === 1 && sp[0][0].k === 'bin' && sp[0][1].k === 'bin' && sp[0][0].op === '/' && sp[0][1].op === '/' && key(sp[0][0].l) === key(sp[0][1].r) && key(sp[0][0].r) === key(sp[0][1].l)) return { sure: true, t: `<b>The fraction is upside down.</b> You wrote <code>${esc(serOf(sp[0][0]))}</code>. It must be <code>${esc(serOf(sp[0][1]))}</code>.` };
    if (sp.length === 1) {
      const [x, y] = sp[0];
      if (x.k === 'num' && y.k === 'ref') { const v = model.value(bare(y)); return { sure: true, t: isN(v) && Math.abs(v * 100 - x.v) < 1e-9 * Math.max(1, Math.abs(x.v)) ? `<b>Percent.</b> You typed ${nf(x.v)}, but the question says ${nf(x.v)}%, and that is the number ${+v.toPrecision(6)}. Point to the cell instead: ${say(bare(y))}.` : `<b>Typed number.</b> You typed ${nf(x.v)}. This place needs ${say(bare(y))}.` }; }
      if (x.k === 'bin' && y.k === 'bin' && '<>'.includes(loose(x.op)) && '<>'.includes(loose(y.op)) && loose(x.op) !== loose(y.op) && key(x.l) === key(y.l) && key(x.r) === key(y.r)) return { sure: true, t: `<b>The test is the wrong way round.</b> You give a 1 when the first number is ${loose(x.op) === '<' ? 'smaller' : 'larger'}. It must be a 1 only when the first number is ${loose(y.op) === '<' ? 'smaller' : 'larger'}: <code>${esc(serOf(y))}</code>.` };
      if (x.k === 'fn' && y.k === 'fn' && /^STDEV/.test(x.name) && y.name === 'SQRT') return { sure: true, t: `<b>Wrong function.</b> ${x.name} starts again from the cells you picked${/P$/.test(x.name) ? ' and divides by how many there are, with no minus 1' : ''}, so it does not match the variance you need. The standard deviation is the square root of the variance: <code>${esc(serOf(y))}</code>.` };
      if (x.k === 'fn' && y.k === 'fn' && x.name !== y.name && x.args.length === y.args.length && x.args.length && /^ROUND/.test(x.name + y.name)) { const l = x.args.flatMap((q, i) => spots(q, y.args[i])), tx = l.length && l.length < 3 ? l.map(([p, q]) => partText(p, q, T)) : []; if (tx.length && tx.every(Boolean)) return { sure: true, t: `${[...new Set(tx)].join(' ')} And use ${y.name}, not ${x.name}.` }; }
      if (x.k === 'fn' && y.k === 'fn' && x.name !== y.name) { const F = { COUNT: 'counts the cells that hold a number, also the zeros', AVERAGE: 'gives the average', SUM: 'adds the numbers', MAX: 'takes the largest number', MIN: 'takes the smallest number' }; return { sure: true, t: `<b>Wrong function.</b> You used ${x.name}${F[x.name] ? `, which ${F[x.name]}` : ''}. This step needs ${y.name}${F[y.name] ? `, which ${F[y.name]}` : ''}.` }; }
    }
    if (sp.length && sp.length <= 3 && !whole && !sp.every(([x, y]) => x.k === 'fn' && y.k === 'fn' && x.name === y.name)) {
      let txt = sp.map(([x, y]) => partText(x, y, T)); { const real = txt.filter((t) => !/That part is fine/.test(t)); if (real.length) txt = real; } const sum = o.k === 'bin' && '+-'.includes(o.op); if (txt.every(Boolean) && !(sum && txt.length > 1 && txt.some((t) => /too many|Plus and minus/.test(t)))) return { sure: true, t: [...new Set(txt)].join(' ') };
    }
    const st = showsStep(cell, step), right = need(newRaw);
    if (st && isN(mine) && isN(target) && nf(mine) !== nf(target)) return { sure: true, t: `<b>This is another number.</b> This cell shows ${nf(mine)}. That is the ${esc(refName(st))}. ${cell === (ansCell && ansCell.ref) ? 'The question asks for' : 'Here you need'} ${the}, that is ${nf(target)}.${right ? ` For that you ${right}.` : ''}` };
    const gen = isN(mine) && isN(target) ? bigIdea(o, n) : ''; if (gen) return { sure: true, t: `${gen} ${ends}` };
    // a helper cell of the student that shows no step: read its formula in place
    const inlO = (() => { const go = (q) => { if (q.k === 'ref') { const c = bare(q), f = String(model.raw[c] ?? ''); if (dataRaw[c] === undefined && f[0] === '=' && !refs(n).includes(c) && !modelVals.some((m) => Math.abs(m - model.value(c)) <= 1e-9 * Math.max(1e-6, Math.abs(m)))) return astOf(f) || q; return q; } return q.k === 'bin' ? { ...q, l: go(q.l), r: go(q.r) } : q.k === 'neg' || q.k === 'pct' ? { ...q, e: go(q.e) } : q.k === 'fn' ? { ...q, args: q.args.map(go) } : q; }; return go(o); })();
    if (isN(mine) && isN(target) && o.k !== 'ref') { const T2 = { ...T, spots, mine, target, lits: givenNums, form: (c) => (dataRaw[c] === undefined && String(model.raw[c] ?? '')[0] === '=' ? astOf(String(model.raw[c])) : null), argName: (f, i) => { const x = ((FUNC_HELP[f] || [''])[0].split(',')[i] || '').trim().replace(/[[\]]/g, ''); return x === '...' ? '' : x; } }, ct = contrast(o, n, sp, T2) || (serOf(inlO) !== serOf(o) ? contrast(inlO, n, spots(inlO, n), T2) : ''); if (ct) return { sure: true, t: `${ct} ${ends}` }; }
    const isRound = (v) => { const d = (String(v).split('.')[1] || '').length; if (givenNums.some((g) => Math.abs(g - v) <= 1e-9 * Math.max(1e-6, Math.abs(g)))) return false; return modelVals.some((m) => [m, m - 1, 1 + m, 1 - m].some((w) => w !== v && Math.abs(w - v) <= 1.0001 * 10 ** -d && Math.abs(w / v - 1) < 0.05)); };
    const idea = isN(mine) && isN(target) ? guessLine(o, n, (r) => { const q = String(model.raw[r] ?? ''); return dataRaw[r] === undefined && q !== '' && !/[A-Z]\$?\d/.test(q) && isN(model.value(r)); }) || ideaText(o, n, [String(oldRaw), ...chainOf({ ...model.raw }, cell).filter((c) => dataRaw[c] === undefined).map((c) => String(model.raw[c] || ''))], { mine, target, nf, esc, isRound }) : '', table = chainOf({ ...model.raw }, cell).some((c) => dataRaw[c] === undefined && rowMates({ ...model.raw }, dataRaw, c).length >= 2);
    if (idea && !(table && /Time is left out/.test(idea))) { const bh = behind(refs(o)), ms = /Time is|root is|Simple/.test(idea) ? refs(n).filter((r) => !bh.has(r) && dataRaw[r] !== undefined) : []; return { sure: true, t: `${idea}${ms.length && ms.length <= 3 ? ` ${list(ms.map(say))} ${ms.length === 1 ? 'is' : 'are'} missing in your formula.` : ''} ${ends}` }; }
    if (whole && o.k !== 'ref') { const w = partText(o, n, T); if (w) return { sure: true, t: `${w} ${ends}` }; }
    if (!whole && sp.length && sp.length <= 2) {
      const [x, y] = sp[0];
      if (sp.length === 1 && x.k === 'fn' && y.k === 'fn' && x.name === y.name && x.args.length !== y.args.length) return { sure: true, t: `<b>${x.args.length < y.args.length ? 'Something is missing' : 'Too much'} in ${x.name}.</b> You wrote <code>${esc(serOf(x))}</code>. It must be <code>${esc(serOf(y))}</code>.` };
      if (sp.every(([p, q]) => serOf(p).length + serOf(q).length <= 60)) return { sure: true, t: `<b>${sp.length === 1 ? 'One part is' : 'Two parts are'} wrong.</b> ${sp.map(([p, q]) => `You wrote <code>${esc(serOf(p))}</code>${p.k === 'ref' && isN(val(p)) ? ` (${nf(val(p))})` : ''}. It must be <code>${esc(serOf(q))}</code>${sayPart(q)}.`).join(' ')} ${ends}` };
    }
    const ro = refs(o), rn = refs(n), few = (l) => l.length > 0 && l.length <= 3, dO = behind(ro), dN = behind(rn);
    const extra = ro.filter((r) => !dN.has(r) && dataRaw[r] !== undefined), miss = rn.filter((r) => !dO.has(r)), parts = [];
    if (o.k === 'ref') return { sure: true, t: `<b>A step is missing.</b> You only copied ${say(bare(o))}. That is not yet ${the}.${few(miss) ? ` ${rn.includes(bare(o)) ? 'It still needs' : 'It is worked out from'} ${list(miss.map(say))}.` : ''}` };
    if (few(extra)) parts.push(`Your formula uses ${list(extra.map(say))}, but ${extra.length === 1 ? 'that number does' : 'those numbers do'} not belong in this step.`);
    { const lits = findAfter(String(oldRaw), 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').map((t) => (t.endsWith('%') ? parseFloat(t) / 100 : +t)); for (let i = miss.length - 1; i >= 0; i--) { const v = model.value(miss[i]); if (typeof v === 'number' && lits.includes(v)) miss.splice(i, 1); } }
    if (few(miss) && miss.length) parts.push(`${list(miss.map(say))} ${miss.length === 1 ? 'is' : 'are'} missing in your formula.`);
    const did = tell(oldRaw), how = right ? ` To get ${the} you ${right}.` : '';
    const gives = did ? `<b>This formula works out something else.</b> ${did}${isN(mine) && isN(target) && nf(mine) !== nf(target) ? ` That gives ${nf(mine)}, but ${the} is ${nf(target)}.` : ''}${how} ` : isN(mine) && isN(target) && nf(mine) !== nf(target) ? `This cell should give ${the}. That is ${nf(target)}, but your formula gives ${nf(mine)}. ` : `This cell should give ${the}. `;
    if (parts.length) return { sure: true, t: gives + parts.join(' ') };
    return { sure: false, t: `${gives}${did ? '' : 'Compare your formula with the right one below, part by part.'}`.trim() };
  };
  // kinds of slips that say exactly what is wrong in the formula. "A step is missing" kinds are left out: more than
  // one missing piece can give the right number.
  const PLAIN = ['brackets', 'order', 'sign', 'op', 'dropr', 'dropl', 'unwrap', 'wrongfn', 'swap', 'round', 'range', 'type', 'typo', 'typed', 'wrongcell', 'max0', 'pct', 'offby1', 'minus1', 'plus1'];
  const plainSlip = (sl) => { if (!sl || !PLAIN.includes(sl.kind) || Object.keys(sl.set).length !== 1) return null; const raw = tidy(sl.set[sl.ref]), was = String(model.raw[sl.ref] || ''), len = (x) => x.replace(/\s/g, '').length; if (['offby1', 'minus1', 'plus1', 'type'].includes(sl.kind) && len(raw) > len(was)) return null; return { ...sl, raw }; };
  const FORM = ['brackets', 'sign', 'type', 'range', 'wrongfn', 'unwrap', 'round', 'swap', 'typo'];
  // one known mistake made sharper: move it to the helper cell where it starts, and name the slip in the student's formula
  const sharpen = (h) => {
    const up = chainOf({ ...model.raw }, h.cell);
    const rc0 = rootOf(), rc = rc0 && rc0.helper ? null : rc0;
    const isStep = (c) => (rc && rc.isStep[c]) || null, vague = /\bor\b|\beither\b/i.test(strip(h.why)), nm = (R) => refSheet.names && refSheet.names[R];
    const why = vague ? '' : h.why, fix = h.fix;
    if (rc && rc.group && rc.fixes.length > 1 && !(rc.fixes.some((f) => rowMates({ ...model.raw }, dataRaw, rc.fixes[0].cell).includes(f.cell)) && rc.fixes.some((f) => String(f.raw).length > 70) && patt(rc.fixes.map((f) => [f.cell, f.raw]))) && (up.includes(rc.fixes[0].cell) || rc.fixes.some((f) => f.cell === h.cell))) {
      const f0 = rc.fixes[0], mates = Object.fromEntries(rc.fixes.slice(1).map((f) => [f.cell, f.raw]));
      return { cell: f0.cell, step: f0.step, raw: f0.raw, slip: '', why: h.why, fix: h.cell === f0.cell || rc.fixes.some((f) => f.cell === h.cell) ? fix : '', mates };
    }
    const r1 = rc && !rc.two && rc.fixes.length === 1 ? rc.fixes[0] : null;
    if (r1 && r1.cell !== h.cell && up.includes(r1.cell) && !isStep(r1.cell) && steps2(String(model.raw[r1.cell]), r1.raw).rel <= 0.5) {
      const sl = r1.step ? plainSlip(slipFor(r1.cell, new SheetModel({ ...dataRaw, ...refSheet.cells }).value(r1.step))) : null;
      const good = sl && sl.ref === r1.cell ? sl : null;
      return { cell: r1.cell, step: r1.step || h.step, helper: !r1.step, raw: good ? good.raw : r1.raw, slip: good ? good.say : '', why: good ? why : h.why, fix: good ? '' : fix };
    }
    const sl = plainSlip(slipFor(h.cell, h.right));
    if (!sl || (sl.kind === 'unwrap' && !vague && /^=.*(EFFECT|NOMINAL)/i.test(String(model.raw[h.cell])))) return null;
    const TALK = { brackets: /bracket|parenthes/i, sign: /minus|sign|negative|positive|cash out/i, wrongfn: /[A-Z]{2,}/, minus1: /minus 1|subtract 1|take away 1|− ?1|- ?1/i, plus1: /plus 1|\+ ?1/i, swap: /\border\b|wrong place|other place|swap/i, offby1: /year|period|month/i };
    if (!vague && TALK[sl.kind] && !TALK[sl.kind].test(strip(`${h.why} ${h.fix}`))) {
      // the reason in the library is about something else. Only when the small slip leads to the model formula itself is the slip the real reason
      const m = sl.ref === h.cell && mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell);
      return m && ['brackets', 'sign'].includes(sl.kind) && steps2(sl.raw, m).d <= 1 ? { raw: sl.raw, slip: sl.say, why: '', fix: '' } : null;
    }
    if (sl.ref !== h.cell) { if (!rc || isStep(sl.ref) || ['dropr', 'dropl'].includes(sl.kind)) return null; return { cell: sl.ref, helper: true, raw: sl.raw, slip: sl.say, why, fix: '' }; }
    if (!vague && !FORM.includes(sl.kind) && mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell)) return null;
    return { raw: sl.raw, slip: sl.say, why, fix };
  };
  // the repair of one known mistake, checked on the answer: other rows with the same formula often have the same mistake
  const patt = (list) => { try { return lockRows(list.map(([c, x]) => [c, tidy(x)])) ? 0 : 1; } catch (_) { return 1; } };
  const complete = (h, f, whole) => { try {
    const goalNow = new SheetModel({ ...dataRaw, ...refSheet.cells }).value(refSheet.answers[ai]), okv = (v) => typeof v === 'number' && Math.abs(v - goalNow) <= 1e-9 * Math.max(1e-6, Math.abs(goalNow));
    const puts = (set) => okv(new SheetModel({ ...model.raw, ...set }).value(ansCell.ref));
    const near = (x, y) => typeof x === 'number' && typeof y === 'number' && Math.abs(x - y) <= 1e-9 * Math.max(1e-6, Math.abs(y));
    const have = { ...(h.mates || {}) }, base = puts({ [h.cell]: f, ...have }), run = whole ? [] : rowMates({ ...model.raw }, dataRaw, h.cell).filter((c) => !have[c]);
    if (base && !run.length) return null;
    const by = (c) => [c.charCodeAt(0) - h.cell.charCodeAt(0), +c.slice(1) - +h.cell.slice(1)], M = new SheetModel({ ...dataRaw, ...refSheet.cells }), S0 = new SheetModel({ ...model.raw });
    const mv = (R) => { try { return M.value(R); } catch (_) { return NaN; } }, stepCell = refSheet.cells[h.step] !== undefined ? h.step : null;
    const sort = (o) => Object.fromEntries(Object.entries(o).sort(([x], [y]) => (x[0] === y[0] ? +x.slice(1) - +y.slice(1) : x < y ? -1 : 1)));
    // the steps of the other rows, found by their place in the model table
    const place = (dir) => { const out = {}; if (!stepCell) return null; for (const c of run) { const [dc, dr] = by(c), n = dc || dr, R = dir === 'down' ? stepCell[0] + (+stepCell.slice(1) + n) : String.fromCharCode(stepCell.charCodeAt(0) + n) + stepCell.slice(1); if (!refSheet.cells[R]) return null; const g = mapFormula(refSheet, dataRaw, { ...model.raw, [h.cell]: f }, R, c); if (!g) return null; out[c] = g; } return out; };
    const L = lockRows([[h.cell, tidy(f)], ...Object.entries(have).map(([c, x]) => [c, tidy(x)])]) || null, fills = [f, L && L[h.cell], (() => { const q = fillRows(h.cell, f, null, true, null); return q && q[h.cell]; })()].filter(Boolean); { const TK = /\$?[A-Z]\$?\d{1,3}(?::\$?[A-Z]\$?\d{1,3})?(?![\d(])/g, nk = (x) => x.replace(/\$/g, ''), all0 = String(model.raw[h.cell]).match(TK) || [], had = new Set(all0.filter((x) => x.split(':').every((y) => /^\$[A-Z]\$/.test(y))).map(nk).filter((x) => !all0.includes(x))), g = String(f).replace(TK, (x) => (had.has(nk(x)) ? nk(x).split(':').map((y) => `$${y[0]}$${y.slice(1)}`).join(':') : x)); if (had.size && g !== f) fills.unshift(g); }
    if (run.length) {
      const opts = fills.map((g) => [g, Object.fromEntries(run.map((c) => [c, shiftOf(g, ...by(c))]))]).concat(['down', 'right'].map((d) => [f, place(d)]).filter(([, x]) => x));
      // first the formulas that are one pattern for all rows (with $ where a cell must stay)
      const pt = opts.map(([g, m]) => patt([[h.cell, g], ...Object.entries({ ...m, ...have })])); if (pt.includes(0)) { const o2 = [...opts.filter((_, i) => !pt[i]), ...opts.filter((_, i) => pt[i])]; opts.splice(0, opts.length, ...o2); }
      for (const [g, m] of opts) {
        const sk = (x) => String(x).replace(/[$\s]/g, '').replace(/[A-Z]\d+/g, 'x'); if (Object.values(m).some((x) => sk(x) !== sk(g))) continue; // another kind of formula: another mistake
        const all = { ...m, ...have }, A = new SheetModel({ ...model.raw, [h.cell]: g, ...all });
        if (!near(A.value(h.cell), new SheetModel({ ...model.raw, [h.cell]: f }).value(h.cell)) || !puts({ [h.cell]: g, ...all })) continue;
        // no heading and no empty cell in the new rows
        if (Object.values(m).some((x) => refsOf(astOf(x) || { k: 'num', v: 0 }).some((r) => { const b = r.replace(/\$/g, ''); return typeof S0.value(b) !== 'number' && !refsOf(astOf(f)).includes(b); }))) continue;
        // every new row must show a step of the model
        const vals = Object.keys(refSheet.cells).map(mv); if (!run.every((c) => vals.some((v) => near(A.value(c), v)))) continue;
        // and still do with other numbers in the question: a range that slides down can fit by luck
        const luck = [moved(dataRaw, 53, 1), moved(dataRaw, 41, 2)].some((d) => { const M2 = new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }), A2 = new SheetModel({ ...model.raw, [h.cell]: g, ...all, ...d }), v2 = Object.keys(refSheet.cells).map((R) => { try { return M2.value(R); } catch (_) { return NaN; } }); return !run.every((c) => { const u = A2.value(c); return typeof u !== 'number' || v2.some((v) => near(u, v)); }); });
        if (luck) continue;
        // rows that were right already are no mistake
        const bad = Object.keys(all).filter((c) => have[c] || !near(A.value(c), S0.value(c)) || !near(new SheetModel({ ...model.raw, ...moved(dataRaw, 7), [c]: all[c] }).value(c), new SheetModel({ ...model.raw, ...moved(dataRaw, 7) }).value(c)));
        if (!bad.length || !puts({ [h.cell]: g, ...Object.fromEntries(bad.map((c) => [c, all[c]])) })) continue;
        return { f: g, mates: sort(all) }; // the same formula has the same mistake, also where the number happens to stay the same
      }
    }
    if (base) return null;
    if (globalThis.__XP_INC) globalThis.__XP_INC(h, f);
    const rc0 = rootOf(), rc = rc0 && rc0.helper ? null : rc0, fx = rc && !rc.two ? rc.fixes : null;
    // the rows had one formula and the repair gives each row another one: no help. One small change in the same formula of all rows is
    if (fx && fx.length > 1 && fx.some((x) => String(x.raw).length > 70) && rowMates({ ...model.raw }, dataRaw, h.cell).length && patt(fx.map((x) => [x.cell, x.raw]))) { const hs = helperOf(); if (hs && !patt(Object.entries(hs.set)) && puts(hs.set)) return { f: hs.raw, mates: sort(Object.fromEntries(Object.entries(hs.set).filter(([c]) => c !== hs.cell))), cell: hs.cell }; return { bad: true }; }
    if (fx && fx.some((x) => x.cell === h.cell)) { const me = fx.find((x) => x.cell === h.cell); return { f: me.raw, mates: fx.length > 1 ? sort(Object.fromEntries(fx.filter((x) => x !== me).map((x) => [x.cell, x.raw]))) : null }; }
    return { bad: true };
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };
  // 0a. a formula copied without $ signs: the cell that had to stay moved along
  if (ansCell && !hit(ansCell.v, myCp) && refSheet && globalThis.__XP_COPY !== 0) {
    let cs = null; try { cs = copySlip({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref }); } catch (er) { if (globalThis.__XP_DEBUG) throw er; }
    let rest = null;
    if (cs && !cs.full) { try { const r = rootCause({ raw: { ...model.raw, ...cs.set }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, budgetMs: 200 }); rest = r && !r.two && r.fixes.length === 1 && !cs.cells.includes(r.fixes[0].cell) && r.fixes[0].cell !== cs.from ? r.fixes[0] : null; } catch (_) { rest = null; } if (!rest) cs = null; }
    // the cell that moved shows another number of the question: then an exact known mistake knows the reason better
    if (cs && !cs.blank && refSheet.lib && refSheet.lib.length) { try { const q = libMatch({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref }); if (q && q.full && q.firm) { const h = q.hits[0], f = mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell), c2 = f && complete(h, f, h.cell === ansCell.ref); if (f && !(c2 && c2.bad) && (f.includes('$') || !/\$/.test(String(h.why)))) cs = null; } } catch (_) {} }
    if (cs) {
      const say = (r) => { if (r.includes(':')) return `<code>${r}</code>`; const v = model.value(r); return typeof v === 'number' ? nameCell(r) : `<code>${r}</code>, ${v === '' || v === undefined ? 'an empty cell' : 'a cell without a number'}`; };
      const b0 = cs.bad.includes(ansCell.ref) && cs.cells.includes(ansCell.ref) ? ansCell.ref : cs.bad[0], l = cs.lockedAt(cs.cells.includes(b0) ? b0 : cs.cells[0]), many = l.length > 1, and = (x) => (x.length < 2 ? x.join('') : `${x.slice(0, -1).join(', ')} and ${x[x.length - 1]}`);
      const how = cs.slid ? `The formula in ${b0} is the same as in ${cs.from}, but every cell in it moved one ${cs.slid} ${cs.slid === 'column' ? 'to the right' : 'down'}. That is what copying a formula does.` : `The formula in ${b0} is the same as in ${cs.from}, copied ${cs.dir}. When you copy a formula, every cell in it moves too.`;
      const txt = `<b>A cell moved along when you copied.</b> ${how} ${l.map((q) => `${q.was.includes(':') ? `The range <code>${q.was}</code>` : nameCell(q.was)} became ${say(q.now)}.`).join(' ')} But ${many ? 'these must' : 'this must'} stay the same in every copy. Dollar signs hold ${many ? 'them' : 'it'} in place: write ${and(l.map((q) => `<code>${q.stay}</code>`))} in ${cs.from} and copy the formula again.`;
      const mates = Object.fromEntries(cs.bad.filter((q) => q !== b0).map((q) => [q, cs.set[q]])), R = (() => { const all0 = { ...dataRaw, ...refSheet.cells }, want = dataOf({ ...model.raw, ...cs.set }, b0, dataRaw), M = new SheetModel(all0), v = new SheetModel({ ...model.raw, ...cs.set }).value(b0), W1 = moved(dataRaw, 53, 1), M1 = new SheetModel({ ...all0, ...W1 }), v1 = new SheetModel({ ...model.raw, ...cs.set, ...W1 }).value(b0); return Object.keys(refSheet.cells).find((c) => { const u = M.value(c); return typeof u === 'number' && typeof v === 'number' && v !== 0 && Math.abs(u - v) <= 1e-9 * Math.abs(v) && (dataOf(all0, c, dataRaw) === want || (sameV(M1.value(c), v1) && !dataOf(all0, c, dataRaw).split(',').some((x) => x && !want.split(',').includes(x)))); }); })();
      const o = [], cells2 = [b0];
      if (rest) o.push(`<p>There are <b>2 mistakes</b> on the way to your answer in ${ansCell.ref}. The answer only comes out right when both of them are fixed.</p>`);
      else if (b0 !== ansCell.ref) o.push(`<p>Your answer cell ${ansCell.ref} builds on ${b0}. The mistake is in ${b0}.</p>`);
      o.push(stepCard(rest ? 'Mistake 1 of 2:' : 'Where it goes wrong:', b0, [txt], R && refSheet.names ? refSheet.names[R] : '', { [b0]: cs.set[b0] }, null, Object.keys(mates).length ? mates : null));
      if (rest) { cells2.push(rest.cell); o.push(stepCard('Mistake 2 of 2:', rest.cell, [differs(model.raw[rest.cell], rest.raw, rest.step, rest.cell).t], refSheet.names && refSheet.names[rest.step], { [rest.cell]: rest.raw }, cs.set, null)); }
      o.push(pathHtml(cells2));
      o.push(`<p class="xp-check">✓ I tried this on your own sheet. With ${rest ? 'these changes' : 'the dollar signs'}, ${ansCell.ref} gives the right answer.</p>`);
      return `<div class="xp" data-dx="copy${rest ? 2 : 1}:${b0}"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${o.join('')}<p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
    }
  }
  // the cells of the student that show the right answer, also with other numbers in the question
  let rightMemo; const rightCells = () => { if (rightMemo) return rightMemo; rightMemo = []; try {
    if (Object.keys(dataRaw).some((c) => String(model.raw[c] ?? '') !== String(dataRaw[c]))) return rightMemo;
    const R = refSheet.answers[ai], w = [dataRaw, moved(dataRaw, 7), moved(dataRaw, 29), wide(dataRaw, 101 * 7919), wideAll(dataRaw, 307 * 7919), wideAll(dataRaw, 503 * 7919)].map((d) => [new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }), new SheetModel({ ...model.raw, ...d })]), v = (S, c) => { try { return S.value(c); } catch (_) { return NaN; } };
    if ([0, 1].includes(v(w[0][0], R))) return rightMemo;
    rightMemo = Object.keys(model.raw).filter((c) => c !== ansCell.ref && dataRaw[c] === undefined && String(model.raw[c])[0] === '=' && w.every(([M, S]) => { const p = v(M, R), q = v(S, c); return typeof p === 'number' && typeof q === 'number' && Math.abs(p - q) <= 1e-7 * Math.max(1e-6, Math.abs(p)); }));
  } catch (_) {} return rightMemo; };
  // the same, stricter: built from the same numbers of the question as the answer, and right when all numbers move a lot
  const firmCell = (c, set = {}) => { try {
    const mine = { ...model.raw, ...set }, all = { ...dataRaw, ...refSheet.cells }, R = refSheet.answers[ai]; if (dataOf(mine, c, dataRaw) !== dataOf(all, R, dataRaw)) return false;
    let n = 0; for (const s of [19, 23, 31, 37, 43, 47]) { const d = strong(dataRaw, s * 7919), p = new SheetModel({ ...all, ...d }).value(R), q = new SheetModel({ ...mine, ...d }).value(c); if (typeof p !== 'number' || !isFinite(p)) continue; n++; if (typeof q !== 'number' || Math.abs(p - q) > 1e-7 * Math.max(1e-6, Math.abs(p))) return false; }
    return n > 1;
  } catch (_) { return false; } };
  // the answer cell only points to a cell (or is a number of the question), and another cell of the student holds the answer
  const nextRow = () => { try {
    if (!ansCell || hit(ansCell.v, myCp) || /^=(MAX|MIN)\(/i.test(String(refSheet.cells[refSheet.answers[ai]]))) return null;
    const own = dataRaw[ansCell.ref] !== undefined, t = own ? null : astOf(String(model.raw[ansCell.ref])); if (!own && (!t || t.k !== 'ref')) return null;
    const R = own ? ansCell.ref : t.v.replace(/\$/g, ''), ok = rightCells().filter((c) => c !== R && (own || !chainOf({ ...model.raw }, c).includes(ansCell.ref)));
    if (!ok.length) return null; const near = ok.filter((c) => c[0] === R[0] || c.slice(1) === R.slice(1)), to = (near.length ? near : ok).sort((x, y) => Math.abs(+x.slice(1) - +R.slice(1)) - Math.abs(+y.slice(1) - +R.slice(1)))[0];
    return { from: R, to, own };
  } catch (_) { return null; } };
  // the numbers of the question typed again with a slip (9.61 instead of 9.16): with the number of the question everything is right
  const typoFix = () => { try {
    const dig = (v) => String(+Math.abs(v).toPrecision(12)).replace(/\D/g, ''), near = (p, q) => p !== q && (p.length === q.length ? ([...p].sort().join() === [...q].sort().join() || [...p].filter((x, k) => x !== q[k]).length === 1) && p.length > 1 : false), out = [];
    for (const c of chainOf({ ...model.raw }, ansCell.ref)) {
      if (dataRaw[c] !== undefined || c === ansCell.ref) continue; const r = String(model.raw[c] ?? '').trim(); if (r === '' || /[A-Z(]/i.test(r)) continue;
      const v = model.value(c); if (typeof v !== 'number' || givenNums.some((g) => Math.abs(g - v) <= 1e-12 * Math.max(1, Math.abs(g)))) continue;
      Object.keys(dataRaw).forEach((g) => { const w = given.value(g); if (typeof w === 'number' && near(dig(v), dig(w)) && rightAt({ [c]: `=${g}` })) out.push({ cell: c, to: g, v, w }); });
    }
    return out.length === 1 ? out[0] : null;
  } catch (_) { return null; } };
  // a number of the question typed in a place where another number of the question belongs, or typed with a slip
  const swapTyped = () => { try {
    const R0 = { ...model.raw }, dig = (v) => String(+Math.abs(v).toPrecision(12)).replace(/\D/g, '').replace(/^0+/, ''), slip = (p, q) => p.length === q.length && p.length > 1 && (([...p].sort().join() === [...q].sort().join() && p !== q) || [...p].filter((x, k) => x !== q[k]).length === 1), out = [], t0 = clock(), LT = ['A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()'];
    const cs = chainOf(R0, ansCell.ref).filter((c) => dataRaw[c] === undefined && String(R0[c] ?? '')[0] === '='), num1 = (t) => (t.endsWith('%') ? parseFloat(t) / 100 : +t), lits = [...new Set(cs.flatMap((c) => findAfter(String(R0[c]), ...LT)))].filter((t) => ![0, 1, 2, 12, 100, 365].includes(num1(t))).slice(0, 8);
    for (const t of lits) for (const g of Object.keys(dataRaw)) {
      if (clock() - t0 > 200) return null; const w = given.value(g); if (typeof w !== 'number' || w === 0 || w === num1(t) || !/\(.*cell /.test(nameCell(g)) || /^[^(]*\(cell /.test(nameCell(g))) continue; const known1 = givenNums.some((x) => Math.abs(x - num1(t)) <= 1e-12 * Math.max(1, Math.abs(x))); if (!known1 && !slip(dig(num1(t)), dig(w))) continue;
      const at0 = Object.keys(dataRaw).filter((c) => given.value(c) === num1(t)), twin = known1 && at0.length === 1 ? ['A-Z$\\d:', `\\$?${at0[0][0]}\\$?${at0[0].slice(1)}(?![\\d:(])`] : null, both = (f) => { const f1 = swapAfter(f, ...LT, (x) => (x === t ? g : x)); return twin ? swapAfter(f1, ...twin, g) : f1; };
      const who = cs.filter((c) => both(String(R0[c])) !== String(R0[c])), set = Object.fromEntries(who.map((c) => [c, both(String(R0[c]))])); if (!rightAt(set) || sturdy({ raw: { ...R0, ...(untype({ raw: { ...R0, ...set }, data: dataRaw, ref: refSheet, ansRef: ansCell.ref }) || {}) }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: {} }) === false && known1 && who.every((c) => findAfter(String(set[c]), ...LT).every((x) => Number.isInteger(num1(x)) || givenNums.some((y) => Math.abs(y - num1(x)) < 1e-12)))) continue;
      out.push({ t, g, who, set, w, known1 });
    }
    if (out.length !== 1) return null; const { t, g, who, set, known1 } = out[0], [c0, ...more] = who, from = known1 ? Object.keys(dataRaw).filter((c) => given.value(c) === num1(t)) : [];
    return { cell: c0, raw: set[c0], mates: more.length ? Object.fromEntries(more.map((c) => [c, set[c]])) : null, text: known1 ? `<b>Wrong number.</b> You typed ${esc(t)}.${from.length === 1 ? ` That is the number of cell ${from[0]}${/\((.*), cell /.test(nameCell(from[0])) ? ` (${nameCell(from[0]).match(/\((.*), cell /)[1]})` : ''}.` : ''} This place needs ${nameCell(g)}. Click the cell instead of typing the number.` : `<b>Typing mistake.</b> You typed ${esc(t)}. The question says ${nameCell(g)}. Click the cell instead of typing the number, then this cannot happen.` };
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };
  // one cell in the formula of X is the wrong one: another cell of the student makes the whole answer right
  const pointer = (X, bad) => {
    const f = String(model.raw[X]).replace(/\s/g, ''), ups = Object.keys(model.raw).filter((c) => dataRaw[c] === undefined && c !== X && String(model.raw[c])[0] === '=' && !chainOf({ ...model.raw }, c).includes(X)).slice(0, 20), good = [];
    for (const b of [...new Set(bad)]) { const re = ['A-Z$\\d:', `\\$?${b[0]}\\$?${b.slice(1)}(?![\\d:(])`]; if (findAfter(f, ...re).length !== 1) continue; for (const y of ups) { if (y === b || new RegExp(`(?:^|[^A-Z$])\\$?${y[0]}\\$?${y.slice(1)}(?!\\d)`).test(f)) continue; const g = swapAfter(f, ...re, y), set = { [X]: g }; if (rightAt(set) && ![0, 1].includes(model.value(y)) && sturdy({ raw: { ...model.raw, ...(untype({ raw: { ...model.raw, ...set }, data: dataRaw, ref: refSheet, ansRef: ansCell.ref }) || {}) }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) === true) good.push({ cell: X, raw: g, was: b, now: y }); } }
    return good.length === 1 ? good[0] : null;
  };
  // a helper cell that only repeats another cell (=D1), while one step of the solution is missing: that step belongs here
  const copyCell = () => { if (!ansCell || !refSheet || globalThis.__XP_COPYCELL === 0) return null; try {
    const R0 = { ...model.raw }, up = chainOf(R0, ansCell.ref).filter((c) => c !== ansCell.ref && dataRaw[c] === undefined && /^=\s*\$?[A-Z]\$?\d{1,3}\s*$/.test(String(R0[c]))).sort((x, y) => chainOf(R0, x).length - chainOf(R0, y).length).slice(0, 4), t0 = clock(), way = new Set(chainOf({ ...dataRaw, ...refSheet.cells }, refSheet.answers[ai]));
    for (const c of up) {
      const X = String(R0[c]).replace(/[=$\s]/g, ''), v = model.value(c), good = [], firm1 = (set) => holdsAll(set) && firmFix({ raw: R0, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) !== false;
      // the cell next to it holds the formula of this step for its own row or column
      for (const [dc, dr] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const y = String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr), fy = String(R0[y] ?? ''); if (dataRaw[y] !== undefined || fy[0] !== '=' || !/[-+*/^(]/.test(fy.slice(1)) || !/[A-Z]\$?\d/.test(fy)) continue; const f = shiftOf(fy, -dc, -dr); if (f === fy || refsOf(astOf(f) || { k: 'num' }).includes(c)) continue; if (firm1({ [c]: f })) return { cell: c, step: null, raw: f, like: y }; }
      // another cell of the student holds the right number for this place already
      if (dataRaw[X] !== undefined) { const ys = Object.keys(R0).filter((y) => y !== c && dataRaw[y] === undefined && String(R0[y])[0] === '=' && !/^=\s*\$?[A-Z]\$?\d+\s*$/.test(R0[y]) && !chainOf(R0, y).includes(c) && okStep(model.value(y)) && chainOf(R0, y).includes(X)).slice(0, 15).filter((y) => firm1({ [c]: `=${y}` })); if (ys.length === 1) return { cell: c, step: null, raw: `=${ys[0]}`, own: ys[0] }; }
      if (Object.values(refSheet.cells).some((f) => { const y = String(f).replace(/[=$\s]/g, ''); return /^[A-Z]\d{1,3}$/.test(y) && (y === X || mainStepVal(y) === v); })) continue; // the solution copies this cell too
      if (Object.keys(R0).some((q) => q !== c && dataRaw[q] === undefined && chainOf(R0, q).includes(X) && String(R0[q]).replace(/[=$\s]/g, '') === X)) continue; // the same copy in several cells: a table, no lost step
      for (const R of Object.keys(refSheet.cells)) {
        if (clock() - t0 > 300) break; if (!way.has(R) || R === refSheet.answers[ai]) continue; const w = mainStepVal(R); if (typeof w !== 'number' || Math.abs(w - v) <= 1e-9 * Math.max(1e-6, Math.abs(w)) || !rightAt({ [c]: String(w) })) continue;
        const f = mapFormula(refSheet, dataRaw, R0, R, c); if (!f || !new RegExp(`(?:^|[^A-Z])${X}(?!\\d)`).test(f.replace(/\$/g, ''))) continue; const set = { [c]: f };
        if (Object.keys(R0).some((q) => q !== c && dataRaw[q] === undefined && String(R0[q])[0] === '=' && steps2(String(R0[q]), f).d === 0)) continue;
        if (rightAt(set) && sturdy({ raw: R0, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) === true && !spoilsRight({ raw: R0, data: dataRaw, ref: refSheet, set })) good.push({ cell: c, step: R, raw: f, d: steps2(String(R0[c]), f).d });
      }
      if (good.length) return good.sort((x, y) => x.d - y.d)[0];
    }
    return null;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; } };
  const onlyCopies = (c) => /^=\s*\$?[A-Z]\$?\d{1,3}\s*$/.test(String(model.raw[c] ?? ''));
  // does the wrong formula of this known mistake give another number than the student's cell when ALL numbers of the question move?
  const luckyText = (h) => { try { if (Object.keys(dataRaw).some((c) => String(model.raw[c] ?? '') !== String(dataRaw[c]))) return false; const over = h.over && typeof h.over === 'object' ? h.over : { [h.step]: h.wrong }; return [101, 211, 307, 401, 503].map((q) => wideAll(dataRaw, q * 7919)).some((d) => { const u = new SheetModel({ ...dataRaw, ...refSheet.cells, ...over, ...d }).value(h.step), v = new SheetModel({ ...model.raw, ...d }).value(h.cell); return typeof u === 'number' && typeof v === 'number' && Math.abs(u - v) > 1e-7 * Math.max(1e-6, Math.abs(v)); }); } catch (_) { return false; } };
  const copyAns = (h) => { try {
    const A = ansCell && ansCell.ref; if (!A || !refSheet || globalThis.__XP_COPYANS === 0 || !onlyCopies(A)) return ''; const X = String(model.raw[A]).replace(/[=$\s]/g, ''), R = refSheet.answers[ai]; if (dataRaw[X] !== undefined || String(model.raw[X] ?? '')[0] !== '=' || onlyCopies(X)) return '';
    if (h && h.cell === A && !luckyText(h)) return ''; // the known text is about this copy
    const W = [dataRaw, ...[101, 211, 307, 401, 503].map((q) => wideAll(dataRaw, q * 7919))].map((d) => [new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }), new SheetModel({ ...model.raw, ...d })]), v = (S, c) => { try { return S.value(c); } catch (_) { return NaN; } }, isN = (x) => typeof x === 'number' && isFinite(x);
    const want = refSheet.answers.filter((_, j) => j !== ai), st = want.concat(Object.keys(refSheet.cells).filter((c) => c !== R && !want.includes(c))).find((c) => { const vs = W.map(([M]) => v(M, c)); return new Set(vs).size > 1 && W.every(([, S], i) => isN(vs[i]) && Math.abs(v(S, X) - vs[i]) <= 1e-7 * Math.max(1e-6, Math.abs(vs[i]))); }); if (!st || !want.includes(st)) return '';
    const f = mapFormula(refSheet, dataRaw, { ...model.raw }, R, A), n1 = refName(st), n2 = refName(R); if (!f || onlyCopiesF(f) || !n1 || !n2 || n1 === n2 || !rightAt({ [A]: f }) || !holdsAll({ [A]: f })) return '';
    const nm = (x) => (afterThe(x) ? `the <b>${esc(x)}</b>` : `<b>${esc(x)}</b>`);
    return `<div class="xp" data-dx="root1:copyans"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${stepCard('Where it goes wrong:', A, [`<b>This is the answer to another question.</b> ${A} only copies ${X}. ${X} is right, but it shows ${nm(n1)}. Here you need ${nm(n2)}. That is another number, so it needs its own formula.`], refSheet.names && refSheet.names[R], { [A]: f }, null, null)}${pathHtml([A])}<p class="xp-check">✓ I tried this on your own sheet. With this change, ${A} gives the right answer.</p><p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return ''; } };
  const onlyCopiesF = (f) => /^=\s*-?\$?[A-Z]\$?\d{1,3}\s*$/.test(String(f));
  let stepM; const mainStepVal = (R) => { try { return (stepM || (stepM = new SheetModel({ ...dataRaw, ...refSheet.cells }))).value(R); } catch (_) { return NaN; } };
  // the list of steps below two mistakes: neither of the two cells, nor a cell built on them, is "done right"
  const rePath = (html, bad) => html.replace(/<details class="xp-path">[^]*?<\/details>/, () => pathHtml(bad));
  const copyHtml = (cc) => `<div class="xp" data-dx="root1:copycell"><h4>Let's find the mistake in "${esc(a.label)}"</h4><p>Your answer cell ${ansCell.ref} builds on ${cc.cell}. The mistake is in ${cc.cell}.</p>${stepCard('Where it goes wrong:', cc.cell, [cc.like ? `<b>A step is missing.</b> You only copied cell ${String(model.raw[cc.cell]).replace(/[=$\s]/g, '')}. ${cc.like} next to it works out <code>${esc(String(model.raw[cc.like]))}</code>. ${cc.cell} must do the same with its own cells.` : cc.own ? `<b>Wrong cell.</b> You copied ${nameCell(String(model.raw[cc.cell]).replace(/[=$\s]/g, ''))}. This place needs ${nameCell(cc.own)}. That cell is on your sheet already.` : differs(model.raw[cc.cell], cc.raw, cc.step, cc.cell).t.replace(/^<b>This (?:is another number|formula works out something else)\.<\/b>/, `<b>A step is missing.</b> You only copied cell ${String(model.raw[cc.cell]).replace(/[=$\s]/g, '')}.`)], refSheet.names && refSheet.names[cc.step], { [cc.cell]: cc.raw }, null, null)}${pathHtml([cc.cell])}<p class="xp-check">✓ I tried this on your own sheet. With this change, ${ansCell.ref} gives the right answer.</p><p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
  // a helper cell typed as a number that is a rounded copy, or a copy with a slip in the digits (1.6 for 1.06), of a number the
  // solution works out, and one more mistake: told one after the other
  if (ansCell && refSheet && !typedAs && !inTyped && !hit(ansCell.v, myCp) && globalThis.__XP_MODE !== 'diag' && globalThis.__XP_TWOTYPED !== 0) { const t0 = clock(); try {
    const hs = chainOf({ ...model.raw }, ansCell.ref).filter((c) => { const r = String(model.raw[c] ?? '').trim(), v = model.value(c); return c !== ansCell.ref && dataRaw[c] === undefined && /^-?\d*\.?\d+%?$/.test(r) && typeof v === 'number' && ![0, 1, 2, 12, 100].includes(v) && !(Number.isInteger(v) && Math.abs(v) < 20) && !givenNums.some((g) => Math.abs(g - v) <= 1e-12 * Math.max(1, Math.abs(g))) && !okStep(v); });
    if (hs.length === 1) { const H = hs[0], r = String(model.raw[H]).trim(), v = model.value(H), pct = r.endsWith('%'), dec = (r.replace('%', '').split('.')[1] || '').length + (pct ? 2 : 0), dig0 = (x) => String(+Math.abs(x).toPrecision(8)).replace(/[.0]/g, '');
      const all = digNodes().filter((q) => q.part && q.v !== v), rd = all.concat(digNodes().filter((q) => !q.part && /^[A-Z]\d+$/.test(q.f) && q.v !== v && dec > 0 && Math.abs(q.v - v) <= 0.50001 * 10 ** -dec)).filter((q) => Math.abs(q.v - v) <= 1.00001 * 10 ** -dec && Math.abs(q.v - v) < 0.21 * Math.abs(q.v)), sl = digNodes().filter((q) => q.v !== v && (q.part || /^(?:1\+)?[A-Z]\d+$/.test(q.f)) && !rd.includes(q)).filter((q) => { const k = q.v / v, p10 = [10, 100, 0.1, 0.01].some((z) => Math.abs(k / z - 1) < 1e-9); return k > 0 && dig0(q.v) === dig0(v) && (p10 || (dig0(v).length >= 2 && k < 10 && k > 0.1)); }), trials = [];
      const fl = (l) => Math.min(99, ...l.filter((q) => !Number.isInteger(q.v)).map((q) => q.f.length)); for (const list of fl(sl) < fl(rd) ? [sl, rd] : [rd, sl]) { if (!list.length || lateBy(850)) continue; const best = [...list].sort((x, y) => (okStep(y.v) ? 1 : 0) - (okStep(x.v) ? 1 : 0) || x.f.length - y.f.length)[0];
        if (!list.every((q) => Math.abs(q.v - best.v) <= 1e-9 * Math.abs(best.v)) || rightAt({ [H]: '=' + best.f })) continue; const f = tidy('=' + best.f.replace(/\(2\s*\*\s*6\)/g, '12')); let h2 = ''; inTyped = true; keepMore = H; try { h2 = explainSheet(ex, ai, new SheetModel({ ...model.raw, [H]: f }), typed, dataRaw, mainRef); } finally { inTyped = false; keepMore = ''; }
        const inner = h2.match(/^<div class="xp" data-dx="((?:lib|root|fix|step)1:[^"]*)"><h4>[^]*?<\/h4>([^]*)<\/div>$/), g = inner && inner[2].match(/goes wrong:<\/b> cell <b>([A-Z]\d+)<\/b>[^]*?Type this formula instead: <code>([^<]*)<\/code>/);
        if (!g || g[1] === H) continue; const f2 = g[2].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); trials.push({ f, best, inner, rd: list === rd, d: steps2(String(model.raw[g[1]]), f2).d + (chainOf({ ...model.raw, [g[1]]: f2 }, ansCell.ref).includes(H) || (/^[A-Z]\d+$/.test(best.f) && refsOf(astOf(f2) || { k: 'num' }).includes(best.f)) ? 0 : 4) - (list === sl && /^lib1/.test(inner[1]) ? 4 : 0) }); }
      trials.sort((x, y) => x.d - y.d); const T = trials[0] && trials[0].d <= (trials[0].rd && !/^lib1/.test(trials[0].inner[1]) ? 6 : 9) ? trials[0] : null;
      if (T && !(trials[1] && trials[1].d === T.d)) { const { best, f, inner } = T, txt = T.rd ? `<b>This number is not exact.</b> You typed ${esc(r)} by hand. The exact number is ${nf(best.v)}. A small difference here moves the final answer. Let a formula work it out, with all decimals.` : `<b>Typing mistake.</b> You typed ${esc(r)} by hand. The right number is ${nf(best.v)}. Let a formula work it out, then this cannot happen.`;
        return `<div class="xp" data-dx="${inner[1].replace('1:', '2:typed+')}"><h4>Let's find the mistake in "${esc(a.label)}"</h4><p>There are <b>2 mistakes</b> on the way to your answer in ${ansCell.ref}. The answer only comes out right when both of them are fixed.</p>${stepCard('Mistake 1 of 2:', H, [txt], '', { [H]: f }, null, null)}${rePath(inner[2], [H, (inner[2].match(/goes wrong:<\/b> cell <b>([A-Z]\d+)</) || [])[1] || H]).replace(/<p>Your answer cell [A-Z]\d+ builds on [A-Z]\d+\. The mistake is in [A-Z]\d+\.<\/p>/, '').replace('Where it goes wrong:', 'Mistake 2 of 2:')}</div>`; } }
  } catch (er) { inTyped = false; if (globalThis.__XP_DEBUG) throw er; } }
  // one row of a column breaks the pattern of its neighbours (=B4/(1+2*B1) between =B5/(1+B1)^3 and =B6/(1+B1)^4), and one more
  // mistake: told one after the other. Only when both repairs together give the right answer
  if (ansCell && refSheet && !typedAs && !inTyped && !hit(ansCell.v, myCp) && globalThis.__XP_MODE !== 'diag' && globalThis.__XP_ODD !== 0) { try {
    const R0 = { ...model.raw }, TK = /\$?[A-Z]\$?\d+|\d+(?:\.\d+)?|[A-Z.]+|[^A-Z\d]/g, third = (y1, y2, H) => { const p = String(R0[y1]).replace(/\s/g, '').match(TK) || [], q = String(R0[y2]).replace(/\s/g, '').match(TK) || [], d = +y2.slice(1) - +y1.slice(1), h = +H.slice(1) - +y1.slice(1); if (p.length !== q.length) return ''; const out = p.map((x, i) => { const y = q[i]; if (x === y) return x; const m = x.match(/^([A-Z])(\d+)$/); if (m && y === m[1] + (+m[2] + d)) return m[1] + (+m[2] + h); if (p[i - 1] === '^' && /^\d+$/.test(x) && +y === +x + d) return String(+x + h); return null; }); return out.includes(null) || out.join('') === p.join('') ? '' : out.join(''); }, isF = (c) => dataRaw[c] === undefined && String(R0[c] ?? '')[0] === '=' && /[A-Z]\$?\d/.test(R0[c]), odd = [];
    for (const H of chainOf(R0, ansCell.ref)) { if (H === ansCell.ref || !isF(H) || okStep(model.value(H))) continue; for (const s of [1, -1]) { const y1 = H[0] + (+H.slice(1) + s), y2 = H[0] + (+H.slice(1) + 2 * s); if (!(+y2.slice(1) > 0) || !isF(y1) || !isF(y2) || !/\^\d/.test(R0[y1])) continue; const g = third(y1, y2, H), t = g && astOf(g); if (/\^(?:0|-)/.test(g) || g === String(R0[H]).replace(/\s/g, '') || !t || refsOf(t).some((r) => { const b = r.replace(/\$/g, ''); return b === H || typeof model.value(b) !== 'number'; })) continue; const v = evalNode(model, t); if (typeof v !== 'number' || Math.abs(v - model.value(H)) <= 1e-9 * Math.abs(v)) continue; odd.push({ H, g, y1 }); break; } }
    if (odd.length === 1 && !rightAt({ [odd[0].H]: odd[0].g })) { const { H, g, y1 } = odd[0]; let h2 = ''; inTyped = true; keepMore = H; try { h2 = explainSheet(ex, ai, new SheetModel({ ...model.raw, [H]: g }), typed, dataRaw, mainRef); } finally { inTyped = false; keepMore = ''; }
      const inner = h2.match(/^<div class="xp" data-dx="((?:lib|root|fix|step)1:[^"]*)"><h4>[^]*?<\/h4>([^]*)<\/div>$/), m2 = inner && inner[2].match(/goes wrong:<\/b> cell <b>([A-Z]\d+)<\/b>[^]*?Type this formula instead: <code>([^<]*)<\/code>/), f2 = m2 && m2[2].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      if (m2 && m2[1] !== H && rightAt({ [H]: g, [m2[1]]: f2 })) { const pw = plainWhy(R0[H], g), txt = `${pw ? `${pw} ` : '<b>This row breaks the pattern.</b> '}You wrote <code>${esc(R0[H])}</code>. The row next to it, ${y1}, holds <code>${esc(R0[y1])}</code>. ${H} must work in the same way with its own numbers: <code>${esc(g)}</code>.`;
        return `<div class="xp" data-dx="${inner[1].replace('1:', '2:row+')}"><h4>Let's find the mistake in "${esc(a.label)}"</h4><p>There are <b>2 mistakes</b> on the way to your answer in ${ansCell.ref}. The answer only comes out right when both of them are fixed.</p>${stepCard('Mistake 1 of 2:', H, [txt], '', { [H]: g }, null, null)}${rePath(inner[2], [H, m2[1]]).replace(/<p>Your answer cell [A-Z]\d+ builds on [A-Z]\d+\. The mistake is in [A-Z]\d+\.<\/p>/, '').replace('Where it goes wrong:', 'Mistake 2 of 2:')}</div>`; } }
  } catch (er) { inTyped = false; if (globalThis.__XP_DEBUG) throw er; } }
  let ptr = null;
  let rowFix = null;
  if (ansCell && refSheet && !hit(ansCell.v, myCp) && globalThis.__XP_MODE !== 'diag') {
    const ty = dataRaw[ansCell.ref] === undefined ? typoFix() : null;
    if (ty) return `<div class="xp" data-dx="fix1:typo"><h4>Let's find the mistake in "${esc(a.label)}"</h4><p>Your answer cell ${ansCell.ref} builds on ${ty.cell}. The mistake is in ${ty.cell}.</p>${stepCard('Where it goes wrong:', ty.cell, [`<b>Typing mistake.</b> You typed ${nf(ty.v)}. The question says ${nameCell(ty.to)}. Click the cell instead of typing the number, then this cannot happen.`], '', { [ty.cell]: `=${ty.to}` })}${pathHtml([ty.cell])}<p class="xp-check">✓ I tried this change on your own sheet. With it, ${ansCell.ref} gives the right answer.</p><p class="muted small">This check reads the cells of your spreadsheet. It cannot see work done outside the sheet.</p></div>`;
    rowFix = nextRow();
  }
  // 0. the mistake library: every mistake on the way to this answer is a known one, checked on the student's numbers
  if (ansCell && !hit(ansCell.v, myCp) && refSheet && refSheet.lib && refSheet.lib.length && globalThis.__XP_LIB !== 0) {
    const enough = (q) => { if ((q.cells || []).length > 1 || rowMates({ ...model.raw }, dataRaw, q.cell).length) return false; const f = mapFormula(refSheet, dataRaw, { ...model.raw }, q.step, q.cell); return !!f && refsOf(astOf(f) || { k: 'num' }).some((r) => KEEP.has(r.replace(/\$/g, ''))) && proven({ [q.cell]: f }); };
    let lm = null; try { lm = libMatch({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, ban: BAN }); } catch (_) { lm = null; }
    if (lm && lm.full && lm.hits.length > 1) {
      // a later hit that the earlier fixes already put right is no mistake of its own
      // the cell that is worked out first comes first (d1 is divided by the cell D2: D2 before d1)
      { const up = new Map(lm.hits.map((h) => [h, new Set(chainOf({ ...model.raw }, h.cell))])), rest = [...lm.hits], out = []; while (rest.length) { const i = Math.max(0, rest.findIndex((h) => !rest.some((q) => q !== h && q.cell !== h.cell && up.get(h).has(q.cell)))); out.push(rest.splice(i, 1)[0]); } lm.hits = out; }
      const fx = {}, keep = [];
      lm.hits.forEach((h) => { let v = NaN; try { v = new SheetModel({ ...model.raw, ...fx }).value(h.cell); } catch (_) {} if (keep.length && typeof v === 'number' && Math.abs(v - h.right) <= 1e-9 * Math.max(1, Math.abs(h.right))) return; keep.push(h); const f = mapFormula(refSheet, dataRaw, { ...model.raw, ...fx }, h.step, h.cell); if (f) fx[h.cell] = f; (h.cells || []).forEach((x) => { if (x.cell !== h.cell && x.cell !== ansCell.ref) { const g = mapFormula(refSheet, dataRaw, { ...model.raw, ...fx }, x.step, x.cell); if (g) fx[x.cell] = g; } }); });
      lm.hits = keep;
      // two of the known mistakes come from one wrong helper cell (D3 and D4 both use D2): that helper is the mistake, and it counts once
      if (lm.hits.length > 1 && !typedAs) try { for (const h of lm.hits) { if (KEEP.has(h.cell) || !chainOf({ ...model.raw }, h.cell).some((c) => c !== h.cell && dataRaw[c] === undefined && !KEEP.has(c) && String(model.raw[c])[0] === '=')) continue; const g = dig(h.cell, h.step, {}, mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell)); if (!g || g.lax || lm.hits.some((q) => q.cell === g.cell)) continue;
        const S = new SheetModel({ ...model.raw, [g.cell]: g.raw }), cured = lm.hits.filter((q) => sameV(S.value(q.cell), q.right)); if (cured.length < 2) continue; const last = cured[cured.length - 1], d = differs(model.raw[g.cell], g.raw, null, g.cell), own = !d.sure || (/square root is missing/i.test(d.t) && /square root/i.test(last.why)) || /works out something else|Two parts are wrong|One part is wrong|this is another number/i.test(d.t); lm.hits = [{ ...digHit(last, g), ...(own ? {} : { why: d.t, slip: '', fix: '' }) }, ...lm.hits.filter((q) => !cured.includes(q))]; if (globalThis.__XP_SHARED) globalThis.__XP_SHARED(g, lm.hits); break; } } catch (er) { if (globalThis.__XP_DEBUG) throw er; }
    }
    // one of them is enough: the cell uses a right cell of the student after the repair, and the other cells are not on its way
    if (lm && lm.full && lm.hits.length > 1 && !typedAs) { const h = lm.hits.find((q) => { if (lm.hits.some((x) => x !== q && chainOf({ ...model.raw }, q.cell).includes(x.cell))) return false; return enough(q); }); if (h) { if (globalThis.__XP_LASTLOG) globalThis.__XP_LASTLOG('enough', h.id, h.cell, lm.hits.length); lm = { ...lm, hits: [h] }; } }
    // a known mistake that only fits by chance loses against one very small change in another cell that puts the sheet right
    // a known mistake in the answer cell itself (=E13 instead of =E13-1) keeps its own text
    if (rowFix && lm) { if (lm.full && lm.hits.length === 1 && lm.hits[0].cell === ansCell.ref && !rowFix.own) rowFix = null; else lm = null; }
    if (lm && lm.full && lm.hits.length === 1) {
      try {
        const h = lm.hits[0], rc0 = rootOf(), rc = rc0 && rc0.helper ? null : rc0, r1 = rc && !rc.group && rc.fixes.length === 1 ? rc.fixes[0] : null;
        const sure1 = () => sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: { [r1.cell]: r1.raw } }) === true, mf = () => mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell);
        // the library writes the whole formula anew, but the student only used the wrong one of two own cells
        const m0 = (h.cells || []).length < 2 && /two mistakes/i.test(h.why || '') ? mf() : '', own1 = m0 && !rowMates({ ...model.raw }, dataRaw, h.cell).length && steps2(String(model.raw[h.cell]), m0).d >= 6 ? pointer(h.cell, refsOf(astOf(String(model.raw[h.cell])) || { k: 'num' }).map((r) => r.replace(/\$/g, '')).filter((r) => dataRaw[r] === undefined && String(model.raw[r])[0] === '=')) : null;
        if (own1) { ptr = own1; lm = null; }
        else if (r1 && h.cell !== ansCell.ref && h.cell !== r1.cell) { const m = mf(); if (m && spoilsRight({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, set: { [h.cell]: m } }) && sure1()) lm = null; }
        else if (rc && rc.group && (!lm.firm || /^=(MAX|MIN)\(/i.test(String(refSheet.cells[h.step]))) && !rc.fixes.some((x) => x.cell === h.cell) && sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: rc.set }) === true) lm = null;
      } catch (_) {}
    }
    // the cell with this number is only a step like =-B2, and no formula of the solution fits there: another cell is wrong
    if (lm && lm.full && lm.hits.length === 1 && (lm.hits[0].cells || []).length < 2 && !rowMates({ ...model.raw }, dataRaw, lm.hits[0].cell).length && lm.hits[0].cell !== ansCell.ref && /^=-?\$?[A-Z]\$?\d+$/.test(String(model.raw[lm.hits[0].cell]).replace(/\s/g, '')) && helperOf()) { const h = lm.hits[0], f = mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell); if ((!f || !rightAt({ [h.cell]: f })) && helperOf().cell !== h.cell) lm = null; }
    // =MAX(F12:F14) or =MAX(x, 0) is the right way to pick: when the known text says that another one was picked, the mistake is in the numbers it picks from
    if (lm && lm.full && lm.hits.length === 1) { const h = lm.hits[0], t = astOf(String(model.raw[h.cell])), g = t && t.k === 'fn' && /^(MAX|MIN)$/.test(t.name) && String(refSheet.cells[h.step]).replace(/\s/g, '').startsWith(`=${t.name}(`) ? t : null; if (g && ((/\b(?:wrote|typed) 0\b/i.test(strip(h.why)) && g.args.some((q) => q.k === 'num' && q.v === 0) && g.args.some((q) => q.k !== 'num')) || (g.args.length === 1 && g.args[0].k === 'range' && refsOf(g.args[0]).some((c) => dataRaw[c] === undefined && !KEEP.has(c) && !okStep(model.value(c)))))) lm = null; }
    if (lm && lm.full && (!lm.firm || lm.hits.length > 1)) {
      try {
        const rc0 = rootOf(), rc = rc0 && rc0.helper ? null : rc0, r1 = rc && !rc.group && rc.fixes.length === 1 ? rc.fixes[0] : null;
        const toldThere = r1 && lm.hits.length === 1 && !rc.isStep[r1.cell] && chainOf({ ...model.raw }, lm.hits[0].cell).includes(r1.cell);
        if (r1 && !toldThere && !lm.hits.some((h) => h.cell === r1.cell) && String(model.raw[r1.cell])[0] === '=' && steps2(String(model.raw[r1.cell]), r1.raw).d <= 2 && sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: { [r1.cell]: r1.raw } }) === true) lm = null;
      } catch (_) {}
    }
    if (!lm || !lm.full || lm.hits.length === 1) {
      const cc = typedAs ? null : copyCell(); if (cc && (lm && lm.full ? lm.hits[0].cell !== cc.cell && !(lm.hits[0].over && lm.hits[0].over[cc.step]) && (cc.like || chainOf({ ...model.raw }, lm.hits[0].cell).includes(cc.cell)) : cc.like || cc.own || !(rootOf() && rootOf().fixes.some((f) => f.cell === cc.cell)))) return copyHtml(cc);
    }
    if (lm && lm.full && lm.hits.length === 1 && !typedAs && (lm.hits[0].cells || []).length < 2 && globalThis.__XP_ALSO !== 0) { const h = lm.hits[0], q = alsoWrong({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, hit: h }); if (q && !enough(h)) lm = { ...lm, hits: [q, h] }; }
    // two known mistakes, but ONE very small change in one helper cell puts both right (ABS around a minus number)
    if (lm && lm.full && lm.hits.length === 2 && !typedAs && !lateBy(700)) { try { const hs = helperOf(); if (hs && hs.cost <= 0.9 && Object.keys(hs.set).length === 1 && holdsAll(hs.set) && lm.hits.every((h) => h.cell === hs.cell || chainOf({ ...model.raw }, h.cell).includes(hs.cell))) { const d = differs(model.raw[hs.cell], hs.raw, hs.step, hs.cell); if (d.sure && !/works out something else|this is another number/i.test(d.t)) lm = { ...lm, hits: [{ ...lm.hits[0], id: `${lm.hits[0].id}-helper`, cell: hs.cell, step: hs.step || lm.hits[0].step, helper: !hs.step, raw: hs.raw, mates: null, cells: [], slip: '', why: d.t, fix: '' }] }; } } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
    // the answer cell only repeats a cell that is right for another step: the copy is the mistake, not the cell it copies
    { const ca = typedAs || rowFix ? null : copyAns(lm && lm.full && lm.hits.length === 1 ? lm.hits[0] : null); if (ca) return ca; }
    // the known text talks about every row, but only one cell has the mistake
    // the same formula once more in this column, not in the next row (year 2 in E3, year 3 in E5)
    const twins = (c) => { const sh = (x) => { const t = String(model.raw[x] ?? '').replace(/[\s$]/g, ''); return t[0] === '=' && /[-+*/^]/.test(t) ? t.replace(/[A-Z]\d{1,3}(?![\d(])/g, (r) => (dataRaw[r] !== undefined ? r : '#')) : ''; }, s = sh(c); return !!s && Object.keys(model.raw).some((x) => x !== c && x[0] === c[0] && sh(x) === s); };
    if (lm && lm.full && !typedAs) lm.hits = lm.hits.map((h) => (h.over && Object.keys(h.over).length > 1 && new Set((h.cells || []).map((x) => x.cell)).size < 2 && !rowMates({ ...model.raw }, dataRaw, h.cell).length && !twins(h.cell) ? { ...h, why: String(h.why || '').replace(/^In every (?:year|row|month|period|week|day) you/, 'Here you'), fix: String(h.fix || '').replace(/\s*(?:Do this|Do the same|Do it) in (?:every|each|all|years?|rows?|months?|the other)\b[^.]*\./gi, '') } : h));
    // ABS is in the known text, but not in the student's formula
    if (lm && lm.full && !typedAs) lm.hits = lm.hits.map((h, i) => { if (h.raw || !/\bABS\b/.test(String(h.why)) || chainOf({ ...model.raw }, h.cell).concat(h.cell).some((c) => /\bABS\(/i.test(String(model.raw[c] ?? '')))) return h; const pr = {}; lm.hits.slice(0, i).forEach((q) => { const g = q.raw || mapFormula(refSheet, dataRaw, { ...model.raw, ...pr }, q.step, q.cell); if (g) pr[q.cell] = g; }); const f = mapFormula(refSheet, dataRaw, { ...model.raw, ...pr }, h.step, h.cell), d = f && differs(model.raw[h.cell], f, h.step, h.cell); const w1 = String(h.why).replace(/\s*\([^()]*\bABS\b[^()]*\)/g, ''), f1 = String(h.fix || '').replace(/,? (?:and )?with no ABS\b/g, ''); if (!/\bABS\b/.test(w1)) return { ...h, why: w1, fix: f1 }; if (d && d.sure && /^<b>Plus and minus/.test(d.t)) { const w2 = /You wrote/.test(d.t) ? w1.split(/(?=[^.!?]*\bABS\b)/)[0].trim() : ''; return { ...h, why: w2 ? `${w2} ${d.t.replace(/^<b>Plus and minus\.<\/b> /, '')}` : d.t, fix: f1.replace(/^Use no ABS, and put/, 'Put') }; } const w = (String(h.why).match(/[^.!?]*[.!?]+\s*/g) || []).filter((x) => !/\bABS\b/.test(x)).join("").trim(); return w ? { ...h, why: w } : h; });
    // a cell that only copies another cell, and a known text about a formula that gives the same number just by luck
    if (lm && lm.full && !typedAs) lm.hits = lm.hits.map((h) => { if (h.helper || h.raw || h.mates || !onlyCopies(h.cell) || !/two mistakes|^You (?:took\b[^.]*\boff\b|subtracted|added\b)/i.test(strip(String(h.why)))) return h; const f = mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell); if (!f) return h; const d = differs(model.raw[h.cell], f, h.step, h.cell); return /^<b>A step is missing/.test(d.t) ? { ...h, id: 'copied', why: d.t, fix: '' } : !/two mistakes/i.test(String(h.why)) && /^<b>This is another number/.test(d.t) && String(f).replace(/\$/g, '').includes(String(model.raw[h.cell]).replace(/[=$\s]/g, '')) ? { ...h, id: 'copied', why: d.t.replace(/^<b>This is another number\.<\/b>/, `<b>A step is missing.</b> You only copied cell ${String(model.raw[h.cell]).replace(/[=$\s]/g, '')}.`), fix: '' } : h; });
    // a table that stops one row too early: one more row with the same formula shows the answer
    if (lm && lm.full && lm.hits.length === 1 && !typedAs && /one (?:year|month|period|row) too few|too few (?:years|rows)|one row further/i.test(strip(lm.hits[0].why))) { const A = ansCell.ref, up = rowMates({ ...model.raw }, dataRaw, A), nx = A[0] + (+A.slice(1) + 1), g = shiftOf(String(model.raw[A]), 0, 1);
      if (up.length >= 3 && up.every((c) => c[0] === A[0] && +c.slice(1) < +A.slice(1)) && (model.raw[nx] === undefined || String(model.raw[nx]).trim() === '') && g !== model.raw[A]) { const ds = [{}, moved(dataRaw, 7), moved(dataRaw, 29)], ok = ds.every((d) => { try { const u = new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }).value(refSheet.answers[ai]), v = new SheetModel({ ...model.raw, ...d, [nx]: g }).value(nx); return typeof u === 'number' && typeof v === 'number' && Math.abs(u - v) <= 1e-7 * Math.max(1e-6, Math.abs(u)); } catch (_) { return false; } });
        if (ok) { const v = new SheetModel({ ...model.raw, [nx]: g }).value(nx); return `<div class="xp" data-dx="lib1:${lm.hits[0].id || 'x'}-row"><h4>Let's find the mistake in "${esc(a.label)}"</h4><div class="xp-bad"><b>Where it goes wrong:</b> cell <b>${A}</b><p class="xp-what"><b>What is wrong:</b> ${lm.hits[0].why} The formulas in your table are right. Only the last row is missing.</p><p class="xp-how"><b>How to fix it, step by step:</b></p><ol class="xp-steps"><li>Click cell ${A} (it shows ${nf(ansCell.v)} now).</li><li>Copy its formula one row down, to ${nx}: <code>${esc(g)}</code></li><li>Press Enter. ${nx} shows <b>${nf(v)}</b>.</li><li>Give ${nx} as your answer, not ${A}.</li></ol></div>${pathHtml([A])}<p class="xp-check">✓ I tried this on your own sheet: ${nx} gives the right answer.</p><p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`; } } }
    if (lm && lm.full) {
      const k = lm.hits.length, o = [];
      if (globalThis.__XP_LOG) globalThis.__XP_LOG(lm, slipFor);
      let one = null; if (k === 1 && !typedAs && globalThis.__XP_SLIP !== 0) { try { one = sharpen(lm.hits[0]); if (one && one.raw && (!one.cell || one.cell === lm.hits[0].cell)) { const c1 = lm.hits[0].cell, m1 = String(model.raw[c1]).replace(/\s/g, '').match(/^=([^()]+)-(\$?[A-Z]\$?\d+)-(\$?[A-Z]\$?\d+)$/); if (m1 && one.raw.replace(/\s/g, '') === `=${m1[1]}-(${m1[2]}-${m1[3]})`) one = { ...one, raw: `=${m1[1]}-${m1[2]}+${m1[3]}`, slip: `<b>Plus and minus.</b> You subtract ${nameCell(m1[3].replace(/\$/g, ''))}. Here it must be added.` }; }
        if (one && one.raw) { const c1 = one.cell || lm.hits[0].cell, m1 = String(model.raw[c1]).replace(/\s/g, '').match(/^(=-?FV\([^()]*,1\))\*\(1\+[^()]*\)$/); if (m1 && rightAt({ [c1]: m1[1] })) one = { ...one, raw: m1[1], slip: '', fix: 'Do it only once. Leave out the multiplication at the end.' }; }
        if (one && one.raw && !slack && rightAt({ [lm.hits[0].cell]: mapFormula(refSheet, dataRaw, { ...model.raw }, lm.hits[0].step, lm.hits[0].cell) || '' }) && !rightAt({ [one.cell || lm.hits[0].cell]: one.raw, ...(one.mates || {}) })) one = null;
        if (one && one.raw && leftover({ [one.cell || lm.hits[0].cell]: one.raw, ...(one.mates || {}) }) && !leftover({ [lm.hits[0].cell]: mapFormula(refSheet, dataRaw, { ...model.raw }, lm.hits[0].step, lm.hits[0].cell) || '' })) one = null;
        // the small change is right only because two numbers are equal today, the formula of the step is right always
        if (one && one.raw) { const m = mapFormula(refSheet, dataRaw, { ...model.raw }, lm.hits[0].step, lm.hits[0].cell), L = (set) => luckOf({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }); if (m && rightAt({ [lm.hits[0].cell]: m }) && L({ [lm.hits[0].cell]: m }) < L({ [one.cell || lm.hits[0].cell]: one.raw, ...(one.mates || {}) })) { if (globalThis.__XP_LUCK) globalThis.__XP_LUCK(one.raw, m); one = null; } }
        if (one && one.raw && zeroLuck({ [one.cell || lm.hits[0].cell]: one.raw, ...(one.mates || {}) })) one = null; } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
      if (one) lm.hits[0] = { ...lm.hits[0], ...one };
      // the total only adds up a filled column of the student, and the mistake sits in the rows: write the step for each row
      if (k === 1 && !one && !typedAs && !lm.hits[0].helper && !lm.hits[0].mates) { const h = lm.hits[0], s1 = String(model.raw[h.cell]).replace(/[\s$]/g, '').match(/^=SUM\(([A-Z])(\d+):\1(\d+)\)$/), f = s1 && mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell), p = f && f.match(/^=SUMPRODUCT\(([^,"]*)\)$/);
        if (p && !/[A-Z]{2,}\(/.test(p[1])) { const [, C, a0, b0] = s1, rows = []; for (let i = +a0; i <= +b0; i++) rows.push(i); const rg = p[1].match(/\$?[A-Z]\$?\d+:\$?[A-Z]\$?\d+/g) || [], okR = rg.every((r) => { const q = r.replace(/\$/g, '').match(/^([A-Z])(\d+):([A-Z])(\d+)$/); return q[1] === q[3] && q[2] === a0 && q[4] === b0 && q[1] !== C; }), bodyOf = (i) => p[1].replace(/\$?([A-Z])\$?\d+:\$?[A-Z]\$?\d+/g, (_, c) => c + i), rowF = (i) => { const b = bodyOf(i), ps = b.split(/\)?\*\(?/).map((x) => x.replace(/^\(|\)$/g, '')), cs = ps.filter((x) => /[<>=]/.test(x)), v = ps.filter((x) => !/[<>=]/.test(x)); return cs.length && v.length === 1 && ps.every((x) => !/[()+/-]/.test(x)) ? `=IF(${cs.length > 1 ? `AND(${cs.join(', ')})` : cs[0]}, ${v[0]}, 0)` : `=${b}`; };
          const set = Object.fromEntries(rows.map((i) => [C + i, rowF(i)])), old = rows.map((i) => String(model.raw[C + i] ?? '')); if (rg.length && okR && rows.length > 2 && old.every((t, i) => t[0] === '=' && t.replace(/\$/g, '') === shiftOf(old[0].replace(/\$/g, ''), 0, i)) && rightAt(set)) { const { [C + a0]: r0, ...m } = set; lm.hits[0] = { ...h, cell: C + a0, helper: true, raw: r0, mates: m, cells: [] }; } } }
      // the known text gets the same number in another way (upside down, and then minus): when the two formulas themselves tell the difference, say that
      if (k === 1 && !one && !typedAs && !lm.hits[0].mates && /\/after\//.test(String(lm.hits[0].id))) { const h = lm.hits[0], f = mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell), z = f && plainWhy(model.raw[h.cell], f); if (z) lm.hits[0] = { ...h, why: z, fix: '' }; }
      if (typedAs && lm.hits[0].cell === typedAs.cell) { const h = lm.hits[0]; lm.hits[0] = { ...h, why: typedAs.was[0] === '=' ? h.why : `You typed ${nf(typedAs.v)} here by hand. That is the number you get with this mistake: ${h.why}`, fix: `${h.fix || ''} Click the cells instead of typing the number${typedAs.was[0] === '=' ? 's' : ''}.`.trim() }; }
            if (k === 1 && !typedAs && !lm.hits[0].helper && !lm.hits[0].mates && (lm.hits[0].cells || []).length < 2) { const h = lm.hits[0], hs = inHelper(h.cell); if (hs) { const { [hs.cell]: _, ...m } = hs.set, d = differs(model.raw[hs.cell], hs.raw, hs.step, hs.cell); lm.hits[0] = { ...h, cell: hs.cell, step: hs.step || h.step, helper: !hs.step, raw: hs.raw, mates: Object.keys(m).length ? m : null, slip: d.sure && !/works out something else/.test(d.t) ? d.t : '', slipLast: true }; } }
      if (k === 1 && !typedAs) { const h = lm.hits[0], RT = /\brange\b|too many|takes? in |also takes|book values at the end|left out|leaves? out|not include|includes?\b|year 0|misse[sd]|forgot|first (?:year|number)|last (?:year|run|number)/i, talks = RT.test(strip(`${h.why} ${h.slip || ''}`)), rs = rangeSlip();
        if (rs && (!talks || rs.cell !== h.cell)) { const same0 = rs.cell === h.cell; lm.hits[0] = { ...h, cell: rs.cell, helper: !same0, raw: rs.raw, mates: rs.mates, cells: [], slip: '', why: talks || rs.row ? `${rs.text} ${h.why}` : rs.text, fix: '' }; } }
      // one text about two mistakes, and the first of them sits in a helper cell of its own: two cards, each in its own cell
      if (k === 1 && !typedAs && !lm.hits[0].helper && !lm.hits[0].mates && /also contains the earlier mistake:|There are two (?:mistakes|slips)|^Two (?:things|mistakes)/.test(lm.hits[0].why || '')) { const h = lm.hits[0], q = pairFor(h.cell, 350); if (globalThis.__XP_PAIRLOG) globalThis.__XP_PAIRLOG('lib', q, h.why); if (q) {
        const dH = differs(model.raw[q.H], q.fH, null, q.H), dX = differs(model.raw[q.X], q.fX, null, q.X); if (globalThis.__XP_PAIRLOG) globalThis.__XP_PAIRLOG('libd', dH, dX); const aft = h.why.split(/ This number also contains the earlier mistake: /), firm1 = (d) => d.sure && !/works out something else|Two parts are wrong|One part is wrong(?!\.<\/b> You (?:divide|multiply) by |\.<\/b> You wrote <code>\d)|this is another number/i.test(d.t);
        // the two amounts stand in each other's place
        const sw = aft.length < 2 && dX.t.match(/^<b>Wrong cell\.<\/b> You used .*? This place needs .*?<b>Wrong cell\.<\/b> You used/) && new Set(refsOf(astOf(q.fX)).map((x) => x.replace(/\$/g, ''))), was = sw && refsOf(astOf(String(model.raw[q.X]))).map((x) => x.replace(/\$/g, '')).find((x) => dataRaw[x] !== undefined && !sw.has(x)), now = sw && [...sw].find((x) => dataRaw[x] !== undefined && !refsOf(astOf(String(model.raw[q.X]))).some((y) => y.replace(/\$/g, '') === x));
        if (sw && was && now && /^<b>Wrong cell/.test(dH.t)) { dH.t += ` ${h.why.replace(/^There are two mistakes here\. One: /, '').replace(/ Two: /, ' ').replace(/(^|\. )(you )/g, (m, x) => `${x}You `)}`; dX.t = `<b>This formula must change with it.</b> ${q.H} now holds the number that you need here. So use ${q.H} instead of ${nameCell(was)}, and use ${nameCell(now)} as it is.`; }
        if (aft.length === 2 || (firm1(dH) && firm1(dX))) { lm.hits = [{ ...h, id: `${h.id}`, cell: q.H, step: null, helper: true, raw: q.fH, cells: [], slip: '', fix: '', why: aft.length === 2 ? `${aft[1]}` : dH.t }, { ...h, id: 'two', cell: q.X, helper: q.X !== ansCell.ref, raw: q.fX, cells: [], slip: '', fix: aft.length === 2 ? h.fix : '', why: aft.length === 2 ? aft[0] : dX.t.split(nf(model.value(q.H))).join(nf(new SheetModel({ ...model.raw, [q.H]: q.fH }).value(q.H))) }];
          return pairHtml(lm.hits); } }
        const tw = !lateBy(1200) ? twoHelpers(h.cell, q) : null; if (tw) { if (globalThis.__XP_LASTLOG) globalThis.__XP_LASTLOG('two', h.why, tw); lm.hits = tw.map((x, i) => ({ ...h, id: i ? 'two' : h.id, cell: x.cell, step: null, helper: true, raw: x.raw, cells: [], slip: '', fix: '', why: x.d.t })); return pairHtml(lm.hits); } }
      // the known text itself talks about two mistakes (or about a plus that the student wrote in an earlier cell), and two small changes in two cells put everything right
      const away = () => { const h = lm.hits[0], r = String(model.raw[h.cell]).replace(/\$/g, ''), f = mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell); if (!f) return false; const g = String(f).replace(/\$/g, ''); return (r.match(/[A-Z]\d{1,3}(?![\d(:])/g) || []).some((x) => dataRaw[x] === undefined && chainOf({ ...model.raw }, x).concat(x).some((y) => dataRaw[y] === undefined && !KEEP.has(y) && !okStep(model.value(y))) && !new RegExp(`(?:^|[^A-Z])${x}(?!\\d)`).test(g)); };
      if (k === 1 && (/earlier step goes wrong|Two things go wrong|^You added/i.test(strip(lm.hits[0].why || '')) || (lm.hits[0].cell === ansCell.ref && away())) && !typedAs && !lm.hits[0].helper && !lm.hits[0].mates && !lm.hits[0].raw && new Set((lm.hits[0].cells || []).map((x) => x.cell)).size < 2 && !lateBy(500)) { const h = lm.hits[0], f = mapFormula(refSheet, dataRaw, { ...model.raw }, h.step, h.cell); if (f && steps2(String(model.raw[h.cell]), f).d >= 5 && (/^You added/.test(h.why) || !dig(h.cell, h.step, {}, f))) { const q0 = pairFor(ansCell.ref, 250), q = q0 && !rightAt({ [q0.X]: q0.fX }) ? q0 : null, bad = /works out something else|Two parts are wrong|One part is wrong|this is another number/i; if (q0 && !q && q0.X === h.cell && q0.fX.length < f.length && steps2(String(model.raw[h.cell]), q0.fX).d <= 3 && holdsAll({ [q0.X]: q0.fX })) lm.hits[0] = { ...h, raw: q0.fX }; if (q && q.cost <= 2.7) { const dH = differs(model.raw[q.H], q.fH, null, q.H), dX = differs(model.raw[q.X], q.fX, null, q.X); const plus = /^You added/.test(h.why); if (globalThis.__XP_PAIRLOG) globalThis.__XP_PAIRLOG('far?', q, dH.t, dX.t); if (dH.sure && dX.sure && !bad.test(dH.t + dX.t) && (!plus || /^<b>Plus and minus\.<\/b> You add/.test(dH.t)) && (plus || /earlier step goes wrong|Two things go wrong/i.test(h.why) || !onlyCopies(q.H) && [dH.t, dX.t].every((t) => !/<b>(?:Typed number|Wrong cell|Wrong number|One piece too many)/.test(t)))) { if (plus) dH.t = h.why; if (globalThis.__XP_PAIRLOG) globalThis.__XP_PAIRLOG('far', q, h.id, h.why); lm.hits = [{ ...h, cell: q.H, step: null, helper: true, raw: q.fH, cells: [], slip: '', fix: '', why: dH.t }, { ...h, id: 'two', cell: q.X, step: refSheet.answers[ai], helper: false, raw: q.fX, cells: [], slip: '', fix: '', why: dX.t.split(nf(model.value(q.H))).join(nf(new SheetModel({ ...model.raw, [q.H]: q.fH }).value(q.H))) }]; return pairHtml(lm.hits); } } } }
      const moveHit = (h, prior) => { const rz = k === 1 && h.value === 0 && !h.raw ? rootOf() : null, z0 = rz && rz.dug && rz.fixes.length === 1 ? rz.fixes[0] : null; if (z0 && z0.cell !== h.cell && /^=?\s*0\s*$/.test(String(model.raw[z0.cell])) && proven({ [z0.cell]: z0.raw })) return digHit(h, { cell: z0.cell, raw: z0.raw }); const good = h.raw || mapFormula(refSheet, dataRaw, { ...model.raw, ...prior }, h.step, h.cell), mv1 = good && relocate(h.cell, good, prior), mv2 = mv1 && !mv1.copy && String(mv1.raw).length > 12 && relocate(mv1.cell, mv1.raw, prior), mv = mv2 && !mv2.copy && mv2.raw.length < mv1.raw.length ? mv2 : mv1; if (!mv) { const g = h.raw || h.helper || rowMates({ ...model.raw }, dataRaw, h.cell).length ? null : dig(h.cell, h.step, prior, good); if (!g || (k === 1 && !rightAt({ [g.cell]: g.raw })) || !digBetter(g, h.cell, good) || farOff(g, good)) return h; if (globalThis.__XP_DIGLOG) globalThis.__XP_DIGLOG('hit', h, g); return digHit(h, g); }
        // the known text talks about other numbers than the student used: then the difference in the helper cell itself is the reason
        const rawH = String(model.raw[mv.cell]); if (!mv.copy && rawH[0] === '=' && /[-+*/^(]/.test(rawH.slice(1))) { let w = ''; try { w = dataOf({ ...dataRaw, ...refSheet.cells, ...(h.over || { [h.step]: h.wrong }) }, h.step, dataRaw); } catch (_) { w = ''; } const d = differs(rawH, mv.raw, null, mv.cell); if (w && w !== dataOf({ ...model.raw }, h.cell, dataRaw) && d.sure && !/works out something else/.test(d.t)) return { ...h, cell: mv.cell, helper: true, raw: mv.raw, cells: [], slip: '', why: d.t, fix: '' }; }
        return { ...h, cell: mv.cell, helper: true, raw: mv.raw, cells: [], slip: mv.copy ? `<b>A step is missing here.</b> ${mv.cell} only copies ${mv.copy}.` : /^=\s*\$?[A-Z]\$?\d+\s*$/.test(String(model.raw[mv.cell])) ? `${mv.cell} only copies ${nameCell(String(model.raw[mv.cell]).replace(/[=$\s]/g, ''))}.` : '', fix: h.fix }; };
      if (k === 1 && !typedAs && !lm.hits[0].helper && !lm.hits[0].mates && ((lm.hits[0].cells || []).length < 2 || !rowMates({ ...model.raw }, dataRaw, lm.hits[0].cell).length)) lm.hits[0] = moveHit(lm.hits[0], {});
      if (k > 1) o.push(`<p>There are <b>${k} mistakes</b> on the way to your answer in ${ansCell.ref}. Fix them in this order: the answer only comes out right when all of them are fixed.</p>`);
      else if (lm.hits[0].cell !== ansCell.ref) o.push(`<p>Your answer cell ${ansCell.ref} builds on ${lm.hits[0].cell}. The mistake is in ${lm.hits[0].cell}.</p>`);
      // the last repair writes a part anew, because a helper cell that only copies a number (D2 =B2) is wrong too: name that cell as well
      if (k > 1 && !typedAs) { try { const zi = lm.hits.length - 1, z = lm.hits[zi], fx = {}; lm.hits.slice(0, -1).forEach((h) => { const f = h.raw || mapFormula(refSheet, dataRaw, { ...model.raw, ...fx }, h.step, h.cell); if (f) fx[h.cell] = f; }); const f0 = mapFormula(refSheet, dataRaw, { ...model.raw, ...fx }, z.step, z.cell);
        const hs = z.raw || !f0 ? [] : chainOf({ ...model.raw }, z.cell).filter((c) => dataRaw[c] === undefined && c !== z.cell && !KEEP.has(c) && !lm.hits.some((h) => h.cell === c) && /^=\s*\$?[A-Z]\$?\d+\s*$/.test(String(model.raw[c])) && !new RegExp(`(?:^|[^A-Z])${c}(?!\\d)`).test(f0)); let add = null;
        for (const c of hs) for (const R of Object.keys(refSheet.cells)) { if (add || R === z.step || lm.hits.some((h) => h.step === R) || !chainOf({ ...dataRaw, ...refSheet.cells }, z.step).includes(R)) continue; const f = mapFormula(refSheet, dataRaw, { ...model.raw, ...fx }, R, c); if (!f || noop({ [c]: f })) continue; const g = mapFormula(refSheet, dataRaw, { ...model.raw, ...fx, [c]: f }, z.step, z.cell); if (g && g.length <= f0.length - 5 && steps2(String(model.raw[z.cell]), g).d < steps2(String(model.raw[z.cell]), f0).d && rightAt({ ...fx, [c]: f, [z.cell]: g }) && !spoilsRight({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, set: { ...fx, [c]: f, [z.cell]: g } })) add = { id: 'helper', step: R, cell: c, raw: f, why: `<b>A step is missing.</b> You only copied ${nameCell(String(model.raw[c]).replace(/[=$\s]/g, ''))}. That is not yet ${refName(R) ? `the <b>${esc(refName(R))}</b>` : 'the number that this step needs'}.`, fix: '', cells: [], value: model.value(c), right: mainStepVal(R) }; }
        if (add) { lm.hits.splice(zi, 0, add); o.length = 0; o.push(`<p>There are <b>${lm.hits.length} mistakes</b> on the way to your answer in ${ansCell.ref}. Fix them in this order: the answer only comes out right when all of them are fixed.</p>`); } } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
      // the first cell of the row is right already, only the cells next to it are wrong: name those
      let noForm = false; const fixed = {}, kAll = lm.hits.length;
      lm.hits.forEach((h, i) => {
        const prior = { ...fixed };
        if (k > 1 && i === kAll - 1 && !h.helper && !h.mates && (h.cells || []).length < 2) h = moveHit(h, prior);
        else if (k > 1 && i < kAll - 1 && !h.helper && !h.mates && !typedAs && (h.cells || []).length < 2 && !rowMates({ ...model.raw }, dataRaw, h.cell).length) { const good = mapFormula(refSheet, dataRaw, { ...model.raw, ...prior }, h.step, h.cell), g = dig(h.cell, h.step, prior, good, 1500); if (g && !lm.hits.some((x) => x.cell === g.cell) && digBetter(g, h.cell, good)) { if (globalThis.__XP_DIGLOG) globalThis.__XP_DIGLOG('hit1', h, g); h = digHit(h, g); } }
        const whole = !h.helper && !h.mates && h.cell === ansCell.ref && h.step !== refSheet.answers[ai];
        const f = h.raw || mapFormula(refSheet, dataRaw, { ...model.raw, ...fixed }, whole ? refSheet.answers[ai] : h.step, h.cell);
        let fOwn = null;
        // the same slip in every row of a column: show the first cell and fix all of them
        if (!h.mates && !h.raw && !h.helper && f && (h.cells || []).length > 1) {
          const col = h.cells.filter((x, j) => h.cells.findIndex((y) => y.cell === x.cell) === j).map((x) => [x.cell, x.step === h.step && x.cell === h.cell ? f : mapFormula(refSheet, dataRaw, { ...model.raw, ...fixed }, x.step, x.cell)]);
          if (col.length > 1 && col.some(([c]) => c === h.cell) && col.every(([, x]) => x) && !col.some(([c]) => c === ansCell.ref)) { if (!lockRows(col.map(([c, x]) => [c, tidy(x)]))) { const c2 = col.map(([c]) => [c, mapFormula(refSheet, dataRaw, { ...model.raw, ...fixed }, (h.cells.find((x) => x.cell === c) || h).step, c, true)]); if (c2.every(([, x]) => x) && (lockRows(c2.map(([c, x]) => [c, tidy(x)])) || col.some(([c]) => rowMates({ ...model.raw }, dataRaw, h.cell).includes(c)))) { col.splice(0, col.length, ...c2); fOwn = c2.find(([c]) => c === h.cell)[1]; } } h.mates = Object.fromEntries(col.filter(([c]) => c !== h.cell)); }
        }
        let fNew = fOwn || f;
        // another layout says the same with a cell that the student has already: =F1*B1 and not =IF(B4<B2, B2, B4)*B1-B3*B1
        if (k === 1 && fNew && !h.raw && !h.helper && !h.mates && !typedAs && h.cell === ansCell.ref && (h.step === refSheet.answers[ai] || whole) && /\bIF\(/.test(String(fNew)) && !lateBy(1000)) { const own = String(model.raw[h.cell]), L = (x) => luckOf({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: { [h.cell]: x } }); let best = null; for (const r of [mainRef, ...(mainRef.alts || [])]) { if (r === refSheet || !r.answers || !r.answers[ai]) continue; const g = mapFormula(r, dataRaw, { ...model.raw }, r.answers[ai], h.cell); if (!g || g.length > String(fNew).length - 10 || (best && g.length >= best.length) || refsOf(astOf(g) || { k: 'num' }).every((x) => dataRaw[x.replace(/\$/g, '')] !== undefined) || findAfter(g, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').some((t) => ![0, 1, 2, 12, 100, 365].includes(parseFloat(t)))) continue; const st = { [h.cell]: g }; if (rightAt(st) && holdsAll(st) && steps2(own, g).d <= steps2(own, String(fNew)).d && L(g) <= L(fNew)) best = g; } if (best) fNew = best; }
        // the rows had one formula of the student, and the repair gives every row another one: look for one small change that fits all rows
        if (k === 1 && fNew && h.mates && !h.raw && !h.helper) { const ks = Object.keys(h.mates), rm = rowMates({ ...model.raw }, dataRaw, h.cell); if (ks.some((c) => rm.includes(c)) && patt([[h.cell, fNew], ...Object.entries(h.mates)])) { const hs = helperOf(), ok1 = hs && rm.includes(hs.cell) | (hs && hs.cell === h.cell) && !patt(Object.entries(hs.set)) && rightAt(hs.set) && !zeroLuck(hs.set);
          if (ok1) { h = { ...h, cell: hs.cell, helper: true, raw: hs.raw, cells: [], mates: Object.fromEntries(Object.entries(hs.set).filter(([c]) => c !== hs.cell)) }; fNew = hs.raw; lm.hits[0] = h; if (o.length && /^<p>Your answer cell/.test(o[0])) o[0] = `<p>Your answer cell ${ansCell.ref} builds on ${h.cell}. The mistake is in ${h.cell}.</p>`; } else if ([fNew, ...Object.values(h.mates)].some((x) => String(x).length > 90)) { fNew = null; h.mates = null; } } }
        // one known mistake must put the answer right. When it does not, or when the rows next to it have the same formula: complete the repair
        if (k === 1 && fNew) { const c2 = complete(h, String(fNew), whole); if (c2 && c2.bad) fNew = null; else if (c2) { fNew = c2.f; if (c2.cell && c2.cell !== h.cell) { h = { ...h, cell: c2.cell, helper: true }; lm.hits[0] = h; if (o.length && /^<p>Your answer cell/.test(o[0])) o[0] = `<p>Your answer cell ${ansCell.ref} builds on ${h.cell}. The mistake is in ${h.cell}.</p>`; } if (c2.mates) h.mates = c2.mates; } }
        // the known text is about another way to write the slip: the student only has a plus where a minus belongs, or the other way round
        if (k === 1 && fNew && !h.raw && !h.helper && !h.mates && !h.slip && typeof h.wrong === 'string') { const o1 = String(typedAs && typedAs.cell === h.cell ? typedAs.was : model.raw[h.cell]).replace(/\s/g, ''), n1 = String(fNew).replace(/\s/g, ''), pm = (t) => (t.k === 'bin' && '+-'.includes(t.op) ? t.op : ''), eqN = (x, y) => { const u = evalNode(model, x), w = evalNode(model, y); return typeof u === 'number' && typeof w === 'number' && Math.abs(u - w) <= 1e-9 * Math.max(1e-9, Math.abs(w)); }, to = astOf(o1), tn = astOf(n1); if (to && tn && pm(to) && pm(tn) && pm(to) !== pm(tn) && eqN(to.l, tn.l) && eqN(to.r, tn.r)) { const g = mapFormula({ ...refSheet, cells: { ...refSheet.cells, [h.step]: h.wrong } }, dataRaw, { ...model.raw }, h.step, h.cell), tg = g && astOf(g); if (tg && steps2(o1, g).d >= 1 && !(pm(tg) === pm(to) && eqN(tg.l, to.l) && eqN(tg.r, to.r))) { const v = evalNode(model, to.r); h = { ...h, why: `<b>Plus and minus.</b> You ${to.op === '-' ? 'subtract' : 'add'} <code>${esc(serOf(to.r))}</code>${typeof v === 'number' ? ` (${nf(v)})` : ''}. Here it must be ${to.op === '-' ? 'added' : 'subtracted'}.` }; lm.hits[0] = h; } } }
        // the step of the library fits only with these numbers (the larger of two): take the step that also fits with other numbers
        let other = null; if (k === 1 && fNew && !h.mates && !h.raw && refSheet.answers[ai] && firmFix({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: { [h.cell]: fNew } }) === false) {
          for (const R of Object.keys(refSheet.cells)) { if (R === h.step) continue; const g = mapFormula(refSheet, dataRaw, { ...model.raw }, R, h.cell); if (!g || (other && steps2(String(model.raw[h.cell]), g).d >= other.d) || !rightAt({ [h.cell]: g }) || firmFix({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: { [h.cell]: g } }) !== true) continue; other = { R, g, d: steps2(String(model.raw[h.cell]), g).d }; }
          if (other) { const d = differs(model.raw[h.cell], other.g, other.R, h.cell); if (d.sure) { fNew = other.g; h.step = other.R; h.why = d.t; h.fix = ''; h.slip = ''; } }
        }
        // added where the larger of the two is needed: the library may talk about "the next step", but the formula shown is MAX
        if (k === 1 && fNew && /^=(MAX|MIN)\(/.test(String(fNew))) { const d = differs(model.raw[h.cell], fNew, whole ? refSheet.answers[ai] : h.step, h.cell); if (/^<b>You added two numbers/.test(d.t)) { h.why = d.t; h.fix = ''; h.slip = ''; } }
        // no formula of the library fits here, but one small change in this very cell does
        if (k === 1 && !fNew && !h.mates) { const hs = helperOf(); if (hs && hs.cell === h.cell) { const { [hs.cell]: _, ...m } = hs.set; fNew = hs.raw; if (Object.keys(m).length) h.mates = m; } }
        // still no formula: one of the steps written in this cell may put the answer right, also with other numbers
        if (k === 1 && !fNew && !h.mates && !h.raw && !h.helper) { let best = null; for (const R of Object.keys(refSheet.cells)) for (const plain of [false, true]) { let g = ''; try { g = mapFormula(refSheet, dataRaw, { ...model.raw }, R, h.cell, plain); } catch (_) { g = ''; } if (!g || String(g).length > 110) continue; const st = { [h.cell]: g }; if (!rightAt(st) || !robust(st) || lucky(st) || !firmCell(ansCell.ref, st) || sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: st }) !== true || firmFix({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set: st }) === false) continue; const d = steps2(String(model.raw[h.cell]), g).d; if (!best || d < best.d) best = { R, g, d }; } if (best) { fNew = best.g; h.step = best.R; } }
        if (/EXP\(\s*-/.test(String(fNew)) && /inside EXP you need a plus/.test(String(h.fix))) h = { ...h, fix: h.fix.replace(/\s*Minus times minus[^.]*inside EXP you need a plus\./, '') };
        // a formula that points to a heading or an empty cell is no help: then the words say what to do
        const wordy = (x, c) => { const had = new Set(refsOf(astOf(String(model.raw[c] || '')) || { k: 'num', v: 0 })); return typeof x === 'string' && x[0] === '=' && refsOf(astOf(x) || { k: 'num', v: 0 }).some((r) => { const b = r.replace(/\$/g, ''); return !had.has(r) && !had.has(b) && model.raw[b] !== undefined && String(model.raw[b]).trim() !== '' && dataRaw[b] !== undefined && typeof model.value(b) === 'string'; }); };
        if (fNew && (wordy(fNew, h.cell) || Object.entries(h.mates || {}).some(([c, x]) => wordy(x, c)))) { fNew = null; h.mates = null; }
        // the helper cell also feeds another answer that is right: leave it alone and write this step in the cell that needs the other number
        if (k === 1 && fNew && !h.mates && String(fNew).length <= 16 && !rowMates({ ...model.raw }, dataRaw, h.cell).length && h.cell !== ansCell.ref && spoilsRight({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, set: { [h.cell]: fNew } })) {
          const RD = { ...model.raw }, down = chainOf(RD, ansCell.ref).filter((c) => c !== h.cell && dataRaw[c] === undefined && refsOf(astOf(String(RD[c])) || { k: 'num' }).some((r) => r.replace(/\$/g, '') === h.cell));
          const D0 = down.length === 1 ? down[0] : '', in1 = D0 && !rowMates(RD, dataRaw, D0).length ? tidy(swapAfter(String(RD[D0]).replace(/\$/g, ''), 'A-Z', `${h.cell}(?!\\d)`, `(${String(fNew).slice(1)})`)) : '', free = in1 && rightAt({ [D0]: in1 }) && !spoilsRight({ raw: RD, data: dataRaw, ref: refSheet, set: { [D0]: in1 } });
          if (free) { const was = h.cell; h = { ...h, cell: D0, step: h.step, helper: true, raw: in1, slip: `<b>${was} belongs to another answer.</b> ${was} holds <code>${esc(String(RD[was]))}</code>. That is right for the other answer that uses it, so leave ${was} as it is. ${D0} needs its own number: <code>${esc(tidy(String(fNew)).slice(1))}</code>.`, why: h.why, fix: '' }; fNew = in1; if (o.length && /^<p>Your answer cell/.test(o[0])) o[0] = D0 === ansCell.ref ? '' : `<p>Your answer cell ${ansCell.ref} builds on ${D0}. The mistake is in ${D0}.</p>`; lm.hits[0] = h; }
        }
        // the helper is right for the cell next to it (E1 is the standard error, F2 is right with 1.96*E1): the factor is missing in the cell that uses it
        if (k === 1 && fNew && !h.mates && !h.raw && !typedAs && h.cell !== ansCell.ref && !rowMates({ ...model.raw }, dataRaw, h.cell).length && spoilsRight({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, set: { [h.cell]: fNew } })) {
          const v = model.value(h.cell), w = new SheetModel({ ...model.raw, [h.cell]: fNew }).value(h.cell), q = +(w / v).toPrecision(10), D0 = chainOf({ ...model.raw }, ansCell.ref).filter((c) => c !== h.cell && dataRaw[c] === undefined && refsOf(astOf(String(model.raw[c])) || { k: 'num' }).some((r) => r.replace(/\$/g, '') === h.cell)), D1 = D0.length === 1 && !rowMates({ ...model.raw }, dataRaw, D0[0]).length ? D0[0] : '';
          const by = D1 && Math.abs(q) !== 1 && String(q).length <= 5 ? (Object.keys(dataRaw).find((c) => given.value(c) === q) || String(q)) : '', seen = by && Object.keys(model.raw).some((c) => c !== D1 && c !== h.cell && String(model.raw[c]).replace(/[\s$]/g, '').includes(`${by}*${h.cell}`)), g = seen && tidy(swapAfter(String(model.raw[D1]).replace(/\$/g, ''), 'A-Z', `${h.cell}(?!\\d)`, `${by}*${h.cell}`));
          if (g && rightAt({ [D1]: g }) && holdsAll({ [D1]: g })) { const was = h.cell; fNew = g; h = { ...h, cell: D1, step: D1 === ansCell.ref ? refSheet.answers[ai] : null, helper: D1 !== ansCell.ref, raw: g, slip: `<b>A factor is missing.</b> ${was} is right, and another cell of yours uses it in the right way. But here you use ${was} alone. You need <code>${esc(`${by}*${was}`)}</code>.` }; lm.hits[0] = h; if (o.length && /^<p>Your answer cell/.test(o[0])) o[0] = D1 === ansCell.ref ? '' : `<p>Your answer cell ${ansCell.ref} builds on ${D1}. The mistake is in ${D1}.</p>`; }
        }
        // the same formula in the other rows has the same mistake, also where the number is right by chance
        if (k > 1 && fNew && !h.raw && !typedAs) { const run = rowMates({ ...model.raw }, dataRaw, h.cell).filter((c) => !(h.mates && h.mates[c])), L = run.length && h.mates ? lockRows([[h.cell, tidy(String(fNew))], ...Object.entries(h.mates).map(([c, x]) => [c, tidy(x)])]) : null; if (L) { const add = Object.fromEntries(run.map((c) => [c, shiftOf(L[h.cell], c.charCodeAt(0) - h.cell.charCodeAt(0), +c.slice(1) - +h.cell.slice(1))])), A = new SheetModel({ ...model.raw, ...fixed, ...h.mates, [h.cell]: L[h.cell], ...add }), B = new SheetModel({ ...model.raw, ...fixed, ...h.mates, [h.cell]: fNew }); if (run.every((c) => { const v = A.value(c); return typeof v === 'number' && modelVals.some((m) => Math.abs(m - v) <= 1e-9 * Math.max(1e-6, Math.abs(m))); }) && Math.abs(A.value(ansCell.ref) - B.value(ansCell.ref)) <= 1e-9 * Math.max(1e-6, Math.abs(B.value(ansCell.ref)))) { fNew = L[h.cell]; h.mates = Object.fromEntries(Object.entries({ ...Object.fromEntries(Object.keys(h.mates).map((c) => [c, L[c]])), ...add }).sort(([x], [y]) => (x[0] === y[0] ? +x.slice(1) - +y.slice(1) : x < y ? -1 : 1))); } } }
        // several mistakes: with all repairs the answer must be right. When it is not, the last repair stands in the wrong cell
        if (k > 1 && i === kAll - 1 && fNew && !typedAs && !rightAt({ ...fixed, ...(h.mates || {}), [h.cell]: fNew })) { const g = dig(ansCell.ref, refSheet.answers[ai], prior); if (globalThis.__XP_NOTRIGHT) globalThis.__XP_NOTRIGHT(h, g); if (g && rightAt({ ...prior, [g.cell]: g.raw })) { h = digHit({ ...h, mates: null }, g); fNew = g.raw; lm.hits[i] = h; } }
        if (k === 1 && fNew && !h.mates && (!h.raw || noop({ [h.cell]: linkFormula(String(fNew), dataRaw, String(model.raw[h.cell]), h.cell) }))) { const g = tame(fNew, h.cell); if (g !== fNew && h.raw) h = { ...h, slip: '' }; fNew = g; }
        if (fNew && h.fix && !typedAs) { const s = storyOf(h.fix, String(fNew)); if (s) h = { ...h, fix: '' }; }
        if (fNew && /\^\([^()]*[−-] ?1\)/.test(strip(h.fix || '')) && /\^/.test(String(fNew)) && !/-\s*1(?![\d.])/.test(String(fNew))) h = { ...h, fix: '', why: String(h.why).replace(/,? and one (?:year|month|period) less is needed(?=\.)/, '') };
        // minus the size of a minus number is just that number
        if (fNew && /-ABS\([A-Z]\d+\)/.test(String(fNew).replace(/\$/g, ''))) { const f1 = tidy(String(fNew).replace(/-ABS\((\$?[A-Z]\$?\d+)\)/g, (m, x) => (model.value(x.replace(/\$/g, '')) < 0 ? `+${x}` : m)).replace(/=\+/, '=').replace(/\(\+/g, '(')); if (!/-ABS/.test(f1) && rightAt({ ...prior, ...(h.mates || {}), [h.cell]: f1 }) ) { fNew = f1; h = { ...h, slip: '', ...(h.why ? {} : { why: '<b>The minus sign is lost.</b> ABS takes the minus away. But the question gives a minus number, and the minus belongs there.' }) }; } }
        // the named cell only adds up the cells next to it: with those put right it is right by itself, so those are the mistake
        if (fNew && h.mates && !h.raw && !typedAs) { const ch = Object.keys(h.mates).filter((c) => String(h.mates[c]).replace(/\s/g, '') !== String(model.raw[c]).replace(/\s/g, '')), way = chainOf({ ...model.raw }, h.cell); if (ch.length && ch.every((c) => way.includes(c)) && [{}].every((d) => sameV(new SheetModel({ ...model.raw, ...prior, ...h.mates, ...d }).value(h.cell), new SheetModel({ ...model.raw, ...prior, ...h.mates, [h.cell]: fNew, ...d }).value(h.cell)))) { const c1 = ch[0]; if (i < kAll - 1) fixed[h.cell] = fNew; fNew = h.mates[c1]; h = { ...h, cell: c1, helper: true, mates: ch.length > 1 ? Object.fromEntries(ch.slice(1).map((c) => [c, h.mates[c]])) : null }; lm.hits[i] = h; if (k === 1 && o.length && /^<p>Your answer cell/.test(o[0])) o[0] = `<p>Your answer cell ${ansCell.ref} builds on ${h.cell}. The mistake is in ${h.cell}.</p>`; } }
        // the payoff cell =MAX(...) is fine, the premium is missing in the cell that uses it
        if (k === 1 && fNew && !h.mates && h.cell !== ansCell.ref) { const w = (x) => String(x).replace(/[\s$]/g, ''), r0 = w(model.raw[h.cell]), f0 = w(fNew), D = ansCell.ref; if (/^=MAX\([^()]*\)$/.test(r0) && f0.startsWith(r0) && /^[-+][A-Z]\d+$/.test(f0.slice(r0.length)) && refsOf(astOf(String(model.raw[D])) || { k: 'num' }).some((x) => x.replace(/\$/g, '') === h.cell)) { const f1 = tidy(swapAfter(String(model.raw[D]).replace(/\$/g, ''), 'A-Z', `${h.cell}(?!\\d)`, `(${h.cell}${f0.slice(r0.length)})`)); if (rightAt({ [D]: f1 }) && robust({ [D]: f1 })) { h = { ...h, slip: `${h.cell} is only the payoff, and that is right.`, cell: D, step: refSheet.answers[ai], helper: false, fix: '' }; fNew = f1; lm.hits[0] = h; o.length = 0; } } }
        // a table that starts with the amount of today in the row of year 1: every row is one year behind
        if (k === 1 && fNew && !h.mates && /too few|too short|one (?:year|month|period) (?:less|short)/i.test(strip(h.why))) { const run = rowMates({ ...model.raw }, dataRaw, h.cell).filter((c) => c[0] === h.cell[0] && +c.slice(1) < +h.cell.slice(1)).sort((x, y) => +x.slice(1) - +y.slice(1)), T = run[0], S1 = T && T[0] + (+T.slice(1) - 1), b0 = S1 && String(model.raw[S1] ?? '').replace(/[=$\s]/g, ''); if (run.length >= 3 && new RegExp(`^=\\$?${S1[0]}\\$?${S1.slice(1)}\\*\\(1\\+[^()]*\\)$`).test(String(model.raw[T]).replace(/\s/g, '')) && dataRaw[b0] !== undefined && dataRaw[S1] === undefined && b0) { const f1 = swapAfter(String(model.raw[T]).replace(/\s/g, ''), 'A-Z$', `\\$?${S1[0]}\\$?${S1.slice(1)}(?!\\d)`, b0); if (f1 !== String(model.raw[T]).replace(/\s/g, '') && rightAt({ [S1]: f1 }) && [7, 29].every((q) => { const d = moved(dataRaw, q); return Math.abs(new SheetModel({ ...dataRaw, ...refSheet.cells, ...d }).value(refSheet.answers[ai]) / new SheetModel({ ...model.raw, [S1]: f1, ...d }).value(ansCell.ref) - 1) < 1e-8; })) { h = { ...h, slip: '', cell: S1, step: null, helper: true, fix: '', why: `<b>Your table starts too early.</b> ${S1} holds the amount of today, with no interest yet. But you count this row as the first ${/month/i.test(h.why) ? 'month' : /year/i.test(h.why) ? 'year' : 'period'}. So every row is one step behind, and the last row has interest one time too few.` }; fNew = f1; lm.hits[0] = h; o[0] = `<p>Your answer cell ${ansCell.ref} builds on ${S1}. The mistake is in ${S1}.</p>`; } } }
        // the last test: with all changes the answer is right. When the extra cells spoil it, they go
        if (i === kAll - 1 && fNew && h.mates && !typedAs && !rightAt({ ...prior, ...h.mates, [h.cell]: fNew }) && rightAt({ ...prior, [h.cell]: fNew })) h = { ...h, mates: null };
        // the first cell was right by the look of it: its number does not change, only the cell next to it does
        if (k === 1 && fNew && h.mates && !typedAs && String(model.raw[h.cell])[0] === '=' && (!/[A-Z]\$?\d/.test(String(model.raw[h.cell])) || steps2(String(model.raw[h.cell]), String(fNew)).d <= 1 && /^=[A-Z]\d+\*\d+(?:\.\d+)?$/.test(String(model.raw[h.cell]).replace(/\s/g, '')))) { const A = new SheetModel({ ...model.raw, ...h.mates, [h.cell]: fNew }), ch = Object.keys(h.mates).filter((c) => !sameV(A.value(c), model.value(c))); if (sameV(A.value(h.cell), model.value(h.cell)) && ch.length && rightAt(Object.fromEntries(ch.map((c) => [c, h.mates[c]])))) { const m2 = Object.fromEntries(ch.slice(1).map((c) => [c, h.mates[c]])), was = h.cell; fNew = h.mates[ch[0]]; const d = differs(model.raw[ch[0]], fNew, null, ch[0]); h = { ...h, cell: ch[0], helper: true, mates: ch.length > 1 ? m2 : null, slip: '', why: d.sure && !/works out something else/.test(d.t) ? d.t : h.why, fix: d.sure ? '' : h.fix }; lm.hits[0] = h; if (o.length && /^<p>Your answer cell/.test(o[0])) o[0] = `<p>Your answer cell ${ansCell.ref} builds on ${h.cell}. The mistake is in ${h.cell}.</p>`; } }
        // the new formula makes another step of this cell (the total so far where the new buyers of one year stand): write the step itself, in every cell with this mistake
        if (fNew && !h.helper && !whole && !typedAs && h.step && refSheet.cells[h.step]) { const w = new SheetModel({ ...model.raw, ...prior, ...(h.mates || {}), [h.cell]: fNew }).value(h.cell), r = mainStepVal(h.step);
          if (typeof w === 'number' && typeof r === 'number' && !sameV(w, r) && Object.keys(refSheet.cells).some((R) => R !== h.step && refName(R) !== refName(h.step) && mainStepVal(R) !== 0 && sameV(mainStepVal(R), w))) {
            const over = h.over && typeof h.over === 'object' ? h.over : { [h.step]: h.wrong }, X = new SheetModel({ ...dataRaw, ...refSheet.cells, ...over }), at = (R) => { try { return X.value(R); } catch (_) { return NaN; } }, set1 = {}; let R1 = { ...model.raw, ...prior };
            for (const R of Object.keys(refSheet.cells)) { const v = at(R); if (typeof v !== 'number' || sameV(v, mainStepVal(R))) continue; const c = chainOf({ ...model.raw }, ansCell.ref).find((q) => dataRaw[q] === undefined && !(q in set1) && !KEEP.has(q) && sameV(model.value(q), v)), g = c && mapFormula(refSheet, dataRaw, R1, R, c); if (!g) continue; set1[c] = g; R1 = { ...R1, [c]: g }; }
            const ks = Object.keys(set1), good = ks.length && ks.length < 6 && set1[h.cell] && rightAt({ ...prior, ...set1 }); if (globalThis.__XP_STEPMIS) globalThis.__XP_STEPMIS(h.id, h.cell, fNew, w, r, good ? set1 : null);
            if (good) { const { [h.cell]: f1, ...m } = set1; fNew = f1; h = { ...h, mates: Object.keys(m).length ? m : null }; lm.hits[i] = h; } } }
        // the last look: is another cell the real place, and is there a shorter formula?
        const goTo = (c, f, more = {}) => { h = { ...h, cell: c, step: null, helper: true, raw: f, mates: null, cells: [], slip: '', ...more }; fNew = f; lm.hits[i] = h; if (k === 1) { if (o.length && /^<p>Your answer cell/.test(o[0])) o.shift(); if (c !== ansCell.ref) o.unshift(`<p>Your answer cell ${ansCell.ref} builds on ${c}. The mistake is in ${c}.</p>`); } };
        if (globalThis.__XP_LASTLOG) globalThis.__XP_LASTLOG('in', h.cell, String(fNew), JSON.stringify(h.mates), clock() - born);
        if (globalThis.__XP_LAST !== 0 && !typedAs && !lateBy(3500)) {
          // a long formula, or no formula at all: one short repair of an earlier helper cell is better
          if (k === 1 && !h.helper && (!fNew || String(fNew).replace(/[\s$]/g, '').length > 40)) { const g = dig(ansCell.ref, refSheet.answers[ai], {}, '', 1700); if (globalThis.__XP_LASTLOG) globalThis.__XP_LASTLOG('dig', g); if (g && g.cell !== h.cell && chainOf({ ...model.raw }, h.cell).includes(g.cell) && g.raw.length <= 25 && (g.lax ? /^=[A-Z]\d+$/.test(g.raw) && rightAt({ [g.cell]: g.raw }) : proven({ [g.cell]: g.raw }))) { const d = differs(model.raw[g.cell], g.raw, null, g.cell); goTo(g.cell, g.raw, { why: `${h.why}${d.sure && !/works out something else|this is another number/i.test(d.t) ? ` ${d.t}` : ''}`, fix: '' }); } }
          if (k === 1 && !h.mates) { const m = opMove(h, fNew); if (m) goTo(m.cell, m.raw); }
          if (fNew && (!h.mates || !lockRows([[h.cell, tidy(String(fNew))], ...Object.entries(h.mates)]))) { const pr = { ...prior, ...(h.mates || {}) }, ok = (g) => g !== fNew && (i < kAll - 1 || rightAt({ ...pr, [h.cell]: g })) && !noop({ [h.cell]: g }), g1 = foldOwn(fNew, h.cell, pr), g2 = h.mates ? g1 : shortPair(g1, h.cell, pr, h.fix), g = ok(g2) ? g2 : ok(g1) ? g1 : ''; if (g && !(h.fix && storyOf(h.fix, g) && !storyOf(h.fix, String(fNew)))) { if (globalThis.__XP_LASTLOG) globalThis.__XP_LASTLOG('short', h.cell, fNew, g); fNew = g; } }
          const z = fNew && !h.mates && !h.slip && !/^You (?:\w+ )?(?:added|subtracted|divided|multiplied|took|split|turned|counted|discounted|grew|let|used half)\b/i.test(strip(h.why)) ? tailOf(h.cell, fNew) : ''; if (z) { if (globalThis.__XP_LASTLOG) globalThis.__XP_LASTLOG('tail', h.cell, z, strip(h.why)); h = { ...h, slip: `The part <code>${esc(z)}</code> at the end of your formula is too much. Leave it out.` }; }
        }
        const set = fNew ? { [h.cell]: fNew } : null;
        if (!fNew && k === 1) noForm = true;
        if (h.mates) Object.assign(fixed, h.mates);
        if (set) Object.assign(fixed, set);
        o.push(stepCard(k === 1 ? 'Where it goes wrong:' : `Mistake ${i + 1} of ${kAll}:`, h.cell, [h.slipLast ? `${h.why}${h.slip ? ` ${h.slip}` : ''}` : `${h.slip ? `${h.slip} ` : ''}${h.why}${h.fix ? ` <b>To fix it:</b> ${h.fix}` : ''}`], h.helper ? '' : refSheet.names && refSheet.names[whole ? refSheet.answers[ai] : h.step], set, prior, h.mates || null));
      });
      // no formula in this cell puts the answer right: then the mistake sits elsewhere. Try the next known mistake, or a repair of another cell
      if (noForm && !typedAs && globalThis.__XP_BAN !== 0 && (!BAN || BAN.size < 3) && !lateBy(1700)) { const old = BAN; let g = ''; BAN = new Set([...(old || []), lm.hits[0].src || lm.hits[0].id]); try { g = explainSheet0(ex, ai, model, typed, dataRaw, refSheet0); } catch (er) { if (globalThis.__XP_DEBUG) throw er; } finally { BAN = old; } const at = (strip(g).match(/Where it goes wrong: cell ([A-Z]\d+)/) || [])[1], was = lm.hits[0].cell, dx = (g.match(/data-dx="([^"]*)/) || [, ''])[1]; if (at && /Type this formula/.test(g) && ((/^lib1/.test(dx) && at !== was && chainOf({ ...model.raw }, at).includes(was)) || (at === was && dx === 'fix1:wrongcell') || (/^(?:lib|root)1/.test(dx) && at !== was && String(model.raw[at]).replace(/[=$\s]/g, '') === was))) return g; }
      if (k === 1 && lm.hits[0].cell === ansCell.ref) { const no = lm.hits.flatMap((h) => [h.cell, ...(h.cells || []).map((x) => x.cell), ...Object.keys(h.mates || {})]), rc2 = rightCells().find((c) => !chainOf({ ...model.raw }, c).concat(c).some((x) => no.includes(x)) && firmCell(c)); if (rc2) o.push(`<p>Your cell ${rc2} already shows the right number, ${nf(model.value(rc2))}. You can also give ${rc2} as your answer.</p>`); }
      o.push(pathHtml(lm.hits.flatMap((h) => [h.cell, ...Object.keys(h.mates || {})])));
      o.push(`<p class="xp-check">✓ Your number${k > 1 ? 's match' : ' matches'} exactly ${k > 1 ? 'these known mistakes' : 'this known mistake'}${typedAs ? '' : ', also when I change the numbers of the question a little'}.</p>`);
      return `<div class="xp" data-dx="lib${k}:${lm.hits.map((h) => h.id || 'x').join('+')}"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${o.join('')}<p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
    }
  }
  if (ansCell && refSheet && !hit(ansCell.v, myCp) && !typedAs && globalThis.__XP_MODE !== 'diag' && !(refSheet.lib && refSheet.lib.length)) { const cc = copyCell(); if (cc && (cc.like || cc.own)) return copyHtml(cc); }
  if (ptr) {
    const R = Object.keys(refSheet.cells).find((c) => { try { return sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ptr.cell, set: { [ptr.cell]: ptr.raw }, step: c }) === true; } catch (_) { return false; } }), nm = R && refSheet.names ? refSheet.names[R] : '';
    const txt = `<b>Wrong cell.</b> You used ${nameCell(ptr.was)}. This place needs ${nameCell(ptr.now)}. That cell is on your sheet already.`;
    return `<div class="xp" data-dx="root1:pointer"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${ptr.cell !== ansCell.ref ? `<p>Your answer cell ${ansCell.ref} builds on ${ptr.cell}. The mistake is in ${ptr.cell}.</p>` : ''}${stepCard('Where it goes wrong:', ptr.cell, [txt], nm, { [ptr.cell]: ptr.raw }, null, null)}${pathHtml([ptr.cell])}<p class="xp-check">✓ I tried this on your own sheet. With this change, ${ansCell.ref} gives the right answer.</p><p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
  }
  if (rowFix) {
    const { from, to, own } = rowFix, dr = to[0] === from[0] ? +to.slice(1) - +from.slice(1) : 0, dc = to.slice(1) === from.slice(1) ? to.charCodeAt(0) - from.charCodeAt(0) : 0, far = Math.abs(dr || dc), w = dr ? `${far} ${far === 1 ? 'row' : 'rows'} ${dr > 0 ? 'down' : 'up'}` : dc ? `${far} ${far === 1 ? 'column' : 'columns'} to the ${dc > 0 ? 'right' : 'left'}` : '';
    const nmA = refSheet.names && refSheet.names[refSheet.answers[ai]], st = showsStep(from, refSheet.answers[ai]), yr = dr && /year/i.test(String(nmA) + a.label) ? ' Check how your table starts: with year 0 or with year 1.' : '';
    const what = own ? `${nameCell(from)} is a number of the question. Nothing is worked out there yet.` : `Your answer cell ${ansCell.ref} points to ${from}, which shows ${nf(model.value(from))}.${st ? ` That is the ${esc(refName(st))}.` : ''}`;
    const txt = `<b>Wrong ${dr ? 'row' : dc ? 'column' : 'cell'}.</b> ${what} The number the question asks for is ${w ? `${w}, ` : ''}in your cell ${to}: ${nf(model.value(to))}.${yr}`;
    const card = own ? `<div class="xp-bad"><b>Where it goes wrong:</b> cell <b>${from}</b><p class="xp-what"><b>What is wrong:</b> ${txt}</p><p class="xp-how"><b>How to fix it, step by step:</b></p><ol class="xp-steps"><li>Look at cell ${to} in your sheet. It shows ${nf(model.value(to))}.</li>${nmA ? `<li>${afterThe(String(nmA).split(':')[0]) ? `This is the <b>${esc(lowName(String(nmA).split(':')[0]))}</b>` : `It is the step <b>${esc(String(nmA).split(':')[0])}</b>`}.</li>` : ''}<li>Give ${to} as your answer, not ${from}.</li></ol></div>` : stepCard('Where it goes wrong:', ansCell.ref, [txt], nmA, { [ansCell.ref]: `=${to}` }, null, null);
    return `<div class="xp" data-dx="root1:row"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${card}${pathHtml(own ? [] : [ansCell.ref])}<p class="xp-check">✓ I checked your own sheet: ${to} gives the right answer.</p><p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
  }
  if (ansCell && !hit(ansCell.v, myCp)) {
    const targets = relevant.filter((c) => c !== myCp).map((c) => ({ value: c.value, tol: c.tol, exact: c.exact, text: c.ans !== undefined ? `“${esc(ex.answers[c.ans].label)}”` : short(c.st.t, 70), strong: (c.exact !== undefined || (c.sd || 0) >= 4) && !givenNums.some((g) => near(g, c.value, c.tol)) && Math.abs(c.value) > 1e-9 }));
    try { rep = findFixes(makeCx({ raw: { ...model.raw }, data: dataRaw, ansRef: ansCell.ref, a, targets, soft, text: strip((ex.text || '') + ' ' + ex.steps.map((st) => st.t).join(' ')), stepNames })); } catch (_) { rep = null; }
  }
  if (rep && rep.fixes && rep.fixes.some((f) => KEEP.has(f.ref))) rep = null;
  const fixCard = (fs, title) => {
    const f = fs[0], set = {}; [...fs].sort((x, y) => rep.fixes.indexOf(x) - rep.fixes.indexOf(y)).forEach((q) => Object.assign(set, q.set || { [q.ref]: q.raw })); // in the order they were found: the last one holds both changes
    return stepCard(title, f.ref, fs.map((q) => q.say()), '', set);
  };
  // a repair that makes the answer right but leaves an earlier cell different from every step of the model
  // is likely a lucky match; then the line-up with the model solution gets the first word
  const safeFormula = () => {
    try {
      if (!refSheet || !refSheet.answers || !refSheet.answers[ai]) return null;
      if (Object.keys(dataRaw).some((c) => String(model.raw[c] ?? '') !== String(dataRaw[c]))) return null;
      const cells = refSheet.cells, seen = new Set();
      const inl = (q, d) => { if (d > 8) throw 0; if (q.k === 'ref') { const R = q.v.replace(/\$/g, ''); if (cells[R] !== undefined && dataRaw[R] === undefined) { if (seen.has(R) && d > 8) throw 0; const t = astOf(String(cells[R])); if (!t) throw 0; return inl(t, d + 1); } return q; } if (q.k === 'range') { if (refsOf(q).some((R) => cells[R] !== undefined && dataRaw[R] === undefined)) throw 0; return q; } return q.k === 'bin' ? { ...q, l: inl(q.l, d), r: inl(q.r, d) } : q.k === 'neg' || q.k === 'pct' ? { ...q, e: inl(q.e, d) } : q.k === 'fn' ? { ...q, args: q.args.map((x) => inl(x, d)) } : q; };
      const root = astOf(String(cells[refSheet.answers[ai]])); if (!root) return null;
      const raw2 = tidy('=' + serOf(inl(root, 0)));
      if (raw2.length > 110) return null;
      const v = new SheetModel({ ...dataRaw, [ansCell.ref]: raw2 }).value(ansCell.ref);
      if (typeof v !== 'number' || !hit(v, myCp) && !close(v, a.value)) return null;
      const t2 = astOf(raw2), S2 = new SheetModel({ ...dataRaw });
      return { raw: raw2, v, num: t2 ? numText(t2, { ev: () => NaN, num: (c) => S2.value(c) }) : raw2 };
    } catch (_) { return null; }
  };
  const movedNote = (pd) => `<b>The mistake sits in your helper cell ${pd.cell}.</b> ${pd.from} uses ${pd.cell}, so fix it at the source: then every cell that uses ${pd.cell} is right too.`;
  if (rep && rep.done && rep.fixes.length && globalThis.__XP_ROBUST !== 0) { const set = {}; rep.fixes.forEach((f) => Object.assign(set, f.set || { [f.ref]: f.raw })); if (!robust(set) || zeroLuck(set) || (rep.fixes.some((f) => !['typo', 'pct', 'round', 'npv0', 'brackets', 'dropr', 'dropl', 'unwrap', 'type'].includes(f.kind)) && lucky(set))) rep = null; }
    if (rep && rep.done && rep.fixes.length === 1 && (!rep.fixes[0].set || (Object.keys(rep.fixes[0].set).length === 1 && rep.fixes[0].set[rep.fixes[0].ref] !== undefined))) { const f = rep.fixes[0], pd = pushDown(f.ref, f.set ? f.set[f.ref] : f.raw); if (pd) { const say0 = f.say; rep.fixes = [{ ...f, ref: pd.cell, raw: pd.raw, set: { [pd.cell]: pd.raw }, say: () => `${movedNote(pd)} ${say0()}` }]; } }
  // rooms − (rooms − protected) is just protected: the formula gave the other part
  if (rep && rep.done && rep.fixes.length === 1 && rep.fixes[0].kind === 'rsub' && (!rep.fixes[0].set || Object.keys(rep.fixes[0].set).length === 1)) { const f = rep.fixes[0], n = astOf(String(f.set ? f.set[f.ref] : f.raw)); if (n && n.k === 'bin' && n.op === '-' && n.r.k === 'bin' && n.r.op === '-' && serOf(n.l) === serOf(n.r.l)) { const X = serOf(n.r.r), P = serOf(n.l); rep.fixes = [{ ...f, raw: `=${X}`, set: { [f.ref]: `=${X}` }, kind: 'other', say: () => `<b>This is the other part.</b> You take <code>${esc(X)}</code> away from ${n.l.k === 'ref' ? nameCell(P) : `<code>${esc(P)}</code>`}. That gives what is left over. This answer asks for <code>${esc(X)}</code> itself, so do not subtract it.` }]; } }
  if (rep && rep.done && refSheet && rep.fixes.length === 1 && rep.fixes[0].kind === 'rsub' && String(rep.fixes[0].raw || '').length > 25) rep = null;
  let al = null, alTried = false;
  const tryAlign = () => { if (alTried) return al; alTried = true; if (refSheet && ansCell && !hit(ansCell.v, myCp)) { try { al = alignFix({ raw: { ...model.raw }, data: dataRaw, ansRef: ansCell.ref, ai, a, ref: refSheet, cx }); } catch (_) { al = null; } if (al && al.fixes.some((f) => KEEP.has(f.cell))) al = null; if (al && al.fixes.length && globalThis.__XP_ROBUST !== 0) { const aset = {}; al.fixes.forEach((f) => Object.assign(aset, f.extraRaw || {}, { [f.cell]: f.newRaw })); if (!robust(aset) || zeroLuck(aset) || (!al.fixes.some((f) => f.extraRaw && Object.keys(f.extraRaw).length) && lucky(aset))) al = null; } if (al && al.fixes.length) al.fixes = al.fixes.map((f) => { if (f.extraRaw && Object.keys(f.extraRaw).length) return f; const pd = pushDown(f.cell, f.newRaw); return pd ? { ...f, cell: pd.cell, newRaw: pd.raw, text: `${movedNote(pd)} ${f.text}` } : f; }); if (al && al.fixes.length === 1 && al.fixes[0].kind === 'method' && globalThis.__XP_LOCAL !== 0) al.fixes = [localSlip(al.fixes[0]) || al.fixes[0]];
    if (al) al.fixes = al.fixes.map((f) => { const V = '<b>A different method than this step needs.</b>'; if (!String(f.text).includes(V)) return f; const d = differs(model.raw[f.cell], f.newRaw, null, f.cell), w = tell(model.raw[f.cell]); return { ...f, text: d.sure && d.t ? d.t : f.text.replace(V, `<b>This formula works out something else.</b>${w ? ` ${w}` : ''}`) }; }); } return al; };
  // "a different method" says little. Often the student's own formula is one small slip away from what this step
  // needs (a power one too low, a lost bracket, a wrong sign): look for that slip with the cell's model value as target
  function localSlip(f) {

    if (f.extraRaw && Object.keys(f.extraRaw).length) return null;
    let target; try { target = new SheetModel({ ...model.raw, [f.cell]: f.newRaw }).value(f.cell); } catch (_) { return null; }
    if (typeof target !== 'number' || !isFinite(target)) return null;
    let r2; try { r2 = findFixes(makeCx({ raw: { ...model.raw }, data: dataRaw, ansRef: f.cell, a: { value: target, kind: 'num' }, targets: [], soft, text: '', stepNames })); } catch (_) { return null; }
    if (!r2 || !r2.done || r2.fixes.length !== 1) return null;
    const g = r2.fixes[0], set = g.set || { [g.ref]: g.raw };
    if (Object.keys(set).length !== 1 || set[f.cell] === undefined) return null;
    if (!rightAt(set) || !robust(set)) return null;
    return { ...f, newRaw: set[f.cell], kind: g.kind || 'slip', text: g.say() };
  }
  // 4b2. the cell where it starts, found by putting the model's steps into the sheet one cell at a time (js/rootcause.js).
  // A small slip in that same cell (sign, bracket, ...) keeps its own text; anything else is told from this cell.
  const FIRM = ['brackets', 'sign', 'pct', 'typo', 'order', 'type', 'unwrap', 'round', 'swap', 'dropr', 'dropl', 'op', 'range', 'offby1', 'minus1'];
  const oneCard = (kind, x, why, ok = '') => `<div class="xp" data-dx="root1:${kind}"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${x.cell !== ansCell.ref ? `<p>Your answer cell ${ansCell.ref} builds on ${x.cell}. The mistake is in ${x.cell}.</p>` : ''}${stepCard('Where it goes wrong:', x.cell, [why], x.step && refSheet.names ? refSheet.names[x.step] : '', { [x.cell]: x.raw }, null, x.mates || null)}${pathHtml([x.cell, ...Object.keys(x.mates || {})])}<p class="xp-check">✓ I tried this on your own sheet. With ${x.mates ? 'these changes' : 'this change'}, ${ansCell.ref} gives the right answer.</p>${ok}<p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
  const rootHtml = () => {
    { const rs = refSheet && ansCell && !typedAs ? rangeSlip() : null; if (rs) return oneCard('range', { ...rs, step: rs.cell === ansCell.ref ? refSheet.answers[ai] : null }, rs.text); }
    { const ws = refSheet && ansCell ? swapTyped() : null; if (ws) return oneCard('swap', ws, ws.text); }
    let rc = rootOf(); if (!rc) return '';
    // a typed number that is the same as the cell is no mistake of its own: with the other repairs alone the answer is right too
    if (!rc.group && rc.fixes.length > 1) { const keep = rc.fixes.filter((f) => { const r = String(model.raw[f.cell]), { [f.cell]: _, ...m } = rc.set; return !(r[0] === '=' && Object.keys(m).length && rightAt(m) && typedOnly(r, f.raw)); }); if (keep.length && keep.length < rc.fixes.length) rc = { ...rc, fixes: keep, two: keep.length > 1, set: Object.fromEntries(Object.entries(rc.set).filter(([c]) => keep.some((f) => f.cell === c))) }; }
    if (!rc.group && rc.fixes.length === 1 && !rowMates({ ...model.raw }, dataRaw, rc.fixes[0].cell).length) { const x = rc.fixes[0], g = dig(x.cell, x.step || (x.cell === ansCell.ref ? refSheet.answers[ai] : 'none'), {}, x.raw); if (g && !g.lax && digBetter(g, x.cell, x.raw) && !farOff(g, x.raw) && differs(model.raw[g.cell], g.raw, null, g.cell).sure && !/works out something else|this is another number/i.test(differs(model.raw[g.cell], g.raw, null, g.cell).t)) { if (globalThis.__XP_PAIRLOG) globalThis.__XP_PAIRLOG('rdig', { ...g, set: 0 }, x); rc = { isStep: {}, set: { [g.cell]: g.raw }, fixes: [{ cell: g.cell, step: null, raw: g.raw }], helper: true }; } }
    if (!rc.group && !rc.helper) { const vague = (f) => { const d = differs(model.raw[f.cell], f.raw, f.step, f.cell); return !d.sure || /Two parts are wrong|works out something else|this is another number/i.test(d.t); }; if (rc.fixes.some(vague)) { const okD = (r0, f0, c) => { const d = differs(r0, f0, null, c); return d.sure && !/works out something else|Two parts are wrong|One part is wrong(?!\.<\/b> You wrote <code>\d)|this is another number/i.test(d.t); }, X = rc.fixes[rc.fixes.length - 1].cell, q0 = pairFor(X, 300, 1700), q = q0 && okD(model.raw[q0.H], q0.fH, q0.H) && (okD(model.raw[q0.X], q0.fX, q0.X) || (rc.fixes.length > 1 && rc.fixes.every(vague))) ? q0 : null; if (q0 && !q && globalThis.__XP_PAIRLOG) globalThis.__XP_PAIRLOG('no', q0, differs(model.raw[q0.H], q0.fH, null, q0.H), differs(model.raw[q0.X], q0.fX, null, q0.X)); if (q) { const A = new SheetModel({ ...model.raw, [q.H]: q.fH, [q.X]: q.fX }), st = (c) => { const v = A.value(c); return Object.keys(refSheet.cells).find((R) => sameV(mainStepVal(R), v) && v !== 0) || null; }; rc = { isStep: {}, two: true, set: { [q.H]: q.fH, [q.X]: q.fX }, fixes: [{ cell: q.H, step: st(q.H), raw: q.fH }, { cell: q.X, step: q.X === ansCell.ref ? refSheet.answers[ai] : st(q.X), raw: q.fX }] }; if (globalThis.__XP_PAIRLOG) globalThis.__XP_PAIRLOG('root', q); } } }
    const cellsR = rc.fixes.map((f) => f.cell), holds = (set) => typedFix(set) || sturdy({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref, set }) !== false;
    const upR = chainOf({ ...model.raw }, cellsR[0]);
    if (rep && rep.done && rep.fixes.length && !rc.group) {
      const set = {}; rep.fixes.forEach((f) => Object.assign(set, f.set || { [f.ref]: f.raw }));
      const here = rep.fixes.length === 1 ? cellsR.length === 1 && (rep.fixes[0].ref === cellsR[0] || (upR.includes(rep.fixes[0].ref) && !rc.isStep[rep.fixes[0].ref])) : rep.fixes.every((f) => FIRM.includes(f.kind) && (cellsR.includes(f.ref) || upR.includes(f.ref)));
      // STDEV instead of SQRT(variance): both routes are fine, so keep the text that talks about STDEV itself
      if (rep.fixes.length === 1 && ['typo', 'dropr', 'dropl', 'round'].includes(rep.fixes[0].kind) && (cellsR.includes(rep.fixes[0].ref) || upR.includes(rep.fixes[0].ref) || chainOf({ ...model.raw }, rep.fixes[0].ref).includes(cellsR[0])) && !(rep.fixes[0].ref !== cellsR[0] && !rc.group && cellsR.length === 1 && dirtAfter({ ...model.raw }, set, dataRaw, refSheet, ansCell.ref) > dirtAfter({ ...model.raw }, rc.set, dataRaw, refSheet, ansCell.ref))) return '';
      const longer = rep.fixes.length === 1 && String(set[rep.fixes[0].ref] || '').length > rc.fixes[0].raw.length + (rc.helper ? 0 : 6) && (rc.helper || (cellsR.length === 1 && !FIRM.includes(rep.fixes[0].kind) && String(set[rep.fixes[0].ref] || '').length > String(model.raw[rep.fixes[0].ref]).length + 3)); // 1-(1-B5) is just B5
      if (here && !longer && (holds(set) || /^=\s*STDEV/i.test(String(model.raw[cellsR[0]] || '')))) return '';
    }
    // two cells written wholly anew, each with the work of another cell: the numbers come out right, but it tells nothing about the mistake
    if (rc.two && !rc.group && rc.fixes.length === 2 && rc.fixes.every((f) => { const z = steps2(String(model.raw[f.cell]), f.raw); return z.d >= 6 && z.rel > 0.45; }) && rc.fixes.some((f) => /Two parts are wrong|works out something else/.test(differs(model.raw[f.cell], f.raw, f.step, f.cell).t))) return '';
    let line = null; if (cellsR.length === 1) { const q = tryAlign(); if (q && q.fixes.length === 1 && q.fixes[0].cell === cellsR[0]) line = q.fixes[0]; }
    const o = [], k = rc.group ? 1 : rc.fixes.length, fixed = {};
    if (k > 1) o.push(`<p>There are <b>${k} mistakes</b> on the way to your answer in ${ansCell.ref}. The answer only comes out right when all of them are fixed.</p>`);
    else if (cellsR[0] !== ansCell.ref) o.push(`<p>Your answer cell ${ansCell.ref} builds on ${cellsR[0]}. The mistake is in ${rc.group ? (cellsR.length > 3 && cellsR.every((c, i) => c === cellsR[0][0] + (+cellsR[0].slice(1) + i)) ? `${cellsR[0]} to ${cellsR[cellsR.length - 1]}` : `${cellsR.slice(0, -1).join(', ')} and ${cellsR[cellsR.length - 1]}`) : cellsR[0]}.</p>`);
    (rc.group ? [rc.fixes[0]] : rc.fixes).forEach((f, i) => {
      const old = model.raw[f.cell], mates = rc.group ? Object.fromEntries(rc.fixes.slice(1).map((g) => [g.cell, g.raw])) : null;
      const sl = rc.group ? null : plainSlip(f.step ? slipFor(f.cell, new SheetModel({ ...dataRaw, ...refSheet.cells }).value(f.step), k > 1 ? f.step : null) : null);
      if (k === 1 && !rc.group && String(model.raw[f.cell] ?? '').trim()[0] !== '=' && f.raw.length > 6) { const w = new SheetModel({ ...model.raw, [f.cell]: f.raw }).value(f.cell), q = [...KEEP].find((c) => c !== f.cell && String(model.raw[c])[0] === '=' && Math.abs(model.value(c) - w) <= 1e-12 * Math.abs(w) && !chainOf({ ...model.raw }, c).includes(f.cell)); const twin = (d) => { try { const X = new SheetModel({ ...model.raw, ...d, [f.cell]: f.raw }); return Math.abs(X.value(f.cell) - X.value(q)) <= 1e-9 * Math.abs(X.value(q)); } catch (_) { return false; } }; if (q && !refsOf(astOf(f.raw)).includes(q) && [moved(dataRaw, 7), moved(dataRaw, 53, true), wide(dataRaw, 101 * 7919), wide(dataRaw, 211 * 7919)].every(twin) && rightAt({ [f.cell]: `=${q}` })) f = { ...f, raw: `=${q}` }; } // the right number stands on the sheet already
      if (k === 1 && !rc.group) { const g = tame(f.raw, f.cell); if (g !== f.raw) f = { ...f, raw: g }; }
      const ok = sl && String(old)[0] === '=' && sl.ref === f.cell && FIRM.includes(sl.kind) && (k > 1 || holds(sl.set)) ? sl : null, dF = differs(old, f.raw, f.step, f.cell);
      const own = line && String(old)[0] === '=' && line.kind !== 'method' && !Object.keys(line.extraRaw || {}).length && line.newRaw.length <= f.raw.length + 6 && steps2(String(old), line.newRaw).d <= steps2(String(old), f.raw).d && holds({ [f.cell]: line.newRaw }) ? line : null;
      const set = { [f.cell]: ok ? ok.raw : own ? own.newRaw : f.raw }, d1 = own && !ok && own.newRaw !== f.raw ? differs(old, tidy(own.newRaw), f.step, f.cell) : null, dd = d1 && d1.sure && (!dF.sure || /^<b>Wrong cell/.test(d1.t)) ? d1 : dF; let d = dd;
      if (i > 0 && d.t) { const A = new SheetModel({ ...model.raw, ...fixed }), [h0, ...tl] = d.t.split(/(?= To get )/); if (tl.length) { let t2 = tl.join(''); Object.keys(fixed).forEach((c) => { t2 = t2.split(`cell ${c} (${nf(model.value(c))})`).join(`cell ${c} (${nf(A.value(c))} after the first fix)`); }); d = { ...d, t: h0 + t2 }; } }
      o.push(stepCard(k === 1 ? 'Where it goes wrong:' : `Mistake ${i + 1} of ${k}:`, f.cell, [ok ? ok.say : d.sure || !line || line.kind === 'method' ? d.t : line.text], refSheet.names && refSheet.names[f.step], set, { ...fixed }, mates));
      Object.assign(fixed, set);
    });
    o.push(pathHtml(cellsR));
    o.push(`<p class="xp-check">✓ I tried this on your own sheet. With ${rc.fixes.length > 1 ? 'these changes' : 'this change'}, ${ansCell.ref} gives the right answer.</p>`);
    return `<div class="xp" data-dx="root${k}:${rc.group ? 'group' : rc.two ? 'two' : 'one'}"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${o.join('')}<p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
  };
  if (ansCell && !hit(ansCell.v, myCp) && globalThis.__XP_MODE !== 'diag') { let h = ''; try { h = rootHtml(); } catch (er) { if (globalThis.__XP_DEBUG) throw er; } if (h) return h; }
  if (rep && rep.done && rep.fixes.length && refSheet && globalThis.__XP_MODE !== 'diag') {
    const set = {}; rep.fixes.forEach((f) => Object.assign(set, f.set || { [f.ref]: f.raw }));
    const dD = dirtAfter({ ...model.raw }, set, dataRaw, refSheet, ansCell.ref);
    const sameRc = rcMemo && !rcMemo.two && JSON.stringify(rcMemo.set) === JSON.stringify(set); // two searches found the very same repair
    if (dD > 0 && !sameRc) {
      const q = tryAlign();
      if (q && q.fixes.length) {
        const aset = {}; q.fixes.forEach((f) => { aset[f.cell] = f.newRaw; });
        if (dirtAfter({ ...model.raw }, aset, dataRaw, refSheet, ansCell.ref) < dD) return alignHtml(q, a, ansCell, refSheet, cells, nameCell, stepCard, pathHtml);
      }
    }
  }
  if (rep && rep.done && rep.fixes.length && !(globalThis.__XP_MODE === 'align' && refSheet)) {
    // times (1 + rate) where divided by (1 - rate) is needed: one idea, not two mistakes
    if (rep.fixes.length === 2 && rep.fixes[0].ref === rep.fixes[1].ref) { const c = rep.fixes[0].ref, set = {}; rep.fixes.forEach((q) => Object.assign(set, q.set || { [q.ref]: q.raw })); const o1 = String(model.raw[c]).replace(/[\s$]/g, ''), n1 = String(set[c] || '').replace(/[\s$]/g, ''), m1 = o1.match(/^=([A-Z]\d+)\*\(1\+([A-Z]\d+)\)$/), v = m1 && model.value(m1[2]);
      if (m1 && n1 === `=${m1[1]}/(1-${m1[2]})` && Object.keys(set).length === 1 && v > 0 && v < 1) { const [A, R] = [nameCell(m1[1]), nameCell(m1[2])]; rep.fixes = [{ ...rep.fixes[0], raw: set[c], set, kind: 'wayback', say: () => `<b>The way back is not plus the same percent.</b> You added ${R} to ${A}. But ${A} is what is left after that percent was taken off a bigger number. The percent belongs to the bigger number, not to ${m1[1]}. So divide by what is left: <code>1-${m1[2]}</code>.` }]; } }
    const fx = rep.fixes, k = fx.length, groups = [];
    fx.forEach((f) => { const g = groups.find((q) => q[0].ref === f.ref); if (g) g.push(f); else groups.push([f]); });
    // the biggest mistake first: a wrong formula or method before a small slip such as a missing minus
    groups.forEach((g) => g.sort((x, y) => sev(y.kind) - sev(x.kind)));
    groups.sort((x, y) => sev(y[0].kind) - sev(x[0].kind));
    const up = groups.filter((g) => g[0].ref !== ansCell.ref).map((g) => g[0].ref);
    if (k === 1) {
      if (up.length) out.push(`<p>Your answer cell ${ansCell.ref} builds on ${up[0]}. The mistake is in ${up[0]}.</p>`);
      out.push(fixCard(groups[0], 'Where it goes wrong:'));
      out.push(`<p class="xp-check">✓ I tried this change on your own sheet. With it, ${ansCell.ref} gives the right answer.</p>`);
    } else {
      out.push(`<p>There are <b>${k} mistakes</b> on the way to your answer in ${ansCell.ref}${groups.length === 1 ? `, both in the same formula` : ''}. Each one changes the result on its own, so the answer only comes out right when all of them are fixed. Take them one at a time.</p>`);
      let no = 0;
      groups.forEach((g) => { out.push(fixCard(g, g.length > 1 ? `Mistakes ${no + 1} and ${no + g.length} of ${k}:` : `Mistake ${no + 1} of ${k}:`)); no += g.length; });
      out.push(`<p class="xp-check">✓ I tried these ${k} changes on your own sheet. With all of them, ${ansCell.ref} gives the right answer.</p>`);
    }
    out.push(pathHtml(groups.map((g) => g[0].ref)));
    return `<div class="xp" data-dx="fix${k}:${fx.map((f) => f.kind).join('+')}"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${out.join('')}<p class="muted small">This check reads the cells of your spreadsheet. It cannot see work done outside the sheet.</p></div>`;
  }
  // 4c. line the cells up with the model solution sheet: find the step that goes wrong and say how
  tryAlign();
  // the answer cell rewritten as a whole, although two cells before it show known mistakes: name those first
  const whole1 = al && al.fixes.length === 1 && al.fixes[0].kind === 'method' && ansCell && al.fixes[0].cell === ansCell.ref;
  if (al && al.fixes.length && !whole1) return alignHtml(al, a, ansCell, refSheet, cells, nameCell, stepCard, pathHtml);
  // three mistakes or more: the known ones that some cells show for sure, each in its own cell. What comes after them is told when they are fixed
  if (ansCell && refSheet && !typedAs && !inTyped && refSheet.lib && refSheet.lib.length && !hit(ansCell.v, myCp) && globalThis.__XP_MODE !== 'diag' && globalThis.__XP_SOME !== 0) { try {
    const q = libMatch({ raw: { ...model.raw }, data: dataRaw, ref: refSheet, ai, ansRef: ansCell.ref }), fx = {}, hs = [];
    for (const h of (q && !q.full && q.hits) || []) { if (h.cell === ansCell.ref || hs.length > 2 || rowMates({ ...model.raw }, dataRaw, h.cell).length || /two mistakes|two things|earlier step/i.test(String(h.why)) || luckyText(h) || [0, 1].includes(model.value(h.cell))) continue; const f = mapFormula(refSheet, dataRaw, { ...model.raw, ...fx }, h.step, h.cell); if (!f || refsOf(astOf(f)).some((c) => c.replace(/\$/g, '') === h.cell) || !sameV(new SheetModel({ ...model.raw, ...fx, [h.cell]: f }).value(h.cell), h.right)) continue; hs.push({ ...h, f, prior: { ...fx } }); fx[h.cell] = f; }
    // all years added first, then the whole sum moved back with one power: the answer cell itself is the step to repair
    if (hs.length === 1 && hs[0].step === refSheet.answers[ai] && !rightAt(fx)) { const r0 = String(model.raw[ansCell.ref]).replace(/[\s$]/g, ''), f = mapFormula(refSheet, dataRaw, { ...model.raw }, hs[0].step, ansCell.ref), pw = r0.match(/^=([A-Z]\d{1,3})\/\(?1[.+][A-Z\d.]+\)?\^(\d+)$/), many = new Set((String(f || '').match(/\^\d+/g) || []));
      if (pw && pw[1] === hs[0].cell && many.size > 1 && rightAt({ [ansCell.ref]: f })) return oneCard('years', { cell: ansCell.ref, raw: f, step: hs[0].step }, `<b>Every year needs its own power.</b> ${nameCell(pw[1])} is the sum of all years. You move this whole sum back by ${pw[2]} years. But only the money of year ${pw[2]} waits ${pw[2]} years. The money of year 1 waits 1 year, the money of year 2 waits 2 years. So divide each year by its own power first, and add after that.`); }
    if (hs.length > (whole1 ? 1 : 0)) { const n = hs.length, all1 = rightAt(fx), later = `Something else is still different. Fix ${n > 1 ? 'these' : 'this'} first, then press Check and Explain again.`;
      return `<div class="xp" data-dx="lib${n}:${hs.map((h) => h.id).join('+')}${all1 ? '' : '-more'}"><h4>Let's find the mistake in "${esc(a.label)}"</h4><p>${all1 ? `There ${n > 1 ? `are <b>${n} mistakes</b>` : 'is <b>one mistake</b>'} on the way to your answer in ${ansCell.ref}.` : `There is more than one mistake on the way to your answer in ${ansCell.ref}. ${n > 1 ? `These ${n} are` : 'This one is'} clear. ${later}`}</p>${hs.map((h, i) => stepCard(n > 1 ? `Mistake ${i + 1}:` : 'Where it goes wrong:', h.cell, [`${h.why}${h.fix ? ` <b>To fix it:</b> ${h.fix}` : ''}`], refSheet.names && refSheet.names[h.step], { [h.cell]: h.f }, h.prior, null)).join('')}${pathHtml(hs.map((h) => h.cell))}<p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`; }
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; } }
  if (whole1) return alignHtml(al, a, ansCell, refSheet, cells, nameCell, stepCard, pathHtml);
  const sure = rep && rep.partial ? fixCard([rep.partial], 'One mistake I am sure about:') + `<p>With this change, ${rep.partial.ref} gives the value of the solution${rep.partial.target && rep.partial.target.text ? ` for: ${rep.partial.target.text}` : ''}. Something later is still different, so read on.</p>` : '';

  // 5. findings for one cell
  const inspect = (cell, isAns) => {
    const notes = [];
    if (typeof cell.v !== 'number') return notes;
    const sgn = relevant.find((c) => hit(-cell.v, c) && Math.abs(cell.v) > 1e-9), pc = relevant.find((c) => hit(cell.v / 100, c)), pc2 = relevant.find((c) => hit(cell.v / 10000, c));
    if (sgn) { notes.push(`The size is right, but the <b>sign</b> is wrong (plus and minus are swapped). ${cell.isF && fnsOf(cell.ast).some((f) => ['PV', 'FV', 'PMT'].includes(f.name)) ? 'Excel\'s PV, FV and PMT give a negative number when the other amount is positive. Put a minus in front of the function, or type the amount you pay as a negative number.' : 'Check which way the money flows, or the order of a subtraction.'}`); return notes; }
    if (pc || pc2) { notes.push(`The number is ${pc ? 100 : '10,000'} times too big. You worked with whole percentages. Type 6% or 0.06, not 6.`); return notes; }
    if (!cell.isF || !cell.ast) return notes;
    const mineFns = fnsOf(cell.ast), mineFin = [...new Set(mineFns.map((f) => f.name).filter((f) => FIN.includes(f)))];
    // the solution step this formula most likely tries to do: first missing step that uses the same function, else the next missing step
    const wantCp = (isAns && finNames(myCp.st.x).some((f) => mineFin.includes(f)) && myCp) || missing.find((c) => finNames(c.st.x).some((f) => mineFin.includes(f))) || (isAns && missing.length <= 1 ? myCp : nextStep);
    const wantFns = finNames(wantCp.st.x);
    const other = mineFin.find((f) => relFns.length && !relFns.includes(f));
    if (other && wantFns.length) notes.push(`You used <b>${other}</b>. ${other} finds ${WHAT[other]}. This step asks for ${WHAT[wantFns[0]]}, so use <b>${wantFns[0]}</b>: <code>${wantFns[0]}(${FUNC_HELP[wantFns[0]]?.[0] || ''})</code>.`);
    else if (wantFns.length && mineFin.includes(wantFns[0])) {
      const wantAst = stepAst(wantCp), wNode = wantAst && fnsOf(wantAst).find((f) => f.name === wantFns[0]), mNode = mineFns.find((f) => f.name === wantFns[0]);
      // only trust the solution's formula if it really gives the step's result on the original data
      const whole = wantAst ? evalNode(given, wantAst) : NaN;
      if (wNode && mNode && typeof whole === 'number' && (near(whole, wantCp.value, wantCp.tol) || near(-whole, wantCp.value, wantCp.tol))) {
        const wa = wNode.args.map((x) => evalNode(given, x)), ma = mNode.args.map((x) => evalNode(model, x));
        const cnt = (nd) => nd.args.slice(1).reduce((s, x) => s + (x.k === 'range' ? refsOf(x).length : 1), 0);
        if (wantFns[0] === 'NPV') {
          if (cnt(mNode) === cnt(wNode) + 1) notes.push('You put the year-0 amount inside NPV. Excel\'s NPV thinks the first number arrives after one year, so everything is discounted one year too much. Keep year 0 outside: <code>=NPV(rate, year 1 to last year) + year 0</code>.');
          else if (typeof ma[0] === 'number' && typeof wa[0] === 'number' && !near(ma[0], wa[0])) notes.push(`<b>rate</b>, the discount rate (the yearly return you require): you have ${num(ma[0])}, but it should be ${num(wa[0])}.${near(ma[0] / wa[0], 100) ? ' Type the percentage as 6% or 0.06, not 6.' : ''}`);
        } else if (wantFns[0] === 'IRR') {
          if (cnt({ args: [0, ...mNode.args.slice(0, 1)] }) === cnt({ args: [0, ...wNode.args.slice(0, 1)] }) - 1) notes.push('The IRR range must also hold the amount you pay at the start (year 0, a negative number). Start the range one cell earlier.');
        } else {
          const r = argNotes(wantFns[0], ma, wa);
          // a helper cell may hold only one part of a step on purpose, so a left-out argument there is not a mistake
          if (isAns ? true : !r.omit && r.diff <= 1) {
            // if the wrong argument is just a pointer to another of the student's cells, the mistake sits in that cell
            const src = r.idx.length === 1 && mNode.args[r.idx[0]] && mNode.args[r.idx[0]].k === 'ref' ? cells[mNode.args[r.idx[0]].v] : null;
            if (src && src.isF && !trusted.has(src.ref)) { notes.source = src; notes.push(`${cell.ref} uses this cell as ${r.notes[0].replace(/^(<b>[^<]*<\/b>), ([^:]*): /, '$1 ($2). Here ')}`); }
            else notes.push(...r.notes);
          }
        }
        // the function call itself is right, so the difference is in what is around it
        const mv = evalNode(model, mNode), wv = evalNode(given, wNode);
        if (!notes.length && typeof mv === 'number' && typeof wv === 'number' && near(mv, wv)) notes.push(`The <code>${wantFns[0]}(…)</code> part of your formula is right. The rest of the formula is different from the solution. Look at what is added, subtracted or multiplied around it.`);
      }
    }
    notes.push(...bracketNotes(cell.raw));
    const lits = []; walk(cell.ast, (nd) => { if (nd.k === 'num') lits.push(nd.v); });
    const rounded = lits.filter((v) => ![0, 1, 2, 12, 100, 365].includes(v)).map((v) => ({ v, c: cps.find((c) => c.value !== 0 && !near(v, c.value, c.tol) && Math.abs(v - c.value) <= 0.02 * Math.abs(c.value)) })).find((x) => x.c);
    if (rounded) notes.push(`You typed ${num(rounded.v)} into the formula. That is a rounded copy of an earlier result (${num(rounded.c.value)}). Click the cell with that result instead, so no decimals are lost.`);
    return notes;
  };

  // 6. the cells that lead to the answer and cannot be confirmed
  const chain = [];
  if (ansCell && ansCell.isF && ansCell.ast) {
    const seen = new Set();
    const visit = (c) => {
      if (seen.has(c.ref)) return; seen.add(c.ref);
      if (c.ast) refsOf(c.ast).map((r) => cells[r]).filter(Boolean).forEach((p) => { if (!isOk(p) && (p.isF || typeof p.v === 'number')) visit(p); });
      chain.push(c); // deepest first
    };
    visit(ansCell);
  } else if (ansCell) chain.push(ansCell);
  const pool = chain.length ? chain : work.filter((c) => c.isF && !isOk(c));
  const errCell = (chain.length ? Object.values(cells).filter((c) => c.err && (chain.some((q) => q.ast && refsOf(q.ast).includes(c.ref)) || c === ansCell)) : Object.values(cells).filter((c) => c.err)).sort(byPos)[0];

  const showCell = (c) => `cell <b>${c.ref}</b>${c.isF ? ` <code>${esc(c.raw)}</code>` : ''}${typeof c.v === 'number' ? ` = ${num(c.v)}` : ''}`;
  const stepBox = (title, cp) => `<div class="xp-next"><b>${title}</b> ${cp.ans !== undefined && cp.j >= 1000 ? esc(ex.answers[cp.ans].label) : cp.st.t}${cp.st.x ? ` <code>${esc(cp.st.x)}</code>` : ''}</div>`;

  if (sure) out.push(sure);
  if (errCell) {
    const e = errCell.err;
    out.push(`<div class="xp-bad"><b>Where it goes wrong:</b> ${showCell(errCell)} shows ${esc(e)}.<ul>${errNotes(errCell, model, cells).map((x) => `<li>${x}</li>`).join('')}${errCell.isF ? bracketNotes(errCell.raw).map((x) => `<li>${x}</li>`).join('') : ''}</ul></div>`);
    const mine = errCell.ast ? fnsOf(errCell.ast).map((f) => f.name) : [];
    const tg = (errCell === ansCell && finNames(myCp.st.x).some((f) => mine.includes(f)) && myCp) || nextStep;
    out.push(stepBox(tg === myCp ? 'How this step should look:' : 'The next step to work out:', tg));
  } else if (!work.length) {
    out.push('<p>There are no calculations in your spreadsheet yet, so I cannot follow your steps.</p><p>Do the calculation in the cells, one step in each cell. Then click your result cell and press <b>← cell</b> next to the answer box. After that, Explain can show which step goes wrong.</p>');
    out.push(stepBox('The first step to work out:', relevant[0] || myCp));
  } else {
    const right = cellFor(myCp);
    const copyOf = ansCell && ansCell.isF && ansCell.ast ? (ansCell.ast.k === 'ref' ? ansCell.ast : (ansCell.ast.k === 'neg' || ansCell.ast.k === 'pct') && ansCell.ast.e && ansCell.ast.e.k === 'ref' ? ansCell.ast.e : null) : null;
    const src0 = copyOf ? cells[copyOf.v] : null;
    const strongCp = (c) => c !== myCp && (c.exact !== undefined || (c.sd || 0) >= 3) && !givenNums.some((g) => near(g, c.value, c.tol));
    const early = ansCell && typeof ansCell.v === 'number' && !ansCell.isGiven && !(ansCell.isF && bracketNotes(ansCell.raw).length) ? relevant.find((c) => c !== myCp && hit(ansCell.v, c)) || cps.find((c) => strongCp(c) && hit(ansCell.v, c)) : null;
    const mis = myValue !== null ? (a.mistakes || []).find((q) => close(myValue, q.value, a.kind) && q.msg) : null;
    const nearMiss = myValue !== null && a.value !== 0 && Math.abs(myValue - a.value) <= 0.01 * Math.abs(a.value);
    if (early) {
      const later = early.j > myCp.j;
      out.push(`<p>Your cell <b>${ansCell.ref}</b> = ${num(ansCell.v)} is the right number for ${early.ans !== undefined ? `"${esc(ex.answers[early.ans].label)}"` : later ? `a later step (${short(early.st.t, 70)})` : `an earlier step (${short(early.st.t, 70)})`}. But this box asks for "${esc(a.label)}", and that is a different number.</p>${early.ans !== undefined ? '<p>Check that each result goes into the right answer box.</p>' : ''}`);
      out.push(stepBox(later || nextStep === myCp ? 'What this box asks for:' : 'The next step to work out:', later ? myCp : nextStep));
    } else if (ansCell && (ansCell.isGiven || (src0 && (src0.isGiven || !src0.isF)))) {
      const g = ansCell.isGiven ? ansCell : src0;
      out.push(`<div class="xp-bad"><b>Where it goes wrong:</b> ${showCell(ansCell)}<ul><li>${ansCell.isGiven ? `This is ${typeof g.v === 'number' && cx && cx.label(g.ref, g.v) ? `the given number “${esc(cx.label(g.ref, g.v))}”` : 'a number from the question'}. Nothing is calculated yet.` : `This cell only copies ${nameCell(g.ref)}. Nothing is calculated yet.`}</li><li>The answer is not one of the given numbers. You have to work it out from them.</li></ul></div>`);
      out.push(stepBox('The first step to work out:', nextStep));
    } else if (nearMiss && !right) {
      const hand = chain.filter((c) => c.isF && c.ast).flatMap((c) => { const o = []; walk(c.ast, (nd) => { if (nd.k === 'num' && !Number.isInteger(nd.v) && !givenNums.some((g) => near(g, nd.v) || near(g, nd.v / 100))) o.push({ c, v: nd.v }); }); return o; }).concat(chain.filter((c) => !c.isF && !c.isGiven && typeof c.v === 'number' && !Number.isInteger(c.v)).map((c) => ({ c, v: c.v })));
      out.push(`<div class="xp-bad"><b>Very close:</b> your answer ${num(myValue)} is less than 1% away from the right one.<ul><li>The method looks right. A difference this small nearly always comes from <b>rounding</b> a number in the middle of the work.</li>${hand.length ? `<li>${hand.slice(0, 3).map((h) => `${num(h.v)} in ${h.c.ref}`).join(', ')} ${hand.length > 1 ? 'are numbers' : 'is a number'} typed by hand. If ${hand.length > 1 ? 'they are' : 'it is'} a rounded result, click the cell with the full result instead.</li>` : ansCell && !ansCell.isF ? '<li>You typed the answer as a number. Do the last step with a formula in the sheet, so that all decimals are kept.</li>' : '<li>Do not type results over by hand. Point to the cell with the result, so that all decimals are kept.</li>'}</ul></div>`);
    } else if (right && !ansCell) out.push(`<p>Your cell <b>${right.ref}</b> already holds the right value (${num(right.v)}). The number in the answer box is different. Press <b>← cell</b> to use the cell, or check how you typed it (decimals, % sign).</p>`);
    else {
      let hitCell = null, notes = [];
      for (const c of pool) { notes = inspect(c, c === ansCell); if (notes.length) { hitCell = c; break; } }
      if (hitCell && notes.source) {
        const user = hitCell; hitCell = notes.source;
        out.push(`<p>Your formula in ${user.ref} is set up the right way. The problem starts one step earlier, in ${hitCell.ref}.</p>`);
        out.push(`<div class="xp-bad"><b>Where it goes wrong:</b> ${showCell(hitCell)}<ul>${notes.map((x) => `<li>${x}</li>`).join('')}</ul></div>`);
      } else if (hitCell) {
        const via = ansCell && hitCell !== ansCell ? `<p>Your answer cell ${ansCell.ref} uses ${hitCell.ref}, and that is where the problem starts.</p>` : '';
        out.push(`${via}<div class="xp-bad"><b>Where it goes wrong:</b> ${showCell(hitCell)}<ul>${notes.map((x) => `<li>${x}</li>`).join('')}</ul></div>`);
      } else if (ansCell && chain.length === 1 && ansCell.isF && refsOf(ansCell.ast).length) {
        out.push(`<div class="xp-bad"><b>Where it goes wrong:</b> ${showCell(ansCell)}<ul><li>The cells this formula points to are fine. So the mistake is in the formula itself.</li><li>${usesNote(ansCell, nameCell)}</li>${mis ? `<li><b>A likely reason:</b> ${mis.msg}</li>` : '<li>I tried many small changes to your formula (signs, brackets, swapped cells, a missing step). None of them gives the right answer. So this is likely a <b>different method</b> than the question needs, or a step is missing. Compare it with the step below, part by part.</li>'}</ul></div>`);
      } else if (ansCell && chain.length > 1) {
        const first = chain[0];
        const okIn = chain.length > 2 ? chain.slice(0, -1).map((c) => c.ref).join(', ') : first.ref;
        const why = !first.isF ? `You typed ${num(first.v)} by hand in <b>${first.ref}</b>. This number is not in the question, and it is not a result in the solution. Where does it come from? If you worked it out yourself, do that with a formula in the sheet. Then I can check it.`
          : `Start with ${showCell(first)}. ${refsOf(first.ast).length ? 'The cells it points to are fine, but its' : 'Its'} result is not a number that the solution reaches. So the first mistake is most likely in this formula.`;
        out.push(`<div class="xp-bad"><b>Where to look:</b> your answer cell ${ansCell.ref} builds on ${okIn}.<ul><li>${why}</li><li>Compare it with the step below. When this cell is right, press Check again. If the answer is still wrong, Explain will point to the next place.</li></ul></div>`);
      } else if (ansCell && !ansCell.isF) {
        out.push(`<div class="xp-bad"><b>Where to look:</b> ${showCell(ansCell)} is a typed number, so I cannot see how you got it.<ul><li>Do the calculation with a formula in the sheet (start with <code>=</code>). Then each step can be checked.</li></ul></div>`);
      } else if (!ansCell) {
        out.push(`<p>I cannot find your answer in the spreadsheet. Click the cell with your result and press <b>← cell</b> next to the answer box, then press Check and Explain again.</p>${pool.length ? `<p>These cells do not match any step of the solution yet: ${pool.slice(0, 4).map((c) => c.ref).join(', ')}.</p>` : ''}`);
      } else {
        out.push(`<div class="xp-bad"><b>Where it goes wrong:</b> ${showCell(ansCell)}<ul><li>This does not match the solution. Compare it with the step below, part by part.</li></ul></div>`);
      }
      // nothing specific found: give one formula that surely works, built from the solution and the question's
      // numbers only (they sit in the same cells on every sheet), so the student can compare it part by part
      const safe = globalThis.__XP_SAFE !== 0 && !hitCell && ansCell && ansCell.isF ? safeFormula() : null;
      if (safe) out.push(`<div class="xp-how"><b>One formula that works for this box:</b><ul><li>Type in cell ${ansCell.ref}: <code>${esc(safe.raw)}</code></li><li>In numbers: <code>${esc(safe.num)}</code></li><li>It gives ${num(safe.v)}. Compare it with your formula, part by part: the first part that differs is where your way goes wrong.</li></ul></div>`);
      if (mis && !(!hitCell && ansCell && chain.length === 1 && ansCell.isF && refsOf(ansCell.ast).length)) out.push(`<p><b>A likely reason:</b> ${mis.msg}</p>`);
      const shares = ansCell && ansCell.ast && finNames(myCp.st.x).some((f) => fnsOf(ansCell.ast).some((q) => q.name === f));
      const tgt = hitCell && hitCell !== ansCell && !notes.source ? nextStep : missing.length <= 1 || shares ? myCp : nextStep;
      out.push(stepBox(tgt === myCp ? 'How this step should look:' : 'The next step to work out:', tgt));
      if (tgt !== myCp && missing.length > 2 && ansCell && chain.length === 1) out.push(`<p class="muted small">Tip: the solution reaches this answer in ${relevant.length} steps. Put each step in its own cell. Then it is easy to see which one goes wrong.</p>`);
    }
  }
  return `<div class="xp" data-dx="${sure ? 'partial' : 'old'}"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${out.join('')}<p class="muted small">${myValue !== null ? `Your answer: ${a.kind === 'pct' ? (myValue * 100).toFixed(2) + '%' : num(myValue)}. ` : ''}This check reads the cells of your spreadsheet. It cannot see work done outside the sheet.</p></div>`;
}

// ---- the step line-up as html ----
function alignHtml(al, a, ansCell, refSheet, cells, nameCell, stepCard, pathHtml) {
  const out = [], fx = al.fixes.slice().sort((x, y) => sev(y.kind) - sev(x.kind)), k = fx.length;
  const good = Object.entries(al.rightSoFar).filter(([c, r]) => c !== ansCell.ref && refSheet.names[r]).sort((x, y) => Object.keys(refSheet.cells).indexOf(x[1]) - Object.keys(refSheet.cells).indexOf(y[1]));
  const nm = (t) => { const s = String(t || ''); const i = s.indexOf(':'); return i > 0 && i < 60 ? s.slice(0, i) : s; };
  const how = (t) => { const s = String(t || ''); const i = s.indexOf(':'); return i > 0 && i < 60 ? s.slice(i + 1).trim() : ''; };
  if (k === 1) {
    if (fx[0].cell !== ansCell.ref) out.push(`<p>Your answer cell ${ansCell.ref} builds on ${fx[0].cell}. The mistake is in ${fx[0].cell}.</p>`);
  } else out.push(`<p>There are <b>${k} mistakes</b> on the way to your answer in ${ansCell.ref}. The biggest one comes first. The answer only comes out right when all of them are fixed.</p>`);
  fx.forEach((f, i) => {
    const step = f.name ? `${esc(nm(f.name))}${how(f.name) ? `: ${esc(how(f.name))}` : ''}` : '';
    out.push(stepCard(k === 1 ? 'Where it goes wrong:' : `Mistake ${i + 1} of ${k}:`, f.cell, [f.text], step, { ...(f.extraRaw || {}), [f.cell]: f.newRaw }));
  });
  out.push(pathHtml(fx.map((f) => f.cell)));
  out.push(`<p class="xp-check">✓ I tried ${k === 1 ? 'this change' : `these ${k} changes`} on your own sheet. With ${k === 1 ? 'it' : 'all of them'}, ${ansCell.ref} gives the right answer.</p>`);
  return `<div class="xp" data-dx="step${k}:${fx.map((f) => f.kind).join('+')}"><h4>Let's find the mistake in "${esc(a.label)}"</h4>${out.join('')}<p class="muted small">This check compares the cells of your spreadsheet with a model solution. It cannot see work done outside the sheet.</p></div>`;
}

// Cell names in an explanation become links: a click selects that cell in the sheet, scrolls to it and makes it
// flash, so the student finds it at once. Works on the finished HTML, so every kind of explanation gets it.
export function linkCells(box, view) {
  if (!box || !view || !view.inputs) return;
  const ok = (r) => !!view.inputs[r];
  const RE = /\$?\b([A-Z])\$?(\d{1,3})\b/g;
  const go = (ref) => {
    const inp = view.inputs[ref]; if (!inp) return;
    try { view.clearRange?.(); } catch (_) {}
    inp.focus({ preventScroll: true });
    inp.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    const td = inp.parentElement; td.classList.remove('xp-flash'); void td.offsetWidth; td.classList.add('xp-flash');
    setTimeout(() => td.classList.remove('xp-flash'), 1800);
  };
  const link = (ref, text) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'xp-cell'; b.dataset.cell = ref; b.textContent = text; b.title = `Show cell ${ref} in the sheet`; return b; };
  const walk = (root) => {
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement.closest('.xp-cell, button, a, summary') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
    const list = []; while (tw.nextNode()) list.push(tw.currentNode);
    list.forEach((tn) => {
      const s = tn.nodeValue; RE.lastIndex = 0; if (!RE.test(s)) return; RE.lastIndex = 0;
      const frag = document.createDocumentFragment(); let at = 0, m, hit = false;
      while ((m = RE.exec(s))) { const ref = m[1] + m[2]; if (!ok(ref)) continue; hit = true; frag.append(s.slice(at, m.index), link(ref, m[0])); at = m.index + m[0].length; }
      if (!hit) return; frag.append(s.slice(at)); tn.replaceWith(frag);
    });
  };
  walk(box);
  box.addEventListener('click', (e) => { const b = e.target.closest('.xp-cell'); if (b && box.contains(b)) { e.preventDefault(); go(b.dataset.cell); } });
}
