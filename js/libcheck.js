// Mistake library + step check.
// js/mistakes/l<n>.js holds, for each exercise, the typical wrong ways to do one step of the model solution
// (js/refs/l<n>.js), each with a checked explanation: { step: 'D5', wrong: '=formula in model cells', why, fix }.
// A student's cell is matched to a library mistake by its number: the wrong formula, worked out on the model sheet
// with the same question numbers, gives exactly the number in the student's cell. The match must still hold when the
// question numbers are moved a little, so a number that is equal by chance does not count.
import { SheetModel } from './sheet.js';
import { chainOf, ast, ser, tidy } from './diagnose.js';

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
    const nv = v * (1 + 0.02 + 0.06 * rnd()); pd[c] = pct ? `${+nv.toFixed(6)}%` : String(+nv.toPrecision(10));
  });
  return pd;
}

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
  const hits = [], usedCell = new Set(), usedStep = new Set();
  const overOf = (e) => (e.over && typeof e.over === 'object' ? e.over : { [e.step]: e.wrong });
  const entries = ref.lib.filter((e) => e && deps.has(e.step) && (typeof e.wrong === 'string' || (e.over && typeof e.over[e.step] === 'string'))).sort((x, y) => order.indexOf(x.step) - order.indexOf(y.step));
  for (const e of entries) {
    if (usedStep.has(e.step)) continue;
    const over = overOf(e);
    const wv = val({ ...base, ...over }, e.step), cv = M.value(e.step);
    if (!isNum(wv) || same(wv, cv, 1e-7)) continue;
    // a student cell that shows this wrong number, with these and with moved question numbers
    const cs = mine.filter((q) => !usedCell.has(q) && same(sv[q], wv) && pds.every((pd, i) => same(svP[i][q], val({ ...base, ...pd, ...over }, e.step), 1e-7)));
    if (!cs.length) continue;
    // the wrong number is also the RIGHT number of another step: the student's cell for that step shows it too, so
    // only a cell that builds on another such cell (a copy one step too far) is the mistake
    let c = cs[0];
    if (rightVal(wv, pds.map((pd) => val({ ...base, ...pd, ...over }, e.step)))) {
      const down = cs.filter((q) => cs.some((o) => o !== q && chainOf(raw, q).includes(o)));
      if (!down.length) continue;
      c = down[down.length - 1];
    }
    hits.push({ ...e, cell: c, value: wv, right: cv }); usedCell.add(c); usedStep.add(e.step);
  }
  if (!hits.length) return null;
  // the whole answer explained: the model with all these mistakes gives exactly the student's answer
  const all = Object.assign({}, ...hits.map(overOf));
  const full = same(val({ ...base, ...all }, rAns), val(raw, ansRef)) && pds.every((pd) => same(val({ ...base, ...pd, ...all }, rAns), val({ ...raw, ...pd }, ansRef), 1e-7));
  return { hits, full };
}

// the model formula of a step, written with the student's own cells where they show the same step, else worked
// out from the question's numbers
const inside = (n, R) => { const a = String(n.a || '').replace(/\$/g, ''), b = String(n.b || '').replace(/\$/g, ''); if (!a || !b) return false; const c = R.charCodeAt(0), r = +R.slice(1); return c >= Math.min(a.charCodeAt(0), b.charCodeAt(0)) && c <= Math.max(a.charCodeAt(0), b.charCodeAt(0)) && r >= Math.min(+a.slice(1), +b.slice(1)) && r <= Math.max(+a.slice(1), +b.slice(1)); };
export function mapFormula(ref, data, raw, step, avoid) {
  try {
    const base = { ...data, ...ref.cells }, M = new SheetModel(base), S = new SheetModel(raw);
    const cand = Object.keys(raw).filter((c) => data[c] === undefined && String(raw[c])[0] === '=' && (!avoid || (c !== avoid && !chainOf(raw, c).includes(avoid))));
    const svals = Object.fromEntries(cand.map((c) => [c, (() => { try { return S.value(c); } catch (_) { return NaN; } })()]));
    // two steps can show the same number by chance (bought back = left, one payment a year): the cell must also follow
    // the step when the question numbers move
    const pds = [moved(data, 7), moved(data, 29), moved(data, 53, 1), moved(data, 41, 2)], MP = pds.map((pd) => new SheetModel({ ...base, ...pd })), SP = pds.map((pd) => new SheetModel({ ...raw, ...pd }));
    const at = (X, c) => { try { return X.value(c); } catch (_) { return NaN; } };
    // (a sheet written out for 7 years cannot follow when the 7 moves: then the first three tests must do)
    const follows = (q, R, k) => same(svals[q], at(M, R)) && MP.slice(0, k).every((m, i) => { const v = at(m, R); return !isNum(v) || same(at(SP[i], q), v, 1e-7); });
    const find = (R) => cand.find((q) => follows(q, R, 4)) || cand.find((q) => follows(q, R, 3));
    const nxt = (c, dc, dr) => String.fromCharCode(c.charCodeAt(0) + dc) + (+c.slice(1) + dr);
    // a range of model cells: the student's own row or column that shows the same steps, else (in a SUM) every part
    // written out. Model cells that are just 0 are left out of a sum.
    const range = (n, fn, d) => {
      const a = String(n.a).replace(/\$/g, ''), b = String(n.b).replace(/\$/g, ''), dc = a[0] === b[0] ? 0 : 1, dr = dc ? 0 : 1, list = [];
      for (let c = a; ; c = nxt(c, dc, dr)) { list.push(c); if (c === b || list.length > 40) break; }
      const own = (c) => ref.cells[c] !== undefined && data[c] === undefined;
      const parts = fn === 'SUM' ? list.filter((c) => !(own(c) && /^=0$/.test(String(ref.cells[c]).replace(/\s/g, '')))) : list;
      if (!parts.length || !parts.every(own)) throw 0;
      for (const k of [4, 3]) for (const q of cand) for (const [c2, r2] of [[dc, dr], [1 - dc, 1 - dr]]) {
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
      return cand.find((q) => w.every(([v, X]) => !isNum(v) || same(at(X, q), v, 1e-7))) || null;
    };
    const go = (n, d, top) => {
      if (d > 8) throw 0;
      if (n.k === 'ref') { const R = n.v.replace(/\$/g, ''); if (ref.cells[R] === undefined || data[R] !== undefined) return n; const c = find(R); if (c) return { k: 'ref', v: c }; const cnt = at(M, R); if (Number.isInteger(cnt) && cnt > 2 && cnt < 100 && /COUNT/.test(ref.cells[R]) && new RegExp(`(?<![A-Z$\\d.])${cnt}(?![\\d.%])`).test(String((avoid && raw[avoid]) || ''))) return { k: 'num', v: cnt }; const t = ast(String(ref.cells[R])); if (!t) throw 0; return go(t, d + 1); }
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
    const f = tidy('=' + ser(go(t, 0, true)));
    return f.length <= 140 ? f : null;
  } catch (_) { return null; }
}
