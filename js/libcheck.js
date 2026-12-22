// Mistake library + step check.
// js/mistakes/l<n>.js holds, for each exercise, the typical wrong ways to do one step of the model solution
// (js/refs/l<n>.js), each with a checked explanation: { step: 'D5', wrong: '=formula in model cells', why, fix }.
// A student's cell is matched to a library mistake by its number: the wrong formula, worked out on the model sheet
// with the same question numbers, gives exactly the number in the student's cell. The match must still hold when the
// question numbers are moved a little, so a number that is equal by chance does not count.
import { SheetModel } from './sheet.js';
import { chainOf, ast, ser, tidy } from './diagnose.js';
import { wide, steps2 } from './rootcause.js';
import { findAfter, swapAfter } from './rx.js';

const isNum = (v) => typeof v === 'number' && isFinite(v);
const same = (u, v, rel = 1e-9) => isNum(u) && isNum(v) && Math.abs(u - v) <= rel * Math.max(1e-6, Math.abs(v));
const val = (raw, c) => { try { return new SheetModel(raw).value(c); } catch (_) { return NaN; } };

// the question numbers moved a little (same rule as the repair check in explain.js)
function moved(data, seed, ints) {
  let k = seed; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  const pd = {};
  Object.keys(data).forEach((c) => {
    const r = String(data[c]), pct = /%\s*$/.test(r), v = parseFloat(r.replace('%', ''));
    if (!isFinite(v) || !/^\s*-?[\d.]+\s*%?\s*$/.test(r)) { pd[c] = r; return; }
    if (!pct && Number.isInteger(v) && Math.abs(v) < 100 && !(ints && v !== 0 && (ints === 1 ? Math.abs(v) === 1 : Math.abs(v) !== 12))) { pd[c] = r; return; }
    const g0 = 0.02 + 0.06 * rnd(), nv = v * (!pct && v > 0.9 && v < 1 ? 1 - g0 : 1 + g0); pd[c] = pct ? `${+nv.toFixed(6)}%` : String(+nv.toPrecision(10));
  });
  return pd;
}

const wrongV = new WeakMap(); // the wrong numbers of a library, worked out once

// the library entries for one answer that the student's sheet shows, in the order of the solution's steps
export function libMatch({ raw, data, ref, ai, ansRef }) {
  if (!ref || !Array.isArray(ref.lib) || !ref.lib.length || !ref.answers || !ref.answers[ai]) return null;
  if (Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null; // data moved: no fair test
  const base = { ...data, ...ref.cells }, rAns = ref.answers[ai];
  const order = Object.keys(ref.cells), deps = new Set(chainOf(base, rAns));
  const mine = chainOf(raw, ansRef).filter((c) => data[c] === undefined && String(raw[c] ?? '')[0] === '=');
  const S = new SheetModel(raw), M = new SheetModel(base);
  const sv = Object.fromEntries(mine.map((c) => [c, (() => { try { return S.value(c); } catch (_) { return NaN; } })()]));
  const pds = [moved(data, 7), moved(data, 13)];
  const svP = pds.map((pd) => { const S2 = new SheetModel({ ...raw, ...pd }); return Object.fromEntries(mine.map((c) => [c, (() => { try { return S2.value(c); } catch (_) { return NaN; } })()])); });
  const MP = pds.map((pd) => new SheetModel({ ...base, ...pd }));
  const rightVal = (v, vp) => order.some((R) => { try { return same(M.value(R), v) && MP.every((m, i) => same(m.value(R), vp[i], 1e-7)); } catch (_) { return false; } });
  const overOf = (e) => (e.over && typeof e.over === 'object' ? e.over : { [e.step]: e.wrong });
  const entries = ref.lib.filter((e) => e && deps.has(e.step) && (typeof e.wrong === 'string' || (e.over && typeof e.over[e.step] === 'string'))).sort((x, y) => order.indexOf(x.step) - order.indexOf(y.step));
  const t0 = Date.now(), cv0 = {}, right0 = (R) => (cv0[R] === undefined ? (cv0[R] = M.value(R)) : cv0[R]);
  const vals = Object.values(sv).filter(isNum), ansV = val(raw, ansRef), ansP = pds.map((pd) => val({ ...raw, ...pd }, ansRef));
  if (!wrongV.has(ref.lib)) wrongV.set(ref.lib, new Map());
  const memo = wrongV.get(ref.lib), plainV = (e) => { if (!memo.has(e)) memo.set(e, val({ ...base, ...overOf(e) }, e.step)); return memo.get(e); };
  // the student's cell that shows the wrong number of this entry. under = the mistakes already found before it
  const cellFor = (e, used, under) => {
    const over = { ...under, ...overOf(e) }, stacked = under && Object.keys(under).length;
    const wv = stacked ? val({ ...base, ...over }, e.step) : plainV(e), cv = right0(e.step);
    if (!isNum(wv) || same(wv, cv, 1e-7) || !vals.some((v) => same(v, wv))) return null;
    const cs = mine.filter((q) => !used.has(q) && same(sv[q], wv) && pds.every((pd, i) => same(svP[i][q], val({ ...base, ...pd, ...over }, e.step), 1e-7)));
    if (!cs.length) return null;
    // the wrong number is also the RIGHT number of another step: the student's cell for that step shows it too, so
    // only a cell that builds on another such cell (a copy one step too far) or the answer cell itself is the mistake
    let c = cs[0];
    // MAX or MIN over a row of tries: a cell in that row shows the right number, so the picking cell itself is wrong
    if (c !== ansRef && cs.includes(ansRef) && e.step === rAns) { const t = ast(String(raw[ansRef])); if (t && t.k === 'fn' && /^(MAX|MIN)$/.test(t.name) && t.args.some((q) => q.k === 'range' && inside(q, c) && mine.some((x) => inside(q, x) && same(sv[x], cv)))) c = ansRef; }
    if (rightVal(wv, pds.map((pd) => val({ ...base, ...pd, ...over }, e.step)))) {
      const down = cs.filter((q) => cs.some((o) => o !== q && chainOf(raw, q).includes(o)));
      if (down.length) c = down[down.length - 1]; else if (cs.includes(ansRef) && e.step === rAns) c = ansRef; else return null;
    }
    // the same slip in a whole column: every cell of the student that shows it
    const cells = Object.keys(over).length > 1 && Object.keys(overOf(e)).length > 1 ? Object.keys(overOf(e)).map((R) => { const w = val({ ...base, ...over }, R); return isNum(w) && !same(w, right0(R), 1e-7) ? { step: R, cell: mine.find((q) => !used.has(q) && same(sv[q], w)) } : null; }).filter((x) => x && x.cell) : [];
    return { ...e, cell: c, value: wv, right: cv, cells };
  };
  // the whole answer explained: the model with all these mistakes gives exactly the student's answer
  const fullOf = (hits, worlds = pds, ap = ansP) => { const all = Object.assign({}, ...hits.map(overOf)); return same(val({ ...base, ...all }, rAns), ansV) && worlds.every((pd, i) => same(val({ ...base, ...pd, ...all }, rAns), ap[i], 1e-7)); };
  const late = () => Date.now() - t0 > 400, none = new Set();
  const cand = entries.map((e) => cellFor(e, none, null)).filter(Boolean);
  // one mistake that explains everything. If several do: the one that also holds when the whole numbers move
  const one = cand.filter((h) => fullOf([h]));
  if (one.length) {
    if (one.length > 1) { const w2 = [moved(data, 53, 1), moved(data, 41, 2)], a2 = w2.map((pd) => val({ ...raw, ...pd }, ansRef)), firm = one.filter((h) => fullOf([h], w2, a2)); if (firm.length) return { hits: [firm[0]], full: true, firm: true }; }
    { const w2 = [moved(data, 53, 1), moved(data, 41, 2)]; return { hits: [one[0]], full: true, firm: fullOf([one[0]], w2, w2.map((pd) => val({ ...raw, ...pd }, ansRef))) }; }
  }
  // the first mistake found on every step, from the first step to the last; later ones also on top of the earlier ones
  const greedy = (skip) => {
    const hits = [], usedCell = new Set(), usedStep = new Set();
    for (const e of entries) {
      if (usedStep.has(e.step) || e === skip) continue;
      const under = Object.assign({}, ...hits.map(overOf)), h = cellFor(e, usedCell, null) || (hits.length && !late() && Object.keys(under).some((R) => chainOf(base, e.step).includes(R)) ? cellFor(e, usedCell, under) : null);
      if (h) { hits.push(h); usedCell.add(h.cell); usedStep.add(e.step); }
    }
    return hits;
  };
  const g0 = greedy(null); if (g0.length && g0.length < 3 && fullOf(g0)) return { hits: g0, full: true };
  // two mistakes: the first one shows in a cell, the second is worked out with the first one in it
  const seenStep = new Set();
  for (const h of cand) {
    if (late()) break; const k = h.step + h.value; if (seenStep.has(k)) continue; seenStep.add(k);
    for (const e of entries) { if (e.step === h.step || order.indexOf(e.step) < order.indexOf(h.step)) continue; if (late()) break; const u = new Set([h.cell]), q = cellFor(e, u, null) || cellFor(e, u, overOf(h)); if (q && fullOf([h, q])) return { hits: [h, q], full: true }; }
  }
  if (g0.length && fullOf(g0)) return { hits: g0, full: true };
  for (const h of g0) { if (late()) break; const src = entries.find((e) => e.id === h.id && e.step === h.step), g = greedy(src); if (g.length && fullOf(g)) return { hits: g, full: true }; }
  return g0.length ? { hits: g0, full: false } : null;
}

// the model formula of a step, written with the student's own cells where they show the same step, else worked
// out from the question's numbers
const inside = (n, R) => { const a = String(n.a || '').replace(/\$/g, ''), b = String(n.b || '').replace(/\$/g, ''); if (!a || !b) return false; const c = R.charCodeAt(0), r = +R.slice(1); return c >= Math.min(a.charCodeAt(0), b.charCodeAt(0)) && c <= Math.max(a.charCodeAt(0), b.charCodeAt(0)) && r >= Math.min(+a.slice(1), +b.slice(1)) && r <= Math.max(+a.slice(1), +b.slice(1)); };
const zeros = (d) => Object.fromEntries(Object.entries(d).map(([c, r], i) => [c, String(r).trim() === '0' ? String(0.037 + 0.011 * i) : r]));
// a formula that compares or subtracts a part with itself (G7=G7, B3-B3)
const selfie = (f) => { let bad = false; (function walk(q) { if (!q) return; if (q.k === 'bin' && '=<>=-/'.includes(q.op) && q.l.k !== 'num' && ser(q.l) === ser(q.r)) bad = true; [q.l, q.r, q.e, ...(q.args || [])].forEach(walk); })(ast(f)); return bad; };
export function mapFormula(ref, data, raw, step, avoid, plain = false) {
  if (plain) return mapTry(ref, data, raw, step, avoid, new Set(Object.keys(raw)));
  const f = mapTry(ref, data, raw, step, avoid, new Set()); if (!f || !selfie(f)) return f;
  const shy = new Set((f.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []).filter((c) => data[c] === undefined)), g = mapTry(ref, data, raw, step, avoid, shy);
  return g && !selfie(g) ? g : f;
}
function mapTry(ref, data, raw, step, avoid, shy) {
  try {
    const base = { ...data, ...ref.cells }, M = new SheetModel(base), S = new SheetModel(raw);
    const cand = Object.keys(raw).filter((c) => data[c] === undefined && String(raw[c])[0] === '=' && (!avoid || (c !== avoid && !chainOf(raw, c).includes(avoid))));
    const svals = Object.fromEntries(cand.map((c) => [c, (() => { try { return S.value(c); } catch (_) { return NaN; } })()]));
    // two steps can show the same number by chance (bought back = left, one payment a year): the cell must also follow
    // the step when the question numbers move
    const pds = [moved(data, 7), moved(data, 29), moved(data, 53, 1), moved(data, 41, 2), zeros(moved(data, 19)), wide(data, 101 * 7919), wide(data, 307 * 7919)], MP = pds.map((pd) => new SheetModel({ ...base, ...pd })), SP = pds.map((pd) => new SheetModel({ ...raw, ...pd }));
    const at = (X, c) => { try { return X.value(c); } catch (_) { return NaN; } };
    // (a sheet written out for 7 years cannot follow when the 7 moves: then the first three tests must do)
    const follows = (q, R, k) => same(svals[q], at(M, R)) && MP.slice(0, k).every((m, i) => { const v = at(m, R); return !isNum(v) || same(at(SP[i], q), v, 1e-7); });
    const uses = (r, c) => chainOf(r, c).filter((x) => data[x] !== undefined && isNum(at(M, x))).sort().join();
    // best: a cell that is built from the same numbers of the question and follows the step in every test. A cell that only
    // shows the same number (two stands with the same rent, minus 0, the largest of a row) is not the step
    // the student typed a number of the question into the formula (2 half-years a year), or left out a number that is 0
    const typedIn = (q, R) => {
      const has = new Set(chainOf(raw, q)), want = new Set(chainOf(base, R)), num = (x) => data[x] !== undefined && isNum(at(M, x)), miss = [...want].filter((x) => num(x) && !has.has(x)), more = [...has].filter((x) => num(x) && !want.has(x)); if (!miss.length && !more.length) return false;
      const few = (v) => Number.isInteger(v) && Math.abs(v) <= 60 && v !== 0; if (at(M, R) === 0 || !more.every((x) => few(at(M, x)))) return false; // 7 years written out as 7 steps
      const lits = [...has].filter((x) => data[x] === undefined).concat(q).flatMap((x) => findAfter(raw[x], 'A-Z$\\d.', '\\d+(?:\\.\\d+)?%?')).map((t) => (t.endsWith('%') ? parseFloat(t) / 100 : +t));
      if (!miss.every((x) => { const v = at(M, x); return v === 0 || few(v) || lits.some((w) => same(w, v)); })) return false;
      const keep = Object.fromEntries([...miss, ...more].map((x) => [x, data[x]]));
      return [0, 1, 5, 6].every((i) => { const v = val({ ...base, ...pds[i], ...keep }, R); return !isNum(v) || same(val({ ...raw, ...pds[i], ...keep }, q), v, 1e-7); });
    };
    // the student's cell also uses a number that is 0 (nobody has it yet in year 0): that is the same step
    const extra0 = (q, R) => { const has = new Set(chainOf(base, R)), more = chainOf(raw, q).filter((x) => data[x] !== undefined && isNum(at(M, x)) && !has.has(x)); return at(M, R) !== 0 && more.some((x) => at(M, x) === 0) && MP.every((m, i) => { const v = at(m, R); return i === 4 || !isNum(v) || same(at(SP[i], q), v, 1e-7); }); };
    const inUse = new Set(String((avoid && raw[avoid]) || '').replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []); // two cells show the step: the one the student uses here already
    const own = {}, find = (R) => { if (own[R] !== undefined) return own[R]; const u = uses(base, R), eq = cand.filter((q) => same(svals[q], at(M, R)) && !shy.has(q)); if (eq.length > 1) eq.sort((x, y) => steps2(String(raw[x]), String(ref.cells[R])).d - steps2(String(raw[y]), String(ref.cells[R])).d + 1.5 * ((inUse.has(y) ? 1 : 0) - (inUse.has(x) ? 1 : 0))); const deps = eq.filter((q) => uses(raw, q) === u); return (own[R] = deps.find((q) => follows(q, R, 7)) || deps.find((q) => follows(q, R, 5)) || eq.find((q) => follows(q, R, 7)) || eq.find((q) => extra0(q, R)) || deps.find((q) => follows(q, R, 3)) || eq.find((q) => typedIn(q, R)) || eq.find((q) => !Object.values(data).some((z) => String(z).trim() === '0') && follows(q, R, 4) && at(M, R) !== 0) || null); };
    const nxt = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr);
    // a range of model cells: the student's own row or column that shows the same steps, else (in a SUM) every part
    // written out. Model cells that are just 0 are left out of a sum.
    const range = (n, fn, d) => {
      const a = String(n.a).replace(/\$/g, ''), b = String(n.b).replace(/\$/g, ''), dc = a[0] === b[0] ? 0 : 1, dr = dc ? 0 : 1, list = [];
      for (let c = a; ; c = nxt(c, dc, dr)) { list.push(c); if (c === b || list.length > 40) break; }
      const own = (c) => ref.cells[c] !== undefined && data[c] === undefined;
      const parts = fn === 'SUM' ? list.filter((c) => !(own(c) && /^=0$/.test(String(ref.cells[c]).replace(/\s/g, '')))) : list;
      if (!parts.length || !parts.every(own)) throw 0;
      for (const k of [7, 5, 3]) for (const q of cand.filter((x) => !shy.has(x))) for (const [c2, r2] of [[dc, dr], [1 - dc, 1 - dr]]) {
        if (parts.length > 1 && parts.every((R, i) => { const x = nxt(q, c2 * i, r2 * i); return cand.includes(x) && follows(x, R, k); })) return { ...n, a: q, b: nxt(q, c2 * (parts.length - 1), r2 * (parts.length - 1)) };
      }
      if (fn !== 'SUM') throw 0;
      const xs = parts.filter((R) => !(/^=IF\([^,]*,\s*IF\(/i.test(String(ref.cells[R])) && at(M, R) === 0)).map((R) => go({ k: 'ref', v: R }, d + 1));
      return { sum: xs.reduce((l, r) => ({ k: 'bin', op: '+', l, r })) };
    };
    // a part of the formula that a cell of the student already shows (B1-D3 is the cell with the shares bought back)
    const part = (n, d) => {
      if (n.k !== 'bin' || d === 0 || !'+-*/^'.includes(n.op)) return null;
      const f = '=' + ser(n); if (!/[A-Z]\d/.test(f)) return null;
      const w = [base, ...pds.map((pd) => ({ ...base, ...pd }))].map((b, i) => [val({ ...b, Z199: f }, 'Z199'), i ? SP[i - 1] : S]);
      if (!isNum(w[0][0]) || [n.l, n.r].some((x) => same(val({ ...base, Z199: '=' + ser(x) }, 'Z199'), w[0][0]))) return null; // minus 0, times 1: keep the part
      return cand.find((q) => !shy.has(q) && w.every(([v, X]) => !isNum(v) || same(at(X, q), v, 1e-7))) || null;
    };
    const go = (n, d, top) => {
      if (d > 8) throw 0;
      if (n.k === 'ref') { const R = n.v.replace(/\$/g, ''); if (ref.cells[R] === undefined || data[R] !== undefined) return n; const c = find(R); if (c) return { k: 'ref', v: c }; const cnt = at(M, R); if (Number.isInteger(cnt) && cnt > 2 && cnt < 100 && /COUNT/.test(ref.cells[R]) && new RegExp(`(?:^|[^A-Z$\\d.])${cnt}(?![\\d.%])`).test(String((avoid && raw[avoid]) || ''))) return { k: 'num', v: cnt }; const t = ast(String(ref.cells[R])); if (!t) throw 0; return go(t, d + 1); }
      if (n.k === 'range') { const inRange = Object.keys(ref.cells).some((R) => data[R] === undefined && inside(n, R)); if (!inRange) return n; const r = range(n, '', d); return r; }
      if (n.k === 'bin') { const c = top ? null : part(n, 1); if (c) return { k: 'ref', v: c }; return { ...n, l: go(n.l, d), r: go(n.r, d) }; }
      if (n.k === 'neg' || n.k === 'pct') return { ...n, e: go(n.e, d) };
      if (n.k === 'fn' && n.name === 'SUM' && n.args.length === 1 && n.args[0].k === 'range') { const inRange = Object.keys(ref.cells).some((R) => data[R] === undefined && inside(n.args[0], R)); if (!inRange) return n; const r = range(n.args[0], 'SUM', d); return r.sum || { ...n, args: [r] }; }
      // IF(test, IF(test, x, 0), 0) picks the one year that counts: for this sheet only x is needed
      if (n.k === 'fn' && n.name === 'IF' && n.args.length === 3 && n.args[1].k === 'fn' && n.args[1].name === 'IF' && [n.args[2], n.args[1].args[2]].every((x) => x && x.k === 'num' && x.v === 0)) return go(n.args[1].args[1], d);
      if (n.k === 'fn') return { ...n, args: n.args.map((x) => go(x, d)) };
      return n;
    };
    const t = ast(String(ref.cells[step])); if (!t) return null;
    let f = tidy('=' + ser(go(t, 0, true)));
    // B9, C9, C10, C11, C12: the one cell outside the column takes the cell above C9 when that shows the same step
    const used = [...new Set((f.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []).filter((c) => data[c] === undefined))], odd = used[0], more = used.slice(1);
    if (more.length > 2 && !f.includes('$') && more.every((c, i) => c === nxt(more[0], 0, i)) && odd[0] !== more[0][0]) { const up = nxt(more[0], 0, -1); if (cand.includes(up) && same(svals[up], svals[odd]) && SP.every((m, i) => { const v = at(m, odd); return i === 4 || !isNum(v) || same(at(m, up), v, 1e-7); })) f = swapAfter(f, 'A-Z', `${odd}(?!\\d)`, up); }
    return f.length <= 140 ? f : null;
  } catch (_) { return null; }
}

// Some layouts of the model solution (and their known mistakes) hold the numbers of the question typed out (=2%+1.5*(9.5%-2%)).
// Read them as the cells of the question: then the fix points to cells, and the tests with other numbers work too.
// A number counts only when one cell of the question holds it, or when the first layout uses only one of these cells for the
// same step. Small whole numbers (years, 12 months) stay. Returns a new solution sheet, worked out once.
const linked = new WeakMap();
export function linkNumbers(ref, data) {
  if (!ref) return ref; if (linked.has(ref)) return linked.get(ref);
  let out = ref;
  try {
    const D = new SheetModel(data), vals = Object.keys(data).map((c) => [c, D.value(c)]).filter(([, v]) => isNum(v)), tight = (u, v) => Math.abs(u - v) <= 1e-12 * Math.max(1e-6, Math.abs(v)), base0 = { ...data, ...ref.cells };
    const MM = new SheetModel(base0), M0 = Object.keys(ref.cells).map((c) => { try { return [c, MM.value(c)]; } catch (_) { return [c, NaN]; } });
    const num = (t) => (t.endsWith('%') ? parseFloat(t) / 100 : +t);
    const link = (f, want) => {
      if (typeof f !== 'string' || f[0] !== '=' || f.includes('"')) return f;
      const cellOf = (v, near) => {
        if ([0, 1, 2, 12, 100, 365].includes(Math.abs(v))) return null; const small = Number.isInteger(v) && Math.abs(v) <= 12; if (small && near) return null;
        let m = vals.filter(([, w]) => tight(w, v)).map((x) => x[0]); if (small) m = m.filter((c) => c[0] !== 'A');
        if (m.length > 1 && isNum(want)) { const used = new Set(M0.filter(([, w]) => same(w, want)).flatMap(([c]) => (String(ref.cells[c]).replace(/\$/g, '').match(/[A-Z]\d+/g) || []))); const k = m.filter((c) => used.has(c)); if (k.length === 1) m = k; }
        if (v === 0.5) { const used = new Set(M0.filter(([, w]) => same(w, want)).flatMap(([c]) => (String(ref.cells[c]).replace(/\$/g, '').match(/[A-Z]\d+/g) || []))); m = m.filter((c) => used.has(c)); } // a half in a formula is mostly a plain half (a triangle), not a number of the question
        return m.length === 1 ? m[0] : null;
      };
      const g = f.replace(/(^=|[(,*/+\-<>=])\s*-(\d+(?:\.\d+)?%?)(?![\d.]*[(^:])/g, (m, p, t) => { const c = cellOf(-num(t)); return c && !cellOf(num(t)) ? `${p}${c}` : m; });
      return swapAfter(g, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()', (t, at0) => cellOf(num(t), /\d\s*\*\s*$/.test(g.slice(0, at0)) || /^\s*\*\s*\d/.test(g.slice(at0 + t.length))) || t);
    };
    const one = (r) => {
      const M = new SheetModel({ ...data, ...r.cells }), at0 = (c) => { try { return M.value(c); } catch (_) { return NaN; } }, cells = { ...r.cells }; let n = 0;
      Object.keys(cells).forEach((c) => { const f = link(cells[c], at0(c)); if (f !== cells[c]) { cells[c] = f; n++; } }); // the same numbers, so the same results
      const lib = !Array.isArray(r.lib) ? r.lib : r.lib.map((e) => {
        if (!e) return e;
        const ok = (o, c) => link(o[c], at0(c));
        if (e.over && typeof e.over === 'object') { const o2 = Object.fromEntries(Object.keys(e.over).map((c) => [c, ok(e.over, c)])); if (Object.keys(o2).some((c) => o2[c] !== e.over[c])) { n++; return { ...e, over: o2 }; } return e; }
        if (typeof e.wrong !== 'string') return e; const w = ok({ [e.step]: e.wrong }, e.step); if (w !== e.wrong) { n++; return { ...e, wrong: w }; } return e;
      });
      return n ? { ...r, cells, lib } : r;
    };
    const top = one(ref), alts = (ref.alts || []).map(one);
    if (top !== ref || alts.some((x, k) => x !== ref.alts[k])) out = { ...top, alts: ref.alts ? alts : undefined };
  } catch (_) { out = ref; }
  linked.set(ref, out); return out;
}

// one shown formula: the typed numbers that stand in exactly one cell of the question, and that the student did not type there
export function linkFormula(f, data, old = '', cell = '') {
  try {
    if (f.includes('"')) return f; const D = new SheetModel(data), vals = Object.keys(data).filter((c) => c[0] !== 'A').map((c) => [c, D.value(c)]).filter(([, v]) => isNum(v));
    const g = swapAfter(f, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()', (t) => { const v = t.endsWith('%') ? parseFloat(t) / 100 : +t; if (Number.isInteger(v) && v <= 12 || [0.5, 100, 365].includes(v) || old.includes(t)) return t; const m = vals.filter(([, w]) => Math.abs(w - v) <= 1e-12 * Math.max(1e-6, Math.abs(v))); return m.length === 1 && m[0][0] !== cell ? m[0][0] : t; });
    return g;
  } catch (_) { return f; }
}
