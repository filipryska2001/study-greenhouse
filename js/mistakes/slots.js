// Helpers for the mistake libraries: write many typical mistakes with few lines.
// slots: one formula with places that can go wrong. Every wrong value of a place gives a mistake, and every two wrong
//   places together give one too (with both reasons).
// chain: a mistake in a helper step together with a mistake in a later step that uses it.
// extend: adds more mistakes and other layouts to a library, and the same model with the numbers typed in.
import { SheetModel } from '../sheet.js';
import { findAfter, swapAfter } from '../rx.js';

const lc = (t) => (/^(You|The|Only|This|There|With|Without|In|Each) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
const over = (e) => e.over || { [e.step]: e.wrong };
const fixes = (a, b) => (a.fix === b.fix ? a.fix : `${a.fix} ${b.fix}`);
export const both = (a, b) => ({ why: `There are two mistakes here. One: ${lc(a.why)} Two: ${lc(b.why)}`, fix: fixes(a, b) });

// a price typed by hand with two digits in the wrong order (9.61 for 9.16). list = [[cell, name of the number], ...].
// Every model step that uses the number gets the wrong one; the first of them is the step that is shown.
export function typos(d, ref, list) {
  const out = [];
  list.forEach(([c, name]) => {
    const raw = String(d.raw[c] ?? '').trim(), pct = raw.endsWith('%') ? '%' : '', t = pct ? raw.slice(0, -1).trim() : raw;
    if (!/^\d{1,4}(\.\d{1,2})?$/.test(t)) return;
    const s = /\.\d$/.test(t) && !pct ? `${t}0` : t, at = ['A-Z$\\d', `${c}(?!\\d)`];
    const steps = Object.keys(ref.cells).filter((k) => findAfter(ref.cells[k], ...at).length); if (!steps.length) return;
    for (let i = 0; i + 1 < s.length; i++) {
      const j = s[i + 1] === '.' ? i + 2 : i + 1; if (s[i] === '.' || s[i] === s[j] || (j > i + 1 && s.length > 3)) continue;
      const a = [...s]; [a[i], a[j]] = [a[j], a[i]]; const w = a.join(''); if (/^0\d/.test(w)) continue;
      out.push({ id: `typo-${c}-${i}`, step: steps[0], solo: true, typo: true, over: Object.fromEntries(steps.map((k) => [k, swapAfter(ref.cells[k], ...at, `${+w}${pct}`)])),
        why: `You typed ${name} by hand, and two digits changed places. So your sheet works with another number than the question gives.`, fix: 'Click the cell with the number from the question instead of typing it.' });
    }
  });
  return out;
}

// S = { place: [right value, [id, wrong value, why, fix], ...] }; build(values) gives the formula (or { cell: formula })
export function slots(id, step, build, S, pairs = true) {
  const keys = Object.keys(S), right = Object.fromEntries(keys.map((k) => [k, S[k][0]])), out = [];
  const mk = (v, m) => { const f = build({ ...right, ...v }); return typeof f === 'string' ? { step, wrong: f, ...m } : { step, over: f, ...m }; };
  const list = keys.map((k) => S[k].slice(1).filter(Boolean));
  list.forEach((l, i) => l.forEach(([n, v, why, fix]) => out.push(mk({ [keys[i]]: v }, { id: `${id}-${n}`, why, fix }))));
  if (pairs) list.forEach((l, i) => list.forEach((m, j) => { if (j > i) l.forEach((a) => m.forEach((b) => out.push(mk({ [keys[i]]: a[1], [keys[j]]: b[1] }, { id: `${id}-${a[0]}-${b[0]}`, two: true, ...both({ why: a[2], fix: a[3] }, { why: b[2], fix: b[3] }) })))); }));
  return out;
}

// the cells a formula names
const refsIn = (f) => findAfter(f || '', 'A-Z$', '[A-Z]\\d+(?!\\d)');
const uses = (cells, from, to, seen = new Set()) => { if (seen.has(to)) return false; seen.add(to); return refsIn(cells[to]).some((c) => c === from || uses(cells, from, c, seen)); };
// (the app itself also finds two mistakes that stand in two cells. A chain is for a student who made both in one cell.)
function chain(lib, ref, max = 200) {
  const all = [], one = lib.filter((e) => e && !e.alt && !e.solo && !e.two && !(e.over && Object.keys(e.over).length > 1));
  for (const b of one) for (const a of one) {
    if (a.step === b.step || ref.answers.includes(a.step)) continue;
    if (!uses({ ...ref.cells, ...over(b) }, a.step, b.step)) continue; // the later mistake must still use the helper step
    all.push({ id: `${b.id}+${a.id}`, step: b.step, two: true, over: { ...over(a), ...over(b) }, why: `${b.why} An earlier step goes wrong too: ${lc(a.why)}`, fix: fixes(b, a) });
  }
  // too many: take them evenly from the whole list, so every step keeps some
  const out = all.length <= max ? all : Array.from({ length: max }, (_, i) => all[Math.floor((i * all.length) / max)]);
  return out;
}

const num = (v) => typeof v === 'number' && isFinite(v);
// more2 = a second list of extra mistakes per exercise (they come before the ones of more). An entry { patch: id, why, fix }
// gives the entry with this id a new text, { drop: id } takes it out of the main list.
// opt[k] = { chain, pairs, layPairs } limits the long generated lists of an exercise
export function extend(lib, more, more2 = {}, opt = {}) {
  Object.keys(more).forEach((k) => {
    const o = { chain: 200, layChain: 60, pairs: 200, typedPairs: 120, typedLay: 1, mixed: 150, ...(opt[k] || {}) };
    const old = lib[k];
    lib[k] = (ex, d, ref) => {
      const raw0 = [...(more2[k] ? more2[k](ex, d, ref) : []), ...more[k](ex, d, ref), ...old(ex, d, ref)].filter(Boolean);
      const patch = Object.fromEntries(raw0.filter((e) => e.patch).map((e) => [e.patch, e])), drop = new Set(raw0.filter((e) => e.drop).map((e) => e.drop));
      const text = (e) => (patch[e.id] ? { ...e, why: patch[e.id].why || e.why, fix: patch[e.id].fix || e.fix } : e);
      const all = raw0.filter((e) => !e.patch && !e.drop && !drop.has(e.id)).map((e) => (e.alt ? { ...e, lib: (e.lib || []).filter((x) => x && !drop.has(x.id)).map(text) } : text(e))), alts = all.filter((e) => e.alt);
      const first = all.filter((e) => !e.alt && e.first), rest = all.filter((e) => !e.alt && !e.first), had = new Set(old(ex, d, ref).filter(Boolean).map((e) => e.id));
      const val = (cells, c) => { try { return new SheetModel({ ...d.raw, ...cells }).value(c); } catch (_) { return NaN; } };
      // entries that change nothing with these numbers, or cannot be worked out, are left out
      const live = (list, cells) => { const M = new SheetModel({ ...d.raw, ...cells }), r = {}; return list.filter((e) => { if (cells[e.step] === undefined) return false; if (!(e.step in r)) { try { r[e.step] = M.value(e.step); } catch (_) { r[e.step] = NaN; } } const w = val({ ...cells, ...over(e) }, e.step); return num(w) && Math.abs(w - r[e.step]) > 1e-7 * Math.max(1e-6, Math.abs(r[e.step])); }); };
      // the hand-written ones first, then the single mistakes, then two at once
      // two mistakes at once that give the number of one single mistake are left out: the single one is the better reason
      const plain = (list, one, cells) => { const v0 = (e) => { const v = val({ ...cells, ...over(e) }, e.step); return num(v) ? `${e.step}|${v.toPrecision(9)}` : ''; }, had1 = new Set(one.map(v0)); return list.filter((e) => !had1.has(v0(e))); };
      const thin = (l, n) => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor((i * l.length) / n)]));
      const base0 = live([...first, ...rest.filter((e) => had.has(e.id)), ...rest.filter((e) => !had.has(e.id) && !e.two), ...rest.filter((e) => !had.has(e.id) && e.two)], ref.cells);
      // the same mistake written twice (the same numbers in this step and in every answer, also when the question's numbers
      // move): the first one is enough
      const raw2 = Object.fromEntries(Object.entries(d.raw).map(([c, t], i) => { const m = /^\s*(-?[\d.]+)\s*(%?)\s*$/.exec(t); return [c, m ? `${+m[1] * (1 + 0.0137 * (i + 1))}${m[2]}` : t]; }));
      const seen = new Set(), once = (e) => { const c = { ...ref.cells, ...over(e) }, A = new SheetModel({ ...d.raw, ...c }), B = new SheetModel({ ...raw2, ...c }), k = [e.step, ...[e.step, ...ref.answers].flatMap((x) => [A, B].map((m) => { try { const v = m.value(x); return num(v) ? v.toPrecision(9) : 'x'; } catch (_) { return 'x'; } }))].join('|'); if (seen.has(k)) return false; seen.add(k); return true; };
      const ones = base0.filter((e) => !e.two && once(e)), base = [...ones, ...thin(plain(base0.filter((e) => e.two), ones, ref.cells), o.pairs)];
      base.push(...plain(live(chain(base, ref, o.chain), ref.cells), ones, ref.cells));
      // a student cell on the way can show the number of a shorter mistake (half the gain, before the fee is taken off):
      // so the longer formulas are looked at first. Of formulas with the same number, the first one keeps its place.
      // A number that stands in the question itself comes last: many students copy it to a helper cell.
      const D0 = new SheetModel({ ...d.raw }), given = new Set(Object.keys(d.raw).map((c) => { try { return D0.value(c); } catch (_) { return null; } }).filter(num).map((v) => v.toPrecision(10)));
      const order = (list, cells) => { const g = new Map(); list.forEach((e, i) => { const v = val({ ...cells, ...over(e) }, e.step), k = `${e.step}|${num(v) ? v.toPrecision(10) : i}`, len = Object.values(over(e)).join('').length; if (!g.has(k)) g.set(k, { len, l: [] }); const q = g.get(k); if (!q.l.length) q.len = num(v) && given.has(v.toPrecision(10)) ? 0 : len; q.l.push(e); }); return [...g.values()].sort((a, b) => b.len - a.len).flatMap((q) => q.l); };
      const lay = alts.map((a) => { const cells = { ...a.alt }; Object.keys(ref.cells).forEach((c) => { if (cells[c] === undefined) cells[c] = ref.cells[c]; }); const l = live((a.lib || []).filter(Boolean), cells); return { ...a, lib: [...l, ...plain(live(chain([...l, ...base.filter((e) => !e.two)], { cells, answers: ref.answers }, 1e9).filter((e) => l.some((x) => e.id.split('+').includes(x.id))), cells), [...l, ...ones.filter((e) => cells[e.step] !== undefined)], cells)].filter((e, i) => i < l.length + o.layChain) }; });
      // the same sheet with the numbers of the question typed into the formulas
      const lit = Object.keys(d.raw).filter((c) => /^\s*-?[\d.]+\s*%?\s*$/.test(d.raw[c])), rx = /(^|[^A-Z$\d])([A-Z]\d+)(?::([A-Z]\d+))?(?!\d)/g;
      const type = (f) => String(f).replace(rx, (m, pre, a, b) => { if (b) { if (!lit.includes(a)) return m; const o = []; for (let i = +a.slice(1); i <= +b.slice(1); i++) o.push(d.raw[a[0] + i]); return pre + o.join(','); } return lit.includes(a) ? pre + d.raw[a].trim() : m; });
      const tc = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, type(f)]));
      const tl = (l) => l.map((e) => { const o = { ...e }; if (e.over) o.over = tc(e.over); if (e.wrong) o.wrong = type(e.wrong); return o; });
      // (a layout with typed numbers only needs its own mistakes: the others are found in the first typed list. Only the
      // layout with the most of them gets a typed copy, because every layout costs time)
      const typed = [{ alt: tc(ref.cells), names: {}, lib: tl([...ones, ...thin(base.filter((e) => e.two && !e.id.includes('+')), o.typedPairs)]) }, ...lay.map((a) => ({ alt: tc({ ...a.alt, ...Object.fromEntries(Object.entries(ref.cells).filter(([c]) => a.alt[c] === undefined)) }), names: a.names, lib: tl(a.lib.filter((e) => !e.id.includes('+'))) })).filter((a) => a.lib.length > 3).sort((a, b) => b.lib.length - a.lib.length).slice(0, o.typedLay)];
      // an earlier answer worked out with typed numbers, and this step with cells
      const mixed = [], deps = (c, set = {}) => { if (ref.cells[c] !== undefined && set[c] === undefined) { set[c] = ref.cells[c]; refsIn(ref.cells[c]).forEach((x) => deps(x, set)); } return set; };
      ref.answers.forEach((A) => { const t = tc(deps(A)); ones.forEach((e) => { if (e.id.includes('+') || e.step === A || t[e.step] !== undefined || !uses({ ...ref.cells, ...over(e) }, A, e.step)) return; mixed.push({ ...e, id: `${e.id}~${A}`, over: { ...t, ...over(e) } }); }); });
      // the app adds the main list to every layout. So the long lists (two mistakes at once, typed numbers) stand in a copy
      // of the model of their own, where they are looked through only once
      const twice = [...base.slice(ones.length), ...thin(mixed, o.mixed)];
      return [...order(ones, ref.cells), ...(twice.length ? [{ alt: { ...ref.cells }, names: {}, lib: order(twice, ref.cells) }] : []), ...lay.map((a) => ({ ...a, lib: order(a.lib, { ...ref.cells, ...a.alt }) })), ...typed.map((a) => ({ ...a, lib: order(a.lib, { ...ref.cells, ...a.alt }) }))];
    };
  });
  return lib;
}
