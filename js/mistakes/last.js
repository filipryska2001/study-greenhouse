// The newest mistakes of a lecture file, put in front of the older lists (round 11).
// add[id] = (ex, d, ref) => entries. Besides the normal entries { id, step, wrong / over, why, fix } and layouts { alt, names, lib }:
//   { sub: [old text, new text] }   a better text, also where the old text stands inside a longer one
//   { ..., after: 1 }               looked at only after all the others
//   { drop: /id/ }                  these older entries are left out ({ has: /formula/ }: only those with such a formula)
//   { pair: /id/ }                  the older text is about two mistakes in one cell: with a cell for each of them, the app names both cells
//   { alt, ..., take: /id/ }        this layout has the cells for both mistakes of such texts: the older entries move here
//   { ..., on: /formula/ }          belongs to a helper cell: goes into every layout where this cell holds such a formula
import { SheetModel } from '../sheet.js';
const REF = /[A-Z]\d+/;
const low = (t) => (/^(You|The|This|There|In|It|A|An|Your|With|Without|After|That|Only) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
export const e11 = (id, step, w, why, fix, more = {}) => ({ id, step, ...(typeof w === 'string' ? { wrong: w } : { over: w }), why, fix, ...more });
// the same formula with the numbers of the question typed by hand, and an entry together with its typed copy
export const lit = (d, f) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?![\d(])/g, (x, a, b) => (b || !/^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[a] ?? '')) ? x : `(${String(d.raw[a]).trim()})`));
export const typedToo = (d, l) => l.flatMap((e) => { const w = e.wrong && lit(d, e.wrong); return w && w !== e.wrong ? [e, { ...e, id: `${e.id}-typed`, wrong: w }] : [e]; });
// the lists of a later round (more) stand before the lists that are there already (base)
export const before = (base, more) => Object.entries(more).forEach(([id, f]) => { const g = base[id]; base[id] = (ex, d, ref) => [...f(ex, d, ref), ...(g ? g(ex, d, ref) : [])].filter(Boolean); });
export const two = (a, b) => `There are two mistakes. One: ${low(a)} Two: ${low(b)}`;

// a percent typed wrong by hand in a helper cell (1 + 7% for 1 + 6.5%)
const slips = (d, ref, alt) => {
  const out = [];
  Object.entries(alt).forEach(([c, f0]) => {
    const f = String(f0); if (ref.cells[c] !== undefined || f.length > 24) return;
    const p = [...new Set(f.match(/[A-Z]\d+/g) || [])].filter((x) => /^\s*\d+(\.\d+)?\s*%\s*$/.test(String(d.raw[x] ?? ''))); if (p.length !== 1) return;
    const v = parseFloat(d.raw[p[0]]), no = (x) => +x.toPrecision(10), says = `The question says ${v}%.`, put = (t) => f.replace(new RegExp(`${p[0]}(?!\\d)`, 'g'), t), fix = 'Click the cell with the percent instead of typing it.';
    [...new Set([Math.floor(v), Math.ceil(v)])].filter((x) => x > 0 && x !== v).forEach((x) => out.push(e11(`own-${c}-round-${x}`, c, put(`(${x}%)`), `You typed the rounded number ${x}% by hand. ${says} A small difference in a percent moves the result a lot.`, fix)));
    out.push(e11(`own-${c}-nosign`, c, put(`(${v})`), `You typed ${v} by hand without the percent sign. Excel reads that as ${no(v * 100)}%. ${says}`, fix), e11(`own-${c}-point`, c, put(`(${no(v / 10)})`), `You typed ${no(v / 10)} by hand. Excel reads that as ${no(v * 10)}%. ${says}`, fix));
  });
  const val = (c, f) => { try { return new SheetModel({ ...d.raw, ...ref.cells, ...alt, ...(f ? { [c]: f } : {}) }).value(c); } catch (_) { return NaN; } };
  return out.filter((e) => { const u = val(e.step), v = val(e.step, e.wrong); return typeof u === 'number' && typeof v === 'number' && isFinite(v) && Math.abs(u - v) > 1e-7 * Math.max(1e-6, Math.abs(u)); });
};

// a helper step worked out with typed numbers (40500*1.01^2 for the rent cell), while the later steps use cells: the single
// mistakes of the steps that only need numbers of the question, once with every number typed and once with only the amounts typed
const typedNo = (d, list, steps, ref) => {
  const val = (c, f) => { try { return new SheetModel({ ...d.raw, ...ref.cells, ...(f ? { [c]: f } : {}) }).value(c); } catch (_) { return NaN; } }, real = (e) => { const u = val(e.step), v = val(e.step, e.wrong); return typeof u === 'number' && typeof v === 'number' && isFinite(v) && Math.abs(u - v) > 1e-7 * Math.max(1e-6, Math.abs(u)); };
  const no = (c) => /^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[c] ?? '')), pct = (c) => /%\s*$/.test(String(d.raw[c])), put = (f, on) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?![\d(])/g, (x, a, b) => (b || !on(a) ? x : `(${String(d.raw[a]).trim()})`)), out = [], seen = new Set();
  for (const e of list) {
    if (out.length > 160) break; if (!e || e.alt || e.up || typeof e.wrong !== 'string' || !steps.has(e.step) || /[+~]|-typed|-half$|^typo|^slip/.test(String(e.id))) continue; const cs = (e.wrong.match(/[A-Z]\d+/g) || []); if (!cs.length || !cs.every(no) || e.wrong.includes(':')) continue;
    [() => true, (c) => !pct(c)].forEach((on, i) => { const w = put(e.wrong, on), k = `${e.step}|${w}`; if (w === e.wrong || seen.has(k)) return; seen.add(k); out.push({ ...e, id: `${e.id}~n${i}`, wrong: w, own: 1, raw: e.raw }); });
  }
  return out.filter(real);
};

export function last(all, add) {
  return Object.fromEntries(Object.entries(all).map(([id, f]) => [id, (ex, d, ref) => {
    let L = f(ex, d, ref), N = []; try { N = add[id] ? add[id](ex, d, ref).filter(Boolean) : []; } catch (x) { if (globalThis.__XP_STRICT) throw x; N = []; } // tests/check.mjs sets __XP_STRICT: a crash must be seen there
    const each = (fn) => { L = L.flatMap((e) => (e.alt ? [{ ...e, lib: (e.lib || []).flatMap(fn) }] : fn(e))); };
    N.filter((e) => e.drop).forEach(({ drop, has }) => each((e) => (drop.test(String(e.id)) && (!has || has.test(String(e.wrong))) ? [] : [e])));
    N.filter((e) => e.pair).forEach(({ pair }) => each((e) => [pair.test(String(e.id)) && !/\+/.test(String(e.id)) ? { ...e, id: `${e.id}+` } : e]));
    N = N.filter((e) => !e.drop && !e.pair).map((a) => { if (!a.take) return a; const { take, ...lay } = a, got = [], had = new Set(); each((e) => { if (!take.test(`${e.id}@${e.step}`)) return [e]; const k = JSON.stringify([e.step, e.wrong, e.over]); if (!had.has(k)) { had.add(k); got.push(e); } return []; }); return { ...lay, lib: [...lay.lib, ...got] }; });
    const subs = N.filter((e) => e.sub).map((e) => e.sub), say = (t) => subs.reduce((x, [a, b]) => (x && x.includes(a) ? x.split(a).join(b) : x), t);
    // the number typed by hand is the only thing to click: the new formula then shows the cells of the question, not the typed number
    const plainStep = new Set(Object.keys(ref.cells).filter((c) => REF.test(ref.cells[c]) && (String(ref.cells[c]).match(/[A-Z]\d+/g) || []).every((x) => d.raw[x] !== undefined && ref.cells[x] === undefined)));
    const text = (e, cells) => { const w = subs.length ? say(e.why) : e.why, x = subs.length ? say(e.fix) : e.fix, r = !e.raw && plainStep.has(e.step) && cells && !REF.test(String(cells[e.step] ?? 'A1')); return w === e.why && x === e.fix && !r ? e : { ...e, why: w, fix: x, ...(r ? { raw: ref.cells[e.step] } : {}) }; };
    const on = N.filter((e) => e.on), rest = N.filter((e) => !e.sub && !e.on && !e.alt), first = rest.filter((e) => !e.after), after = rest.filter((e) => e.after), lays = N.filter((e) => e.alt);
    const main = L.some((e) => !e.alt), fits = (a) => (e) => { const c = { ...ref.cells, ...a.alt }; return e.step in c && c[e.step] === ref.cells[e.step]; }, helps = (a) => on.filter((e) => a.alt[e.step] !== undefined && e.on.test(String(a.alt[e.step]))).map(({ on: _, ...e }) => e);
    // (some lists have no plain entries at all: there every layout holds its own)
    const lay = [...lays, ...L.filter((e) => e.alt)].map((a) => ({ ...a, lib: [...helps(a), ...(main ? [] : first.filter(fits(a))), ...(a.lib || []).map((e) => text(e, a.alt)), ...slips(d, ref, a.alt), ...(main ? [] : after.filter(fits(a)))] }));
    return [...(main ? first : []), ...L.filter((e) => !e.alt).map((e) => text(e, null)), ...(main ? [...typedNo(d, [...first, ...L], new Set([...plainStep].filter((c) => !ref.answers.includes(c) && !/NPV|SUM/.test(ref.cells[c]))), ref), ...after] : []), ...lay];
  }]));
}
