// All units and questions of the course, and the saved progress (localStorage key rfl-ima-v1).
import { rng, newSeed } from '../core.js';
import { saveObj, savedText } from '../save.js';
import { asChoice } from './kit.js';
import { make, versions, versionOf } from './variations.js';
import u1 from './units/u1.js';
import u2 from './units/u2.js';
import u3 from './units/u3.js';
import u4 from './units/u4.js';
import u5 from './units/u5.js';
import u6 from './units/u6.js';
import u7 from './units/u7.js';
import u8 from './units/u8.js';
import u9 from './units/u9.js';
import u10 from './units/u10.js';
import u11 from './units/u11.js';
import u12 from './units/u12.js';
import u13 from './units/u13.js';
import u14 from './units/u14.js';

export const UNITS = [u1, u2, u3, u4, u5, u6, u7, u8, u9, u10, u11, u12, u13, u14];
export const ITEMS = UNITS.flatMap((u) => u.items.map((it) => Object.assign(it, { u: u.n })));
export const byId = Object.assign(Object.create(null), Object.fromEntries(ITEMS.map((it) => [it.id, it]))); // no built-in names: a saved id like "constructor" is simply unknown
// The number under which a lesson step is saved. A step that is added later in the middle has its own number in the unit file:
//   k = the number of steps before that update (the next free one), was = the k of the step it was split off from, since = LES of that update
// So no saved number ever changes its meaning, and old and new copies of the site can read the same progress. Never change or reuse a k.
const LES = 1; // raise it with every update that splits a step
UNITS.forEach((u) => { let n = 0; u.lesson.forEach((l) => { l.k ??= n++; }); });
export const KIND = { mc: 'Quiz', calc: 'Calculation', read: 'Read and judge', order: 'Put in order' };
export const makeQ = (id, seed) => make(byId[id], seed); // load() of variations.js must have run for its unit

// ---- saved progress ----
export const KEY = 'rfl-ima-v1';
const VER = 4; // raise it when an update changes the answers of questions: a mock exam that is open at that moment no longer fits and is dropped
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
export let dropped = false; // an open test was thrown away because of an update: the exam page says so
function read() {
  let s; try { s = obj(JSON.parse(savedText(KEY))); } catch (_) { s = {}; }
  // saved data can come from a backup file: only numbers are kept as numbers
  const items = {}; for (const [k, v] of Object.entries(obj(s.items))) if (byId[k] && v && typeof v === 'object') items[k] = { n: +v.n || 0, ok: +v.ok || 0, run: +v.run || 0, last: +v.last || 0, miss: v.miss ? 1 : 0 };
  const seen = {}; for (const u of UNITS) seen[u.n] = (Array.isArray(s.seen?.[u.n]) ? s.seen[u.n] : []).map(Number).filter((i, k, l) => Number.isInteger(i) && i >= 0 && i < u.lesson.length && l.indexOf(i) === k);
  // a step that was split: who has read the old one has read both parts
  for (const u of UNITS) for (const l of u.lesson) if (l.since > (+s.les || 0) && seen[u.n].includes(l.was) && !seen[u.n].includes(l.k)) seen[u.n].push(l.k);
  const cards = {}; for (const [k, v] of Object.entries(obj(s.cards))) if (/^\d+-\d+$/.test(k) && v && typeof v === 'object') cards[k] = { box: Math.min(4, Math.max(0, Math.trunc(+v.box) || 0)), last: +v.last || 0 };
  const okList = (l) => (Array.isArray(l) ? l.filter((x) => x && byId[x.id] && Number.isSafeInteger(+x.seed) && +x.seed > 0) : []);
  // a = the answer that was given (its place in the list, or one place for each line). After an update it may not fit any more.
  // over: the round is finished, only its result is still shown. paper: calculations with answers to pick, without a program
  const given = (a) => (s.ver === VER && (Number.isInteger(a) || (Array.isArray(a) && a.every(Number.isInteger))) ? a : null);
  const run = s.run && okList(s.run.list).length ? { title: String(s.run.title || 'Practice'), back: /^#\/ima[\w/-]*$/.test(s.run.back) ? s.run.back : '#/ima', list: okList(s.run.list).map((x) => ({ id: x.id, seed: +x.seed, again: x.again ? 1 : 0, r: x.r === 1 || x.r === 0 ? x.r : null, a: given(x.a) })), over: s.run.over ? 1 : 0, paper: s.run.paper ? 1 : 0, i: Math.max(0, Math.trunc(+s.run.i) || 0) } : null;
  const ex = obj(s.exam), cur = ex.cur && s.ver === VER && okList(ex.cur.list).length ? { list: okList(ex.cur.list).map((x) => ({ id: x.id, seed: +x.seed, part: +x.part || 0, a: Number.isInteger(x.a) ? x.a : null, ...(x.f ? { f: 1 } : {}) })), start: +ex.cur.start || Date.now(), min: +ex.cur.min || 60, i: Math.max(0, Math.trunc(+ex.cur.i) || 0), done: +ex.cur.done || 0, late: ex.cur.late ? 1 : 0 } : null;
  const hist = (Array.isArray(ex.hist) ? ex.hist : []).map(obj).map((x) => ({ pct: +x.pct || 0, n: +x.n || 0, at: +x.at || 0 }));
  dropped = !cur && (s.lost === 1 || (!!okList(ex.cur?.list).length && !ex.cur.done)); // lost: kept in the saved progress, or the next save would forget it
  // which versions of a question the student has seen: one bit for each
  const vs = {}; for (const [k, v] of Object.entries(obj(s.vs))) if (byId[k] && Number.isInteger(v) && v > 0) vs[k] = v % 2 ** 30;
  // oral questions: box = how well each one goes (key = its place in the list of unit 14), me = what the student typed about the own report (text, always show it through esc)
  const oral = { box: {}, me: {} }, key = (k) => /^[a-z0-9]{1,16}$/i.test(k);
  for (const [k, v] of Object.entries(obj(obj(s.oral).box))) if (key(k) && v && typeof v === 'object') oral.box[k] = { box: Math.min(4, Math.max(0, Math.trunc(+v.box) || 0)), last: +v.last || 0 };
  for (const [k, v] of Object.entries(obj(obj(s.oral).me)).slice(0, 30)) if (key(k) && typeof v === 'string' && v) oral.me[k] = v.slice(0, 80);
  return { items, vs, seen, cards, oral, run, exam: { cur, hist }, credit: +s.credit || 0, rep: +s.rep || 0, lost: dropped ? 1 : 0 }; // rep = when the last repeat round was finished
}
export let S = read();
export const reload = () => { S = read(); };
let held = null; // the open round that is on the screen of this tab
export const holdRun = (R) => { held = R; };
// Another tab saved something: take it over, or this tab would write its old copy back over it.
// Only an open practice round that is on the screen here stays as it is. (The checks run this file without a browser.)
globalThis.addEventListener?.('storage', (ev) => {
  if (ev.key !== KEY && ev.key !== null) return;
  const f = read(), cur = S.exam.cur;
  if (location.hash === '#/ima/run' && held && S.run === held) f.run = S.run;
  if (cur && JSON.stringify(cur) === JSON.stringify(f.exam.cur)) f.exam.cur = cur; // nothing new in the test: the page keeps working on the same object
  S = f;
});
export function save() {
  const done = Object.values(S.items).filter((x) => x.ok > 0).length;
  saveObj(KEY, { ...S, ver: VER, les: LES, done, total: ITEMS.length });
}

// ---- new questions and new numbers. The version of a question is seed % versions (variations.js) ----
const seedFor = (it, v) => { const s = newSeed(), n = versions(it), x = s - (s % n) + v; return x > 0 ? x : x + n; };
export const sawVersion = (x) => { const v = versionOf(byId[x.id], x.seed), m = S.vs[x.id] || 0; if (!(m & (1 << v))) { S.vs[x.id] = m | (1 << v); save(); } };
// another version, first the ones the student has not seen. x = the question on the screen (its version does not come again)
export let again = false; // true: all versions were seen, so freshSeed() has just started them again
export function freshSeed(id, x) {
  again = false;
  const it = byId[id], now = x ? versionOf(it, x.seed) : -1, had = S.vs[id] || (S.items[id]?.n ? 1 : 0), all = Array.from({ length: versions(it) }, (_, v) => v).filter((v) => v !== now);
  if (!had && !x) return seedFor(it, 0); // the very first time: the question of the lesson
  let left = all.filter((v) => !(had & (1 << v)));
  if (!left.length) { again = true; left = all; S.vs[id] = now < 0 ? 0 : 1 << now; } // all seen: start again, but the one on the screen was just there
  return seedFor(it, left[Math.floor(Math.random() * left.length)]);
}
// what the student sees of a question: for a small range of numbers, a new seed can give the same ones again
const faceOf = (x) => { const q = makeQ(x.id, x.seed); return [q.q, q.table, String(q.fig || '').replace(/ima-a\d+/g, ''), q.label, ...(q.o || []).map((o) => o.t).sort(), ...(q.parts || []).map((p) => p.label).sort()].join('|'); };
export function newNumbers(x) {
  const it = byId[x.id], v = versionOf(it, x.seed), was = faceOf(x); let s;
  for (let i = 0; i < 20; i++) { s = seedFor(it, v); if (faceOf({ id: x.id, seed: s }) !== was) break; }
  return s;
}

// ---- how well does the student know a question type? 0 new, 1 tried, 2 right once, 3 right three times in a row ----
export const level = (id) => { const p = S.items[id]; return !p || !p.n ? 0 : p.miss || !p.ok ? 1 : p.run >= 3 ? 3 : 2; };
const DAY = 86400000, WAIT = [0, 1, 3, 7, 14];
// whole days on the calendar, not hours: what was right yesterday evening can come back this afternoon
const dayNo = (t) => Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / DAY);
export const daysSince = (t) => dayNo(Date.now()) - dayNo(t);
// miss without n: left empty in the mock exam. It counts as nothing, but it comes back
export const due = (id) => { const p = S.items[id]; return !!p && (!!p.miss || (p.n > 0 && daysSince(p.last) >= WAIT[Math.min(4, p.run)])); };
export const skip = (id) => { (S.items[id] ||= { n: 0, ok: 0, run: 0, last: 0, miss: 0 }).miss = 1; }; // the caller saves
// returns how many "solved tasks" this gives for the streak and the daily goal: a calculation, table or order task = 1, five quiz questions = 1
export function mark(id, ok) {
  const p = S.items[id] ||= { n: 0, ok: 0, run: 0, last: 0, miss: 0 };
  p.n++; p.last = Date.now();
  let give = 0;
  if (ok) { p.ok++; p.run++; p.miss = 0; if (byId[id].kind === 'mc') { S.credit = (S.credit + 1) % 5; give = S.credit === 0 ? 1 : 0; } else give = 1; } else { p.run = 0; p.miss = 1; }
  save();
  return give;
}
export const sawStep = (u, i) => S.seen[u.n].includes(u.lesson[i].k); // i = its place in the lesson today
export const unitStats = (u) => { const lv = u.items.map((it) => level(it.id)); return { lv, done: u.items.filter((it) => S.items[it.id]?.ok > 0).length, total: u.items.length, seen: S.seen[u.n].length, lessons: u.lesson.length }; };

// ---- choose questions: first the ones you got wrong, then new ones, then the ones you may have forgotten ----
// mix: one question from each unit before a unit gets a second one. Neighbours come from different units where that is possible.
export function pickItems(pool, n, mix = false) {
  const r = rng(newSeed());
  const rank = (it) => (S.items[it.id]?.miss ? 0 : !S.items[it.id] ? 1 : due(it.id) ? 2 : 3);
  const all = r.shuffle(pool).map((it) => [rank(it), it]).sort((a, b) => a[0] - b[0]).map(([, it]) => it), had = {};
  const nth = new Map(all.map((it) => [it, (had[it.u] = (had[it.u] || 0) + 1)])); // its number inside its own unit
  const left = (mix ? all.sort((a, b) => nth.get(a) - nth.get(b)) : all).slice(0, n), out = [];
  while (left.length) { const i = left.findIndex((it) => it.u !== out[out.length - 1]?.u); out.push(left.splice(Math.max(0, i), 1)[0]); }
  return out.map((it) => ({ id: it.id, seed: freshSeed(it.id) }));
}

// ---- the timed test: only multiple choice, like the real one. The main methods get more questions. ----
const PLAN30 = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 3, 6: 2, 7: 3, 8: 4, 9: 2, 10: 3, 11: 2, 12: 1, 13: 2 };
// left out of the test: calculations that need a calculator
const NEEDS_CALCULATOR = new Set(['5-adjr2', '7-inverse', '8-cr', '8-alpha', '8-htmtcalc']);
// also left out: extra questions (extra: 1 in the unit file), where we do not know yet if the test asks them
const inTest = (it) => !it.extra && !NEEDS_CALCULATOR.has(it.id);
export const PAPER = ITEMS.filter((it) => it.kind === 'calc' && inTest(it)); // can be solved with pen and paper
// Every test has about the same mix, so that two scores can be compared: 3 or 4 calculations and 5 or 6 tables in 30 questions,
// at most 2 about the order of steps. Tests are drawn until one fits. load() of variations.js must have run for all units.
export function buildTest(n) {
  const r = rng(newSeed()), full = n >= 30; let list;
  for (let i = 0; i < 300; i++) {
    const out = [];
    for (const u of UNITS) if (PLAN30[u.n]) out.push(...r.shuffle(u.items.filter(inTest)).slice(0, PLAN30[u.n]));
    list = r.shuffle(out).slice(0, n);
    const c = (k) => list.filter((it) => it.kind === k).length, fits = (k, a, b) => c(k) >= a && c(k) <= b;
    if (full ? fits('calc', 3, 4) && fits('read', 5, 6) && c('order') <= 2 : fits('calc', 1, 1) && fits('read', 1, 2) && c('order') <= 1) break;
  }
  // version 0 of an order question is a list to tap. The others are normal questions with one right answer
  return list.map((it) => ({ id: it.id, seed: it.kind === 'order' ? seedFor(it, r.int(1, versions(it) - 1)) : newSeed(), part: r.int(0, 30), a: null }));
}
// The lessons put a tip or a limit into some questions. The real test does not, so the mock exam leaves these words out.
export const TIPS = [[', so the arrows between a construct and its questions do not count.', '.'], [', so all reliability numbers must be 0.70 or higher.', '.'], [' Here "important" means f² of 0.15 or more, and "tiny" means f² below 0.02.', ''], [' (drawn as a model)', ''], [' (a latent variable)', ''], [' (chance decides)', ''],
  ['Look at the last short sentence in each line, just before the dots. Is the thing named there a mediator or a moderator?', 'Is the last thing named a mediator or a moderator?'], [' The percentages go from the lowest value in the data (0%) to the highest (100%).', ''], [' (better than guessing the mean)', ''], [', so you use RMSE.', '.'], [', so you use the strict limit <b>0.85</b>.', '.']];
const noTips = (q) => (q.q ? { ...q, q: TIPS.reduce((t, [a, b]) => t.replace(a, b), q.q) } : q);
export const testQ = (x) => noTips(asTest(x));
// one multiple-choice question from any question type
function asTest(x) {
  const q = makeQ(x.id, x.seed), r = rng(x.seed + 7);
  if (q.kind === 'calc') return asChoice(q, r);
  if (q.kind === 'read') { const p = q.parts[x.part % q.parts.length]; return { kind: 'mc', q: q.one ? q.one.replace('{x}', () => p.label) : `${q.q}<br><b>${p.label}</b>`, table: q.table, fig: q.fig, why: p.why, o: p.o.map((t, i) => ({ t, ok: i === p.a, why: (i !== p.a && p.no?.[i]) || '' })) }; }
  return q;
}
