// "Explain my mistake" in Business Analytics looks at the whole sheet first, before js/explain.js looks at one answer:
//  1. a function that the sheet does not know
//  2. a number of the question that was changed (by Goal Seek, by Solver, or a typing slip)
//  3. a formula that was filled down without $ signs
//  4. an earlier answer that is wrong too: that one comes first
// Every repair is tried on a copy of the student's sheet. When the answer is not right then, nothing is said here.
import { SheetModel, shiftFormula } from '../sheet.js';
import { s, esc } from '../core.js';

const isNum = (v) => typeof v === 'number' && isFinite(v);
const same = (a, b, tol = 1e-6) => isNum(a) && isNum(b) && Math.abs(a - b) <= tol * Math.max(1e-6, Math.abs(b));
const COLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const REF = /(\$?)([A-Z])(\$?)(\d+)(?::(\$?)([A-Z])(\$?)(\d+))?(?![\d(A-Z])/g;
// text in quotes is no cell
const refs = (f) => { const out = []; String(f).toUpperCase().replace(/"[^"]*"/g, '').replace(REF, (m, a, c1, b, r1, d, c2, e, r2) => { if (!c2) { out.push(c1 + r1); return m; }
  for (let c = Math.min(COLS.indexOf(c1), COLS.indexOf(c2)); c <= Math.max(COLS.indexOf(c1), COLS.indexOf(c2)); c++) for (let r = Math.min(+r1, +r2); r <= Math.min(Math.max(+r1, +r2), 200); r++) out.push(COLS[c] + r); return m; }); return out; };
const isF = (t) => String(t ?? '').startsWith('=');
const chain = (raw, c, seen = new Set()) => { if (seen.has(c) || raw[c] === undefined || raw[c] === '') return seen; seen.add(c); if (isF(raw[c])) refs(raw[c]).forEach((d) => chain(raw, d, seen)); return seen; };
const valueIn = (raw, c) => { try { return new SheetModel(raw).value(c); } catch (_) { return NaN; } };
const box = (label, why, steps) => `<h4>Let's find the mistake in “${esc(label)}”</h4><p><b>What is wrong:</b> ${why}</p><p><b>How to fix it, step by step:</b></p><ol>${steps.map((t) => `<li>${t}</li>`).join('')}</ol>`;

// cells[j] = the cell that answer j is linked to ('' when a number was typed). oks[j] = answer j is right
export function firstLook({ ex, ai, model, data, cells, oks, solverRan = false }) {
  const raw = { ...model.raw }, a = ex.answers[ai], c0 = cells[ai]; if (!c0 || !isNum(a.value)) return null;
  const right = (R, j = ai) => same(valueIn(R, cells[j]), ex.answers[j].value, 1e-6), up = chain(raw, c0);
  if (right(raw)) return null;
  // 1. a name the sheet does not know
  for (const c of up) { const v = isF(raw[c]) ? model.value(c) : null; if (!v || v.error !== '#NAME?' || refs(raw[c]).some((d) => d !== c && model.value(d)?.error)) continue;
    const f = String(raw[c]).toUpperCase().match(/([A-Z][A-Z0-9.]*)\(/g) || []; if (!f.length) continue;
    return { html: box(a.label, `Cell ${c} shows #NAME?. ${esc(v.what || 'The sheet here does not know a name in this formula.')}`, [`Click cell ${c} and look at the names: ${[...new Set(f)].map((t) => `<code>${esc(t.slice(0, -1))}</code>`).join(', ')}.`, 'Type the first letters of the function again and pick it from the list. When it is not in the list, this sheet does not have it. Then use one of the functions from the lesson.']) }; }
  // 2. a changed number of the question
  const free = new Set(ex.solver && ex.solverCells ? ex.solverCells : []), moved = [...up].filter((c) => !free.has(c) && data[c] !== undefined && data[c] !== '' && !isNaN(+data[c]) && !isF(raw[c]) && raw[c] !== undefined && raw[c] !== '' && !same(+String(raw[c]).replace(/%$/, '') / (/%$/.test(String(raw[c])) ? 100 : 1), +data[c], 1e-9));
  if (moved.length && moved.length < 4) { const R = { ...raw }; moved.forEach((c) => { R[c] = data[c]; }); if (right(R)) return { html: box(a.label, `Your formula is fine. But ${moved.length > 1 ? 'numbers of the question were' : 'a number of the question was'} changed: ${moved.map((c) => `cell ${c} shows <b>${esc(String(raw[c]))}</b>, and the question says <b>${esc(String(data[c]))}</b>`).join('; ')}.`, [...moved.map((c) => `Click cell ${c}, type <b>${esc(String(data[c]))}</b> and press Enter.`), `Cell ${c0} then shows ${s(a.value, 4)}. That is the right answer.`, ...(solverRan ? ['Solver or Goal Seek writes its result over the old number. Next time, copy the old number to a free cell first.'] : [])]) }; }
  // 3. filled down (or to the right) without $
  const slip = noDollar({ raw, data, up, right, ex }); if (slip) return { html: box(a.label, slip.why, [...slip.steps, `Cell ${c0} then shows ${s(a.value, 4)}. That is the right answer.`]) };
  // 4. an earlier answer in the way
  const before = ex.answers.map((q, j) => j).filter((j) => j !== ai && cells[j] && cells[j] !== c0 && !oks[j] && isNum(ex.answers[j].value) && up.has(cells[j]) && !right(raw, j) && !(chain(raw, cells[j]).has(c0)));
  if (!before.length) return null;
  const first = before.find((j) => !before.some((k) => k !== j && chain(raw, cells[j]).has(cells[k]))) ?? before[0], R = { ...raw }; before.forEach((j) => { R[cells[j]] = String(ex.answers[j].value); });
  const q = ex.answers[first], intro = `Cell ${c0} uses cell ${cells[first]} (“${esc(q.label)}”), and that number is not right yet`;
  if (right(R)) return { html: box(a.label, `Nothing is wrong in cell ${c0} itself. ${intro}.`, [`Fix “${esc(q.label)}” first. Press <b>Explain my mistake</b> under that answer.`, `Then press Check again. Cell ${c0} follows by itself and is right.`]) };
  // both are wrong: the earlier one first, then this one, looked at with the right number in the earlier cell
  return { fixed: R, lead: `<p><b>First:</b> ${intro}. Fix it with <b>Explain my mistake</b> under that answer.</p><p><b>Then</b> there is one more mistake:</p>` };
}

function noDollar({ raw, data, up, right, ex }) {
  const done = {}, told = [], R = { ...raw }, line = [...up].filter((c) => isF(raw[c]));
  const tried = new Set();
  for (const [dc, dr] of [[0, 1], [1, 0]]) {
    const at = (c, k) => { const x = COLS.indexOf(c[0]) + k * dc, y = +c.slice(1) + k * dr; return x >= 0 && x < 26 && y > 0 ? COLS[x] + y : ''; };
    const starts = Object.keys(raw).filter((c) => isF(raw[c])).filter((c) => { const p = at(c, -1); return !(p && isF(raw[p]) && shiftFormula(String(raw[p]), dc, dr).replace(/\s/g, '').toUpperCase() === String(raw[c]).replace(/\s/g, '').toUpperCase()); }).sort((x, y) => chain(raw, x).size - chain(raw, y).size || (x < y ? -1 : 1));
    for (const c of starts) {
      const run = [c]; for (let k = 1; ; k++) { const d = at(c, k); if (!d || !isF(raw[d]) || shiftFormula(String(raw[c]), dc * k, dr * k).replace(/\s/g, '').toUpperCase() !== String(raw[d]).replace(/\s/g, '').toUpperCase()) break; run.push(d); }
      if (run.length < 3 || tried.has(c) || !run.some((d) => line.includes(d))) continue; tried.add(c);
      const f = String(raw[c]).toUpperCase(), L = [...f.replace(/"[^"]*"/g, (m) => '_'.repeat(m.length)).matchAll(REF)].filter((m) => (dr ? !m[3] || (m[6] && !m[7]) : !m[1] || (m[6] && !m[5]))); if (!L.length || L.length > 5) continue;
      // the column of the model with these numbers: the first row is right on the student's sheet
      const M = new SheetModel({ ...data, ...ex.ref.cells }), first = new SheetModel(R).value(c), want = Object.keys(ex.ref.cells).filter((d) => same(M.value(d), first)).map((d) => run.map((_, k) => at(d, k))).filter((W) => W.every((d) => d && isNum(M.value(d)))).map((W) => W.map((d) => M.value(d)));
      if (!want.length) continue; const now = new SheetModel(R); if (want.some((W) => W.every((v, k) => same(now.value(run[k]), v)))) continue;
      let hit = null; for (let m = 1; m < 2 ** L.length && !hit; m++) { const names = [];
        let g = f; [...L.keys()].reverse().forEach((i) => { if (!((m >> i) & 1)) return; const q = L[i], t = q[6] ? `$${q[2]}$${q[4]}:$${q[6]}$${q[8]}` : `$${q[2]}$${q[4]}`; names.unshift(q[6] ? `${q[2]}${q[4]}:${q[6]}${q[8]}` : q[2] + q[4]); g = g.slice(0, q.index) + t + g.slice(q.index + q[0].length); });
        const T = { ...R }; run.forEach((d, k) => { T[d] = shiftFormula(g, dc * k, dr * k); }); const S = new SheetModel(T); if (want.some((W) => W.every((v, k) => same(S.value(run[k]), v)))) hit = { g, names: [...new Set(names)], T }; }
      if (!hit) continue; Object.assign(R, hit.T); told.push({ run, ...hit, bad: now.value(run[1]) });
    }
  }
  if (!told.length || !right(R)) return null;
  const n = [...new Set(told.flatMap((t) => t.names))], many = n.length > 1;
  return { why: `A cell moved along when you copied. The formula in ${told.map((t) => t.run[0]).join(' and ')} is right. But ${n.join(', ').replace(/, ([^,]*)$/, ' and $1')} ${many ? 'have' : 'has'} no $ signs, so the copies in ${told.map((t) => `${t.run[1]} to ${t.run[t.run.length - 1]}`).join(' and ')} look at other cells.`,
    steps: told.flatMap((t) => [`Click cell ${t.run[0]} and type <code>${esc(t.g)}</code>. The $ signs hold ${t.names.join(' and ')} in place.`, `Fill it again to ${t.run[t.run.length - 1]}, over all the old copies.`]) };
}
