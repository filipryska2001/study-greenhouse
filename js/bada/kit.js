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
//  check   (val) => false to throw these numbers away and draw new ones (a tie, a silly result)
//  solver  { goal: 'key', max, vars: 'key', names, rules: [{ l, op, r, name, unit }], method }
import { SheetModel } from '../sheet.js';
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
    steps.push({ key: '_model', t: `<b>Write the model with formulas.</b> The decisions are in ${sg.changing} (${q.names.join(', ')}). ${best.cells.every((c) => +raw[c] === 0) ? 'Start them at 0.' : 'Start with the numbers that stand there now.'} All other cells below are formulas that use them. <b>The results below are the ones you see after Solver has run</b> (the last step). Before that, your cells show other numbers.` });
    var solverStep = { key: '_solve', t: `<b>Run Solver</b> (the Solver button, or Data &gt; Solver). Set objective: <b>${sg.objective}</b>, ${sg.sense === 'max' ? 'Max' : 'Min'}. By changing: <b>${sg.changing}</b>. Constraints: ${best.rules.map((x) => (x.op === 'int' ? `${x.l} whole numbers` : x.op === 'bin' ? `${x.l} yes or no (0 or 1)` : `${x.l} ${{ '<=': '≤', '>=': '≥', '=': '=' }[x.op]} ${x.r}`)).join('; ') || 'none'}. Changing cells cannot be negative. Method: ${{ lp: 'Simplex LP', grg: 'GRG Nonlinear', evo: 'Evolutionary' }[sg.method]}.<br>Best plan: ${q.names.map((x, i) => `${esc(x)} = <b>${plain(best.x[i])}</b>`).join(', ')}.` };
  }
  (e.steps || []).forEach((st) => {
    const c = st.count ? at[`${st.key}.1`] : at[st.key], last = st.count ? at[`${st.key}.${st.count}`] : c;
    const v = st.count ? Array.from({ length: st.count }, (_, i) => M.value(at[`${st.key}.${i + 1}`])) : [M.value(c)];
    steps.push({ key: st.key, t: `<b>${esc(st.name)}</b> (${st.count ? `cells ${c} to ${last}` : `cell ${c}`})${st.text ? `: ${st.text}${/[.!?]$/.test(st.text) ? '' : '.'}` : '.'}${!st.count ? '' : st.own ? ` Every row needs its own cells here, so do not fill it down. All of them: ${Array.from({ length: st.count }, (_, i) => `${at[`${st.key}.${i + 1}`]} <code>${esc(cells[at[`${st.key}.${i + 1}`]])}</code>`).join(', ')}. The first one again:` : ` Write it once in ${c} and fill it down to ${last}.`}`, x: cells[c].startsWith('=') ? withDollar(st.count ? st.f(1) : st.f, fill) : cells[c], v: v.length > 8 ? `${v.slice(0, 3).map((x) => shown(st, x)).join(', ')}, … , ${shown(st, v[v.length - 1])}` : v.map((x) => shown(st, x)).join(', '), cells: st.count ? list(`${c}:${last}`) : [c], label: st.name });
  });
  if (best) steps.push(solverStep);
  if (e.meaning) steps.push({ t: `<b>What it means.</b> ${typeof e.meaning === 'function' ? e.meaning(val, FMT) : e.meaning}` });
  // ---- answers ----
  const need = (c, seen = new Set()) => { if (seen.has(c) || cells[c] === undefined) return seen; seen.add(c); cells[c].replace(/\$?([A-Z])\$?(\d+)(?::\$?([A-Z])\$?(\d+))?/g, (m) => { (list(m.replace(/\$/g, '')) || []).forEach((q) => need(q, seen)); return m; }); return seen; };
  const told = new Set(), overs = (e.slips || []).filter(Boolean).map((x) => slip(x, { at, fill, cells, best }));
  const answers = e.answers.map((a, i) => {
    if (a.kind === 'choice' || a.kind === 'talk') { const q = typeof a.make === 'function' ? a.make(val, FMT) : a; return { ...q, hints: q.hints || [q.how || e.how, e.vars, q.hint || crossOut(q)] }; }
    const c = at[a.of], v = M.value(c), chain = need(c);
    const mine = steps.filter((st) => st.cells && st.cells.some((q) => chain.has(q)) && !told.has(st.key)); mine.forEach((st) => told.add(st.key));
    // an answer that is made from the plan needs Solver too, as long as no hint has shown the Solver settings yet
    const first = i === 0, decision = best && (best.cells.includes(c) || (!told.has('_solve') && best.cells.some((q) => chain.has(q))));
    const recipe = mine.length ? `<ol>${mine.map((st) => `<li>${st.t}${st.x ? ` <code>${esc(st.x)}</code>` : ''}</li>`).join('')}</ol>` : '';
    const h3 = decision ? (first || !told.has('_solve') ? (told.add('_solve'), `Build the model, then let Solver find the plan:<ol>${steps.filter((st) => st.cells || st.key === '_solve').map((st) => `<li>${st.key === '_solve' ? st.t.replace(/<br>Best plan:.*$/, '') : `${st.t} <code>${esc(st.x)}</code>`}</li>`).join('')}</ol>`) : 'Solver has already filled in this cell too. Read it from your sheet.') : recipe ? `Set it up like this and do the calculation yourself. The cell names fit the sheet after <b>Paste the data</b>:${recipe}` : `You already have this number in cell ${c}, if you followed the steps of the answers before.`;
    const mistakes = overs.map((o) => ({ value: wrongValue(base, o, c), msg: `${o.why} ${o.fix}` })).filter((m) => typeof m.value === 'number' && isFinite(m.value));
    return { label: a.label, value: v, kind: a.kind || 'num', dp: a.dp, mistakes: [...(a.mistakes || []), ...mistakes], hints: [first ? e.how : a.how || `You are one step further now. The idea of the whole exercise: ${e.how}`, a.vars || e.vars, h3], cell: c };
  });
  const ex = { text: e.text, how: e.how, vars: e.vars, data, answers, steps, solver: !!best, model: base, ref: { cells, names, answers: answers.map((a) => a.cell || ''), lib: overs.map((o) => seen(o, base)).map((o) => ({ id: o.id, step: o.step, wrong: o.over[o.step], ...(Object.keys(o.over).length > 1 ? { over: o.over } : {}), why: o.why, fix: o.fix })).concat(e.more ? e.more(at, (f) => '=' + fill(f)) : []) } };
  layouts(ex.ref); // e.more: extra library entries and other good ways to build the sheet (see refs/helper.js)
  if (best) ex.why = planCheck(ex, best, e, base, at, overs);
  ex.at = at;
  return ex;
}
const strip = (t) => String(t).replace(/<[^>]+>/g, '').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
const withDollar = (f, fill) => '=' + fill(f);
function list(rg) { const m = String(rg).replace(/\$/g, '').match(/^([A-Z])(\d+)(?::([A-Z])(\d+))?$/); if (!m) return []; const out = [], c1 = COL.indexOf(m[1]), c2 = COL.indexOf(m[3] || m[1]); for (let q = +m[2]; q <= +(m[4] || m[2]); q++) for (let c = c1; c <= c2; c++) out.push(COL[c] + q); return out; }
function slip(x, { at, fill, cells }) {
  const over = {};
  // a slip in a filled-down column is made in every row
  if (x.over) { Object.entries(x.over).forEach(([k, f]) => { over[at[k]] = '=' + fill(f); }); return { id: x.id || x.at + '-many', step: at[x.at], over, why: x.why, fix: x.fix, cells }; }
  if (typeof x.wrong === 'function') { for (let i = 1; at[`${x.at}.${i}`]; i++) over[at[`${x.at}.${i}`]] = '=' + fill(x.wrong(i)); } else over[at[x.at]] = '=' + fill(x.wrong);
  return { id: x.id || x.at + '-' + Object.values(over)[0].length, step: Object.keys(over)[0], over, why: x.why, fix: typeof x.wrong === 'function' ? `${x.fix} Then fill it down to all rows.` : x.fix, cells };
}
// a slip in a whole column does not show in every row (selling more than you have only shows on busy days):
// point at the first row where the number really differs
function seen(o, base) { const ks = Object.keys(o.over); if (ks.length < 2) return o; const A = new SheetModel(base), W = new SheetModel({ ...base, ...o.over }); return { ...o, step: ks.find((c) => A.value(c) !== W.value(c)) || ks[0] }; }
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
  const steps = Object.keys(ex.ref.cells).filter((c) => !best.cells.includes(c)), rowText = (c) => { const v = (e.data[+c.slice(1) - 1] || [])[0]; return typeof v === 'string' ? v : ''; }, nameOf = (c) => (ex.ref.names[c] || c).split(':')[0].replace(/, row \d+$/, () => (rowText(c) ? `, ${rowText(c)}` : '')), about = (c) => `<b>${esc(nameOf(c))}</b> (${esc((ex.ref.names[c] || '').split(':').slice(1).join(':').trim().replace(/\.$/, ''))})`;
  // every rule as one line: left cell, sign, right cell or number
  const lines = best.rules.flatMap((rl) => (rl.op === 'int' || rl.op === 'bin' ? [] : list(rl.l).map((c, i) => { const R = list(rl.r); return { l: c, op: rl.op, r: R.length ? (R.length === 1 ? R[0] : R[i]) : String(rl.r), name: Array.isArray(rl.name) ? rl.name[i] : rl.name, unit: rl.unit ? ` ${rl.unit}` : '' }; })));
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
  return (vals, ai, cell = () => NaN) => {
    const c0 = ex.answers[ai].cell;
    // an answer that has nothing to do with the plan (the profit with one price): the normal search explains it
    if (c0 && !relies(c0)) {
      const up = new Set(chainOf(c0)), o = isNum(vals[ai]) && vals[ai] !== 0 && overs.find((k) => (k.step === c0 || up.has(k.step)) && [wrongValue(base, k, c0)].some((w) => isNum(w) && !same(w, rightValue(base, c0), 0.0005) && same(vals[ai], w, 0.0005)));
      return o ? `<h4>Let's find the mistake in “${esc(ex.answers[ai].label)}”</h4><p><b>What is wrong:</b> ${o.why}</p><p><b>How to fix it:</b> ${o.fix} With the cells of <b>Paste the data</b>: ${Object.keys(o.over).slice(0, 4).map((d) => `<code>${d}: ${esc(base[d])}</code>`).join(' ')}</p>` : null;
    }
    const get = (c) => { try { return cell(c); } catch (_) { return NaN; } };
    const x = idx.map((i, k) => { if (i >= 0) return vals[i]; const v = get(best.cells[k]); return v === '' ? NaN : v; }), own = idx.some((i) => i < 0);
    const goalVal = goalI >= 0 ? vals[goalI] : NaN, plans = (q.traps || []).filter((t) => t.plan).map((t) => ({ ...t, x: t.plan((k) => rightValue(base, at[k])) }));
    const empty = own && x.every((v) => v === 0);
    if (empty && ai === goalI && isNum(goalVal)) { // the decision cells are empty: was the total found in another way?
      const byHand = overs.find((o) => o.step === goal && same(wrongValue(base, o, goal), goalVal)) || plans.find((t) => same(val(withPlan(t.x), goal), goalVal));
      if (byHand) return `<h4>Your total does not come from a plan in Solver</h4><p><b>What is wrong:</b> ${byHand.why}</p><p><b>How to fix it:</b> ${byHand.fix} The decision cells ${best.set.changing} on your sheet are still 0. Let <b>Solver</b> change them.</p>`;
    }
    if (x.some((v) => !isNum(v))) return own ? null : ai === goalI ? null : '<p>Fill in all the decisions first. Then I can test your whole plan.</p>';
    if (empty) return `<h4>Your plan is still empty</h4><p>The decision cells ${best.set.changing} on your sheet are all 0. Open <b>Solver</b>, let it change these cells, and press Solve. Then use the new total as your answer.</p>`;
    const M = withPlan(x), out = [], plan = q.names.map((k, i) => `${esc(k)} = ${plain(x[i])}`).join(', '), z = val(M, goal), bz = rightValue(base, goal);
    if (x.some((v) => v < 0)) out.push('A decision cannot be negative here. Tick <b>Changing cells cannot be negative</b> in the Solver window.');
    const notWhole = best.rules.find((rl) => (rl.op === 'int' || rl.op === 'bin') && list(rl.l).some((c) => { const v = M.value(c); return Math.abs(v - Math.round(v)) > 1e-3 || (rl.op === 'bin' && (v < -1e-3 || v > 1.001)); }));
    if (notWhole) out.push(notWhole.op === 'int' ? 'These decisions must be <b>whole numbers</b>. Add a constraint of the type “whole number” for the changing cells.' : 'These decisions must be <b>0 or 1</b> (no or yes). Add a constraint of the type “yes or no”.');
    const broken = [];
    lines.forEach((rl) => { const v = M.value(rl.l), lim = /^[A-Z]/.test(rl.r) ? M.value(rl.r) : +rl.r, tol = 0.003 * Math.max(1, Math.abs(lim)), u = rl.unit; let t = '';
      if (rl.op === '<=' && v > lim + tol) t = `<b>${esc(rl.name)}</b>: your plan has ${s(v, 2)}${u}, but only ${s(lim, 2)}${u} is allowed.`;
      else if (rl.op === '>=' && v < lim - tol) t = `<b>${esc(rl.name)}</b>: your plan gives ${s(v, 2)}${u}, but at least ${s(lim, 2)}${u} is needed.`;
      else if (rl.op === '=' && Math.abs(v - lim) > tol) t = `<b>${esc(rl.name)}</b>: your plan gives ${s(v, 2)}${u}, but it must be exactly ${s(lim, 2)}${u}.`;
      if (t) { broken.push({ ...rl, v, lim }); out.push(t); } });
    const worse = max ? bz - z : z - bz, bad = out.length > 0 || worse > 0.002 * Math.max(1, Math.abs(bz)), word = max ? 'gives' : 'costs', fitted = grg && !max; // a fit has no plan and no cost
    if (bad) {
      // ---- the student's cells against the model with the student's own plan ----
      const right = {}, mine = {}; steps.forEach((c) => { right[c] = val(M, c); const v = get(c); mine[c] = v; });
      if (goalI >= 0 && isNum(goalVal) && !isNum(mine[goal])) mine[goal] = goalVal;
      const numeric = steps.filter((c) => isNum(mine[c])), okAt = (c) => same(mine[c], right[c], 0.002) || Math.abs(mine[c] - right[c]) < 0.02 * Math.min(1, Math.abs(right[c]) || 1), follows = numeric.length === steps.length || (numeric.length >= 0.6 * steps.length && numeric.some(okAt));
      const found = [], used = new Set();
      const code = (c) => `The right formula in ${c} is <code>${esc(base[c])}</code>`;
      // typical slips: the student's cell shows exactly the number of the slip for this plan
      overs.forEach((o) => { const c = o.step, W = withPlan(x, o.over), hit = Object.keys(o.over).find((d) => { const w = val(W, d), v = isNum(mine[d]) ? mine[d] : d === goal ? goalVal : NaN; return isNum(w) && isNum(right[d]) && !same(w, right[d], 0.002) && same(v, w); }); if (!hit || used.has(c) || used.has(hit) || !matters.has(hit)) return; used.add(c); Object.keys(o.over).forEach((d) => used.add(d)); found.push({ why: `Look at cell ${hit} (${esc(nameOf(hit))}). ${o.why}`, fix: `${o.fix} ${code(hit)}`, over: o.over }); });
      // other formula cells that give a wrong number although the cells before them are right
      if (follows && !notWhole) { const wrong = steps.filter((c) => matters.has(c) && isNum(mine[c]) && isNum(right[c]) && !okAt(c)), first = wrong.filter((c) => !used.has(c) && ![...chainOf(c)].some((d) => d !== c && wrong.includes(d)));
        if (first.length && !(goalI >= 0 && first.length === 1 && first[0] === goal && same(goalVal, z, 0.002))) { const c = first[0], more = first.slice(1).filter((d) => d[0] === c[0] && (ex.ref.names[d] || '').split(', row')[0] === (ex.ref.names[c] || '').split(', row')[0]); used.add(c);
          found.push({ why: `The formula in cell ${c} is not right. It should give: ${about(c)}. For your plan that is ${s(right[c], 2)}, but your cell shows ${s(mine[c], 2)}. When this cell is wrong, Solver works with a wrong number.`, fix: `${code(c)}${more.length ? `. Correct the other rows in the same way: ${more.slice(0, 6).map((d) => `${d} <code>${esc(base[d])}</code>`).join(', ')}` : ''}`, cell: c, all: [c, ...more] }); } }
      const slipOver = Object.assign({}, ...found.map((f) => f.over || {})), explained = found.some((f) => f.over) && leads(x, { over: slipOver });
      // ---- wrong versions of the model that lead to exactly this plan ----
      const t0 = Date.now(), test = (t) => Date.now() - t0 < 2500 && leads(x, t), cellOk = (c) => isNum(mine[c]) && okAt(c);
      const inner = found.filter((f) => !(f.cell || Object.keys(f.over || {})[0] || '').includes(goal)), innerCells = inner.flatMap((f) => f.all || Object.keys(f.over || {})), covers = (r) => [r.l, r.r].some((c) => /^[A-Z]/.test(c) && [...chainOf(c)].some((d) => innerCells.includes(d))), one = (L, f) => { const h = []; for (const t of L) { if (test(t.m)) h.push(t); if (h.length > 1) return null; } return h.length ? f(h[0]) : null; }, yesNo = whole.length > 0;
      const trap = () => {
        const swapped = (L) => one(L.map(([a, b2, ...w]) => ({ a, b2, w, m: { over: { [a]: base[b2], [b2]: base[a] } } })).filter(({ a, b2 }) => a !== b2 && !same(+base[a], +base[b2])), ({ a, b2, w: [what, n1, n2] }) => ({ why: `Your plan is the best one when two numbers of the table have changed places${what ? ` in “${esc(what)}”` : ''}: ${esc(n1)} got the number of ${esc(n2)}, and the other way round.`, fix: `${what ? `${esc(what)}: ` : ''}${esc(n1)} has ${s(+base[a], 4)} (cell ${a}) and ${esc(n2)} has ${s(+base[b2], 4)} (cell ${b2}). Correct your table or your formula` }));
        if (inner.length) return !grg && e.traps !== false ? swapped(pairs.filter(([a, b2]) => innerCells.some((c) => refs(base[c]).includes(a) && refs(base[c]).includes(b2)))) : null;
        const p1 = plans.find((t) => t.x.every((v, i) => Math.abs(v - x[i]) <= 0.002 * Math.max(1, Math.abs(v)))); if (p1) return p1;
        const p2 = (q.traps || []).find((t) => t.when && t.when(x, (k) => rightValue(base, at[k]), broken)); if (p2) return p2;
        const sg = { '<=': '≤', '>=': '≥', '=': '=' }, sym = { '<=': 'at most', '>=': 'at least', '=': 'exactly' }, show = (r) => `${r.l} ${sg[r.op]} ${r.r}`, isCell = (c) => /^[A-Z]/.test(c), given = (c) => isCell(c) && !String(base[c]).startsWith('=');
        const missing = (L) => ({ why: `Your plan is the best one when nothing keeps ${L.length > 1 ? 'these rules' : 'this rule'}: <b>${L.map((r) => esc(r.name)).join('</b> and <b>')}</b>.${L.map((r) => { const on = steps.includes(r.l); return !on ? '' : cellOk(r.l) ? ` Your cell ${r.l} shows the right number, but nothing in Solver keeps it ${{ '<=': 'at or below', '>=': 'at or above', '=': 'exactly at' }[r.op]} the limit.` : isNum(mine[r.l]) ? '' : ` No cell on your sheet works out “${esc(nameOf(r.l))}”.`; }).join('')}`, fix: L.map((r) => `${steps.includes(r.l) && !cellOk(r.l) ? `Work out “${esc(nameOf(r.l))}” in cell ${r.l}: <code>${esc(base[r.l])}</code>. ` : ''}This constraint must stand in the Solver window: <b>${show(r)}</b>.`).join(' ') });
        // a broken rule that no cell of the student works out: it was simply left out
        if (!grg && e.traps !== false && broken.length && broken.length < 4 && broken.every((r) => steps.includes(r.l) && !isNum(mine[r.l])) && test({ rows: lines.filter((r) => !broken.some((k) => k.l === r.l && k.r === r.r)) })) return missing(broken);
        const wrongModel = (L) => { for (const o of L) { const over = o.cells || Object.fromEntries(Object.entries(o.over || {}).flatMap(([k, f]) => (typeof f === 'function' ? Object.keys(at).filter((y) => y.startsWith(`${k}.`)).map((y) => [at[y], '=' + fill(f(+y.split('.')[1]))]) : [[at[k], '=' + fill(f)]]))); if (Object.keys(over).some((c) => used.has(c) || cellOk(c) && !same(val(withPlan(x, over), c), right[c], 0.002))) continue; if (test({ over, rows: o.rules ? o.rules(lines) : lines, ...(o.fixed ? { fixed: o.fixed } : {}) })) { const c = Object.keys(over)[0]; return { why: `${grg && !max ? 'Your numbers are the best ones' : 'Your plan is the best one'} with this mistake: ${o.why}`, fix: `${o.fix}${c ? ` ${code(c)}` : ''}` }; } } return null; };
        const w1 = wrongModel((q.traps || []).filter((t) => t.over || t.rules || t.fixed)); if (w1) return w1;
        // one decision stayed at its start value
        for (let i = 0; i < x.length; i++) { const start = +ex.model[best.cells[i]], given = +(ex.data[+best.cells[i].slice(1) - 1] || [])[COL.indexOf(best.cells[i][0])]; if (isNum(given) && given !== 0 && same(x[i], given, 0.0005) && !same(start, given, 0.0005) && test({ fixed: { [i]: given } })) return { why: `${esc(q.names[i])} still has its start number ${plain(given)}. Solver only changed the other cells.`, fix: `Write all decision cells, <b>${best.set.changing}</b>, in “By changing”, and solve again.` }; }
        const last = () => (found.length ? null : wrongModel(overs.map((o) => ({ ...o, cells: o.over })))); // the typical slips of the formulas
        if (grg) return last();
        if (notWhole && !broken.length && test({ int: [] })) return { why: 'Solver was allowed to use parts. The rule about ' + (notWhole.op === 'int' ? 'whole numbers' : 'yes or no (0 or 1)') + ' is missing in the Solver window.', fix: `Add it as a constraint for the changing cells and press Solve again. Do not round the numbers yourself.` };
        const wrongSign = (r, op) => ({ why: `Your plan is the best one when one rule is read the wrong way. <b>${esc(r.name)}</b>: ${r.op === '<=' ? 'the rule says “at most”, but your model does not let it go below the limit' : 'the rule says “at least”, but your model does not let it go above the limit'}.`, fix: `Change this constraint in the Solver window to <b>${show(r)}</b>` });
        const set = (r, n1) => lines.map((k) => (k === r ? { ...k, ...n1 } : k)), flip = { '<=': '>=', '>=': '<=' };
        if (e.traps !== false && !best.rules.some((r) => r.op === 'int')) {
          const gs = lines.filter((r) => given(r.r)), sw = [], other = []; gs.forEach((a1, i) => gs.forEach((b1, j) => { if (i !== j && a1.op === b1.op && a1.r !== b1.r && a1.unit === b1.unit && steps.includes(a1.l) === steps.includes(b1.l)) { if (j > i) sw.push({ a1, b1, m: { rows: lines.map((r) => (r === a1 ? { ...r, r: b1.r } : r === b1 ? { ...r, r: a1.r } : r)) } }); other.push({ a1, b1, m: { rows: set(a1, { r: b1.r }) } }); } }));
          const f1 = one(sw, ({ a1, b1 }) => ({ why: `Your plan is the best one when two limits have changed places: ${esc(a1.name)} got the limit of ${esc(b1.name)}, and the other way round.`, fix: `${esc(a1.name)}: ${s(val(M, a1.r), 2)}${a1.unit} (cell ${a1.r}). ${esc(b1.name)}: ${s(val(M, b1.r), 2)}${b1.unit} (cell ${b1.r}). Put each limit next to its own row` })); if (f1) return f1;
          if (broken.length && broken.length < 4 && test({ rows: lines.filter((r) => !broken.some((k) => k.l === r.l && k.r === r.r)) })) return missing(broken);
          const f2 = one(lines.filter((r) => flip[r.op]).map((r) => ({ r, m: { rows: set(r, { op: flip[r.op] }) } })), ({ r }) => wrongSign(r, flip[r.op])); if (f2) return f2;
          const dec = lines.filter((r) => flip[r.op] && best.cells.includes(r.l) && !best.cells.includes(r.r)); if (!yesNo && dec.length === 2 && test({ rows: lines.map((r) => (dec.includes(r) ? { ...r, op: flip[r.op] } : r)) })) return { why: `Your plan is the best one when two rules are read the wrong way round: ${dec.map((r) => `<b>${esc(r.name)}</b> must be “${sym[r.op]}”, not “${sym[flip[r.op]]}”`).join(', and ')}.`, fix: `Turn the two signs round in the Solver window: <b>${dec.map(show).join('; ')}</b>` };
          if (broken.length === 0 && !yesNo) { const f3 = one(lines.filter((r) => r.op !== '=' && best.cells.includes(r.l)).map((r) => ({ r, m: { rows: set(r, { op: '=' }) } })), ({ r }) => wrongSign(r, '=')); if (f3) return f3;
            for (const op of ['<=', '>=']) { const L = lines.filter((r) => r.op === op && steps.includes(r.l)); if (L.length > 1 && L.length < 4 && test({ rows: lines.map((r) => (L.includes(r) ? { ...r, op: '=' } : r)) })) return { why: `Your plan is the best one when these rules are read as “exactly”: <b>${L.map((r) => esc(r.name)).join('</b> and <b>')}</b>. They only say “${sym[op]}”, so ${op === '<=' ? 'something may be left over' : 'more is allowed'}.`, fix: `Use ${sg[op]} and not = in the Solver window: <b>${L.map(show).join('; ')}</b>` }; } }
          // the best plan as long as some decisions stay at 0
          const zero = x.map((v, i) => (Math.abs(v) < 1e-6 ? i : -1)).filter((i) => i >= 0), need = zero.filter((i) => best.x[i] > 1e-6), many = need.length > 1;
          if (!out.length && need.length && test({ fixed: Object.fromEntries(zero.map((i) => [i, 0])) })) return { why: `Your plan is the best one only as long as ${need.map((i) => `<b>${esc(q.names[i])}</b>`).join(' and ')} stay${many ? '' : 's'} at 0. But the best plan uses ${many ? 'them' : 'it'}.`, fix: `Do not leave a decision out because one of its numbers looks bad. What counts is the total. Let Solver change all cells <b>${best.set.changing}</b> at the same time, and check that the ranges in all your formulas reach to the last one` };
          if (!yesNo) { const f4 = swapped(pairs); if (f4) return f4;
            const f5 = one(other, ({ a1, b1 }) => ({ why: `Your plan is the best one when a rule uses the limit of another row: ${esc(a1.name)} is compared with the limit of ${esc(b1.name)}.`, fix: `The limit for ${esc(a1.name)} stands in cell ${a1.r}: ${s(val(M, a1.r), 2)}${a1.unit}. Use this cell in the constraint` })); if (f5) return f5; }
          if (test({ sense: !max })) return { why: `Solver looked for the ${max ? 'smallest' : 'largest'} total. Your plan is the best one for the wrong choice of Max or Min.`, fix: `Choose <b>${max ? 'Max' : 'Min'}</b> in the Solver window` };
        }
        return last();
      };
      const hit = explained ? null : trap(); if (hit) found.push(hit); // what happened in Solver, seen from the plan
      const head = out.length ? `<h4>Your plan breaks a rule</h4><p>I tried your plan (${plan}) in the model.</p><ul>${out.slice(0, 4).map((t) => `<li>${t}</li>`).join('')}</ul>` : fitted ? `<h4>There is a better fit than yours</h4><p>With your numbers (${plan}) the ${esc(nameOf(goal).toLowerCase())} is ${s(z, 2)}. The best numbers bring it down to ${s(bz, 2)}.</p>` : `<h4>Your plan is allowed, but not the best</h4><p>Your plan (${plan}) follows all the rules and ${word} ${s(z, 2)}. There is a plan that ${word} ${s(bz, 2)}.</p>`;
      const sgn = { '<=': '≤', '>=': '≥', '=': '=' };
      if (broken.length && !hit && !broken.every(covers)) { const r = broken.find((k) => !covers(k)), on = steps.includes(r.l);
        found.push({ why: on && cellOk(r.l) ? `Your cell ${r.l} shows ${s(r.v, 2)}${r.unit}, and that is right for this plan. So the formula is fine, but nothing in Solver keeps it ${r.op === '<=' ? 'below' : r.op === '>=' ? 'above' : 'at'} the limit.` : on && !isNum(mine[r.l]) ? `No cell on your sheet works out “${esc(nameOf(r.l))}”. Solver can only keep a rule when a formula cell shows the number for your plan.` : `Your plan has ${s(r.v, 2)}${r.unit}, and nothing in your model keeps it ${r.op === '<=' ? 'at or below' : r.op === '>=' ? 'at or above' : 'at exactly'} ${s(r.lim, 2)}${r.unit}.`, fix: `${on && !cellOk(r.l) ? `Write this formula in a cell: <code>${esc(base[r.l])}</code>. ` : ''}This constraint must stand in the Solver window: <b>${r.l} ${sgn[r.op]} ${r.r}</b>` }); }
      const end = (t) => `${t}${/[.!?]$/.test(t.replace(/<[^>]+>/g, '')) ? '' : '.'}`;
      if (found.length) return head + found.slice(0, 3).map((f, i) => `${found.length > 1 ? `<p><b>Mistake ${i + 1}</b></p>` : ''}<p><b>What is wrong:</b> ${f.why}</p><p><b>How to fix it:</b> ${end(f.fix)}</p>`).join('') + '<p>Then press Solve again.</p>';
      if (out.length) return `${head}<p><b>How to fix it:</b> add this rule in the Solver window and press Solve again.</p>`;
      const slack = lines.filter((r) => r.op === '<=' && steps.includes(r.l) && /^[A-Z]/.test(r.r)).map((r) => ({ r, left: val(M, r.r) - val(M, r.l), bl: rightValue(base, r.r) - rightValue(base, r.l) })).filter((t) => t.left > 0.02 * Math.abs(val(M, t.r.r)) && t.bl < 1e-3 * Math.abs(val(M, t.r.r)));
      const goalOk = isNum(goalVal) ? same(goalVal, z, 0.002) : cellOk(goal);
      return `${head}<p><b>What is wrong:</b> ${goalOk ? `Your formula for the total is right: it shows ${s(z, 2)} for ${fitted ? 'these numbers' : 'this plan'}. The problem is ${fitted ? 'the numbers that Solver changes' : 'the plan itself'}.` : isNum(goalVal) ? `Your total does not fit your plan. For this plan the total is ${s(z, 2)}, but you have ${s(goalVal, 2)}. So the formula that Solver used is not right.` : 'Solver did not find the best plan with your model.'}${slack.length ? ` Your plan leaves ${slack.map((t) => `${s(t.left, 2)} of “${esc(t.r.name)}”`).join(' and ')} unused, and the best plan uses all of ${slack.length > 1 ? 'them' : 'it'}.` : ''}</p><p><b>How to fix it:</b> ${goalOk ? '' : `The total must be <code>${esc(base[goal])}</code>. `}${fitted ? '' : 'Do not try numbers by hand. '}Open Solver, set <b>${goal}</b> to <b>${max ? 'Max' : 'Min'}</b>, and write <b>${best.set.changing}</b> in “By changing”.${lines.length ? ` Give it only these rules: ${best.rules.filter((r) => r.op !== 'int' && r.op !== 'bin').map((r) => `${r.l} ${{ '<=': '≤', '>=': '≥', '=': '=' }[r.op]} ${r.r}`).join('; ')}.` : ''} Then press Solve.</p>`;
    }
    // the plan is right, so a formula after it is wrong: is it one of the typical slips?
    const c = c0, slipped = c && !best.cells.includes(c) && typeof vals[ai] === 'number' && [...overs.filter((o) => o.step === c), ...overs.filter((o) => o.step !== c && !Object.keys(o.over).some((d) => same(get(d), rightValue(base, d))))].find((o) => { const w = wrongValue(base, o, c); return typeof w === 'number' && Math.abs(w - rightValue(base, c)) > 1e-9 && Math.abs(w - vals[ai]) <= 0.0005 * Math.max(1, Math.abs(w)); });
    if (slipped) return `<h4>Your ${fitted ? 'fit' : 'plan'} is right, one formula is not</h4><p>${fitted ? 'Your numbers' : 'Your plan'} (${plan}) ${fitted ? 'are the best ones' : 'is the best one'}. But look at <b>${esc(ex.answers[ai].label)}</b>.</p><p><b>What is wrong:</b> ${slipped.why}</p><p><b>How to fix it:</b> ${slipped.fix} With the cells of <b>Paste the data</b>, the right formula in ${slipped.step} is <code>${esc(base[slipped.step])}</code></p>`;
    if (ai === goalI) return `<h4>Your plan is right, the total is not</h4><p>Your plan (${plan}) is the best one. Look at the formula for the total. ${grg ? 'The right one is:' : 'It must multiply each decision by its own number and add them up:'}</p><p><code>${esc(base[at[q.goal]])}</code></p>`;
    return null;
  };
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
export const topic = (no, title, chapters, recap, list_) => ({ n: no, id: `bada${no}`, title, chapters, recap, lesson: true, exercises: list_.map((x) => (x.done ? x : wrap(x))) });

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
  const go = (q, lv) => { const ks = (q.kids || []).map(([t, k]) => [t, go(k, lv + 1), k.best]); const y = ks.length ? (ks[0][1].y + ks[ks.length - 1][1].y) / 2 : 24 + 40 * row++; const x = 16 + lv * dx;
    ks.forEach(([t, k, b]) => { out.push(`<path class="ln ${b ? 'sage' : 'thin'}" d="M${x + 10} ${y}L${x + 34} ${k.y}H${k.x - 10}"/><text x="${x + 38}" y="${k.y - 6}">${esc(t)}</text>`); });
    if (q.d !== undefined) out.push(`<rect class="nd" x="${x - 10}" y="${y - 10}" width="20" height="20" rx="3"/>`, `<text class="sage" x="${x - 10}" y="${y - 16}">${esc(q.d)}</text>`); else if (q.c !== undefined) out.push(`<circle class="nd" cx="${x}" cy="${y}" r="10"/>`, `<text class="sage" x="${x + 8}" y="${y - 16}" text-anchor="end">${esc(q.c)}</text>`); else out.push(`<text x="${x - 4}" y="${y + 4}"><tspan class="sage">${esc(q.e)}</tspan></text>`);
    return { x, y }; };
  go(root, 0); return `<svg class="ldraw tree" viewBox="0 0 ${w} ${24 + 40 * row}" role="img" aria-label="Decision tree">${out.join('')}</svg>`;
}
