// Finds the cell where a wrong answer starts.
// Every cell on the way to the answer is compared with the steps of the model solution (js/refs). Then one cell at a
// time, from the first to the last, gets the value of a model step. The first cell where this makes the answer right is
// where the mistake was made. All tests run on the student's numbers and again on slightly changed question numbers,
// so a number that fits by chance does not count.
import { SheetModel, clock, free, tick, chainOf, ast, ser, nodes, put, Trial, tidy } from './diagnose.js';
import { mapFormula } from './libcheck.js';
import { swapAfter, findAfter } from './rx.js';

const isNum = (v) => typeof v === 'number' && isFinite(v);
const same = (u, v) => isNum(u) && isNum(v) && Math.abs(u - v) <= 1e-7 * Math.max(1e-6, Math.abs(v));
const at = (S, c) => { try { return S.value(c); } catch (_) { return NaN; } };
const lit = (v) => (Number.isInteger(v) ? String(v) : String(+v.toPrecision(15)));

export function moved(data, seed, ints) {
  let k = seed; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647), pd = {};
  Object.keys(data).forEach((c) => {
    const r = String(data[c]), pct = /%\s*$/.test(r), v = parseFloat(r.replace('%', ''));
    if (!isFinite(v) || !/^\s*-?[\d.]+\s*%?\s*$/.test(r)) { pd[c] = r; return; }
    if (!pct && Number.isInteger(v) && Math.abs(v) < 100 && !(ints && Math.abs(v) >= 2 && Math.abs(v) !== 12)) { pd[c] = r; return; }
    const g0 = 0.02 + 0.06 * rnd(), nv = v * (!pct && v > 0.9 && v < 1 ? 1 - g0 : 1 + g0); pd[c] = pct ? `${+nv.toFixed(6)}%` : String(+nv.toPrecision(10));
  });
  return pd;
}
// the question's numbers moved a lot, up or down: a yes/no cell (1 or 0) then really changes, so only the right test
// gives the same row of answers
export function wide(data, seed) {
  let k = seed; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647), pd = {}; rnd(); rnd();
  Object.keys(data).forEach((c) => {
    const r = String(data[c]), pct = /%\s*$/.test(r), v = parseFloat(r.replace('%', ''));
    if (!isFinite(v) || !/^\s*-?[\d.]+\s*%?\s*$/.test(r) || (!pct && Number.isInteger(v) && Math.abs(v) < 100)) { pd[c] = r; return; }
    const nv = v * (0.55 + 0.9 * rnd()); pd[c] = pct ? `${+nv.toFixed(6)}%` : String(+nv.toPrecision(10));
  });
  return pd;
}
// also the small whole numbers from 20 up (demands, prices), so two rows cannot stay equal by chance
export function wideAll(data, seed) {
  const pd = wide(data, seed); let k = seed + 11; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647); rnd(); rnd();
  Object.keys(data).forEach((c) => { const v = Number(data[c]); if (Number.isInteger(v) && Math.abs(v) >= 20 && Math.abs(v) < 100) pd[c] = String(Math.round(v * (0.55 + 0.9 * rnd()))); });
  return pd;
}
// EVERY number of the question moved, one by one and all together, the small whole numbers too: a debt-equity ratio of 1 makes
// 1/(1+B1) and B1/(1+B1) equal today, but not tomorrow
export function allMoved(data) {
  const cs = Object.keys(data).filter((c) => { const v = parseFloat(String(data[c]).replace('%', '')); return v !== 0 && /^\s*-?[\d.]+\s*%?\s*$/.test(String(data[c])) && !/^A/.test(c); }), mv = (c, k) => { const r = String(data[c]), pct = /%\s*$/.test(r); return pct ? `${+(parseFloat(r) * k).toFixed(6)}%` : String(+(parseFloat(r) * k).toPrecision(10)); };
  return cs.slice(0, 24).map((c) => ({ ...data, [c]: mv(c, 1.31) })).concat([0, 1].map((q) => ({ ...data, ...Object.fromEntries(cs.map((c, i) => [c, mv(c, 1 + (0.05 + ((i * 7 + q * 3) % 11) / 30) * ((i + q) % 2 ? 1 : -1))])) })));
}
// in how many of these worlds does a repair fail? (a count or a number of years typed out fails for every repair, so compare two repairs)
export function luckOf({ raw, data, ref, ai, ansRef, set }) {
  let bad = 0; for (const d of allMoved(data)) { const m = at(new SheetModel({ ...data, ...ref.cells, ...d }), ref.answers[ai]); if (isNum(m) && !same(at(new SheetModel({ ...raw, ...d, ...set }), ansRef), m)) bad++; } return bad;
}
// a layout of the solution that is right only because a number of the question is 1 today
const lucks = new WeakMap();
export function luckyLayout(r, main, data, ai) {
  if (r === main || !r.answers || !r.answers[ai]) return false; const k = lucks.get(r) || {}; if (ai in k) return k[ai]; return free(() => {
  const D = new SheetModel(data), cs = Object.keys(data).filter((c) => c[0] !== 'A' && isNum(at(D, c)) && at(D, c) !== 0), vs = cs.map((c) => Math.abs(at(D, c)));
  k[ai] = cs.some((c, i) => { if (vs[i] !== 1) return false; const pct = /%/.test(String(data[c])), d = { ...data, [c]: pct ? `${+(vs[i] * 131).toFixed(6)}%` : String(+(at(D, c) * 1.31).toPrecision(10)) }, m = at(new SheetModel({ ...d, ...main.cells, }), main.answers[ai]), v = at(new SheetModel({ ...d, ...r.cells }), r.answers[ai]); return isNum(m) && !same(v, m); });
  lucks.set(r, k); return k[ai]; });
}
// a formula with its cells written as distances, so =B3*(1+B$1) in E3 and =B4*(1+B$1) in E4 look the same
const shape = (raw, cell) => String(raw).replace(/\s/g, '').replace(/(\$?)([A-Z])(\$?)(\d{1,3})(?![\d(])/g, (m, a, c, b, r) => `<${a ? c : c.charCodeAt(0) - cell.charCodeAt(0)},${b ? r : +r - +cell.slice(1)}>`);
export const shift = (raw, dc, dr) => String(raw).replace(/(\$?)([A-Z])(\$?)(\d{1,3})(?![\d(])/g, (m, a, c, b, r) => `${a}${a ? c : String.fromCharCode(c.charCodeAt(0) + dc)}${b}${b ? r : +r + dr}`);
// loose test for a column that was filled in by hand: the same cell (B1 without $) stays, and a whole number may count
// along with the rows: /(1+B1)^1, /(1+B1)^2, /(1+B1)^3
const words = (raw) => String(raw).replace(/[\s$]/g, '').match(/[A-Z]{1,2}\d{1,3}(?![\d(])|\d+(?:\.\d+)?%?|[A-Z][A-Z.\d]*|[^A-Z\d]/g) || [];
// how many parts of a formula change
export const steps2 = (r1, r2) => { const p = words(r1), q = words(r2); tick(10 + p.length * q.length); let row = q.map((_, i) => i + 1); row.unshift(0); p.forEach((x, i) => { const nx = [i + 1]; q.forEach((y, j) => nx.push(Math.min(nx[j] + 1, row[j + 1] + 1, row[j] + (x === y ? 0 : 1)))); row = nx; }); return { d: row[q.length], rel: row[q.length] / Math.max(p.length, q.length, 1) }; };
// a column worked out from a row of the question: one cell down here is one cell to the right there
const alikeT = (r1, c1, r2, c2) => {
  const p = words(r1), q = words(r2), dc = c2.charCodeAt(0) - c1.charCodeAt(0), dr = +c2.slice(1) - +c1.slice(1); let moves = 0;
  return p.length === q.length && p.every((x, i) => { const y = q[i]; if (x === y) return true; if (!/^[A-Z]\d+$/.test(x) || y !== String.fromCharCode(x.charCodeAt(0) + dr) + (+x.slice(1) + dc)) return false; moves++; return true; }) && moves > 0;
};
const alike = (r1, c1, r2, c2) => {
  const p = words(r1), q = words(r2), dc = c2.charCodeAt(0) - c1.charCodeAt(0), dr = +c2.slice(1) - +c1.slice(1);
  return p.length === q.length && p.every((x, i) => { const y = q[i]; if (x === y) return true; if (/^[A-Z]\d+$/.test(x) && /^[A-Z]\d+$/.test(y)) return y === String.fromCharCode(x.charCodeAt(0) + dc) + (+x.slice(1) + dr); return /^\d+$/.test(x) && /^\d+$/.test(y) && Math.abs(+y - +x) === Math.abs(dc + dr); });
};
// neighbours in one column or one row that hold the same formula
function runs(cells, raw, loose) {
  const out = [], used = new Set(), sh = loose ? null : Object.fromEntries(cells.map((c) => [c, shape(raw[c], c)]));
  const near = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr), eq = (x, y) => cells.includes(x) && cells.includes(y) && String(raw[x])[0] === '=' && String(raw[y])[0] === '=' && (loose ? alike(raw[x], x, raw[y], y) : sh[x] === sh[y]);
  for (const [dc, dr] of [[0, 1], [1, 0]]) for (const c of cells) {
    if (used.has(c) || String(raw[c])[0] !== '=' || eq(near(c, -dc, -dr), c)) continue;
    const g = [c]; for (;;) { const l = g[g.length - 1], nx = near(l, dc, dr); if (!eq(l, nx) || used.has(nx)) break; g.push(nx); }
    if (g.length > 1) { out.push(g); g.forEach((x) => used.add(x)); }
  }
  return out;
}
// the columns of the model sheet: cells right under each other
function columns(cells) {
  const out = []; cells.forEach((c) => { if (cells.includes(c[0] + (+c.slice(1) - 1))) return; const g = [c]; for (;;) { const nx = c[0] + (+g[g.length - 1].slice(1) + 1); if (!cells.includes(nx)) break; g.push(nx); } if (g.length > 1) out.push(g); });
  return out;
}

// The cells of the student that are right: number and formula agree with a step of a model solution (any layout), also with other
// numbers in the question. Such a cell is never the mistake: the wrong thing is the cell that uses it. KEEP holds them while one
// answer is explained; every search below leaves them alone.
export let KEEP = new Set(); export const setKeep = (s) => { KEEP = s; };
// Returns a Map: cell -> the same step written with the cells of the question when the student typed numbers in it, else ''.
export function fineCells(raw, data, refs, ansRef, ai) {
  const out = new Map(); out.strong = new Set(); const kids = (q) => (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || q.k === 'pct' ? [q.e] : q.k === 'fn' ? q.args : []);
  // the step of the solution with only cells of the question in it
  const plain = (r, R) => { let n = 0; const go = (q, d) => { if (d > 9 || n++ > 80) throw 0; if (q.k === 'ref') { const x = q.v.replace(/\$/g, ''); if (r.cells[x] === undefined || data[x] !== undefined) return { k: 'ref', v: x }; const t = ast(String(r.cells[x])); if (!t) throw 0; return go(t, d + 1); } if (q.k === 'range') { const a = q.a.replace(/\$/g, ''), b = q.b.replace(/\$/g, ''); for (let c = a.charCodeAt(0); c <= b.charCodeAt(0); c++) for (let i = +a.slice(1); i <= +b.slice(1); i++) if (r.cells[String.fromCharCode(c) + i] !== undefined) throw 0; return q; } return q.k === 'bin' ? { ...q, l: go(q.l, d), r: go(q.r, d) } : q.k === 'neg' || q.k === 'pct' ? { ...q, e: go(q.e, d) } : q.k === 'fn' ? { ...q, args: q.args.map((x) => go(x, d)) } : q; }; try { return go(ast(String(r.cells[R])), 0); } catch (_) { return null; } };
  // =90/30 is written like (C2-C3)/(B3-B2): the same operations with the same numbers
  const like = (x, y, S, D) => { const v = (q, X) => { try { return X.evalAst(q, new Set()); } catch (_) { return NaN; } }; if (['num', 'pct', 'ref'].includes(x.k)) { const u = v(x, S); return u !== 0 && same(u, v(y, D)); } if (x.k !== y.k) return false; if (x.k === 'bin') return x.op === y.op && ((like(x.l, y.l, S, D) && like(x.r, y.r, S, D)) || ('+*'.includes(x.op) && like(x.l, y.r, S, D) && like(x.r, y.l, S, D))); const a = kids(x), b = kids(y); return a.length > 0 && a.length === b.length && (x.k !== 'fn' || x.name === y.name) && a.every((q, i) => like(q, b[i], S, D)); };
  if (Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return out;
  const typed = (r) => findAfter(String(r), 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').some((t) => { const v = parseFloat(t); return !Number.isInteger(v) || t.endsWith('%') || (v > 12 && ![100, 365].includes(v)); }), up = (o, c) => chainOf(o, c).concat(c).filter((x) => data[x] === undefined).map((x) => String(o[x] ?? '')).join(' ');
  const S = new SheetModel(raw), all = Object.keys(raw).filter((c) => data[c] === undefined).slice(0, 40), cs = [...new Set(chainOf(raw, ansRef).concat(all))].filter((c) => { if (c === ansRef || data[c] !== undefined || raw[c] === undefined) return false; const r = String(raw[c]).trim(), v = at(S, c); return isNum(v) && ![0, 1].includes(v) && (r[0] !== '=' ? String(+Math.abs(v).toPrecision(12)).replace(/^0\.0*|\./g, '').length >= 3 : /[-+*/^(]/.test(r.slice(2))) && !rowMates(raw, data, c).length; }); if (!cs.length) return out;
  const given = new SheetModel(data), gv = Object.keys(data).map((c) => at(given, c)).filter(isNum), ds = [moved(data, 7), moved(data, 29), moved(data, 53, true), wide(data, 101 * 7919)], SS = [], t0 = clock();
  // a step of another layout only, that is no answer: the student may have wanted something else there. Then the cell may still be the mistake
  const firm = (r, R, w, c) => { if (ways.get(r).has(R)) onWay.add(c); if (r === refs[0] || r.answers.some((q) => same(at(M0, q), w)) || String(raw[c]).trim()[0] !== '=') out.strong.add(c); }, M0 = new SheetModel({ ...data, ...refs[0].cells });
  const reads = new Map(), note = (c, f) => { if (!reads.has(c)) reads.set(c, new Set()); reads.get(c).add(f); };
  const onWay = new Set(), ways = new Map(refs.map((r) => [r, new Set(chainOf({ ...data, ...r.cells }, r.answers[ai] || ''))]));
  for (const r of refs) {
    if (clock() - t0 > 150) break; const base = { ...data, ...r.cells }, M = new SheetModel(base), MM = [];
    for (const R of Object.keys(r.cells)) { if (data[R] !== undefined) continue; const w = at(M, R); if (!isNum(w)) continue;
      for (const c of cs) { if (out.get(c) && out.strong.has(c) && at(S, c) !== 0.5) continue; const v = at(S, c), tx = String(raw[c]).trim(); if (Math.abs(v - w) > 1e-9 * Math.max(1e-6, Math.abs(w))) continue;
        const mine = up(raw, c), sol = up(base, R); if (/\b(?:RATE|IRR)\(/i.test(mine) !== /\b(?:RATE|IRR)\(/i.test(sol)) continue;
        if (tx[0] !== '=') { if (!gv.some((g) => same(g, v))) { const p = plain(r, R), f = p ? '=' + ser(p) : ''; firm(r, R, w, c); note(c, f); if (!out.get(c)) out.set(c, f.length < 120 && /[A-Z]\d/.test(f) && !typed(f) ? f : ''); } continue; }
        if (typed(mine)) { const p = plain(r, R), t = ast(tx); if (String(+Math.abs(v).toPrecision(10)).replace(/^0\.0*|\.|0+$/g, '').length >= 3 || (p && t && like(t, p, S, given))) { const f = p ? '=' + ser(p) : '', nn = note(c, f), ok = f.length < 120 && /[A-Z]\d/.test(f) && !typed(f); firm(r, R, w, c); if (!out.get(c)) out.set(c, ok ? f : ''); } continue; }
        if (ds.every((d, i) => { const p = at(MM[i] || (MM[i] = new SheetModel({ ...base, ...d })), R); return !isNum(p) || same(at(SS[i] || (SS[i] = new SheetModel({ ...raw, ...d })), c), p); })) { firm(r, R, w, c); out.set(c, ''); } } }
  }
  // two steps with the same number today (both 0.5 when the debt-equity ratio is 1): which of the two the student meant is not clear
  const LW = allMoved(data).slice(-2); reads.forEach((l, c) => { if (l.size > 1 && out.get(c)) { const v = [...l].filter((f) => f && !typed(f)).slice(0, 8).map((f) => LW.map((d) => at(new SheetModel({ ...d, Z199: f }), 'Z199'))); if (v.some((x) => x.some((u, i) => isNum(u) && isNum(v[0][i]) && !same(u, v[0][i])))) out.set(c, ''); } });
  // a right number for another answer, but one other cell in it gives what this answer needs (=D1/(D1+D2) again where =D1/(D1+B1) belongs): the
  // click in that cell is the mistake. Only when no single other cell in the cells that use it repairs the answer too
  if (ai !== undefined && refs[0].answers[ai]) { const W = [data, ds[0], ds[1]].map((d) => ({ r: { ...raw, ...d }, m: at(new SheetModel({ ...d, ...refs[0].cells }), refs[0].answers[ai]) })), chain = chainOf(raw, ansRef).filter((c) => data[c] === undefined && raw[c] !== undefined), t1 = clock();
    const oneClick = (c, only) => { const s = String(raw[c]), toks = findAfter(s, 'A-Z$:', '[A-Z]\\d+(?![\\d:(])'), to = [...new Set(Object.keys(data).filter((q) => isNum(at(S, q))).concat(all.filter((q) => q !== c && isNum(at(S, q)) && !chainOf(raw, q).includes(c))))]; for (const t of new Set(toks)) { if (only && t !== only) continue; for (const q of to) { if (q === t || clock() - t1 > 120) continue; const f = swapAfter(s, 'A-Z$:', '[A-Z]\\d+(?![\\d:(])', (x) => (x === t ? q : x)); if (W.every((w) => isNum(w.m) && same(at(new SheetModel({ ...w.r, [c]: f }), ansRef), w.m))) return true; } } return false; };
    for (const c of [...out.strong]) if (!onWay.has(c) && chain.includes(c) && String(raw[c]).trim()[0] === '=' && oneClick(c) && !chain.some((u) => u !== c && String(raw[u] ?? '')[0] === '=' && chainOf(raw, u)[1] !== undefined && findAfter(String(raw[u]), 'A-Z$:', '[A-Z]\\d+(?![\\d:(])').includes(c) && oneClick(u, c))) { out.strong.delete(c); } }
  if (globalThis.__XP_FINE) globalThis.__XP_FINE([...out], [...out.strong], [...reads].map(([c, l]) => [c, [...l]]));
  return out;
}

export function rootCause({ raw, data, ref, ai, ansRef, budgetMs = 250 }) {
  if (!ref || !ref.cells || !ref.answers || !ref.answers[ai] || !ansRef) return null;
  if (Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
  const t0 = clock(), want = ref.answers[ai], way = new Set(chainOf({ ...data, ...ref.cells }, want)), all = Object.keys(ref.cells), steps = all.filter((R) => way.has(R)).concat(all.filter((R) => !way.has(R)));
  const yesNo = steps.some((R) => /^=IF\(.*,\s*1\s*,\s*0\s*\)$/i.test(ref.cells[R])) || Object.keys(raw).some((c) => data[c] === undefined && /^=IF\(.*,\s*1\s*,\s*0\s*\)$/i.test(String(raw[c])));
  const worlds = [data, moved(data, 7), moved(data, 29), moved(data, 41, true), ...(yesNo ? [101, 211, 307, 401, 503, 601, 701, 809].map((q) => wide(data, q * 7919)) : [])].map((d) => { const M = new SheetModel({ ...d, ...ref.cells }), r = { ...raw, ...d }, S = new SheetModel(r); return { d, r, S, m: Object.fromEntries(steps.map((R) => [R, at(M, R)])) }; }).filter((w, i) => i === 0 || isNum(w.m[want]));
  if (!isNum(worlds[0].m[want])) return null;
  // "3 full years" typed in the answer: keep only the tests where the year stays the same
  const yr = Math.floor(worlds[0].m[want]); if (steps.some((R) => /^=IF\([^,]*,\s*IF\(/i.test(ref.cells[R])) && yr > 0) for (let i = worlds.length - 1; i > 0; i--) if (Math.floor(worlds[i].m[want]) !== yr) worlds.splice(i, 1);
  const chain = chainOf(raw, ansRef).filter((c) => data[c] === undefined && raw[c] !== undefined && raw[c] !== '');
  if (!chain.length || chain.length > 60) return null;
  const right = (over) => worlds.every((w) => { const set = {}; Object.keys(over).forEach((c) => { const v = w.m[over[c]]; set[c] = isNum(v) ? lit(v) : '=NA()'; }); return same(at(new SheetModel({ ...w.r, ...set }), ansRef), w.m[want]); });
  const rightRaw = (set) => worlds.every((w) => same(at(new SheetModel({ ...w.r, ...set }), ansRef), w.m[want]));
  const isStep = {}; chain.forEach((c) => { isStep[c] = steps.find((R) => !(at(worlds[0].S, c) === 0 && !yesNo) && worlds.every((w) => same(at(w.S, c), w.m[R]))) || null; });
  // 0 and 1 fit many steps by chance (accept / reject), so a row of them must fit a whole row of the model
  const plain = runs(chain, raw), groups = plain.concat(runs(chain, raw, true).filter((g) => !g.some((c) => plain.some((h) => h.includes(c)))));
  const mRuns = columns(steps).concat(runs(steps, ref.cells)).concat(steps.map((R) => [R]));
  groups.forEach((g) => { if (g.every((c) => [0, 1].includes(at(worlds[0].S, c)))) { const fits = mRuns.some((mr) => mr.length === g.length && worlds.every((w) => g.every((c, i) => same(at(w.S, c), w.m[mr[i]])))); if (!fits) g.forEach((c) => { isStep[c] = null; }); } });
  const ups = Object.fromEntries(chain.map((c) => [c, chainOf(raw, c).filter((q) => q !== c && chain.includes(q))]));
  const order = chain.slice().sort((x, y) => ups[x].length - ups[y].length || chain.indexOf(x) - chain.indexOf(y));
  const bad = order.filter((c) => c === ansRef || (!isStep[c] && !KEEP.has(c)));
  const formulaFor = (R, c, extra = {}) => mapFormula(ref, data, { ...raw, ...extra }, R, c);
  // cells of a group that were right already stay as they are
  const prune = (r) => { if (!r || r.fixes.length < 2) return r; const S0 = worlds[0].S, S1 = new SheetModel({ ...raw, ...r.set }), keep = r.fixes.filter((f) => !same(at(S0, f.cell), at(S1, f.cell)) || worlds.some((w) => !same(at(w.S, f.cell), at(new SheetModel({ ...w.r, ...r.set }), f.cell)))); if (keep.length === r.fixes.length) return r; const set = Object.fromEntries(keep.map((f) => [f.cell, f.raw])); return keep.length && rightRaw(set) ? { ...r, fixes: keep, set, group: keep.length > 1 ? keep.map((f) => f.cell) : undefined } : r; };
  const late = () => clock() - t0 > budgetMs;
  const finish = (pairs) => { // [[cell, step], ...] -> formulas in the student's own cells, tested once more
    const set = {}, out = [];
    for (const [c, R] of pairs) { const f = formulaFor(R, c, set); if (!f || !ast(f) || (/\*0(?![\d.%])/.test(f) && at(new SheetModel({ ...raw, ...set, [c]: f }), c) === 0)) return null; set[c] = f; out.push({ cell: c, step: R, raw: f }); }
    if (rightRaw(set)) return { fixes: out, set, isStep };
    // a cell that shows the right number only by chance (the book value of year 3 = the average) was used: take only proven cells
    const sure = Object.fromEntries(Object.keys(raw).filter((q) => data[q] !== undefined || isStep[q] || q === pairs[0][0]).map((q) => [q, raw[q]]));
    if (pairs.length === 1 && Object.keys(sure).length < Object.keys(raw).length) { const [c, R] = pairs[0], f = mapFormula(ref, data, sure, R, c); if (f && ast(f) && rightRaw({ [c]: f })) return { fixes: [{ cell: c, step: R, raw: f }], set: { [c]: f }, isStep, weak: true }; }
    return null;
  };
  // the same slip copied down a column (or along a row): one formula, filled over all of them
  const asGroup = (c, R) => {
    const g = groups.find((q) => q.includes(c)); if (!g) return null;
    const i = g.indexOf(c), f = formulaFor(R, c); if (!f) return null;
    const set = {}, set2 = {}; g.forEach((q) => { set[q] = shift(f, q.charCodeAt(0) - c.charCodeAt(0), +q.slice(1) - +c.slice(1)); });
    const ok = g.every((q) => worlds.every((w) => { const v = at(new SheetModel({ ...w.r, ...set }), q); return steps.some((T) => same(v, w.m[T])); }));
    return ok && rightRaw(set) ? { fixes: g.map((q) => ({ cell: q, step: steps.find((T) => worlds.every((w) => same(at(new SheetModel({ ...w.r, ...set }), q), w.m[T]))) || R, raw: set[q] })), set, group: g, isStep } : null;
  };
  // last: a cell that shows a step of the model, but the step of another answer or another column
  const rest = order.filter((c) => !bad.includes(c) && !KEEP.has(c) && String(raw[c])[0] === '='); let round = 1;
  // the cell is wrong AND a helper cell it uses is wrong too: name both. The helper gets the model step that makes the
  // formula in the cell shorter, because it can then point to the helper.
  const withHelpers = (r) => {
    if (!r || r.group || r.fixes.length !== 1) return r;
    const { cell: c, step: R } = r.fixes[0], used = (f) => new Set(f.match(/[A-Z]\d{1,3}(?![\d(])/g) || []), own = used(String(raw[c]).replace(/\$/g, ''));
    const hs = ups[c].filter((q) => !isStep[q] && !KEEP.has(q) && own.has(q) && ups[q].every((x) => isStep[x])).slice(0, 3); if (!hs.length) return r;
    const kids = (n) => (n.k === 'bin' ? [n.l, n.r] : n.k === 'neg' || n.k === 'pct' ? [n.e] : n.k === 'fn' ? n.args : []);
    const swap = (n, k, h) => (ser(n) === k ? { k: 'ref', v: h } : n.k === 'bin' ? { ...n, l: swap(n.l, k, h), r: swap(n.r, k, h) } : n.k === 'neg' || n.k === 'pct' ? { ...n, e: swap(n.e, k, h) } : n.k === 'fn' ? { ...n, args: n.args.map((x) => swap(x, k, h)) } : n);
    let set = {}, best = r.fixes[0].raw; const pre = [];
    for (const h of hs) {
      if (used(best).has(h)) continue; // the right formula can use this helper as it is
      const v0 = at(worlds[0].S, h), typed = !used(String(raw[h]).replace(/\$/g, '')).size, mineRefs = used(String(raw[h]).replace(/\$/g, '')); let pick = null;
      const offer = (fh, fc, v, T) => {
        if (!isNum(v) || v === 0) return; if (typed ? !(Math.abs(v0 / v - 1) < 0.05) : ![...used(fh)].some((x) => mineRefs.has(x))) return;
        const eh = typed ? { d: 0, rel: 0 } : steps2(raw[h], fh); if (eh.rel > 0.7) return;
        const d = eh.d + steps2(raw[c], fc).d + (v0 * v > 0 ? 0 : 1) + (T ? 0 : 0.5); if (!pick || d < pick.d) pick = { T, fh, fc, d };
      };
      for (const T of steps) {
        if (T === R || T === want || late() || !isNum(worlds[0].m[T]) || (v0 !== 0 && same(-v0, worlds[0].m[T]))) continue;
        const fh = formulaFor(T, h, set); if (!fh || !ast(fh)) continue; const fc = formulaFor(R, c, { ...set, [h]: fh }); if (!fc || !used(fc).has(h) || fc.length >= best.length) continue;
        offer(fh, fc, worlds[0].m[T], T);
      }
      // a part of the right formula that has no step of its own in the model: the growth factor B2/B1 inside LN(B2/B1)
      const top = ast(best), seen = new Set(), walk = (n, first) => { if (!first && (n.k === 'bin' || n.k === 'fn') && !seen.has(ser(n))) { const k = ser(n), fh = '=' + k; seen.add(k); if (used(fh).size && !used(fh).has(h)) offer(fh, '=' + ser(swap(top, k, h)), at(new SheetModel({ ...raw, ...set, [h]: fh }), h), null); } kids(n).forEach((x) => walk(x, false)); };
      if (top) walk(top, true);
      if (pick) { set = { ...set, [h]: pick.fh }; best = pick.fc; pre.push({ cell: h, step: pick.T, raw: pick.fh }); }
    }
    if (!pre.length || spoilsRight({ raw, data, ref, set })) return r; // a helper that another right cell needs as it is stays
    // with the helpers right, the cell itself may be fine as it was
    if (rightRaw(set)) return { ...r, fixes: pre, set, two: pre.length > 1 };
    const all = { ...set, [c]: best }; return rightRaw(all) ? { ...r, fixes: [...pre, { cell: c, step: R, raw: best }], set: all, two: true } : r;
  };
  // a fix must not spoil another cell that is right now, and a first guess for a rate is not the place for the answer
  const own = Object.keys(raw).filter((q) => data[q] === undefined && String(raw[q])[0] === '=').slice(0, 40), rightNow = own.map((q) => [q, isStep[q] || (chain.includes(q) ? null : all.find((R) => at(worlds[0].S, q) !== 0 && worlds.every((w) => same(at(w.S, q), w.m[R] ?? NaN))))]).filter(([, R]) => R);
  const readBy = (c) => own.filter((q) => new RegExp(`(^|[^A-Z$])\\$?${c[0]}\\$?${c.slice(1)}(?!\\d)`).test(String(raw[q])));
  const spoils = (r, c, R) => {
    if (c !== ansRef && R === want && String(raw[ansRef]).replace(/[=$\s]/g, '') === c && readBy(c).some((q) => q !== ansRef)) return true;
    if (c !== ansRef && R === want && !/[A-Z]\$?\d/.test(String(raw[c])) && !(Math.abs(at(worlds[0].S, c) / worlds[0].m[want] - 1) < 0.05)) return true;
    const S1 = new SheetModel({ ...raw, ...r.set }); return rightNow.some(([q]) => !(q in r.set) && !all.some((T) => same(at(S1, q), worlds[0].m[T] ?? NaN)));
  };
  const lastTry = () => { const r = finish([[ansRef, want]]); return r && !spoils(r, ansRef, want) ? { ...r, first: false } : null; }; // out of time: at least the right formula for the answer cell
  let second = null, third = null;
  for (const c of bad.concat(rest)) {
    if (late()) return second || third || lastTry();
    if (rest.includes(c)) { round = 2; if (!second && third && third.fixes.length === 1 && third.fixes[0].cell === ansRef && !third.weak) return third; }
    const first = ups[c].every((q) => isStep[q]);
    // two wrong helper cells (two swapped weights) and a right formula after them: fix the helpers
    const h2 = ups[c].filter((q) => !isStep[q] && !KEEP.has(q) && String(raw[q])[0] === '=' && ups[q].every((x) => isStep[x])); if (h2.length === 2 && !groups.some((g) => h2.every((q) => g.includes(q)))) {
      const st = steps.filter((R) => R !== want && isNum(worlds[0].m[R]) && worlds[0].m[R] !== 0).slice(0, 18), was = h2.map((q) => at(worlds[0].S, q)), hits = [], far = (u, v) => (u * v > 0 ? Math.abs(Math.log(u / v)) : 9);
      for (const R of st) for (const T of st) { if (R === T || late()) continue; const u = worlds[0].m[R], v = worlds[0].m[T]; if (same(at(new SheetModel({ ...raw, [h2[0]]: lit(u), [h2[1]]: lit(v) }), ansRef), worlds[0].m[want]) && right({ [h2[0]]: R, [h2[1]]: T })) hits.push({ R, T, d: far(was[0], u) + far(was[1], v) }); }
      hits.sort((x, y) => x.d - y.d); for (const h of hits) { const r = finish([[h2[0], h.R], [h2[1], h.T]]); if (r) return { ...r, two: true, first: true }; }
    }
    for (const R of c === ansRef ? [want, ...steps.filter((x) => x !== want)] : steps) { if (c === ansRef && R !== want && !ups[ansRef].length) { /* still try: a later cell cannot follow */ } if (right({ [c]: R })) { const r = asGroup(c, R) || finish([[c, R]]); if (r) { if (r.weak || firmFix({ raw, data, ref, ai, ansRef, set: r.set }) === false) { third = third || r; continue; } if (spoils(r, c, R)) { second = second || withHelpers(prune({ ...r, first })); continue; } return withHelpers(prune({ ...r, first })); } } }
    const g = groups.find((q) => q.includes(c)); if (!g || g[0] !== c && (round === 2 || bad.some((b) => g.includes(b) && order.indexOf(b) < order.indexOf(c)))) continue;
    for (const mr of mRuns) for (let o = 0; o + g.length <= mr.length; o++) { const over = {}; g.forEach((q, i) => { over[q] = mr[o + i]; }); if (right(over)) { const r = asGroup(g[0], mr[o]) || finish(g.map((q, i) => [q, mr[o + i]])); if (r) return prune({ ...r, group: g, first }); } }
  }
  if (second) return second;
  // two mistakes in two cells
  const few = bad.filter((c) => ups[c].length <= 12).slice(0, 7), mine = steps.length <= 18 ? steps : steps.filter((R) => chainOf({ ...data, ...ref.cells }, want).includes(R)).slice(0, 18);
  for (let i = 0; i < few.length; i++) for (let j = i + 1; j < few.length; j++) for (const R of mine) for (const T of mine) {
    if (R === T) continue; if (late()) return second || third || lastTry();
    const w = worlds[0], S = new SheetModel({ ...w.r, [few[i]]: lit(w.m[R]), [few[j]]: lit(w.m[T]) });
    if ([[few[i], R], [few[j], T]].some(([c, X]) => c !== ansRef && same(-at(w.S, c), w.m[X]))) continue; // money paid with a minus is a choice, not a mistake
    if (!isNum(w.m[R]) || !isNum(w.m[T]) || !same(at(S, ansRef), w.m[want]) || !right({ [few[i]]: R, [few[j]]: T })) continue;
    const r = finish([[few[i], R], [few[j], T]]); if (r) return { ...r, two: true };
  }
  return third;
}

// the student's cells that show a step of the model now
function twins(raw, data, ref, ansRef) {
  const M = new SheetModel({ ...data, ...ref.cells }), S = new SheetModel(raw), rs = Object.keys(ref.cells);
  return chainOf(raw, ansRef).filter((c) => c !== ansRef && data[c] === undefined && String(raw[c])[0] === '=').map((c) => [c, rs.find((R) => { const v = at(S, c); return v !== 0 && same(v, at(M, R)); })]).filter(([, R]) => R);
}
// does a repair hold when the question's numbers move a lot? A repair that is right only by luck (two numbers that lie
// close together, the larger of two prices) fails here. null = no fair test
export function sturdy({ raw, data, ref, ai, ansRef, set, step = null, fair = false }) {
  try {
    if (!ref || Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
    const want = step || ref.answers[ai], yr = Math.floor(new SheetModel({ ...data, ...ref.cells }).value(want)), years = Object.values(ref.cells).some((f) => /^=IF\([^,]*,\s*IF\(/i.test(f)); let n = 0;
    for (const q of [101, 211, 307, 401, 503, 601, 701, 809]) {
      const d = wide(data, q * 7919), m = at(new SheetModel({ ...d, ...ref.cells }), want); if (!isNum(m) || (years && Math.floor(m) !== yr)) continue;
      if (fair && twins(raw, data, ref, ansRef).some(([c, R]) => !(c in set) && !same(at(new SheetModel({ ...raw, ...d }), c), at(new SheetModel({ ...d, ...ref.cells }), R)))) continue; // a loss year: the student's right cells do not follow there (no tax on a loss)
      n++; if (!same(at(new SheetModel({ ...raw, ...set, ...d }), ansRef), m)) return false;
    }
    return n ? true : null;
  } catch (_) { return null; }
}

// A formula was copied down or to the right without $ signs: one cell in it had to stay, but it moved along.
// Returns { from, cells, set, locked: [{ was, stay, now }], full }. full = with the $ signs the whole answer is right.
export function copySlip({ raw, data, ref, ai, ansRef }) {
  if (!ref || !ref.answers || !ref.answers[ai] || !ansRef || Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
  const t0 = clock(), isF = (c) => data[c] === undefined && String(raw[c] ?? '')[0] === '=', near = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr);
  const chain = chainOf(raw, ansRef).filter(isF); if (!chain.length || chain.length > 60) return null;
  const worlds = [data, moved(data, 7), moved(data, 29)].map((d) => ({ d, M: new SheetModel({ ...d, ...ref.cells }) })), steps = Object.keys(ref.cells), want = ref.answers[ai];
  const goal = at(worlds[0].M, want), S0 = new SheetModel(raw), seen = new Set();
  let half = null; const same0 = new Map(); // the same cell slipped in two columns
  const ONE = /\$?[A-Z]\$?\d{1,3}(?::\$?[A-Z]\$?\d{1,3})?(?![\d(])/g, cut = (c) => { const f = String(raw[c]).replace(/\s/g, ''); return { f, t: f.match(ONE) || [], p: f.split(ONE) }; }, mvT = (t, dc, dr) => t.split(':').map((x) => shift(x, dc, dr)).join(':'), bareT = (t) => t.replace(/\$/g, '');
  // y is x filled one cell further: every cell in it moved along (or was kept), and a typed year may count along (^1, ^2, ^3)
  const next = (x, y, vc, vr) => {
    if (!isF(x) || !isF(y)) return null; const u = cut(x), w = cut(y); if (u.t.length !== w.t.length || !u.t.length) return null;
    if (!u.p.every((q, i) => q === w.p[i] || (() => { const m = q.match(/\d+/g) || [], n = w.p[i].match(/\d+/g) || []; return q.replace(/\d+/g, '#') === w.p[i].replace(/\d+/g, '#') && m.every((v, j) => Math.abs(+n[j] - +v) <= 1); })())) return null;
    const k = u.t.map((t, i) => (bareT(w.t[i]) === bareT(mvT(t, vc, vr)) ? (bareT(t) === bareT(w.t[i]) ? '=' : '>') : bareT(t) === bareT(w.t[i]) ? '=' : '')); return k.includes('') || !k.includes('>') ? null : k.join('');
  };
  for (const c of chain) for (const [dc, dr, vc, vr] of [[0, 1, 0, 1], [1, 0, 1, 0], [0, 1, 1, 0], [1, 0, 0, 1]]) {
    const slid = dc !== vc; let s = c, k = null;
    const step = (x, y) => { if (x.charCodeAt(0) < 65 || +x.slice(1) < 1) return false; const q = next(x, y, vc, vr); if (!q || (k && q !== k)) return false; if (slid && q.includes('=')) return false; k = q; return true; };
    while (step(near(s, -dc, -dr), s)) s = near(s, -dc, -dr);
    const run = [s]; while (step(run[run.length - 1], near(run[run.length - 1], dc, dr))) run.push(near(run[run.length - 1], dc, dr));
    const id = s + dc + vc; if (run.length < 2 || seen.has(id)) continue; seen.add(id);
    const cs = Object.fromEntries(run.map((q) => [q, cut(q)])), f0 = cs[s].f, mov = cs[s].t.map((t, i) => (k[i] === '>' ? i : -1)).filter((i) => i >= 0), toks = [...new Set(mov.map((i) => cs[s].t[i]))]; if (!toks.length || toks.length > 8) continue;
    const ops = (f0.slice(1).match(/[-+*/^(,]/g) || []).length, few = toks.length <= 6;
    const subsets = few ? toks.map((t) => [t]).concat(toks.length > 2 ? toks.flatMap((t, i) => toks.slice(i + 1).map((u) => [t, u])) : []) : [], rowOf = (t) => bareT(t).split(':').map((x) => (vr ? x.slice(1) : x[0])).join(':');
    // a whole row of weights that slid down
    [...new Set(toks.map(rowOf))].forEach((r) => { const g = toks.filter((t) => rowOf(t) === r); if (g.length > 2 && g.length < toks.length) subsets.push(g); });
    // the first cell of the run may have moved already: the cell before it holds the formula that was copied
    const p = near(s, -dc, -dr), prior = !slid && isF(p) ? cut(p) : null; if (prior && few) toks.forEach((t) => { const b = mvT(t, -vc, -vr); if (prior.t.some((x) => bareT(x) === bareT(b))) subsets.push([t, null]); });
    for (const lock0 of subsets) {
      if (clock() - t0 > 150) return half;
      const back = lock0[1] === null, lock = back ? [lock0[0]] : lock0, stay = (t) => bareT(back ? mvT(t, -vc, -vr) : t).split(':').map((x) => `$${x[0]}$${x.slice(1)}`).join(':'), who = back ? run : run.slice(1);
      const pos = mov.filter((i) => lock.includes(cs[s].t[i])); const all = pos.length === mov.length; // nothing left that moves: a copied column only when the cell ran into empty cells
      const build = (q) => { const u = cs[q]; return u.p.map((x, i) => x + (i < u.t.length ? (pos.includes(i) ? stay(cs[s].t[i]) : u.t[i]) : '')).join(''); }, set = Object.fromEntries(who.map((q) => [q, build(q)]));
      const now = (t, q) => bareT(cs[q].t[mov.find((i) => cs[s].t[i] === t)]);
      const A = new SheetModel({ ...raw, ...set }), bad = who.filter((q) => { const u = at(S0, q), w = at(A, q); return !same(u, w) && (isNum(u) || isNum(w)); });
      const none = (q) => lock.every((t) => t.includes(':') || !isNum(at(S0, now(t, q)))), blank = bad.length > 0 && (none(bad[0]) || none(bad[bad.length - 1])); if ((ops < 2 || slid || all) && !blank) continue; if (all && (slid || back || lock.some((t) => t.includes(':')))) continue;
      if (!who.some((q) => chain.includes(q))) continue;
      const lockedAt = (q) => lock.map((t) => ({ was: bareT(back ? mvT(t, -vc, -vr) : t), stay: stay(t), now: now(t, q) }));
      const out = { from: back ? p : s, cells: who, bad, set, first: back ? null : build(s), lockedAt, locked: lockedAt(bad[0] || who[0]), dir: dr ? 'down' : 'to the right', slid: slid ? (vc ? 'column' : 'row') : '', blank };
      if (bad.length && same(at(A, ansRef), goal)) { if (sturdy({ raw, data, ref, ai, ansRef, set }) !== false && worlds.every((w) => { const g = at(w.M, want); return !isNum(g) || same(at(new SheetModel({ ...raw, ...set, ...w.d }), ansRef), g); })) return { ...out, full: true }; }
      if (lock.length === 1 && !back) { const y = out.locked[0].stay; if (!same0.has(y)) same0.set(y, []); same0.get(y).push(out); }
      if (!bad.length) continue;
      // not the whole story, but now every copied cell shows a step of the model
      const fits = (over, q) => steps.some((R) => worlds.every((w) => same(at(new SheetModel({ ...raw, ...over, ...w.d }), q), at(w.M, R)) && at(w.M, R) !== 0));
      // the year number next to each row has to move along
      if (lock.some((t) => /^\$?A\$?\d+$/.test(t) && run.every((q) => { const x = now(t, q); return data[x] !== undefined && isNum(at(S0, x)); }))) continue;
      if (!half && !run.every((q) => [0, 1].includes(at(A, q))) && run.every((q) => fits(set, q)) && bad.every((q) => !fits({}, q))) half = { ...out, full: false };
    }
  }
  for (const l of same0.values()) {
    if (l.length < 2 || l.length > 5 || new Set(l.map((x) => x.from + x.dir)).size !== l.length) continue;
    const set = Object.assign({}, ...l.map((x) => x.set)); if (!same(at(new SheetModel({ ...raw, ...set }), ansRef), goal) || sturdy({ raw, data, ref, ai, ansRef, set }) === false) continue;
    if (worlds.every((w) => { const g = at(w.M, want); return !isNum(g) || same(at(new SheetModel({ ...raw, ...set, ...w.d }), ansRef), g); })) { const f = l.find((x) => x.bad.length) || l[0]; return { ...f, set, bad: [...new Set([...l.flatMap((x) => x.bad), ...l.flatMap((x) => x.cells)])], full: true }; }
  }
  return half;
}

// Numbers of the question typed into a formula (=92000-52000) are read as the cells they come from, and a typed number that is
// exactly right counts as the step it shows. A right number is no mistake, and now it also moves along in the tests.
export function untype({ raw, data, ref, ansRef }) {
  if (!ansRef || Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
  const D = new SheetModel(data), vals = Object.keys(data).map((c) => [c, at(D, c)]).filter(([, v]) => isNum(v)), set = {}, tight = (u, v) => Math.abs(u - v) <= 1e-12 * Math.max(1e-6, Math.abs(v));
  const cells = chainOf(raw, ansRef).filter((c) => data[c] === undefined);
  const kids = (q, f) => (q.k === 'bin' ? { ...q, l: f(q.l), r: f(q.r) } : q.k === 'neg' ? { ...q, e: f(q.e) } : q.k === 'fn' ? { ...q, args: q.args.map(f) } : q);
  for (const c of cells) {
    const r = String(raw[c]); if (r[0] !== '=') continue;
    const bare = !/[A-Z]\$?\d/.test(r), t = ast(r); if (!t) continue; let n = 0;
    const go = (q) => {
      const v = q.k === 'num' ? q.v : q.k === 'pct' && q.e.k === 'num' ? q.e.v / 100 : NaN;
      if (isNum(v)) { const m = vals.filter(([, w]) => tight(w, v)); if (m.length === 1 && v !== 0 && ![1, 2, 12, 100, 365].includes(v) && (bare || !Number.isInteger(v) || Math.abs(v) > 12)) { n++; return { k: 'ref', v: m[0][0] }; } return q; }
      // -600000 or (-2%): the question holds the minus number itself
      if (q.k === 'neg' && (q.e.k === 'num' || (q.e.k === 'pct' && q.e.e.k === 'num'))) { const w0 = -(q.e.k === 'num' ? q.e.v : q.e.e.v / 100), m = vals.filter(([, w]) => tight(w, w0)); if (m.length === 1 && ![0, 1, 2, 12, 100, 365].includes(-w0) && !vals.some(([, w]) => tight(w, -w0)) && (bare || !Number.isInteger(w0) || w0 < -12)) { n++; return { k: 'ref', v: m[0][0] }; } }
      return kids(q, go);
    };
    const t2 = go(t); let left = 0; (function walk(q) { if (q.k === 'num' && (!Number.isInteger(q.v) || Math.abs(q.v) > 12) && ![100, 365].includes(q.v)) left++; (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || q.k === 'pct' ? [q.e] : q.k === 'fn' ? q.args : []).forEach(walk); })(t2);
    if (n && !left) set[c] = '=' + ser(t2); // another number that is not from the question: leave the whole formula as typed
  }
  if (ref) {
    const M = new SheetModel({ ...data, ...ref.cells }), S = new SheetModel({ ...raw, ...set }), steps = Object.keys(ref.cells);
    for (const c of cells) {
      if (c === ansRef || set[c] || /[A-Z]\$?\d/.test(String(raw[c]))) continue; const v = at(S, c); if (!isNum(v) || (Number.isInteger(v) && Math.abs(v) < 100) || (String(raw[c])[0] !== '=' && String(+Math.abs(v).toPrecision(12)).replace(/^0\.0*|\.|0+$/g, '').length < 4) || vals.some(([, w]) => tight(w, v))) continue;
      const R = steps.find((x) => same(at(M, x), v)); if (!R) continue;
      let f = mapFormula(ref, data, { ...raw, ...set }, R, c);
      // two steps show this number today (both shares are 0.5): take the one that makes the later cells of the student right when the numbers move
      const same2 = steps.filter((x) => x !== R && same(at(M, x), v)).slice(0, 5); if (f && same2.length) { const LW = allMoved(data).slice(-2).map((d) => { const m = new SheetModel({ ...data, ...ref.cells, ...d }); return [d, steps.map((x) => at(m, x)).filter(isNum)]; }), fit = (g) => LW.reduce((n, [d, ms]) => { const X = new SheetModel({ ...raw, ...set, ...d, [c]: g }); return n + cells.filter((q) => q !== c && ms.some((m) => m !== 0 && same(at(X, q), m))).length; }, 0); let b = fit(f); for (const x of same2) { const g = mapFormula(ref, data, { ...raw, ...set }, x, c), k = g ? fit(g) : -1; if (k > b) { b = k; f = g; } } }
      if (f && same(at(new SheetModel({ ...raw, ...set, [c]: f }), c), v)) set[c] = f;
    }
  }
  const ks = Object.keys(set); if (!ks.length) return null;
  const A = new SheetModel(raw), B = new SheetModel({ ...raw, ...set });
  return ks.every((c) => same(at(A, c), at(B, c))) ? set : null;
}

// does this change spoil another cell that shows a right step now?
export function spoilsRight({ raw, data, ref, set }) {
  try {
    const M = new SheetModel({ ...data, ...ref.cells }), ms = Object.keys(ref.cells).map((R) => at(M, R)).filter((v) => isNum(v) && v !== 0), ok = (v) => ms.some((m) => same(v, m)), S0 = new SheetModel(raw), S1 = new SheetModel({ ...raw, ...set });
    return Object.keys(raw).filter((q) => data[q] === undefined && !(q in set) && String(raw[q])[0] === '=').slice(0, 40).some((q) => ok(at(S0, q)) && !ok(at(S1, q)));
  } catch (_) { return false; }
}

// the right formula replaces a helper cell by something else: then the mistake may sit in that helper cell.
// Returns { cell, raw } when changing only the helper gives the right answer, also with other numbers.
export function moveUp({ raw, data, ref, ai, ansRef, cell, good, isStep }) {
  const o = ast(String(raw[cell])), n = ast(String(good)); if (!o || !n) return null;
  const kids = (q) => (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || q.k === 'pct' ? [q.e] : q.k === 'fn' ? q.args : []);
  const cells = new Set(), inNew = new Set(); const walk = (q, f) => { f(q); kids(q).forEach((x) => walk(x, f)); };
  const refsIn = (f, into) => { const t = String(f).replace(/\$/g, ''); (t.match(/[A-Z]\d{1,3}(?![\d(])/g) || []).forEach((r) => into.add(r)); (t.match(/([A-Z])(\d+):\1(\d+)/g) || []).forEach((m) => { const [, c, a, b] = m.match(/([A-Z])(\d+):[A-Z](\d+)/); for (let i = +a; i <= +b; i++) into.add(c + i); }); };
  refsIn(raw[cell], cells); refsIn(good, inNew);
  const parts = new Set(); walk(n, (q) => { if (q.k !== 'num') { if (q !== n) parts.add(ser(q)); if (q.k === 'neg' && q.e.k === 'bin') parts.add(ser({ k: 'neg', e: q.e.l })); if (q.k === 'fn') parts.add(ser({ k: 'neg', e: q })); } });
  let best = null;
  const t0 = clock(), S0 = new SheetModel(raw), M0 = new SheetModel({ ...data, ...ref.cells }), ms = Object.keys(ref.cells).map((R) => at(M0, R)).filter((v) => isNum(v) && v !== 0), stepV = (v) => ms.some((m) => same(v, m)), rightNow = Object.keys(raw).filter((q) => data[q] === undefined && String(raw[q])[0] === '=').slice(0, 40).filter((q) => stepV(at(S0, q)));
  const spoils = (set) => { const S1 = new SheetModel({ ...raw, ...set }); return rightNow.some((q) => !(q in set) && !stepV(at(S1, q))); };
  for (const h of cells) {
    if (clock() - t0 > 300) break;
    if (data[h] !== undefined || KEEP.has(h) || inNew.has(h) || String(raw[h] || '')[0] !== '=') continue;
    for (const p of parts) {
      const f = `=${p}`; if (f.replace(/\$/g, '') === String(raw[h]).replace(/[\s$]/g, '')) continue;
      if (isStep && ref.answers.includes(isStep[h]) && /^=-?[A-Z]\d+$/.test(f)) continue; // a right answer of its own: only the wrong cell was used
      const s = steps2(raw[h], f); if (s.d > 0 && s.rel <= (isStep && isStep[h] ? 0.67 : 0.7) && (!best || s.rel < best.rel)) { const need = new Set(); refsIn(f, need); if ([...need].some((r) => r === h || chainOf({ ...raw }, r).includes(h))) continue; if (sturdy({ raw, data, ref, ai, ansRef, set: { [h]: f } }) === true && !spoils({ [h]: f }) && (/[A-Z]\$?\d/.test(String(raw[h])) || !same(at(new SheetModel({ ...raw, [h]: f }), h), at(M0, ref.answers[ai])))) best = { cell: h, raw: f, rel: s.rel }; }
    }
  }
  if (!best) return null;
  const m = new SheetModel({ ...data, ...ref.cells }), v = at(new SheetModel({ ...raw, [best.cell]: best.raw }), best.cell); // which model step is that?
  return { ...best, step: Object.keys(ref.cells).find((c) => isNum(at(m, c)) && same(at(m, c), v)) || null };
}

// $ signs for a formula that is filled down (or to the right). list = [[cell, formula], ...], every formula written for its own
// cell. A part that is the same in every row gets $ signs, a part that moves along stays as it is.
// Returns the formulas with $, or null when the rows do not follow one pattern (then it cannot be filled).
const REFS = /\$?[A-Z]\$?\d{1,3}(?![\d(])/g;
export function lockRows(list) {
  if (list.length < 2) return null;
  const [c0, f0] = list[0], p0 = String(f0).split(REFS), r0 = String(f0).match(REFS) || [], bare = (x) => x.replace(/\$/g, ''); if (!r0.length) return null;
  const kind = r0.map(() => null);
  for (const [c, f] of list.slice(1)) {
    const p = String(f).split(REFS), r = String(f).match(REFS) || [], dc = c.charCodeAt(0) - c0.charCodeAt(0), dr = +c.slice(1) - +c0.slice(1);
    if (r.length !== r0.length || p.some((x, i) => x.replace(/\s/g, '') !== p0[i].replace(/\s/g, ''))) return null;
    for (let i = 0; i < r.length; i++) {
      const a = bare(r0[i]), b = bare(r[i]), k = a === b ? 'stay' : b === shift(a, dc, dr) ? 'move' : null;
      if (!k || (kind[i] && kind[i] !== k)) return null; kind[i] = k;
    }
  }
  const put = (f) => { let i = -1; return String(f).replace(REFS, (x) => { i++; const b = bare(x); return kind[i] === 'stay' ? `$${b[0]}$${b.slice(1)}` : b; }); };
  return Object.fromEntries(list.map(([c, f]) => [c, put(f)]));
}
// the cells right above, below, left or right of a cell that hold the same formula (filled down or to the right)
export function rowMates(raw, data, cell) {
  const near = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr), isF = (c) => data[c] === undefined && String(raw[c] ?? '')[0] === '=' && /[A-Z]\$?\d/.test(raw[c]);
  for (const [dc, dr] of [[0, 1], [1, 0]]) { const out = []; for (const s of [-1, 1]) for (let c = near(cell, dc * s, dr * s); isF(c) && c[0] >= 'A' && +c.slice(1) > 0 && shape(raw[c], c) === shape(raw[cell], cell); c = near(c, dc * s, dr * s)) out.push(c); if (out.length) return out; }
  return [];
}

// the same, one list per direction; loose = also cells filled in by hand (=B2*(C2-D1) and =B3*(C3-D1))
const matesBoth = (raw, data, cell, loose) => {
  const near = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr), out = [];
  const isF = (c) => c[0] >= 'A' && +c.slice(1) > 0 && data[c] === undefined && String(raw[c] ?? '')[0] === '=' && /[A-Z]\$?\d/.test(raw[c]);
  const eq = (c) => (loose ? alike(raw[cell], cell, raw[c], c) || alikeT(raw[cell], cell, raw[c], c) : shape(raw[c], c) === shape(raw[cell], cell));
  for (const [dc, dr] of [[0, 1], [1, 0]]) { const l = []; for (const s of [-1, 1]) for (let c = near(cell, dc * s, dr * s); isF(c) && eq(c); c = near(c, dc * s, dr * s)) l.push(c); if (l.length) out.push(l); }
  return out;
};

// ONE small change in ONE helper cell (another cell, another sign, a range one row longer, no ROUND, times 1 minus tax)
// that puts the answer right, also with very different numbers. A row of helper cells with the same formula changes together.
// Returns { cell, raw, set, cost } or null. only = try the changes in this cell (is it as easy to repair there?)
// every power in a sum one lower or one higher: =B4*(1+B2)^4+B5*(1+B2)^3 where ^3 and ^2 belong. null when there are not two such powers
export const powShift = (t, k) => { let n = 0, low = false; const go = (q) => { if (q.k === 'bin' && q.op === '*' && q.r.k === 'bin' && q.r.op === '^' && q.r.r.k === 'num' && q.r.r.v + k === 0) { n++; return go(q.l); } if (q.k === 'bin' && q.op === '^' && q.r.k === 'num' && Number.isInteger(q.r.v)) { const v = q.r.v + k; if (v < 1) low = true; n++; return v === 1 ? q.l : { ...q, r: { k: 'num', v } }; } return q.k === 'bin' ? { ...q, l: go(q.l), r: go(q.r) } : q.k === 'neg' ? { ...q, e: go(q.e) } : q; }; const g = t && t.k === 'bin' && '+-'.includes(t.op) ? go(t) : null; return g && n > 1 && !low ? g : null; };
export function helperSlip({ raw, data, ref, ai, ansRef, only = null, isStep = null, budgetMs = 350 }) {
  if (!ref || !ref.answers || !ref.answers[ai] || !ansRef || Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
  const t0 = clock(), want = ref.answers[ai], tv = (S, c) => { try { return S.value(c); } catch (_) { return NaN; } }, base = { ...data, ...ref.cells };
  const chain = chainOf(raw, ansRef).filter((c) => data[c] === undefined && String(raw[c] ?? '')[0] === '='); if (chain.length > 45) return null;
  const ds = [moved(data, 7), moved(data, 29), ...[101, 211, 307].map((q) => wide(data, q * 7919)), ...[401, 503, 601].map((q) => wideAll(data, q * 7919))].map((d) => { const o = { ...d }; Object.keys(o).forEach((c) => { const v = Number(data[c]); if (v > 0 && v < 1 && Number(o[c]) >= 1) o[c] = String(+(1 - (1 - v) * 0.8).toPrecision(8)); }); return o; }), goals = ds.map((d) => tv(new Trial({ ...base, ...d }), want)), goal = tv(new Trial(base), want); if (!isNum(goal)) return null;
  const isF1 = (c) => data[c] === undefined && String(raw[c] ?? '')[0] === '=', M0 = new Trial(base), M1 = new Trial({ ...base, ...ds[0] }), R0 = new Trial(raw), R1 = new Trial({ ...raw, ...ds[0] });
  // every number that the model solution works out on the way, also inside its formulas
  const kidsOf = (n) => (n.k === 'bin' ? [n.l, n.r] : n.k === 'neg' || n.k === 'pct' ? [n.e] : n.k === 'fn' ? n.args : []), subs = [], consts = new Set();
  chainOf(base, want).filter((c) => ref.cells[c] !== undefined).forEach((c) => { const t = ast(String(ref.cells[c])); if (!t) return; (function go(n) { if (n.k === 'num') { if (n.v > 1 && n.v <= 1000 && Number.isInteger(n.v)) consts.add(n.v); return; } if (subs.length < 160 && (n.k === 'bin' || n.k === 'fn')) { try { const f = `=${ser(n)}`, u = tv(new Trial({ ...base, Z199: f }), 'Z199'), v = tv(new Trial({ ...base, ...ds[0], Z199: f }), 'Z199'); if (isNum(u) && isNum(v)) subs.push([u, v]); } catch (_) {} } kidsOf(n).forEach(go); })(t); });
  const inModel = (u, v) => subs.some(([p, q]) => (same(u, p) && same(v, q)));
  const steps = Object.keys(ref.cells), shows = (c) => { const u = tv(R0, c), v = tv(R1, c); return steps.some((R) => same(u, tv(M0, R)) && same(v, tv(M1, R)) && u !== 0); };
  const cand = (only ? [only] : chain.filter((c) => c !== ansRef && !KEEP.has(c) && !(isStep && isStep[c]) && !shows(c))).filter((c, i, l) => { const m = matesBoth(raw, data, c).flat(); if (only) return true; if (m.length && [c, ...m].every((x) => { const u = tv(R0, x), v = tv(R1, x); return steps.some((R) => same(u, tv(M0, R)) && same(v, tv(M1, R))); })) return false; return !m.some((x) => l.indexOf(x) >= 0 && l.indexOf(x) < i); }).slice(0, 12); if (!cand.length) return null;
  const nums = Object.keys(data).filter((c) => isNum(tv(R0, c))).slice(0, 30), N = (v) => ({ k: 'num', v }), RF = (v) => ({ k: 'ref', v }), Bn = (op, l, r) => ({ k: 'bin', op, l, r }), good = [], bare = (x) => x.replace(/\$/g, '');
  const kept = Object.keys(raw).filter((c) => isF1(c) && shows(c));
  const fine = (set) => { if (!same(tv(new Trial({ ...raw, ...set }), ansRef), goal)) return false; let n = 0; for (let i = 0; i < ds.length; i++) { if (!isNum(goals[i])) continue; n++; if (!same(tv(new Trial({ ...raw, ...set, ...ds[i] }), ansRef), goals[i])) return false; } if (n < 3) return false; const A = new Trial({ ...raw, ...set }); return kept.every((c) => c in set || same(tv(A, c), tv(R0, c)) || steps.some((R) => same(tv(A, c), tv(M0, R)))); };
  const plans = [];
  for (const h of cand) {
    const t = ast(String(raw[h])); if (!t) continue; const below = new Set(Object.keys(raw).filter((c) => isF1(c) && (c === h || chainOf(raw, c).includes(h)))), pool = nums.concat(Object.keys(raw).filter((c) => isF1(c) && !below.has(c) && isNum(tv(R0, c))).slice(0, 14)), dirs = matesBoth(raw, data, h), mates = dirs.flat(), byHand = mates.length ? [] : matesBoth(raw, data, h, true)[0] || [];
    const has = new Set((bare(String(raw[h])).match(/[A-Z]\d{1,3}(?![\d(])/g) || []));
    const add = (n, path, nn, cost, sw = null, mk = null) => plans.push({ h, t, path, nn, mk, dirs, byHand, cost: cost + (nn.k === 'ref' && has.has(nn.v) ? 0.3 : 0), mates, sw });
    nodes(t).forEach(({ n, path }) => {
      if (n.k === 'ref') pool.forEach((y) => { if (y !== bare(n.v)) add(n, path, RF(y), 1, [bare(n.v), y]); });
      if (n.k === 'num' && [...consts].some((v) => v !== n.v)) [...consts].filter((v) => v !== n.v).forEach((v) => add(n, path, N(v), 1.6));
      if (n.k === 'bin') { if ('+-*/'.includes(n.op)) '+-*/'.split('').filter((o) => o !== n.op).forEach((o) => add(n, path, { ...n, op: o }, 1, null, (q) => ({ ...q, op: o }))); if ('+-*/^'.includes(n.op)) { add(n, path, n.l, 1, null, (q) => q.l); add(n, path, n.r, 1, null, (q) => q.r); } if (n.op === '-' && n.l.k === 'num' && n.l.v === 1) add(n, path, Bn('/', N(1), Bn('+', N(1), n.r)), 1.5); if (n.op === '-' || n.op === '/') add(n, path, { ...n, l: n.r, r: n.l }, 1.1); if (n.op === '-' && consts.has(2) && path.length) add(n, path, Bn('^', n, N(2)), 1.2, null, (q) => Bn('^', q, N(2))); if (n.op === '^' && n.l.k === 'bin' && n.l.op === '*') { add(n, path, Bn('*', n.l.l, Bn('^', n.l.r, n.r)), 0.8, null, (q) => Bn('*', q.l.l, Bn('^', q.l.r, q.r))); add(n, path, Bn('*', n.l.r, Bn('^', n.l.l, n.r)), 0.8, null, (q) => Bn('*', q.l.r, Bn('^', q.l.l, q.r))); } }
      if (path.length === 0) [-1, 1].forEach((k) => { const g = powShift(n, k); if (g) add(n, path, g, 0.6); });
      if (n.k === 'fn') { if (n.name === 'ABS' && n.args.length === 1) add(n, path, n.args[0], 0.3); if (/^ROUND/.test(n.name)) add(n, path, n.args[0], 0.3, null, (q) => q.args[0]); if (['MIN', 'MAX', 'SUM', 'AVERAGE'].includes(n.name)) (n.args.length > 1 && /^M/.test(n.name) ? ['MIN', 'MAX'] : ['MIN', 'MAX', 'SUM', 'AVERAGE']).filter((x) => x !== n.name).forEach((x) => add(n, path, { ...n, name: x }, 1)); if (['MIN', 'MAX', 'SUM', 'AVERAGE'].includes(n.name) && n.args.length === 1 && n.args[0].k === 'range') nums.forEach((y) => add(n, path, { ...n, args: [RF(y), n.args[0]] }, n.name === 'AVERAGE' ? 0.8 : 1.5)); }
      if (n.k === 'range') { const a = bare(n.a), b = bare(n.b), v = a[0] === b[0]; for (const [i, j] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { const g = (c, k) => (v ? c[0] + (+c.slice(1) + k) : String.fromCharCode(c.charCodeAt(0) + k) + c.slice(1)), a2 = g(a, i), b2 = g(b, j); if (+a2.slice(1) > 0 && a2 !== a && isNum(tv(R0, a2)) || b2 !== b && isNum(tv(R0, b2))) add(n, path, { ...n, a: a2, b: b2 }, 1); } }
      if (n.k === 'ref' || n.k === 'bin' || n.k === 'fn') {
        if (n.k !== 'bin' || path.length === 0) { [...consts].forEach((v) => { add(n, path, Bn('/', n, N(v)), 1.5); add(n, path, Bn('*', n, N(v)), 1.5); }); if (path.length === 0 && n.k === 'bin' && n.op === '-') add(n, path, { k: 'fn', name: 'MAX', args: [n, N(0)] }, 1.2, null, (q) => ({ k: 'fn', name: 'MAX', args: [q, N(0)] })); add(n, path, Bn('-', N(1), n), 1.4); add(n, path, Bn('+', N(1), n), 1.4); }
        if (n.k === 'ref' || path.length === 0) pool.forEach((y) => { if (n.k === 'ref' && bare(n.v) === y) return; ['*', '/', '-', '+'].forEach((o) => add(n, path, Bn(o, n, RF(y)), 1.5)); if (nums.includes(y)) { const w = Math.abs(tv(R0, y)); if (w < 1) { add(n, path, Bn('*', n, Bn('-', N(1), RF(y))), 1.7); add(n, path, Bn('*', n, Bn('+', N(1), RF(y))), only ? 1.2 : 1.7); } } });
      }
    });
  }
  // divided by the boxes here and multiplied by the boxes again one cell later: that only patches the number
  const undo = (p) => { const n = p.nn; if (n.k !== 'bin' || !'*/'.includes(n.op)) return false; if (n.r.k === 'bin' && n.r.op === '+' && n.r.l.k === 'num' && n.r.r.k === 'ref') { const y = bare(n.r.r.v); return chain.some((c) => c !== p.h && chainOf(raw, c).includes(p.h) && chainOf(raw, c).some((q) => q !== p.h && !chainOf(raw, p.h).includes(q) && new RegExp(`(?:^|[^A-Z])${y}(?!\\d)`).test(bare(String(raw[q]))) || new RegExp(`(?:^|[^A-Z])${y}(?!\\d)`).test(bare(String(raw[c]))))); } if (n.r.k !== 'ref') return false; const y = bare(n.r.v), e = n.op === '/' ? `(\\*${y}(?!\\d)|(?:^|[^A-Z])${y}\\*)` : `/${y}(?!\\d)`, re = new RegExp(e); return chain.some((c) => c !== p.h && chainOf(raw, c).includes(p.h) && re.test(bare(String(raw[c])).replace(/\s/g, ''))); };
  plans.sort((x, y) => x.cost - y.cost); const tried = new Set();
  for (const p of plans) {
    if (clock() - t0 > budgetMs || (good.length && p.cost > good[0].cost + 1)) break;
    if (undo(p)) continue; let f; try { f = '=' + ser(put(p.t, p.path, p.nn)); } catch (_) { continue; } const sets = p.mates.length && !only ? [] : [{ [p.h]: f }];
    const grow = (list) => {
      const cols = (c) => [c.charCodeAt(0) - p.h.charCodeAt(0), +c.slice(1) - +p.h.slice(1)];
      const each = (mk) => { const o = { [p.h]: f }; for (const c of list) { const t = ast(String(raw[c])); if (!t) return null; try { o[c] = '=' + ser(put(t, p.path, mk(c, t))); } catch (_) { return null; } } return o; };
      const node = (t, path) => path.reduce((q, k) => (q == null ? q : q.k === 'fn' ? q.args[k] : q[k]), t);
      if (p.mk) { sets.push(each((c, t) => p.mk(node(t, p.path)))); return; }
      if (p.sw) sets.push(each(() => p.nn), each((c) => { const [a, b] = cols(c); return RF(shift(p.sw[1], a, b)); }));
      else { const was = new Set((String(raw[p.h]).match(/\$[A-Z]\$\d+/g) || []).map(bare)), k0 = swapAfter(ser(p.nn), 'A-Z$', '[A-Z]\\d{1,3}(?![\\d(])', (x) => (was.has(x) ? `$${x[0]}$${x.slice(1)}` : x)); // the formula tree has no $ signs
        sets.push(each((c) => { const [a, b] = cols(c), g = ast('=' + shift(k0, a, b)); return g; })); const fx = nums.filter((y) => !has0(p, y) && k0.includes(y)); if (fx.length) sets.push(each((c) => { const [a, b] = cols(c); return ast('=' + shift(swapAfter(k0, 'A-Z$', `${fx[0]}(?!\\d)`, (x) => `$${x[0]}$${x.slice(1)}`), a, b)); })); }
    };
    if (p.mates.length) p.dirs.filter((l) => l.length <= 30).forEach(grow); else if (p.mk && p.byHand.length && !only) grow(p.byHand);
    if (!p.mates.length && p.sw && !only) { const more = cand.filter((c) => c !== p.h && new RegExp(`(?:^|[^A-Z$])${p.sw[0]}(?!\\d)`).test(bare(String(raw[c])))); const all = (c) => swapAfter(bare(String(raw[c])), 'A-Z$', `${p.sw[0]}(?!\\d)`, p.sw[1]); if (!below2(raw, p.h, p.sw[1])) sets.push(Object.fromEntries([p.h, ...more].map((c) => [c, all(c)]))); }
    for (const set of sets) {
      if (!set || Object.values(set).some((x) => !x || x.includes('undefined'))) continue; const id = JSON.stringify(set); if (tried.has(id)) continue; tried.add(id);
      if (Object.keys(set).some((c) => { const r2 = { ...raw, ...set }; return (bare(set[c]).match(/[A-Z]\d{1,3}(?![\d(])/g) || []).some((x) => x === c || (isF1(x) && chainOf(r2, x).includes(c))); })) continue;
      const many = Object.values(set).map(bare); if (many.length > 1 && many.every((x) => x === many[0])) continue; // the same formula in every row: that only makes the sum or average come out
      if (!fine(set)) continue;
      { const y = bare(set[p.h]).slice(1); if (/^[A-Z]\d+$/.test(y) && isF1(y) && /[-+*/^(]/.test(String(raw[y]))) continue; } // only a copy of another cell of the student: then this cell was meant for something else
      const A = new Trial({ ...raw, ...set }), B = new Trial({ ...raw, ...set, ...ds[0] }), m = inModel(tv(A, p.h), tv(B, p.h)) || steps.some((R) => same(tv(A, p.h), tv(M0, R)) && same(tv(B, p.h), tv(M1, R)));
      const nxt = tv(new Trial({ ...raw, ...set, ...moved(data, 53, 1) }), ansRef), g2 = tv(new Trial({ ...base, ...moved(data, 53, 1) }), want), ints = !isNum(g2) || same(nxt, g2);
      const plain = Object.fromEntries(Object.entries(set).map(([c, x]) => [c, x.includes('$') ? x : tidy(swapAfter(x, '\\d.*/^', '1\\*(?=[A-Z(])', ''))])); if (!fine(plain)) Object.assign(plain, set);
      if (Object.keys(plain).length > 1) { const S7 = new Trial({ ...raw, ...ds[0] }), N7 = new Trial({ ...raw, ...plain, ...ds[0] }), off = Object.keys(plain).filter((c) => same(tv(S7, c), tv(N7, c))); if (off.length < Object.keys(plain).length) { const o2 = { ...plain }; off.forEach((c) => delete o2[c]); if (fine(o2)) off.forEach((c) => delete plain[c]); } }
      const c0 = plain[p.h] !== undefined ? p.h : Object.keys(plain)[0];
      if (/^=(MAX|MIN)\(/.test(plain[c0]) && Object.keys(plain).length === 1 && [{}, ...ds].every((d) => tv(new Trial({ ...raw, ...plain, ...d }), c0) === 0)) plain[c0] = '=0';
      good.push({ cell: c0, raw: plain[c0], set: plain, known: m, cost: p.cost + (m ? 0 : 0.8) + (ints ? 0 : 0.5) + (Object.keys(set).length > 1 ? 0.2 : p.mates.length ? 1 : 0), step: ([0, 1].includes(tv(A, c0)) ? null : steps.find((R) => same(tv(A, c0), tv(M0, R)) && same(tv(B, c0), tv(M1, R)))) || null }); good.sort((x, y) => x.cost - y.cost);
    }
  }
  return good.length ? { ...good[0], others: new Set(good.map((g) => g.cell)).size } : null;
}
const has0 = (p, y) => new RegExp(`(?:^|[^A-Z])${y[0]}${y.slice(1)}(?!\\d)`).test(ser(p.t).replace(/\$/g, ''));
const below2 = (raw, h, y) => chainOf(raw, y).includes(h);

// does a repair hold when ALL numbers of the question move a lot, also the small ones (75, 45)? null = no fair test
export function firmFix({ raw, data, ref, ai, ansRef, set }) {
  let n = 0; for (const q of [101, 211, 307, 401, 503, 601, 701, 809]) { const d = wideAll(data, q * 7919), m = at(new SheetModel({ ...data, ...ref.cells, ...d }), ref.answers[ai]); if (!isNum(m)) continue; n++; if (!same(at(new SheetModel({ ...raw, ...set, ...d }), ansRef), m)) return false; }
  return n ? true : null;
}

// Two small mistakes in two cells: one in a helper cell H, one in cell X that uses H. Each is one small change of the student's own
// formula. Only when both together give the right answer, also with other question numbers, and when one alone does not.
// extraX(H, f) gives more formulas for X (the step of the solution written with the repaired helper). Returns { H, fH, X, fX, cost } or null
export function pairRepair({ raw, data, ref, ai, ansRef, X, parts = [], extraX = null, extraH = null, budgetMs = 300 }) {
  try {
    if (Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
    let t0 = clock(); const W = [data, moved(data, 7), moved(data, 29), moved(data, 53, 1), wide(data, 101 * 7919), wideAll(data, 307 * 7919)], base = { ...data, ...ref.cells }, tv = (S, c) => { try { return S.value(c); } catch (_) { return NaN; } };
    const goal = W.map((d) => tv(new Trial({ ...base, ...d }), ref.answers[ai])); if (!isNum(goal[0])) return null;
    const isF = (c) => data[c] === undefined && String(raw[c] ?? '')[0] === '=', bare = (x) => String(x).replace(/\$/g, ''), S0 = new Trial(raw), N = (v) => ({ k: 'num', v }), RF = (v) => ({ k: 'ref', v }), Bn = (op, l, r) => ({ k: 'bin', op, l, r });
    const givens = Object.keys(data).filter((c) => isNum(tv(S0, c))).slice(0, 14);
    const edits = (c, top) => {
      const t = ast(String(raw[c])); if (!t) return []; const out = [], seen = new Set([bare(raw[c]).replace(/\s/g, '')]), below = (y) => y === c || chainOf(raw, y).includes(c), own = Object.keys(raw).filter((y) => isF(y) && !below(y) && isNum(tv(S0, y))).slice(0, 10);
      const add = (path, nn, cost) => { let f; try { f = '=' + ser(put(t, path, nn)); } catch (_) { return; } if (!seen.has(f) && !/[-+]\s*0(?![.\d])/.test(f)) { seen.add(f); out.push({ f, cost }); } };
      nodes(t).forEach(({ n, path }) => {
        if (n.k === 'ref') { givens.concat(own).forEach((y) => { if (y !== bare(n.v)) add(path, RF(y), 1); }); const v = tv(S0, bare(n.v)); if (v > 0 && v < 1) { add(path, Bn('-', N(1), n), 1.1); add(path, Bn('+', N(1), n), 1.1); } }
        if (n.k === 'num' || (n.k === 'pct' && n.e.k === 'num')) { const v = n.k === 'num' ? n.v : n.e.v / 100; givens.forEach((y) => { const g = tv(S0, y); if (Math.abs(g * 100 - v) < 1e-9 || Math.abs(g - v * 100) < 1e-9) add(path, RF(y), 0.4); }); if (v === 1) add(path, N(0), 0.8);
          // a typed number that is close to a number of the question (7% for 6.5%), or one year off
          if (![0, 1, 2, 12, 100].includes(v)) givens.forEach((y) => { const g = tv(S0, y); if (g !== v && g !== 0 && ((!Number.isInteger(v) && Math.abs(v / g - 1) < 0.15) || (Number.isInteger(g) && v > 2 && Math.abs(g - v) === 1))) add(path, RF(y), 0.8); }); if (Number.isInteger(v) && v > 2 && v <= 60) [v + 1, v - 1].forEach((w) => add(path, N(w), 1)); }
        if (n.k === 'bin') {
          if ('+-*/'.includes(n.op)) '+-*/'.split('').filter((o) => o !== n.op).forEach((o) => add(path, { ...n, op: o }, 1));
          if (n.op === '+' && n.l.k !== 'num' && n.r.k !== 'num') add(path, { k: 'fn', name: 'MAX', args: [n.l, n.r] }, 1.1);
          if ('+-*/^'.includes(n.op)) { add(path, n.l, 0.9); add(path, n.r, 1.1); } if ('-/'.includes(n.op)) add(path, { ...n, l: n.r, r: n.l }, 1);
          if ('+-'.includes(n.op) && n.r.k === 'bin' && '*/'.includes(n.r.op)) add(path, Bn(n.r.op, Bn(n.op, n.l, n.r.l), n.r.r), 0.7);
          if ('+-'.includes(n.op) && n.l.k === 'bin' && '*/'.includes(n.l.op)) add(path, Bn(n.l.op, n.l.l, Bn(n.op, n.l.r, n.r)), 0.7);
          if ('+*'.includes(n.op)) { const g = n.r.k === 'num' ? givens.find((y) => Math.abs(tv(S0, y) * 100 - n.r.v) < 1e-9 || Math.abs(tv(S0, y) - n.r.v) < 1e-12) : n.r.k === 'ref' && Math.abs(tv(S0, bare(n.r.v))) < 1 ? bare(n.r.v) : ''; if (g) add(path, Bn('*', n.l, Bn('+', N(1), RF(g))), 0.9); }
        }
        if (n.k === 'fn' && /^(MAX|MIN|SUM|AVERAGE)$/.test(n.name)) ['MAX', 'MIN', 'SUM', 'AVERAGE'].forEach((x) => { if (x !== n.name) add(path, { ...n, name: x }, 1.1); });
        if (n.k === 'fn' && /^(PV|FV|PMT|RATE|NPER)$/.test(n.name)) n.args.forEach((x, i) => { if (i >= (n.name === 'NPER' || n.name === 'RATE' ? 1 : 2) && !(x.k === 'num' && x.v === 0) && x.k !== 'empty') add([...path, i], x.k === 'neg' ? x.e : { k: 'neg', e: x }, 0.6); });
        if (n.k === 'fn' && n.name === 'EXP' && n.args.length === 1) givens.forEach((y) => { const v = tv(S0, y); if (v > 1 && v < 60 && Number.isInteger(v)) add(path, { ...n, args: [Bn('/', Bn('*', n.args[0], RF(y)), N(12))] }, 1.2); });
      });
      if (top) givens.forEach((y) => { ['*', '/', '-', '+'].forEach((o) => add([], Bn(o, t, RF(y)), 1.5)); const v = tv(S0, y); if (v > 0 && v < 1) ['*', '/'].forEach((o) => add([], Bn(o, t, Bn('+', N(1), RF(y))), 1.5)); });
      parts.forEach((p) => { const f = '=' + p.f, d = steps2(String(raw[c]), f); if (d.d <= 4 && !seen.has(f)) { seen.add(f); out.push({ f, cost: 0.5 + 0.35 * d.d }); } });
      return out;
    };
    const inM = (v, i) => parts.some((p) => same((p.w || (p.w = W.map((d) => tv(new Trial({ ...data, ...d, Z199: '=' + p.f }), 'Z199'))))[i], v));
    const hs = chainOf(raw, X).filter((c) => c !== X && isF(c) && /[A-Z]\$?\d|[-+*/^]/.test(String(raw[c]).slice(1)) && !KEEP.has(c) && !rowMates(raw, data, c).length).slice(0, 5), xs = edits(X, true); let best = null;
    const good = (set) => { let n = 0; for (let i = 0; i < W.length; i++) { if (!isNum(goal[i])) continue; n++; if (!same(tv(new Trial({ ...raw, ...W[i], ...set }), ansRef), goal[i])) return false; } return n >= 3; };
    const trees = new Map(), tr = (f) => { if (!trees.has(f)) trees.set(f, ast(f)); return trees.get(f); };
    if (globalThis.__XP_PD) globalThis.__XP_PD(X, hs, xs.length, parts.map((p) => p.f));
    for (const H of hs) {
      const h0 = tv(S0, H); let more = 0; const b0 = clock();
      const eds = edits(H, false); if (extraH) (extraH(H) || []).forEach((f) => { const d = steps2(String(raw[H]), f).d; if (d <= 6 && !eds.some((e) => e.f === f)) eds.push({ f, cost: 0.6 + 0.2 * d, sure: true }); }); t0 += clock() - b0; // making the list of tries does not count
      for (const e of eds.sort((x, y) => x.cost - y.cost)) {
        if (clock() - t0 > budgetMs) return best; if (best && e.cost + 0.4 > best.cost) break;
        const v = tv(new Trial({ ...raw, Z199: e.f }), 'Z199'); if (!isNum(v) || v === 0 || same(v, h0)) continue;
        const known = e.sure || inM(v, 0) && same(tv(new Trial({ ...raw, ...W[1], Z199: e.f }), 'Z199'), parts.find((p) => same(p.w[0], v)).w[1]), cH = e.cost + (known ? 0 : 0.7), S = new Trial({ ...raw, [H]: e.f });
        if (same(tv(S, ansRef), goal[0])) continue; // this one repair would do
        const list = known && extraX && more < 6 ? (more++, (extraX(H, e.f) || []).map((f) => ({ f, cost: 0.6 + 0.2 * steps2(String(raw[X]), f).d }))) : [];
        if (globalThis.__XP_PD && known) globalThis.__XP_PD(H, e, list);
        for (const x of list.concat(xs)) {
          const cost = cH + x.cost; if (best && cost >= best.cost) continue; if (!chainOf({ ...raw, [X]: x.f }, X).includes(H) || bare(x.f).includes('Z199')) continue;
          let u; if (X === ansRef) { try { u = S.evalAst(tr(x.f), new Set()); } catch (_) { continue; } } else u = tv(new Trial({ ...raw, [H]: e.f, [X]: x.f }), ansRef);
          if (!same(u, goal[0])) continue; const set = { [H]: e.f, [X]: x.f }; if (!good(set) || good({ [H]: e.f }) || good({ [X]: x.f })) continue;
          best = { H, fH: e.f, X, fX: x.f, cost };
        }
      }
    }
    return best;
  } catch (er) { if (globalThis.__XP_DEBUG) throw er; return null; }
}
