// Finds the cell where a wrong answer starts.
// Every cell on the way to the answer is compared with the steps of the model solution (js/refs). Then one cell at a
// time, from the first to the last, gets the value of a model step. The first cell where this makes the answer right is
// where the mistake was made. All tests run on the student's numbers and again on slightly changed question numbers,
// so a number that fits by chance does not count.
import { SheetModel } from './sheet.js';
import { chainOf, ast, ser } from './diagnose.js';
import { mapFormula } from './libcheck.js';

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
    const nv = v * (1 + 0.02 + 0.06 * rnd()); pd[c] = pct ? `${+nv.toFixed(6)}%` : String(+nv.toPrecision(10));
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
// a formula with its cells written as distances, so =B3*(1+B$1) in E3 and =B4*(1+B$1) in E4 look the same
const shape = (raw, cell) => String(raw).replace(/\s/g, '').replace(/(\$?)([A-Z])(\$?)(\d{1,3})(?![\d(])/g, (m, a, c, b, r) => `<${a ? c : c.charCodeAt(0) - cell.charCodeAt(0)},${b ? r : +r - +cell.slice(1)}>`);
export const shift = (raw, dc, dr) => String(raw).replace(/(\$?)([A-Z])(\$?)(\d{1,3})(?![\d(])/g, (m, a, c, b, r) => `${a}${a ? c : String.fromCharCode(c.charCodeAt(0) + dc)}${b}${b ? r : +r + dr}`);
// loose test for a column that was filled in by hand: the same cell (B1 without $) stays, and a whole number may count
// along with the rows: /(1+B1)^1, /(1+B1)^2, /(1+B1)^3
const words = (raw) => String(raw).replace(/[\s$]/g, '').match(/[A-Z]{1,2}\d{1,3}(?![\d(])|\d+(?:\.\d+)?%?|[A-Z][A-Z.\d]*|[^A-Z\d]/g) || [];
// how many parts of a formula change
export const steps2 = (r1, r2) => { const p = words(r1), q = words(r2); let row = q.map((_, i) => i + 1); row.unshift(0); p.forEach((x, i) => { const nx = [i + 1]; q.forEach((y, j) => nx.push(Math.min(nx[j] + 1, row[j + 1] + 1, row[j] + (x === y ? 0 : 1)))); row = nx; }); return { d: row[q.length], rel: row[q.length] / Math.max(p.length, q.length, 1) }; };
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

export function rootCause({ raw, data, ref, ai, ansRef, budgetMs = 250 }) {
  if (!ref || !ref.cells || !ref.answers || !ref.answers[ai] || !ansRef) return null;
  if (Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
  const t0 = Date.now(), want = ref.answers[ai], way = new Set(chainOf({ ...data, ...ref.cells }, want)), all = Object.keys(ref.cells), steps = all.filter((R) => way.has(R)).concat(all.filter((R) => !way.has(R)));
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
  const bad = order.filter((c) => c === ansRef || !isStep[c]);
  const formulaFor = (R, c, extra = {}) => mapFormula(ref, data, { ...raw, ...extra }, R, c);
  // cells of a group that were right already stay as they are
  const prune = (r) => { if (!r || r.fixes.length < 2) return r; const S0 = worlds[0].S, S1 = new SheetModel({ ...raw, ...r.set }), keep = r.fixes.filter((f) => !same(at(S0, f.cell), at(S1, f.cell)) || worlds.some((w) => !same(at(w.S, f.cell), at(new SheetModel({ ...w.r, ...r.set }), f.cell)))); if (keep.length === r.fixes.length) return r; const set = Object.fromEntries(keep.map((f) => [f.cell, f.raw])); return keep.length && rightRaw(set) ? { ...r, fixes: keep, set, group: keep.length > 1 ? keep.map((f) => f.cell) : undefined } : r; };
  const late = () => Date.now() - t0 > budgetMs;
  const finish = (pairs) => { // [[cell, step], ...] -> formulas in the student's own cells, tested once more
    const set = {}, out = [];
    for (const [c, R] of pairs) { const f = formulaFor(R, c, set); if (!f || !ast(f)) return null; set[c] = f; out.push({ cell: c, step: R, raw: f }); }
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
  const rest = order.filter((c) => !bad.includes(c) && String(raw[c])[0] === '='); let round = 1;
  // the cell is wrong AND a helper cell it uses is wrong too: name both. The helper gets the model step that makes the
  // formula in the cell shorter, because it can then point to the helper.
  const withHelpers = (r) => {
    if (!r || r.group || r.fixes.length !== 1) return r;
    const { cell: c, step: R } = r.fixes[0], used = (f) => new Set(f.match(/[A-Z]\d{1,3}(?![\d(])/g) || []), own = used(String(raw[c]).replace(/\$/g, ''));
    const hs = ups[c].filter((q) => !isStep[q] && own.has(q) && ups[q].every((x) => isStep[x])).slice(0, 3); if (!hs.length) return r;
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
    if (!pre.length) return r;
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
    if (rest.includes(c)) round = 2;
    const first = ups[c].every((q) => isStep[q]);
    // two wrong helper cells (two swapped weights) and a right formula after them: fix the helpers
    const h2 = ups[c].filter((q) => !isStep[q] && String(raw[q])[0] === '=' && ups[q].every((x) => isStep[x])); if (h2.length === 2 && !groups.some((g) => h2.every((q) => g.includes(q)))) {
      const st = steps.filter((R) => R !== want && isNum(worlds[0].m[R]) && worlds[0].m[R] !== 0).slice(0, 18), was = h2.map((q) => at(worlds[0].S, q)), hits = [], far = (u, v) => (u * v > 0 ? Math.abs(Math.log(u / v)) : 9);
      for (const R of st) for (const T of st) { if (R === T || late()) continue; const u = worlds[0].m[R], v = worlds[0].m[T]; if (same(at(new SheetModel({ ...raw, [h2[0]]: lit(u), [h2[1]]: lit(v) }), ansRef), worlds[0].m[want]) && right({ [h2[0]]: R, [h2[1]]: T })) hits.push({ R, T, d: far(was[0], u) + far(was[1], v) }); }
      hits.sort((x, y) => x.d - y.d); for (const h of hits) { const r = finish([[h2[0], h.R], [h2[1], h.T]]); if (r) return { ...r, two: true, first: true }; }
    }
    for (const R of steps) { if (c === ansRef && R !== want && !ups[ansRef].length) { /* still try: a later cell cannot follow */ } if (right({ [c]: R })) { const r = asGroup(c, R) || finish([[c, R]]); if (r) { if (r.weak) { third = third || r; continue; } if (spoils(r, c, R)) { second = second || withHelpers(prune({ ...r, first })); continue; } return withHelpers(prune({ ...r, first })); } } }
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
  const t0 = Date.now(), isF = (c) => data[c] === undefined && String(raw[c] ?? '')[0] === '=', near = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr);
  const chain = chainOf(raw, ansRef).filter(isF); if (!chain.length || chain.length > 60) return null;
  const worlds = [data, moved(data, 7), moved(data, 29)].map((d) => ({ d, M: new SheetModel({ ...d, ...ref.cells }) })), steps = Object.keys(ref.cells), want = ref.answers[ai];
  const goal = at(worlds[0].M, want), S0 = new SheetModel(raw), TOK = /\$?[A-Z]\$?\d{1,3}(?::\$?[A-Z]\$?\d{1,3})?(?![\d(])/g, seen = new Set();
  let half = null; const same0 = new Map(); // the same cell slipped in two columns
  for (const c of chain) for (const [dc, dr] of [[0, 1], [1, 0]]) {
    let s = c; const same2 = (x, y) => isF(x) && isF(y) && x.charCodeAt(0) >= 65 && +x.slice(1) >= 1 && shape(raw[x], x) === shape(raw[y], y);
    while (same2(near(s, -dc, -dr), s)) s = near(s, -dc, -dr);
    const run = [s]; while (same2(near(run[run.length - 1], dc, dr), s)) run.push(near(run[run.length - 1], dc, dr));
    if (run.length < 2 || seen.has(s + dc)) continue; seen.add(s + dc);
    const f0 = String(raw[s]).replace(/\s/g, ''), toks = [...new Set(f0.match(TOK) || [])].filter((t) => shift(t.replace(':', '+'), dc, dr) !== t.replace(':', '+')); if (!toks.length || toks.length > 6) continue;
    const ops = (f0.slice(1).match(/[-+*/^(,]/g) || []).length;
    const subsets = toks.map((t) => [t]).concat(toks.length > 2 ? toks.flatMap((t, i) => toks.slice(i + 1).map((u) => [t, u])) : []);
    for (const lock of subsets) {
      if (Date.now() - t0 > 150) return half;
      const stay = (t) => t.replace(/\$/g, '').split(':').map((x) => `$${x[0]}$${x.slice(1)}`).join(':');
      const f = f0.replace(TOK, (t) => (lock.includes(t) ? stay(t) : t)), set = {}; if (shift(f, dc, dr) === f) continue; // nothing left that moves: that is no copied column
      run.slice(1).forEach((q, i) => { set[q] = shift(f, dc * (i + 1), dr * (i + 1)); });
      const now = (t, q) => { const i = run.indexOf(q); return t.split(':').map((x) => shift(x, dc * i, dr * i)).join(':').replace(/\$/g, ''); };
      const blank = lock.every((t) => t.includes(':') || !isNum(at(S0, now(t, run[1])))); if (ops < 2 && !blank) continue;
      const A = new SheetModel({ ...raw, ...set }), bad = run.slice(1).filter((q) => !same(at(S0, q), at(A, q)));
      if (!run.slice(1).some((q) => chain.includes(q))) continue;
      const out = { from: s, cells: run.slice(1), bad, set, first: f, locked: lock.map((t) => ({ was: t.replace(/\$/g, ''), stay: stay(t), now: now(t, bad[0] || run[1]) })), dir: dr ? 'down' : 'to the right', blank };
      if (bad.length && same(at(A, ansRef), goal)) { if (sturdy({ raw, data, ref, ai, ansRef, set }) !== false && worlds.every((w) => { const g = at(w.M, want); return !isNum(g) || same(at(new SheetModel({ ...raw, ...set, ...w.d }), ansRef), g); })) return { ...out, full: true }; }
      if (lock.length === 1) { const k = out.locked[0].stay; if (!same0.has(k)) same0.set(k, []); same0.get(k).push(out); }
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
    if (worlds.every((w) => { const g = at(w.M, want); return !isNum(g) || same(at(new SheetModel({ ...raw, ...set, ...w.d }), ansRef), g); })) return { ...l[0], set, cells: l[0].cells, from: (l.find((x) => x.bad.length) || l[0]).from, cells: (l.find((x) => x.bad.length) || l[0]).cells, locked: (l.find((x) => x.bad.length) || l[0]).locked, bad: [...new Set([...l.flatMap((x) => x.bad), ...l.flatMap((x) => x.cells)])], full: true };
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
      const f = mapFormula(ref, data, { ...raw, ...set }, R, c); if (f && same(at(new SheetModel({ ...raw, ...set, [c]: f }), c), v)) set[c] = f;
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
  const t0 = Date.now(), S0 = new SheetModel(raw), M0 = new SheetModel({ ...data, ...ref.cells }), ms = Object.keys(ref.cells).map((R) => at(M0, R)).filter((v) => isNum(v) && v !== 0), stepV = (v) => ms.some((m) => same(v, m)), rightNow = Object.keys(raw).filter((q) => data[q] === undefined && String(raw[q])[0] === '=').slice(0, 40).filter((q) => stepV(at(S0, q)));
  const spoils = (set) => { const S1 = new SheetModel({ ...raw, ...set }); return rightNow.some((q) => !(q in set) && !stepV(at(S1, q))); };
  for (const h of cells) {
    if (Date.now() - t0 > 300) break;
    if (data[h] !== undefined || inNew.has(h) || String(raw[h] || '')[0] !== '=') continue;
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
