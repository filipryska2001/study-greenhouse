// The other versions of every question. The seed of a question decides both its version and its numbers: version = seed % number of versions.
// Version 0 is the question as it stands in units/uN.js. The others come from
//   texts   vars/uN.js: ten more questions on the same idea, or more lines to judge (see vartext.js)
//   order   questions on neighbouring steps, made from the list
//   own     the question itself has a story for every version: make(r, version) in the unit
//   THEMES  all other questions with numbers: another firm and other constructs, everywhere in the question
// "New question" takes another version, "New numbers" keeps the version and takes another seed.
import { rng } from '../core.js';
import { parse, toPart } from './vartext.js';
import ORDER from './orderwhy.js';
import * as FIGS from './figs.js';

// name, case line, what the people are called (one, many), the two countries and their people, and the constructs
const W = ['Trust', 'Quality', 'Service', 'Satisfaction', 'Loyalty', 'Price', 'Design'];
// The constructs must work in every sentence: one word, no plural, and none of the names that the practice SmartPLS adds (Image, Comfort, Delivery, Support, Value, Brand, Risk)
const THEMES = [
  ['Fjord Hotels', 'The hotel chain Fjord Hotels asks its guests about their stay.', 'guest', 'guests', ['Norway', 'Spain', 'Norwegian', 'Spanish'], ['Safety', 'Cleanliness', 'Friendliness', 'Joy', 'Loyalty', 'Price', 'Style']],
  ['Bean & Bread', 'The coffee chain Bean & Bread asks its guests about their last visit.', 'guest', 'guests', ['Italy', 'Austria', 'Italian', 'Austrian'], ['Freshness', 'Taste', 'Speed', 'Enjoyment', 'Loyalty', 'Price', 'Atmosphere']],
  ['Nordic Machines', 'Nordic Machines sells to firms in other countries and asks these partners how they work together.', 'partner', 'partners', ['India', 'Brazil', 'Indian', 'Brazilian'], ['Honesty', 'Precision', 'Advice', 'Cooperation', 'Commitment', 'Cost', 'Technology']],
  ['StudyBuddy', 'The study app StudyBuddy asks its students how the app works for them.', 'student', 'students', ['Sweden', 'Finland', 'Swedish', 'Finnish'], ['Confidence', 'Clarity', 'Feedback', 'Motivation', 'Loyalty', 'Price', 'Simplicity']],
  ['Kino Now', 'The streaming service Kino Now asks its viewers why they stay.', 'viewer', 'viewers', ['France', 'Belgium', 'French', 'Belgian'], ['Privacy', 'Choice', 'Speed', 'Fun', 'Loyalty', 'Price', 'Simplicity']],
  ['Lindholm Foods', 'The firm Lindholm Foods asks its own employees about their work.', 'employee', 'employees', ['Denmark', 'Ireland', 'Danish', 'Irish'], ['Respect', 'Leadership', 'Teamwork', 'Wellbeing', 'Commitment', 'Pay', 'Flexibility']],
  ['Linea', 'The fashion shop Linea asks its shoppers about their last visit.', 'shopper', 'shoppers', ['Croatia', 'Portugal', 'Croatian', 'Portuguese'], ['Honesty', 'Softness', 'Advice', 'Joy', 'Loyalty', 'Price', 'Style']],
  ['Baltic Bank', 'Baltic Bank asks the users of its app what they think of it.', 'user', 'users', ['Estonia', 'Latvia', 'Estonian', 'Latvian'], ['Security', 'Simplicity', 'Speed', 'Happiness', 'Loyalty', 'Price', 'Clarity']],
  ['Aero Nord', 'The airline Aero Nord asks its passengers after the flight.', 'passenger', 'passengers', ['Greece', 'Iceland', 'Greek', 'Icelandic'], ['Safety', 'Punctuality', 'Friendliness', 'Joy', 'Loyalty', 'Price', 'Cleanliness']],
  ['Green Basket', 'The organic food shop Green Basket asks its buyers why they come back.', 'buyer', 'buyers', ['Hungary', 'Slovenia', 'Hungarian', 'Slovenian'], ['Honesty', 'Freshness', 'Advice', 'Enjoyment', 'Loyalty', 'Price', 'Taste']],
];
const words = THEMES.map(([name, , one, many, land, cons]) => {
  const m = { 'Solsikke Bikes': name, customer: one, customers: many, Germany: land[0], Poland: land[1], German: land[2], Polish: land[3] };
  W.forEach((w, i) => { m[w] = cons[i]; m[w.toLowerCase()] = cons[i].toLowerCase(); });
  // a whole word: no letter before or after it ("trust_1" counts). "Quality criteria" is a heading of SmartPLS and stays
  const re = new RegExp(`(^|[^A-Za-z])(${Object.keys(m).sort((a, b) => b.length - a.length).join('|')})(?![A-Za-z]| criteria)`, 'g');
  return (t) => t.replace(re, (_, a, w) => a + m[w]).replace(/\b([Aa]) (?=employee)/g, '$1n ');
});
// the same thing with the other words in every text of it, and in the names of its fields
export function reword(x, f) {
  if (typeof x === 'string') return f(x);
  if (Array.isArray(x)) return x.map((v) => reword(v, f));
  return x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [f(k), reword(v, f)])) : x;
}
export const caseLine = /<span class="imacase">.*?<\/span> /;
function themed(q, i) {
  const f = words[i], n = reword(q, f); n.q = `<span class="imacase"><b>Case:</b> ${THEMES[i][1]}</span> ${n.q}`;
  // the practice SmartPLS builds its project from the first form and then changes the words (tools/pls.js)
  return Object.defineProperties(n, { base: { value: q }, words: { value: f } });
}

// which step comes right after or right before another one, first or last (or between two)
const cap = (t) => t[0].toUpperCase() + t.slice(1);
function steps(it, q, r, v) {
  const L = q.list, n = L.length, W = ORDER[it.id], say1 = !W ? '' : v < n - 1 ? W.P[v] : v < 2 * n - 2 ? W.P[v - n + 1] : v === 2 * n - 2 ? W.F : v === 2 * n - 1 ? W.L : W.M?.[v - 2 * n];
  q = { ...q, why: [say1].flat()[0] || q.why, hint: W?.H?.[v] || q.hint };
  const all = L.map((_, i) => i), name = (i) => `<b>${L[i]}</b>`;
  if (v >= 2 * n) { // only for short lists: a step is missing between two others
    const k = v - 2 * n + 1, no = (j) => (j < k ? `This comes earlier, before ${name(k - 1)}.` : `This comes later, after ${name(k + 1)}.`);
    return { kind: 'mc', q: `${cap(it.title)}: you did "${L[k - 1]}" and then "${L[k + 1]}". Which step did you forget in between?`, why: q.why, hint: q.hint,
      o: r.shuffle([{ t: L[k], ok: true, why: q.why }, ...all.filter((j) => Math.abs(j - k) > 1).map((j) => ({ t: L[j], ok: false, why: no(j) })), { t: 'None, these two come right after each other', ok: false, why: `One step is missing: ${name(k)}.` }]) };
  }
  const [ask, a, other, no] = v < n - 1 ? [`Which step comes right <b>after</b> "${L[v]}"?`, v + 1, v, (j) => (j < v ? `This comes earlier, before ${name(v)}.` : `This comes later. ${name(v + 1)} comes in between.`)]
    : v < 2 * n - 2 ? [`Which step comes right <b>before</b> "${L[v - n + 2]}"?`, v - n + 1, v - n + 2, (j) => (j > v - n + 2 ? `This comes later, after ${name(v - n + 2)}.` : `This is too early. ${name(v - n + 1)} comes in between.`)]
      : v === 2 * n - 2 ? ['Which of these steps comes <b>first</b>?', 0, -1, () => `This comes later. You start with ${name(0)}.`]
        : ['Which of these steps comes <b>last</b>?', n - 1, -1, () => `Other steps come after this one. You end with ${name(n - 1)}.`];
  const wrong = r.shuffle(all.filter((j) => j !== a && j !== other)).slice(0, 3);
  const say = /^The parts/.test(it.title) ? ask.replace('step', 'part') : ask;
  return { kind: 'mc', q: `${cap(it.title)}: ${say[0].toLowerCase()}${say.slice(1)}`, why: q.why, hint: q.hint, o: r.shuffle([{ t: L[a], ok: true, why: q.why }, ...wrong.map((j) => ({ t: L[j], ok: false, why: no(j) }))]) };
}

// ---- questions with lines to judge: the lines are dealt like cards, always the same hand for the same version ----
// First the lines that were used least. Every option comes once when there is room for it, two lines with the same #mark never
// come together, and no two versions have the same lines.
const DEALT = {};
function hands(it, t) {
  if (DEALT[it.id]) return DEALT[it.id];
  const own = new Map(); let k = 0; // the lines of the unit: gen shows only some of them each time
  for (let s = 1; s <= 40; s++) { const l = it.gen(rng(s * 104729), 0).parts; k = l.length; l.forEach((p) => { const n = p.label.replace(/\d+/g, '#'); if (!own.has(n)) own.set(n, p); }); }
  const mine = [...own.values()], pool = [...mine, ...t.lines.map((l) => toPart(l, mine[0].o, t.terms))], used = pool.map(() => 0), can = new Set(pool.map((p) => p.a)).size;
  const r = rng([...it.id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261)), out = [];
  const deal = () => {
    const deck = r.shuffle(pool.map((_, i) => i)).sort((a, b) => used[a] - used[b]), h = [];
    while (h.length < k) {
      const rest = deck.filter((i) => !h.includes(i)), free = rest.filter((i) => !pool[i].mark || !h.some((j) => pool[j].mark === pool[i].mark)), fits = free.length ? free : rest;
      const other = h.length && (can <= k || h.length === 1) ? fits.filter((i) => !h.some((j) => pool[j].a === pool[i].a)) : [];
      h.push((other.length ? other : fits)[0]);
    }
    return h.sort((a, b) => a - b);
  };
  while (out.length < THEMES.length) { let h = deal(); for (let i = 0; i < 50 && out.some((o) => o.join() === h.join()); i++) h = deal(); h.forEach((i) => { used[i]++; }); out.push(h); }
  return (DEALT[it.id] = out.map((h) => h.map((i) => pool[i])));
}
// "slopes .2,.5 .2,.9" -> slopes([0.2, 0.5], [0.2, 0.9]) of figs.js
function picture(t) {
  const [name, ...a] = t.split(/\s+/); if (typeof FIGS[name] !== 'function') throw new Error(`no picture "${name}" in figs.js`);
  return FIGS[name](...a.map((x) => (!/^[-\d.,]+$/.test(x) ? x : x.includes(',') ? x.split(',').map(Number) : +x)));
}

// ---- the texts are big, so a page loads only the units that it needs ----
const T = {};
export const load = (units) => Promise.all([...new Set(units)].filter((u) => !T[u]).map(async (u) => { T[u] = parse((await import(`./vars/u${u}.js`)).default); }));
export const loaded = (units) => units.every((u) => T[u]);

const textOf = (it) => { if (!T[it.u]) throw new Error(`The texts of unit ${it.u} are not loaded`); return T[it.u][it.id]; };
export const versions = (it) => { const t = textOf(it); return 1 + (t?.list.length || (it.kind === 'order' ? 2 * it.steps + (it.steps < 5 ? it.steps - 2 : 0) : THEMES.length)); };
// the same question with other numbers: not where the story is all there is (own: 'words')
export const hasNumbers = (it) => !!it.fresh && it.own !== 'words' && !textOf(it);
export const versionOf = (it, seed) => seed % versions(it);
// one question: the version and the numbers of this seed
export function make(it, seed) {
  const r = rng(seed), v = versionOf(it, seed), t = textOf(it);
  if (!v || it.own) return it.gen(r, v);
  if (t?.list.length) { const x = t.list[v - 1]; return { kind: 'mc', q: x.q, fig: x.fig && picture(x.fig), why: x.why, hint: x.hint || t.hint, o: r.shuffle([{ t: x.right, ok: true, why: x.why }, ...x.wrong.map(([o, why]) => ({ t: o, ok: false, why }))]) }; }
  const q = it.gen(r, v);
  if (it.kind === 'order') return steps(it, q, r, v - 1);
  if (t?.lines.length) return { ...q, parts: r.shuffle(hands(it, t)[v - 1]) };
  return themed(q, v - 1);
}
