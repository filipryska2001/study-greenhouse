// The maths behind the Solver window (js/solverui.js), like Excel's Solver add-in.
//  lp()         linear problems: simplex, whole-number and yes/no variables by branch and bound, and the numbers of
//               Excel's sensitivity report (shadow prices, reduced costs, allowable increase and decrease)
//  solveSheet() reads a problem from a spreadsheet: checks if it is linear, and picks the right method.
//               Curved problems are searched from many starting points.
import { SheetModel, parse, parseLiteral } from './sheet.js';

const EPS = 1e-9;

// ---------- linear problems ----------
// max or min c·x, rows { a: [..], op: '<=' | '>=' | '=', b }, x >= 0 (free[j] = may be negative)
export function simplex({ c, rows, max = true, free = [] }) {
  // a variable that may be negative is written as the difference of two that may not
  const n0 = c.length, map = []; c.forEach((_, j) => { map.push([j, 1]); if (free[j]) map.push([j, -1]); });
  const n = map.length, m = rows.length, sg = max ? 1 : -1;
  const C = map.map(([j, s]) => sg * s * c[j]);
  const A = rows.map((r) => map.map(([j, s]) => s * r.a[j]));
  let cols = n; const slack = rows.map((r) => (r.op === '=' ? -1 : cols++));
  const N = cols, T = [], basis = [];
  rows.forEach((r, i) => {
    const row = new Array(N).fill(0); A[i].forEach((v, j) => { row[j] = v; }); if (slack[i] >= 0) row[slack[i]] = r.op === '<=' ? 1 : -1;
    let b = r.b; if (b < 0) { b = -b; row.forEach((v, j) => { row[j] = -v; }); }
    T.push([...row, b]);
  });
  let W = N; // extra start variables, only for rows without a ready slack
  T.forEach((row, i) => { if (slack[i] >= 0 && row[slack[i]] === 1) basis[i] = slack[i]; else basis[i] = W++; });
  const extra = basis.slice();
  T.forEach((row, i) => { const b = row.pop(); for (let j = N; j < W; j++) row.push(basis[i] === j ? 1 : 0); row.push(b); });
  const run = (cost, usable) => {
    const z = cost.slice(); z.push(0);
    T.forEach((row, i) => { const k = cost[basis[i]]; if (k) for (let j = 0; j <= W; j++) z[j] -= k * row[j]; });
    for (let it = 0; it < 20000; it++) {
      let e = -1, best = EPS;
      for (let j = 0; j < usable; j++) if (z[j] > best) { e = j; if (it > 500) break; best = z[j]; } // after many steps: Bland's rule, which can never circle
      if (e < 0) return 'ok';
      let l = -1, q = Infinity;
      T.forEach((row, i) => { if (row[e] > EPS) { const t = row[W] / row[e]; if (t < q - 1e-12 || (Math.abs(t - q) <= 1e-12 && basis[i] < basis[l])) { q = t; l = i; } } });
      if (l < 0) return 'unbounded';
      pivot(l, e, z);
    }
    return 'limit';
  };
  const pivot = (l, e, z) => {
    const p = T[l][e]; for (let j = 0; j <= W; j++) T[l][j] /= p;
    T.forEach((row, i) => { if (i !== l && row[e]) { const f = row[e]; for (let j = 0; j <= W; j++) row[j] -= f * T[l][j]; } });
    if (z && z[e]) { const f = z[e]; for (let j = 0; j <= W; j++) z[j] -= f * T[l][j]; }
    basis[l] = e;
  };
  if (W > N) {
    run(Array.from({ length: W }, (_, j) => (j >= N ? -1 : 0)), W);
    // what is left of a rule is judged by the size of that rule: a budget of 20 million must not hide a broken "at least 6"
    const big = Math.max(1, ...rows.map((r) => Math.abs(r.b))), home = Object.fromEntries(extra.map((j, i) => [j, i]));
    if (T.some((row, i) => basis[i] >= N && row[W] > 1e-7 * Math.max(1, Math.abs(rows[home[basis[i]]].b)) + 1e-11 * big)) return { status: 'infeasible' };
    T.forEach((row, i) => { if (basis[i] >= N) { const e = row.findIndex((v, j) => j < N && Math.abs(v) > 1e-7); if (e >= 0) pivot(i, e, null); } });
  }
  const st = run(Array.from({ length: W }, (_, j) => (j < n ? C[j] : 0)), N);
  if (st !== 'ok') return { status: st };
  const full = new Array(W).fill(0); T.forEach((row, i) => { full[basis[i]] = Math.max(0, row[W]); });
  const x = new Array(n0).fill(0); map.forEach(([j, s], k) => { x[j] += s * full[k]; });
  return { status: 'optimal', x, z: c.reduce((s, v, j) => s + v * x[j], 0), basis: basis.slice(), slack, n, N, full, plain: n === n0 };
}

// the sensitivity report of a solved linear problem (null when a basis is not clean, for example with a doubled constraint)
export function sensitivity({ c, rows, max = true }, sol) {
  const m = rows.length, { basis, slack, n, N } = sol; if (!sol.plain || basis.some((j) => j >= N)) return null;
  const sg = max ? 1 : -1, C = Array.from({ length: N }, (_, j) => (j < n ? sg * c[j] : 0));
  const col = (j) => rows.map((r, i) => (j < n ? r.a[j] : slack[i] === j ? (r.op === '<=' ? 1 : -1) : 0));
  const cols = Array.from({ length: N }, (_, j) => col(j));
  const Bi = invert(rows.map((_, i) => basis.map((j) => cols[j][i]))); if (!Bi) return null;
  const y = rows.map((_, i) => basis.reduce((s, j, k) => s + C[j] * Bi[k][i], 0)), xB = basis.map((j) => sol.full[j]);
  const rc = cols.map((a, j) => (basis.includes(j) ? 0 : C[j] - a.reduce((s, v, i) => s + v * y[i], 0)));
  const clean = (v) => (Math.abs(v) < 1e-9 ? 0 : v);
  const vars = c.map((cj, j) => {
    let up = Infinity, dn = Infinity; const k = basis.indexOf(j);
    if (k < 0) up = -rc[j];
    else for (let q = 0; q < N; q++) { if (basis.includes(q)) continue; const al = cols[q].reduce((s, v, i) => s + Bi[k][i] * v, 0); if (al > EPS) dn = Math.min(dn, -rc[q] / al); else if (al < -EPS) up = Math.min(up, rc[q] / al); }
    return { value: sol.x[j], reduced: clean(sg * rc[j]), coef: cj, inc: clean(max ? up : dn), dec: clean(max ? dn : up) };
  });
  const cons = rows.map((r, i) => {
    let up = Infinity, dn = Infinity;
    for (let k = 0; k < m; k++) { const d = Bi[k][i]; if (d < -EPS) up = Math.min(up, xB[k] / -d); else if (d > EPS) dn = Math.min(dn, xB[k] / d); }
    const lhs = r.a.reduce((s, v, j) => s + v * sol.x[j], 0);
    return { value: lhs, shadow: clean(sg * y[i]), rhs: r.b, inc: clean(up), dec: clean(dn), slack: clean(Math.abs(r.b - lhs)) };
  });
  // more than one best plan, or a corner where the report's prices are not the only possible ones
  const other = rc.some((v, j) => !basis.includes(j) && Math.abs(v) < 1e-9), degenerate = xB.some((v) => v < 1e-9);
  return { vars, cons, other, degenerate };
}
function invert(M) {
  const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-10) return null; [A[c], A[p]] = [A[p], A[c]];
    const d = A[c][c]; for (let j = 0; j < 2 * n; j++) A[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c && A[r][c]) { const f = A[r][c]; for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[c][j]; }
  }
  return A.map((r) => r.slice(n));
}

// linear problem with whole-number variables: solve without that rule, then split on a variable that is not whole
export function lp(P) {
  const whole = P.int || [], c = P.c, sg = P.max === false ? -1 : 1;
  const first = simplex(P);
  if (first.status !== 'optimal') return first;
  if (!whole.some(Boolean)) return { ...first, report: sensitivity(P, first) };
  const unit = (j) => c.map((_, k) => +(k === j));
  let best = null, count = 0; const todo = [{ rows: P.rows, sol: first }], t0 = Date.now();
  // with whole numbers everywhere the objective goes in steps of 1 too, so a branch must promise a full step more
  const steps = c.every((v, k) => !v || (whole[k] && Number.isInteger(v))), gain = (b) => (steps ? 1 - 1e-6 : 0) + 1e-9 * Math.max(1, Math.abs(b.z));
  const fits = (x) => x.every((v, k) => v >= 0 || P.free?.[k]) && P.rows.every((q) => { const v = q.a.reduce((t, w, k) => t + w * x[k], 0), t = 1e-7 * Math.max(1, Math.abs(q.b)); return (q.op === '>=' || v <= q.b + t) && (q.op === '<=' || v >= q.b - t); });
  // a plan with rounded numbers is often allowed already: then all branches that cannot beat it are skipped
  const tryRound = (sol) => [Math.floor, Math.round, Math.ceil].forEach((f) => { const x = sol.x.map((v, k) => (whole[k] ? (Math.abs(v - Math.round(v)) < 1e-6 ? Math.round(v) : P.bin?.[k] ? Math.round(v) : f(v)) : v)), z = c.reduce((t, v, k) => t + v * x[k], 0); if ((!best || sg * z > sg * best.z + 1e-9) && fits(x)) best = { x, z }; });
  while (todo.length && count < 6000 && Date.now() - t0 < 4000) {
    // first go deep until there is one whole plan, then always take the most promising branch
    if (best) todo.sort((a, b) => sg * a.sol.z - sg * b.sol.z);
    const { rows, sol } = todo.pop(); count++;
    if (best && sg * sol.z <= sg * best.z + gain(best)) continue;
    // split on a yes/no decision first: it changes much more than one box more or less
    const part = (v, k) => whole[k] && Math.abs(v - Math.round(v)) > 1e-6; let j = sol.x.findIndex((v, k) => P.bin?.[k] && part(v, k)); if (j < 0) j = sol.x.findIndex(part);
    if (j < 0) { best = { ...sol, x: sol.x.map((v, k) => (whole[k] ? Math.round(v) : v)) }; continue; }
    tryRound(sol); if (best && sg * sol.z <= sg * best.z + gain(best)) continue;
    const kids = [['<=', Math.floor(sol.x[j])], ['>=', Math.ceil(sol.x[j])]].map(([op, b]) => { const rs = [...rows, { a: unit(j), op, b }]; return { rows: rs, sol: simplex({ ...P, rows: rs }) }; }).filter((k) => k.sol.status === 'optimal');
    todo.push(...kids.sort((a, b) => sg * a.sol.z - sg * b.sol.z));
  }
  const cut = todo.some((k) => !best || sg * k.sol.z > sg * best.z + gain(best)); // time was up before every branch was seen
  if (!best) return { status: cut ? 'limit' : 'infeasible', whole: true };
  return { status: 'optimal', cut, x: best.x, z: c.reduce((s, v, j) => s + v * best.x[j], 0), whole: true, report: null };
}

// ---------- the sheet as a function of the changing cells ----------
class FastSheet extends SheetModel {
  constructor(raw) { super(raw); this.trees = {}; Object.entries(this.raw).forEach(([k, v]) => { if (String(v)[0] === '=') { try { this.trees[k] = parse(String(v).slice(1)); } catch (_) { this.trees[k] = null; } } else this.raw[k] = parseLiteral(v); }); }
  value(ref, stack = new Set()) {
    if (ref in this.cache) return this.cache[ref];
    const t = this.trees[ref]; let out;
    if (t === undefined) out = this.raw[ref] === undefined ? '' : this.raw[ref];
    else if (t === null || stack.has(ref)) out = { error: '#ERROR!' };
    else { stack.add(ref); try { out = this.evalAst(t, stack); if (Array.isArray(out)) out = out[0]; if (typeof out === 'number' && !isFinite(out)) out = { error: '#NUM!' }; } catch (e) { out = { error: e.code || '#ERROR!' }; } stack.delete(ref); }
    this.cache[ref] = out; return out;
  }
  num(ref) { const v = this.value(ref); return typeof v === 'number' ? v : v === '' ? 0 : NaN; }
  put(cells, x) { cells.forEach((c, i) => { this.raw[c] = x[i]; }); this.cache = {}; }
}

export function cellsOf(txt) {
  const out = [];
  for (const part of String(txt || '').toUpperCase().replace(/\$/g, '').split(/[,;]/).map((x) => x.trim().replace(/^=\s*/, '')).filter(Boolean)) {
    const m = part.match(/^([A-Z])(\d{1,3})(?::([A-Z])(\d{1,3}))?$/); if (!m || +m[2] < 1 || +m[2] > 200 || +(m[4] || 1) > 200 || m[4] === '0') return null;
    const c1 = m[1].charCodeAt(0), c2 = (m[3] || m[1]).charCodeAt(0), r1 = +m[2], r2 = +(m[4] || m[2]);
    for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) out.push(String.fromCharCode(c) + r);
  }
  return out;
}

// problem = { objective: 'B9', sense: 'max' | 'min' | 'value', target, changing: 'B2:C2', constraints: [{ l, op, r }], nonneg, method: 'lp' | 'grg' | 'evo' }
// op: '<=', '>=', '=', 'int', 'bin'. Gives { ok, title, text, cells, x, z, report } or { ok: false, title, text }.
export function solveSheet(raw, problem) {
  const no = (title, text) => ({ ok: false, title, text });
  const S = new FastSheet(raw);
  const obj = cellsOf(problem.objective), vars = cellsOf(problem.changing);
  if (!obj || obj.length !== 1) return no('No objective cell', 'Write one cell in “Set objective”, for example B9. It is the cell with the formula for the profit or the cost.');
  if (!vars || !vars.length) return no('No changing cells', 'Write the cells Solver may change, for example B2:D2. These are your decisions.');
  if (vars.length > 60) return no('Too many changing cells', 'This Solver can handle up to 60 changing cells.');
  if (S.trees[obj[0]] === undefined) return no('The objective has no formula', `Cell ${obj[0]} must hold a formula that depends on the changing cells. Now it ${S.value(obj[0]) === '' ? 'is empty' : 'is a typed number or a text'}.`);
  const bad = vars.find((v) => S.trees[v] !== undefined); if (bad) return no('A changing cell holds a formula', `Solver writes numbers into the changing cells. ${bad} holds a formula, so it cannot be a decision. Put the decisions in cells of their own.`);
  const word = vars.find((v) => typeof S.value(v) === 'string' && S.value(v) !== ''); if (word) return no('A changing cell holds a text', `${word} holds the text “${String(S.value(word)).slice(0, 40)}”. Choose only the cells with the numbers, for example B2:C2 and not A2:C2.`);
  const cons = [], own = {}, whole = vars.map(() => false), yesNo = vars.map(() => false);
  for (const [i, k] of (problem.constraints || []).entries()) {
    const nr = `Constraint ${i + 1}`;
    const L = cellsOf(k.l); if (!L || !L.length) return no(`${nr} is not complete`, 'The left side of every constraint must be a cell or a block of cells, for example D5 or D5:D7.');
    if (k.op === 'int' || k.op === 'bin') {
      for (const cell of L) { const j = vars.indexOf(cell); if (j < 0) return no('Whole numbers only work on changing cells', `${cell} is not one of the changing cells, so it cannot be set to “${k.op === 'int' ? 'whole number' : 'yes or no'}”.`); whole[j] = true; if (k.op === 'bin') { yesNo[j] = true; cons.push({ l: cell, op: '<=', num: 1, hide: true }, { l: cell, op: '>=', num: 0, hide: true }); } }
      continue;
    }
    const rt = String(k.r ?? '').trim().replace(/^=\s*/, ''), lit = parseLiteral(rt || 'x');
    let R = typeof lit === 'number' ? null : cellsOf(rt);
    // a formula on the right side, such as =2*B1: worked out in a cell that is not on the sheet
    if (typeof lit !== 'number' && !R && rt) { let t = null; try { t = parse(rt); } catch (_) { t = null; } const c = `§${i + 1}`; if (t) { S.trees[c] = t; const v = S.value(c); if (!(v && v.error === '#NAME?')) { R = [c]; own[c] = `=${rt}`; } } }
    if (typeof lit !== 'number' && (!R || !R.length)) return no(`${nr} is not complete`, 'The right side of a constraint must be a number or a cell, for example 100 or F5.');
    if (R && R.length !== 1 && R.length !== L.length) return no(`${nr}: the two sides do not match`, `${k.l} has ${L.length} cells and ${k.r} has ${R.length}. Both sides need the same number of cells.`);
    L.forEach((cell, i) => cons.push({ l: cell, op: k.op, ...(R ? { r: R.length === 1 ? R[0] : R[i] } : { num: lit }) }));
  }
  if (cons.length > 300) return no('Too many constraints', `This Solver can handle up to 300 constraints. Now there are ${cons.length}. Is one block of cells too big, for example A1:Z200?`);
  // like in Excel, “cannot be negative” is only for decisions without a lower limit of their own, so B1 >= -5 does count
  const fixedNum = (k) => (!k.r ? k.num : S.trees[k.r] === undefined && !vars.includes(k.r) ? S.num(k.r) : NaN);
  const below = vars.map((v) => cons.some((k) => k.l === v && k.op !== '<=' && !k.hide && fixedNum(k) < 0));
  // empty cells on the right side count as 0. That is usually a wrong cell
  const blank = [...new Set(cons.filter((k) => k.r && !own[k.r] && S.value(k.r) === '' && !vars.includes(k.r)).map((k) => k.r))];
  const nonneg = problem.nonneg !== false, start = vars.map((v) => { const x = S.num(v); return isFinite(x) ? x : 0; });
  const wish = parseLiteral(String(problem.target ?? '').trim() || 'x');
  if (problem.sense === 'value' && typeof wish !== 'number') return no('No target value', 'You chose “Value of”. Write the number the objective must reach in the box next to it, for example 1500.');
  const goal = problem.sense === 'value' ? wish : 0;
  const evalAt = (x) => { S.put(vars, x); return { f: S.num(obj[0]), g: cons.map((k) => S.num(k.l) - (k.r ? S.num(k.r) : k.num)) }; };
  const e0 = evalAt(start.map((v) => v || 1));
  const errCell = [obj[0], ...cons.flatMap((k) => [k.l, k.r])].filter(Boolean).find((c) => { const v = S.value(c); return typeof v !== 'number' && v !== ''; });
  if (!isFinite(e0.f) || errCell) { const c = errCell || obj[0], v = S.value(c); return no('A cell in the model shows an error', `${own[c] ? `The right side ${own[c]}` : `Cell ${c}`} gives ${v && v.error ? v.error : 'a text'} instead of a number. Fix that formula first.`); }

  // is every formula a straight line in the changing cells? Compare with a few test points
  const n = vars.length, zero = evalAt(vars.map(() => 0)), unit = vars.map((_, j) => evalAt(vars.map((_, k) => +(j === k))));
  const lin = { f: unit.map((u) => u.f - zero.f), g: cons.map((_, i) => unit.map((u) => u.g[i] - zero.g[i])) };
  let linear = [zero, ...unit].every((u) => isFinite(u.f) && u.g.every(isFinite));
  [[3.7, 1.3], [41, 17], [907, 311], [-0.6, 0.31], [9100, 3300], [83000, 29000], [1.1e6, 4e5]].forEach(([a, b]) => {
    if (!linear) return;
    const x = vars.map((_, j) => a + b * ((j * 7 + 3) % 5)), e = evalAt(x);
    const same = (v, c0, row) => { const w = row.reduce((s, k, j) => s + k * x[j], c0), size = Math.abs(c0) + row.reduce((s, k, j) => s + Math.abs(k * x[j]), 0); return Math.abs(v - w) <= 1e-8 * Math.max(1, size); };
    linear = same(e.f, zero.f, lin.f) && e.g.every((v, i) => same(v, zero.g[i], lin.g[i]));
  });
  const notLinear = () => no('This model is not linear', 'Simplex LP only works when every formula is a straight line: decisions times fixed numbers, added up. Somewhere two decisions are multiplied or divided, or there is a power, an IF or a MAX. Rewrite that part, or choose GRG Nonlinear or Evolutionary.');
  if (!linear && problem.method === 'lp') return notLinear();
  const done = (x, extra = {}) => {
    x = x.map((v) => (Math.abs(v) < 1e-9 ? 0 : v)); const e = evalAt(x);
    return { ok: true, cells: vars, x, z: e.f, objective: obj[0], cons: cons.map((k, i) => ({ ...k, value: S.num(k.l), rhs: k.r ? S.num(k.r) : k.num, tight: Math.abs(e.g[i]) <= 1e-6 * Math.max(1, Math.abs(S.num(k.l))) })), blank, ...extra };
  };
  const NOT_FOUND = ['No plan fits all the rules', 'Solver could not find a feasible solution: no numbers in the changing cells can meet all your constraints at the same time. Check for a <= that should be >=, a wrong cell, or a limit that is too tight.'];
  if (problem.sense !== 'value' && linear && lin.f.every((v) => v === 0)) return no('The objective does not use your decisions', `Cell ${obj[0]} stays the same, whatever stands in ${problem.changing}. Its formula must use the changing cells, for example with SUMPRODUCT.`);
  const max = problem.sense !== 'min'; let s = null;
  if (linear) {
    const rows = cons.map((k, i) => ({ a: lin.g[i], op: k.op, b: -zero.g[i] }));
    if (problem.sense === 'value') rows.push({ a: lin.f, op: '=', b: goal - zero.f });
    const P = { c: problem.sense === 'value' ? vars.map(() => 0) : lin.f, rows, max, int: whole, bin: yesNo, free: vars.map((_, j) => !nonneg || below[j]) };
    s = lp(P);
    // an IF, MIN or MAX can sit between the test points: the plan itself must follow the straight lines too
    const at = s.status === 'optimal' ? evalAt(s.x) : null, on = (v, c0, row) => { const size = row.reduce((t, k, j) => t + Math.abs(k * s.x[j]), Math.abs(c0)); return Math.abs(v - row.reduce((t, k, j) => t + k * s.x[j], c0)) <= 1e-7 * Math.max(1, size); };
    if (at && !(on(at.f, zero.f, lin.f) && at.g.every((v, i) => on(v, zero.g[i], lin.g[i])))) linear = false;
  }
  if (!linear && problem.method === 'lp') return notLinear();
  if (linear) {
    if (s.status === 'infeasible') return no(...NOT_FOUND);
    // a rule whose left side is an empty cell or a typed number does nothing: say so, a formula is probably missing
    const idle = [...new Set(cons.filter((k, i) => !k.hide && S.trees[k.l] === undefined && !vars.includes(k.l) && lin.g[i].every((v) => v === 0)).map((k) => k.l))];
    if (s.status === 'unbounded') return no('The best value has no limit', `The objective can get ${max ? 'larger and larger' : 'smaller and smaller'} without end (Excel says: the objective cell values do not converge). A constraint is probably missing, or you mixed up max and min.${idle.length ? ` Look at ${idle.join(', ')} first: there is no formula there, so that constraint does nothing.` : ''}`);
    if (s.status !== 'optimal') return no('Solver stopped', 'It took too long to find the best plan. Make the model smaller.');
    let report = null, spare = -1;
    // supply = and demand = in a balanced transport model: one of these rules follows from the others. Leave it out and make the report without it
    if (!s.report && problem.sense !== 'value' && !whole.some(Boolean)) for (let i = cons.length - 1; i >= 0 && !s.report; i--) {
      if (cons[i].op !== '=') continue;
      const rows = cons.map((k, q) => ({ a: lin.g[q], op: k.op, b: -zero.g[q] })), t = lp({ c: lin.f, rows: rows.filter((_, q) => q !== i), max, free: vars.map((_, j) => !nonneg || below[j]) });
      if (t.status !== 'optimal' || !t.report || Math.abs(t.z - s.z) > 1e-7 * Math.max(1, Math.abs(s.z))) continue;
      const v = rows[i].a.reduce((q, w, j) => q + w * t.x[j], 0); if (Math.abs(v - rows[i].b) > 1e-7 * Math.max(1, Math.abs(rows[i].b))) continue;
      spare = i; t.report.cons.splice(i, 0, { value: v, shadow: 0, rhs: rows[i].b, inc: 0, dec: 0, slack: 0 }); s = t;
    }
    if (s.report && problem.sense !== 'value') {
      report = { ...s.report, vars: s.report.vars.map((v, j) => ({ cell: vars[j], ...v })), cons: s.report.cons.map((k, i) => ({ cell: cons[i].l, op: cons[i].op, ...k })).filter((_, i) => !cons[i].hide) };
      // show the constraint the way it stands on the sheet, also when a formula sits on the right side
      const shown = cons.filter((k) => !k.hide); evalAt(s.x);
      report.cons.forEach((k, i) => { const at = shown[i]; k.value = S.num(k.cell); k.rhs = at.r ? S.num(at.r) : at.num; });
      // a limit that stands directly on a changing cell (B2 <= 40) is not a row in Excel's report: its price is the reduced cost of that decision
      report.cons = report.cons.filter((k, i) => { const j = vars.indexOf(k.cell); if (j < 0 || !isFinite(fixedNum(shown[i]))) return true; report.vars[j].reduced += k.shadow; report.limits = (report.limits || []).concat(k.cell); return false; });
      if (spare >= 0) report.spare = cons[spare].l;
    }
    return done(s.x, { title: problem.sense === 'value' ? 'Solver found numbers that give this value' : s.cut ? 'Solver found a good solution' : 'Solver found the best solution', text: problem.sense === 'value' ? 'These numbers give the value you asked for, and all constraints are met. There can be other plans that give the same value.' : s.cut ? 'All constraints are met. But there are so many whole-number plans that Solver stopped before it had seen them all, so a better one may exist.' : 'All constraints are met, and no other plan is better.', report, linear: true, whole: whole.some(Boolean), idle,
      noReport: report || whole.some(Boolean) ? '' : problem.sense === 'value' ? 'With “Value of” there is no sensitivity report, because nothing is made as large or as small as possible.' : below.some(Boolean) && nonneg ? 'There is no sensitivity report when one of your rules lets a changing cell go below 0.' : !nonneg ? 'There is no sensitivity report when changing cells may be negative. Tick “Changing cells cannot be negative” to get it.' : 'There is no sensitivity report, because one of your “= exactly” rules already follows from the others. Take one of them away, or use ≤ and ≥, and solve again.' });
  }
  // ---------- curved problems ----------
  const sg = problem.sense === 'min' ? 1 : -1;
  const cost = problem.sense === 'value' ? (f) => (f - goal) ** 2 / Math.max(1, goal * goal) : (f) => sg * f;
  const size = cons.map((k, i) => Math.max(1, Math.abs(zero.g[i]) || 1, Math.abs(k.num || 0)));
  const lo = vars.map((_, j) => (nonneg && !below[j] ? 0 : -Infinity)), hi = vars.map(() => Infinity);
  cons.forEach((k) => { const j = vars.indexOf(k.l); if (j < 0 || k.r) return; if (k.op === '<=') hi[j] = Math.min(hi[j], k.num); if (k.op === '>=') lo[j] = Math.max(lo[j], k.num); });
  const fit = (x) => x.map((v, j) => { v = Math.min(hi[j], Math.max(lo[j], v)); return whole[j] ? Math.round(v) : v; });
  const viol = (e) => e.g.reduce((s, v, i) => { const op = cons[i].op, d = op === '=' ? Math.abs(v) : op === '<=' ? Math.max(0, v) : Math.max(0, -v); return s + d / size[i]; }, 0);
  const typical = Math.max(1, ...start.map(Math.abs));
  // how large the decisions could be: the numbers in the model give a hint
  const nums = Object.keys(S.raw).filter((c) => !vars.includes(c) && typeof S.raw[c] === 'number').map((c) => Math.abs(S.raw[c])).filter((v) => v > 0 && v < 1e7).sort((a, b) => a - b);
  const top = vars.map((_, j) => (isFinite(hi[j]) ? hi[j] : Math.max(typical * 2, nums.length ? nums[Math.floor(nums.length * 0.8)] * 2 : 100)));
  let seed = 12345; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  let best = null; const t0 = Date.now(), left = () => Date.now() - t0 < 2500;
  const consider = (x) => { x = fit(x); const e = evalAt(x); if (!isFinite(e.f) || e.g.some((v) => !isFinite(v))) return; const v = viol(e), c = cost(e.f); if (v <= 1e-6 && (!best || c < best.c - 1e-12 * Math.max(1, Math.abs(best.c)))) best = { x, c }; };
  const merit = (mu) => (x) => { x = fit(x); const e = evalAt(x); if (!isFinite(e.f) || e.g.some((v) => !isFinite(v))) return 1e30; return cost(e.f) + mu * viol(e); };
  const scale = Math.max(1, Math.abs(e0.f));
  const anyWhole = whole.some(Boolean), jumpy = anyWhole || problem.method === 'evo';
  const eq = cons.some((k) => k.op === '=');
  const starts = [start, ...(s && s.x ? [s.x] : []), vars.map(() => 0), vars.map((_, j) => top[j] / 2), vars.map(() => 1), vars.map((_, j) => (isFinite(hi[j]) ? hi[j] : top[j]))];
  if (jumpy) {
    // Evolutionary: many plans, mixed again and again; the better one always survives
    const NP = Math.min(60, 12 + 8 * n), pop = Array.from({ length: NP }, (_, i) => (i < starts.length ? starts[i] : vars.map((_, j) => (lo[j] > -Infinity ? lo[j] : -top[j]) + (rnd() ** (i % 2 ? 1 : 2)) * (top[j] - (lo[j] > -Infinity ? lo[j] : -top[j])))));
    const m = merit(scale * 100), fv = pop.map(m);
    for (let g = 0; g < 400 && Date.now() - t0 < 1500; g++) for (let i = 0; i < NP; i++) {
      const [a, b, c] = [0, 0, 0].map(() => pop[Math.floor(rnd() * NP)]), q = pop[fv.indexOf(Math.min(...fv))], keep = Math.floor(rnd() * n), base = g % 2 ? q : a;
      const y = pop[i].map((v, j) => (j === keep || rnd() < 0.8 ? base[j] + 0.7 * (b[j] - c[j]) : v)), fy = m(y); if (fy <= fv[i]) { pop[i] = fit(y); fv[i] = fy; }
    }
    pop.map((x, i) => [fv[i], x]).sort((a, b) => a[0] - b[0]).slice(0, 4).forEach(([, x]) => starts.unshift(x));
    starts.slice(0, 5).forEach(consider);
  }
  starts.forEach(consider); // a start that already keeps all the rules is a first answer, also when the time runs out
  const extra = 14; for (let i = 0; i < extra; i++) starts.push(vars.map((_, j) => (lo[j] > -Infinity ? lo[j] : -top[j]) + rnd() * (top[j] - (lo[j] > -Infinity ? lo[j] : -top[j]))));
  let same = 0; // curved models: stop when 6 different starting points have ended at the same best plan
  for (const s0 of starts) {
    if (!left() || (!jumpy && same >= 6)) break;
    const was = best;
    let x = fit(s0);
    if (!jumpy) x = smooth(x, { evalAt, cost, cons, size, fit, lo, hi, left, scale });
    consider(x);
    if (!eq || jumpy) for (const mu of [scale * 10, scale * 1000]) { x = nelder(merit(mu), x, left, whole); consider(x); }
    if (was && best) { const moved = best.x.some((v, j) => Math.abs(v - was.x[j]) > 1e-4 * Math.max(1e-3, Math.abs(v))); if (moved) same = 0; else if (x.every((v, j) => Math.abs(v - best.x[j]) <= 1e-4 * Math.max(1e-3, Math.abs(v)))) same++; }
  }
  if (!best) return no(...NOT_FOUND);
  // a decision that ran far away although it changes nothing (a price nobody pays): bring it back to a normal size
  best.x.forEach((v, j) => { if (Math.abs(v) <= 10 * Math.max(top[j], Math.abs(start[j]), 1)) return; for (const w of [start[j], top[j], 2 * top[j], 10 * top[j]]) { const y = best.x.slice(); y[j] = w; const z = fit(y), e = evalAt(z); if (isFinite(e.f) && viol(e) <= 1e-6 && cost(e.f) <= best.c + 1e-9 * Math.max(1, Math.abs(best.c))) { best = { x: z, c: cost(e.f) }; return; } } });
  if (best.x.some((v) => Math.abs(v) > 1e9)) return no('The best value has no limit', 'The objective keeps getting better without end. A constraint is probably missing, or you mixed up max and min.');
  // a round number next to the answer is often the exact one (a price of 40 instead of 39.99999)
  for (const d of [2, 1, 0]) best.x.forEach((_, j) => { const y = best.x.slice(); y[j] = +y[j].toFixed(d); const e = evalAt(fit(y)); if (isFinite(e.f) && viol(e) <= 1e-6 && cost(e.f) <= best.c + 1e-13 * Math.max(1, Math.abs(best.c))) best = { x: fit(y), c: Math.min(best.c, cost(e.f)) }; });
  if (problem.sense === 'value' && best.c > 1e-8) return no('That value cannot be reached', `The closest Solver could get to ${goal} was ${+evalAt(best.x).f.toPrecision(6)}.`);
  if (problem.sense === 'value') return done(best.x, { title: 'Solver found numbers that give this value', text: 'All constraints are met. There can be other numbers that give the same value.', linear: false, report: null });
  return done(best.x, { title: 'Solver found a solution', text: !left() && !jumpy ? 'All constraints are met, but the time was up before the search was finished. There may be a better plan. Try the method Evolutionary, better starting numbers or a smaller model.' : jumpy ? 'This is the best plan found after trying many. For models with IF, MAX or steps nobody can promise it is the very best one, so it is smart to run Solver again from other starting numbers.' : 'All constraints are met. The model is curved, so Solver searched from many starting points and kept the best top it found.', linear: false, report: null });
}

// a smooth climb with constraints: penalties that adapt (augmented Lagrangian) around a quasi-Newton search (BFGS)
function smooth(x0, { evalAt, cost, cons, size, fit, lo, hi, left, scale }) {
  const n = x0.length, sc = x0.map((v) => Math.max(1, Math.abs(v))), rows = [];
  cons.forEach((k, i) => rows.push({ i, op: k.op })); let lam = rows.map(() => 0), mu = 10;
  const gOf = (e) => rows.map((r) => { const v = e.g[r.i] / size[r.i]; return r.op === '>=' ? -v : v; });
  const L = (u) => { const raw = u.map((v, j) => v * sc[j]), x = raw.map((v, j) => Math.min(hi[j], Math.max(lo[j], v))); const out = raw.reduce((s, v, j) => s + ((v - x[j]) / sc[j]) ** 2, 0), e = evalAt(x); if (!isFinite(e.f)) return 1e30;
    return cost(e.f) / scale + 10 * out + gOf(e).reduce((s, g, i) => s + (rows[i].op === '=' ? lam[i] * g + (mu / 2) * g * g : (Math.max(0, lam[i] + mu * g) ** 2 - lam[i] ** 2) / (2 * mu)), 0); };
  let u = x0.map((v, j) => v / sc[j]);
  for (let round = 0; round < 9 && left(); round++) {
    u = bfgs(L, u, left);
    const e = evalAt(fit(u.map((v, j) => v * sc[j]))), g = gOf(e); if (!isFinite(e.f)) break;
    lam = lam.map((l, i) => (rows[i].op === '=' ? l + mu * g[i] : Math.max(0, l + mu * g[i])));
    if (g.every((v, i) => (rows[i].op === '=' ? Math.abs(v) : v) < 1e-9) && round > 1) break; mu = Math.min(mu * 4, 1e6);
  }
  return fit(u.map((v, j) => v * sc[j]));
}
function bfgs(f, x, left) {
  const n = x.length, grad = (p) => p.map((v, j) => { const d = 1e-5 * Math.max(1e-2, Math.abs(v)), a = p.slice(), b = p.slice(); a[j] += d; b[j] -= d; return (f(a) - f(b)) / (2 * d); });
  let H = x.map((_, i) => x.map((_, j) => +(i === j))), fx = f(x), g = grad(x);
  for (let it = 0; it < 80 && left(); it++) {
    let d = H.map((r) => -r.reduce((s, v, j) => s + v * g[j], 0)), sl = d.reduce((s, v, j) => s + v * g[j], 0);
    if (!(sl < 0)) { H = x.map((_, i) => x.map((_, j) => +(i === j))); d = g.map((v) => -v); sl = -g.reduce((s, v) => s + v * v, 0); if (!(sl < -1e-18)) break; }
    let t = 1, y, fy; for (let k = 0; k < 40; k++, t /= 2) { y = x.map((v, j) => v + t * d[j]); fy = f(y); if (fy <= fx + 1e-4 * t * sl) break; }
    if (!(fy < fx)) break;
    const g2 = grad(y), s = y.map((v, j) => v - x[j]), q = g2.map((v, j) => v - g[j]), sq = s.reduce((a, v, j) => a + v * q[j], 0), drop = fx - fy;
    if (sq > 1e-14) { const Hq = H.map((r) => r.reduce((a, v, j) => a + v * q[j], 0)), qHq = q.reduce((a, v, j) => a + v * Hq[j], 0); H = H.map((r, i) => r.map((v, j) => v + ((sq + qHq) * s[i] * s[j]) / (sq * sq) - (Hq[i] * s[j] + s[i] * Hq[j]) / sq)); }
    x = y; fx = fy; g = g2; if (drop < 1e-14 * Math.max(1, Math.abs(fx)) && it > 3) break;
  }
  return x;
}
// Nelder–Mead: a small shape of points that crawls to the best place; needs no slopes, so it also polishes models with corners
function nelder(f, x0, left, whole) {
  const n = x0.length; if (whole.every(Boolean)) return x0;
  let P = [x0, ...x0.map((v, j) => { const y = x0.slice(); if (!whole[j]) y[j] = v ? v * 1.05 : 0.5; return y; })].map((x) => ({ x, f: f(x) }));
  for (let it = 0; it < 250 * n && left(); it++) {
    P.sort((a, b) => a.f - b.f); const w = P[n], b = P[0]; if (Math.abs(w.f - b.f) <= 1e-13 * Math.max(1, Math.abs(b.f)) && P.every((p) => p.x.every((v, j) => Math.abs(v - b.x[j]) <= 1e-9 * Math.max(1, Math.abs(v))))) break;
    const c = x0.map((_, j) => P.slice(0, n).reduce((s, p) => s + p.x[j], 0) / n), at = (k) => { const x = c.map((v, j) => v + k * (w.x[j] - v)); return { x, f: f(x) }; };
    const r = at(-1); if (r.f < b.f) { const e = at(-2); P[n] = e.f < r.f ? e : r; } else if (r.f < P[n - 1].f) P[n] = r; else { const k = at(r.f < w.f ? -0.5 : 0.5); if (k.f < Math.min(r.f, w.f)) P[n] = k; else P = P.map((p, i) => (i ? (() => { const x = p.x.map((v, j) => b.x[j] + 0.5 * (v - b.x[j])); return { x, f: f(x) }; })() : p)); }
  }
  P.sort((a, b) => a.f - b.f); return P[0].x;
}

// Goal Seek: changes ONE cell until the formula cell shows the wanted number, like Data > What-If Analysis > Goal Seek in Excel.
// It starts from the number that stands in the cell now and goes to the nearest answer.
export function goalSeek(raw, { cell, to, by }) {
  const no = (title, text) => ({ ok: false, title, text }), S = new FastSheet(raw), f = cellsOf(cell), x = cellsOf(by), goal = parseLiteral(String(to ?? '').trim() || 'x');
  if (!f || f.length !== 1) return no('No cell in “Set cell”', 'Write the one cell with the formula for the result, for example B6.');
  if (typeof goal !== 'number') return no('No number in “To value”', 'Type the result you want as a number, for example 28000.');
  if (!x || x.length !== 1) return no('No cell in “By changing cell”', 'Write the one cell Goal Seek may change, for example B1.');
  if (S.trees[f[0]] === undefined) return no('“Set cell” has no formula', `Cell ${f[0]} must hold a formula that uses ${x[0]}.`);
  if (S.trees[x[0]] !== undefined) return no('“By changing cell” holds a formula', `Goal Seek types a number into ${x[0]}, so that cell must hold a typed number.`);
  if (typeof S.value(x[0]) === 'string' && S.value(x[0]) !== '') return no('“By changing cell” holds a text', `${x[0]} holds the text “${String(S.value(x[0])).slice(0, 40)}”. Choose the cell with the number.`);
  const at = (v) => { S.put(x, [v]); return S.num(f[0]) - goal; }, x0 = S.num(x[0]), tol = 1e-9 * Math.max(1, Math.abs(goal)), g0 = at(x0), was = g0 + goal;
  if (!isFinite(g0)) return no('The model shows an error', `Cell ${f[0]} does not show a number. Fix that formula first.`);
  const good = (v) => ({ ok: true, cells: x, x: [v], objective: f[0], z: at(v) + goal, old: x0, was });
  if (Math.abs(g0) <= tol) return good(x0);
  const step = Math.max(1, Math.abs(x0)) * 0.01; let moved = false;
  // walk away from the start in both directions, with bigger and bigger steps, until the result crosses the goal; then halve the piece
  let L = [x0, g0], R = [x0, g0], w = step;
  for (let i = 0; i < 90; i++, w *= 1.35) {
    const l = [L[0] - w, at(L[0] - w)], r = [R[0] + w, at(R[0] + w)]; if (Math.abs(l[1] - g0) > tol || Math.abs(r[1] - g0) > tol) moved = true;
    for (let [a, b] of [[R, r], [L, l]]) {
      if (!isFinite(a[1]) || !isFinite(b[1]) || a[1] * b[1] > 0) continue;
      for (let k = 0; k < 200 && a[1] !== 0 && b[1] !== 0; k++) { let m = a[0] - (a[1] * (b[0] - a[0])) / (b[1] - a[1]); if (k % 3 || !(m > Math.min(a[0], b[0]) && m < Math.max(a[0], b[0]))) m = k === 0 ? m : (a[0] + b[0]) / 2; const q = [m, at(m)]; if (Math.abs(q[1]) <= tol) return good(q[0]); if (q[1] * a[1] > 0) a = q; else b = q; if (Math.abs(b[0] - a[0]) <= 1e-13 * Math.max(1, Math.abs(a[0]))) break; }
      const q = Math.abs(a[1]) < Math.abs(b[1]) ? a : b; if (Math.abs(q[1]) <= 1e-6 * Math.max(1, Math.abs(goal))) return good(q[0]);
    }
    if (isFinite(l[1])) L = l; if (isFinite(r[1])) R = r;
  }
  return moved ? no('Goal Seek found no answer', `No number in ${x[0]} makes ${f[0]} equal to ${goal}. Check the formula and the wanted value.`) : no('Nothing happens', `${f[0]} stays the same, whatever stands in ${x[0]}. The formula in ${f[0]} must use ${x[0]}.`);
}
