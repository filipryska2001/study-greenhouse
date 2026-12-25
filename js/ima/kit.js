// Building blocks for the International Market Analytics questions. No page code here, so it can be tested in Node.
// A question item = { id, kind, title, gen(r) }, where gen gives one version of the question:
//   mc    { q, fig?, o: [{ t, ok, why }], why, hint }                  one right answer
//   calc  { q, table?, label, steps, value, dp, mist, hints }          a number; steps are the model solution
//   calc.sheet = [rows, formulas, short?]: the spreadsheet beside the question. rows = what "Paste the data" fills in ([label, value, ...]
//         from A1 on), formulas = every step in Excel, under the data in column B ({1} = the cell of step 1), short = all in one cell
//   read  { q, table?, fig?, parts: [{ label, o, a, why }], hint }     read an output table, judge every line
//         part.no = { 0: 'text', 2: 'text' }: why option 0 or 2 is wrong (shown when the student picked it)
//   order { q, list, mix, why, hint, slips }                           put the steps in the right order
//         slips = [[a, b, 'text']]: shown when step a stands after step b (it must come before)
//   calc.limits = [low, high, 'text']: shown when the number is outside what is possible
// Optional, without them all stays as it is:
//   step.n      a short name for the result of a step ('mean', 'sum of the squares'), used when a mistake is explained. Default: NOUNS below
//   calc.verdict = (value, text) => 'sentence': what this number means ('0.470 is below 0.50, so ...'). text = the value as it is shown.
//         Shown under the result and after the right answer, never before
//   calc.task   set by cal(..., { tasks: n }): this version asks for something else than version 0 (then SmartPLS only shows the numbers)
//   read.one = 'Is an AVE of {x} high enough?': the question in the mock exam, where only one line is asked. {x} = the line
//   read.parts[].label can start with '#mark ', see vartext.js
import { esc } from '../core.js';
import { place } from './cells.js';
import { unmark } from './vartext.js';

// ---- numbers ----
// a last 5 is rounded up, like at school (0.5475 gives 0.548), although the computer stores it as a bit less
const noMinusZero = (x0, d) => { const x = x0 + Math.sign(x0) * 1e-9; return (+x.toFixed(d) === 0 ? 0 : x).toFixed(d); };
export const f3 = (x) => noMinusZero(x, 3);
export const f2 = (x) => noMinusZero(x, 2);
export const num = (x, d = 4) => String(+(+x).toFixed(d)); // drops zeros at the end
export const minus = (t) => String(t).replace(/(^|[\s(=×÷+,>[])-(?=[\d.])/g, '$1−');

// ---- a tiny calculator for the model steps: + - * / ^ ( ) sqrt. Step results are always worked out from the
// formula the student sees, so the hint, the solution and the answer can never disagree. ----
export function calc(src) {
  const t = String(src).match(/sqrt|\d+\.?\d*|\.\d+|[-+*/^()]/g) || [];
  if (t.join('') !== String(src).replace(/\s+/g, '')) throw new Error('bad formula: ' + src);
  let i = 0;
  const atom = () => {
    const c = t[i++];
    if (c === 'sqrt') return Math.sqrt(atom());
    if (c === '(') { const v = sum(); if (t[i++] !== ')') throw new Error('bracket: ' + src); return v; }
    if (c === '-') return -pow();
    const v = parseFloat(c); if (!isFinite(v)) throw new Error('bad formula: ' + src);
    return v;
  };
  const pow = () => { const b = atom(); if (t[i] === '^') { i++; return Math.pow(b, pow()); } return b; };
  const mul = () => { let v = pow(); while (t[i] === '*' || t[i] === '/') v = t[i++] === '*' ? v * pow() : v / pow(); return v; };
  const sum = () => { let v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; };
  const v = sum(); if (i < t.length) throw new Error('left over: ' + src);
  return v;
}
const nice = (x) => x.replace(/\^2(?!\d)/g, '²').replace(/\*/g, '×').replace(/sqrt/g, '√').replace(/ - /g, ' − ').replace(/(^|\()-/g, '$1−');
// steps: [{ t: what to do, x: formula }]. In a formula, {1} means "the result of step 1".
export function runSteps(steps) {
  const v = [];
  return steps.map((s, i) => {
    v[i] = calc(s.x.replace(/\{(\d)\}/g, (_, k) => `(${v[k - 1].toFixed(12)})`));
    const shown = s.x.replace(/\{(\d)\}/g, (_, k) => (v[k - 1] < 0 ? `(${num(v[k - 1])})` : num(v[k - 1])));
    const open = s.x.replace(/\{(\d)\}/g, (_, k) => `[step ${k}]`);
    return { t: s.t, n: s.n, v: v[i], shown: nice(shown), open: nice(open) };
  });
}

// ---- items ----
const opts = (r, right, wrong, why) => r.shuffle([{ t: right, ok: true, why }, ...wrong.map((w) => (Array.isArray(w) ? { t: w[0], ok: false, why: w[1] } : { t: w, ok: false, why: '' }))]);
// multiple choice. wrong = [[text, why it is wrong], ...]
export const mc = (id, q, right, wrong, why, hint) => ({ id, kind: 'mc', title: q, gen: (r) => ({ kind: 'mc', q, why, hint, o: opts(r, right, wrong, why) }) });
// multiple choice with new numbers or a new story each time: make(r) gives { q, right, wrong, why, hint, fig, table }
// own = make(r, version) has its own story for every version, see variations.js
export const mcg = (id, title, make, own) => ({ id, kind: 'mc', title, fresh: true, own, gen: (r, v = 0) => { const m = make(r, v); return { kind: 'mc', q: m.q, fig: m.fig, table: m.table, why: m.why, hint: m.hint, o: opts(r, m.right, m.wrong, m.why) }; } });
// the steps as Excel formulas with their cells: [{ cell: 'B2', f: '=AVERAGE(B1:E1)' }, ...]
const excel = ([rows, fs]) => { const at = (k) => `B${rows.length + k}`; return fs.map((f, i) => ({ cell: at(i + 1), f: f.replace(/\{(\d)\}/g, (_, k) => at(+k)) })); };
// the short name (step.n) of every step, where the unit file has none. The steps of another task (k > 0) have their own names
const NOUNS = {
  '3-sd': ['mean', 'sum of the squared distances', 'variance', 'standard deviation'],
  '3-z': ['distance from the mean', 'z-value'],
  '4-t': ['t-value'],
  '5-predict': ['trust part', 'quality part', 'expected loyalty'],
  '5-residcalc': ['value from the line', 'residual'],
  '5-adjr2': ['unexplained part', 'penalty', 'unexplained part after the penalty', 'adjusted R²'],
  '5-vif': ['tolerance', 'VIF'],
  '6-explained': ['explained share', 'explained variance in percent'],
  '6-comm': ['square of the first loading', 'square of the second loading', 'square of the third loading', 'communality'],
  '7-inverse': ['result of the division', 'number of people'],
  '8-indrel': ['explained share'],
  '8-ave': ['sum of the squared loadings', 'AVE'],
  '8-cr': ['squared sum of the loadings', 'sum of the errors', 'composite reliability'],
  '8-alpha': ['sum of the variances', 'result of the bracket', 'alpha value'],
  '8-htmtcalc': ['product of the "inside" numbers', 'root of the "inside" numbers', 'HTMT value'],
  '8-flroot': ['square root of the AVE'],
  '9-t': ['t-value'],
  '10-total': ['indirect effect', 'total effect'],
  '10-f2': ['fall in R²', 'unexplained part', 'f² value'],
  '11-indirect': ['indirect effect'],
  '11-vaf': ['indirect effect', 'total effect', 'share of the indirect effect'],
  '11-simple': ['effect of satisfaction'],
  '12-perf': ['distance from the lowest answer', 'length of the scale', 'performance score'],
  '13-scope': ['scope', 'effect size d'],
};
// a small calculation. make(r) gives { q, table, sheet, label, steps, dp, up, pct, mist: [[value, message]], hints: [start, what is what] }
// Numbers where a typical mistake gives (almost) the right answer are thrown away, so a wrong method never counts as right.
// tasks: n = the last n of the 11 versions ask for something else with the same idea. There make(r, k) gets k = 1 ... n, otherwise k = 0
const VERSIONS = 11;
export const cal = (id, title, make, { tasks = 0 } = {}) => ({ id, kind: 'calc', title, fresh: true, tasks, gen: (r, v = 0) => {
  const k = Math.max(0, v - (VERSIONS - 1 - tasks)); let q;
  for (let i = 0; i < 60; i++) {
    const m = make(r, k), steps = runSteps(m.steps.map((x, j) => (x.n || k || !NOUNS[id]?.[j] ? x : { ...x, n: NOUNS[id][j] }))), end = steps[steps.length - 1].v;
    q = { kind: 'calc', dp: 3, ...m, xl: excel(m.sheet), steps, value: m.up ? Math.ceil(end - 1e-9) : end };
    if (Math.abs(q.value) >= 0.02 && q.mist.every(([v]) => !near(v, q.value, q.dp) && !near(+v.toFixed(q.dp), q.value, q.dp))) break;
  }
  if (k) q.task = k;
  if (typeof q.verdict === 'function') q.verdict = q.verdict(q.value, fmt(q));
  return q; } });
export const read = (id, title, make, own) => ({ id, kind: 'read', title, fresh: true, own, gen: (r, v = 0) => { const m = make(r, v); return { kind: 'read', ...m, parts: m.parts.map(unmark) }; } });
export const order = (id, title, q, list, why, hint, slips = []) => ({ id, kind: 'order', title, steps: list.length, gen: (r) => {
  let mix = r.shuffle(list.map((_, i) => i)); if (mix.every((v, i) => v === i)) mix = mix.reverse();
  return { kind: 'order', q, list, mix, why, hint, slips }; } });
// feedback for one line of a table question: k = the option the student picked
export const partWhy = (p, k) => (k !== p.a && p.no && p.no[k] ? `${p.no[k]} <b>Right: ${p.o[p.a]}.</b> ${p.why}` : p.why);
// what is wrong in this order. sel = the steps in the order the student chose.
// A wrong first step is always named first, together with the reason why it comes too early. Then up to three reasons in all.
export function orderWhy(q, sel) {
  const at = (v) => sel.indexOf(v), hit = (q.slips || []).filter(([a, b]) => at(a) > at(b)), out = [], f = sel[0];
  if (f !== 0) {
    out.push(`You put <b>${q.list[f]}</b> first, but <b>${q.list[0]}</b> must come first.`);
    const k = hit.findIndex(([a, b]) => b === f && a === f - 1);
    if (k > 0) hit.unshift(...hit.splice(k, 1));
  }
  out.push(...hit.slice(0, 3).map((x) => x[2]));
  if (hit.length > 3) out.push('More steps are in the wrong place. Compare your list with the right order.');
  if (out.length) return out;
  const i = sel.findIndex((v, n) => v !== n);
  return i < 0 ? [] : [`Your first wrong place is number ${i + 1}. There you put "${q.list[sel[i]]}". It must be "${q.list[i]}".`];
}

// "< 0.001" stays on one line
const cellText = (c) => minus(c).replace(/(?:<|&lt;) (?=\d)/g, '&lt;&nbsp;');
export const table = (head, rows) => `<div class="imatw"><table class="data"><tr>${head.map((h) => (h ? `<th>${h}</th>` : '<td></td>')).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${cellText(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;

// ---- checking a typed number ----
const whole = (q) => q.up || q.dp === 0;
export const fmt = (q, v = q.value) => minus(whole(q) ? String(Math.round(v)) : noMinusZero(v, q.dp)) + (q.pct ? '%' : '');
// allowed: small rounding on the way, never less than one unit of the last asked decimal
const near = (a, b, dp) => Math.abs(a - b) <= Math.max(1.1 * 10 ** -dp, 0.006 * Math.abs(b)) + 1e-12;
export const lower = (t) => (/^[A-Z][a-z]/.test(t) ? t[0].toLowerCase() + t.slice(1) : t).replace(/\.$/, '');
export function checkCalc(q, cands) {
  if (!cands || !cands.length) return { ok: false, empty: true, msg: 'Type a number first, for example 0.512.' };
  const hit = (v) => cands.some((c) => (whole(q) ? Math.abs(c - v) < 1e-6 : near(c, v, q.dp)));
  if (hit(q.value)) return { ok: true, msg: `Correct: ${fmt(q)}` };
  const S = q.steps, end = S[S.length - 1].v;
  if (q.up && cands.some((c) => c > end - 1 && c < q.value && Number.isInteger(c))) return { ok: false, msg: `One too few. The exact result is ${num(end, 2)}. Always round <b>up</b>, also when the decimals are small. And keep at least 4 decimals until the last step.` };
  if (q.up && cands.some((c) => c > end - 1 && c < q.value)) return { ok: false, msg: 'Almost. The calculation is right, but you cannot ask a part of a person. Always round <b>up</b> to the next whole number.' };
  // a typed number with more decimals must also fit the typical mistake more exactly
  const decs = (c) => (String(+(+c).toFixed(6)).split('.')[1] || '').length;
  // the right answer with too few decimals. With so few digits nobody can tell a mistake from it, so none is named
  const cut = (c, v) => { const d = decs(c); return !whole(q) && d < q.dp && (d > 0 || q.dp === 1) && Math.abs(c - v) <= 0.5 * 10 ** -d + 1e-9; }, places = `${q.dp} decimal${q.dp === 1 ? '' : 's'}`;
  if (cands.some((c) => cut(c, q.value) && Math.abs(c - q.value) <= 0.04 * Math.abs(q.value))) return { ok: false, msg: `This fits the right answer, but it has too few decimals. Give <b>${places}</b>.` };
  const hitM = (v) => cands.some((c) => (whole(q) ? Math.abs(c - v) < 1e-6 : Math.abs(c - v) <= Math.max(1.1 * 10 ** -Math.min(4, Math.max(q.dp, decs(c))), 0.002 * Math.abs(v)) + 1e-12));
  const m = (q.mist || []).find(([v]) => isFinite(v) && !near(v, q.value, q.dp) && hitM(v));
  if (m) return { ok: false, msg: m[1] };
  // stopped too early: the number is the result of an earlier step
  // (the closest step counts: 0.275 must not be read as 0.375 when the answer is asked with one decimal)
  const off = (v) => Math.min(...cands.map((c) => Math.abs(c - v)));
  const early = S.slice(0, -1).map((s, i) => i).filter((i) => !near(S[i].v, q.value, q.dp) && cands.some((c) => near(c, S[i].v, Math.abs(S[i].v) < 1 ? Math.min(3, Math.max(q.dp, 2)) : Math.min(q.dp, 3)))).sort((a, b) => off(S[a].v) - off(S[b].v) || b - a);
  if (early.length) {
    const i = early[0];
    return { ok: false, msg: `You are on the way. ${num(S[i].v)} is the result of step ${i + 1} (${S[i].n || lower(S[i].t)}). Now do step ${i + 2}: ${lower(S[i + 1].t)}. <code>${esc(S[i + 1].open)}</code>` };
  }
  // a typical mistake, typed with 2 decimals where 3 are asked. Only when no other mistake gives the same digits
  const digits = 0.5 * 10 ** -Math.max(2, q.dp - 1) + 1e-9, short = q.dp < 3 ? [] : (q.mist || []).filter(([v]) => isFinite(v) && !near(v, q.value, q.dp) && cands.some((c) => decs(c) < q.dp && decs(c) > 0 && Math.abs(c - v) <= digits));
  if (short.length === 1 && !cands.some((c) => Math.abs(c - q.value) <= digits)) return { ok: false, msg: short[0][1] };
  if (q.dp > 1 && !whole(q) && cands.some((c) => decs(c) < q.dp && Math.abs(c - q.value) <= 0.5 * 10 ** (1 - q.dp) + 1e-9)) return { ok: false, msg: `This can be right, but it has too few decimals to tell. Give <b>${places}</b>.` };
  if (cands.some((c) => near(-c, q.value, q.dp))) return { ok: false, msg: 'The size is right, but the sign is wrong. Check plus and minus.' };
  if (!q.pct && cands.some((c) => near(c / 100, q.value, q.dp))) return { ok: false, msg: 'The digits are right, but this must be a number like 0.512, not a percentage like 51.2.' };
  if (cands.some((c) => Math.abs(c - q.value) <= 0.03 * Math.abs(q.value))) return { ok: false, msg: 'Very close. You probably rounded too early. Keep at least 4 decimals until the last step.' };
  if (q.limits && cands.every((c) => c < q.limits[0] || c > q.limits[1])) return { ok: false, msg: `${q.limits[2]} Start again with step 1: ${lower(S[0].t)}. <code>${esc(S[0].open)}</code>` };
  return { ok: false, msg: `Not right yet. Start again with step 1: ${lower(S[0].t)}. <code>${esc(S[0].open)}</code> Open the hints if you want more help.` };
}

// the text of the typical mistake that gives exactly this number, for "Explain my mistake". digits: the number was typed, so it is rounded
export function mistakeOf(q, v, digits = null) {
  if (typeof v !== 'number' || !isFinite(v) || checkCalc(q, [v]).ok) return '';
  if (q.up) v = Math.ceil(v - 1e-9); // the mistakes are rounded up too
  const m = (q.mist || []).find(([x]) => isFinite(x) && Math.abs(x - v) <= (digits === null ? 1e-6 * Math.max(1, Math.abs(x)) : 0.5 * 10 ** -digits + 1e-9));
  return m && (digits === null || digits >= Math.min(q.dp, 2)) ? m[1] : '';
}

// The formulas in the spreadsheet. p = place() of cells.js: the cells as they are in the student's sheet right now.
// page.js writes these lines again after every change in the sheet
export const xlLine = (s) => (s.mine ? `<b class="imahave">✓ You have this in ${s.cell}:</b> <code>${esc(s.f)}</code>` : `${s.cell}: <code>${esc(s.f)}</code>`);
export const xlMissing = (p) => (!p.missing?.length ? '' : p.missing.length === 1 ? ` The number ${minus(p.missing[0])} is not in your sheet yet, so it stands in the formula itself.` : ` The numbers ${minus(p.missing.join(', '))} are not in your sheet yet, so they stand in the formula itself.`);
export const xlList = (p, filled) => `${p.found ? 'In your spreadsheet, type:' : `In the spreadsheet, press ${filled ? '<b>Clear</b> and then ' : ''}<b>Paste the data</b>. Then type:`}<ul class="imaxl">${p.steps.map((s) => `<li>${xlLine(s)}</li>`).join('')}</ul>${xlMissing(p)}`;
export const xlNote = (p, filled) => `${p.found && !p.home ? 'The cell names fit the numbers in your spreadsheet.' + xlMissing(p) : p.found ? `The lines with a cell name (like ${p.steps[0].cell}) are for the spreadsheet.` : `The lines with a cell name (like ${p.steps[0].cell}) are for the spreadsheet, after you press ${filled ? 'Clear and then ' : ''}Paste the data.`}${p.short ? ` Shorter, all in one cell: <code>${esc(p.short)}</code>` : ''}`;
export function hintsFor(q) {
  if (q.kind === 'calc') return [...q.hints, `Do it like this and work out the numbers yourself:<ol>${q.steps.map((s) => `<li>${s.t}<br><code>${esc(s.open)}</code></li>`).join('')}</ol><div data-xl="list">${xlList(place(q))}</div>`];
  return q.hint ? [q.hint] : [];
}

// ---- a calculation turned into multiple choice for the timed test (the real test is multiple choice).
// The wrong options are the answers that typical mistakes give. They are at least 12% apart, because no calculator is allowed.
// How many of them are smaller than the right answer is drawn first. Otherwise its place by size would give it away. ----
export function asChoice(q, r) {
  const list = [{ v: q.value, ok: true, why: `Correct: ${fmt(q)}` }];
  const add = (v, why) => {
    if (!isFinite(v) || (v < 0 && q.value >= 0)) return;
    if (list.some((o) => fmt(q, o.v) === fmt(q, v) || Math.abs(o.v - v) < 0.12 * Math.max(Math.abs(o.v), Math.abs(v), 0.05))) return;
    list.push({ v, ok: false, why });
  };
  (q.mist || []).forEach(([v, why]) => add(v, why));
  q.steps.slice(0, -1).reverse().forEach((s) => { if (Math.abs(s.v) < 20 * Math.abs(q.value) + 1) add(s.v, `This is only a result on the way (${s.n || lower(s.t)}).`); });
  // a share is never above 1 (or 100%): such a number must not be made up here
  const top = q.limits?.[0] === 0 && (q.limits[1] === 1 || q.limits[1] === 100) ? q.limits[1] : Infinity;
  [1.35, 0.7, 1.7, 0.45, 2.2, 0.28, 1.15, 0.87].forEach((k) => { const v = whole(q) ? Math.round(q.value * k) : q.value * k; if (v < top) add(v, 'No correct step gives this number.'); });
  const wrong = list.slice(1), lo = wrong.filter((o) => o.v < q.value), hi = wrong.filter((o) => o.v > q.value), want = r.int(0, 3);
  const low = lo.slice(0, Math.max(want, 3 - hi.length)), four = [list[0], ...low, ...hi.slice(0, 3 - low.length)];
  return { kind: 'mc', q: q.q, table: q.table, fig: q.fig, hint: q.hints[0], steps: q.steps, why: `The answer is ${fmt(q)}.${q.verdict ? ` ${q.verdict}` : ''}`,
    o: r.shuffle(four).map((o) => ({ t: fmt(q, o.v), ok: o.ok, why: o.why })) };
}
