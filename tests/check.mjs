// Checks every exercise and question of all three courses, without a browser.
// Run: node tests/check.mjs            (nothing to install)
//      node tests/check.mjs 50         (fewer random versions of each type, faster)
//      node tests/check.mjs --root /path/to/another/copy
// It makes many random versions of each type and fails when one crashes, when a text shows NaN or undefined,
// when the answer we show would be refused, or when a file that is named somewhere does not exist.
// A few types are slow to make (simulations, price searches): those stop early, after about a second and at least 15 versions.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2), at = args.indexOf('--root');
const root = at >= 0 ? pathToFileURL(args.splice(at, 2)[1].replace(/\/*$/, '/')) : new URL('../', import.meta.url);
const SEEDS = +args[0] || 100, SLOW = 1000, seedOf = (s) => (s * 2654435761) >>> 0 || 1;

// the little bit of browser that the modules touch while they load
const store = {};
globalThis.window = globalThis;
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
globalThis.document = { addEventListener() {}, documentElement: { classList: { contains: () => false }, dataset: {} } };

const js = (f) => import(new URL('js/' + f, root));
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const bad = new Map();
const fail = (what, example = '') => { const b = bad.get(what) || { n: 0, example }; b.n++; bad.set(what, b); };
// a warning is shown at the end, but the check stays green. Change warn to fail when the last one is repaired
const warned = new Map(), warn = (what, example = '') => warned.set(what, example);
const c = await js('core.js');

// ---- texts must never show NaN, undefined and the like ----
const BROKEN = /\bNaN\b|\bundefined\b|\bInfinity\b|\[object /;
const scan = (o, where, seed, seen = new Set()) => {
  if (typeof o === 'string') {
    const m = o.match(BROKEN);
    if (m) fail(`${where}: "${m[0]}" in a text`, `seed ${seed}: ${o.slice(Math.max(0, m.index - 40), m.index + 30)}`);
  } else if (o && typeof o === 'object' && !seen.has(o)) { seen.add(o); for (const x of Object.values(o)) scan(x, where, seed, seen); }
};

// ---- the answer we show must be accepted when a student types it ----
const NOT_TYPED = new Set(['choice', 'pick', 'talk']);
const accepted = (a) => { const q = c.parseAnswer(c.fmtAnswer(a.value, a.kind)); return !!q && c.candidates(q, a.kind).some((u) => c.close(u, a.value, a.kind, a.dp)); };
const checkAnswers = (x, id, seed) => {
  if (!x.answers?.length) fail(`${id}: no answers`, `seed ${seed}`);
  for (const a of x.answers || []) {
    if (a.kind === 'talk') continue; // a written answer has no number
    if (typeof a.value !== 'number' || !Number.isFinite(a.value)) fail(`${id}: answer "${a.label}" is not a number`, `seed ${seed}: ${a.value}`);
    else if (!NOT_TYPED.has(a.kind) && !a.options && !accepted(a)) fail(`${id}: the shown answer to "${a.label}" is refused`, `seed ${seed}: ${a.value}`);
  }
};

// ---- Finance and Business Analytics: exercises with a spreadsheet ----
// list: the plain page that names every exercise (for search engines), base: address in front of the lecture number
const course = async (name, dir, list, base) => {
  const page = read(list);
  let types = 0, made = 0;
  const files = readdirSync(new URL('js/' + dir, root)).filter((f) => /^l\d+\.js$/.test(f));
  for (const f of files) for (const e of (await js(dir + f)).default.exercises) {
    const l = f.slice(1, -3), id = `${name} ${l}/${e.id}`;
    types++;
    if (!page.includes(`#/${base}/${l}/${e.id}"`)) fail(`${id}: missing on ${list}`);
    const t0 = performance.now();
    for (let s = 1; s <= SEEDS && (s <= 15 || performance.now() - t0 < SLOW); s++) {
      const seed = seedOf(s);
      try { const x = e.gen(c.rng(seed)); made++; scan(x, id, seed); checkAnswers(x, id, seed); } catch (err) { fail(`${id}: ${err.message}`, `seed ${seed}`); }
    }
  }
  if (!types) fail(`${name}: no exercises found`);
  console.log(`${name}: ${types} exercise types, ${made} exercises.`);
};
await course('Finance', 'lectures/', 'finance/index.html', 'l');
await course('Business Analytics', 'bada/lectures/', 'bada/index.html', 'bada');

// ---- the spreadsheet and Solver work like Excel ----
{
  const { SheetModel, shiftFormula } = await js('sheet.js'), { solveSheet } = await js('solver.js');
  const cells = { A1: '10', A2: '-5', A3: '20', B1: 'North', B2: 'South', B3: 'North', D1: '=IF(A2>0,A2,"")' };
  const same = (a, b) => (typeof b === 'number' ? typeof a === 'number' && Math.abs(a - b) < 1e-6 : a === b);
  for (const [f, want] of [
    ['=AVERAGE(IF(A1:A3>0,A1:A3))', 15], ['=IF(C9="","empty","full")', 'empty'], ['=COUNT(D1:D1)', 0], ['=EXP(-0,5)', Math.exp(-0.5)], ['=SQRT(2,25)', 1.5],
    ['=SUMPRODUCT((B1:B3="North")*A1:A3)', 30], ['=IF(0.1+0.2=0.3,1,0)', 1], ['=COUNTIF(B1:B3,"N*")', 2], ['=XLOOKUP("South",B1:B3,A1:A3)', -5], ['=SUMIFS(A1:A3,B1:B3,"North",A1:A3,">10")', 20],
  ]) { const v = new SheetModel({ ...cells, Z1: f }).value('Z1'); if (!same(v, want)) fail(`Spreadsheet: ${f} is not ${want}`, `it gives ${JSON.stringify(v)}`); }
  if (shiftFormula('=IF(A1="Q1",1,0)', 1, 0) !== '=IF(A2="Q1",1,0)' && shiftFormula('=IF(A1="Q1",1,0)', 0, 1) !== '=IF(A2="Q1",1,0)') fail('Spreadsheet: filling down changes a text in quotes');
  // two products, 40 hours and 50 kg: the best corner is x = 12, y = 14 (worked out by hand)
  const sheet = { A1: '0', B1: '0', A2: '5', B2: '4', C2: '=SUMPRODUCT(A1:B1,A2:B2)', A3: '1', B3: '2', C3: '=SUMPRODUCT(A1:B1,A3:B3)', D3: '40', A4: '3', B4: '1', C4: '=SUMPRODUCT(A1:B1,A4:B4)', D4: '50' };
  const plan = solveSheet(sheet, { objective: 'C2', sense: 'max', changing: 'A1:B1', constraints: [{ l: 'C3:C4', op: '<=', r: 'D3:D4' }], method: 'lp' });
  if (!plan.ok || !same(plan.x[0], 12) || !same(plan.x[1], 14)) fail('Solver: the best plan is not found', JSON.stringify(plan.x || plan.title));
}

// ---- the mock exam ----
const { buildExam } = await js('exam-problems.js');
const known = new Set(); for (let n = 1; n <= 9; n++) for (const e of (await js(`lectures/l${n}.js`)).default.exercises) known.add(`l${n}/${e.id}`);
// "Practise these next" on the result page: every part with a calculation names an exercise that exists
const trains = (x, seed) => { for (const pr of x.problems) if (!pr.mc) { const n = pr.parts.filter((p) => !p.explain).length; if (pr.trains.length !== n || !pr.trains.every((k) => known.has(k))) fail(`Mock exam ${pr.pool}: ${n} parts to calculate, but the exercises to practise are ${pr.trains.join(', ') || 'missing'}`, `seed ${seed}`); } };
for (let s = 1; s <= Math.max(SEEDS, 400); s++) try { const x = buildExam(seedOf(s)); trains(x, seedOf(s)); if (s <= SEEDS) scan(x, 'Mock exam', seedOf(s)); } catch (err) { fail(`Mock exam: ${err.message}`, `seed ${seedOf(s)}`); }
console.log(`Mock exam: ${SEEDS} exams.`);

// ---- "Ask AI": the text for every exercise is plain and whole, and the link is not too long ----
{
  const A = await js('askai.js'), readable = (x, id) => {
    const t = A.askText(x); scan(t, `Ask AI in ${id}`, 1); if (/<\/?(p|b|i|em|span|div|td|tr|table|li|ul|ol|br|code|svg|sub|sup|details|summary)\b[^<]*>|&(amp|lt|gt|nbsp|quot);/.test(t.text)) fail(`Ask AI in ${id}: HTML in the text`, t.text.match(/.{0,40}(<\/?[a-z]|&[a-z]+;).{0,40}/s)?.[0]);
    for (const [ai, base] of A.AIS) { const u = A.askLink(base, t); if (u.length > 7000 || !u.startsWith(base) || !decodeURIComponent(u).endsWith(t.end)) fail(`Ask AI in ${id}: the link to ${ai} is too long or has lost its end`, `${u.length} characters`); }
  };
  for (const dir of ['lectures/', 'bada/lectures/']) for (const f of readdirSync(new URL('js/' + dir, root)).filter((x) => /^l\d+\.js$/.test(x))) for (const e of (await js(dir + f)).default.exercises)
    readable(A.askExercise(e.gen(c.rng(seedOf(1))), { course: 'x', title: c.esc(e.title), mine: (a) => (a.kind === 'choice' ? a.options[0] : '1'), ok: [] }), `${dir}${f} ${e.id}`);
  for (let s = 1; s <= 40; s++) buildExam(seedOf(s)).problems.forEach((pr, pi) => readable(A.askProblem(pr, pi, { mc: {}, texts: {}, inputs: {} }, () => false), `the mock exam, ${pr.pool || 'multiple choice'}`));
  const bank = await js('ima/bank.js'), vary = await js('ima/variations.js'); await vary.load(bank.UNITS.map((u) => u.n)).catch(() => {});
  for (const u of bank.UNITS) { u.cards.forEach(([f, b]) => readable(A.askCard(f, b), `card ${u.n}: ${f}`)); (u.oral || []).forEach(([q, a]) => readable(A.askOral(q, a), `oral question: ${q}`)); }
  for (const it of bank.ITEMS) { const q = bank.makeQ(it.id, seedOf(1)); readable(A.askQuestion(q, { title: it.title, ans: q.kind === 'mc' ? 0 : q.kind === 'read' ? q.parts.map(() => 0) : q.kind === 'order' ? q.mix : null, num: '1', ok: false, shown: '2' }), `Market Analytics ${it.id}`); readable(A.askQuestion(bank.testQ({ id: it.id, seed: seedOf(1), part: 0 }), { ans: null }), `Market Analytics ${it.id} in the mock exam`); }
}

// ---- International Market Analytics: questions ----
const { place } = await js('ima/cells.js'), bank = await js('ima/bank.js'), kit = await js('ima/kit.js'), { SheetModel } = await js('sheet.js');
// the spreadsheet beside a calculation: the pasted data and the formulas of the solution give the same steps and the same answer
const sheetOK = (q, id, seed) => {
  if (!q.sheet) return fail(`${id}: a calculation without a spreadsheet`, `seed ${seed}`);
  const raw = {}, [rows, , short] = q.sheet; rows.forEach((row, i) => row.forEach((v, k) => { raw['ABCDEFGH'[k] + (i + 1)] = String(v); }));
  q.xl.forEach((x) => { raw[x.cell] = x.f; }); if (short) raw.H9 = short;
  const M = new SheetModel(raw), same = (cell, v) => { const u = M.value(cell); if (typeof u !== 'number' || Math.abs(u - v) > 1e-9 * Math.max(1, Math.abs(v))) fail(`${id}: cell ${cell} of the spreadsheet is not the step of the solution`, `seed ${seed}: ${JSON.stringify(u)} instead of ${v}`); };
  if (q.xl.length !== q.steps.length) fail(`${id}: ${q.steps.length} steps, but ${q.xl.length} spreadsheet formulas`, `seed ${seed}`);
  q.xl.forEach((x, i) => same(x.cell, i === q.steps.length - 1 ? q.value : q.steps[i].v)); if (short) same('H9', q.value);
  // the numbers typed by hand under each other from D5 on: the solution must name those cells, and nothing that is empty
  const own = {}; let r = 5; rows.forEach((row) => row.slice(1).forEach((v) => { own['D' + r++] = String(v); }));
  const p = place(q, own, SheetModel); if (!p.found || p.home) return fail(`${id}: the numbers typed in other cells are not found`, `seed ${seed}`);
  p.steps.forEach((x) => { if (own[x.cell] !== undefined) fail(`${id}: the solution writes over cell ${x.cell}`, `seed ${seed}`); own[x.cell] = x.f; });
  const T = new SheetModel(own), end = p.steps[p.steps.length - 1].cell; if (Math.abs(T.value(end) - q.value) > 1e-9 * Math.max(1, Math.abs(q.value))) fail(`${id}: the solution in other cells gives another answer`, `seed ${seed}: ${T.value(end)} instead of ${q.value}`);
  const none = p.steps.map((x) => x.f).join(' ').match(/[A-Z]\d{1,3}(?![\d(])/g).find((c) => own[c] === undefined); if (none) fail(`${id}: the solution names the empty cell ${none}`, `seed ${seed}`);
  if (!place(q, own, SheetModel).steps.every((x) => x.mine)) fail(`${id}: right steps in other cells are not seen`, `seed ${seed}`);
};
// the same solution in R and SPSS (translated from the spreadsheet formulas), run in the practice programs, and the SmartPLS report
const { inR, inSpss } = await js('ima/tools/translate.js'), { R } = await js('ima/tools/rlang.js'), { Spss } = await js('ima/tools/spss.js'), PLS = await js('ima/tools/pls.js'), kitText = await js('ima/vartext.js'), toolText = await js('ima/tools.js');
const toolsOK = (q, name, seed, id) => {
  const near = (a, b) => typeof a === 'number' && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b)), end = q.steps.length - 1, right = (i, v) => near(v, q.steps[i].v) || (i === end && near(v, q.value));
  const r = inR(q), E = new R(), log = E.run([...r.data, ...r.code, r.short || 'NULL'].join('\n')), er = log.find((x) => x.k === 'err' || x.k === 'warn'); if (er) return fail(`${name}: the solution in R stops: ${er.s}`, `seed ${seed}`);
  q.steps.forEach((_, i) => { if (!right(i, E.env.get(r.N.steps[i]).v[0])) fail(`${name}: step ${i + 1} is different in R`, `seed ${seed}: ${r.code[i]}`); }); if (r.short && !near(E.last.v[0], q.value)) fail(`${name}: the short form in R gives another answer`, `seed ${seed}: ${r.short}`);
  const s = inSpss(q), X = new Spss(); X.load(s.vars); const out = X.run(`${s.code.join('\n')}\nEXECUTE.`), es = out.find((x) => x.err); if (es) return fail(`${name}: the solution in SPSS stops: ${es.err}`, `seed ${seed}`);
  if (s.raw) { if (!out.find((x) => x.t).rows[0].some((c) => c && near(c.v, q.value))) fail(`${name}: the SPSS table does not have the answer`, `seed ${seed}`); } else q.steps.forEach((_, i) => { if (!right(i, X.rows[0][X.at(s.N.steps[i])])) fail(`${name}: step ${i + 1} is different in SPSS`, `seed ${seed}: ${s.code[i]}`); });
  const p = PLS.project(q, id); if (p.general && !q.task && PLS.PLS_IDS.includes(id)) fail(`${name}: the SmartPLS project does not fit the numbers of the question (js/ima/tools/pls.js)`, `seed ${seed}`);
  const rg = p.run?.[PLS.CALCS.REG]; if (rg && rg[0].rows.length === 2 && Math.abs(rg[0].rows[0][2] ** 2 - rg[1].rows[0][1]) > 1e-9) fail(`${name}: R² is not beta squared`, `seed ${seed}`);
  for (const l of Object.values(p.run)) for (const t of l) for (const row of t.rows) if (row.slice(1).some((v) => v !== null && !Number.isFinite(v))) fail(`${name}: a number is missing in the SmartPLS table ${t.t}`, `seed ${seed}`);
  for (const t of ['spss', 'pls', 'r']) { const w = toolText.solution(q, id, t); scan([toolText.howHTML(q, id, t), w.head || '', w.foot || ''], `${name} in ${t}`, seed); }
};
// every question has at least 10 other versions, and all of them are looked at
const vary = await js('ima/variations.js'); try { await vary.load(bank.UNITS.map((u) => u.n)); } catch (err) { fail(`Market Analytics: the texts in js/ima/vars cannot be read: ${err.message}`); }
const strip = (t) => t.replace(/<[^>]+>/g, ''), texts = { n: 0, long: 0 }, drawn = new Set();
for (const u of bank.UNITS) for (const [id, x] of Object.entries(kitText.parse((await js(`ima/vars/u${u.n}.js`)).default))) {
  const w = `Market Analytics ${u.n}/${id} in js/ima/vars`, it = bank.byId[id]; if (!it || it.u !== u.n) { fail(`${w}: no such question in this unit`); continue; }
  if ((x.list.length || x.lines.length) < 10) fail(`${w}: fewer than 10 versions`);
  if (x.list.length && !x.hint) fail(`${w}: no hint`);
  x.list.forEach((q, i) => { if (q.fig) drawn.add(`${id} ${i + 1}`); });
  for (const q of x.list) {
    if (!q.right || !q.why || q.wrong.length !== 3) fail(`${w}: a version needs one right option with its reason and three wrong ones`, q.q);
    texts.n++; if (strip(q.right || '').length > 1.25 * Math.max(...q.wrong.map(([o]) => strip(o).length)) + 5) texts.long++;
  }
}
if (texts.long > 0.1 * texts.n) fail(`Market Analytics: in ${texts.long} of ${texts.n} versions the right option is clearly the longest. Students see that`);
let made = 0; const asked = [];
if (new Set(bank.ITEMS.map((it) => it.id)).size !== bank.ITEMS.length) fail('Market Analytics: two questions have the same id');
for (const it of bank.ITEMS) { const n = vary.versions(it), shown = new Map(), longest = Array(n).fill(0); if (n < 11) fail(`Market Analytics ${it.u}/${it.id}: only ${n} versions`);
for (let s = 1; s <= Math.max(SEEDS, n); s++) {
  const x = seedOf(s), v = s % n, seed = x - (x % n) + v || n, id = `Market Analytics ${it.u}/${it.id} version ${v}`;
  try {
    const q = bank.makeQ(it.id, seed); made++; scan(q, id, seed); asked.push(q.q, ...(q.parts || []).map((p) => p.label));
    if (q.o && it.kind !== 'order') { const len = (o) => strip(o.t).length, a = q.o.find((o) => o.ok); longest[v] += q.o.every((o) => o === a || len(o) < len(a)) ? 1 : -1; }
    // two versions must never look the same, apart from the numbers and the order of the options
    const face = [strip(q.q), ...(q.o || []).map((o) => strip(o.t)).sort(), ...(q.parts || []).map((p) => strip(p.label)), q.fig || ''].join('|').replace(/[\d.,−]+/g, '#') + (drawn.has(`${it.id} ${v}`) ? q.fig.replace(/ima-a\d+/g, '') : ''), other = shown.get(face);
    if (other !== undefined && other !== v && !q.parts) fail(`${id}: the same as version ${other}`, face.slice(0, 120)); shown.set(face, v);
    if (q.o?.some((o) => !o.why) || q.parts?.some((p) => !p.why || p.o.some((_, i) => i !== p.a && !p.no?.[i]))) fail(`${id}: an option has no reason`, `seed ${seed}`);
    if (q.parts && new Set(q.parts.map((p) => p.label)).size !== q.parts.length) fail(`${id}: two lines are the same`, `seed ${seed}`);
    if (q.parts?.some((p) => new Set(p.o).size !== p.o.length)) fail(`${id}: two options of a line are the same`, `seed ${seed}`);
    if (q.o && q.o.filter((o) => o.ok).length !== 1) fail(`${id}: not exactly one right option`, `seed ${seed}`);
    if (q.o && new Set(q.o.map((o) => o.t)).size !== q.o.length) fail(`${id}: two options are the same`, `seed ${seed}`);
    if (q.parts?.some((p) => !(p.a >= 0 && p.a < p.o.length))) fail(`${id}: a part has no right option`, `seed ${seed}`);
    if (q.kind === 'calc') { sheetOK(q, id, seed); toolsOK(q, id, seed, it.id); }
    if (q.kind === 'calc' && !kit.checkCalc(q, [parseFloat(kit.fmt(q).replace('−', '-'))]).ok) fail(`${id}: the shown answer is refused`, `seed ${seed}: ${q.value}`);
    const t = bank.testQ({ id: it.id, seed, part: s }); scan(t, `${id} in the mock exam`, seed);
  } catch (err) { fail(`${id}: ${err.message}`, `seed ${seed}`); }
}
const long = longest.filter((x) => x > 0).length; // questions with numbers: in most of the draws of this version
if (long > 4) fail(`Market Analytics ${it.u}/${it.id}: the right option is the longest one in ${long} of ${n} versions (at most 4). Make one wrong option longer`); }
// the mock exam takes some tips out of the questions (TIPS in bank.js): it only finds them when the words are exactly the same
for (const [t] of bank.TIPS) if (!asked.some((q) => q.includes(t))) fail(`Market Analytics: no question has this tip of TIPS in js/ima/bank.js any more`, t);

// ---- Market Analytics: things that were wrong once ----
{
  const sheet = await js('ima/calcsheet.js'), { explain } = await js('explain.js'), is = (ok, what, example) => { if (!ok) fail(`Market Analytics: ${what}`, example); };
  // 4, 2, 2, 4 with one answer left out of the mean: the mean of the first two is right by chance, but the advice must take all four
  const q = bank.makeQ('3-sd', 78), raw = Object.fromEntries(q.xl.map((x) => [x.cell, x.f])); q.sheet[0].forEach((row, i) => row.forEach((v, k) => { raw['ABCDEFGH'[k] + (i + 1)] = String(v); })); raw.B2 = '=AVERAGE(B1:D1)';
  const m = new SheetModel(raw), end = q.xl[q.xl.length - 1].cell, told = strip(sheet.explainWith(explain, SheetModel, q, m, `=${end}`));
  is(q.sheet[0][0].slice(1).join() !== '4,2,2,4' || (told.includes('=AVERAGE(B1:E1)') && !told.includes('=AVERAGE(B1:C1)')), 'a wrong range in 3-sd gets wrong advice', told);
  // the right answer with too few decimals is not counted, and no mistake is named that nobody made
  const f = kit.checkCalc({ dp: 3, value: 0.2236, steps: [{ t: 'Multiply', v: 0.2236, open: '' }], mist: [[0.22, 'the direct effect']] }, [0.22]); is(!f.ok && /too few decimals/.test(f.msg), 'a right answer with 2 decimals gets a wrong reason', f.msg);
  // "Explain my mistake" must read like English: every step has a noun as its name, and a wrong sheet gives a repair that works
  const COMMAND = /^(take|find|divide|multiply|add|square it|square the|square every|subtract|work|count|the|an?) /i, NOISE = /\bthe (take|find|divide|multiply|add|square it|square the|square every) /i;
  for (const it of bank.ITEMS) if (it.kind === 'calc') for (let v = 0; v < vary.versions(it); v++) {
    const q = bank.makeQ(it.id, vary.versions(it) * 7 + v), w = `${it.id} version ${v}`, home = {}; q.sheet[0].forEach((row, i) => row.forEach((x, k) => { home['ABCDEFGH'[k] + (i + 1)] = String(x); }));
    q.steps.forEach((s, i) => { if (!s.n) fail(`Market Analytics ${w}: step ${i + 1} has no short name (n)`, s.t); else if (COMMAND.test(s.n) || /[.:]$/.test(s.n)) fail(`Market Analytics ${it.id}: the name of step ${i + 1} is not a noun`, s.n); });
    const end = q.xl[q.xl.length - 1].cell, right = Object.fromEntries(q.xl.map((x) => [x.cell, x.f]));
    for (const x of q.xl) for (const [a, b] of [[/\//, '*'], [/\*/, '/'], [/\+/, '-'], [/\^2/, ''], [/SQRT|SUMSQ/, 'SUM']]) {
      const f = x.f.replace(a, b), m = new SheetModel({ ...home, ...right, [x.cell]: f }), got = m.value(end); if (f === x.f || typeof got !== 'number' || Math.abs(got - q.value) < 1e-6) continue;
      const h = sheet.explainWith(explain, SheetModel, q, m, end), t = strip(h); scan(t, `Explain in ${w}`, v); if (NOISE.test(t)) fail(`Market Analytics ${it.id}: "Explain my mistake" uses a command as a name`, t.slice(0, 300)); if (!t.includes(x.cell)) fail(`Market Analytics ${it.id}: "Explain my mistake" does not name the wrong cell ${x.cell}`, `${f}: ${t.slice(0, 200)}`);
      break;
    }
    // the whole calculation in one cell is the same calculation
    const one = new SheetModel({ ...home, H9: place(q, home, SheetModel).one }).value('H9'); if (Math.abs(one - q.value) > 1e-9 * Math.max(1, Math.abs(q.value))) fail(`Market Analytics ${it.id}: the calculation in one cell gives another answer`, `${one} instead of ${q.value}`);
  }
  // the number of a typical mistake gets the text of that mistake, and a good formula instead of a strange one
  const told2 = (id, cells, cell) => { const z = bank.makeQ(id, 77), d = {}; z.sheet[0].forEach((row, i) => row.forEach((x, k) => { d['ABCDEFGH'[k] + (i + 1)] = String(x); })); return strip(sheet.explainWith(explain, SheetModel, z, new SheetModel({ ...d, ...cells }), cell)); };
  for (const [id, cells, cell, want] of [['8-flroot', { B2: '=B1/2' }, 'B2', '=SQRT(B1)'], ['8-flroot', { B2: '=B1' }, 'B2', 'This is the AVE itself'], ['5-residcalc', { B5: '=(B1+B2)*B3', B6: '=B4-B5' }, 'B6', '=B1+B2*B3'], ['8-ave', { B2: '=AVERAGE(B1:D1)' }, 'B2', 'You forgot to square'], ['8-ave', { B2: '=SUM(B1^2:D1^2)' }, '0.9', 'Put the power after the range'], ['7-inverse', { B1: '2,486', B3: '=B1/B2' }, 'B3', 'Type 2.486 with a point']]) { const t = told2(id, cells, cell); is(t.includes(want), `"Explain my mistake" in ${id} does not say: ${want}`, t.slice(0, 300)); }
  // a minus number: ABS or another sign is only right by chance
  for (let s = 77; s < 100; s++) { const z = bank.makeQ('11-simple', s), i = z.sheet[0][1][1]; if (i < 0) { const d = { A1: 'a', B1: String(z.sheet[0][0][1]), A2: 'b', B2: String(i), B3: z.xl[0].f.includes('+') ? '=B1-B2' : '=B1-ABS(B2)' }, t = strip(sheet.explainWith(explain, SheetModel, z, new SheetModel(d), 'B3')); is(t.includes(`instead: ${z.xl[0].f}`), 'a dropped minus sign in 11-simple gets a formula that fits only these numbers', t.slice(0, 300)); } }
  // saved work: other words in the question do not matter, other numbers do. Also for work from before the field k was there
  const k = { seed: 1, k: sheet.workKey(q), q: 'x' }, o = { seed: 1, q: q.q.replace(/[a-z]{4,}/g, 'word') }, other = bank.makeQ('3-sd', 79);
  is(sheet.fitsWork(k, q) && sheet.fitsWork(o, q), 'saved work is thrown away when only the words of its question change', q.q);
  is(!sheet.fitsWork(k, other) && !sheet.fitsWork({ q: other.q }, q), 'saved work opens with other numbers', other.q);
}
// extra questions (extra: 1) never come in the mock exam, and the saved progress keeps the marks of an open test and the oral answers, but nothing strange
{
  const put = (x) => { store[bank.KEY] = JSON.stringify(x); bank.reload(); return bank.S; };
  for (let i = 0; i < 60; i++) for (const x of bank.buildTest(i % 2 ? 30 : 10)) if (bank.byId[x.id].extra) fail(`Market Analytics ${x.id}: an extra question is in the mock exam`);
  for (const it of bank.UNITS[4].items) if (!['5-vif', '5-predict'].includes(it.id)) { it.was = [it.extra]; it.extra = 1; } // also when a unit has nearly only extra questions
  for (let i = 0; i < 20; i++) for (const x of bank.buildTest(30)) if (bank.byId[x.id].extra) fail(`Market Analytics ${x.id}: marked as extra, but still in the mock exam`);
  for (const it of bank.UNITS[4].items) if (it.was) { if (it.was[0]) it.extra = it.was[0]; else delete it.extra; delete it.was; }
  const l = bank.buildTest(10); l[2].f = 1; put({}); bank.S.exam.cur = { list: l, start: Date.now(), min: 20, i: 3, done: 0, late: 0 }; bank.save(); bank.reload();
  if (bank.S.exam.cur?.list.map((x) => x.f || 0).join('') !== '0010000000') fail('Market Analytics: "Mark for later" is lost after a reload');
  const s = put({ oral: { box: { 0: { box: 9, last: 5 }, '<b>': { box: 1 }, 3: 7 }, me: { load: '0.64', n: 212, long: 'x'.repeat(200), 'a b': 'no' } } });
  if (JSON.stringify(s.oral) !== JSON.stringify({ box: { 0: { box: 4, last: 5 } }, me: { load: '0.64', long: 'x'.repeat(80) } })) fail('Market Analytics: the saved oral answers are not read well', JSON.stringify(s.oral));
  // a question starts again only when all its versions were seen
  const it = bank.byId['8-ave'], n = vary.versions(it); let x = { id: it.id, seed: n * 5 }; put({}); bank.sawVersion(x);
  for (let k = 1; k <= n; k++) { x = { id: it.id, seed: bank.freshSeed(it.id, x) }; bank.sawVersion(x); if (bank.again !== (k === n)) fail('Market Analytics: the versions start again at the wrong moment', `after ${k} of ${n}`); }
  put({});
}
// the longer explanation after an answer: every question from unit 4 on has one, and every text is used
const deep = await js('ima/deep.js'), used = new Set();
for (const it of bank.ITEMS) if (it.u >= deep.FROM) try {
  const l = await deep.deepOf(it.id, it.u); scan(l, `Explanation of ${it.id}`, 0); l.forEach((d) => used.add(`${it.u} ${d.title}`));
  if (!l.length) fail(`Market Analytics ${it.u}/${it.id}: no longer explanation in js/ima/deep/u${it.u}.js`);
} catch (err) { fail(`Market Analytics ${it.u}/${it.id}: its longer explanation does not load: ${err.message}`); }
for (const u of bank.UNITS) if (u.n >= deep.FROM) for (const [t] of Object.values((await js(`ima/deep/u${u.n}.js`)).default.texts)) if (!used.has(`${u.n} ${t}`)) fail(`js/ima/deep/u${u.n}.js: no question shows "${t}"`);
console.log(`Market Analytics: ${bank.ITEMS.length} question types, ${made} questions.`);

// ---- every file that is named in index.html or in an import exists ----
const must = (from, name, base) => { if (!existsSync(new URL(name, base))) fail(`${from} names a file that does not exist: ${name}`); };
for (const m of read('index.html').matchAll(/(?:href|src)="(?!https?:|#|data:|mailto:)\/?([^"?#]+)/g)) must('index.html', m[1], root);
for (const f of readdirSync(new URL('js/', root), { recursive: true })) if (String(f).endsWith('.js')) {
  if (/\(\?<[!=]/.test(read('js/' + f))) fail(`js/${f} has a lookbehind (?<! or (?<=: Safari before 16.4 refuses the whole file and the course stays empty`);
  for (const m of read('js/' + f).matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)'(\.[^'?]+)/g)) must('js/' + f, m[1], new URL('js/' + f, root));
}

// ---- "Explain my mistake": the list of typical mistakes must load for every version of a Finance question ----
// (a crash in such a list is hidden on the site: the student then gets a much weaker explanation)
{
  const { helper } = await js('refs/helper.js'); let lists = 0; globalThis.__XP_STRICT = true;
  for (let n = 1; n <= 9; n++) {
    const refs = (await js(`refs/l${n}.js`)).default, lib = (await js(`mistakes/l${n}.js`)).default;
    for (const e of (await js(`lectures/l${n}.js`)).default.exercises) if (refs[e.id] && lib[e.id]) for (let s = 1; s <= Math.min(SEEDS, 8); s++) {
      const ex = e.gen(c.rng(seedOf(s))); if (!ex.data) continue;
      try { const h = () => helper(ex), ref = refs[e.id](ex, h()); if (ref) { const L = lib[e.id](ex, h(), ref) || []; lists++; if (!L.length) fail(`Lecture ${n} ${e.id}: the list of typical mistakes is empty`, `seed ${seedOf(s)}`); } } catch (x) { fail(`Lecture ${n} ${e.id}: the list of typical mistakes crashes: ${x.message}`, `seed ${seedOf(s)}`); }
    }
  }
  console.log(`Typical mistakes: ${lists} lists.`);
}

for (const [what, example] of warned) console.log(`WARNING ${what} ${example}`);
for (const [what, b] of bad) console.log(`PROBLEM ${what} (${b.n}x) ${b.example}`);
console.log(bad.size ? `${bad.size} problems.` : `All good${warned.size ? `, with ${warned.size} warnings` : ''}.`);
process.exit(bad.size ? 1 : 0);
