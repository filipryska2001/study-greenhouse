// Mistake library + step check.
// js/mistakes/l<n>.js holds, for each exercise, the typical wrong ways to do one step of the model solution
// (js/refs/l<n>.js), each with a checked explanation: { step: 'D5', wrong: '=formula in model cells', why, fix }.
// A student's cell is matched to a library mistake by its number: the wrong formula, worked out on the model sheet
// with the same question numbers, gives exactly the number in the student's cell. The match must still hold when the
// question numbers are moved a little, so a number that is equal by chance does not count.
import { SheetModel, clock, free, chainOf, ast, ser, tidy } from './diagnose.js';
import { wide, wideAll, steps2, rowMates, KEEP, luckyLayout } from './rootcause.js';
import { findAfter, swapAfter } from './rx.js';

const isNum = (v) => typeof v === 'number' && isFinite(v);
const same = (u, v, rel = 1e-9) => isNum(u) && isNum(v) && Math.abs(u - v) <= rel * Math.max(1e-6, Math.abs(v));
const val = (raw, c) => { try { return new SheetModel(raw).value(c); } catch (_) { return NaN; } };

// the question numbers moved a little (same rule as the repair check in explain.js)
function moved(data, seed, ints, amp = 1) {
  let k = seed; const rnd = () => ((k = (k * 16807) % 2147483647) / 2147483647);
  const pd = {};
  Object.keys(data).forEach((c) => {
    const r = String(data[c]), pct = /%\s*$/.test(r), v = parseFloat(r.replace('%', ''));
    if (!isFinite(v) || !/^\s*-?[\d.]+\s*%?\s*$/.test(r)) { pd[c] = r; return; }
    if (!pct && Number.isInteger(v) && Math.abs(v) < 100 && !(ints && v !== 0 && (ints === 1 ? Math.abs(v) === 1 : Math.abs(v) !== 12))) { pd[c] = r; return; }
    const g0 = (0.02 + 0.06 * rnd()) * amp, nv = v * (!pct && v > 0.9 && v < 1 ? 1 - g0 : 1 + g0); pd[c] = pct ? `${+nv.toFixed(6)}%` : String(+nv.toPrecision(10));
  });
  return pd;
}

const pairText = (e) => /\+/.test(String(e.id || '')) || /two mistakes|two things|an earlier step/i.test(String(e.why || ''));
// a text about a number typed with a slip is only true when a number is typed in the cell (or in a cell it is made of)
const TYPO = /digits? (?:\w+ )?(?:changed|swapped)|swapped digits|typing mistake|typed [^.]* by hand/i;
const typedUp = (raw, data, c) => chainOf(raw, c).filter((q) => data[q] === undefined).some((q) => { const r = String(raw[q] ?? '').trim(); return r !== '' && findAfter(r, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()').some((t) => ![0, 1, 2, 12, 100, 365].includes(parseFloat(t))); });
const mainOf = new WeakMap(); // layout -> the first layout of the exercise
const wrongV = new WeakMap(); // the wrong numbers of a library, worked out once

// the library entries for one answer that the student's sheet shows, in the order of the solution's steps
export function libMatch({ raw, data, ref, ai, ansRef, ban = null }) {
  if (!ref || !Array.isArray(ref.lib) || !ref.lib.length || !ref.answers || !ref.answers[ai]) return null;
  if (Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null; // data moved: no fair test
  const base = { ...data, ...ref.cells }, rAns = ref.answers[ai];
  const order = Object.keys(ref.cells), deps = new Set(chainOf(base, rAns));
  const mine = chainOf(raw, ansRef).filter((c) => data[c] === undefined && String(raw[c] ?? '')[0] === '=');
  const S = new SheetModel(raw), M = new SheetModel(base), S0v = () => { try { return S.value(ansRef); } catch (_) { return NaN; } };
  const sv = Object.fromEntries(mine.map((c) => [c, (() => { try { return S.value(c); } catch (_) { return NaN; } })()]));
  // with other cash flows there may be no rate at all (IRR gives an error): then move the numbers only a little
  const mAns = (pd) => val({ ...base, ...pd }, rAns), sAns = (pd) => val({ ...raw, ...pd }, ansRef), soft = [7, 13].map((s) => { const pd = moved(data, s); return isNum(mAns(pd)) && (isNum(sAns(pd)) || !isNum(S0v())) ? pd : [s, 29, 31, 37].map((q) => moved(data, q, 0, 0.15)).find((d) => isNum(mAns(d)) && isNum(sAns(d))) || pd; });
  const pds = soft;
  const svP = pds.map((pd) => { const S2 = new SheetModel({ ...raw, ...pd }); return Object.fromEntries(mine.map((c) => [c, (() => { try { return S2.value(c); } catch (_) { return NaN; } })()])); });
  const MP = pds.map((pd) => new SheetModel({ ...base, ...pd }));
  const rightVal = (v, vp) => order.some((R) => { try { return same(M.value(R), v) && MP.every((m, i) => same(m.value(R), vp[i], 1e-7)); } catch (_) { return false; } });
  const overOf = (e) => (e.over && typeof e.over === 'object' ? e.over : { [e.step]: e.wrong });
  const entries = ref.lib.filter((e) => e && !(ban && ban.has(e.id)) && deps.has(e.step) && (typeof e.wrong === 'string' || (e.over && typeof e.over[e.step] === 'string'))).sort((x, y) => order.indexOf(x.step) - order.indexOf(y.step));
  const t0 = clock(), cv0 = {}, right0 = (R) => (cv0[R] === undefined ? (cv0[R] = M.value(R)) : cv0[R]);
  const vals = Object.values(sv).filter(isNum), ansV = val(raw, ansRef), ansP = pds.map((pd) => val({ ...raw, ...pd }, ansRef));
  if (!wrongV.has(ref.lib)) wrongV.set(ref.lib, new Map());
  const memo = wrongV.get(ref.lib), plainV = (e) => { if (!memo.has(e)) free(() => memo.set(e, val({ ...base, ...overOf(e) }, e.step))); return memo.get(e); };
  // a filled cell that follows a right step in every world, and the wrong formula does not: the number is the same today by chance (two days above the limit)
  // every cell of this filled column shows its own step of the first layout, for all rows: no mistake sits there
  const colOk = new Map(); const wholeColumn = (c) => { const m0 = mainOf.get(ref) || ref, cs = [c, ...rowMates(raw, data, c)].sort((x, y) => x.slice(1) - y.slice(1)); if (cs.length < 3 || cs.some((x) => x[0] !== c[0])) return false; const k = cs[0]; if (colOk.has(k)) return colOk.get(k); let ok = false;
    try { const g = (X, q) => { try { return X.value(q); } catch (_) { return NaN; } }, W = [101, 211, 307, 401, 503, 601].map((q) => wideAll(data, q * 7919)).map((d) => [new SheetModel({ ...raw, ...d }), new SheetModel({ ...data, ...m0.cells, ...d })]), at1 = Object.keys(m0.cells).find((R) => cs.every((x, i) => { const q = R[0] + (+R.slice(1) + i); return m0.cells[q] !== undefined && W.every(([s, m]) => same(g(s, x), g(m, q), 1e-7)); })); ok = !!at1 && m0.cells[at1[0] + (+at1.slice(1) - 1)] === undefined && m0.cells[at1[0] + (+at1.slice(1) + cs.length)] === undefined; } catch (_) { ok = false; } colOk.set(k, ok); return ok; };
  let bigW = null; const okBig = new Map(); const truly = (c, over, step) => { try {
    if (!bigW) bigW = [101, 211, 307, 401, 503, 601, 701, 809].map((q) => wideAll(data, q * 7919)).map((d) => ({ d, S: new SheetModel({ ...raw, ...d }), M: new SheetModel({ ...base, ...d }) })); const g = (X, q) => { try { return X.value(q); } catch (_) { return NaN; } };
    if (!okBig.has(c)) okBig.set(c, order.some((R) => bigW.every((w) => same(g(w.S, c), g(w.M, R), 1e-7)))); return okBig.get(c) && bigW.some((w) => !same(val({ ...base, ...w.d, ...over }, step), g(w.S, c), 1e-7));
  } catch (_) { return false; } };
  // the student's cell that shows the wrong number of this entry. under = the mistakes already found before it
  const cellFor = (e, used, under) => {
    const over = { ...under, ...overOf(e) }, stacked = under && Object.keys(under).length;
    const wv = stacked ? val({ ...base, ...over }, e.step) : plainV(e), cv = right0(e.step);
    if (!isNum(wv) || same(wv, cv, 1e-7) || !vals.some((v) => same(v, wv))) return null;
    const counts = (f) => /\bCOUNT[A-Z]*\(/i.test(String(f)), noCount = !counts(Object.values(over).join(' ')) && !counts(ref.cells[e.step]) && /\b(?:70|69|72)\b/.test(Object.values(over).join(' ')); // counted rows of a table are no rule of 70
    const cs = mine.filter((q) => !(noCount && counts(raw[q])) && !used.has(q) && same(sv[q], wv) && pds.every((pd, i) => same(svP[i][q], val({ ...base, ...pd, ...over }, e.step), 1e-7)));
    if (!cs.length || (TYPO.test(String(e.why || '')) && !cs.some((q) => typedUp(raw, data, q)))) return null;
    // the wrong number is also the RIGHT number of another step: the student's cell for that step shows it too, so
    // only a cell that builds on another such cell (a copy one step too far) or the answer cell itself is the mistake
    if (cs.every((q) => KEEP.has(q))) return null; const free = cs.filter((q) => !KEEP.has(q)); let c = free[0];
    // D5 only copies D3, and D3 also feeds another answer that is right: the copy is the mistake, not the cell it copies
    { const cp = free.find((q) => q !== c && String(raw[q]).replace(/[=$\s]/g, '') === c); if (cp) { const way = new Set(chainOf(raw, ansRef)); if (Object.keys(raw).some((x) => data[x] === undefined && !way.has(x) && x !== ansRef && order.some((R) => { const v = val(raw, x); return v !== 0 && same(M.value(R), v); }) && new RegExp(`(?:^|[^A-Z])${c}(?!\\d)`).test(String(raw[x]).replace(/\$/g, '')))) c = cp; } }
    // MAX or MIN over a row of tries: a cell in that row shows the right number, so the picking cell itself is wrong
    if (c !== ansRef && cs.includes(ansRef) && e.step === rAns) { const t = ast(String(raw[ansRef])); if (t && t.k === 'fn' && /^(MAX|MIN)$/.test(t.name) && t.args.some((q) => q.k === 'range' && inside(q, c) && mine.some((x) => inside(q, x) && same(sv[x], cv)))) c = ansRef; }
    if (rightVal(wv, pds.map((pd) => val({ ...base, ...pd, ...over }, e.step)))) {
      const down = free.filter((q) => cs.some((o) => o !== q && chainOf(raw, q).includes(o)));
      if (down.length) c = down[down.length - 1]; else if (cs.includes(ansRef) && e.step === rAns) c = ansRef; else return null;
    }

    if (c !== ansRef && !/^=\s*\$?[A-Z]\$?\d+\s*$/.test(String(raw[c])) && rowMates(raw, data, c).length && (truly(c, over, e.step) || wholeColumn(c))) return null;
    // the same slip in a whole column: every cell of the student that shows it
    const cells = Object.keys(over).length > 1 && Object.keys(overOf(e)).length > 1 ? Object.keys(overOf(e)).map((R) => { const w = val({ ...base, ...over }, R); return isNum(w) && !same(w, right0(R), 1e-7) ? { step: R, cell: mine.find((q) => !used.has(q) && same(sv[q], w)) } : null; }).filter((x) => x && x.cell) : [];
    return { ...e, cell: c, value: wv, right: cv, cells };
  };
  // the whole answer explained: the model with all these mistakes gives exactly the student's answer
  const fullOf = (hits, worlds = pds, ap = ansP) => { const all = Object.assign({}, ...hits.map(overOf)); return same(val({ ...base, ...all }, rAns), ansV) && worlds.every((pd, i) => same(val({ ...base, ...pd, ...all }, rAns), ap[i], 1e-7)); };
  const late = () => clock() - t0 > 400, none = new Set();
  const cand = entries.map((e) => cellFor(e, none, null)).filter(Boolean);
  // several known mistakes give this same number in the same cell: the one that is written like the formula of the student
  const looks = (list) => {
    const h0 = list[0], l = list.filter((h) => h.cell === h0.cell && h.step === h0.step && (h === h0 || !pairText(h))).slice(0, 8); if (l.length < 2 || pairText(h0) || l.every((h) => h.why === h0.why) || !/[A-Z]\$?\d/.test(String(raw[h0.cell])) || /^=\s*-?\$?[A-Z]\$?\d+\s*$/.test(String(raw[h0.cell]))) return h0;
    noOwn = true; const d = l.map((h) => { try { const f = mapFormula({ ...ref, cells: { ...ref.cells, ...overOf(h) } }, data, raw, h.step, h.cell); return f ? steps2(String(raw[h.cell]), f).d + (/~/.test(String(h.id)) && h !== h0 ? 2 : 0) : 99; } catch (_) { return 99; } }), k = d.indexOf(Math.min(...d)); noOwn = false;
    if (globalThis.__XP_LOOKS && k) globalThis.__XP_LOOKS(raw[h0.cell], l.map((h, i) => [h.id, d[i]]));
    return d[k] <= 3 && d[0] - d[k] >= 3 ? l[k] : h0; // clearly nearer, else the order of the list
  };
  // one text about two mistakes, while the first of the two sits in a cell of its own: two mistakes, each in its own cell
  const split = (h, firm) => {
    if (globalThis.__XP_SPLIT === 0) return null;
    const up = new Set(chainOf(raw, h.cell).filter((c) => c !== h.cell));
    // two helper cells are wrong and the cell below them is fine: with both put right, the answer is right
    const ups = cand.filter((q) => up.has(q.cell) && !pairText(q) && !fullOf([q])).slice(0, 12), puts = (l) => same(val({ ...raw, ...Object.fromEntries(l.map((q) => [q.cell, String(q.right)])) }, ansRef), right0(rAns), 1e-7);
    for (const q of ups) for (const g of ups) { if (late()) break; if (q.cell === g.cell || q.step === g.step || order.indexOf(q.step) > order.indexOf(g.step) || !puts([q, g]) || !fullOf([q, g])) continue; return { hits: [q, g], full: true }; }
    if (!pairText(h)) return null;
    for (const q of cand) { if (late()) break; if (!up.has(q.cell) || q.step === h.step || fullOf([q]) || pairText(q)) continue; for (const e of entries) { if (e.step !== h.step || e.id === h.id || pairText(e) || late()) continue; const g = cellFor(e, new Set([q.cell]), overOf(q)); if (g && g.cell === h.cell && fullOf([q, g])) return { hits: [q, g], full: true }; } }
    return null;
  };
  // one mistake that explains everything. If several do: the one that also holds when the whole numbers move
  const one = cand.filter((h) => fullOf([h]));
  if (one.length) {
    if (one.length > 1) { const w2 = [moved(data, 53, 1), moved(data, 41, 2)], a2 = w2.map((pd) => val({ ...raw, ...pd }, ansRef)), firm = one.filter((h) => fullOf([h], w2, a2)); if (firm.length) return split(looks(firm), true) || { hits: [looks(firm)], full: true, firm: true }; }
    { const w2 = [moved(data, 53, 1), moved(data, 41, 2)]; const h = looks(one), firm = fullOf([h], w2, w2.map((pd) => val({ ...raw, ...pd }, ansRef))); return split(h, firm) || { hits: [h], full: true, firm }; }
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

// One mistake is found in a cell (hit). The step in that cell builds on earlier steps: does the student have a cell for one of
// them that is wrong too? Only when that cell shows exactly the number of a known mistake (also with moved numbers), when no
// other cell has the right number, and when the repaired formula then uses it. A cell that the wrong formula uses already is
// left out: the found mistake was worked out with it. Returns that second hit or null.
export function alsoWrong({ raw, data, ref, ai, ansRef, hit }) {
  try {
    if (pairText(hit) || /~/.test(String(hit.id)) || !Array.isArray(ref.lib)) return null; const base = { ...data, ...ref.cells }, t0 = clock(), need = new Set(chainOf(base, hit.step)), order = Object.keys(ref.cells), at = (X, c) => { try { return X.value(c); } catch (_) { return NaN; } };
    const S = new SheetModel(raw), M = new SheetModel(base), pds = [moved(data, 7), moved(data, 13)], SP = pds.map((pd) => new SheetModel({ ...raw, ...pd })), MP = pds.map((pd) => new SheetModel({ ...base, ...pd })), goal = at(M, ref.answers[ai]), givenV = Object.keys(data).map((c) => at(M, c)).filter(isNum);
    const cs = Object.keys(raw).filter((c) => data[c] === undefined && c !== hit.cell && !KEEP.has(c) && String(raw[c])[0] === '=' && /[A-Z]\$?\d/.test(String(raw[c])) && !chainOf(raw, c).includes(hit.cell) && isNum(at(S, c))).slice(0, 25), under = new Set(chainOf(raw, hit.cell)), isRight = (R) => cs.some((c) => same(at(S, c), at(M, R)));
    // the wrong cell works this step out inside its own formula, and right: the other cell is not on the way to this answer
    const inside1 = []; (function go(n) { if (!n) return; if (n.k === 'bin' || n.k === 'fn') { const f = '=' + ser(n); inside1.push([S, ...SP].map((X, i) => val({ ...raw, ...(i ? pds[i - 1] : {}), Z199: f }, 'Z199'))); } [n.l, n.r, n.e, ...(n.args || [])].forEach(go); })(ast(String(raw[hit.cell]))); const inline = (R) => inside1.some((v) => same(v[0], at(M, R)) && MP.every((m, i) => same(v[i + 1], at(m, R), 1e-7)));
    const later = (c) => c[0] === hit.cell[0] && +c.slice(1) > +hit.cell.slice(1); // a cell below the found one is the work for another answer
    const wrong = cs.filter((c) => { const v = at(S, c); return !under.has(c) && !later(c) && ![0, 1].includes(v) && !givenV.some((g) => same(g, v)) && !order.some((R) => same(at(M, R), v)); }); if (!wrong.length) return null;
    if (!wrongV.has(ref.lib)) wrongV.set(ref.lib, new Map()); const memo = wrongV.get(ref.lib);
    for (const R of order) {
      if (R === hit.step || !need.has(R) || isRight(R) || inline(R)) continue; const list = [];
      for (const e of ref.lib) {
        if (!e || e.step !== R || pairText(e) || (typeof e.wrong !== 'string') || clock() - t0 > 250) continue; if (!memo.has(e)) free(() => memo.set(e, val({ ...base, [R]: e.wrong }, R)));
        const w = memo.get(e); if (!isNum(w)) continue; const c = wrong.find((q) => same(at(S, q), w) && pds.every((pd, i) => same(at(SP[i], q), val({ ...base, ...pd, [R]: e.wrong }, R), 1e-7))); if (c) list.push({ ...e, cell: c, value: w, right: at(M, R), cells: [] });
      }
      if (!list.length) continue; const c = list[0].cell, l = list.filter((x) => x.cell === c).slice(0, 6);
      const d = l.length < 2 ? [0] : l.map((h) => { const f = mapFormula({ ...ref, cells: { ...ref.cells, [R]: h.wrong } }, data, raw, R, c); return f ? steps2(String(raw[c]), f).d : 99; }), q = l[d.indexOf(Math.min(...d))];
      const f1 = mapFormula(ref, data, raw, R, c); if (!f1) continue; const r1 = { ...raw, [c]: f1 }, f2 = mapFormula(ref, data, r1, hit.step, hit.cell); if (!f2 || !chainOf({ ...r1, [hit.cell]: f2 }, hit.cell).includes(c)) continue;
      if (!same(val({ ...r1, [hit.cell]: f2 }, ansRef), goal, 1e-7) || !pds.every((pd, i) => same(val({ ...r1, [hit.cell]: f2, ...pd }, ansRef), at(MP[i], ref.answers[ai]), 1e-7))) continue;
      return q;
    }
  } catch (_) {} return null;
}

// A wrong step typed as a plain number (or worked out from typed numbers): no test with moved numbers is possible. When the
// number is exactly what a known mistake gives, and the whole answer follows from it, read the cell as that mistake.
// Returns { cell, was, v, set, id } or null. Several different mistakes with this number: null, no guess.
export function typedSlip({ raw, data, refs, ai, ansRef }) {
  if (!ansRef || Object.keys(data).some((c) => String(raw[c] ?? '') !== String(data[c]))) return null;
  const S = new SheetModel(raw), D = new SheetModel(data), t0 = clock(), at = (X, c) => { try { return X.value(c); } catch (_) { return NaN; } }, givenV = Object.keys(data).map((c) => at(D, c)).filter(isNum);
  const cs = chainOf(raw, ansRef).filter((c) => data[c] === undefined && String(raw[c] ?? '').trim() !== '' && !/[A-Z]\$?\d/i.test(String(raw[c])) && isNum(at(S, c))).slice(0, 5); if (!cs.length) return null;
  const pds = [moved(data, 7), moved(data, 13)]; let found = null;
  for (const c of cs) {
    const v = at(S, c), txt = String(raw[c]).trim(), pct = /%$/.test(txt), plain = txt[0] !== '=', dec = plain ? ((txt.replace('%', '').split('.')[1] || '').length + (pct ? 2 : 0)) : 15, digits = String(+Math.abs(v).toPrecision(12)).replace(/^0\.0*|\.|e.*$/g, '').length;
    const zeros = (String(Math.abs(v)).match(/0+$/) || [''])[0].length;
    const common = [0, 1, 2, 12, 100].includes(Math.abs(v)) || givenV.some((g) => same(g, v)), hit = (w) => isNum(w) && w !== 0 && v !== 0 && (same(w, v) || (plain && digits >= 3 && Math.abs(w - v) <= 0.5001 * 10 ** -dec) || (plain && Number.isInteger(v) && digits - zeros >= 4 && Math.abs(w - v) <= 0.5001 * 10 ** zeros));
    const good = [];
    for (const ref of refs) {
      if (!ref || !Array.isArray(ref.lib) || !ref.answers || !ref.answers[ai]) continue;
      const base = { ...data, ...ref.cells }, M = new SheetModel(base), ansM = at(M, ref.answers[ai]), deps = new Set(chainOf(base, ref.answers[ai]));
      // the right number, only rounded: that is another mistake
      if (plain && Object.keys(ref.cells).some((R) => { const w = at(M, R); return isNum(w) && w !== v && Math.abs(w - v) <= Math.max((dec ? 1.0001 : 0.5001) * 10 ** -dec, 0.004 * Math.abs(w)) && same(val({ ...raw, [c]: String(w) }, ansRef), ansM, 1e-7); })) return null;
      for (const e of ref.lib) {
        if (clock() - t0 > 350 || !e || !deps.has(e.step) || (typeof e.wrong !== 'string' && !(e.over && typeof e.over[e.step] === 'string'))) continue;
        const over = e.over && typeof e.over === 'object' ? e.over : { [e.step]: e.wrong };
        if (!wrongV.has(ref.lib)) wrongV.set(ref.lib, new Map()); const memo = wrongV.get(ref.lib); if (!memo.has(e)) memo.set(e, val({ ...base, ...over }, e.step));
        const w = memo.get(e), r = at(M, e.step); if (!(hit(w) || (v === 0 && w === 0 && (/\bM(?:AX|IN)\(/.test(String(over[e.step])) || /\b(?:0|nothing|never)\b/.test(String(e.why || ''))))) || same(w, r, 1e-7)) continue;
        if (!same(val({ ...raw, [c]: String(r) }, ansRef), ansM, 1e-7)) continue; // with the right number of this step the answer is not right: another mistake too, or another step
        if (plain && v === 1 && Number.isInteger(r) && r > 1 && r < 20 && /\b(?:SUM|COUNT)|IF\(/i.test(String(ref.cells[e.step]))) continue; // 1 as a count says nothing about why
        const f = mapFormula({ ...ref, cells: { ...ref.cells, ...over } }, data, raw, e.step, c); if (!f || !/[A-Z]\$?\d/.test(f)) continue;
        const raw2 = { ...raw, [c]: f }; if (!same(val(raw2, c), w, 1e-7)) continue;
        const m = libMatch({ raw: raw2, data, ref, ai, ansRef }); if (!m || !m.full || m.hits.length !== 1 || m.hits[0].cell !== c) continue;
        good.push({ e: m.hits[0], ref, f, sig: pds.map((pd) => val({ ...raw2, ...pd }, c)), exact: same(w, v) });
      }
      if (good.length) break;
    }
    if (!good.length) continue;
    const g = good.some((x) => x.exact) ? good.filter((x) => x.exact) : good, whys = new Set(g.map((x) => x.e.why));
    if (whys.size > 1 && (common || g.some((x) => !x.sig.every((u, i) => same(u, g[0].sig[i], 1e-7))))) continue;
    if (found) return null;
    found = { cell: c, was: txt, v, set: { [c]: g[0].f }, id: g[0].e.id, step: g[0].e.step };
  }
  return found;
}

// the model formula of a step, written with the student's own cells where they show the same step, else worked
// out from the question's numbers
const inside = (n, R) => { const a = String(n.a || '').replace(/\$/g, ''), b = String(n.b || '').replace(/\$/g, ''); if (!a || !b) return false; const c = R.charCodeAt(0), r = +R.slice(1); return c >= Math.min(a.charCodeAt(0), b.charCodeAt(0)) && c <= Math.max(a.charCodeAt(0), b.charCodeAt(0)) && r >= Math.min(+a.slice(1), +b.slice(1)) && r <= Math.max(+a.slice(1), +b.slice(1)); };
const zeros = (d) => Object.fromEntries(Object.entries(d).map(([c, r], i) => [c, String(r).trim() === '0' ? String(0.037 + 0.011 * i) : r]));
// a formula that compares or subtracts a part with itself (G7=G7, B3-B3)
const selfie = (f) => { let bad = false; (function walk(q) { if (!q) return; if (q.k === 'bin' && '=<>=-/'.includes(q.op) && q.l.k !== 'num' && ser(q.l) === ser(q.r)) bad = true; [q.l, q.r, q.e, ...(q.args || [])].forEach(walk); })(ast(f)); return bad; };
// the same formula, written plainer: minus (minus B3 times x) is B3 times x, and COUNT(B3:B7)-1-2 is just 2
const plainer = (t, data) => {
  const kids = (q, f) => (q.k === 'bin' ? { ...q, l: f(q.l), r: f(q.r) } : q.k === 'neg' || q.k === 'pct' ? { ...q, e: f(q.e) } : q.k === 'fn' ? { ...q, args: q.args.map(f) } : q);
  const strip1 = (q) => (q.k === 'neg' ? q.e : q.k === 'bin' && '*/'.includes(q.op) && strip1(q.l) ? { ...q, l: strip1(q.l) } : null);
  const count = (q) => (q.k === 'num' ? 1 : q.k === 'bin' && '+-'.includes(q.op) ? (count(q.l) < 0 || count(q.r) < 0 ? -99 : count(q.l) + count(q.r)) : q.k === 'fn' && q.name === 'COUNT' && q.args.length === 1 && q.args[0].k === 'range' ? 0 : -99);
  const go = (q) => { if (q.k === 'neg') { const x = strip1(q.e); if (x) return go(x); } if (q.k === 'bin' && count(q) >= 2 && ser(q).includes('COUNT')) { const v = val({ ...data, Z199: '=' + ser(q) }, 'Z199'); if (Number.isInteger(v) && v >= 0) return { k: 'num', v }; } return kids(q, go); };
  return go(t);
};
let noOwn = false; // while texts are compared, the formula is written the plain way
export function mapFormula(ref, data, raw, step, avoid, plain = false) {
  if (plain) return mapTry(ref, data, raw, step, avoid, new Set(Object.keys(raw)));
  let f = mapTry(ref, data, raw, step, avoid, new Set());
  // a new formula never uses a cell further down that belongs to later work, and never runs in a circle
  if (f && avoid && raw[avoid] !== undefined) { const own = new Set([...(String(raw[avoid]).replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []), ...chainOf(raw, avoid)]), us = [...new Set((f.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []))].filter((c) => data[c] === undefined && !own.has(c)), bad = us.filter((c) => c === avoid || chainOf(raw, c).includes(avoid)), low = rowMates(raw, data, avoid).length ? [] : us.filter((c) => c[0] === avoid[0] && +c.slice(1) > +avoid.slice(1)); if (bad.length || low.length) { const g = mapTry(ref, data, raw, step, avoid, new Set([...bad, ...low])); if (g && (bad.length || (g.length <= 45 && !selfie(g)))) f = g; else if (bad.length) f = null; } }
  if (!f || !selfie(f)) return f;
  const shy = new Set((f.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []).filter((c) => data[c] === undefined)), g = mapTry(ref, data, raw, step, avoid, shy);
  return g && !selfie(g) ? g : f;
}
function mapTry(ref, data, raw, step, avoid, shy) {
  try {
    const mateSet = new Set();
    // the other rows of a filled column hold their own numbers: a row is not built on another row, unless the student does so already
    if (avoid && /[A-Z]\$?\d/.test(String(raw[avoid] || ''))) { const ms = rowMates(raw, data, avoid).filter((c) => !new RegExp(`(?:^|[^A-Z])${c}(?!\\d)`).test(String(raw[avoid]).replace(/\$/g, ''))); ms.forEach((c) => mateSet.add(c)); }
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
    const idle = {}; // a number the cell uses, but that changes nothing there (B3*0)
    const typedIn = (q, R) => {
      const has = new Set(chainOf(raw, q)), want = new Set(chainOf(base, R)), num = (x) => data[x] !== undefined && isNum(at(M, x)), miss = [...want].filter((x) => num(x) && !has.has(x)), more = [...has].filter((x) => num(x) && !want.has(x)); if (!miss.length && !more.length) return false;
      const few = (v) => Number.isInteger(v) && Math.abs(v) <= 60 && v !== 0; if (at(M, R) === 0 || more.filter((x) => !few(at(M, x))).length > 1 || !more.every((x) => few(at(M, x)) || ((q + x) in idle ? idle[q + x] : (idle[q + x] = [1.13, 0.71].every((k) => same(val({ ...raw, [x]: String(at(M, x) * k + 0.017) }, q), svals[q])))))) return false; // 7 years written out as 7 steps
      const lits = [...has].filter((x) => data[x] === undefined).concat(q).flatMap((x) => findAfter(raw[x], 'A-Z$\\d.', '\\d+(?:\\.\\d+)?%?')).map((t) => (t.endsWith('%') ? parseFloat(t) / 100 : +t));
      if (!miss.every((x) => { const v = at(M, x); return v === 0 || few(v) || lits.some((w) => same(w, v)); })) return false;
      const keep = Object.fromEntries([...miss, ...more].map((x) => [x, data[x]]));
      return [0, 1, 5, 6].every((i) => { const v = val({ ...base, ...pds[i], ...keep }, R); return !isNum(v) || same(val({ ...raw, ...pds[i], ...keep }, q), v, 1e-7); });
    };
    // the student's cell also uses a number that is 0 (nobody has it yet in year 0): that is the same step
    const extra0 = (q, R) => { const has = new Set(chainOf(base, R)), more = chainOf(raw, q).filter((x) => data[x] !== undefined && isNum(at(M, x)) && !has.has(x)); return at(M, R) !== 0 && more.some((x) => at(M, x) === 0) && MP.every((m, i) => { const v = at(m, R); return i === 4 || !isNum(v) || same(at(SP[i], q), v, 1e-7); }); };
    const inUse = new Set(String((avoid && raw[avoid]) || '').replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []); // two cells show the step: the one the student uses here already
    const own = {}, find = (R) => { if (own[R] !== undefined) return own[R]; const u = uses(base, R), eq = cand.filter((q) => same(svals[q], at(M, R)) && !shy.has(q)); if (eq.length > 1) eq.sort((x, y) => steps2(String(raw[x]), String(ref.cells[R])).d - steps2(String(raw[y]), String(ref.cells[R])).d + 1.5 * ((inUse.has(y) ? 1 : 0) - (inUse.has(x) ? 1 : 0))); const deps = eq.filter((q) => uses(raw, q) === u); const yes = [0, 1].includes(at(M, R)) && /^=IF\(/i.test(String(ref.cells[R])); if (yes) return (own[R] = deps.find((q) => follows(q, R, 7)) || deps.find((q) => follows(q, R, 5)) || null); /* a 1 or 0 of another row is not this row */ return (own[R] = deps.find((q) => follows(q, R, 7)) || deps.find((q) => follows(q, R, 5)) || eq.find((q) => follows(q, R, 7)) || eq.find((q) => extra0(q, R)) || deps.find((q) => follows(q, R, 3)) || eq.find((q) => typedIn(q, R)) || eq.find((q) => !Object.values(data).some((z) => String(z).trim() === '0') && follows(q, R, 4) && at(M, R) !== 0) || null); };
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
      if (d === 0 || (n.k === 'bin' ? !'+-*/^'.includes(n.op) : n.k === 'fn' ? /^(IF|COUNT|NA|MAX|MIN)$/.test(n.name) : n.k !== 'neg')) return null;
      const f = '=' + ser(n); if (!/[A-Z]\d/.test(f)) return null;
      const w = [base, ...pds.map((pd) => ({ ...base, ...pd }))].map((b, i) => [val({ ...b, Z199: f }, 'Z199'), i ? SP[i - 1] : S]);
      if (!isNum(w[0][0])) return null;
      const dull = (n.k === 'bin' ? [n.l, n.r] : []).some((x) => same(val({ ...base, Z199: '=' + ser(x) }, 'Z199'), w[0][0])), hits = cand.filter((q) => !shy.has(q) && !mateSet.has(q) && w.every(([v, X]) => !isNum(v) || same(at(X, q), v, 1e-7)));
      if (!dull) { const small = n.k === 'bin' && n.l.k === 'ref' && n.r.k === 'ref' && [n.l, n.r].every((x) => data[x.v] !== undefined || find(x.v)); return hits.find((q) => !small || steps2(String(raw[q]), f).d <= 3) || null; } // D2-B3 is plainer than another cell that is always the same
      // minus 0, times 1: keep the part, unless the student's cell is made of all the same numbers
      const us = chainOf({ ...base, Z199: f }, 'Z199').filter((x) => data[x] !== undefined && isNum(at(M, x))).sort().join(); return hits.find((q) => uses(raw, q) === us) || null;
    };
    // the student wrote this part already, with a cell of his own in it (1-D1 for the equity share): keep it as it is
    const ownUsed = []; let ownP = null; const mine = (n) => {
      if (!avoid || noOwn || /\bM(?:AX|IN)\(/.test(ser(n)) || !'+-*/^'.includes(n.op)) return null; if (!ownP) { ownP = []; const t = ast(String(raw[avoid] || '')); (function walk(q, first) { if (!q || q.k === 'range') return; if (!first && q.k === 'bin' && '+-*/^'.includes(q.op)) { const s = ser(q), rs = s.replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(])/g) || []; if (rs.some((x) => cand.includes(x)) && rs.length && !s.includes(':')) ownP.push({ q, v: [S, ...SP].map((X, i) => val({ ...raw, ...(i ? pds[i - 1] : {}), Z199: '=' + s }, 'Z199')) }); } [q.l, q.r, q.e, ...(q.args || [])].forEach((x) => walk(x, false)); })(t, true); }
      if (!ownP.length) return null; const f = '=' + ser(n), w = [base, ...pds.map((pd) => ({ ...base, ...pd }))].map((b) => val({ ...b, Z199: f }, 'Z199')); if (!isNum(w[0]) || [0, 1].includes(w[0])) return null; const h = ownP.find((o) => w.every((v, i) => !isNum(v) || same(o.v[i], v, 1e-7))); return h ? h.q : null;
    };
    // D3*B3 gives the same as D3*B3-D2 today because D2 is 0: a cell that the student uses here and that the step needs is never dropped
    const drops = (n, kept, c = '') => { const has = (f, q) => new RegExp(`(?:^|[^A-Z])${q}(?!\\d)`).test(String(f).replace(/\$/g, '')); return [...new Set(ser(n).replace(/\$/g, '').match(/[A-Z]\d{1,3}(?![\d(:])/g) || [])].map((R) => (ref.cells[R] !== undefined && data[R] === undefined && c ? find(R) : R)).some((q) => q && q !== c && inUse.has(q) && at(S, q) === 0 && !has(kept, q)); };
    const go = (n, d, top) => {
      if (d > 8) throw 0;
      if (n.k === 'ref') { const R = n.v.replace(/\$/g, ''); if (ref.cells[R] === undefined || data[R] !== undefined) return n; const c = find(R); if (c) return { k: 'ref', v: c }; const cnt = at(M, R); if (Number.isInteger(cnt) && cnt > 2 && cnt < 100 && /COUNT/.test(ref.cells[R]) && new RegExp(`(?:^|[^A-Z$\\d.])${cnt}(?![\\d.%])`).test(String((avoid && raw[avoid]) || ''))) return { k: 'num', v: cnt }; const t = ast(String(ref.cells[R])); if (!t) throw 0; return go(t, d + 1); }
      if (n.k === 'range') { const inRange = Object.keys(ref.cells).some((R) => data[R] === undefined && inside(n, R)); if (!inRange) return n; const r = range(n, '', d); return r; }
      if (n.k === 'bin') { const c = top ? null : part(n, 1); if (c && !drops(n, String(raw[c]), c)) return { k: 'ref', v: c }; const x = { ...n, l: go(n.l, d), r: go(n.r, d) }, o = top ? null : mine(n); if (o && ser(o).length < ser(x).length - 1 && !drops(x, ser(o))) { ownUsed.push(ser(o)); return o; } return x; }
      if (!top && (n.k === 'neg' || n.k === 'fn') && !(n.k === 'neg' && (n.e.k === 'ref' || n.e.k === 'num'))) { const c = part(n, 1); if (c) return { k: 'ref', v: c }; }
      if (n.k === 'neg' || n.k === 'pct') return { ...n, e: go(n.e, d) };
      if (n.k === 'fn' && n.name === 'SUM' && n.args.length === 1 && n.args[0].k === 'range') { const inRange = Object.keys(ref.cells).some((R) => data[R] === undefined && inside(n.args[0], R)); if (!inRange) return n; const r = range(n.args[0], 'SUM', d); return r.sum || { ...n, args: [r] }; }
      // IF(test, IF(test, x, 0), 0) picks the one year that counts: for this sheet only x is needed
      if (n.k === 'fn' && n.name === 'IF' && n.args.length === 3 && n.args[1].k === 'fn' && n.args[1].name === 'IF' && [n.args[2], n.args[1].args[2]].every((x) => x && x.k === 'num' && x.v === 0)) return go(n.args[1].args[1], d);
      if (n.k === 'fn') return { ...n, args: n.args.map((x) => go(x, d)) };
      return n;
    };
    const t = ast(String(ref.cells[step])); if (!t) return null;
    let f = tidy('=' + ser(plainer(go(t, 0, true), data)));
    // the student's part stands in the formula twice now (two costs that are equal in the best plan): then write the step out
    if (ownUsed.some((s) => f.replace(/\s/g, '').split(s.replace(/\s/g, '')).length > 2)) { const was = noOwn; noOwn = true; try { return mapTry(ref, data, raw, step, avoid, shy); } finally { noOwn = was; } }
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

export function linkNumbers(ref, data) { return ref && !linked.has(ref) ? free(() => linkOnce(ref, data)) : linkOnce(ref, data); }
function linkOnce(ref, data) {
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
    const top = one(ref);
    // a layout with a typed 1 (=1/(1+1) for a debt-equity ratio of 1) cannot tell two equal numbers apart: take the formula of the first layout for the same step
    const firm = (r) => { try { if (!r.answers.some((_, k) => luckyLayout(r, top, data, k))) return r; const M = new SheetModel({ ...data, ...r.cells }), T = new SheetModel({ ...data, ...top.cells }), ds = [moved(data, 7), moved(data, 13)], MW = ds.map((d) => new SheetModel({ ...data, ...r.cells, ...d })), TW = ds.map((d) => new SheetModel({ ...data, ...top.cells, ...d })), cells = { ...r.cells }; Object.keys(cells).forEach((c) => { if (top.cells[c] !== undefined && same(M.value(c), T.value(c)) && MW.every((m, i) => { const u = m.value(c), v = TW[i].value(c); return u === v || same(u, v); })) cells[c] = top.cells[c]; }); const q = { ...r, cells }, N = new SheetModel({ ...data, ...cells }); return Object.keys(cells).every((c) => { const u = M.value(c), v = N.value(c); return u === v || same(u, v); }) && q.answers.filter((_, k) => luckyLayout(q, top, data, k)).length < r.answers.filter((_, k) => luckyLayout(r, top, data, k)).length ? q : r; } catch (_) { return r; } };
    const alts = (ref.alts || []).map(one).map(firm);
    alts.concat(ref.alts || []).forEach((r) => { if (r !== top && !mainOf.has(r)) mainOf.set(r, top); });
    if (top !== ref || alts.some((x, k) => x !== ref.alts[k])) out = { ...top, alts: ref.alts ? alts : undefined };
  } catch (_) { out = ref; }
  linked.set(ref, out); return out;
}

// one shown formula: the typed numbers that stand in exactly one cell of the question, and that the student did not type there
export function linkFormula(f, data, old = '', cell = '') {
  try {
    if (f.includes('"')) return f; const D = new SheetModel(data), vals = Object.keys(data).filter((c) => c[0] !== 'A').map((c) => [c, D.value(c)]).filter(([, v]) => isNum(v));
    const g = swapAfter(f, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()', (t, i0) => { const v = t.endsWith('%') ? parseFloat(t) / 100 : +t; if (Number.isInteger(v) && v <= 12 || [0.5, 100, 365].includes(v) || old.includes(t)) return t; const m = vals.filter(([, w]) => Math.abs(w - v) <= 1e-12 * Math.max(1e-6, Math.abs(v))); if (m.length === 1 && m[0][0] !== cell) return m[0][0]; if (m.length || !Number.isInteger(v) || v < 50 || /^10+$/.test(t)) return t;
      // 6000 is 3 contracts times 2000 units: written as B1*B2
      const p = vals.flatMap(([a, x], i) => vals.slice(i + 1).filter(([, y]) => Number.isInteger(x) && Number.isInteger(y) && x > 1 && y > 1 && x * y === v).map(([b]) => [a, b])); if (p.length !== 1 || p[0].includes(cell)) return t; const b4 = f.slice(0, i0).trimEnd().slice(-1), af = f.slice(i0 + t.length).trimStart()[0]; return '/^'.includes(b4 || 'x') || af === '^' ? `(${p[0][0]}*${p[0][1]})` : `${p[0][0]}*${p[0][1]}`; });
    return g;
  } catch (_) { return f; }
}

// a shown formula in which EVERY typed number of the question can be read as one cell (40500*1.01 is B1*(1+B2)): written with
// the cells. When one number stays unknown the formula stays as the student typed it. Small whole numbers do not count.
export function linkWhole(f, data, cell = '') {
  try {
    if (typeof f !== 'string' || f[0] !== '=' || f.includes('"')) return f; const D = new SheetModel(data), vals = Object.keys(data).filter((c) => c[0] !== 'A' && c !== cell).map((c) => [c, D.value(c)]).filter(([, v]) => isNum(v) && v !== 0); let left = 0;
    const g = swapAfter(f, 'A-Z$\\d.:', '\\d+(?:\\.\\d+)?%?(?!\\()', (t, i0) => { const v = t.endsWith('%') ? parseFloat(t) / 100 : +t; if ((Number.isInteger(v) && v <= 12) || [0.5, 100, 365].includes(v)) return t;
      const eq = (k) => vals.filter(([, w]) => Math.abs(k(w) - v) <= 1e-12 * Math.max(1e-6, Math.abs(v))), m = eq((w) => w); if (m.length === 1) return m[0][0]; if (m.length) { left++; return t; }
      const p = Number.isInteger(v) || v >= 2 ? [] : [...eq((w) => 1 + w).map(([c]) => `(1+${c})`), ...eq((w) => 1 - w).map(([c]) => `(1-${c})`)]; if (p.length !== 1) { left++; return t; } return p[0]; });
    if (left || g === f) return f; const a = val({ ...data, Z199: g }, 'Z199'), b = val({ ...data, Z199: f }, 'Z199'); return !isNum(b) || same(a, b) ? g : f;
  } catch (_) { return f; }
}
