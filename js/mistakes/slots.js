// Helpers for the mistake libraries: write many typical mistakes with few lines.
// slots: one formula with places that can go wrong. Every wrong value of a place gives a mistake, and every two wrong
//   places together give one too (with both reasons).
// chain: a mistake in a helper step together with a mistake in a later step that uses it.
// extend: adds more mistakes and other layouts to a library, and the same model with the numbers typed in.
import { SheetModel } from '../sheet.js';

const lc = (t) => (/^(You|The|Only|This|There|With|Without|In|Each) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
const over = (e) => e.over || { [e.step]: e.wrong };
export const both = (a, b) => ({ why: `There are two mistakes here. One: ${lc(a.why)} Two: ${lc(b.why)}`, fix: `${a.fix} ${b.fix}` });

// S = { place: [right value, [id, wrong value, why, fix], ...] }; build(values) gives the formula (or { cell: formula })
export function slots(id, step, build, S, pairs = true) {
  const keys = Object.keys(S), right = Object.fromEntries(keys.map((k) => [k, S[k][0]])), out = [];
  const mk = (v, m) => { const f = build({ ...right, ...v }); return typeof f === 'string' ? { step, wrong: f, ...m } : { step, over: f, ...m }; };
  const list = keys.map((k) => S[k].slice(1).filter(Boolean));
  list.forEach((l, i) => l.forEach(([n, v, why, fix]) => out.push(mk({ [keys[i]]: v }, { id: `${id}-${n}`, why, fix }))));
  if (pairs) list.forEach((l, i) => list.forEach((m, j) => { if (j > i) l.forEach((a) => m.forEach((b) => out.push(mk({ [keys[i]]: a[1], [keys[j]]: b[1] }, { id: `${id}-${a[0]}-${b[0]}`, two: true, ...both({ why: a[2], fix: a[3] }, { why: b[2], fix: b[3] }) })))); }));
  return out;
}

// the cells a formula names. No lookbehind in this code: Safari before 16.4 refuses the whole file.
const refsIn = (f) => [...String(f || '').matchAll(/(?:^|[^A-Z$])([A-Z]\d+)/g)].map((m) => m[1]);
const uses = (cells, from, to, seen = new Set()) => { if (seen.has(to)) return false; seen.add(to); return refsIn(cells[to]).some((c) => c === from || uses(cells, from, c, seen)); };
function chain(lib, ref, max = 900) {
  const out = [], one = lib.filter((e) => e && !e.alt && !e.solo && !e.two && !(e.over && Object.keys(e.over).length > 1));
  for (const b of one) for (const a of one) {
    if (a.step === b.step || ref.answers.includes(a.step) || out.length >= max) continue;
    if (!uses({ ...ref.cells, ...over(b) }, a.step, b.step)) continue; // the later mistake must still use the helper step
    out.push({ id: `${b.id}+${a.id}`, step: b.step, two: true, over: { ...over(a), ...over(b) }, why: `${b.why} An earlier step goes wrong too: ${lc(a.why)}`, fix: `${b.fix} ${a.fix}` });
  }
  return out;
}

const num = (v) => typeof v === 'number' && isFinite(v);
export function extend(lib, more) {
  Object.keys(more).forEach((k) => {
    const old = lib[k];
    lib[k] = (ex, d, ref) => {
      const all = [...more[k](ex, d, ref), ...old(ex, d, ref)].filter(Boolean), alts = all.filter((e) => e.alt);
      const first = all.filter((e) => !e.alt && e.first), rest = all.filter((e) => !e.alt && !e.first), had = new Set(old(ex, d, ref).filter(Boolean).map((e) => e.id));
      const val = (cells, c) => { try { return new SheetModel({ ...d.raw, ...cells }).value(c); } catch (_) { return NaN; } };
      // entries that change nothing with these numbers, or cannot be worked out, are left out
      const live = (list, cells) => { const M = new SheetModel({ ...d.raw, ...cells }), r = {}; return list.filter((e) => { if (cells[e.step] === undefined) return false; if (!(e.step in r)) { try { r[e.step] = M.value(e.step); } catch (_) { r[e.step] = NaN; } } const w = val({ ...cells, ...over(e) }, e.step); return num(w) && Math.abs(w - r[e.step]) > 1e-7 * Math.max(1e-6, Math.abs(r[e.step])); }); };
      // the hand-written ones first, then the single mistakes, then two at once
      const base = live([...first, ...rest.filter((e) => had.has(e.id)), ...rest.filter((e) => !had.has(e.id) && !e.two), ...rest.filter((e) => !had.has(e.id) && e.two)], ref.cells);
      base.push(...live(chain(base, ref), ref.cells));
      // a student cell on the way can show the number of a shorter mistake (half the gain, before the fee is taken off):
      // so the longer formulas are looked at first. Of formulas with the same number, the first one keeps its place.
      // A number that stands in the question itself comes last: many students copy it to a helper cell.
      const D0 = new SheetModel({ ...d.raw }), given = new Set(Object.keys(d.raw).map((c) => { try { return D0.value(c); } catch (_) { return null; } }).filter(num).map((v) => v.toPrecision(10)));
      const order = (list, cells) => { const g = new Map(); list.forEach((e, i) => { const v = val({ ...cells, ...over(e) }, e.step), k = `${e.step}|${num(v) ? v.toPrecision(10) : i}`, len = Object.values(over(e)).join('').length; if (!g.has(k)) g.set(k, { len, l: [] }); const q = g.get(k); if (!q.l.length) q.len = num(v) && given.has(v.toPrecision(10)) ? 0 : len; q.l.push(e); }); return [...g.values()].sort((a, b) => b.len - a.len).flatMap((q) => q.l); };
      const lay = alts.map((a) => { const cells = { ...a.alt }; Object.keys(ref.cells).forEach((c) => { if (cells[c] === undefined) cells[c] = ref.cells[c]; }); const l = live((a.lib || []).filter(Boolean), cells); return { ...a, lib: [...l, ...live(chain([...l, ...base.filter((e) => !e.two)], { cells, answers: ref.answers }, 700).filter((e) => l.some((x) => e.id.includes(x.id))), cells)] }; });
      // the same sheet with the numbers of the question typed into the formulas
      const lit = Object.keys(d.raw).filter((c) => /^\s*-?[\d.]+\s*%?\s*$/.test(d.raw[c])), rx = /(^|[^A-Z$\d])([A-Z]\d+)(?::([A-Z]\d+))?(?!\d)/g;
      const type = (f) => String(f).replace(rx, (m, pre, a, b) => { if (b) { if (!lit.includes(a)) return m; const o = []; for (let i = +a.slice(1); i <= +b.slice(1); i++) o.push(d.raw[a[0] + i]); return pre + o.join(','); } return lit.includes(a) ? pre + d.raw[a].trim() : m; });
      const tc = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, type(f)]));
      const tl = (l) => l.map((e) => { const o = { ...e }; if (e.over) o.over = tc(e.over); if (e.wrong) o.wrong = type(e.wrong); return o; });
      const typed = [{ alt: tc(ref.cells), names: {}, lib: tl(base.filter((e) => !e.id.includes('+'))) }, ...lay.map((a) => ({ alt: tc({ ...a.alt, ...Object.fromEntries(Object.entries(ref.cells).filter(([c]) => a.alt[c] === undefined)) }), names: a.names, lib: tl([...a.lib, ...base].filter((e) => !e.id.includes('+'))) }))];
      // an earlier answer worked out with typed numbers, and this step with cells
      const mixed = [], deps = (c, set = {}) => { if (ref.cells[c] !== undefined && set[c] === undefined) { set[c] = ref.cells[c]; refsIn(ref.cells[c]).forEach((x) => deps(x, set)); } return set; };
      ref.answers.forEach((A) => { const t = tc(deps(A)); base.forEach((e) => { if (e.id.includes('+') || e.step === A || t[e.step] !== undefined || !uses({ ...ref.cells, ...over(e) }, A, e.step)) return; mixed.push({ ...e, id: `${e.id}~${A}`, over: { ...t, ...over(e) } }); }); });
      return [...order([...base, ...mixed], ref.cells), ...lay.map((a) => ({ ...a, lib: order(a.lib, { ...ref.cells, ...a.alt }) })), ...typed.map((a) => ({ ...a, lib: order(a.lib, { ...ref.cells, ...a.alt }) }))];
    };
  });
  return lib;
}
