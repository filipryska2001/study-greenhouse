// How the Business Analytics exercises are written.
// Each exercise is ONE worked model: the data as they stand on the sheet, then the solution step by step as Excel
// formulas. Everything the student sees comes from that model: the right answers, the solution, hint 3, the
// messages for typical mistakes and the sheet that "Explain my mistake" compares with. So they can never disagree.
//
//  data    rows for "Paste the data". A cell with a key, K('p', 40), can be used in formulas as {p}.
//          Keys with a number, K('d.1', 5), K('d.2', 8), form a block: {d.2} is one cell, {d} is the whole range.
//          {$p} writes the cell as $B$1, for formulas that are filled down.
//  steps   S(key, name, formula, text, fmt)                one cell
//          B(key, count, name, i => formula, text, fmt)    a column that is filled down next to the data row {along.i}
//  answers { label, of: 'key', kind } or a "pick one" question (pick()) or a "say it yourself" question (talk())
//  slips   { at: 'key', wrong: 'formula', why, fix }       typical mistakes in one step
//          { at: 'key', over: { key: 'formula', ... }, why, fix }   the same slip in several cells; at = the last one that shows it
//          sure: true = this slip wins from others with the same number. mark: 'formula' = the helper cell that shows this number is the place to look
//  check   (val) => false to throw these numbers away and draw new ones (a tie, a silly result)
//  rules can have tell: 'what this plan does wrong, in words' and free: 'which rule is missing' (for yes/no rules like robot <= training)
//  typed   [{ at, v, why, fix }]  numbers from the question text that are not on the sheet, typed as an answer
//  a plan trap can have by: (val, i) => score, n: 5. When these scores stand on the sheet, the student ranked by them, and the trap wins
//  a trap { first: true, when } is asked before all others. A plan trap with alone: true only counts when all formula cells are right
//  a trap can have words made from the plan: why/fix: (x, val, best) => 'text'. more: { Y97: 'SUM({x})' } = extra helper cells for its rules
//  solver.counts: 'people' when the goal is a number of people and not money. traps with late: true lose against a misread rule
//  solver  { goal: 'key', max, vars: 'key', names, rules: [{ l, op, r, name, unit }], method }
import { swapAfter } from '../rx.js';
import { SheetModel, shiftFormula } from '../sheet.js';
import { n, s, p, esc } from '../core.js';
import { solveSheet } from '../solver.js';
import { layouts } from '../refs/helper.js';

export const K = (k, v) => ({ k, v });
export const S = (key, name, f, text = '', fmt = 'num') => ({ key, name, f, text, fmt });
export const B = (key, count, name, f, text = '', fmt = 'num', along = null, own = false) => ({ key, count, name, f, text, fmt, along, own });
// invented names without a trade, so they fit a shop, a factory and a hotel alike
export const firm = (r) => r.pick(['Nordby & Co', 'Solhøj', 'Bakkely', 'Strandvig', 'Lillebæk & Co', 'Møllebro', 'Egevang', 'Klintby', 'Fyrlund', 'Havnely']);
const COL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
export const FMT = { money: (v) => n(v, 2), int: (v) => n(v, 0), num: (v) => s(v, 4), pct: (v) => p(v, 2), p4: (v) => v.toFixed(4), n2: (v) => n(v, 2) };
const plain = (v) => s(v, Math.abs(v) < 1 ? 4 : 2);
const dollar = (c) => c.replace(/^([A-Z])(\d+)$/, '$$$1$$$2');

export function build(def, r) {
  const e = def.gen(r);
  // ---- where everything stands ----
  const at = {}, data = e.data.map((row, i) => row.map((c, j) => { if (c && typeof c === 'object') { at[c.k] = COL[j] + (i + 1); return c.v; } return c; }));
  let next = Math.max(...data.map((row) => row.length)); // first free column
  const singles = [];
  (e.steps || []).forEach((st) => {
    if (!st.count) { singles.push(st); return; }
    const first = +at[`${st.along || e.along}.1`].slice(1); for (let i = 1; i <= st.count; i++) at[`${st.key}.${i}`] = COL[next] + (first + i - 1); next++;
  });
  const own = COL[next + 1]; singles.forEach((st, i) => { at[st.key] = own + (i + 1); });
  const where = (k) => { if (at[k]) return at[k]; let last = 0; while (at[`${k}.${last + 1}`]) last++; if (!last) throw new Error(`${def.id}: no cell called ${k}`); return `${at[`${k}.1`]}:${at[`${k}.${last}`]}`; };
  const fill = (t) => String(t).replace(/\{(\$?)([a-zA-Z][\w.]*)\}/g, (_, d, k) => { const c = where(k); return d ? c.split(':').map(dollar).join(':') : c; });
  // ---- the model on a sheet ----
  const raw = {}; data.forEach((row, i) => row.forEach((v, j) => { if (v !== '' && v != null) raw[COL[j] + (i + 1)] = String(v); }));
  const cells = {}, names = {}, steps = [];
  (e.steps || []).forEach((st) => {
    if (st.count) { for (let i = 1; i <= st.count; i++) { const c = at[`${st.key}.${i}`]; cells[c] = '=' + fill(st.f(i)); names[c] = `${st.name}, row ${i}: ${strip(st.text)}`; } } else { cells[at[st.key]] = '=' + fill(st.f); names[at[st.key]] = `${st.name}: ${strip(st.text)}`; }
  });
  // ---- the best plan, found with the same Solver the student uses ----
  let best = null;
  if (e.solver) {
    const q = e.solver, vars = where(q.vars), rules = (q.rules || []).map((x) => ({ ...x, l: fill(x.l), r: x.r === undefined ? '' : fill(x.r) }));
    const set = { objective: at[q.goal], sense: q.max === false ? 'min' : 'max', changing: vars, constraints: rules.map(({ l, op, r: rr }) => ({ l, op, r: String(rr) })), method: q.method || 'lp' };
    best = q.at ? { ok: true, cells: list(vars), x: q.at } : solveSheet({ ...raw, ...cells }, set);
    if (!best.ok) return { retry: best.title };
    if (best.report && best.report.other) return { retry: 'more than one best plan' };
    best.cells.forEach((c, i) => { cells[c] = `=${+best.x[i].toFixed(6)}`; names[c] = `${q.names[i]}: the best number, found with Solver`; });
    best.set = set; best.rules = rules; best.goal = { objective: at[q.goal], raw: { ...raw, ...cells } };
    if (tied(best, q)) return { retry: 'more than one best plan' };
  }
  const base = { ...raw, ...cells }, M = new SheetModel(base), val = (k) => M.value(where(k));
  if (e.check && !e.check(val, best)) return { retry: 'numbers not wanted' };
  // ---- solution steps ----
  const shown = (st, v) => (typeof v === 'number' ? (FMT[st.fmt] || FMT.num)(v) : String(v && v.error ? v.error : v));
  if (best) {
    const q = e.solver, sg = best.set;
    steps.push({ key: '_model', t: `<b>Write the model with formulas.</b> The decisions are in ${sg.changing} (${q.names.join(', ')}). ${best.cells.every((c) => +raw[c] === 0) ? 'Start them at 0.' : 'Start with the numbers that stand there now.'} All other cells below are formulas that use them. <b>The results below are the ones you see after Solver has run</b> (step “Run Solver”). Before that, your cells show other numbers.` });
    var solverStep = { key: '_solve', t: `<b>Run Solver</b> (the Solver button, or Data &gt; Solver). Set objective: <b>${sg.objective}</b>, ${sg.sense === 'max' ? 'Max' : 'Min'}. By changing: <b>${sg.changing}</b>. Constraints: ${best.rules.map((x) => (x.op === 'int' ? `${x.l} whole numbers` : x.op === 'bin' ? `${x.l} yes or no (0 or 1)` : `${x.l} ${{ '<=': '≤', '>=': '≥', '=': '=' }[x.op]} ${x.r}`)).join('; ') || 'none'}. Changing cells cannot be negative. Method: ${{ lp: 'Simplex LP', grg: 'GRG Nonlinear', evo: 'Evolutionary' }[sg.method]}.<br>Best plan: ${q.names.map((x, i) => `${esc(x)} = <b>${plain(best.x[i])}</b>`).join(', ')}.` };
  }
  (e.steps || []).forEach((st) => {
    // read: true = a number that is read from the Solver report, so Solver must run before this step
    if (best && st.read && !steps.includes(solverStep)) steps.push(solverStep);
    const c = st.count ? at[`${st.key}.1`] : at[st.key], last = st.count ? at[`${st.key}.${st.count}`] : c;
    const v = st.count ? Array.from({ length: st.count }, (_, i) => M.value(at[`${st.key}.${i + 1}`])) : [M.value(c)];
    steps.push({ key: st.key, t: `<b>${esc(st.name)}</b> (${st.count ? `cells ${c} to ${last}` : `cell ${c}`})${st.text ? `: ${st.text}${/[.!?]$/.test(st.text) ? '' : '.'}` : '.'}${!st.count ? '' : st.own ? ` Every row needs its own cells here, so do not fill it down. All of them: ${Array.from({ length: st.count }, (_, i) => `${at[`${st.key}.${i + 1}`]} <code>${esc(cells[at[`${st.key}.${i + 1}`]])}</code>`).join(', ')}. The first one again:` : ` Write it once in ${c} and fill it down to ${last}.`}`, x: cells[c].startsWith('=') ? withDollar(st.count ? st.f(1) : st.f, fill) : cells[c], v: v.length > 8 ? `${v.slice(0, 3).map((x) => shown(st, x)).join(', ')}, … , ${shown(st, v[v.length - 1])}` : v.map((x) => shown(st, x)).join(', '), cells: st.count ? list(`${c}:${last}`) : [c], label: st.name, read: st.read });
  });
  if (best && !steps.includes(solverStep)) steps.push(solverStep);
  if (e.meaning) steps.push({ t: `<b>What it means.</b> ${typeof e.meaning === 'function' ? e.meaning(val, FMT) : e.meaning}` });
  // ---- answers ----
  const need = (c, seen = new Set()) => { if (seen.has(c) || cells[c] === undefined) return seen; seen.add(c); cells[c].replace(/\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?/g, (m) => { (list(m.replace(/\$/g, '')) || []).forEach((q) => need(q, seen)); return m; }); return seen; };
  const told = new Set(), overs = (e.slips || []).filter(Boolean).map((x) => slip(x, { at, fill, cells, best, own: (e.steps || []).filter((st) => st.own).map((st) => st.key) }));
  const answers = e.answers.map((a, i) => {
    if (a.kind === 'choice' || a.kind === 'talk') { const q = typeof a.make === 'function' ? a.make(val, FMT) : a; return { ...q, hints: q.hints || [q.how || e.how, e.vars, q.hint || crossOut(q)] }; }
    const c = at[a.of], v = M.value(c), chain = need(c);
    const mine = steps.filter((st) => st.cells && st.cells.some((q) => chain.has(q)) && !told.has(st.key)); mine.forEach((st) => told.add(st.key));
    // an answer that is made from the plan needs Solver too, as long as no hint has shown the Solver settings yet
    const first = i === 0, decision = best && (best.cells.includes(c) || (!told.has('_solve') && best.cells.some((q) => chain.has(q))));
    const recipe = mine.length ? `<ol>${mine.map((st) => `<li>${st.t}${st.x && !st.read ? ` <code>${esc(st.x)}</code>` : ''}</li>`).join('')}</ol>` : '';
    const h3 = decision ? (first || !told.has('_solve') ? (told.add('_solve'), `Build the model, then let Solver find the plan:<ol>${steps.slice(0, steps.some((q) => q.read) ? steps.indexOf(solverStep) + 1 : undefined).filter((st) => st.cells || st.key === '_solve').map((st) => `<li>${st.key === '_solve' ? st.t.replace(/<br>Best plan:.*$/, '') : `${st.t} <code>${esc(st.x)}</code>`}</li>`).join('')}</ol>`) : 'Solver has already filled in this cell too. Read it from your sheet.') : recipe ? `Set it up like this and do the calculation yourself. The cell names fit the sheet after <b>Paste the data</b>:${recipe}` : `You already have this number in cell ${c}, if you followed the steps of the answers before.`;
    // two mistakes can give the same number. A mistake in the asked cell itself goes first: it is nearer than one in a step before it
    const mistakes = overs.map((o) => ({ value: wrongValue(base, o, c), msg: `${o.why} ${o.fix}`, far: o.over[c] === undefined })).filter((m) => typeof m.value === 'number' && isFinite(m.value)).sort((x, y) => x.far - y.far).map(({ value, msg }) => ({ value, msg }));
    return { label: a.label, value: v, kind: a.kind || 'num', dp: a.dp, sign: 'Right size, wrong sign. A result below zero needs a minus. A cost or a price is typed without one. Check the order of your subtraction too.', mistakes: [...(a.mistakes || []), ...mistakes], hints: [first ? e.how : a.how || `You are one step further now. The idea of the whole exercise: ${e.how}`, a.vars || e.vars, h3], cell: c };
  });
  const ex = { text: e.text, how: e.how, vars: e.vars, data, answers, steps, solver: !!best, model: base, ref: { cells, names, answers: answers.map((a) => a.cell || ''), lib: overs.map((o) => seen(o, base)).flatMap((o, _, all) => (o === all[0] ? [...all, ...all.flatMap((q) => sameSlip(q, base, cells))] : [])).map((o) => ({ id: o.id, step: o.step, wrong: o.over[o.step], ...(Object.keys(o.over).length > 1 ? { over: o.over } : {}), why: o.why, fix: o.fix })).concat(e.more ? e.more(at, (f) => '=' + fill(f)) : []) } };
  layouts(ex.ref); // e.more: extra library entries and other good ways to build the sheet (see refs/helper.js)
  if (best) ex.why = planCheck(ex, best, e, base, at, overs);
  // numbers that a student can only have typed (they are not on the sheet): typed = [{ at: 'key', v: 32, why, fix }]
  if (!best && e.typed) ex.why = (vals, ai, cell = () => NaN) => { const c = ex.answers[ai].cell, o = c && e.typed.find((t) => at[t.at] === c && typeof vals[ai] === 'number' && Math.abs(vals[ai] - t.v) < 1e-9); if (!o) return null; let here = false; try { here = cell(c) === vals[ai]; } catch (_) { here = false; }
    return `<h4>Let's find the mistake in “${esc(ex.answers[ai].label)}”</h4><p><b>What is wrong:</b> ${here ? `Look at cell ${c}. ` : ''}${o.why}</p><p><b>How to fix it:</b> ${o.fix} The right formula${here ? ` in ${c}` : ''} is <code>${esc(cells[c])}</code>. For these numbers that is ${s(M.value(c), 4)}.</p>`; };
  ex.at = at;
  return ex;
}
const strip = (t) => String(t).replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const withDollar = (f, fill) => '=' + fill(f);
function list(rg) { const m = String(rg).replace(/\$/g, '').match(/^([A-Z])(\d+)(?::([A-Z])(\d+))?$/); if (!m) return []; const out = [], c1 = COL.indexOf(m[1]), c2 = COL.indexOf(m[3] || m[1]); for (let q = +m[2]; q <= +(m[4] || m[2]); q++) for (let c = c1; c <= c2; c++) out.push(COL[c] + q); return out; }
function slip(x, { at, fill, cells, own = [] }) {
  const over = {};
  // a slip in a filled-down column is made in every row
  if (x.over) { Object.entries(x.over).forEach(([k, f]) => { over[at[k]] = '=' + fill(f); }); return { id: x.id || x.at + '-many', step: at[x.at], over, why: x.why, fix: x.fix, sure: x.sure, mark: x.mark, cells }; }
  if (typeof x.wrong === 'function') { for (let i = 1; at[`${x.at}.${i}`]; i++) over[at[`${x.at}.${i}`]] = '=' + fill(x.wrong(i)); } else over[at[x.at]] = '=' + fill(x.wrong);
  return { id: x.id || x.at + '-' + Object.values(over)[0].length, step: Object.keys(over)[0], over, why: x.why, fix: typeof x.wrong === 'function' ? `${x.fix}${own.includes(x.at) ? ' Do this in every row, also where the number looks right already.' : ' Correct the other rows in the same way.'}` : x.fix, sure: x.sure, mark: x.mark, cells };
}
// a slip in a whole column does not show in every row (selling more than you have only shows on busy days):
// point at the first row where the number really differs
function seen(o, base) { const ks = Object.keys(o.over); if (ks.length < 2) return o; const A = new SheetModel(base), W = new SheetModel({ ...base, ...o.over }); return { ...o, step: ks.find((c) => A.value(c) !== W.value(c)) || ks[0] }; }
// the same slip on two more kinds of sheets: every number typed by hand (then the cell does not move with the question),
// and the rounding done in the same cell (=ROUND(... ,0) without a cell for the exact number)
function sameSlip(o, base, cells) {
  if (Object.keys(o.over).length > 1) return []; const out = [], c = o.step, w = wrongValue(base, o, c), v = wrongValue(base, { over: {} }, c);
  if (typeof w === 'number' && isFinite(w) && Math.abs(w - v) > 1e-7 * Math.max(1e-6, Math.abs(v)) && !/e/.test(String(w))) out.push({ ...o, id: o.id + '-by-hand', over: { [c]: '=' + w } });
  Object.keys(cells).forEach((r) => { const m = String(cells[r]).match(/^=(ROUND|ROUNDUP|ROUNDDOWN)\((\$?[A-Z]\$?\d+),0\)$/); if (m && m[2].replace(/\$/g, '') === c && Math.abs(w - v) > 2) out.push({ ...o, id: o.id + '-rounded', step: r, over: { [r]: `=${m[1]}(${o.over[c].slice(1)},0)` } }); });
  return out;
}
const rightValue = (base, c) => new SheetModel(base).value(c);
function wrongValue(base, o, c) { try { return new SheetModel({ ...base, ...o.over }).value(c); } catch (_) { return NaN; } }

// "Explain my mistake" for Solver exercises. It only sees the numbers on the student's sheet, so it works backwards:
//  1. put the student's plan into the right model: does it break a rule, or is a better plan possible?
// (a trap can also be { when: (x, val, broken) => true, why, fix }: something you can see from the plan itself)
//  2. compare the student's cells with the model for this plan: which formula cell gives another number?
//  3. solve wrong versions of the model (a rule missing, two limits swapped, a decision left at 0, the typical slips):
//     the version that gives exactly this plan is what happened
// An exercise can add its own wrong versions: solver.traps = [{ over: { key: 'formula' }, why, fix }] or [{ plan: (val) => [...], why, fix }]
function planCheck(ex, best, e, base, at, overs) {
  const idx = best.cells.map((c) => ex.answers.findIndex((a) => a.cell === c)), q = e.solver, goal = at[q.goal], goalI = ex.answers.findIndex((a) => a.cell === goal);
  const max = q.max !== false, grg = (q.method || 'lp') === 'grg', isNum = (v) => typeof v === 'number' && isFinite(v), same = (a, b, tol = 0.0005) => isNum(a) && isNum(b) && Math.abs(a - b) <= tol * Math.max(1e-9, Math.abs(a), Math.abs(b)) + 1e-9;
  const fill = (t) => String(t).replace(/\{(\$?)([a-zA-Z][\w.]*)\}/g, (_, d, k) => { let c = at[k]; if (!c) { let n1 = 0; while (at[`${k}.${n1 + 1}`]) n1++; c = `${at[`${k}.1`]}:${at[`${k}.${n1}`]}`; } return d ? c.split(':').map(dollar).join(':') : c; });
  const refs = (f) => { const out = []; String(f).replace(/\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?/g, (m) => { out.push(...list(m)); return m; }); return out; };
  const chainOf = (c, seen = new Set()) => { if (seen.has(c) || !String(base[c] ?? '').startsWith('=')) return seen; seen.add(c); refs(base[c]).forEach((d) => chainOf(d, seen)); return seen; };
  const steps = Object.keys(ex.ref.cells).filter((c) => !best.cells.includes(c)), rowText = (c) => { const v = (e.data[+c.slice(1) - 1] || [])[0]; return typeof v === 'string' ? v : ''; }, nameOf = (c) => (ex.ref.names[c] || c).split(':')[0].replace(/, row \d+$/, () => (rowText(c) ? `, ${rowText(c)}` : '')), about = (c) => `<b>${esc(nameOf(c))}</b> (${esc((ex.ref.names[c] || '').split(':').slice(1).join(':').trim().split('. ')[0].replace(/\.$/, ''))})`;
  // every rule as one line: left cell, sign, right cell or number
  const lines = best.rules.flatMap((rl) => (rl.op === 'int' || rl.op === 'bin' ? [] : list(rl.l).map((c, i) => { const R = list(rl.r); return { l: c, op: rl.op, r: R.length ? (R.length === 1 ? R[0] : R[i]) : String(rl.r), name: Array.isArray(rl.name) ? rl.name[i] : rl.name, unit: rl.unit ? ` ${rl.unit}` : '', tell: rl.tell, free: rl.free }; })));
  const whole = best.rules.filter((rl) => rl.op === 'int' || rl.op === 'bin').map((x) => ({ l: x.l, op: x.op, r: '' }));
  const matters = new Set([goal, ...lines.flatMap((x) => [x.l, x.r])].flatMap((c) => [...chainOf(c)])), planCells = new Set(steps.filter((c) => [...chainOf(c)].some((d) => best.cells.includes(d) || refs(base[d]).some((z) => best.cells.includes(z)))));
  const relies = (c) => best.cells.includes(c) || planCells.has(c);
  const withPlan = (x, over = {}) => new SheetModel({ ...base, ...over, ...Object.fromEntries(best.cells.map((c, i) => [c, String(x[i])])) });
  const val = (M, c) => { try { return M.value(c); } catch (_) { return NaN; } };

  // does this wrong model lead to the student's plan? (curved models: is the plan the top of the hill in every direction?)
  const leads = (x, { over = {}, rows = lines, int = whole, sense = max, fixed = {} }) => {
    if (grg) {
      const f = (y) => val(withPlan(y, over), goal), z0 = f(x);
      return isNum(z0) && x.every((v, i) => {
        if (i in fixed) return same(v, fixed[i], 0.004);
        const h = Math.max(Math.abs(v) * 0.02, 1e-6), y = (d) => x.map((u, j) => (j === i ? u + d : u)), u = f(y(h)), w = f(y(-h)), bend = u - 2 * z0 + w;
        return isNum(bend) && (sense ? bend < 0 : bend > 0) && Math.abs((u - w) / (2 * bend)) < 0.4;
      });
    }
    const raw = { ...base, ...over }; best.cells.forEach((c, i) => { raw[c] = i in fixed ? String(fixed[i]) : '0'; });
    const W = withPlan(x, over), num = (r) => (/^[A-Z]/.test(r) ? val(W, r) : +r), cons = rows.map(({ l, op, r }) => ({ l, op, r })).concat(int), pin = Object.entries(fixed).map(([i, v]) => ({ l: best.cells[i], op: '=', r: String(v) }));
    // the plan must follow the rules of the wrong model and be as good as its best plan (there can be more than one)
    if (rows.some((r) => { const v = val(W, r.l), lim = num(r.r), tol = 0.003 * Math.max(1, Math.abs(lim)); return !isNum(v) || (r.op !== '>=' && v > lim + tol) || (r.op !== '<=' && v < lim - tol); }) || x.some((v, i) => i in fixed && !same(v, fixed[i], 0.002)) || int.some((r) => list(r.l).some((c) => { const v = val(W, c); return Math.abs(v - Math.round(v)) > 1e-3; }))) return false;
    let s1; try { s1 = solveSheet(raw, { objective: goal, sense: sense ? 'max' : 'min', changing: best.set.changing, constraints: cons.concat(pin), method: best.set.method }); } catch (_) { return false; }
    const zw = val(W, goal); return !!(s1 && s1.ok) && isNum(zw) && Math.abs(zw - s1.z) <= 3e-4 * Math.max(1, Math.abs(s1.z));
  };

  // data cells of one row (or one column) that belong together: the pairs that are easily swapped
  const text = (r, c) => { const v = e.data[r]?.[c]; return typeof v === 'string' && v ? v : ''; };
  const pairs = []; e.data.forEach((row, r) => row.forEach((c, j) => { if (!c || typeof c !== 'object') return; const [k, i] = c.k.split('.'); if (i === undefined || best.cells.includes(at[c.k])) return;
    row.forEach((d, j2) => { if (j2 > j && d && typeof d === 'object' && d.k.startsWith(`${k}.`)) { let h = r; while (h >= 0 && !(text(h, j) && text(h, j2))) h--; if (h >= 0) pairs.push([at[c.k], at[d.k], text(r, 0), text(h, j), text(h, j2)]); } });
    e.data.forEach((row2, r2) => { const d = row2[j]; if (r2 > r && d && typeof d === 'object' && d.k.startsWith(`${k}.`) && text(r, 0) && text(r2, 0)) { let h = r; while (h >= 0 && !text(h, j)) h--; pairs.push([at[c.k], at[d.k], h >= 0 && j > 0 ? text(h, j) : '', text(r, 0), text(r2, 0)]); } }); }));

  // a decision that is not asked for as an answer is read from the student's sheet (cell(name) gives its value)
  const run = (vals, ai, cell, env) => {
    const c0 = ex.answers[ai].cell;
    // an answer that has nothing to do with the plan (the profit with one price): the normal search explains it
    if (c0 && !relies(c0)) {
      const up = new Set(chainOf(c0)), o = isNum(vals[ai]) && vals[ai] !== 0 && overs.find((k) => (k.step === c0 || up.has(k.step)) && [wrongValue(base, k, c0)].some((w) => isNum(w) && !same(w, rightValue(base, c0), 0.0005) && same(vals[ai], w, 0.0005)));
      if (!o) return null;
      // the same steps in cells of the student's own: find them by their numbers
      const get0 = (c) => { try { return cell(c); } catch (_) { return NaN; } }, free = []; for (const c of COL) for (let r = 1; r <= 40; r++) if (base[c + r] === undefined && isNum(get0(c + r))) free.push(c + r);
      const spot0 = (v) => { const f = free.filter((c) => v !== 0 && same(get0(c), v, 1e-6)); return f.length === 1 ? f[0] : ''; }, own0 = {}; [...up].filter((d) => !best.cells.includes(d)).forEach((d) => { if (!isNum(get0(d))) { const f = d === o.step ? spot0(wrongValue(base, o, d)) : spot0(rightValue(base, d)); if (f) own0[d] = f; } });
      if (own0[o.step] && Object.keys(o.over).length === 1) { const need0 = refs(base[o.step]).filter((d) => up.has(d) && !own0[d] && !isNum(get0(d))); if (!need0.length) return `<h4>Let's find the mistake in “${esc(ex.answers[ai].label)}”</h4><p><b>What is wrong:</b> Look at cell ${own0[o.step]} (${esc(nameOf(o.step))}). ${o.why}</p><p><b>How to fix it:</b> ${o.fix} The right formula in ${own0[o.step]} is <code>${esc(String(base[o.step]).replace(/\$?([A-Z])\$?(\d+)/g, (m, a, b2) => own0[a + b2] || m))}</code>.</p>`; }
      const k = o.step, seenAt = (() => { try { return cell(k); } catch (_) { return NaN; } })(), here = same(seenAt, wrongValue(base, o, k), 0.0005) && !same(seenAt, rightValue(base, k), 0.0005);
      const show = Object.keys(o.over).slice(0, 4).map((d) => (/^=-?[\d.]+$/.test(String(base[d])) ? `The right number in ${d} is ${s(+String(base[d]).slice(1), 4)}.` : `The right formula in ${d} is <code>${esc(base[d])}</code>.`)).join(' ');
      return `<h4>Let's find the mistake in “${esc(ex.answers[ai].label)}”</h4><p><b>What is wrong:</b> ${here ? `Look at cell ${k} (${esc(nameOf(k))}). ` : ''}${o.why}</p><p><b>How to fix it:</b> ${o.fix} ${here ? show : `On a sheet that starts with the pasted table: ${show}`}</p>`;
    }
    const get = (c) => { try { return cell(c); } catch (_) { return NaN; } };
    // ---- the numbers on the student's sheet that are not data ----
    const grid = new Map(); for (let r = 1; r <= 60; r++) for (const c of COL) { const ref = c + r; if (base[ref] !== undefined && !steps.includes(ref) && !best.cells.includes(ref)) continue; const v = get(ref); if (isNum(v)) grid.set(ref, v); }
    const spot = (v, not = () => false) => [...grid].filter(([c, w]) => !best.cells.includes(c) && !not(c) && same(w, v, 1e-6)).map(([c]) => c);
    const start = best.cells.map((c) => +(ex.data[+c.slice(1) - 1] || [])[COL.indexOf(c[0])]), sheetX = best.cells.map((c) => { const v = get(c); return v === '' ? NaN : v; });
    let x = idx.map((i, k) => (i >= 0 ? vals[i] : sheetX[k]));
    const known = idx.map((i, k) => (i >= 0 ? k : -1)).filter((k) => k >= 0), unknown = idx.map((i, k) => (i < 0 ? k : -1)).filter((k) => k >= 0), own = unknown.length > 0, first = []; // first: mistakes before the model itself
    const goalVal = goalI >= 0 ? vals[goalI] : NaN, plans = (q.traps || []).filter((t) => t.plan).map((t) => ({ ...t, src: t, x: t.plan((k) => rightValue(base, at[k])) })).filter((t) => t.x && t.x.every(isNum));
    // the answers are not the decision cells: the same numbers times 10, or rounded
    if (known.length && !own && known.every((k) => isNum(x[k]) && isNum(sheetX[k])) && known.some((k) => !same(x[k], sheetX[k], 0.0005)) && known.some((k) => !same(sheetX[k], start[k]))) {
      const k0 = known.find((k) => sheetX[k] !== 0 && x[k] !== 0), k1 = x[k0] / sheetX[k0], rate = isNum(k1) && !same(k1, 1, 0.02) && known.length > 1 && known.every((k) => same(x[k], k1 * sheetX[k], 1e-4)), cells2 = known.map((k) => best.cells[k]).join(', ');
      const ends = known.every((k) => Math.abs(x[k] - sheetX[k]) <= 1), good = known.every((k) => same(sheetX[k], best.x[k], 0.002));
      if (rate) { first.push({ why: `Your answers are not the numbers of your plan. They are the numbers in your decision cells (${cells2}) ${k1 > 1 ? `times ${s(k1, 4)}` : `divided by ${s(1 / k1, 4)}`}. The table and the question already use the same unit, so nothing has to be changed.`, fix: `Take the decision cells themselves as your answers: <b>${cells2}</b>.` }); x = sheetX; }
      else if (good) return `<h4>Solver found the right plan, but your answers are other numbers</h4><p><b>What is wrong:</b> Your decision cells ${cells2} hold the best plan. But the cells you gave as answers show other numbers.${ends ? ' They are close to it, but they were rounded or changed afterwards. A changed plan is not the best one any more.' : ''}</p><p><b>How to fix it:</b> Take the decision cells themselves as your answers: <b>${cells2}</b>.</p>`;
    }
    // ---- where does the plan stand? In the cells of the pasted table, or in rows of the student's own ----
    const rows = [...new Set(best.cells.map((c) => c.slice(1)))].length, cols = best.cells.length / rows, planAt = {};
    const block = (ref, R, C) => Array.from({ length: R * C }, (_, i) => { const c = COL.indexOf(ref[0]) + (i % C); return c < 26 ? COL[c] + (+ref.slice(1) + Math.floor(i / C)) : ''; });
    const untouched = unknown.every((k) => !isNum(sheetX[k]) || sheetX[k] === start[k] || sheetX[k] === 0);
    if (own && untouched && known.every((k) => !same(sheetX[k], x[k]) || x[k] === 0)) {
      let fits = [], loose = []; const bin = whole.some((r) => r.op === 'bin' && list(r.l).length === best.cells.length);
      for (const c of grid.keys()) for (const [R, C, turned] of rows === 1 || cols === 1 ? [[rows, cols, false], [cols, rows, true]] : [[rows, cols, false]]) {
        const cs = block(c, R, C); if (cs.some((d) => !grid.has(d) || best.cells.includes(d))) continue;
        const v = cs.map((d) => grid.get(d)); if (v.every((t) => t === 0) || known.some((k) => !same(v[k], x[k], 1e-4))) continue;
        if (isNum(goalVal) && same(val(withPlan(v), goal), goalVal, 1e-5)) fits.push({ cs, v, turned }); else if (bin && v.every((t) => t === 0 || t === 1)) loose.push({ cs, v, turned });
      }
      const f = fits[0] || (loose.length === 1 ? loose[0] : null); if (f) { x = f.v; f.cs.forEach((c, i) => { if (!f.turned) planAt[best.cells[i]] = c; }); }
    }
    if (known.length > 1 && !Object.keys(planAt).length && known.some((k) => !same(sheetX[k], x[k], 1e-6)) && known.every((k) => isNum(x[k]))) for (const c of grid.keys()) { const cs = block(c, 1, known.length); if (known.every((k, i) => best.cells[k].slice(1) === best.cells[known[0]].slice(1)) && cs.every((d, i) => grid.has(d) && same(grid.get(d), x[known[i]], 1e-6))) { known.forEach((k, i) => { planAt[best.cells[k]] = cs[i]; }); break; } const dn = block(c, known.length, 1); if (new Set(known.map((k) => best.cells[k][0])).size === 1 && dn.every((d, i) => grid.has(d) && same(grid.get(d), x[known[i]], 1e-6))) { known.forEach((k, i) => { planAt[best.cells[k]] = dn[i]; }); break; } }
    // yes/no cells that were never filled in: a product with boxes counts as started
    let guessed = false; const ties = lines.filter((r) => best.cells.includes(r.l) && steps.includes(r.r) && refs(base[r.r]).some((c) => best.cells.includes(c)));
    if (own && ties.length && untouched && ties.every((r) => !isNum(get(r.r))) && known.every((k) => isNum(x[k])) && known.some((k) => x[k] !== 0)) {
      const y = x.slice(), z1 = x.slice(); ties.forEach((r) => { const i = best.cells.indexOf(refs(base[r.r]).find((c) => best.cells.includes(c))); y[i] = x[best.cells.indexOf(r.l)] > 1e-9 ? 1 : 0; z1[i] = 1; });
      const g = (v) => val(withPlan(v), goal); if (isNum(goalVal) && same(g(z1), goalVal, 1e-5) && !same(g(y), goalVal, 1e-5)) x = z1; else if (!isNum(goalVal) || !same(g(x.map((v) => (isNum(v) ? v : 0))), goalVal, 1e-5)) { x = y; guessed = true; }
    }
    const empty = own && x.every((v) => v === 0 || !isNum(v)), v0 = vals[ai];
    if (empty && c0 && isNum(v0) && v0 !== 0) { // the decision cells are empty: was the total found in another way?
      const byHand = overs.find((o) => o.step === c0 && same(wrongValue(base, o, c0), v0)) || (c0 === goal && isNum(goalVal) && plans.find((t) => same(val(withPlan(t.x), goal), goalVal))), mineCell = spot(v0)[0], bz0 = rightValue(base, goal);
      if (byHand && byHand.over && new Set(overs.filter((o) => o.step === c0 && same(wrongValue(base, o, c0), v0)).map((o) => o.why)).size > 1) return null;
      if (byHand) return `<h4>Your total does not come from a plan in Solver</h4><p><b>What is wrong:</b> ${mineCell && mineCell !== c0 ? `Look at cell ${mineCell}. ` : ''}${byHand.why}</p><p><b>How to fix it:</b> ${byHand.fix} The decision cells ${best.set.changing} on your sheet are still 0. Let <b>Solver</b> change them.</p>`;
      if (c0 === goal) return `<h4>Your total does not come from a plan in Solver</h4><p><b>What is wrong:</b> Your total ${s(v0, 2)}${mineCell && mineCell !== c0 ? ` (cell ${mineCell})` : ''} was worked out in your own way, without choosing a plan. The decision cells ${best.set.changing} on your sheet are still 0. ${(max ? v0 > bz0 : v0 < bz0) ? `No plan that follows all the rules can reach this total, so your way of counting leaves out a rule or a cost.` : `A plan with a ${max ? 'higher' : 'lower'} total is possible, so your way does not find the best one.`}</p><p><b>How to fix it:</b> Build the total from the decision cells: <code>${esc(base[goal])}</code>. Then open <b>Solver</b>, let it change ${best.set.changing}, and give it all the rules.</p>`;
    }
    if (empty && known.every((k) => isNum(x[k]))) {
      // the rules that a plan of only zeros breaks: these ask for something
      const zero = withPlan(best.cells.map(() => 0)), num = (r) => (/^[A-Z]/.test(r) ? val(zero, r) : +r), asks = best.rules.filter((rl) => ['>=', '='].includes(rl.op) && lines.some((r) => r.op === rl.op && list(rl.l).includes(r.l) && (rl.op === '=' ? Math.abs(val(zero, r.l) - num(r.r)) > 1e-6 : val(zero, r.l) < num(r.r) - 1e-6)));
      const bare = (c) => String(c).replace(/\$/g, ''), named = asks.map((rl) => `<b>${bare(rl.l)} ${rl.op === '=' ? '=' : '&gt;='} ${bare(rl.r)}</b>`).join(', ');
      const check = named ? ` Check that ${asks.length > 1 ? 'these rules are' : 'this rule is'} in the Solver window: ${named}.` : ' Check that all the rules of the question are in the Solver window.';
      return `<h4>Your plan is all zeros</h4><p>The decision cells ${best.set.changing} on your sheet are all 0.</p><p><b>If you have not used Solver yet:</b> open <b>Solver</b>, let it change these cells, and press Solve. Then use the new total as your answer.</p><p><b>If Solver gave you these zeros:</b> ${max ? `Solver may be set to <b>Min</b>. Doing nothing then gives the smallest total. This exercise needs <b>Max</b>.${named ? check : ''}` : `no rule in your Solver asks for anything. Doing nothing then gives the smallest total.${check}`} Then press Solve again.</p>`;
    }
    if (x.some((v) => !isNum(v))) return own ? null : ai === goalI ? null : '<p>Fill in all the decisions first. Then I can test your whole plan.</p>';
    const M = withPlan(x), out = [], plan = q.names.map((k, i) => `${esc(k)} = ${plain(x[i])}`).join(', '), z = val(M, goal), bz = rightValue(base, goal);
    if (x.some((v) => v < 0)) out.push('A decision cannot be negative here. Tick <b>Changing cells cannot be negative</b> in the Solver window.');
    const notWhole = best.rules.find((rl) => (rl.op === 'int' || rl.op === 'bin') && list(rl.l).some((c) => { const v = M.value(c); return Math.abs(v - Math.round(v)) > 1e-3 || (rl.op === 'bin' && (v < -1e-3 || v > 1.001)); }));
    if (notWhole) out.push(notWhole.op === 'int' ? 'These decisions must be <b>whole numbers</b>. Add a constraint of the type “whole number” for the changing cells.' : 'These decisions must be <b>0 or 1</b> (no or yes). Add a constraint of the type “yes or no”.');
    const broken = [];
    lines.forEach((rl) => { const v = M.value(rl.l), lim = /^[A-Z]/.test(rl.r) ? M.value(rl.r) : +rl.r, tol = 0.003 * Math.max(1, Math.abs(lim)), u = rl.unit; let t = '';
      if (rl.tell && ((rl.op === '<=' && v > lim + tol) || (rl.op === '>=' && v < lim - tol))) t = `<b>${esc(rl.name)}</b>: ${rl.tell}`;
      else if (rl.op === '<=' && v > lim + tol) t = `<b>${esc(rl.name)}</b>: your plan has ${s(v, 2)}${u}, but only ${s(lim, 2)}${u} ${u ? 'are' : 'is'} allowed.`;
      else if (rl.op === '>=' && v < lim - tol) t = `<b>${esc(rl.name)}</b>: your plan gives ${s(v, 2)}${u}, but at least ${s(lim, 2)}${u} ${u ? 'are' : 'is'} needed.`;
      else if (rl.op === '=' && Math.abs(v - lim) > tol) t = `<b>${esc(rl.name)}</b>: your plan gives ${s(v, 2)}${u}, but it must be exactly ${s(lim, 2)}${u}.`;
      if (t) { broken.push({ ...rl, v, lim }); out.push(t); } });
    const worse = max ? bz - z : z - bz, bad = out.length > 0 || worse > 0.002 * Math.max(1, Math.abs(bz)) || (worse > 1e-6 * Math.max(1, Math.abs(bz)) && !!c0 && (best.cells.includes(c0) || same(vals[ai], val(M, c0), 1e-6))), word = max ? 'gives' : q.counts ? 'needs' : 'costs', what = q.counts ? ` ${q.counts}` : '', fitted = grg && !max; // a fit has no plan and no cost
    // ---- the student's formula cells, also when they stand in other places than in the model ----
    const right = {}, mine = {}, place = {}; steps.forEach((c) => { right[c] = val(M, c); mine[c] = get(c); });
    const okAt = (c) => same(mine[c], right[c], 0.002) || Math.abs(mine[c] - right[c]) < 0.02 * Math.min(1, Math.abs(right[c]) || 1);
    const numeric = steps.filter((c) => isNum(mine[c])), follows = numeric.length === steps.length || (numeric.length >= 0.6 * steps.length && numeric.some(okAt)), busy = new Set();
    if (!follows) steps.forEach((c) => { if (isNum(mine[c]) && !okAt(c) && c !== goal) { mine[c] = NaN; busy.add(c); } });
    steps.forEach((c) => { if (isNum(mine[c]) || (c === goal && goalI >= 0) || !isNum(right[c]) || Math.abs(right[c]) < 1e-9 || steps.filter((d) => same(right[d], right[c], 1e-6)).length > 1) return; const f = spot(right[c], (d) => steps.includes(d) && isNum(mine[d]) || Object.values(planAt).includes(d)); if (f.length === 1) { place[c] = f[0]; mine[c] = right[c]; } });
    // a column of the student's own: a row that shows 0 stands next to the rows that were found by their number
    steps.forEach((c) => { if (isNum(mine[c]) || !isNum(right[c]) || Math.abs(right[c]) > 1e-9) return; const k = (Object.keys(at).find((y) => at[y] === c) || '').split('.'); if (!k[1]) return; const d = steps.find((y) => place[y] && (Object.keys(at).find((z1) => at[z1] === y) || '').startsWith(`${k[0]}.`)); if (!d) return; const p = place[d][0] + (+place[d].slice(1) + +c.slice(1) - +d.slice(1)); if (grid.has(p) && Math.abs(grid.get(p)) < 1e-9) { place[c] = p; mine[c] = right[c]; } });
    // two totals with the same number: when just as many cells show it, they are taken in the same order
    steps.forEach((c) => { if (isNum(mine[c]) || c === goal || !isNum(right[c]) || Math.abs(right[c]) < 1e-9) return; const G2 = steps.filter((d) => d !== goal && same(right[d], right[c], 1e-6)), f = G2.length > 1 && G2.every((d) => !isNum(mine[d])) ? spot(right[c], (d) => Object.values(planAt).includes(d) || Object.values(place).includes(d)) : []; if (f.length === G2.length && f.length > 1 && f.every((d) => d[0] === f[0][0] || d.slice(1) === f[0].slice(1))) G2.forEach((d, i) => { place[d] = f[i]; mine[d] = right[d]; }); });
    if (goalI >= 0 && isNum(goalVal) && !same(get(goal), goalVal, 1e-6)) { mine[goal] = goalVal; const f = spot(goalVal, (d) => d === goal); if (f.length) place[goal] = f[0]; }
    // a formula of the model, written with the student's own cells
    const cellAt = (c) => { try { return cell(c); } catch (_) { return { error: 1 }; } }, taken = (c) => { const v = cellAt(c); return v !== '' && v !== null && v !== undefined && !(typeof v === 'number' && isNaN(v)); };
    // a cell that the model needs and that is not on the student's sheet. When its place is taken by something else, it goes into a free column
    const fresh = (c) => { if (!steps.includes(c) || isNum(mine[c]) || !taken(c)) return ''; let k = COL.length - 1; while (k > 0 && !Array.from({ length: 40 }, (_, r) => COL[k] + (r + 1)).some((d) => taken(d) || base[d] !== undefined)) k--; return k + 2 < COL.length ? COL[k + 2] + c.slice(1) : ''; };
    const to = (c) => planAt[c] || place[c] || fresh(c) || c, tr = (f) => String(f).replace(/(\$?)([A-Z])(\$?)(\d+)(?::(\$?)([A-Z])(\$?)(\d+))?/g, (m, a, b, c, d, e2, f2, g, h) => { const p1 = to(b + d); if (!f2) return p1 === b + d ? m : `${a}${p1[0]}${c}${p1.slice(1)}`; const all = list(b + d + ':' + f2 + h), p2 = to(f2 + h), want = list(`${p1}:${p2}`); return p1 === b + d || all.some((k, i) => to(k) !== want[i]) ? m : `${a}${p1[0]}${c}${p1.slice(1)}:${e2}${p2[0]}${g}${p2.slice(1)}`; });
    const slot = (c) => place[c] || fresh(c) || c, missingCell = (c) => steps.includes(c) && !isNum(mine[c]);
    // a helper total that is not on the sheet and that no rule needs goes straight into the formula: making + storage in one cell
    const inRule = new Set(lines.flatMap((r) => [r.l, r.r])), src = (c) => { const f = String(base[c]); if (!missingCell(c) && c !== goal) return f; return swapAfter(f, ':$A-Z', '[A-Z]\\d+(?![\\d:])', (m) => ((missingCell(m) || slot(m) === slot(c) || (c === goal && place[m] && !okAt(goal) && refs(base[m]).some(missingCell))) && !inRule.has(m) && !(Object.keys(at).find((k) => at[k] === m) || '.').includes('.') && m !== goal ? (/^=[A-Z]\d+(\+[A-Z]\d+)*$/.test(f) ? src(m).slice(1) : `(${src(m).slice(1)})`) : m)); };
    const write = (c) => (missingCell(c) ? `§P${c}§ ` : ''), writeAll = (cs) => { const L = cs.filter(missingCell); return L.length ? `§P${L.join('_')}§` : ''; };
    // the cells that are not on the sheet yet, with the formula to type. Each one is named only once in the whole text
    const prepare = (cs, told) => { const L = [], go = (c) => { if (!missingCell(c) || told.has(c)) return; told.add(c); refs(src(c)).forEach(go); L.push(c); }; cs.forEach(go); if (!L.length) return '';
      const keyOf = (c) => Object.keys(at).find((k) => at[k] === c) || c, out1 = [], zero0 = (C) => C.every((c) => Math.abs(right[c]) < 1e-9) && [...grid].some(([d, v]) => v === 0 && base[d] === undefined), low = (c) => esc(nameOf(c)); let one = [];
      const flush = () => { if (!one.length) return; const zeroes = zero0(one); one.sort((a, b) => (slot(a)[0] === slot(b)[0] ? +slot(a).slice(1) - +slot(b).slice(1) : 0)); out1.push(one.length === 1 ? `${zeroes ? 'If your sheet has no cell for' : 'Your sheet has no cell for'} “${low(one[0])}”${zeroes ? ' yet, type' : ' yet. Type'} in ${slot(one[0])}: <code>${esc(tr(src(one[0])))}</code>.` : `${zeroes ? 'If your sheet has no cells for these numbers yet, type them' : 'Your sheet has no cells for these numbers yet. Type them'} first: ${one.map((c) => `“${low(c)}” in ${slot(c)} <code>${esc(tr(src(c)))}</code>`).join('; ')}.`); one = []; };
      const done = new Set(); L.forEach((c) => { if (done.has(c)) return; const k = keyOf(c).split('.')[0], st = (e.steps || []).find((y) => y.key === k && y.count && !y.own), all = st ? L.filter((d) => keyOf(d).startsWith(`${k}.`)).sort((a, b) => +a.slice(1) - +b.slice(1)) : [];
        const f0 = all.length > 1 ? tr(src(all[0])) : '', same1 = all.length > 1 && all.every((d, i) => +d.slice(1) === +all[0].slice(1) + i && slot(d)[0] === slot(all[0])[0] && (() => { try { return shiftFormula(f0, 0, i) === tr(src(d)); } catch (_) { return false; } })());
        if (!same1) { done.add(c); one.push(c); return; } flush(); const zeroes = zero0(all); all.forEach((d) => done.add(d)); out1.push(`${zeroes ? 'If your sheet has no cells for' : 'Your sheet has no cells for'} “${esc(st.name)}”${zeroes ? ' yet, type' : ' yet. Type'} in ${slot(all[0])}: <code>${esc(f0)}</code> and fill it down to ${slot(all[all.length - 1])}.`); });
      flush(); return `${out1.join(' ')} `; };
    // the rules as they must stand in the Solver window, with the cells of this sheet
    const ruleText = (r) => { if (r.op === 'int') return `${tr(r.l)} whole numbers`; if (r.op === 'bin') return `${tr(r.l)} yes or no`; const sg1 = { '<=': '≤', '>=': '≥', '=': '=' }[r.op], A = list(r.l), Z = list(r.r), run1 = (L) => { const M1 = L.map(to); return M1.every((d, i) => d[0] === M1[0][0] && +d.slice(1) === +M1[0].slice(1) + i) ? M1 : (M1.every((d, i) => COL.indexOf(d[0]) === COL.indexOf(M1[0][0]) + i && d.slice(1) === M1[0].slice(1)) ? M1 : null); }, span = (L) => (L.length > 1 ? `${L[0]}:${L[L.length - 1]}` : L[0]);
      if (A.length > 1 && !(run1(A) && (Z.length < 2 || run1(Z)))) return A.map((c, i) => `${to(c)} ${sg1} ${Z.length ? to(Z[Z.length === 1 ? 0 : i]) : r.r}`).join('; ');
      return `${span(A.map(to))} ${sg1} ${Z.length ? span(Z.map(to)) : r.r}`; };
    const ruleCells = [goal, ...lines.flatMap((r) => [r.l, r.r])].filter((c) => steps.includes(c));
    env.finish = (h) => { const told = new Set(); let t = h.replace(/§P(\w+)§ ?/g, (_, c) => prepare(c.split('_'), told));
      if (t.includes('§S§')) { const n1 = (t.match(/<b>What is wrong:/g) || []).length; const { pre, set } = settingsNow(told, t); if (n1 > 1) { t = t.replace(/ ?§S§/g, ''); t = t.replace('<p>Then press Solve again.</p>', `${pre ? `<p><b>Before you run Solver again:</b> ${pre}</p>` : ''}<p><b>Then run Solver again:</b> ${set}</p>`); } else t = t.replace('§S§', `${pre}In the Solver window: ${set}`).replace(/ ?§S§/g, ''); }
      return t.replace(/(<\/code>)?\. \.(?= |<)/g, '$1.').replace(/ +(<\/p>)/g, '$1').replace(/ {2,}/g, ' '); };
    const code = (c) => { const f9 = src(c), k = Object.keys(at).find((y) => at[y] === c) || '', st = (e.steps || []).find((y) => y.count && y.own && k.startsWith(`${y.key}.`)), more = st ? list(`${at[`${st.key}.1`]}:${at[`${st.key}.${st.count}`]}`).filter((d) => d !== c && isNum(mine[d]) && !okAt(d)) : []; return `The right formula in ${slot(c)} is <code>${esc(tr(f9))}</code>${more.length ? `. The other rows: ${more.map((d) => `${d} <code>${esc(tr(base[d]))}</code>`).join(', ')}` : ''}${refs(src(c)).some(missingCell) ? `. ${writeAll(refs(src(c)))}` : ''}`; };
    const others = (skip) => (follows ? Object.fromEntries(steps.filter((c) => c !== skip && isNum(mine[c])).map((c) => [c, String(mine[c])])) : {});
    const local = (c, f = base[c]) => val(withPlan(x, { ...others(c), [c]: f }), c); // this one formula, with the student's own numbers before it
    const loc = {}; steps.forEach((c) => { loc[c] = isNum(mine[c]) ? local(c) : right[c]; });
    const off = (c) => isNum(mine[c]) && isNum(loc[c]) && !same(mine[c], loc[c], bad ? 0.0005 : 0.0015) && Math.abs(mine[c] - loc[c]) > 0.002 * Math.min(1, Math.abs(loc[c]) || 1);
    // the formula cells that are wrong by themselves, with the reason
    const wrongCells = (among) => {
      const found = [], used = new Set(), cands = [];
      overs.forEach((o) => { const cs = Object.keys(o.over).filter((d) => among.has(d) && isNum(mine[d])); let err = 0, miss = 0, still = 0; const hits = cs.filter((d) => { const w = local(d, o.over[d]); if (!off(d)) { if (isNum(w) && !same(w, mine[d])) miss++; else still++; return false; } const r = isNum(w) ? Math.abs(w - mine[d]) / Math.max(1e-9, Math.abs(mine[d]), Math.abs(w)) : 1; if (r > 0.0005 || Math.abs(w - mine[d]) * 4 > Math.abs(loc[d] - mine[d])) { miss++; return false; } err = Math.max(err, r); return true; }); if (hits.length && !(miss > hits.length && hits.every((d) => Number.isInteger(mine[d]) && Math.abs(mine[d]) < 50))) cands.push({ o, hits, err: err < 1e-6 ? 0 : err < 5e-5 ? 1 : 2, miss: miss + (still > hits.length ? 0.5 : 0) }); });
      cands.sort((a, b) => a.err - b.err || Math.floor(a.miss) - Math.floor(b.miss) || b.hits.length - a.hits.length || a.miss - b.miss).forEach(({ o, hits }) => { if (hits.some((d) => used.has(d))) return; Object.keys(o.over).forEach((d) => used.add(d)); const c = hits[0];
        const dropped = c === goal && !grg && !q.counts && !/left|leave|counted only|too early|too late|forgot/i.test(o.why) && x.filter((v) => v).length > 1 ? x.map((_, i) => i).filter((i) => x[i] && !whole.some((r) => r.op === 'bin' && list(r.l).includes(best.cells[i])) && same(val(withPlan(x.map((v, j) => (j === i ? 0 : v))), goal), mine[goal], 1e-5)) : [];
        if (dropped.length === 1) { const i = dropped[0]; found.push({ why: `Look at cell ${slot(c)} (${esc(nameOf(c))}). Your total leaves out <b>${esc(q.names[i])}</b> (cell ${to(best.cells[i])}).${i === x.length - 1 ? ' That happens when a range stops one cell too early.' : i === 0 ? ' That happens when a range starts one cell too late.' : ''}`, fix: `The formula must go over all decision cells, ${tr(best.set.changing)}. ${code(c)}`, over: o.over, cell: c }); return; }
        found.push({ why: `Look at cell ${slot(c)} (${esc(nameOf(c))}). ${o.why}`, fix: `${end(o.fix)} ${code(c)}`, over: o.over, cell: c }); });
      if (notWhole) return { found, used };
      const wrong = steps.filter((c) => among.has(c) && off(c) && !used.has(c) && (follows || (!grg && c === goal && !refs(base[c]).some((d) => steps.includes(d))))), keyOf = (c) => (Object.keys(at).find((y) => at[y] === c) || c), col = (c) => keyOf(c).split('.')[0], done = new Set();
      const swap = wrong.length && pairs.find(([a, b2]) => a !== b2 && !same(+base[a], +base[b2]) && [a, b2].every((d) => wrong.some((c) => refs(base[c]).includes(d))) && wrong.every((c) => { const raw = { ...others(c), [a]: base[b2], [b2]: base[a] }; return refs(base[c]).some((d) => d === a || d === b2) && same(val(withPlan(x, raw), c), mine[c], 1e-5); }));
      if (swap) { const [a, b2, what, n1, n2] = swap; found.push({ why: `Look at ${wrong.length > 1 ? 'the cells' : 'cell'} ${wrong.map(slot).join(' and ')} (${wrong.map((c) => esc(nameOf(c))).join(' and ')}). Two numbers of the table have changed places${what ? ` in “${esc(what)}”` : ''}: ${esc(n1)} got the number of ${esc(n2)}, and the other way round.`, fix: `${esc(n1)} has ${s(+base[a], 4)} (cell ${a}) and ${esc(n2)} has ${s(+base[b2], 4)} (cell ${b2}). ${wrong.map(code).join('. ')}`, over: { [a]: base[b2], [b2]: base[a] }, cell: wrong[0], all: wrong }); return { found, used }; }
      wrong.forEach((c) => { if (done.has(c)) return; const more = wrong.filter((d) => d !== c && col(d) === col(c) && keyOf(c).includes('.')); [c, ...more].forEach((d) => { done.add(d); used.add(d); });
        const f1 = base[at[`${col(c)}.1`]], r1 = at[`${col(c)}.1`], dr = f1 && +c.slice(1) - +r1.slice(1);
        // filled down without $: the formula of the first row, with every cell moved down
        if (dr > 0) { const toks = [...new Set(String(f1).match(/\$?[A-Z]\$\d+(?::\$?[A-Z]\$\d+)?/g) || [])]; for (const L of [toks, ...toks.map((t) => [t])]) { const bare = L.reduce((f, t) => f.split(t).join(t.replace(/\$/g, '')), f1), mv = (d) => shiftFormula(bare, 0, +d.slice(1) - +r1.slice(1)); if (bare !== f1 && [c, ...more].every((d) => same(local(d, mv(d)), mine[d], 1e-5))) { const t = L[0].replace(/\$/g, '');
          found.push({ why: `Look at cell ${slot(c)} (${esc(nameOf(c))}). The formula in the first row is right, but the $ signs are missing. When you fill it down, every cell without a $ moves down too. So ${t} became ${shiftFormula('=' + t, 0, dr).slice(1)} in cell ${slot(c)}, and Solver works with a wrong number.`, fix: `${L.length > 1 ? 'These cells' : 'This part'} must stay the same in every row. Write ${L.map((q2) => `<b>${q2}</b>`).join(' and ')} with $ signs in the first row and fill it down again. The right formula in ${slot(c)} is <code>${esc(tr(base[c]))}</code>`, over: Object.fromEntries([c, ...more].map((d) => [d, mv(d)])), cell: c, all: [c, ...more] }); return; } } }
        // one cell of the formula is another cell of the table, or a range starts in the wrong place
        const toks = [...new Set(String(base[c]).match(/\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?/g) || [])], dataCells = Object.keys(base).filter((d) => !steps.includes(d) && !best.cells.includes(d) && base[d] !== '' && isNum(+base[d])), put = [];
        toks.forEach((t) => { const p = t.replace(/\$/g, ''); if (p.includes(':')) { [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dy]) => { let g = ''; try { g = shiftFormula('=' + p, dx, dy).slice(1); } catch (_) { return; } if (!/#/.test(g)) put.push([p, g, base[c].split(t).join(g)]); }); const m = p.match(/^([A-Z])(\d+):([A-Z])(\d+)$/); if (m && m[1] !== m[3]) put.push([p, `${m[1]}${m[2]}:${COL[COL.indexOf(m[3]) - 1]}${m[4]}`, '']); } else if (dataCells.includes(p)) dataCells.forEach((d) => { if (d !== p) put.push([p, d, base[c].replace(new RegExp(`${t.replace(/\$/g, '\\$')}(?!\\d)`, 'g'), d)]); }); });
        const hit = put.filter(([, g, f]) => f && !list(g).some((d) => base[d] !== undefined && !isNum(+base[d]) && !String(base[d]).startsWith('=')) && same(local(c, f), mine[c], 1e-6)), label = (d) => esc(`${rowText(d) || d}`);
        const sp = String(base[c]).match(/^=SUMPRODUCT\((\$?[A-Z]\$?\d+:\$?[A-Z]\$?\d+),(\$?[A-Z]\$?\d+:\$?[A-Z]\$?\d+)\)$/), part = [];
        if (sp) { const L = [list(sp[1]), list(sp[2])], di = L.findIndex((q2) => q2.every((d) => dataCells.includes(d))); if (di >= 0 && L[0].length === L[1].length) L[di].forEach((p, i) => dataCells.forEach((d) => { if (d === p || same(+base[d], +base[p])) return; const f = `${base[c]}+(${d}-${p})*${L[1 - di][i]}`; if (same(local(c, f), mine[c], 1e-6)) part.push({ p, d, f, far: (d[0] === p[0] ? 0 : 10) + Math.abs(+d.slice(1) - +p.slice(1)) + Math.abs(COL.indexOf(d[0]) - COL.indexOf(p[0])), who: q.names[best.cells.indexOf(L[1 - di][i])] }); })); part.sort((a, b2) => a.far - b2.far); }
        if (part.length && (part[0].far < 10 || !hit.length) && part.every((t) => t.p === part[0].p)) { const { p, d, f, who } = part[0], iw = q.names.indexOf(who), sub = c === goal && sp && iw >= 0 ? (() => { const Dc = [list(sp[1]), list(sp[2])].find((L) => L.every((y) => dataCells.includes(y))), w1 = x.map((v, i) => v * (i === iw ? +base[d] : +base[Dc[i]])), hit1 = []; for (let a = 0; a <= iw; a++) for (let b1 = iw; b1 < x.length; b1++) { if (a === 0 && b1 === x.length - 1) continue; const y = spot(w1.slice(a, b1 + 1).reduce((t, v) => t + v, 0), (z1) => base[z1] !== undefined || steps.includes(z1)); if (y.length === 1) hit1.push(y[0]); } return hit1[0] || ''; })() : '';
          found.push({ why: `Look at cell ${sub ? `${sub} (a part of “${esc(nameOf(c))}”)` : `${slot(c)} (${esc(nameOf(c))})`}. Your number comes out when ${who ? `the cell of <b>${esc(who)}</b> is` : 'one part is'} multiplied by ${s(+base[d], 4)}, the number in cell ${d} (${label(d)}). But this place needs ${s(+base[p], 4)}, the number in cell ${p} (${label(p)}).`, fix: `${sub ? `In ${sub}, use ${s(+base[p], 4)} (cell ${p}) and not ${s(+base[d], 4)}. ` : ''}${code(c)}`, over: { [c]: f }, cell: c, all: [c, ...more] }); return; }
        if (hit.length === 1) { const [p, g, f] = hit[0]; found.push({ why: `Look at cell ${slot(c)} (${esc(nameOf(c))}). ${p.includes(':') ? `One range stands in the wrong place: your number fits ${g}, but the numbers you need are in ${p}.${/^=SUMPRODUCT/.test(base[c]) ? ' So each decision is multiplied by a wrong number.' : ''}` : `Your number comes out when ${g} (${label(g)}) stands in the formula instead of ${p} (${label(p)}).`}`, fix: code(c), over: { [c]: f }, cell: c, all: [c, ...more] }); return; }
        const ty = typedIn(c); if (ty) { const { d, v, how, twin } = ty; found.push({ why: `Look at cell ${slot(c)} (${esc(nameOf(c))}). Your number comes out when <b>${numText(v)}</b> stands where <b>${numText(+base[d])}</b> must stand (cell ${d}, ${tagOf(d)}). ${how}${twin ? ` The same result also comes from <b>${numText(twin.v)}</b> in place of <b>${numText(+base[twin.d])}</b> (cell ${twin.d}, ${tagOf(twin.d)}), so check both numbers.` : ''}`, fix: `Click the cell of the table instead of typing the number. Then it cannot go wrong. ${code(c)}`, over: { [d]: String(v) }, cell: c, all: [c, ...more] }); return; }
        for (const o of overs) { if (o.step !== c || Object.keys(o.over).length > 1 || /-by-hand|-rounded/.test(o.id)) continue; const t2 = typedIn(c, o.over[c]); if (!t2 || t2.rank || t2.twin) continue; const { d, v } = t2;
          found.push({ why: `Look at cell ${slot(c)} (${esc(nameOf(c))}). Two things go wrong here. First: <b>${numText(v)}</b> stands where <b>${numText(+base[d])}</b> must stand (cell ${d}, ${tagOf(d)}). The digits are in the wrong order. Second: ${o.why}`, fix: `${end(o.fix)} And click the cells of the table instead of typing the numbers. ${code(c)}`, over: { ...o.over, [d]: String(v) }, cell: c, all: [c, ...more] }); return; }
        const ones = toks.map((t) => t.replace(/\$/g, '')).filter((t) => dataCells.includes(t)), two = ones.flatMap((a, i) => ones.slice(i + 1).map((b2) => [a, b2])).filter(([a, b2]) => !same(+base[a], +base[b2]) && same(val(withPlan(x, { ...others(c), [a]: base[b2], [b2]: base[a] }), c), mine[c], 1e-6));
        if (two.length === 1) { const [a, b2] = two[0]; found.push({ why: `Look at cell ${slot(c)} (${esc(nameOf(c))}). Two numbers of the formula have changed places: ${numText(+base[a])} (cell ${a}, ${tagOf(a)}) and ${numText(+base[b2])} (cell ${b2}, ${tagOf(b2)}).`, fix: code(c), over: { [c]: String(base[c]).replace(/\$?([A-Z])\$?(\d+)/g, (m, p, r) => (p + r === a ? b2 : p + r === b2 ? a : m)) }, cell: c, all: [c, ...more] }); return; }
        found.push({ why: `The formula in cell ${slot(c)} is not right. It should give: ${about(c)}. For your plan that is ${s(loc[c], 2)}, but your cell shows ${s(mine[c], 2)}. When this cell is wrong, Solver works with a wrong number.`, fix: `${code(c)}${more.length ? `. Correct the other rows in the same way: ${more.slice(0, 6).map((d) => `${slot(d)} <code>${esc(tr(base[d]))}</code>`).join(', ')}` : ''}`, cell: c, all: [c, ...more] }); });
      return { found, used };
    };
    // one number of the table typed wrong inside a formula: which value in its place gives the student's result?
    const numText = (v) => String(+(+v).toPrecision(10)), headOf = (d) => { const j = COL.indexOf(d[0]); for (let h = +d.slice(1) - 2; h >= 0; h--) if (text(h, j)) return text(h, j); return ''; }, tagOf = (d) => esc([rowText(d), (Object.keys(at).find((k) => at[k] === d) || '').includes('.') ? headOf(d) : ''].filter(Boolean).join(', ') || nameOf(d));
    const typedIn = (c, slipF) => {
      const hits = []; [...new Set(refs(base[c]))].filter((d) => !steps.includes(d) && !best.cells.includes(d) && base[d] !== '' && isNum(+base[d]) && +base[d] !== 0).forEach((d) => {
        const at0 = (v) => val(withPlan(x, { ...others(c), ...(slipF ? { [c]: slipF } : {}), [d]: String(v) }), c), R = +base[d], f0 = at0(0), f1 = at0(R), v0 = ((mine[c] - f0) * R) / (f1 - f0); if (!isNum(v0) || v0 <= 0) return;
        const S = numText(R), dec = (S.split('.')[1] || '').length, v = [...Array(dec + 2).keys()].map((k) => +v0.toFixed(k)).find((k) => k > 0 && k !== R && same(at0(k), mine[c], 1e-6)); if (v === undefined) return;
        const V = numText(v), dg = (z1) => z1.replace(/\D/g, '').replace(/^0+/, ''), a = dg(S), b2 = dg(V), sorted = (z1) => z1.split('').sort().join('');
        if (a.length > 1 && a.length === b2.length && a !== b2 && sorted(a) === sorted(b2)) hits.push({ d, v, rank: 0, how: 'The digits stand in the wrong order.' });
        else if (a.replace(/0+$/, '') === b2.replace(/0+$/, '')) hits.push({ d, v, rank: 1, how: `That is ${v > R ? `${numText(v / R)} times too large` : `${numText(R / v)} times too small`}.` });
        else if (a.length > 1 && b2.length && (a.startsWith(b2) || b2.startsWith(a))) hits.push({ d, v, rank: 1, how: a.length > b2.length ? 'The last part of the number is missing.' : 'There is one digit too many.' });
        else if (a.length > 2 && a.length === b2.length && a.split('').filter((q2, i) => q2 !== b2[i]).length === 1) hits.push({ d, v, rank: 2, how: 'One digit is wrong.' });
      }); hits.sort((p1, p2) => p1.rank - p2.rank); const top = hits.filter((k) => k.rank === hits[0].rank); return !hits.length || top.length > 2 || (top.length > 1 && top[0].rank) ? null : { ...top[0], twin: top[1] };
    };
    // a slip with mark: a helper cell of the student that shows this number is the place of the mistake
    const markOf = (o) => { if (!o.mark) return ''; const v = val(withPlan(x, { Z99: '=' + fill(o.mark) }), 'Z99'), m = isNum(v) && v !== 0 ? spot(v, (d) => steps.includes(d) || base[d] !== undefined).pop() : ''; return m ? `Look at cell ${m}. ` : ''; };
    const end = (t) => `${t}${/[.!?§]$/.test(t.replace(/<[^>]+>/g, '').trim()) ? '' : '.'}`;
    const note = guessed ? '<p>(Your yes/no cells are still empty. So I counted a product as started when you make boxes of it.)</p>' : '';
    // the student's plan next to the best plan, in words: which decision is too high or too low, and what that costs
    const settings = () => '§S§', yesNoX = whole.some((r) => r.op === 'bin');
    // before Solver runs: every cell it needs must be on the sheet, and the total that it looks at must be right
    const settingsNow = (told, text1) => { const g = slot(goal), pre = prepare(ruleCells.filter((c) => !text1.includes(`right formula in ${slot(c)} is`)), told), named = text1.includes(`right formula in ${g} is`) || told.has(goal); let fixG = '';
      if (!named && isNum(mine[goal]) && !grg) { if (!okAt(goal)) { const ups = [...chainOf(goal)].filter((d) => d !== goal && steps.includes(d)); if (!ups.some((d) => text1.includes(`right formula in ${slot(d)} is`))) fixG = `First correct ${g}. It shows ${s(mine[goal], 2)}, but for your plan “${esc(nameOf(goal))}” is ${s(right[goal], 2)}. The right formula in ${g} is <code>${esc(tr(src(goal)))}</code>. ${prepare(refs(src(goal)), told)}`; }
        else if (!q.counts && !yesNoX && x.length === 2 && x.every((v) => Math.abs(v) > 1e-6) && overs.some((o) => o.step === goal && !/-by-hand|-rounded/.test(o.id) && /cross|other product|swap/.test(o.why) && same(val(withPlan(x, o.over), goal), right[goal], 1e-9) && !same(val(withPlan(best.x, o.over), goal), bz, 1e-3))) fixG = `First check the formula in ${g}. With equal amounts, a formula with the profits swapped gives the same total. So I cannot see from the number if yours is right. The right formula in ${g} is <code>${esc(tr(src(goal)))}</code>. ${prepare(refs(src(goal)), told)}`; }
      return { pre: `${fixG}${pre}`, set: `set <b>${g}</b> to <b>${max ? 'Max' : 'Min'}</b>, change <b>${tr(best.set.changing)}</b>${best.rules.length ? `, with these rules: ${best.rules.map(ruleText).join('; ')}` : ''}.` }; };
    const compare = () => {
      const nm = (L) => L.map((i) => `<b>${esc(q.names[i])}</b>`).join(', ').replace(/, ([^,]*)$/, ' and $1'), is = (L) => (L.length > 1 ? 'are' : 'is'), Z = (y) => val(withPlan(y), goal), m2 = (v) => s(Math.abs(v), Math.abs(v) < 1 ? 4 : 2), bins = whole.filter((r) => r.op === 'bin').flatMap((r) => list(r.l));
      if (q.counts) { // more than one best plan is possible, so look at the days with too many people
        const B0 = new SheetModel(base), rows1 = lines.filter((r) => r.op === '>=' && steps.includes(r.l)).map((r) => ({ r, v: val(M, r.l), n: val(M, r.r) })), top = rows1.slice().sort((a, b2) => (b2.v - b2.n) - (a.v - a.n)).slice(0, 2).filter((t) => t.v - t.n > 0.5); const waste = rows1.reduce((t, k) => t + k.v - k.n, 0), bw = lines.filter((r) => r.op === '>=' && steps.includes(r.l)).reduce((t, r) => t + val(B0, r.l) - val(B0, r.r), 0);
        return top.length && waste > bw + 0.5 ? `Your starts do not fit together well: ${top.map((t) => `on ${esc(t.r.name)} ${s(t.v, 0)} ${q.counts} are at work, but only ${s(t.n, 0)} are needed`).join(', and ')}. Other start days spread the days off better, so fewer ${q.counts} are enough.` : '';
      }
      const d = x.map((v, i) => ({ i, d: v - best.x[i] })).filter((t) => Math.abs(t.d) > 0.004 * Math.max(0.01, Math.abs(best.x[t.i]))), yes = d.filter((t) => bins.includes(best.cells[t.i])), num1 = d.filter((t) => !bins.includes(best.cells[t.i])); if (!d.length) return '';
      const gain = max ? 1 : -1, verb = max ? 'earns' : 'costs';
      if (!num1.length || yes.length) { const inn = yes.filter((t) => t.d > 0).map((t) => t.i), outs = yes.filter((t) => t.d < 0).map((t) => t.i), only = num1.length === 0, say = (i) => { const w = coefOf(i); return `<b>${esc(q.names[i])}</b>${only && isNum(w) ? ` (${s(w, 2)})` : ''}`; }, sum = (L) => L.reduce((t, i) => t + coefOf(i), 0);
        const strip1 = (t) => t.replace(/<b>Start ([^<]+)<\/b>/g, '<b>$1</b>'), L1 = inn.map(say).join(' and '), L2 = outs.map(say).join(' and ');
        const t1 = strip1(!inn.length ? `Your plan leaves out ${L2}, but the best plan has it in.` : !outs.length ? `Your plan has ${L1} in it, but the best plan leaves it out.` : `Your plan has ${L1} in it, and leaves out ${L2}. In the best plan it is the other way round.`);
        return only ? `${t1}${outs.length && inn.length && sum(outs) > sum(inn) ? ` ${outs.length > 1 ? 'Together they bring' : 'That brings'} more (${s(sum(outs), 2)} against ${s(sum(inn), 2)}), and all the rules are still kept.` : !inn.length && !broken.length ? ` All the rules leave room for it.` : ''}` : `${t1} The best plan ends ${s(Math.abs(bz - z), 2)} ${max ? 'higher' : 'lower'}, with all set-up costs counted.`.replace(', with all set-up costs counted', best.cells.length > bins.length ? ', after all fees' : ''); }
      const hi = d.filter((t) => t.d > 0).map((t) => t.i), lo = d.filter((t) => t.d < 0).map((t) => t.i);
      const heads = `Compared with the best ${fitted ? 'fit' : 'plan'}: ${[hi.length ? `too high ${is(hi)} ${nm(hi)}` : '', lo.length ? `too low ${is(lo)} ${nm(lo)}` : ''].filter(Boolean).join(', and ')}.`;
      if (grg) { // one small step in the right direction: does it help by itself?
        const st = d.map((t) => { const gap = Math.abs(t.d), h = [100, 10, 1, 0.5, 0.1, 0.01, 0.001, 0.0001].find((k) => k <= 0.6 * gap && k <= 0.05 * Math.max(Math.abs(x[t.i]), Math.abs(best.x[t.i]))) || gap / 2, y = x.slice(); y[t.i] -= Math.sign(t.d) * h; return { ...t, h, z1: Z(y) }; }).filter((t) => (t.z1 - z) * gain > 1e-6 * Math.abs(z))[0];
        return `${heads}${st && !fitted ? ` You can test this: ${st.d < 0 ? 'raise' : 'lower'} only ${nm([st.i])} by ${m2(st.h)}, and the total goes ${max ? 'up' : 'down'} from ${s(z, 2)} to ${s(st.z1, 2)}. So you have not reached the best point yet.` : ''}`; }
      if (d.length > 4) { const big = (L) => L.slice().sort((a, b2) => Math.abs(x[b2] - best.x[b2]) - Math.abs(x[a] - best.x[a]))[0]; return `The largest differences from the best plan: ${[hi.length ? `<b>${esc(q.names[big(hi)])}</b> is too high` : '', lo.length ? `<b>${esc(q.names[big(lo)])}</b> is too low` : ''].filter(Boolean).join(', and ')}. Your plan ${max ? 'earns' : 'costs'} ${m2(bz - z)} ${max ? 'less' : 'more'} than the best one.`; }
      const part = (L) => Z(x.map((v, i) => (L.includes(i) ? best.x[i] : v))) - z, up = part(lo), dn = part(hi);
      let money = '';
      if (max && up > 0 && dn <= 0 && lo.length) money = hi.length ? ` Bringing ${nm(lo)} up to the best plan earns ${m2(up)} extra, and bringing ${nm(hi)} down takes away only ${m2(dn)}.` : ` Bringing ${nm(lo)} up earns ${m2(up)} extra, and all the limits still allow it.`;
      if (!max && dn < 0 && up >= 0 && hi.length) money = lo.length ? ` Bringing ${nm(hi)} down to the best plan saves ${m2(dn)}, and bringing ${nm(lo)} up costs only ${m2(up)}.` : ` Bringing ${nm(hi)} down saves ${m2(dn)}, and all the rules are still kept.`;
      const extra1 = lines.filter((r) => r.op === '>=' && steps.includes(r.l)).map((r) => ({ r, over: val(M, r.l) - val(M, r.r), bo: rightValue(base, r.l) - (/^[A-Z]/.test(r.r) ? rightValue(base, r.r) : +r.r) })).filter((t) => t.over > 0.02 * Math.max(10, Math.abs(val(M, t.r.l))) && t.bo < 0.01 * t.over).slice(0, 1);
      return `${heads}${money}${extra1.map((t) => ` Your plan also has ${s(t.over, 2)}${t.r.unit} more than needed at “${esc(t.r.name)}”.`).join('')}`;
    };
    const coefOf = (i) => { const y = best.cells.map(() => 0), z0 = val(withPlan(y), goal); y[i] = 1; return val(withPlan(y), goal) - z0; };
    // the total is wrong because of one helper value, also when that value stands in a cell of the student's own
    const stepSlip = () => {
      const up = new Set([...chainOf(goal)].filter((d) => steps.includes(d) && d !== goal && !(isNum(mine[d]) && !place[d] && (okAt(d) || (follows && !off(d)))))), hits = overs.filter((o) => up.has(o.step) && !/-by-hand|-rounded/.test(o.id) && same(val(withPlan(x, o.over), goal), goalVal, 1e-6)).map((o) => ({ o, at: spot(val(withPlan(x, o.over), o.step), (d) => base[d] !== undefined && !steps.includes(d))[0] })), seen1 = hits.filter((h) => h.at), h = seen1[0] || (new Set(hits.map((k) => k.o.why)).size === 1 ? hits[0] : null);
      if (!h) return null; const c = h.o.step; if (h.at) place[c] = h.at; else if (place[c]) { delete place[c]; mine[c] = NaN; }
      return { why: `${h.at ? `Look at cell ${h.at} (${esc(nameOf(c))}). ` : `Look at how you worked out “${esc(nameOf(c))}”. `}${h.o.why}`, fix: `${end(h.o.fix)} ${code(!h.at && missingCell(c) && isNum(mine[goal]) ? goal : c)}`, over: h.o.over, cell: c };
    };
    if (bad) {
      // rules added up into one: the sum of the limits stands on the sheet, and the plan only keeps this sum
      let merged = null; if (!grg && e.traps !== false) for (const op of ['<=', '>=']) { const all = lines.filter((r) => r.op === op && steps.includes(r.l) && /^[A-Z]/.test(r.r)), sets = []; for (let m = 3; m < 2 ** Math.min(all.length, 6); m++) { const L = all.filter((_, i) => (m >> i) & 1); if (L.length > 1 && new Set(L.map((r) => r.r)).size === L.length) sets.push(L); }
        for (const L of sets.sort((a, b2) => b2.length - a.length)) { const sum = L.reduce((t, r) => t + val(M, r.r), 0), on = [...grid].filter(([c, w]) => !best.cells.includes(c) && same(w, sum, 1e-6)).map(([c]) => c); if (merged || !on.length || !broken.some((r) => L.some((k) => k.l === r.l)) || !leads(x, { over: { Y98: `=${L.map((r) => r.l).join('+')}`, Y99: `=${L.map((r) => r.r).join('+')}` }, rows: lines.filter((r) => !L.includes(r)).concat({ l: 'Y98', op, r: 'Y99', name: '', unit: '' }) })) continue; merged = { L, sum, op, on }; } }
      const usedM = merged ? new Set(merged.L.flatMap((r) => [r.l, r.r])) : new Set(), { found, used } = wrongCells(merged ? new Set([...matters].filter((c) => !usedM.has(c))) : matters);
      if (merged) { const { L, sum, op } = merged, fixes = [...usedM].filter((c) => steps.includes(c) && isNum(mine[c]) && !okAt(c)).map((c) => `${end(code(c))} `).join('');
        found.unshift({ why: `You put ${L.length} rules together into one: ${L.map((r) => `<b>${esc(r.name)}</b>`).join(' and ')}. You added them up to one total of ${s(sum, 2)}, and Solver only kept this total. But one cannot replace the other: ${op === '<=' ? 'what is left of one does not help when another is used up' : 'more of one does not help when there is too little of another'}.`, fix: `Keep the ${L.length} rules apart, each with its own limit. ${fixes}${L.map((r) => `${[r.l, r.r].map((c) => (missingCell(c) ? write(c) : '')).join('')}`).join('')}These constraints must stand in the Solver window: <b>${L.map((r) => `${to(r.l) === r.l ? slot(r.l) : to(r.l)} ${op === '<=' ? '≤' : '≥'} ${slot(r.r)}`).join('; ')}</b>`, merged: true }); }
      found.unshift(...first);
      // a number of the table that was typed wrong
      const typed = Object.keys(base).filter((c) => !steps.includes(c) && !best.cells.includes(c) && base[c] !== '' && isNum(+base[c])), wrongIn = typed.filter((c) => isNum(get(c)) && !same(get(c), +base[c], 1e-6)); if (wrongIn.length && wrongIn.length <= 0.25 * typed.length) found.unshift({ why: `${wrongIn.length > 1 ? 'Numbers' : 'A number'} of the table on your sheet ${wrongIn.length > 1 ? 'are' : 'is'} not the one from the question: ${wrongIn.slice(0, 4).map((c) => `cell ${c} (${esc(rowText(c))}) shows ${s(get(c), 4)}, but it must be ${s(+base[c], 4)}`).join('; ')}.`, fix: 'Correct the table, or press <b>Paste the data</b> again', over: Object.fromEntries(wrongIn.map((c) => [c, String(get(c))])), cell: wrongIn[0] });
      const slipOver = Object.assign({}, ...found.map((f) => f.over || {})), own1 = Object.fromEntries(Object.entries(slipOver).filter(([c]) => !steps.includes(c) || !isNum(mine[c]) || off(c))), explained = !!merged || found.some((f) => f.over) && (leads(x, { over: slipOver }) || leads(x, { over: own1 })); // own1: the slip only in the rows where the student made it
      // ---- wrong versions of the model that lead to exactly this plan ----
      const t0 = Date.now(), cellOk = (c) => isNum(mine[c]) && okAt(c); let extra = {};
      const test = (t, L = lines) => Date.now() - t0 < 1200 && leads(x, { rows: L, ...t, over: { ...extra, ...t.over } });
      const inner = found.filter((f) => f.cell && !(f.cell === goal)), innerCells = inner.flatMap((f) => f.all || Object.keys(f.over || {})), covers = (r) => [r.l, r.r].some((c) => /^[A-Z]/.test(c) && [...chainOf(c)].some((d) => innerCells.includes(d))), yesNo = whole.length > 0;
      const gridHas = (v) => isNum(v) && v !== 0 && [...grid].some(([c, w]) => !best.cells.includes(c) && same(w, v, 1e-6));
      // the student's plan is exactly the plan of a known wrong idea
      const V = (k) => rightValue(base, at[k]), mineIs = (t, tol = 0.002) => t.x.every((v, i) => Math.abs(v - x[i]) <= tol * Math.max(1, Math.abs(v))), tell = (t) => { const w = (f) => (typeof f === 'function' ? f(x, V, best.x) : f); return { ...t, why: w(t.why), fix: w(t.fix), idea: true }; }, late = plans.find((t) => t.late && mineIs(t));
      const ideas = (broken) => {
        const p0 = (q.traps || []).find((t) => t.first && t.when(x, V, broken, best.x)); if (p0) return tell(p0);
        const p1 = plans.find((t) => !t.late && !(t.alone && inner.length) && mineIs(t)); if (p1) { const m = p1.mark && spot(p1.mark(V), (d) => steps.includes(d) || base[d] !== undefined).pop(), t = tell(p1); return m ? { ...t, why: `Look at cell ${m}. ${t.why}` } : t; }
        const p2 = (q.traps || []).find((t) => t.when && !t.first && !t.last && !t.late && t.when(x, V, broken, best.x)); if (p2) return tell(p2);
        if (!grg && !yesNo && !q.counts && x.length > 2) for (let i = 0; i < x.length; i++) for (let j = i + 1; j < x.length; j++) if (!same(best.x[i], best.x[j], 0.01) && ![i, j].every((k) => lines.some((r) => r.l === best.cells[k] && /^[A-Z]/.test(r.r) && !steps.includes(r.r) && lines.filter((y) => y.r === r.r).length === 1)) && x.every((v, k) => Math.abs(v - best.x[k === i ? j : k === j ? i : k]) <= 0.002 * Math.max(1, Math.abs(v)))) return { why: `Two numbers of your plan have changed places. ${to(best.cells[i])} (<b>${esc(q.names[i])}</b>) shows ${s(x[i], 2)} and ${to(best.cells[j])} (<b>${esc(q.names[j])}</b>) shows ${s(x[j], 2)}. It must be the other way round. All the other numbers are the best ones.`, fix: `Swap the two numbers: ${s(best.x[i], 2)} in ${to(best.cells[i])} and ${s(best.x[j], 2)} in ${to(best.cells[j])}. Better: do not retype the plan, leave the numbers where Solver puts them`, idea: true, plain: true };
        return null;
      };
      const rowsLeft = (L0) => { const lines = L0, test = (t) => testIn(t, L0);
        const one = (L, f) => { const h = []; for (const t of L) { if (test(t.m)) h.push(t); if (h.length > 1) return null; } return h.length ? f(h[0]) : null; };
        const broken = brokenAll.filter((r) => L0.some((k) => k.l === r.l && k.r === r.r));
        const limitCells = new Set(lines.map((r) => r.r)), provedRight = (d) => !limitCells.has(d) && steps.filter((c) => refs(base[c]).includes(d)).every((c) => cellOk(c) || used.has(c));
        const swapped = (L) => one(L.filter(([a, b2]) => inner.length || !(provedRight(a) && provedRight(b2))).map(([a, b2, ...w]) => ({ a, b2, w, m: { over: { [a]: base[b2], [b2]: base[a] } } })).filter(({ a, b2 }) => a !== b2 && !same(+base[a], +base[b2])), ({ a, b2, w: [what, n1, n2] }) => ({ why: `Your plan is the best one when two numbers of the table have changed places${what ? ` in “${esc(what)}”` : ''}: ${esc(n1)} got the number of ${esc(n2)}, and the other way round.`, fix: `${what ? `${esc(what)}: ` : ''}${esc(n1)} has ${s(+base[a], 4)} (cell ${a}) and ${esc(n2)} has ${s(+base[b2], 4)} (cell ${b2}). Correct your table or your formula` }));
        const idea = ideas(broken); if (idea) { if (grg || e.traps === false || yesNo || q.counts || inner.length || out.length || idea.plain || !test({ sense: !max })) return idea; const w = `Of all plans that keep the rules, yours has the ${max ? 'smallest' : 'highest'} total. Solver finds just this plan when it is set to <b>${max ? 'Min' : 'Max'}</b>. But here you need <b>${max ? 'Max' : 'Min'}</b>.`; return { ...idea, why: `${w} ${idea.why}`, fix: `Set Solver to <b>${max ? 'Max' : 'Min'}</b>. ${idea.fix}` }; }
        // one person (or more) too many on one start day: everything still works without them
        if (q.counts && !broken.length && !out.length) { const sum = x.reduce((a, b2) => a + b2, 0), can = x.map((v, i) => { let k = 0; while (k + 1 <= v && lines.every((r) => { const W = withPlan(x.map((u, j) => (j === i ? u - k - 1 : u))), l1 = val(W, r.l), r1 = /^[A-Z]/.test(r.r) ? val(W, r.r) : +r.r; return r.op !== '>=' || l1 >= r1 - 1e-6; })) k++; return k; }), k = Math.max(...can), far = (y) => x.reduce((t, v, j) => t + Math.abs(v - (j === y ? k : 0) - best.x[j]), 0), L0 = can.map((v, y) => y).filter((y) => can[y] === k).sort((a, b2) => far(a) - far(b2)), L9 = L0.length && far(L0[0]) < 1e-6 ? [L0[0]] : L0, i = L9[0];
          if (k > 0) return { why: `${L9.length > 1 ? `Your plan has ${k === 1 ? 'one person' : `${k} ${q.counts}`} more than it needs. Take ${k === 1 ? 'one' : k} away in only one start cell, for example in <b>${to(best.cells[i])}</b> (${esc(q.names[i])}, now ${s(x[i], 0)})` : `In cell <b>${to(best.cells[i])}</b> (${esc(q.names[i])}) ${k === 1 ? 'one person' : `${k} ${q.counts}`} too many ${k === 1 ? 'starts' : 'start'}: it is ${s(x[i], 0)}, but ${s(x[i] - k, 0)} ${x[i] - k === 1 ? 'is' : 'are'} enough. Take ${k === 1 ? 'one' : k} away`}, and every day still has as many ${q.counts} as it needs. Then ${s(sum - k, 0)} ${q.counts} do the work${Math.abs(sum - k - bz) < 1e-6 ? ', and that is the smallest number' : ''}.`, fix: `Do not add ${q.counts} by hand. Let Solver make the total as small as possible, with whole numbers`, idea: true, plain: true }; }
        if (inner.some((f) => !f.over)) return !grg && e.traps !== false ? swapped(pairs.filter(([a, b2]) => innerCells.some((c) => refs(base[c]).includes(a) && refs(base[c]).includes(b2)))) : null;
        const rd = rounded(); if (rd) return rd; const odd = x.map((v, i) => (same(v, best.x[i], 0.002) || Math.abs(v - best.x[i]) < 1e-6 ? -1 : i)).filter((i) => i >= 0);
        if (odd.length === 1 && x.length > 2 && !yesNo && x.some((v, i) => i !== odd[0] && Math.abs(best.x[i]) > 1e-6 && !Number.isInteger(best.x[i])) && !inner.length) { const i = odd[0]; return { why: `Only one number is wrong: <b>${esc(q.names[i])}</b> is ${numText(x[i])} on your sheet, and that is too ${x[i] > best.x[i] ? 'high' : 'low'}. All the others are the best numbers already. So this one was not found together with them: it was typed, copied or changed on its own${Math.abs(x[i] - best.x[i]) < 0.25 * Math.abs(best.x[i]) && Math.abs(x[i]) < 1 && Math.abs(best.x[i]) < 1 ? ', or copied with a wrong digit' : ''}. The numbers only fit together as Solver gives them.`, fix: `Do not round or retype ${to(best.cells[i])}. Run Solver again and leave <b>${tr(best.set.changing)}</b> as they are` }; }
        const sg = { '<=': '≤', '>=': '≥', '=': '=' }, sym = { '<=': 'at most', '>=': 'at least', '=': 'exactly' }, show = showOne, given = (c) => isCell(c) && !String(base[c]).startsWith('=');
        const missing = (L) => ({ why: `Your plan is the best one when nothing keeps ${L.length > 1 ? 'these rules' : 'this rule'}: <b>${L.map((r) => esc(r.name)).join('</b> and <b>')}</b>.${L.map((r) => { const on = steps.includes(r.l); return !on ? '' : cellOk(r.l) ? ` Your cell ${slot(r.l)} shows the right number, but nothing in Solver keeps it ${{ '<=': 'at or below', '>=': 'at or above', '=': 'exactly at' }[r.op]} the limit.` : isNum(mine[r.l]) ? '' : ` No cell on your sheet works out “${esc(nameOf(r.l))}”.`; }).join('')}`, fix: [...new Set(L.map(ruleFix))].join(' ') });
        // the best plan, rounded by hand
        function rounded() {
          if (grg || e.traps === false || whole.some((r) => r.op === 'bin')) return null; let bx = best.x; const int = whole.length > 0;
          if (int) { const raw = { ...base }; best.cells.forEach((c) => { raw[c] = '0'; }); let s1; try { s1 = solveSheet(raw, { objective: goal, sense: max ? 'max' : 'min', changing: best.set.changing, constraints: best.set.constraints.filter((k) => k.op !== 'int'), method: best.set.method }); } catch (_) { return null; } if (!s1 || !s1.ok || s1.x.length !== x.length) return null; bx = s1.x; }
          for (const d of int ? [0] : [0, 1]) { const k = 10 ** d; if (!bx.some((v) => Math.abs(v * k - Math.round(v * k)) > 1e-3 * k) || !x.every((v, i) => Math.abs(v * k - Math.round(v * k)) < 1e-6 && Math.abs(v - bx[i]) < 1 / k - 1e-6)) continue;
            if (!int && !d && !out.length && test({ int: [{ l: best.set.changing, op: 'int' }] })) return { why: 'Your plan has only whole numbers. But parts are allowed here, and with parts a better plan is possible.', fix: `Do not round the numbers from Solver, and do not use the rule “whole number”. Leave <b>${tr(best.set.changing)}</b> just as Solver gives them` };
            return { why: `Your numbers are the plan that Solver finds ${int ? 'with parts' : ''}, rounded to ${d ? 'one decimal' : 'whole numbers'}.`.replace(' ,', ',') + (broken.length ? ` But a small change is enough to break a rule: ${broken.map((r) => `<b>${esc(r.name)}</b>`).join(' and ')} ${broken.length > 1 ? 'do' : 'does'} not fit any more.` : ' But a rounded plan is not the best one any more.'), fix: int ? 'Do not round yourself. Add the rule “whole number” for the changing cells in the Solver window. Then Solver finds the best whole numbers that keep all the rules' : `Parts are allowed here, so do not round. Leave the numbers in <b>${tr(best.set.changing)}</b> just as Solver gives them` }; }
          return null;
        }
        // a broken rule that no cell of the student works out: it was simply left out
        if (!grg && e.traps !== false && broken.length && broken.length < 4 && broken.every((r) => steps.includes(r.l) && !isNum(mine[r.l])) && test({ rows: lines.filter((r) => !broken.some((k) => k.l === r.l && k.r === r.r)) })) return missing(broken);
        if (!grg && e.traps !== false && yesNo && broken.length && broken.length < 4 && broken.every((r) => steps.includes(r.r) && !isNum(mine[r.r])) && test({ rows: lines.filter((r) => !steps.includes(r.r) || !ties.includes(r)), fixed: Object.fromEntries(best.cells.map((c, i) => [i, c]).filter(([, c]) => whole.some((r) => r.op === 'bin' && list(r.l).includes(c))).map(([i]) => [i, x[i]])) })) { const L = lines.filter((r) => ties.includes(r) && !isNum(mine[r.r])), nm = L.map((r) => esc(r.name.split(' (')[0].toLowerCase())); return { why: `The sales limits are missing in your model. No cell on your sheet works out how many boxes of ${nm.join(', ').replace(/, ([^,]*)$/, ' and $1')} you may make at most, so Solver could not keep these limits. That is how your plan got more boxes than the firm can sell.`, fix: `Work out ${L.length > 1 ? 'the limits' : 'the limit'}: ${L.map((r) => `${slot(r.r)} <code>${esc(tr(base[r.r]))}</code>`).join(', ')}. Then ${L.length > 1 ? 'these constraints' : 'this constraint'} must stand in the Solver window: <b>${L.map((r) => showOne(r)).join('; ')}</b>` }; }
        // a total that does not depend on the plan at all makes every plan "the best": that explains nothing
        const flat = (over) => over[goal] !== undefined && x.every((_, i) => same(val(withPlan(x, over), goal), val(withPlan(x.map((v, j) => (j === i ? v + 1 : v)), over), goal), 1e-9));
        const wrongModel = (L, anyway) => { for (const o of L) { if (anyway && o.over && !o.anyway) continue; const over = o.cells || Object.fromEntries(Object.entries(o.over || {}).flatMap(([k, f]) => (typeof f === 'function' ? Object.keys(at).filter((y) => y.startsWith(`${k}.`)).map((y) => [at[y], '=' + fill(f(+y.split('.')[1]))]) : [[at[k], '=' + fill(f)]]))); Object.entries(o.more || {}).forEach(([c, f]) => { over[c] = '=' + fill(f); }); if (!anyway && Object.keys(over).some((c) => used.has(c) || cellOk(c) && !same(val(withPlan(x, over), c), right[c], 0.002)) || flat(over)) continue; if (!anyway && over[goal] !== undefined && isNum(goalVal) && !same(val(withPlan(x, over), goal), goalVal, 1e-4)) continue; if (test({ over, rows: o.rules ? o.rules(lines) : lines, ...(o.fixed ? { fixed: o.fixed } : {}) })) { const c = Object.keys(o.over || {}).length ? Object.keys(over)[0] : ''; if (anyway) return { why: `${o.over ? 'The formulas on your sheet can be right now, but your plan does not come from them. It' : 'Your plan'} is the best one with this mistake: ${o.why}`, fix: o.fix, idea: true }; return { why: `${grg && !max ? 'Your numbers are the best ones' : 'Your plan is the best one'} with this mistake: ${o.why}`, fix: `${o.fix}${c && steps.includes(c) ? ` ${code(c)}` : ''}`, idea: !o.cells }; } } return null; };
        if (!grg && broken.length === 1 && broken[0].free && test({ rows: lines.filter((r) => !(r.l === broken[0].l && r.r === broken[0].r)) })) return { why: broken[0].free, fix: `Add this constraint in the Solver window: <b>${showRule(broken[0])}</b>` };
        const ranked = (q.traps || []).filter((t) => t.by).find((t) => { const g = Array.from({ length: t.n }, (_, i) => t.by((k) => rightValue(base, at[k]), i + 1)); return new Set(g).size > 1 && g.every(isNum) && [(v) => Math.abs(v), (v) => 1 / Math.abs(v)].some((h) => g.every((v) => gridHas(h(v)))) && mineIs(plans.find((p2) => p2.src === t) || { x: [NaN] }); }); if (ranked) return tell(ranked);
        const w1 = wrongModel((q.traps || []).filter((t) => (t.over || t.rules || t.fixed) && !t.late)); if (w1) return w1;
        // "at most 40" read as "make 40"
        const exact = () => (!grg && e.traps !== false && !yesNo && !broken.length && !inner.length ? one(lines.filter((r) => r.op !== '=' && best.cells.includes(r.l) && !best.cells.includes(r.r)).map((r) => ({ r, m: { rows: lines.map((k) => (k === r ? { ...k, op: '=' } : k)) } })), ({ r }) => wrongSign(r, '=')) : null);
        // one decision stayed at its start value
        for (let i = 0; i < x.length; i++) { const start = +ex.model[best.cells[i]], given = +(ex.data[+best.cells[i].slice(1) - 1] || [])[COL.indexOf(best.cells[i][0])]; if (isNum(given) && given !== 0 && !(grg && inner.length) && same(x[i], given, 0.0005) && !same(start, given, 0.0005) && test({ fixed: { [i]: given } })) return { why: `${esc(q.names[i])} still has its start number ${plain(given)}. Solver only changed the other cells.`, fix: `Write all decision cells, <b>${best.set.changing}</b>, in “By changing”, and solve again.` }; }
        const last = () => (found.length ? null : wrongModel(overs.map((o) => ({ ...o, cells: o.over })))); // the typical slips of the formulas
        if (grg) return last();
        if (notWhole && !broken.length && test({ int: [] })) return { why: 'Solver was allowed to use parts. The rule about ' + (notWhole.op === 'int' ? 'whole numbers' : 'yes or no (0 or 1)') + ' is missing in the Solver window.', fix: `Add it as a constraint for the changing cells and press Solve again. Do not round the numbers yourself.` };
        const wrongSense = () => ({ why: `Of all plans that keep the rules, yours has the ${max ? 'smallest' : q.counts ? 'largest' : 'highest'} total. That is just the opposite of what we look for. Solver finds this plan when it is set to <b>${max ? 'Min' : 'Max'}</b>.`, fix: `Set Solver to <b>${max ? 'Max' : 'Min'}</b> and not to <b>${max ? 'Min' : 'Max'}</b>. ${settings()}` });
        const wrongSign = (r, op) => (op === '=' ? { why: `<b>${esc(r.name)}</b>: the question says “${r.op === '<=' ? 'at most' : 'at least'} ${s(val(M, r.r), 2)}${r.unit}”. Your plan is the best one when it must be exactly ${s(val(M, r.r), 2)}${r.unit}. But ${r.op === '<=' ? 'less' : 'more'} is allowed too, and here ${r.op === '<=' ? 'less' : 'more'} is better.`, fix: `Use ${sg[r.op]} and not = for this rule in the Solver window: <b>${show(r)}</b>` } : { why: `Your plan is the best one when one rule is read the wrong way. <b>${esc(r.name)}</b>: ${r.op === '<=' ? 'the rule says “at most”, but your model does not let it go below the limit' : 'the rule says “at least”, but your model does not let it go above the limit'}.`, fix: `Change this constraint in the Solver window to <b>${show(r)}</b>` });
        if (late) return exact() || tell(late); const lateW = (q.traps || []).find((t) => t.late && t.when && t.when(x, V, broken, best.x)); if (lateW) return tell(lateW); const wl = wrongModel((q.traps || []).filter((t) => (t.over || t.rules || t.fixed) && t.late)); if (wl) return wl;
        const set = (r, n1) => lines.map((k) => (k === r ? { ...k, ...n1 } : k)), flip = { '<=': '>=', '>=': '<=' };
        if (e.traps !== false && !best.rules.some((r) => r.op === 'int')) {
          const gs = lines.filter((r) => given(r.r)), sw = [], other = []; gs.forEach((a1, i) => gs.forEach((b1, j) => { if (i !== j && (a1.op === b1.op || best.cells.includes(a1.l)) && a1.r !== b1.r && a1.unit === b1.unit && steps.includes(a1.l) === steps.includes(b1.l)) { if (j > i) sw.push({ a1, b1, m: { rows: lines.map((r) => (r === a1 ? { ...r, r: b1.r } : r === b1 ? { ...r, r: a1.r } : r)) } }); other.push({ a1, b1, m: { rows: set(a1, { r: b1.r }) } }); } }));
          // one rule with the number of another rule is a simpler story than two numbers that changed places
          const wrongNo = ({ a1, b1 }, tail = '') => ({ why: `The wrong number stands in one rule. For “${esc(a1.name)}” you used <b>${s(val(M, b1.r), 2)}</b>, but that number is for “${esc(b1.name)}” (cell ${b1.r}). For “${esc(a1.name)}” the question says <b>${s(val(M, a1.r), 2)}</b>${a1.unit} (cell ${a1.r}). Your plan is the best one with this wrong number.${tail}`, fix: `Use ${s(val(M, a1.r), 2)} and not ${s(val(M, b1.r), 2)} in this rule: <b>${show(a1)}</b>. ${settings()}` });
          const single = other.filter((k) => test(k.m)); if (single.length === 1 && !yesNo) { const k = single[0], both = sw.some((y) => y.a1.op !== y.b1.op && test(y.m)), like = sw.some((y) => y.a1.op === y.b1.op && test(y.m)), L = lines.filter((r) => r.op === k.a1.op && steps.includes(r.l) && isCell(r.r)), allOne = L.length > 1 && L.includes(k.a1) && L.includes(k.b1) && test({ rows: lines.map((r) => (L.includes(r) ? { ...r, r: k.b1.r } : r)) }); if (!like && (both || allOne)) return wrongNo(k, allOne ? ` This also happens when all rows are compared with cell ${k.b1.r}, because $ signs hold it. Every row needs its own limit.` : ''); }
          const f1 = one(sw.filter((k) => k.a1.op === k.b1.op), ({ a1, b1 }) => ({ why: `Your plan is the best one when two limits have changed places: “${esc(a1.name)}” got the limit of “${esc(b1.name)}”, and the other way round.`, fix: `${esc(a1.name)}: ${s(val(M, a1.r), 2)}${a1.unit} (cell ${a1.r}). ${esc(b1.name)}: ${s(val(M, b1.r), 2)}${b1.unit} (cell ${b1.r}). Compare each row with its own limit in the Solver window` })); if (f1) return f1;
          const f1b = one(sw.filter((k) => k.a1.op !== k.b1.op), ({ a1, b1 }) => ({ why: `Your plan is the best one when two limits have changed places: ${esc(a1.name)} got the number ${s(val(M, b1.r), 2)}, and ${esc(b1.name)} got ${s(val(M, a1.r), 2)}. It must be the other way round.`, fix: `These constraints must stand in the Solver window: <b>${show(a1)}</b> (${sym[a1.op]} ${s(val(M, a1.r), 2)}) and <b>${show(b1)}</b> (${sym[b1.op]} ${s(val(M, b1.r), 2)})` })); if (f1b) return f1b;
          // two rules about single decisions stand at each other's decision
          const onX = gs.filter((r) => best.cells.includes(r.l)); for (let i = 0; i < onX.length; i++) for (let j = i + 1; j < onX.length; j++) { const a1 = onX[i], b1 = onX[j]; if (a1.l === b1.l || ![a1, b1].some((r) => broken.some((k) => k.l === r.l && k.r === r.r)) || !test({ rows: lines.map((r) => (r === a1 ? { ...r, l: b1.l } : r === b1 ? { ...r, l: a1.l } : r)) })) continue;
            const gone = broken.length < 4 && test({ rows: lines.filter((r) => !broken.some((k) => k.l === r.l && k.r === r.r)) }), nm = (c) => esc(q.names[best.cells.indexOf(c)]), say = (r, c) => `${nm(c)} ${sym[r.op]} ${s(val(M, r.r), 2)}`; if (gone && broken.length === 1) continue; if (gone) return missing(broken); // both missing is the simpler story
            return { why: `Two rules do not do their job in your model: <b>${esc(a1.name)}</b> and <b>${esc(b1.name)}</b>. Your plan is the best one when they stand at the wrong product: ${say(a1, b1.l)}, and ${say(b1, a1.l)}. It must be the other way round.`, fix: `${say(a1, a1.l)}: <b>${show(a1)}</b>. ${say(b1, b1.l)}: <b>${show(b1)}</b>. Compare both with your Solver window` }; }
          if (!out.length && !yesNo && test({ sense: !max })) return wrongSense();
          // every row compared with the limit of one row
          for (const op of ['<=', '>=']) { const L = lines.filter((r) => r.op === op && steps.includes(r.l) && isCell(r.r)); if (L.length > 1) for (const k of L) if (test({ rows: lines.map((r) => (L.includes(r) ? { ...r, r: k.r } : r)) })) return { why: `Your plan is the best one when every row uses the same limit: the ${s(val(M, k.r), 2)}${k.unit} of “${esc(k.name)}” (cell ${k.r}). But ${L.filter((r) => r !== k).map((r) => `“${esc(r.name)}” has its own limit of ${s(val(M, r.r), 2)}${r.unit}`).join(' and ')}. A limit that is held with $ signs does not move to the next row.`, fix: `Compare each row with its own limit: <b>${L.map((r) => show(r)).join('; ')}</b>` }; }

          if (broken.length && broken.length < 4 && test({ rows: lines.filter((r) => !broken.some((k) => k.l === r.l && k.r === r.r)) })) return missing(broken);
          const f2 = inner.length ? null : one(lines.filter((r) => flip[r.op] && !(best.cells.includes(r.l) && best.rules.some((k) => k.op === r.op && list(k.l).length > 1 && list(k.l).includes(r.l)))).map((r) => ({ r, m: { rows: set(r, { op: flip[r.op] }) } })), ({ r }) => wrongSign(r, flip[r.op])); if (f2) return f2;
          const dec = lines.filter((r) => flip[r.op] && best.cells.includes(r.l) && !best.cells.includes(r.r)); if (!yesNo && dec.length === 2 && test({ rows: lines.map((r) => (dec.includes(r) ? { ...r, op: flip[r.op] } : r)) })) return { why: `Your plan is the best one when two rules are read the wrong way round: ${dec.map((r) => `<b>${esc(r.name)}</b> must be “${sym[r.op]}”, not “${sym[flip[r.op]]}”`).join(', and ')}.`, fix: `Turn the two signs round in the Solver window: <b>${dec.map(show).join('; ')}</b>` };
          if (broken.length === 0 && !yesNo && !inner.length) { const f3 = one(lines.filter((r) => r.op !== '=' && best.cells.includes(r.l)).map((r) => ({ r, m: { rows: set(r, { op: '=' }) } })), ({ r }) => wrongSign(r, '=')); if (f3) return f3;
            for (const op of ['<=', '>=']) { const L = lines.filter((r) => r.op === op && steps.includes(r.l)); if (L.length > 1 && L.length < 4 && test({ rows: lines.map((r) => (L.includes(r) ? { ...r, op: '=' } : r)) })) return { why: `Your plan is the best one when these rules are read as “exactly”: <b>${L.map((r) => esc(r.name)).join('</b> and <b>')}</b>. They only say “${sym[op]}”, so ${op === '<=' ? 'something may be left over' : 'more is allowed'}.`, fix: `Use ${sg[op]} and not = in the Solver window: <b>${L.map(show).join('; ')}</b>` }; } }
          // the best plan as long as some decisions stay at 0
          const zero = x.map((v, i) => (Math.abs(v) < 1e-6 ? i : -1)).filter((i) => i >= 0), need = zero.filter((i) => best.x[i] > 1e-6), many = need.length > 1;
          if (!whole.length && !out.length && x.every((v) => Math.abs(v - Math.round(v)) < 1e-6) && best.x.some((v) => Math.abs(v - Math.round(v)) > 1e-3) && test({ int: [{ l: best.set.changing, op: 'int' }] })) return { why: 'Your plan is the best one with whole numbers only. But the question allows parts, and with parts a better plan is possible.', fix: 'Take the rule “whole number” out of the Solver window, and do not round the result.' };
          if (!out.length && need.length && test({ fixed: Object.fromEntries(zero.map((i) => [i, 0])) })) { const end1 = need.includes(best.cells.length - 1) && best.rules.every((r) => r.l !== best.set.changing || r.op !== '>=') && steps.some((c) => String(base[c]).replace(/\$/g, '').includes(best.set.changing));
            return { why: `In your plan ${need.map((i) => `<b>${esc(q.names[i])}</b>`).join(' and ')} stay${many ? '' : 's'} at 0, and the rest is the best plan without ${many ? 'them' : 'it'}. So your model never really tried ${many ? 'them' : 'it'}. But the best plan uses ${many ? 'them' : 'it'}.`, fix: `${end1 ? `First check your formulas: the ranges must reach the last cell, <b>${to(best.cells[best.cells.length - 1])}</b>, in ${steps.filter((c) => isNum(mine[c]) && String(base[c]).replace(/\$/g, '').includes(best.set.changing)).slice(0, 5).map(slot).join(', ') || 'every formula'}. A range that stops one cell too early does not count ${esc(q.names[q.names.length - 1])} at all. Then let` : 'Let'} Solver change all cells <b>${tr(best.set.changing)}</b> at the same time. ${settings()}` }; }
          if (!yesNo) { const f4 = swapped(pairs); if (f4) return f4;
            const f5 = one(other, (k) => wrongNo(k)); if (f5) return f5; }
          if (test({ sense: !max })) return wrongSense();
        }
        return last();
      };
      const brokenAll = broken, testIn = test, isCell = (c) => /^[A-Z]/.test(c), sgn = { '<=': '≤', '>=': '≥', '=': '=' };
      const rowsOf = (r) => { const rl = best.rules.find((k) => k.op === r.op && list(k.l).length > 1 && list(k.l).includes(r.l)); return rl && list(rl.l).concat(list(rl.r)).every((c) => to(c) === c && !missingCell(c)) ? rl : null; }; // the rule for all rows, when the cells stand where the model has them
      const showRule = (r) => { const rl = rowsOf(r); return rl ? `${String(rl.l).replace(/\$/g, '')} ${sgn[rl.op]} ${String(rl.r).replace(/\$/g, '')}` : showOne(r); };
      const showOne = (r) => `${to(r.l) === r.l ? slot(r.l) : to(r.l)} ${sgn[r.op]} ${isCell(r.r) ? slot(r.r) : r.r}`;
      const ruleFix = (r) => `${isCell(r.l) ? write(r.l) : ''}${isCell(r.r) ? write(r.r) : ''}This constraint must stand in the Solver window: <b>${showRule(r)}</b>.`;
      let hit = null; const without = broken.filter((r) => [r.l, r.r].some(missingCell) && !cellOk(r.l));
      if (!explained) { const both = inner.length ? [slipOver] : [{}, slipOver]; for (const e1 of both) { if (hit || (e1 !== both[0] && !Object.keys(slipOver).length)) continue; extra = e1; hit = rowsLeft(lines); }
        if (!hit && !wrongIn.length) { const last1 = (q.traps || []).find((t) => t.last && t.when(x, V, broken, best.x)); if (last1) hit = tell(last1); }
        if (!hit && !broken.length && !notWhole && !best.rules.some((r) => r.op === 'bin')) { // an idea, rounded to whole numbers by hand
          const near = plans.find((t) => t.x.some((v) => Math.abs(v - Math.round(v)) > 1e-3) && [Math.round, Math.floor, Math.ceil].some((f) => x.every((v, i) => Math.abs(v - f(t.x[i])) < 1e-6)) && t.x.every((v) => Math.abs(v) > 5 || Math.abs(v) < 1e-9)); if (near) { hit = tell(near); hit.why = `${end(hit.why)} Your numbers are also rounded to whole numbers.`; } }
        // a rule that is not on the sheet, and one more mistake
        if (!hit && !grg && without.length && without.length < 4) { extra = slipOver; const more = rowsLeft(lines.filter((r) => !without.some((k) => k.l === r.l && k.r === r.r))); if (more) { found.push(more); } } }
      const upstream = !merged && !found.some((f) => f.cell === goal) && isNum(goalVal) && !same(goalVal, z, 0.0005) ? stepSlip() : null; if (upstream && !found.some((f) => f.cell === upstream.cell || (f.all || []).includes(upstream.cell))) found.push(upstream);
      const cmp = compare(), planDone = merged || explained || broken.length > 0;
      if (hit && hit.idea) hit = { ...hit, why: `${end(hit.why)}${!broken.length && cmp && !hit.plain ? ` ${cmp}` : ''}`, fix: `${end(hit.fix)}${/Solver window|changing cell is/.test(hit.fix) ? '' : ` ${settings()}`}` };
      if (!hit && !planDone && !first.length && cmp && found.length) found.push({ why: `The plan itself is not the best one either. ${cmp}`, fix: `Do not choose these numbers by hand. ${settings()}` });
      if (hit) { if (ai !== goalI && !first.length) found.unshift(hit); else found.push(hit); } // what happened in Solver, seen from the plan
      const head = out.length ? `<h4>Your plan breaks a rule</h4><p>I tried your plan (${plan}) in the model.</p><ul>${out.slice(0, 4).map((t) => `<li>${t}</li>`).join('')}</ul>` : fitted ? `<h4>There is a better fit than yours</h4><p>With your numbers (${plan}) the ${esc(nameOf(goal).toLowerCase())} is ${s(z, 2)}. The best numbers bring it down to ${s(bz, 2)}.</p>` : `<h4>Your plan is allowed, but not the best</h4><p>Your plan (${plan}) ${lines.length ? 'follows all the rules and ' : ''}${word} ${s(z, 2)}${what}. There is a plan that ${word} ${s(bz, 2)}${what}.</p>`;
      const needOf = (r) => { const m = String(base[r.l]).replace(/\$/g, '').match(/^=SUMPRODUCT\(([A-Z]\d+:[A-Z]\d+),([A-Z]\d+:[A-Z]\d+)\)$/); if (!m) return ''; const A = list(m[1]), Z = list(m[2]), [X1, D1] = A.every((c) => best.cells.includes(c)) ? [A, Z] : [Z, A], L = X1.map((c, i) => ({ v: x[best.cells.indexOf(c)], d: +base[D1[i]], n1: q.names[best.cells.indexOf(c)] })).filter((t) => t.v); return L.length && L.every((t) => isNum(t.v) && isNum(t.d)) ? ` For your plan it is ${L.map((t) => `${s(t.v, 2)} × ${s(t.d, 4)} (${esc(t.n1)})`).join(' + ')} = ${s(r.v, 2)}${r.unit}, and only ${s(r.lim, 2)}${r.unit} are there.`.replace(r.op === '<=' ? '' : /, and only .*$/, r.op === '<=' ? '' : '.') : ''; };
      if (broken.length && !hit && !explained && !broken.every(covers)) { const L = broken.filter((k) => !covers(k)).slice(0, 4);
        found.push({ why: L.map((r) => { const on = steps.includes(r.l); return r.free ? r.free : on && cellOk(r.l) ? `Your cell ${slot(r.l)} shows ${s(r.v, 2)}${r.unit}, and that is right for this plan. So the formula is fine, but nothing in Solver keeps it ${r.op === '<=' ? 'below' : r.op === '>=' ? 'above' : 'at'} the limit.` : on && !isNum(mine[r.l]) ? `No cell on your sheet works out “${esc(nameOf(r.l))}”.${needOf(r)}` : `${esc(r.name.replace(/ \(.*$/, ''))}: your plan has ${s(r.v, 2)}${r.unit}, and nothing in your model keeps it ${r.op === '<=' ? 'at or below' : r.op === '>=' ? 'at or above' : 'at exactly'} ${s(r.lim, 2)}${r.unit}.`; }).join(' ') + (L.some((r) => missingCell(r.l)) ? ' Solver can only keep a rule when a formula cell shows the number for your plan.' : ''), fix: [...new Set(L.map(ruleFix))].join(' ') }); }
      const gf = found.find((f) => f.cell === goal && f.over);
      if (gf && !hit && !broken.length && !grg) { if (x.every((_, i) => same(val(withPlan(x, gf.over), goal), val(withPlan(x.map((v, j) => (j === i ? v + 1 : v - 1 / Math.max(1, x.length - 1))), gf.over), goal), 1e-9))) gf.why += ` With this formula every plan with the same amount in total gets the same result, so Solver cannot see which plan is best. That is why your plan is wrong too: it ${word} ${s(z, 2)}, and the best one ${word} ${s(bz, 2)}.`;
        else if (!explained && found.length === 1 && !cmp) found.push({ why: `The plan itself is not the best one either. With the right formula it ${word} ${s(z, 2)}, and the best plan ${word} ${s(bz, 2)}. The wrong formula alone does not lead to your plan.`, fix: `When the formula is right, open Solver, set <b>${slot(goal)}</b> to <b>${max ? 'Max' : 'Min'}</b> and let it change <b>${tr(best.set.changing)}</b>${lines.length ? ` with all the rules: ${best.rules.filter((r) => r.op !== 'int' && r.op !== 'bin').map((r) => `${tr(r.l)} ${sgn[r.op]} ${tr(r.r)}`).join('; ')}` : ''}` }); }
      if (found.length) return head + note + found.slice(0, 3).map((f, i) => `${found.length > 1 ? `<p><b>Mistake ${i + 1}</b></p>` : ''}<p><b>What is wrong:</b> ${f.why}</p><p><b>How to fix it:</b> ${end(f.fix)}</p>`).join('') + '<p>Then press Solve again.</p>';
      if (notWhole && out.length === 1) { const cs = list(notWhole.l).filter((c) => { const v = M.value(c); return Math.abs(v - Math.round(v)) > 1e-3; }), who1 = cs.map((c) => best.cells.indexOf(c)).filter((i) => i >= 0); if (who1.length) return `${head}${note}<p><b>What is wrong:</b> ${who1.map((i) => `<b>${esc(q.names[i])}</b> (cell ${to(best.cells[i])}) is ${s(x[i], 4)}`).join(' and ')} in your plan. ${notWhole.op === 'bin' ? 'That means doing only a part of it. But you can only do it or not do it: 1 or 0. No rule in your plan keeps this.' : 'But only whole numbers are possible here. No rule in your plan keeps this.'}</p><p><b>How to fix it:</b> Add a constraint in the Solver window: <b>${tr(String(notWhole.l).replace(/\$/g, ''))}</b> must be ${notWhole.op === 'bin' ? '“yes or no” (in Excel: bin)' : 'a “whole number” (in Excel: int)'}. Then press Solve again. Do not round the numbers yourself.</p>`; }
      if (out.length) return `${head}${note}<p><b>How to fix it:</b> add this rule in the Solver window and press Solve again.</p>`;
      const slack = lines.filter((r) => r.op === '<=' && steps.includes(r.l) && /^[A-Z]/.test(r.r)).map((r) => ({ r, left: val(M, r.r) - val(M, r.l), bl: rightValue(base, r.r) - rightValue(base, r.l) })).filter((t) => t.left > 0.02 * Math.abs(val(M, t.r.r)) && t.bl < 1e-3 * Math.abs(val(M, t.r.r)));
      if (x.every((v, i) => isNum(start[i]) && start[i] !== 0 && same(v, start[i], 1e-9))) return `${head}${note}<p><b>What is wrong:</b> The cells ${tr(best.set.changing)} still hold the numbers of the pasted table. These are only start numbers. Solver has not changed them yet, so they are not the best ones.</p><p><b>How to fix it:</b> Let Solver find them. ${settings()} Press Solve and keep the new numbers in the cells.</p>`;
      const goalOk = isNum(goalVal) ? same(goalVal, z, 0.002) : cellOk(goal), build = '';
      return `${head}${note}<p><b>What is wrong:</b> ${goalOk ? `Your formula for the total is right: it shows ${s(z, 2)} for ${fitted ? 'these numbers' : 'this plan'}. The problem is ${fitted ? 'the numbers that Solver changes' : 'the plan itself'}.` : isNum(goalVal) ? `Your total does not fit your plan. For this plan the total is ${s(z, 2)}, but you have ${s(goalVal, 2)}. So the formula that Solver used is not right.` : fitted ? 'These are not the numbers that Solver finds with the right model.' : 'This plan was not found by Solver with all the rules of the question. A plan by hand can follow the rules, but it is seldom the best one.'}${slack.length ? ` Your plan leaves ${slack.map((t) => `${s(t.left, 2)} of “${esc(t.r.name)}”`).join(' and ')} unused, and the best plan uses all of ${slack.length > 1 ? 'them' : 'it'}.` : ''}${cmp ? ` ${cmp}` : ''}</p><p><b>How to fix it:</b> ${goalOk ? '' : `${end(code(goal))} `}${build}${cmp ? 'Do not choose these numbers one by one. All of them depend on each other. ' : ''}${settings()} Then press Solve.</p>`;
    }
    // the plan is right, so a formula after it is wrong
    const c = c0; if (!c || best.cells.includes(c)) return null;
    const headR = `<h4>Your ${fitted ? 'fit' : 'plan'} is right, one formula is not</h4><p>${fitted ? 'Your numbers' : 'Your plan'} (${plan}) ${fitted ? 'are the best ones' : 'is the best one'}. But look at <b>${esc(ex.answers[ai].label)}</b>.</p>${note}`;
    const v1 = vals[ai], at1 = same(get(c), v1, 1e-6) && !same(get(c), rightValue(base, c), 0.0005) ? c : spot(v1, (d) => d === c && same(get(c), rightValue(base, c), 0.0005))[0], elsewhere = at1 && at1 !== c;
    if (isNum(v1)) { mine[c] = v1; if (elsewhere) place[c] = at1; }
    const has = elsewhere && same(get(c), rightValue(base, c), 0.0005) ? ` Your cell ${c} already shows the right number: give this cell as your answer.` : '';
    // a cell before this one is wrong by itself (only when the student uses the cells of the model)
    steps.forEach((d) => { loc[d] = isNum(mine[d]) ? local(d) : right[d]; });
    const up = new Set([...chainOf(c)].filter((d) => steps.includes(d) && d !== c)), w = follows && !elsewhere ? wrongCells(up).found.find((f) => f.over) : null;
    if (w) return `${headR}<p><b>What is wrong:</b> ${end(w.why)} Your answer is made from this cell.</p><p><b>How to fix it:</b> ${end(w.fix)}</p>`;
    const sureOf = isNum(v1) && overs.find((o) => o.sure && Object.keys(o.over)[0] === c && same(val(withPlan(x, o.over), c), v1, 1e-6));
    const drop = !sureOf && isNum(v1) && c === goal && !grg && !q.counts ? x.map((v, i) => i).filter((i) => x[i] && same(val(withPlan(x.map((v, j) => (j === i ? 0 : v))), c), v1, 1e-6)) : [];
    if (drop.length === 1) { const i = drop[0]; return `${headR}<p><b>What is wrong:</b> Look at cell ${at1 || c}. Your total counts everything in the plan but not <b>${esc(q.names[i])}</b> (cell ${to(best.cells[i])}).${i === x.length - 1 ? ' That happens when a range stops one cell too early.' : i === 0 ? ' That happens when a range starts one cell too late.' : ''}</p><p><b>How to fix it:</b> The formula must go over all decision cells, ${tr(best.set.changing)}.${has || ` The right formula${at1 ? ` in ${at1}` : ''} is <code>${esc(tr(base[c]))}</code>.`}</p>`; }
    const slipped = sureOf ? { o: sureOf } : isNum(v1) && [...overs.filter((o) => o.step === c), ...overs.filter((o) => o.step !== c && !Object.keys(o.over).some((d) => same(get(d), rightValue(base, d))))].map((o) => ({ o, w: val(withPlan(x, o.over), c) })).filter(({ w: u }) => isNum(u) && !same(u, right[c], 1e-6) && Math.abs(u - v1) <= 0.0005 * Math.max(1, Math.abs(u)) && Math.abs(u - v1) * 4 < Math.abs(v1 - right[c])).sort((a, b) => Math.abs(a.w - v1) - Math.abs(b.w - v1))[0];
    // two different mistakes that give the same number only by chance: name both
    if (slipped && !sureOf && slipped.o.step === c) { const odd = x.map((v, i) => v + 0.37 * (i + 1) + 0.11 * i * i), twin = overs.find((o) => o.step === c && !/-by-hand|-rounded/.test(o.id) && o.why !== slipped.o.why && same(val(withPlan(x, o.over), c), v1, 1e-9) && !same(val(withPlan(odd, o.over), c), val(withPlan(odd, slipped.o.over), c), 1e-6));
      if (twin && !/-by-hand|-rounded/.test(slipped.o.id)) return `${headR}<p><b>What is wrong:</b> ${at1 ? `Look at cell ${at1}. ` : ''}Two different mistakes give exactly your number here. See which one is yours.</p><ul><li>${slipped.o.why}</li><li>${twin.why}</li></ul><p><b>How to fix it:</b> ${end(slipped.o.fix)}${has || ` The right formula${at1 ? ` in ${at1}` : ''} is <code>${esc(tr(base[c]))}</code>.`}</p>`; }
    if (slipped) { const o = slipped.o, k = o.step; return `${headR}<p><b>What is wrong:</b> ${markOf(o) || (k === c && at1 ? `Look at cell ${at1}. ` : '')}${o.why}</p><p><b>How to fix it:</b> ${end(o.fix)}${has || ` The right formula${k === c && at1 ? ` in ${at1}` : ''} is <code>${esc(tr(src(k)))}</code>.${writeAll(refs(src(k))) ? ` ${writeAll(refs(src(k)))}` : ''}`}</p>`; }
    if (isNum(v1)) { const sw = pairs.find(([a, b2]) => a !== b2 && !same(+base[a], +base[b2]) && same(val(withPlan(x, { [a]: base[b2], [b2]: base[a] }), c), v1, 1e-5)); if (sw) return `${headR}<p><b>What is wrong:</b> ${at1 ? `Look at cell ${at1}. ` : ''}Two numbers have changed places${sw[2] ? ` in “${esc(sw[2])}”` : ''}: ${esc(sw[3])} is multiplied by the number of ${esc(sw[4])}, and the other way round.</p><p><b>How to fix it:</b> ${esc(sw[3])} has ${s(+base[sw[0]], 4)} (cell ${sw[0]}) and ${esc(sw[4])} has ${s(+base[sw[1]], 4)} (cell ${sw[1]}).${has || ` The right formula is <code>${esc(tr(base[c]))}</code>.`}</p>`; }
    if (isNum(v1) && !fitted) { const rd = [['rounded to whole numbers', Math.round], ['cut down to whole numbers', Math.floor], ['rounded up to whole numbers', Math.ceil]].find(([, f]) => x.some((v) => f(v) !== v) && same(val(withPlan(x.map(f)), c), v1, 1e-6)); if (rd) return `${headR}<p><b>What is wrong:</b> ${at1 ? `Look at cell ${at1}. ` : ''}The amounts of the plan were ${rd[0]} before you worked out this number. But parts are allowed here, so the plan and the total must keep their decimals.</p><p><b>How to fix it:</b> Use the decision cells themselves and not typed numbers.${has || ` The right formula is <code>${esc(tr(base[c]))}</code>.`}</p>`; }
    if (c === goal && isNum(v1)) { loc[c] = right[c]; const f = off(c) && wrongCells(new Set([c])).found.find((k) => k.over); if (f) return `${headR}<p><b>What is wrong:</b> ${f.why}</p><p><b>How to fix it:</b> ${end(f.fix)}</p>`; }
    if (ai === goalI) return `<h4>Your plan is right, the total is not</h4><p>Your plan (${plan}) is the best one. For this plan the total is ${s(right[c], 2)}, but ${at1 ? `cell ${at1} shows` : 'you have'} ${s(v1, 2)}. ${has.trim() || (grg ? 'The right formula is:' : 'It must be built from the decision cells like this:')}</p>${has ? '' : `<p><code>${esc(tr(base[at[q.goal]]))}</code></p>`}<p>Compare it with your formula part by part.</p>`;
    return null;
  };
  return (vals, ai, cell = () => NaN) => { const env = {}, h = run(vals, ai, cell, env); return h && env.finish ? env.finish(h) : h; };
}

// two yes/no plans that are equally good would make the answer unfair, so such numbers are thrown away
function tied(best, q) {
  if (best.cells.length > 6 || !best.rules.some((x) => x.op === 'bin' && list(x.l).length === best.cells.length)) return false;
  const { raw, objective } = best.goal, k = best.cells.length, vals = [];
  for (let m = 0; m < 2 ** k; m++) {
    const M = new SheetModel({ ...raw, ...Object.fromEntries(best.cells.map((c, i) => [c, String((m >> i) & 1)])) });
    if (best.rules.every((rl) => rl.op === 'bin' || list(rl.l).every((c, i) => { const R = list(rl.r), v = M.value(c), lim = R.length ? M.value(R.length === 1 ? R[0] : R[i]) : +rl.r; return rl.op === '<=' ? v <= lim + 1e-9 : rl.op === '>=' ? v >= lim - 1e-9 : Math.abs(v - lim) < 1e-9; }))) vals.push(M.value(objective) * (q.max === false ? -1 : 1));
  }
  vals.sort((a, b) => b - a); return vals.length > 1 && vals[0] - vals[1] < 1e-6;
}

// ---- questions without a number ----
// the first option is the right one; the order is mixed for every student
export function pick(r, label, options, extra = {}) {
  const o = r.shuffle(options.map((x, i) => ({ t: x[0], w: x[1] || '', ok: i === 0 })));
  return { label, kind: 'choice', options: o.map((x) => x.t), why: o.map((x) => x.w), value: o.findIndex((x) => x.ok) + 1, ...extra };
}
// a yes/no style question where the right option depends on the numbers: right = index in the fixed list
export const choose = (label, options, right, extra = {}) => ({ label, kind: 'choice', options: options.map((x) => x[0]), why: options.map((x) => x[1] || ''), value: right + 1, ...extra });
// a last hint for a "pick one" question: one wrong answer less
const crossOut = (q) => { if (q.options.length < 3) return 'Compare the numbers from the text and from your own work. Which answer do they support?'; const i = q.options.findIndex((_, j) => j !== q.value - 1); return `You can cross out this one: <i>${esc(q.options[i])}</i>. ${q.why[i]}`; };
// say it in your own words, then compare with the points a good answer has
export const talk = (label, points, model, extra = {}) => ({ label, kind: 'talk', points, model, value: 1, ...extra,
  hints: ['Answer in this order: first the advice, then the number behind it, then one thing that could change it.', `A good answer has ${points.length} points. The first one: <i>${points[0]}</i>`, `All points of a good answer:<ul>${points.map((x) => `<li>${x}</li>`).join('')}</ul>Now say them in your own words.`] });
// the oral trainer: a few questions from a bank, answered in your own words
export const oral = (id, title, bank, count = 3) => ({ id, title, ch: 'Oral exam', done: true, oral: true, gen(r) {
  const qs = r.shuffle(bank).slice(0, count).map((q) => talk(...q));
  return { text: `<p>${count} questions, like in the 20-minute talk after you hand in. Best way: say your answer <b>out loud</b> first, about one minute for each. Then write down the key words, press Check, and compare with the points of a good answer.</p>`, data: [], answers: qs, quiz: true, steps: qs.map((q) => ({ t: `<b>${esc(q.label)}</b><br>${q.model}` })) };
} });

export const wrap = (def) => ({ id: def.id, title: def.title, ch: def.ch, gen(r) {
  let why = ''; for (let i = 0; i < 400; i++) { const x = build(def, r); if (!x.retry) return x; why = x.retry; }
  throw new Error(`${def.id}: ${why}`);
} });
// a quiz: some questions picked from a bank. bank = [[question, [[option, why], ...]], ...], right option first
export const quiz = (id, title, bank, count = 4) => ({ id, title, ch: 'Quiz', done: true, gen(r) {
  const qs = r.shuffle(bank).slice(0, count).map(([label, o]) => pick(r, label, o));
  qs.forEach((q) => { q.hints = ['Read the lesson once more (press <b>Lesson</b>). It has the ideas you need.', 'Cross out the answers you are sure are wrong. Which ones are left?', crossOut(q)]; });
  return { text: `<p>${count} short questions. There is no calculation here. Pick the best answer for each one, then press Check. You see why an answer is right or wrong.</p>`, data: [], answers: qs, quiz: true,
    steps: qs.map((q) => ({ t: `<b>${esc(q.label)}</b><br>${esc(q.options[q.value - 1])}. ${q.why[q.value - 1]}` })) };
} });
export const topic = (no, title, chapters, recap, list_) => ({ n: no, id: `bada${no}`, title, chapters, recap: recap.replace(/<svg class="ldraw[^]*?<\/svg>/g, '<div class="ldrawbox">$&</div>'), lesson: true, exercises: list_.map((x) => (x.done ? x : wrap(x))) });

// ---- small drawings for the lessons (colours follow the light and dark theme) ----
// a line chart: series = [{ pts: [[x, y], ...], c: 'sage' | 'clay', name }], marks = [[x, y, text]]
export function chart({ series, marks = [], x = '', y = '', w = 420, h = 210, area = null }) {
  const all = series.flatMap((q) => q.pts).concat(marks), xs = all.map((q) => q[0]), ys = all.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(...ys) * 1.08;
  const X = (v) => +(46 + ((v - x0) / (x1 - x0)) * (w - 66)).toFixed(1), Y = (v) => +(h - 36 - ((v - y0) / (y1 - y0)) * (h - 56)).toFixed(1);
  const path = (pts) => pts.map((q, i) => `${i ? 'L' : 'M'}${X(q[0])} ${Y(q[1])}`).join('');
  return `<svg class="ldraw" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(`Chart: ${y} against ${x}`)}"><path class="ax" d="M46 14V${Y(y0)}H${w - 14}"/>${area ? `<path class="ar" d="${path(area)}Z"/>` : ''}${series.map((q) => `<path class="ln ${q.c || 'sage'}" d="${path(q.pts)}"/>${q.name ? `<text class="${q.c || 'sage'}" x="${X(q.pts[q.at ?? q.pts.length - 1][0]) + (q.dx ?? -4)}" y="${Y(q.pts[q.at ?? q.pts.length - 1][1]) + (q.dy ?? -8)}" text-anchor="${q.an || 'end'}">${esc(q.name)}</text>` : ''}`).join('')}${marks.map(([a, b, t, dx = 8, dy = -8, an = 'start']) => `<circle cx="${X(a)}" cy="${Y(b)}" r="4.5"/><text x="${X(a) + dx}" y="${Y(b) + dy}" text-anchor="${an}">${esc(t)}</text>`).join('')}<text class="mu" x="${w - 14}" y="${h - 10}" text-anchor="end">${esc(x)}</text><text class="mu" x="6" y="12">${esc(y)}</text></svg>`;
}
// a decision tree: node = { d: text } decision (square), { c: text } chance (circle), { e: text } end; kids = [[branch text, node], ...]
export function tree(root, w = 520) {
  let row = 0; const out = [], depth = (q) => 1 + Math.max(0, ...(q.kids || []).map((k) => depth(k[1]))), D = depth(root), dx = (w - 130) / Math.max(1, D - 1);
  // the same tree in words, for a screen reader
  const say = (q) => (q.e !== undefined ? `result ${q.e}` : `${q.d !== undefined ? 'choice' : 'chance'} ${q.d ?? q.c}: (${q.kids.map(([t, k]) => `${t}: ${say(k)}`).join('; ')})`);
  const go = (q, lv) => { const ks = (q.kids || []).map(([t, k]) => [t, go(k, lv + 1), k.best]); const y = ks.length ? (ks[0][1].y + ks[ks.length - 1][1].y) / 2 : 24 + 40 * row++; const x = 16 + lv * dx;
    ks.forEach(([t, k, b]) => { out.push(`<path class="ln ${b ? 'sage' : 'thin'}" d="M${x + 10} ${y}L${x + 34} ${k.y}H${k.x - 10}"/><text x="${x + 38}" y="${k.y - 6}">${esc(t)}</text>`); });
    if (q.d !== undefined) out.push(`<rect class="nd" x="${x - 10}" y="${y - 10}" width="20" height="20" rx="3"/>`, `<text class="sage" x="${x - 10}" y="${y - 16}">${esc(q.d)}</text>`); else if (q.c !== undefined) out.push(`<circle class="nd" cx="${x}" cy="${y}" r="10"/>`, `<text class="sage" x="${x + 8}" y="${y - 16}" text-anchor="end">${esc(q.c)}</text>`); else out.push(`<text x="${x - 4}" y="${y + 4}"><tspan class="sage">${esc(q.e)}</tspan></text>`);
    return { x, y }; };
  go(root, 0); return `<svg class="ldraw tree" viewBox="0 0 ${w} ${24 + 40 * row}" role="img" aria-label="${esc(`Decision tree. ${say(root)}`)}">${out.join('')}</svg>`;
}
