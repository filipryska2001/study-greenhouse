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
//  check   (val) => false to throw these numbers away and draw new ones (a tie, a silly result)
//  solver  { goal: 'key', max, vars: 'key', names, rules: [{ l, op, r, name, unit }], method }
import { SheetModel } from '../sheet.js';
import { n, s, p, esc } from '../core.js';
import { solveSheet } from '../solver.js';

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
  const ex = { text: e.text, how: e.how, vars: e.vars, data, answers, steps, solver: !!best, model: base, ref: { cells, names, answers: answers.map((a) => a.cell || ''), lib: overs.map((o) => seen(o, base)).map((o) => ({ id: o.id, step: o.step, wrong: o.over[o.step], ...(Object.keys(o.over).length > 1 ? { over: o.over } : {}), why: o.why, fix: o.fix })) } };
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
  if (typeof x.wrong === 'function') { for (let i = 1; at[`${x.at}.${i}`]; i++) over[at[`${x.at}.${i}`]] = '=' + fill(x.wrong(i)); } else over[at[x.at]] = '=' + fill(x.wrong);
  return { id: x.id || x.at + '-' + Object.values(over)[0].length, step: Object.keys(over)[0], over, why: x.why, fix: typeof x.wrong === 'function' ? `${x.fix} Then fill it down to all rows.` : x.fix, cells };
}
// a slip in a whole column does not show in every row (selling more than you have only shows on busy days):
// point at the first row where the number really differs
function seen(o, base) { const ks = Object.keys(o.over); if (ks.length < 2) return o; const A = new SheetModel(base), W = new SheetModel({ ...base, ...o.over }); return { ...o, step: ks.find((c) => A.value(c) !== W.value(c)) || ks[0] }; }
const rightValue = (base, c) => new SheetModel(base).value(c);
function wrongValue(base, o, c) { try { return new SheetModel({ ...base, ...o.over }).value(c); } catch (_) { return NaN; } }

// "Explain my mistake" for Solver exercises: try the student's plan in the right model and say which rule it breaks,
// or how much better the best plan is
function planCheck(ex, best, e, base, at, overs) {
  const idx = best.cells.map((c) => ex.answers.findIndex((a) => a.cell === c)), q = e.solver, goalI = ex.answers.findIndex((a) => a.cell === at[q.goal]);
  // a decision that is not asked for as an answer is read from the student's sheet (cell(name) gives its value)
  return (vals, ai, cell = () => NaN) => {
    const x = idx.map((i, k) => { if (i >= 0) return vals[i]; const v = cell(best.cells[k]); return v === '' ? NaN : v; }), own = idx.some((i) => i < 0);
    if (x.some((v) => typeof v !== 'number' || !isFinite(v))) return own ? null : ai === goalI ? null : '<p>Fill in all the decisions first. Then I can test your whole plan.</p>';
    if (own && x.every((v) => v === 0)) return `<h4>Your plan is still empty</h4><p>The decision cells ${best.set.changing} on your sheet are all 0. Open <b>Solver</b>, let it change these cells, and press Solve. Then use the new total as your answer.</p>`;
    const M = new SheetModel({ ...base, ...Object.fromEntries(best.cells.map((c, i) => [c, String(x[i])])) }), out = [], plan = q.names.map((k, i) => `${esc(k)} = ${plain(x[i])}`).join(', ');
    if (x.some((v) => v < 0)) out.push('A decision cannot be negative here. Tick <b>Changing cells cannot be negative</b> in the Solver window.');
    best.rules.forEach((rl) => {
      if (rl.op === 'int' || rl.op === 'bin') { const cs = list(rl.l); if (cs.some((c) => { const v = M.value(c); return Math.abs(v - Math.round(v)) > 1e-3 || (rl.op === 'bin' && (v < -1e-3 || v > 1.001)); })) out.push(rl.op === 'int' ? 'These decisions must be <b>whole numbers</b>. Add a constraint of the type “whole number” for the changing cells.' : 'These decisions must be <b>0 or 1</b> (no or yes). Add a constraint of the type “yes or no”.'); return; }
      const L = list(rl.l), R = list(rl.r);
      L.forEach((c, i) => { const v = M.value(c), lim = R.length ? M.value(R.length === 1 ? R[0] : R[i]) : +rl.r, tol = 0.003 * Math.max(1, Math.abs(lim)); const nm = Array.isArray(rl.name) ? rl.name[i] : rl.name, u = rl.unit ? ` ${rl.unit}` : '';
        if (rl.op === '<=' && v > lim + tol) out.push(`<b>${esc(nm)}</b>: your plan has ${s(v, 2)}${u}, but only ${s(lim, 2)}${u} is allowed.`);
        else if (rl.op === '>=' && v < lim - tol) out.push(`<b>${esc(nm)}</b>: your plan gives ${s(v, 2)}${u}, but at least ${s(lim, 2)}${u} is needed.`);
        else if (rl.op === '=' && Math.abs(v - lim) > tol) out.push(`<b>${esc(nm)}</b>: your plan gives ${s(v, 2)}${u}, but it must be exactly ${s(lim, 2)}${u}.`); });
    });
    const z = M.value(at[q.goal]), bz = new SheetModel(base).value(at[q.goal]), word = q.max === false ? 'costs' : 'gives';
    if (out.length) return `<h4>Your plan breaks a rule</h4><p>I tried your plan (${plan}) in the model.</p><ul>${out.slice(0, 4).map((t) => `<li>${t}</li>`).join('')}</ul><p><b>How to fix it:</b> check that this rule is in the Solver window, that the sign (≤, ≥, =) points the right way, and that the formula for it uses the right row of numbers. Then press Solve again.</p>`;
    const worse = q.max === false ? z - bz : bz - z;
    if (worse > 0.002 * Math.max(1, Math.abs(bz))) return `<h4>Your plan is allowed, but not the best</h4><p>Your plan (${plan}) follows all the rules and ${word} ${s(z, 2)}. There is a plan that ${word} ${s(bz, 2)}.</p><p><b>How to fix it:</b></p><ul><li>Check the objective formula: it must use the right ${q.max === false ? 'cost' : 'profit'} for each decision.</li><li>Check that Solver is set to <b>${q.max === false ? 'Min' : 'Max'}</b> and that all decisions are in “By changing”.</li><li>Check that you did not add a rule that is not in the text.</li><li>Then press Solve again.</li></ul>`;
    // the plan is right, so a formula after it is wrong: is it one of the typical slips?
    const c = ex.answers[ai].cell, slipped = c && !best.cells.includes(c) && typeof vals[ai] === 'number' && overs.find((o) => { const w = wrongValue(base, o, c); return typeof w === 'number' && Math.abs(w - rightValue(base, c)) > 1e-9 && Math.abs(w - vals[ai]) <= 0.0005 * Math.max(1, Math.abs(w)); });
    if (slipped) return `<h4>Your plan is right, one formula is not</h4><p>Your plan (${plan}) is the best one. But look at <b>${esc(ex.answers[ai].label)}</b>.</p><p><b>What is wrong:</b> ${slipped.why}</p><p><b>How to fix it:</b> ${slipped.fix} With the cells of <b>Paste the data</b>, the right formula in ${slipped.step} is <code>${esc(base[slipped.step])}</code></p>`;
    if (ai === goalI) return `<h4>Your plan is right, the total is not</h4><p>Your plan (${plan}) is the best one. Look at the formula for the total. It must multiply each decision by its own number and add them up:</p><p><code>${esc(base[at[q.goal]])}</code></p>`;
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
