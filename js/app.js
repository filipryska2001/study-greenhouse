import { openReport, reportButton } from './report.js';
import { wireAsk, hasAsk, ASK_LATER, askExercise } from './askai.js';
import { rng, newSeed, parseAnswer, close as closeTo, candidates, fmtAnswer, esc } from './core.js';
// The start page ("Choose your course") does not need the lectures or the spreadsheet, so they are not part of the first download.
// loadCourse() fetches them: at once when the page opens inside the course, otherwise in the background right after the start page shows.
// The site holds several courses (js/courses.js). `course` is the one the student is in, LECTURES are its lectures.
import { COURSES, courseById, placeOf } from './courses.js';
let course = COURSES[0], LECTURES = [], SheetModel, SheetView, likeFormula;
const loaded = {}, loading = {}; // course id -> its lectures (or its own page module)
// a file that got lost on a bad connection is asked for again, up to three times
const again = (get, left = 3) => get().catch((e) => { if (!left) throw e; return new Promise((r) => setTimeout(r, 700)).then(() => again(get, left - 1)); });
const loadCourse = (c = course) => (loading[c.id] ||= (c.page ? again(() => c.page())
  : Promise.all([again(() => import('./sheet.js')), c.formulas ? again(() => c.formulas()) : null, ...Array.from({ length: c.lectures }, (_, i) => again(() => c.file(i + 1)))])
    .then(([sheet, fx, ...ls]) => { ({ SheetModel, SheetView, likeFormula } = sheet); return ls.map((m) => Object.assign(m.default, { course: c, formulas: fx?.default[m.default.n] })); }))
  .then((x) => { loaded[c.id] = x; if (c === course) useCourse(c); return x; })
  .catch((e) => { delete loading[c.id]; throw e; }));
let chosen = false; // has the student been in a course yet? Until then the tabs do not guess one
function useCourse(c) { course = c; LECTURES = c.page ? [] : loaded[c.id] || []; }
const ready = (hash) => { const p = placeOf(hash); return !p || !!loaded[p.course.id]; };
const lecHref = (l, sub = '') => `${l.course.base}/${l.n}${sub ? '/' + sub : ''}`;
const unit = (l) => l.course.unit || 'Lecture';
const courseName = (c = course) => c.short || c.name;
// The panel beside an exercise shows the formulas. In a course with real lessons the formulas are a list of their own (l.formulas),
// and the whole lesson can be opened under it.
const recapHead = (l) => `${unit(l)} ${l.n} formulas`;
const panelHTML = (l) => (l.formulas ? `${l.formulas}${lessonNames(l.course.id, l.formulas)}<details class="mixrecap"><summary>Read the whole lesson</summary>${l.recap}${lessonNames(l.course.id, l.recap)}</details>` : l.recap + lessonNames(l.course.id, l.recap));
// Big parts that most visits never need (mock exam, "Explain my mistake", Excel download) load only when used,
// so the first page has less to download. lazy() keeps one copy of each, and warmUp() fetches them in the background later.
const LAZY = { exam: () => import('./exam.js'), explain: () => import('./explain.js'), export: () => import('./export.js'), xlsximport: () => import('./xlsximport.js'), solverui: () => import('./solverui.js') };
const lazyDone = {};
const lazy = (k) => (lazyDone[k] ||= again(LAZY[k], 1).catch((e) => { delete lazyDone[k]; throw e; }));
import { loadObj, saveObj, savedText, stopSaving, onSaveProblem } from './save.js';
import { SITE } from './site.js';
import { namesIn, namesHTML, lessonNames, askText, withNotes, noteHTML, hintNotes } from './plain.js';
import { mountGreenhouse, syncCritters, animalAt, playWithAnimal, animalsMoving } from './greenhouse.js';
import { lbEnabled, lbAward, lbFlush, lbSettingsHTML, wireLbSettings, renderLeaderboard, renderLbPreview } from './leaderboard.js';
import { renderPrivacy } from './privacy.js';
import { wireLayout, startFormulas, drawerSplit } from './layout.js';
import { wireAnswer, answerFrom, loadHelp, helpError } from './ansfield.js';

const TEST_SIZES = [3, 5, 10];

// ---------- storage ----------
const PKEY = 'rfl-progress-v1', SKEY = 'rfl-state-v1', TKEY = 'rfl-tests-v1';
const load = loadObj, save = saveObj;
onSaveProblem(() => setTimeout(() => toast('<b>This browser is not saving your work.</b> Its storage is full or blocked. Open Settings and press Save backup before you close this page.', 15000)));
let progress = load(PKEY);
let state = load(SKEY);
let tests = load(TKEY); // { [lectureId]: { current, best: {3: pct, 5: pct, 10: pct}, history } }
// the student's own notes, one per exercise type: { 'l3/bond-price': { t: text, at: time } }. Only in this browser (and backups).
const NKEY = 'rfl-notes-v1';
let notes = load(NKEY);
// a copy of the work that solved each exercise type (kept when the student asks for new numbers), for "Download my solved exercises"
const DKEY = 'rfl-done-v1';
let doneWork = load(DKEY);
function saveSolvedWork(k, st, from) {
  try {
    doneWork[k] = JSON.parse(JSON.stringify({ seed: st.seed, v: st.v, inputs: st.inputs || {}, sheet: st.sheet || {}, fmt: st.fmt, sizes: st.sizes, from, at: Date.now() }));
    save(DKEY, doneWork);
  } catch (_) { /* storage full: the download then uses the latest attempt */ }
}
const key = (l, e) => `${l.id}/${e.id}`;
const itemKey = (l, it) => (l.mix ? it.id : `${l.id}/${it.id}`); // a question of a saved test: in a mix the id already names the lecture
// Two tabs: every tab holds a copy of all saved work and writes the whole copy back. So when another tab saves something, take
// it over at once, or this tab would later wipe it. Only the exercise or test on the screen keeps the work of this tab.
let openKey = null, openTest = null; // what is on the screen: key in `state`, lecture id in `tests`
window.addEventListener('storage', (ev) => {
  const take = (mine, id) => { const all = load(ev.key); if (id && mine[id]) all[id] = mine[id]; return all; };
  if (ev.key === PKEY) progress = load(PKEY);
  else if (ev.key === SKEY) state = take(state, openKey);
  else if (ev.key === TKEY) tests = take(tests, openTest);
  else if (ev.key === NKEY) notes = load(NKEY);
  else if (ev.key === DKEY) doneWork = load(DKEY);
  else if (ev.key === AKEY) { activity = readActivity(); updateTopbar(); }
});

function lectureStats(l) {
  if (!l.exercises) return null;
  const done = l.exercises.filter((e) => progress[key(l, e)]?.solved).length;
  return { done, total: l.exercises.length };
}

// ---------- daily activity: streak, daily goal, "continue where you left off" ----------
const AKEY = 'rfl-activity-v1';
let activity = readActivity(); // { days: { 'YYYY-MM-DD': solvedCount }, last: { hash, title, sub }, goal }
function readActivity() {
  const a = load(AKEY);
  a.days = a.days && typeof a.days === 'object' ? a.days : {};
  // saved data can come from a backup file, so it is checked before it is shown
  if (![1, 3, 5, 10].includes(a.goal)) delete a.goal;
  for (const d of Object.keys(a.days)) a.days[d] = +a.days[d] || 0;
  return a;
}
const GOAL = () => activity.goal || 3;
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayCount = () => activity.days[dayKey()] || 0;
// Streak: forgiving on purpose. It does not reset after one day off. It stays alive as long as you solve
// at least STREAK_MIN exercises in every STREAK_DAYS-day window. The number shown is the days since the streak began.
const STREAK_DAYS = 5, STREAK_MIN = 3;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dayDiff = (a, b) => Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / DAY_MS);
const DAY_MS = 86400000;
const countOn = (d) => activity.days[dayKey(d)] || 0;
const windowCount = (end) => { let n = 0; for (let i = 0; i < STREAK_DAYS; i++) n += countOn(addDays(end, -i)); return n; };
function streakInfo(now = new Date()) {
  // days before the site existed (a clock that stands on 1970, an odd backup) are left out: counting from there takes seconds
  const keys = Object.keys(activity.days).filter((k) => activity.days[k] > 0 && k > '2025').sort();
  if (!keys.length) return { days: 0, start: null };
  const [y, m, dd] = keys[0].split('-').map(Number);
  let d = new Date(y, m - 1, dd), start = null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (; d <= today; d = addDays(d, 1)) {
    if (!start && countOn(d) > 0) start = new Date(d);
    // a full window that has ended (before today) with too few solves breaks the streak
    if (start && d < today && dayDiff(start, d) >= STREAK_DAYS - 1 && windowCount(d) < STREAK_MIN) start = null;
  }
  if (!start) return { days: 0, start: null };
  // the window that must still be filled: it ends today, or at the end of the first full window
  const due = dayDiff(start, today) >= STREAK_DAYS - 1 ? today : addDays(start, STREAK_DAYS - 1);
  let have = 0; for (let i = 0; i < STREAK_DAYS; i++) { const x = addDays(due, -i); if (x <= today && x >= start) have += countOn(x); }
  return { days: dayDiff(start, today) + 1, start, due, need: Math.max(0, STREAK_MIN - have) };
}
const streak = () => streakInfo().days;
function streakNote() {
  const s = streakInfo();
  if (!s.days) return `Start a streak: solve ${STREAK_MIN} exercises within ${STREAK_DAYS} days.`;
  if (!s.need) return `Your streak is safe. Keep solving ${STREAK_MIN} exercises every ${STREAK_DAYS} days.`;
  const when = dayDiff(new Date(), s.due) === 0 ? 'today' : dayDiff(new Date(), s.due) === 1 ? 'tomorrow' : s.due.toLocaleDateString('en-GB', { weekday: 'long' });
  return `Solve ${s.need} more by ${when} to keep your streak.`;
}
function recordSolve(times = 1) {
  const k = dayKey();
  const before = activity.days[k] || 0;
  activity.days[k] = before + times;
  save(AKEY, activity);
  lbAward(times); // only does something if the student joined the leaderboard
  updateTopbar();
  return before < GOAL() && activity.days[k] >= GOAL(); // true when this solve completed the daily goal
}
// only an in-site link like #/l/3/npv is ever saved or shown (a crafted link or backup file cannot add code)
const safeHash = (h) => (typeof h === 'string' && /^#\/[A-Za-z0-9/_-]*$/.test(h) ? h : '');
// the last page is remembered for the whole site (activity.last) and for each course (activity.lastBy)
function setLast(title, sub, hash = location.hash) {
  hash = safeHash(hash) || course.home; const before = lastBy(); // read first: without a saved list it is made from the old activity.last
  activity.last = { hash, title, sub };
  activity.lastBy = { ...before, [(placeOf(hash)?.course || course).id]: activity.last };
  save(AKEY, activity);
}
function lastBy() {
  if (activity.lastBy && typeof activity.lastBy === 'object') return activity.lastBy;
  return activity.last ? { finance: activity.last } : {}; // saved before there were several courses
}
const lastIn = (c) => { const x = lastBy()[c.id]; return x && safeHash(x.hash) ? x : null; };

// mastery level of one exercise type, like a skill level: new, tried, practised (solved once), mastered (solved 3 times)
const MASTER_AT = 3;
function mastery(pr) {
  if (!pr || !pr.tries) return { lv: 0, name: 'New' };
  if (!pr.solved) return { lv: 1, name: 'Tried' };
  if ((pr.correct || 0) >= MASTER_AT) return { lv: 3, name: 'Mastered' };
  return { lv: 2, name: 'Practised' };
}
const lectureMastery = (l) => l.exercises.map((e) => mastery(progress[key(l, e)]).lv);
const segsHTML = (lvs) => `<div class="segs">${lvs.map((v) => `<i class="lv${v}"></i>`).join('')}</div>`;

// progress ring (SVG)
function ring(frac, { size = 56, w = 6, label = '', cls = '' } = {}) {
  const r = (size - w) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac || 0));
  return `<span class="ring ${cls}" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${w}" class="ring-bg"/>
    <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke-width="${w}" class="ring-fg" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - f)}" transform="rotate(-90 ${size / 2} ${size / 2})"/></svg><b>${label}</b></span>`;
}

// top bar: streak + today's goal
function updateTopbar() {
  const el = document.getElementById('topstats');
  if (!el) return;
  const s = streak(), t = todayCount(), g = GOAL();
  el.innerHTML = `
    <span class="chip ${s ? 'on' : ''}" title="${esc(streakNote())} (the streak lasts while you solve ${STREAK_MIN} exercises within any ${STREAK_DAYS} days)">${LEAF}<b>${s}</b><span class="chiplbl"> day${s === 1 ? '' : 's'}</span></span>
    <button type="button" class="chip goalchip ${t >= g ? 'done' : ''}" title="Today's goal: solve ${g} exercises. Click to change it.">${ring(t / g, { size: 22, w: 3 })}<b>${Math.min(t, g)}/${g}</b><span class="chiplbl"> today</span></button>`;
}
const LEAF = '<svg class="leaf" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M20 4C11 4 5 8.5 5 15c0 1.7.5 3.2 1.3 4.4L4 21.7l1.3 1.3 2.4-2.4C8.9 21.5 10.3 22 12 22c6.5 0 10-6 8-18Zm-8 15.5c-1 0-2-.3-2.8-.8 2.2-3.4 5-6.1 8.3-8.2-3.9 1.4-7.1 4-9.4 7.1-.4-.8-.6-1.7-.6-2.6C7.5 10.4 11.6 7 18.4 6.6c1 7.6-1.6 12.9-6.4 12.9Z" fill="currentColor"/></svg>';

// small celebration: leaves falling from the feedback bar
function celebrate() {
  if (reduceMotion()) return;
  const box = document.createElement('div');
  box.className = 'confetti';
  const cols = ['#2f5d50', '#9db3a2', '#c47b5c', '#e2b866', '#6f9a80'];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('i');
    s.style.left = 10 + Math.random() * 80 + '%';
    s.style.background = cols[i % cols.length];
    s.style.setProperty('--dx', (Math.random() * 2 - 1) * 120 + 'px');
    s.style.setProperty('--rot', Math.random() * 720 - 360 + 'deg');
    s.style.animationDelay = Math.random() * 0.15 + 's';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 1600);
}
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const PRAISE = ['Nicely done!', 'Spot on!', 'Exactly right.', 'You’ve got it!', 'Well worked!'];
const NUDGE = ['Not quite yet.', 'Keep going.', 'Good try. Let’s fix it.'];
const nudge = (right, all) => pick(right && right * 2 >= all ? [...NUDGE, 'Almost there.'] : NUDGE);

// sticky feedback bar at the bottom of exercise and test pages
function feedbackBar(innerButtons) {
  return `<div class="fbbar" id="fbbar"><div class="fbin">
    <div class="fbmsg" role="status" aria-live="polite"><span class="fbicon" id="fbicon" aria-hidden="true"></span><div><b id="fbtitle">Work it out, then check your answer</b><div class="fbtext" id="fbtext"><span class="kbd">Enter ↵</span> checks from any answer box</div></div></div>
    <div class="fbbtns">${innerButtons}</div></div></div>`;
}
// Double click on Check: the second click lands on "Next", which has just come up in the same place, and the student never sees
// the answer. So the second click of a double click (or double tap) does nothing on a button that was not there for the first one.
let barHit = { id: '', at: 0 };
document.addEventListener('click', (ev) => {
  const b = ev.target.closest?.('#fbbar button, #fbbar a');
  if (!b || !ev.detail) return; // detail 0: pressed with the keyboard
  const now = performance.now(), twice = ev.detail > 1 || (ev.pointerType === 'touch' && now - barHit.at < 350);
  if (twice && barHit.id && barHit.id !== b.id) { ev.preventDefault(); ev.stopImmediatePropagation(); return; }
  barHit = { id: b.id, at: now };
}, true);
function setFeedback(kind, title, text) {
  const bar = document.getElementById('fbbar');
  if (!bar) return;
  bar.className = 'fbbar ' + kind;
  document.getElementById('fbicon').innerHTML = kind === 'ok' ? '✓' : kind === 'bad' ? '!' : '';
  document.getElementById('fbtitle').innerHTML = title;
  document.getElementById('fbtext').innerHTML = text;
}

const app = document.getElementById('app');
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content; };
const setTitle = (t) => { document.title = t ? `${t} · ${SITE.name}` : SITE.name; };
const pad = (n) => String(n).padStart(2, '0');
const reportCourse = (l) => (l.course.id === 'finance' ? '' : `${courseName(l.course)} · `);

// ---------- grading ----------
function gradeOne(a, parsed) {
  // "pick one" answers: a.options = texts, a.value = number of the right one (1, 2, …), a.why = a short reason for each option
  if (a.kind === 'choice') {
    const v = parsed && !parsed.error ? parsed.v : 0;
    if (!a.options[v - 1]) return { ok: false, empty: true, msg: 'Pick one of the answers.' };
    const why = (a.why && a.why[v - 1]) || '';
    return v === a.value ? { ok: true, msg: `Correct. ${why}` } : { ok: false, msg: why || 'Not this one. Read the question again and try another answer.' };
  }
  // "say it in your own words": writing something is enough; then the student compares it with the points of a good answer
  if (a.kind === 'talk') return String(parsed?.text || '').trim().length >= 20 ? { ok: true, talk: true, msg: 'Now compare. Tick the points you had:' } : { ok: false, empty: true, msg: 'Write one or two sentences, or a few key words. Then press Check and compare with a good answer.' };
  if (!parsed || parsed.error) return { ok: false, empty: true, cellErr: !!parsed?.cellErr, unread: !!parsed, msg: parsed?.error || 'Enter a number (or a cell reference like C5).' };
  const cands = candidates(parsed, a.kind);
  if (a.range && cands.some((u) => u >= a.range[0] && u <= a.range[1])) return { ok: true, msg: `Correct. This search method stops close to the top, so your number is good enough. The very best is ${fmtAnswer(a.value, a.kind)}.` }; // a search result: close to the best is good enough
  const close = (u, c, k) => closeTo(u, c, k, a.dp);
  // The tolerance is there for rounding. The result of a known wrong method can land inside it (a semi-annual bond priced
  // with yearly coupons is often only 0.03% off). So an answer that hits a known mistake to the shown decimals, and does
  // not hit the right value, is a mistake.
  const exact = (u, v) => Math.abs(u - v) <= (a.dp ? 0.6 * 10 ** -a.dp : a.kind === 'pct' ? 0.000051 : a.kind === 'money' ? 0.0051 : 0.00051);
  // The right value typed with fewer decimals (18.3% for 18.27%) is right too, unless the known mistake gives exactly this number.
  const per = a.kind === 'pct' ? 100 : 1, twin = (u, v) => Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(v));
  const short = (u) => [0, 1, 2, 3].some((d) => twin(u * per, +(a.value * per).toFixed(d))) && !(a.mistakes || []).some((m) => twin(u, m.value) && !twin(m.value, a.value));
  const right = (u) => exact(u, a.value) || short(u) || (a.kind !== 'pct' && Math.abs(u - +(+a.value).toFixed(2)) < 1e-9);
  const known = !cands.some(right) && (a.mistakes || []).find((m) => isFinite(m.value) && cands.some((c) => exact(c, m.value) && Math.abs(c - m.value) < Math.abs(c - a.value)));
  if (known) return { ok: false, msg: known.msg, known };
  if (cands.some((c) => close(c, a.value, a.kind))) return { ok: true, msg: `Correct: ${fmtAnswer(a.value, a.kind)}` };
  // The right answer, only rounded too much (10% for 9.62%, 0.1 for 0.0859): say that, and not that the formula is wrong.
  const unit = a.kind === 'pct' ? 100 : 1, same = (u, v) => Math.abs(u - v) < 1e-9 * Math.max(1, Math.abs(v));
  const cut = cands.some((c) => c !== 0 && [0, 1, 2, 3].some((d) => same(c * unit, +(a.value * unit).toFixed(d)))) && !(a.mistakes || []).some((m) => cands.some((c) => same(c, m.value)));
  if (cut) {
    const need = [1, 2, 3, 4, 5, 6].find((d) => close(+(a.value * unit).toFixed(d) / unit, a.value, a.kind)) || 6;
    return { ok: false, near: true, msg: `Right, but rounded too much. Type at least ${need} decimal${need > 1 ? 's' : ''}, or take the full number from your sheet with “← cell”.` };
  }
  const mistake = (a.mistakes || []).find((m) => isFinite(m.value) && !close(m.value, a.value, a.kind) && cands.some((c) => close(c, m.value, a.kind)));
  if (mistake) return { ok: false, msg: mistake.msg, known: mistake };
  if (cands.some((c) => close(-c, a.value, a.kind))) return { ok: false, msg: a.sign || (a.kind === 'money'
    ? 'Right size, wrong sign. Excel returns PV, FV and PMT as negative numbers when the other amount is positive (money in vs money out). Flip the sign.'
    : 'Right size, wrong sign. Check which amounts are money in and which are money out, and the order of any subtraction.') };
  // The right digits in another unit: 66.7 for 0.667, or 529,711 DKK where the answer is in thousands
  const near = (u) => Math.abs(u - a.value) <= 0.002 * Math.abs(a.value);
  const off = a.value ? [10, 100, 1000, 1e6].find((f) => cands.some((c) => near(c / f) || near(c * f))) : 0;
  if (off) return { ok: false, near: true, msg: `The digits are right, but the number is ${off.toLocaleString('en-US')} times too ${cands.some((c) => near(c / off)) ? 'large' : 'small'}. Look at the unit in the question (thousands?) and at percentages: 25% is 0.25.` };
  if (a.dp === 0 && cands.some((c) => Math.abs(c - a.value) < 1.01)) return { ok: false, near: true, msg: 'Very close, but the answer is an exact whole number here. Read again how the question tells you to round.' };
  if (cands.some((c) => Math.abs(c - a.value) <= 0.02 * Math.abs(a.value))) return { ok: false, near: true, msg: 'Very close, but not within rounding. Did you round an intermediate result (for example a rate)? Use the full value through cell references.' };
  return { ok: false, open: true, msg: 'Not correct. Check which formula applies, then compare your steps with the solution.' };
}

// ---------- hints ----------
// Hint data format (written in the lecture files):
//   answer.hints = [h1, h2, h3]   hints for that answer (HTML strings), from gentle to almost-the-solution:
//                                 h1 where to start / which formula, h2 how to set it up with this exercise's
//                                 numbers, h3 the last step (e.g. the Excel formula) without the final result.
//   ex.hints = [h1, h2, h3]       optional fallback for the whole exercise, used for answers without their own.
// The app shows the hints of the first answer that is not yet correct, so hints follow the student's progress.
// If neither is given, hints are derived from the solution steps (answer.step = index of its step, optional).
function hintsFor(ex, ai) {
  const a = ex.answers[ai];
  if (Array.isArray(a.hints) && a.hints.length) return a.hints.slice(0, 3);
  if (Array.isArray(ex.hints) && ex.hints.length) return ex.hints.slice(0, 3);
  const n = ex.steps.length;
  const si = Number.isInteger(a.step) ? a.step : Math.min(n - 1, ex.answers.length === 1 ? n - 1 : Math.round((ai * (n - 1)) / Math.max(1, ex.answers.length - 1)));
  const step = ex.steps[si];
  const parts = step.t.split(' = ');
  const earlier = ex.steps.slice(0, si).map((x) => x.t.split(' = ')[0]).filter((x) => x.length < 60);
  const h1 = `Work towards <b>${esc(a.label)}</b>.${earlier.length ? ` You will first need: ${earlier.join('; ')}.` : ''} Press <b>Formulas</b> to find the one that fits.`;
  const h2 = parts.length > 1 ? `Use this relationship: ${parts.slice(0, 2).join(' = ')}` : step.t;
  const h3 = step.x ? `In the spreadsheet you can type something like <code>${esc(step.x)}</code>` : `Put in the numbers: ${step.t}`;
  return [h1, h2, h3];
}

// ---------- shared question block (problem + answers + sheet + solution) ----------
// several questions in one paragraph, (a) … (b) …, each start on a line of their own
const partLines = (t) => (/\(a\) [A-Z]/.test(t) ? t.replace(/ \(([b-e])\) (?=[A-Z])/g, '<br>($1) ') : t);
function questionHTML(ex, inputs, extra = '') {
  return `
    <div class="exgrid ${ex.quiz ? 'quizgrid' : ''}">
      <div class="left">
        <div class="panel problem"><span class="qtag">Problem</span>${partLines(ex.text)}${namesHTML(namesIn(course.id, askText(ex)))}</div>
        <div class="panel answers">
          <h3>Your answers</h3>
          ${ex.answers.map((a, i) => `
            <div class="arow ${a.kind === 'choice' ? 'pick' : a.kind === 'talk' ? 'talk' : ''}" data-i="${i}">
              ${a.kind === 'choice' ? `<div class="picklabel" id="lab${i}">${esc(a.label)}</div>
              <div class="picks" role="radiogroup" aria-labelledby="lab${i}">${a.options.map((o, j) => `<label class="pickopt"><input type="radio" name="pick${i}" value="${j + 1}" ${String(inputs?.[i] ?? '') === String(j + 1) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</div>
              <input type="hidden" id="ans${i}" value="${esc(inputs?.[i] ?? '')}">` : a.kind === 'talk' ? `<label for="ans${i}">${esc(a.label)}</label>
              <textarea id="ans${i}" rows="4" maxlength="4000" placeholder="In your own words">${esc(inputs?.[i] ?? '')}</textarea>` : `<label for="ans${i}">${esc(a.label)}</label>
              <div class="ainput">
                <input id="ans${i}" autocomplete="off" placeholder="${a.kind === 'pct' ? 'e.g. 7.12%' : 'number or cell, e.g. C5'}" value="${esc(inputs?.[i] ?? '')}">
                <button class="btn small ghost cellbtn" data-i="${i}" title="Use the selected spreadsheet cell" aria-label="Use the selected cell for ${esc(a.label)}">← cell</button>
              </div>`}
              <div class="fb" id="fb${i}"></div>
            </div>`).join('')}
        </div>
        <div id="askai">${ASK_LATER}</div>
        <div class="panel hints" id="hints"></div>
        <div class="panel solution hidden" id="solution">
          <h3>Step-by-step solution</h3>
          <ol>${withNotes(ex.steps).map((s) => `<li><div>${s.t}</div>${s.x ? `<code class="xl">${esc(s.x)}</code>${noteHTML(s.w)}` : ''}${s.v ? `<div class="sv">= <b>${s.v}</b></div>` : ''}</li>`).join('')}</ol>
          ${namesHTML(namesIn(course.id, ex.steps.map((s) => s.t).join(' ; '), askText(ex)))}
          ${ex.quiz ? '' : `<div class="final">${ex.answers.map((a) => `<div>${esc(a.label)}${a.kind === 'talk' ? '' : ':'} <b>${a.kind === 'choice' ? esc(a.options[a.value - 1]) : a.kind === 'talk' ? '' : fmtAnswer(a.value, a.kind)}</b>${a.kind === 'talk' ? `<p>${esc(a.model)}</p>` : ''}${a.kind === 'choice' && !ex.quiz && a.why?.[a.value - 1] ? `<p class="muted">${esc(a.why[a.value - 1])}</p>` : ''}</div>`).join('')}</div>`}
        </div>
      </div>
      <div class="rightcol">
      <div class="panel right ${ex.quiz ? 'hidden' : ''}">
        <div class="sheethead">
          <h3>Spreadsheet</h3>
          <div>
            ${ex.solver ? '<button class="btn small" id="solverBtn" title="Lets the computer look for the best numbers. Build your model first.">Solver</button>' : ''}
            <button class="btn small ghost" id="loadBtn" title="Fills in the numbers from the question for you (labels in column A, values next to them). Try to place them yourself first.">Paste the data</button>
            <button class="btn small ghost" id="clearBtn">Clear</button>
          </div>
        </div>
        <div id="sheet"></div>
        <p class="muted small">Start a formula with <code>=</code>. Type a few letters for function suggestions (Tab or Enter to pick). While typing a formula, click another cell to insert its reference. Drag any corner ⤡ of this card to make the spreadsheet bigger, and the edges of the column letters or row numbers to resize them.</p>
      </div>
      ${extra}
      </div>
    </div>`;
}

// Wires the sheet and the answer inputs. Returns helpers to grade.
function wireQuestion(ex, st, persist, where = null) {
  const dataRaw = () => {
    const raw = {};
    // each row is [label, v1, v2, ...] and fills columns A, B, C, ...
    ex.data.forEach((row, i) => {
      row.forEach((v, c) => { if (v !== '' && v !== null && v !== undefined) raw['ABCDEFGH'[c] + (i + 1)] = String(v); });
    });
    return raw;
  };
  // the sheet starts empty: finding the numbers in the text is part of the exercise (Paste the data fills them in on request)
  if (!st.sheet) { st.sheet = {}; persist(); }
  const model = new SheetModel(st.sheet);
  let refreshFields = () => {};
  const view = new SheetView(document.getElementById('sheet'), model, (raw) => { st.sheet = { ...raw }; persist(); refreshFields(); }, { sizes: st.sizes, onSizes: (sz) => { st.sizes = JSON.parse(JSON.stringify(sz)); persist(); }, fmt: st.fmt, onFmt: (f) => { st.fmt = JSON.parse(JSON.stringify(f)); persist(); } });
  if (!ex.quiz) wireLayout(app.querySelector('.exgrid'));
  const solverBtn = document.getElementById('solverBtn'); if (solverBtn) solverBtn.onclick = () => view.showSolver()?.catch(() => toast('The Solver could not load. Check your internet and try again.'));
  // the solution may use columns after H: the sheet must be that wide, or the student cannot find them
  const lastCol = Math.max(-1, ...Object.keys(ex.model || {}).map((c) => c.charCodeAt(0) - 65)); if (lastCol >= view.nc) view.ensure(lastCol, 0);
  document.getElementById('loadBtn').onclick = () => { const m = { ...model.raw, ...dataRaw() }; view.setAll(m); st.sheet = m; persist(); };
  document.getElementById('clearBtn').onclick = () => { view.setAll({}); view.resetFmt(); st.sheet = {}; persist(); };

  const inputs = ex.answers.map((_, i) => document.getElementById('ans' + i));
  inputs.forEach((inp, i) => inp.addEventListener('input', () => { st.inputs = st.inputs || {}; st.inputs[i] = inp.value; persist(); }));
  // a picked option goes into the hidden answer box, so it is saved, checked and downloaded like any other answer
  app.querySelectorAll('.pickopt input').forEach((r) => r.addEventListener('change', () => { const row = r.closest('.arow'), i = +row.dataset.i, box = inputs[i]; box.value = r.value; row.classList.remove('ok', 'bad'); document.getElementById('fb' + i).innerHTML = ''; box.dispatchEvent(new Event('input', { bubbles: true })); })); // a new pick is not judged before Check
  app.querySelectorAll('.pickopt input').forEach((r) => r.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.repeat) { ev.preventDefault(); inputs[+r.closest('.arow').dataset.i].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); } }));
  st.links = st.links || {};
  const fields = inputs.map((inp, i) => (ex.answers[i].kind === 'talk' ? { refresh() {}, freeze() {} } : wireAnswer(inp, i, { view, links: st.links, save: persist, onFollow: () => { const row = inp.closest('.arow'); row.classList.remove('ok', 'bad', 'near'); document.getElementById('fb' + i).innerHTML = ''; row.querySelectorAll('.xpbtn, .xpbox').forEach((x) => x.remove()); } })));
  // Goal Seek and Solver as a "what if" tool: answers that were taken from a cell keep their number. In a Solver exercise they follow the plan
  ex.saved = () => view.solver;
  view.beforeSolver = () => { if (!ex.solver && fields.filter((f) => f.freeze()).length) toast('Your answers keep the numbers they had. Use “← cell” again if you want the new ones.', 5000); };
  refreshFields = () => fields.forEach((f) => f.refresh());
  app.querySelectorAll('.cellbtn').forEach((b) => {
    b.addEventListener('mousedown', (ev) => ev.preventDefault());
    b.onclick = () => { const i = +b.dataset.i; fields[i].linkTo(view.sel, b); };
  });

  const resolve = (txt) => {
    const t = txt.trim();
    const m = t.match(/^=?\$?([A-Za-z])\$?(\d{1,3})$/);
    if (m) {
      const v = view.valueOf(m[1] + m[2]);
      if (typeof v === 'number') return { v, pct: false };
      if (v && v.error) return { error: `Cell ${m[1].toUpperCase()}${m[2]} shows ${v.error}, so there is no number yet. Press “Explain my mistake” to see why.`, cellErr: true };
      const c = `${m[1].toUpperCase()}${m[2]}`, raw = String(model.get(c)).trim();
      return { error: !raw ? `Cell ${c} is empty. Click the cell with your result first, then press “← cell”.` : likeFormula(raw) ? `Cell ${c} holds the text ${esc(raw)}. A formula starts with =, so type =${esc(raw)}` : `Cell ${c} does not contain a number.`, unread: true };
    }
    return parseAnswer(t);
  };

  const given = (i) => (ex.answers[i].kind === 'talk' ? { text: inputs[i].value } : answerFrom(inputs[i].value, st.links[i], resolve));
  const blank = (i) => !String(inputs[i].value || '').trim();
  // calm: an empty box stays neutral (a test that is handed in shows it in red)
  const grade = (calm = false) => { refreshFields(); const all = ex.answers.map((a, i) => gradeOne(a, given(i)));
    // many mistakes can give the same number: ex.short checks the named one against the other answers and the sheet (js/bada/kit.js)
    if (ex.short) { const vals = ex.answers.map((a, j) => { const g = given(j); return a.kind === 'choice' || a.kind === 'talk' || !g || g.error ? NaN : candidates(g, a.kind)[0]; }); all.forEach((r, i) => { if (!r.ok && (r.known || r.open)) try { r.msg = ex.short({ i, r, vals, oks: all.map((x) => x.ok), cell: (c) => view.valueOf(c), raw: (c) => model.get(c) }) || r.msg; } catch (_) { /* a sheet with holes: keep the message */ } }); }
    return ex.answers.map((a, i) => {
    const r = all[i];
    const fb = document.getElementById('fb' + i), row = fb.parentElement;
    row.classList.remove('ok', 'bad', 'near');
    r.blank = blank(i);
    if (r.ok || !calm || !r.blank) row.classList.add(r.ok ? 'ok' : 'bad');
    if (r.near) row.classList.add('near');
    fb.innerHTML = r.msg;
    const box = row.querySelector('.picks') || inputs[i]; // screen readers say with the box whether it is right, and the message
    box.setAttribute('aria-invalid', String(!r.ok)); box.setAttribute('aria-describedby', fb.id);
    if (r.talk) {
      const had = Array.isArray(st.ticks?.[i]) ? st.ticks[i] : [];
      fb.innerHTML += `<div class="talkcheck">${a.points.map((t, j) => `<label><input type="checkbox" data-j="${j}" ${had[j] === true ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div><p class="talkmodel"><b>One good answer:</b> ${esc(a.model)}</p>`;
      fb.querySelectorAll('input').forEach((x) => { x.onchange = () => { st.ticks = st.ticks || {}; st.ticks[i] = a.points.map((_, j) => fb.querySelector(`[data-j="${j}"]`).checked); persist(); }; });
    }
    // "Explain my mistake": reads the spreadsheet and shows where the work goes wrong
    row.querySelectorAll('.xpbtn, .xpbox').forEach((el) => el.remove());
    if (!r.ok && a.kind !== 'choice' && a.kind !== 'talk' && (!r.empty || r.cellErr)) {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'btn small ghost xpbtn'; btn.textContent = 'Explain my mistake';
      btn.onclick = async () => {
        if (btn.hasAttribute('aria-busy')) return; // still working on the first click
        const old = row.querySelector('.xpbox');
        if (old) { old.remove(); btn.textContent = 'Explain my mistake'; if (!old.dataset.retry) return; }
        const box = document.createElement('div');
        box.className = 'xpbox';
        // on a slow phone this takes seconds: say so at once, and give the browser a moment to draw it
        btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Reading your sheet…';
        await new Promise((ok) => setTimeout(ok, 30));
        try { const { explain, loadRef, linkCells } = await loadHelp(() => lazy('explain')); const refSheet = where ? await loadRef(where.lec, where.id, ex, where.dir) : null;
          // Solver exercises first test the whole plan: which rule does it break, or how much better is the best one?
          const plan = ex.why ? ex.why(ex.answers.map((q, j) => (q.kind === 'choice' || q.kind === 'talk' ? NaN : candidates(given(j)?.error ? null : given(j), q.kind)[0])), i, (c) => view.valueOf(c), (c) => model.get(c)) : null;
          const linked = (j) => (st.links[j] && st.links[j].ref && inputs[j].value.trim() === st.links[j].txt ? st.links[j].ref : ''), typed = linked(i) || inputs[i].value;
          // Business Analytics: things that are plain to see on the whole sheet come first (js/bada/firstlook.js)
          const look = ex.short && !plan ? await import('./bada/firstlook.js').then((m) => m.firstLook({ ex, ai: i, model, data: dataRaw(), cells: ex.answers.map((q, j) => linked(j) || (/^=?\$?[A-Z]\$?\d{1,3}$/i.test(inputs[j]?.value?.trim() || '') ? inputs[j].value.replace(/[=$\s]/g, '').toUpperCase() : '')), oks: ex.answers.map((q, j) => gradeOne(q, given(j)).ok), solverRan: !!view.solver })).catch(() => null) : null;
          box.innerHTML = plan || look?.html || (look?.lead || '') + explain(ex, i, look?.fixed ? new SheetModel(look.fixed) : model, typed, dataRaw(), refSheet); try { linkCells(box, view); } catch (_) {} } catch (e) { box.innerHTML = helpError(e); if (e && e.notLoaded) box.dataset.retry = '1'; }
        const x = document.createElement('button'); x.type = 'button'; x.className = 'hintx'; x.textContent = '×'; x.title = 'Close the explanation'; x.setAttribute('aria-label', 'Close the explanation'); x.onclick = () => { delete box.dataset.retry; btn.click(); }; box.prepend(x);
        if (!btn.isConnected) return; // checked again in the meantime
        row.appendChild(box); btn.removeAttribute('aria-busy'); btn.textContent = box.dataset.retry ? 'Explain my mistake' : 'Hide explanation';
      };
      row.appendChild(btn);
    }
    return r;
  }); };
  // ---- hints: three per answer, opened one at a time, aimed at the first answer that is not yet correct ----
  const hintsEl = document.getElementById('hints');
  st.hintsOpen = st.hintsOpen || {};
  // The hints aim at the first answer that is not right yet. They must not give an answer away: a picked option or a text
  // counts as right only after Check, and in a test (one try) they follow what is filled in, not what is right.
  st.checked = st.checked || {};
  const blind = () => !!where?.test && !st.result && !Object.keys(st.checked).length;
  const passed = (a, j) => (st.checked[j] === inputs[j].value || !(a.kind === 'choice' || a.kind === 'talk')) && gradeOne(a, given(j)).ok;
  const firstOpen = () => ex.answers.findIndex((a, j) => (blind() ? !inputs[j].value.trim() : !passed(a, j)));
  const renderHints = () => {
    const ai = firstOpen();
    if (ai < 0) { hintsEl.innerHTML = `<h3>Hints</h3><p class="muted small">${blind() ? 'You have an answer everywhere. Look at them once more, then submit.' : 'All your answers are correct, so there is nothing left to hint at.'}</p>`; return; }
    let list = hintsFor(ex, ai);
    // before a test question is handed in: the last hints of "pick one" and "your own words" hold the right numbers of the other answers
    if (blind() && !ex.quiz && Array.isArray(ex.answers[ai].hints)) list = list.slice(0, { talk: 1, choice: 2 }[ex.answers[ai].kind] || list.length);
    // exercise-wide hints keep one shared counter; per-answer hints count per answer
    const hk = Array.isArray(ex.answers[ai].hints) || !Array.isArray(ex.hints) ? ai : 'ex';
    const open = Math.min(st.hintsOpen[hk] || 0, list.length);
    st.hintsHid = st.hintsHid || {}; const hid = st.hintsHid[hk] || [];
    const doneBefore = ai > 0 && !blind() ? `You have ${ai === 1 ? 'the first part' : `the first ${ai} parts`} right. ` : '';
    hintsEl.innerHTML = `<h3>Hints</h3>
      <p class="muted small">${doneBefore}${ex.answers.length > 1 ? (hk === 'ex' ? `Next to solve: <b>${esc(ex.answers[ai].label)}</b>.` : `These hints are for <b>${esc(ex.answers[ai].label.replace(/[.?!:]+$/, ''))}</b>.`) : 'Open a hint only when you are stuck.'}</p>
      ${list.map((t, i) => i < open
        ? (hid.includes(i)
          ? `<button type="button" class="hint reopen" data-i="${i}"><span class="hn">${i + 1}</span><span>Hint ${i + 1} is closed</span><span class="hk">Show it again</span></button>`
          : `<div class="hint open"><span class="hn">${i + 1}</span><div>${hintNotes(t)}${namesHTML(namesIn(course.id, t, askText(ex)))}</div><button type="button" class="hintx" data-i="${i}" aria-label="Close hint ${i + 1}" title="Close this hint">×</button></div>`)
        : `<button class="hint closed" data-i="${i}" ${i === open ? '' : 'disabled'}><span class="hn">${i + 1}</span><span>${i === open ? `Show hint ${i + 1}` : `Hint ${i + 1}`}</span><span class="hk">${['Where to start', 'How to set it up', 'The last step'][i] || ''}</span></button>`).join('')}`;
    const b = hintsEl.querySelector('.hint.closed:not([disabled])');
    // the list is drawn again: put the focus on the hint that was opened (it is read out), or on the row that was closed
    const at = (i) => { const el = hintsEl.querySelectorAll('.hint')[i]; if (el) { if (el.tagName !== 'BUTTON') el.tabIndex = -1; el.focus({ preventScroll: true }); } };
    if (b) b.onclick = () => { st.hintsOpen[hk] = open + 1; persist(); renderHints(); at(open); };
    // a hint once opened can be closed (×) and opened again; it still counts as used
    hintsEl.querySelectorAll('.hintx, .hint.reopen').forEach((x) => { x.onclick = () => { const i = +x.dataset.i, h = new Set(st.hintsHid[hk] || []); if (x.classList.contains('hintx')) h.add(i); else h.delete(i); st.hintsHid[hk] = [...h]; persist(); renderHints(); at(i); }; });
  };
  renderHints();
  let hintTimer;
  const hintsSoon = () => { clearTimeout(hintTimer); hintTimer = setTimeout(renderHints, 400); };
  inputs.forEach((inp) => inp.addEventListener('input', hintsSoon));
  const hintsUsed = () => Object.values(st.hintsOpen).reduce((a, b) => a + b, 0);
  const grade0 = grade;
  const gradeAndHints = (calm) => { const r = grade0(calm); inputs.forEach((x, i) => { st.checked[i] = x.value; }); persist(); renderHints(); return r; };
  // the text for "Ask AI", with the answers and the cells as they are now
  const asked = (about) => askExercise(ex, { ...about, mine: (a, i) => givenText(a, inputs[i].value, () => model), ok: ex.answers.map((a, i) => (blank(i) ? false : gradeOne(a, given(i)).ok)), sheet: model.raw });
  return { grade: gradeAndHints, inputs, view, hintsUsed, asked };
}

// ---------- home ----------
// slides in the "What you get" gallery (small drawings are plain HTML/CSS)
const GALLERY = [
  { k: 'Spreadsheet', t: 'Work it out like in Excel.', p: 'A real spreadsheet next to every question. Formulas like PV, PMT, NPV and IRR work the way you know them.',
    v: '<div class="vsheet"><span></span><span>A</span><span>B</span><span>1</span><span>Payment</span><span>2 500</span><span>2</span><span>Rate</span><span>4%</span><span>3</span><span>Years</span><span>10</span><span>4</span><span>Value</span><span class="vsel">=PV(B2,B3,-B1)</span></div>' },
  { k: 'Hints', t: 'Stuck? One hint at a time.', p: 'Three hints for every answer. The first one gives a small push, the last one shows the way.',
    v: '<div class="vhints"><span>1 · Which formula fits?</span><span>2 · Which number is the rate?</span><span class="dim">3 · Put it together</span></div>' },
  { k: 'Explain my mistake', t: 'See where it went wrong.', p: 'Got it wrong? The site reads your cells and tells you which step to look at again.',
    v: '<div class="vfb"><span class="vbad">✕ 18 532.10</span><span class="vtip">You used the yearly rate. The payments are monthly, so divide by 12.</span><span class="vok">✓ 20 213.45</span></div>' },
  { k: 'Mock exam', t: 'A new exam every time.', p: 'Four problems with new stories and numbers, a score out of 100 and full solutions.',
    v: '<div class="vring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50"/><circle class="fg" cx="60" cy="60" r="50" pathLength="100"/></svg><b>78<small>/100</small></b></div>' },
  { k: 'Streak', t: 'Small steps, every few days.', p: 'Solve 3 exercises within 5 days to keep your streak. No stress about a missed day.',
    v: '<div class="vweek"><i class="on"></i><i class="on"></i><i></i><i class="on"></i><i class="on"></i><i></i><i class="on now"></i></div>' },
  { k: 'Leaderboard', t: 'Practise with friends.', p: 'Join the leaderboard with a nickname if you like. It is optional and resets every month.',
    v: '<div class="vbars"><span style="--h:92%"></span><span style="--h:70%"></span><span style="--h:56%"></span><span style="--h:38%"></span></div>' },
];

// ---------- the blocks that every course home shares ----------
// Finance and Business Analytics use them in renderHome(); a course with its own pages gets them as ctx.home (see courseCtx).
// today's goal, the last 7 days, the numbers of this course and the next step; cont = { href, title, sub }
function todayPanel({ done, total, mastered, cont, contName, note = '' }) { // note: how this course counts, when it is not one by one
  const s = streak(), t = todayCount(), g = GOAL();
  const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return { on: !!activity.days[dayKey(d)], today: i === 6, l: 'SMTWTFS'[d.getDay()] }; });
  return `<aside class="panel today">
        <div class="todayhead">
          ${ring(t / g, { size: 84, w: 8, label: `${Math.min(t, g)}/${g}`, cls: t >= g ? 'done' : '' })}
          <div><h3>Today</h3><p class="todaymsg">${t >= g ? 'Daily goal reached. Nice work!' : t ? `${g - t} more to reach today’s goal.` : `Solve ${g} exercises to reach today’s goal.`}</p>${note ? `<p class="muted small todaynote">${note}</p>` : ''}</div>
        </div>
        <div class="week">${week.map((d) => `<span class="wd ${d.on ? 'on' : ''} ${d.today ? 'now' : ''}"><i>${d.on ? '✓' : ''}</i>${d.l}</span>`).join('')}</div>
        <p class="streaknote">${LEAF}<span>${esc(streakNote())}</span></p>
        <div class="todaystats">
          <div><b>${s}</b><span>day streak</span></div>
          <div><b>${done}<small>/${total}</small></b><span>types solved</span></div>
          <div><b>${mastered}</b><span>mastered</span></div>
        </div>
        <a class="contcard" href="${esc(cont.href)}"><span class="muted small">${contName}</span><b>${esc(cont.title)}</b><span class="muted small">${esc(cont.sub || '')}</span><span class="arrow">→</span></a>
      </aside>`;
}
const EXAMICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M9 4h6v3H9zM7 5.5H5.5v15h13v-15H17M8.5 12l2 2 4-4M8.5 17h7"/></svg>';
// the big green card above the lectures. t, p and facts may hold our own HTML
const examCard = ({ href, eye, t, p, facts, btn }) => `<a class="examhero zoomin" href="${href}">
      <div class="examtext">
        <p class="eyebrow">${eye}</p>
        <h2>${t}</h2>
        <p>${p}</p>
        <div class="examfacts">${facts.map((x) => `<span>${x}</span>`).join('')}</div>
      </div>
      <span class="btn big examstart">${btn} →</span>
    </a>`;
const galleryHTML = (gallery) => `<section class="gallery reveal" aria-label="What you get">
      <div class="sechead"><h2>What you get</h2><span class="muted small">Swipe, drag or use the arrows</span></div>
      <div class="gtrack" tabindex="0">${gallery.map((g, i) => `<article class="gcard g${i}" aria-roledescription="slide" aria-label="${i + 1} of ${gallery.length}">
        <p class="eyebrow">${g.k}</p><h3>${g.t}</h3><p class="gtext">${g.p}</p><div class="gvis" aria-hidden="true">${g.v}</div>
      </article>`).join('')}</div>
      <div class="gnav"><button class="gbtn gprev" aria-label="Previous">‹</button><div class="gdots">${gallery.map((_, i) => `<button aria-label="Show ${i + 1}"${i ? '' : ' class="on"'}></button>`).join('')}</div><button class="gbtn gnext" aria-label="Next">›</button></div>
    </section>`;
const boardHTML = '<section class="lbhome reveal" aria-label="Leaderboard"><div class="lbin"></div></section>';

// Scroll effects on the home page: content fades up as it comes into view, the exam card zooms in,
// numbers count up and the gallery slides sideways. All of it is off with reduced motion.
let revealObs = null;
const homeFx = { on: false, zoom: null, hero: null };
function homeTick() {
  const { zoom, hero } = homeFx;
  if (!hero?.isConnected) { homeFx.on = false; return; }
  const vh = window.innerHeight;
  if (zoom) { const z = zoom.getBoundingClientRect(); const q = Math.min(1, Math.max(0, (vh - z.top) / (vh * .6))); zoom.style.setProperty('--z', q.toFixed(3)); }
  if (hero) { const q = Math.min(1, window.scrollY / (vh * .7)); hero.style.setProperty('--h', q.toFixed(3)); }
}
let tickQueued = false;
window.addEventListener('scroll', () => { if (!tickQueued && homeFx.on) { tickQueued = true; requestAnimationFrame(() => { tickQueued = false; homeTick(); }); } }, { passive: true });
window.addEventListener('resize', () => homeFx.on && homeTick());
function countUp(el) {
  const to = +el.dataset.to, t0 = performance.now(), dur = 1100;
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  el.textContent = '0'; requestAnimationFrame(step);
}
function wireHomeMotion() {
  const still = reduceMotion() || !('IntersectionObserver' in window);
  document.documentElement.classList.toggle('still', still);
  revealObs?.disconnect();
  homeFx.zoom = app.querySelector('.zoomin');
  homeFx.hero = app.querySelector('.homehero .hero');
  homeFx.on = !still;
  if (still) app.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'));
  else {
    revealObs = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in'); revealObs.unobserve(en.target);
      en.target.querySelectorAll?.('[data-to]').forEach(countUp);
    }), { rootMargin: '0px 0px -12% 0px', threshold: .08 });
    app.querySelectorAll('.reveal').forEach((e) => revealObs.observe(e));
    homeTick();
  }
  // gallery: arrows, dots and keyboard, synced with the swipe position
  const track = app.querySelector('.gtrack');
  if (track) {
    const cards = [...track.children], dots = [...app.querySelectorAll('.gdots button')];
    const prev = app.querySelector('.gprev'), next = app.querySelector('.gnext');
    const cur = () => { const x = track.scrollLeft; let best = 0; cards.forEach((c, i) => { if (Math.abs(c.offsetLeft - track.offsetLeft - x) < Math.abs(cards[best].offsetLeft - track.offsetLeft - x)) best = i; }); return best; };
    const go = (i) => { i = Math.max(0, Math.min(cards.length - 1, i)); track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft, behavior: still ? 'auto' : 'smooth' }); };
    const sync = () => {
      const i = cur(), end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      const at = end ? cards.length - 1 : i;
      dots.forEach((d, k) => d.classList.toggle('on', k === at));
      cards.forEach((c, k) => c.classList.toggle('cur', k === at));
      prev.disabled = track.scrollLeft < 4; next.disabled = end;
    };
    let q = false;
    track.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; sync(); }); } }, { passive: true });
    prev.onclick = () => go(cur() - 1); next.onclick = () => go(cur() + 1);
    dots.forEach((d, i) => { d.onclick = () => go(i); });
    track.addEventListener('keydown', (ev) => { if (ev.key === 'ArrowRight') { ev.preventDefault(); go(cur() + 1); } if (ev.key === 'ArrowLeft') { ev.preventDefault(); go(cur() - 1); } });
    sync();
  }
  // the leaderboard sits at the bottom of the page: it is fetched and drawn only when you scroll near it
  lbObs?.disconnect();
  const lbEl = app.querySelector('.lbhome .lbin');
  if (lbEl && 'IntersectionObserver' in window) {
    lbObs = new IntersectionObserver((ents) => { if (ents.some((en) => en.isIntersecting)) { lbObs.disconnect(); renderLbPreview(lbEl); } }, { rootMargin: '700px 0px' });
    lbObs.observe(lbEl);
  } else renderLbPreview(lbEl);
}
let lbObs = null;

function renderHome() {
  setTitle(course.id === 'finance' ? '' : courseName());
  const totalDone = LECTURES.reduce((a, l) => a + (lectureStats(l)?.done || 0), 0);
  const total = LECTURES.reduce((a, l) => a + (lectureStats(l)?.total || 0), 0);
  const mastered = LECTURES.reduce((a, l) => a + lectureMastery(l).filter((v) => v === 3).length, 0);
  const next = LECTURES.find((l) => { const s = lectureStats(l); return s && s.done < s.total; }) || LECTURES[0];
  const last = lastIn(course), hasExam = !!course.exam, fin = course.id === 'finance';
  const review = reviewQueue();
  const examStore = load('rfl-exam-v1');
  const examStats = { n: (examStore.history || []).length, best: Math.round(Math.max(0, ...(examStore.history || []).map((x) => +x.score || 0))), cur: !!examStore.cur && !examStore.cur.done, study: !!examStore.study && !examStore.study.done };
  const firstNew = (l) => l.exercises.find((e) => !progress[key(l, e)]?.solved) || l.exercises[0];
  const start = (x) => { const e = firstNew(x), fresh = !!x.lesson && !lectureStats(x).done; return fresh ? { href: lecHref(x), title: x.title, sub: `${unit(x)} ${x.n} · start with the lesson`, fresh } : { href: lecHref(x, e.id), title: e.title, sub: `${unit(x)} ${x.n} · ${lectureStats(x).done ? 'next exercise' : 'start here'}` }; };
  // the last page was an exercise that is solved by now: go on after it, first in the same topic and then in the next one
  const was = last && ALL().find((x) => safeHash(last.hash) === lecHref(x.l, x.e.id)), solvedIt = was && progress[was.k]?.solved && state[was.k]?.counted;
  const cont = last && safeHash(last.hash) && !(solvedIt && lectureStats(next).done < lectureStats(next).total) ? { href: safeHash(last.hash), title: last.title, sub: last.sub } : start(solvedIt && lectureStats(was.l).done < lectureStats(was.l).total ? was.l : solvedIt ? LECTURES.slice(LECTURES.indexOf(was.l) + 1).find((x) => lectureStats(x).done < lectureStats(x).total) || next : next);
  const gallery = (hasExam ? GALLERY : GALLERY.filter((g) => g.k !== 'Mock exam')).map((g) => (course.sheetNote && g.k === 'Spreadsheet' ? { ...g, p: esc(course.sheetNote), v: g.v.replace('Payment', 'Price').replace('2 500', '95').replace('Rate', 'Unit cost').replace('4%', '40').replace('Years', 'Units').replace('>10<', '>360<').replace('Value', 'Profit').replace('=PV(B2,B3,-B1)', '=(B1-B2)*B3') } : g.k === 'Explain my mistake' && !fin ? { ...g, v: '<div class="vfb"><span class="vbad">✕ 19,800</span><span class="vtip">You left out the fixed cost. Subtract it once, after the margin.</span><span class="vok">✓ 14,800</span></div>' } : g));
  app.innerHTML = '';
  app.appendChild(h(`
    <section class="homehero">
      <div class="hero">
        <nav class="crumbs"><a href="#/">All courses</a> <span>/</span> ${esc(courseName())}</nav>
        <p class="eyebrow">${esc(fin ? 'Finance' : 'Study Greenhouse')} · ${esc(course.module)}</p>
        <h1>${fin ? 'A student project' : esc(courseName())}</h1>
        <p class="lead">${course.lead ? esc(course.lead) : 'Practise every calculation from the course, lecture by lecture.'} Each exercise gets new numbers every time. Work it out in the built-in spreadsheet, check your answer, and see exactly where it went wrong.</p>
        <div class="herobtns">
          <a class="btn primary big" href="${esc(cont.href)}">${last ? 'Continue' : 'Start practising'} →</a>
          ${hasExam ? `<a class="btn mockbtn big" href="#/exam">${EXAMICON}Try a mock exam</a>
          <span class="studywrap">
            <a class="btn mockbtn studybtn big" href="#/exam/study"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>${examStats.study ? 'Continue study exam' : 'Try a study exam'}</a>
            <button type="button" class="qmark" id="examDiffBtn" aria-expanded="false" aria-controls="examDiff" title="What is the difference?" aria-label="What is the difference between the mock exam and the study exam?">?</button>
          </span>` : course.training ? `<a class="btn mockbtn big" href="${course.training.href}">${EXAMICON}${course.training.t}</a>` : ''}
        </div>
        ${hasExam ? `<div class="panel examdiff" id="examDiff" hidden>
          <button type="button" class="examdiffx" id="examDiffX" aria-label="Close">×</button>
          <div><b>Mock exam</b><p>Like the real exam. A clock runs, and you get no help until you hand in. Then you see your score and all the solutions.</p></div>
          <div><b>Study exam</b><p>The same kind of exam, but no clock. You can check each problem, open hints and formulas, see where you went wrong, look at the solution and write notes. Ideal for studying.</p></div>
        </div>` : ''}
        <p class="muted small">Progress is saved in this browser only. No account needed.</p>
      </div>
      ${todayPanel({ done: totalDone, total, mastered, cont, contName: last ? 'Pick up where you left off' : 'Up next' })}
    </section>

    ${review.length || LECTURES.some(begun) ? `<section class="review">
      <div class="sechead"><h2>Review</h2><a class="btn ghost small" href="${surprise()}">Surprise me ↻</a></div>
      <p class="muted small">${review.length ? `Exercises worth another go: ones that went wrong, that you have not solved yet, or have not practised for a while. ${review.length > 6 ? `${review.length} are waiting, here are the first 6. ` : ''}What you solved or got wrong comes with new numbers, and one leads to the next.` : 'Nothing to repeat today. An exercise comes back here when it goes wrong, or after some days. That is what makes it stick.'}</p>
      ${review.length ? `<div class="revlist">${review.slice(0, 6).map((x) => `<a class="revitem" href="${lecHref(x.l, x.e.id)}"><span class="revwhy">${x.why}</span><b>${esc(x.e.title)}</b><span class="muted small">${unit(x.l)} ${x.l.n} · ${esc(x.e.ch)}</span></a>`).join('')}</div>` : ''}
      <div class="panel mixcard"><div><h3>Mix of 5</h3><p class="muted small">Five exercises from different ${unit(LECTURES[0]).toLowerCase()}s. You are not told where they come from, so you practise the hard part: finding the right method.</p></div>
        <button type="button" class="btn primary" id="mixBtn">${mixOpen() ? `Go on with your mix (question ${(+mixOpen().i || 0) + 1} of ${mixOpen().items.length})` : 'Start a mix'} →</button></div>
    </section>` : ''}
    <div class="sechead reveal"><h2>Your path</h2><span class="legend"><i class="lv1"></i>Tried <i class="lv2"></i>Practised <i class="lv3"></i>Mastered (solved ${MASTER_AT}×)</span></div>
    ${hasExam ? examCard({ href: '#/exam', eye: 'Ready to test yourself?', t: 'Mock exam', btn: examStats.cur ? 'Continue your exam' : 'Start a mock exam',
      p: 'A full random exam with new stories and numbers every time, built like the real exam papers from 2024, 2025 and spring 2026. Get a score out of 100, feedback on every answer and full solutions.',
      facts: ['4 problems', '100 points', '4 hours, open book', ...(examStats.n ? [`Best so far: <b>${examStats.best} / 100</b>`] : [])] }) : course.training ? examCard(course.training) : ''}
    <section class="cards lecgrid">
      ${LECTURES.map((l) => {
        const st = lectureStats(l);
        const best = tests[l.id]?.best;
        const bestTxt = best && Object.keys(best).length ? `Best test ${Math.max(...Object.values(best))}%` : '';
        const isNext = l === next && st.done < st.total;
        return `<a class="card ${isNext ? 'next' : ''} ${st.done === st.total ? 'complete' : ''}" href="${lecHref(l)}">
          <div class="cardtop"><span class="cardnum">${pad(l.n)}</span>${isNext ? '<span class="pill">Up next</span>' : st.done === st.total ? '<span class="pill okpill">✓ Complete</span>' : ''}${ring(st.done / st.total, { size: 40, w: 4 })}</div>
          <div class="cardtitle">${esc(l.title)}</div>
          <div class="cardmeta">${esc(l.chapters)}</div>
          ${segsHTML(lectureMastery(l))}
          <div class="cardmeta">${st.done} / ${st.total} solved${bestTxt ? ' · ' + bestTxt : ''}</div>
        </a>`;
      }).join('')}
    </section>

    <section class="panel dlall reveal" aria-labelledby="dlAllTitle">
      <div class="dlallico" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M5 3.5h9l5 5v12H5zM14 3.5v5h5M8.5 12.5l2.5 3 2.5-3M11 9v6.5M8 18.5h6"/></svg></div>
      <div class="dlalltext">
        <h2 id="dlAllTitle">Download my solved exercises</h2>
        <p class="muted small">One Excel file with a tab for each exercise you have solved: the question, your own spreadsheet with all your calculations, your answers, the full solution, your notes, and the formulas and tips to use next time.</p>
      </div>
      <button type="button" class="btn primary" id="dlAllBtn" ${totalDone ? '' : 'disabled'}>${totalDone ? `↓ Download Excel (${totalDone} exercise${totalDone === 1 ? '' : 's'})` : 'Solve an exercise first'}</button>
    </section>

    ${galleryHTML(gallery)}

    ${boardHTML}
  `));
  // the ? next to the study exam button opens a short note on mock exam vs study exam
  const diff = document.getElementById('examDiff'), diffBtn = document.getElementById('examDiffBtn');
  const setDiff = (on) => { diff.hidden = !on; diffBtn.setAttribute('aria-expanded', String(on)); diffBtn.classList.toggle('on', on); };
  if (diffBtn) {
    diffBtn.onclick = () => setDiff(diff.hidden);
    document.getElementById('examDiffX').onclick = () => { setDiff(false); diffBtn.focus(); };
  }
  const dlAll = document.getElementById('dlAllBtn');
  dlAll.onclick = async () => {
    dlAll.disabled = true;
    try {
      const { downloadAllWorkbook } = await lazy('export');
      const res = await downloadAllWorkbook(LECTURES, { progress, state, done: doneWork, notes, stale: oldNumbers });
      toast(res.exercises ? `Downloaded ${res.exercises} exercise${res.exercises === 1 ? '' : 's'}. Open the file in Excel, Numbers or Google Sheets.` : 'Solve an exercise first, then you can download it.');
    } catch (_) { toast('Sorry, the download did not work. Try again.'); }
    dlAll.disabled = false;
  };
  app.querySelectorAll('.review a').forEach((a) => a.addEventListener('click', (ev) => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); if (a.matches('.revitem')) startRound('Review', review.map((x) => x.k), { href: course.home, t: 'Finish review' }); openForReview(a.getAttribute('href')); }));
  document.getElementById('mixBtn')?.addEventListener('click', () => startMix());
  wireHomeMotion();
}

// ---------- start page: choose a course ----------
function renderCourses() {
  setTitle('');
  // The cards use the counts saved in courses.js and the solved marks saved in this browser, so no course has to load first.
  const statsOf = (c) => {
    if (c.stats) { try { const x = c.stats() || {}, total = +x.total || 0, done = Math.min(total, +x.done || 0); return { frac: total ? done / total : 0, line: String(x.line || ''), prog: done ? `${done} of ${total} done` : '' }; } catch (_) { return { frac: 0, line: '', prog: '' }; } }
    const total = c.types, done = Math.min(total, Object.keys(progress).filter((k) => c.store.test(k) && progress[k]?.solved).length);
    return { frac: done / total, line: `${c.lectures} ${c.unit.toLowerCase()}s · ${total} exercise types${c.line ? ` · ${c.line}` : ''}`, prog: done ? `${done} of ${total} solved` : '' };
  };
  const stats = Object.fromEntries(COURSES.filter((c) => c.status === 'live').map((c) => [c.id, { ...statsOf(c), cont: lastIn(c) }]));
  const last = activity.last && safeHash(activity.last.hash) ? activity.last : null, lastCourse = last && placeOf(last.hash)?.course;
  app.innerHTML = '';
  app.appendChild(h(`
    <section class="hero coursehero">
      <p class="eyebrow">${esc(SITE.name)}</p>
      <h1>Choose your course</h1>
      <p class="lead">Pick a course to start practising. Every exercise gets new numbers each time, and your progress is saved in this browser.</p>
    </section>
    ${lastCourse ? `<a class="contcard coursecont" href="${esc(safeHash(last.hash))}"><span class="muted small">Pick up where you left off in ${esc(courseName(lastCourse))}</span><b>${esc(last.title)}</b><span class="muted small">${esc(last.sub || '')}</span><span class="arrow">→</span></a>` : ''}
    <section class="coursegrid" aria-label="Courses">
      ${COURSES.map((c) => {
        const st = stats[c.id];
        const soon = c.status !== 'live';
        const inner = `
          <div class="cardtop"><span class="pill ${soon ? 'soonpill' : ''}">${soon ? 'Coming soon' : esc(c.module)}</span>${!soon && st ? ring(st.frac, { size: 44, w: 4 }) : ''}</div>
          <h2 class="coursename">${esc(c.name)}</h2>
          <p class="cardmeta">${esc(c.blurb)}</p>
          ${!soon && st ? `<p class="cardmeta courseline">${esc(st.line)}${st.prog ? ` · <b>${esc(st.prog)}</b>` : ''}</p>` : ''}
          ${soon ? '' : `<span class="btn primary coursego">${st?.cont ? 'Continue' : 'Open course'} →</span>`}`;
        return soon
          ? `<div class="card course soon s-${esc(c.sprout)}" aria-disabled="true">${inner}</div>`
          : `<a class="card course s-${esc(c.sprout)}" href="${c.home}">${inner}</a>`;
      }).join('')}
    </section>

    ${boardHTML}
  `));
  wireHomeMotion(); // the leaderboard fades in and is fetched when you scroll near it, as on the course pages
}

// ---------- lecture page ----------
function renderLecture(l) {
  setTitle(`${unit(l)} ${l.n}`);
  const st = lectureStats(l);
  const t = tests[l.id] || {};
  const cur = t.current && !t.current.finished ? t.current : null;
  const lvs = lectureMastery(l);
  const count = (v) => lvs.filter((x) => x === v).length;
  const nextL = LECTURES[LECTURES.indexOf(l) + 1], first = l.exercises[0];
  // a new topic: lesson, then the first exercise. The test comes after the list, until something is solved
  const tryIt = `<p class="nexttopic"><a class="btn primary" href="${lecHref(l, first.id)}">Now try it: ${esc(first.title)} →</a></p>`;
  const testBox = `<section class="panel testbox">
      <div class="testintro">
        <h2>Test yourself</h2>
        <p class="muted">Random questions from the whole ${unit(l).toLowerCase()}, with new numbers every time. One try per question, and a score at the end.</p>
        ${t.best && Object.keys(t.best).length ? `<p class="small">Best: ${TEST_SIZES.filter((n) => t.best[n] != null).map((n) => `${n} questions <b>${+t.best[n] || 0}%</b>`).join(' · ')}</p>` : ''}
      </div>
      <div class="testbtns">
        ${TEST_SIZES.map((n) => `<button class="testbtn" data-n="${n}"><span class="big">${n}</span><span class="lbl">${n === 3 ? 'Quick' : n === 5 ? 'Standard' : 'Long'}</span></button>`).join('')}
      </div>
      ${cur ? `<a class="btn ghost resume" href="${lecHref(l, 'test')}">Resume your test (question ${(+cur.i || 0) + 1} of ${+cur.items?.length || 0})</a>` : ''}
    </section>`;
  app.innerHTML = '';
  app.appendChild(h(`
    <nav class="crumbs"><a href="${course.home}">${esc(courseName())}</a> <span>/</span> ${unit(l)} ${l.n}</nav>
    <section class="lechead">
      <div>
        <p class="eyebrow">${unit(l)} ${pad(l.n)} · ${esc(l.chapters)}</p>
        <h1>${esc(l.title)}</h1>
        ${segsHTML(lvs)}
        <p class="muted small lecstats"><span><i class="dotlv lv3"></i>${count(3)} mastered</span><span><i class="dotlv lv2"></i>${count(2)} practised</span><span><i class="dotlv lv1"></i>${count(1)} tried</span><span><i class="dotlv lv0"></i>${count(0)} new</span></p>
      </div>
      ${ring(st.done / st.total, { size: 104, w: 9, label: `${Math.round((100 * st.done) / st.total)}%`, cls: 'bigring' })}
    </section>

    ${l.lesson ? `<details class="panel recap lesson" ${st.done ? '' : 'open'}><summary>Lesson: read this first</summary><div class="recapbody">${l.recap}${lessonNames(l.course.id, l.recap)}</div></details>` : ''}

    ${st.done || !l.lesson ? '' : tryIt}${st.done || !l.lesson ? testBox : ''}

    ${l.lesson ? '' : `<details class="panel recap"><summary>Formula recap</summary><div class="recapbody">${l.recap}${lessonNames(l.course.id, l.recap)}</div></details>`}

    <h2>Practise by exercise type</h2>
    <div class="exlist">
      ${l.exercises.map((e, i) => {
        const pr = progress[key(l, e)] || {};
        const m = mastery(pr);
        return `<a class="exrow lvrow${m.lv}" href="${lecHref(l, e.id)}">
          <span class="exnum">${m.lv >= 2 ? '✓' : i + 1}</span>
          <span class="extitle">${esc(e.title)}<span class="exch">${esc(e.ch)}</span></span>
          ${notes[key(l, e)] ? '<span class="exnote" title="You have notes here" aria-label="You have notes here">✎</span>' : ''}
          <span class="exstat">${pr.solved ? `solved ${+pr.correct || 0}×` : pr.tries ? `${+pr.tries || 0} ${pr.tries === 1 ? 'try' : 'tries'}` : ''}</span>
          <span class="lvchip lv${m.lv}">${m.name}</span>
        </a>`;
      }).join('')}
    </div>
    ${st.done || !l.lesson ? '' : testBox}
    ${nextL ? `<p class="nexttopic"><a class="btn ${st.done === st.total ? 'primary' : 'ghost'}" href="${lecHref(nextL)}">Next ${unit(l).toLowerCase()}: ${esc(nextL.title)} →</a></p>` : ''}

    <section class="panel dlbox">
      <div>
        <h2>Save your work</h2>
        <p class="muted">Download an Excel file with a summary of this ${unit(l).toLowerCase()}: every exercise you worked on with your own spreadsheet and formulas, your answers, the correct answers and solutions, your test scores, and the ${l.lesson ? 'lesson' : 'formula recap'}.</p>
      </div>
      <button class="btn dlbtn">↓ Download Excel file</button>
    </section>
  `));
  app.querySelectorAll('.testbtn').forEach((b) => b.onclick = () => startTest(l, +b.dataset.n));
  wireDownload(l);
}

// ---------- Excel download of the student's work ----------
function wireDownload(l) {
  app.querySelectorAll('.dlbtn').forEach((b) => b.onclick = async () => {
    try { const { downloadLectureWorkbook } = await lazy('export'); await downloadLectureWorkbook(l, { progress, state, tests, stale: oldNumbers }); }
    catch (err) { console.error(err); window.alert('Sorry, the Excel file could not be created.'); }
  });
}

// ---------- tests ----------
function startTest(l, size) {
  const was = tests[l.id]?.current;
  if (was && !was.finished && Array.isArray(was.items) && was.items.some((it) => it?.result || hasWork(it)) && !window.confirm(`You have an unfinished test (question ${(+was.i || 0) + 1} of ${was.items.length}). Start a new one? The unfinished test is then deleted.`)) return;
  const ids = l.exercises.filter((e) => !e.oral).map((e) => e.id);
  const types = [];
  while (types.length < size) types.push(...rng(newSeed()).shuffle(ids));
  const items = types.slice(0, size).map((id) => ({ id, seed: newSeed(), inputs: {}, sheet: null, result: null }));
  tests[l.id] = tests[l.id] || {};
  tests[l.id].current = { size, items, i: 0, started: Date.now(), finished: false };
  save(TKEY, tests);
  if (location.hash === `${lecHref(l, 'test')}`) { route(); window.scrollTo(0, 0); } else location.hash = `${lecHref(l, 'test')}`;
}

// ---------- a mix of 5: exercises from different lectures, and the page does not say which ----------
// It is a test with a made-up lecture behind it: `exercises` holds all types of the course, with their full key ('l3/ytm') as id.
const MIX = 5, mixId = () => `mix-${course.id}`;
const mixOpen = () => { const t = tests[mixId()]?.current; return t && !t.finished && Array.isArray(t.items) && t.items.length ? t : null; };
const mixLec = () => ({ id: mixId(), n: 'mix', mix: true, course, title: 'Mix of 5', lesson: LECTURES[0].lesson,
  exercises: ALL().map((x) => ({ id: x.k, title: x.e.title, ch: x.e.ch, own: x.e.id, lec: x.l, gen: (r) => x.e.gen(r) })) });
const testName = (l) => (l.mix ? l.title : `${unit(l)} ${l.n} test`);
const begun = (l) => l.exercises.some((e) => progress[key(l, e)]?.tries);
function startMix(fresh = false) {
  const l = mixLec(), to = lecHref(l, 'test');
  if (fresh || !mixOpen()) {
    const r = rng(newSeed()), started = LECTURES.filter(begun), few = started.length < 2; // one lecture is no mix
    if (few) toast(`Some of these come from ${unit(LECTURES[0]).toLowerCase()}s you have not practised yet.`, 5000);
    const again = new Set(reviewQueue().map((x) => x.k)), before = new Set((tests[l.id]?.current?.items || []).map((it) => it.id));
    // first what waits in Review, then what the student has tried, then new types. What was in the last mix comes last.
    // Quizzes, oral questions and the long cases stay out: there is no method to choose, or they take an hour.
    const rank = (k) => (before.has(k) ? 3 : again.has(k) ? 0 : progress[k]?.tries ? 1 : 2);
    const piles = r.shuffle(few ? LECTURES : started).map((x) => r.shuffle(x.exercises.filter((e) => !e.done && !/^Case:/.test(e.title)).map((e) => key(x, e))).sort((a, b) => rank(a) - rank(b))).filter((p) => p.length);
    piles.sort((a, b) => rank(a[0]) - rank(b[0]));
    const ids = []; for (let i = 0; ids.length < MIX && piles.some((p) => p[i]); i++) piles.forEach((p) => { if (p[i] && ids.length < MIX) ids.push(p[i]); });
    tests[l.id] = { ...tests[l.id], current: { size: MIX, items: ids.map((id) => ({ id, seed: newSeed(), inputs: {}, sheet: null, result: null })), i: 0, started: Date.now(), finished: false } };
    save(TKEY, tests);
  }
  if (location.hash === to) { route(); window.scrollTo(0, 0); } else location.hash = to;
}
// the formulas beside a mix: all lectures, closed, because opening the right one is part of the exercise
const mixRecap = () => `<p class="muted small">Which ${unit(LECTURES[0]).toLowerCase()} do you need? Open it here.</p>${LECTURES.map((x) => `<details class="mixrecap"><summary>${unit(x)} ${x.n}: ${esc(x.title)}</summary>${x.formulas ? panelHTML(x) : x.recap}</details>`).join('')}`;

const dotsHTML = (t) => `<div class="steps">${t.items.map((it, j) => `<span class="dot ${j === t.i ? 'cur' : ''} ${it.result ? (it.result.score === 1 ? 'good' : it.result.score > 0 ? 'part' : 'miss') : ''}"></span>`).join('')}</div>`;

function renderTest(l) {
  const t = tests[l.id]?.current;
  if (!t) { location.replace(l.mix ? course.home : lecHref(l)); return; }
  // a saved test with an exercise that the site no longer has (after an update), or a damaged one, can never open again: let go of it
  if (!Array.isArray(t.items) || !t.items.length || !t.items.every((it) => l.exercises.some((e) => e.id === it?.id))) {
    delete tests[l.id].current; save(TKEY, tests); location.replace(l.mix ? course.home : lecHref(l)); toast('This saved test does not fit the site any more. Please start a new one.'); return;
  }
  if (t.finished) return renderTestResult(l, t);
  t.i = Math.min(t.items.length - 1, Math.max(0, Math.trunc(+t.i) || 0));
  const item = t.items[t.i];
  openTest = l.id;
  const ck = itemKey(l, item);
  if (CHANGED[ck] && item.v !== CHANGED[ck] && !item.result) Object.assign(item, { v: CHANGED[ck], inputs: {}, sheet: null, links: {} }); // started before an update: the question has other numbers now
  const e = l.exercises.find((x) => x.id === item.id);
  const ex = e.gen(rng(item.seed));
  const persist = () => save(TKEY, tests);
  const from = e.lec || l; // the lecture this question comes from (in a mix every question has its own)
  setTitle(testName(l));
  setLast(testName(l), `Question ${t.i + 1} of ${t.items.length}`);
  const last = t.i + 1 >= t.items.length;

  app.innerHTML = '';
  app.appendChild(h(`
    <nav class="crumbs"><a href="${course.home}">${esc(courseName())}</a> <span>/</span> ${l.mix ? l.title : `<a href="${lecHref(l)}">${unit(l)} ${l.n}</a> <span>/</span> Test`}</nav>
    <div class="exhead">
      <div><p class="eyebrow">${l.mix ? l.title : 'Test'} · question ${t.i + 1} of ${t.items.length}</p><h1>${l.mix && !item.result ? 'Which method fits here?' : esc(e.title)}</h1></div>
      <div class="exbtns"><button class="btn ghost" id="recapBtn" title="Formulas (F)">Formulas</button><button class="btn ghost" id="quitBtn">End test</button></div>
    </div>
    ${dotsHTML(t)}
    ${questionHTML(ex, item.inputs)}
    <p class="reportrow">${reportButton()}</p>
    ${feedbackBar(`<button class="btn primary big" id="checkBtn">Submit answer</button><button class="btn primary big hidden" id="nextBtn">${last ? 'See my score →' : 'Next question →'}</button>`)}
    <dialog id="recapDlg"><div class="dlghead"><b>${esc(l.mix ? 'Formulas' : recapHead(l))}</b><button class="btn small ghost" id="closeDlg">Close</button></div><div class="recapbody">${l.mix ? mixRecap() : panelHTML(l)}</div></dialog>
  `));
  document.body.classList.add('hasbar');
  setFeedback('', 'One try per question', '<span class="kbd">Enter ↵</span> submits. Hints are allowed, and counted.');

  const q = wireQuestion(ex, item, persist, { lec: from.n, id: e.own || e.id, dir: l.course.dir, test: true });
  document.getElementById('reportBtn').onclick = () => openReport(`${reportCourse(l)}${testName(l)} · ${e.title} (${e.id})`, item.seed);
  const checkBtn = document.getElementById('checkBtn');
  const nextBtn = document.getElementById('nextBtn');
  const lock = (fresh) => {
    q.inputs.forEach((i) => (i.disabled = true));
    app.querySelectorAll('.pickopt input').forEach((r) => (r.disabled = true));
    app.querySelectorAll('.cellbtn').forEach((b) => (b.disabled = true));
    checkBtn.classList.add('hidden'); nextBtn.classList.remove('hidden');
    document.getElementById('solution').classList.remove('hidden');
    wireAsk(document.getElementById('askai'), () => q.asked({ course: courseName(), title: esc(e.title) }), toast);
    const s = item.result;
    if (s.score === 1) setFeedback('ok', pick(PRAISE), 'Full marks on this one. The worked solution is under your answers.');
    else setFeedback('bad', `${s.right} of ${s.total} correct`, 'Read the worked solution under your answers, then go on.');
    if (fresh && s.score === 1) celebrate();
    // a mix now tells what it was: that is the moment to learn which words in the text point to this method
    if (l.mix) { app.querySelector('.exhead h1').textContent = e.title; app.querySelector('.exhead .eyebrow').textContent = `${l.title} · question ${t.i + 1} of ${t.items.length} · this was ${unit(from)} ${from.n}`; }
    app.querySelector('.steps').outerHTML = dotsHTML(t);
  };
  const submit = () => {
    if (item.result) return;
    const res = q.grade();
    if (res.every((r) => r.empty) && !window.confirm('You have not entered any answers. Submit anyway?')) return;
    const right = res.filter((r) => r.ok).length;
    item.result = { right, total: res.length, score: right / res.length, hints: q.hintsUsed(), ok: res.map((r) => r.ok) };
    if (item.result.score === 1 && recordSolve()) setTimeout(() => celebrate(), 300);
    persist(); lock(true);
    // the answer boxes are locked now: the keyboard goes on from the button that leads to the next question (a held Enter does not press it)
    setTimeout(() => nextBtn.focus({ preventScroll: true }), 0);
  };
  nextBtn.addEventListener('keydown', (ev) => { if (ev.repeat) ev.preventDefault(); });
  checkBtn.onclick = submit;
  q.inputs.forEach((inp) => inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && (inp.tagName !== 'TEXTAREA' || ev.ctrlKey || ev.metaKey)) submit(); }));
  if (item.result) { q.grade(); lock(false); }
  // Enter goes on to the next question once this one is submitted (the inputs are locked by then)
  document.onkeydown = (ev) => {
    if (ev.key !== 'Enter' || ev.repeat || nextBtn.classList.contains('hidden')) return;
    if (ev.target !== document.body && ev.target.tagName !== 'H1') return; // (a new page has the focus on its title) not the keypress that submitted, and not while typing elsewhere
    ev.preventDefault(); nextBtn.click();
  };
  nextBtn.onclick = () => {
    if (t.i + 1 < t.items.length) t.i++;
    else finishTest(l, t);
    persist(); route(); window.scrollTo(0, 0); focusTitle();
  };
  document.getElementById('quitBtn').onclick = () => {
    if (!window.confirm('End the test now? Unanswered questions count as 0.')) return;
    finishTest(l, t); persist(); route(); window.scrollTo(0, 0); focusTitle();
  };
  const toggleF = wireFormulas(l);
  pageKeys = { f: toggleF, h: () => document.querySelector('#hints .hint.closed:not([disabled])')?.click() };
}

function finishTest(l, t) {
  t.finished = true;
  t.points = t.items.reduce((a, it) => a + (it.result ? it.result.score : 0), 0);
  t.pct = Math.round((100 * t.points) / t.items.length);
  const rec = tests[l.id];
  rec.best = rec.best || {};
  rec.best[t.size] = Math.max(rec.best[t.size] ?? 0, t.pct);
  rec.history = (rec.history || []).concat([{ size: t.size, pct: t.pct, at: Date.now() }]).slice(-20);
  t.items.forEach((it) => {
    const k = itemKey(l, it);
    const p = progress[k] = progress[k] || { tries: 0, correct: 0, solved: false };
    if (it.result && it.result.score === 1) { p.tries++; p.correct++; p.solved = true; p.last = Date.now(); delete p.soon; saveSolvedWork(k, it, 'test'); }
    else if (it.result) { p.tries++; p.missed = Date.now(); p.where = 'test'; } // comes back in Review
  });
  save(PKEY, progress);
}

function renderTestResult(l, t) {
  setTitle(`${testName(l)} result`);
  // a saved test can come from a backup file: make sure its numbers are numbers before they are shown
  t.pct = +t.pct || 0; t.size = +t.size || 0; t.points = +t.points || 0;
  t.items.forEach((it) => { const r = it.result; if (r) { r.right = +r.right || 0; r.total = +r.total || 0; r.hints = +r.hints || 0; } });
  const full = t.items.filter((it) => it.result?.score === 1).length, missed = [...new Set(t.items.filter((it) => it.result?.score !== 1).map((it) => itemKey(l, it)))];
  const msg = l.mix ? (full === t.items.length ? 'You found the right method every time.' : 'Look at the ones you missed: which words in the question point to the method? Then practise them with new numbers.')
    : t.pct >= 90 ? 'You are ready for the next one.' : t.pct >= 70 ? 'Practise the ones you missed, then try a longer test.' : t.pct >= 40 ? 'Go through the solutions and practise the weak types.' : `Start with the ${l.lesson ? 'lesson' : 'formula recap'} and practise the types one by one.`;
  app.innerHTML = '';
  app.appendChild(h(`
    <nav class="crumbs"><a href="${course.home}">${esc(courseName())}</a> <span>/</span> ${l.mix ? '' : `<a href="${lecHref(l)}">${unit(l)} ${l.n}</a> <span>/</span> `}${l.mix ? 'Mix result' : 'Test result'}</nav>
    <section class="panel result">
      <div class="resulthead">
        ${ring(t.pct / 100, { size: 120, w: 10, label: `${t.pct}%`, cls: t.pct >= 70 ? 'done' : '' })}
        <div>
          <p class="eyebrow">${l.mix ? l.title : `${unit(l)} ${pad(l.n)} · ${t.size}-question test`}</p>
          <h1>${t.pct >= 90 ? 'Excellent!' : t.pct >= 70 ? 'Good work!' : t.pct >= 40 ? 'Getting there.' : 'Keep practising.'}</h1>
          <p class="muted" style="margin:0">${+t.points.toFixed(2)} of ${t.items.length} points · ${full} fully correct${tests[l.id]?.best?.[t.size] === t.pct && t.pct > 0 ? (l.mix ? ' · your best mix' : ' · your best on this test size') : ''}</p>
        </div>
      </div>
      <p>${msg}</p>
      <div class="checkrow">
        ${missed.length ? `<button class="btn primary" id="fixBtn">Practise the ${missed.length === 1 ? 'one' : missed.length} you missed →</button>` : ''}
        ${l.mix ? `<button class="btn ${missed.length ? 'ghost' : ''}" id="newMix">New mix</button><a class="btn ghost" href="${course.home}">Back to ${esc(courseName())}</a>` : `${TEST_SIZES.map((n) => `<button class="btn ${n === t.size && !missed.length ? '' : 'ghost'} again" data-n="${n}">New ${n}-question test</button>`).join('')}
        <a class="btn ghost" href="${lecHref(l)}">Back to ${unit(l).toLowerCase()}</a>
        <button class="btn ghost dlbtn">↓ Download Excel file</button>`}
      </div>
    </section>
    <h2>Question by question</h2>
    <p class="muted small">Open a question to see your answers and the solution.</p>
    <div class="exlist">
      ${t.items.map((it, j) => {
        const e = l.exercises.find((x) => x.id === it.id);
        const r = it.result;
        const cls = !r ? 'miss' : r.score === 1 ? 'good' : r.score > 0 ? 'part' : 'miss';
        return `<details class="tres" data-j="${j}"><summary class="exrow resrow ${cls}">
          <span class="exnum">${j + 1}</span>
          <span class="extitle">${esc(e.title)}<span class="exch">${e.lec ? `${unit(e.lec)} ${e.lec.n} · ` : ''}${esc(e.ch)}</span></span>
          <span class="exstat">${r ? `${r.right} / ${r.total}${r.hints ? ` · ${r.hints} hint${r.hints > 1 ? 's' : ''}` : ''}` : 'not answered'}</span>
        </summary><div class="panel tresin"></div></details>`;
      }).join('')}
    </div>
  `));
  app.querySelectorAll('.again').forEach((b) => b.onclick = () => startTest(l, +b.dataset.n));
  // a question is drawn when it is opened (a simulation takes a moment)
  app.querySelectorAll('.tres').forEach((d) => d.addEventListener('toggle', () => { const box = d.querySelector('.tresin'); if (d.open && !box.childElementCount) try { const it = t.items[+d.dataset.j]; box.append(h(answeredHTML(l, it))); askAnswered(l, it, box); } catch (_) { box.append(h('<p>This question can not be shown any more.</p>')); } }));
  const fix = document.getElementById('fixBtn'), nm = document.getElementById('newMix');
  if (fix) fix.onclick = () => { startRound('What you missed', missed, { href: location.hash, t: 'Back to your result' }); openKeyed(missed[0]); };
  if (nm) nm.onclick = () => startMix(true);
  if (!l.mix) wireDownload(l);
  setLast(l.mix ? l.title : `${unit(l)} ${l.n}: ${l.title}`, `${l.mix ? 'Mix' : 'Test'} done: ${t.pct}%. Practise the ones you missed`, l.mix ? location.hash : `${lecHref(l)}`);
  if (t.pct >= 70 && !t.celebrated) { t.celebrated = Date.now(); save(TKEY, tests); celebrate(); }
}

// an answer in words: the option that was picked, and for a cell also the number in it
function givenText(a, value, sheet) {
  const v = String(value ?? '').trim(); if (!v) return '';
  if (a.kind === 'choice') return a.options[+v - 1] ?? '';
  if (a.kind === 'talk' || !/^=?\$?[A-Za-z]\$?\d{1,3}$/.test(v)) return v;
  const c = v.replace(/[=$]/g, '').toUpperCase(), n = sheet().value(c);
  return `${c}${typeof n === 'number' ? ` = ${fmtAnswer(n, a.kind)}` : ''}`;
}
// one finished test question: the text, your answer next to the right one, and the solution
function answeredHTML(l, it) {
  const e = l.exercises.find((x) => x.id === it.id), k = itemKey(l, it), x = ALL().find((y) => y.k === k);
  const link = x ? `<p><a href="${lecHref(x.l, x.e.id)}">Practise this type →</a></p>` : '';
  if (oldNumbers(k, it)) return `<p>We improved this exercise since your test, so your question can not be shown any more.</p>${link}`;
  const ex = e.gen(rng(it.seed)); let sheet = null;
  const mine = (a, i) => esc(givenText(a, it.inputs?.[i], () => (sheet ||= new SheetModel(it.sheet || {}))) || 'no answer');
  const right = (a) => (a.kind === 'choice' ? esc(a.options[a.value - 1]) : a.kind === 'talk' ? esc(a.model) : fmtAnswer(a.value, a.kind));
  const ok = Array.isArray(it.result?.ok) ? it.result.ok : [];
  return `<div class="problem">${partLines(ex.text)}</div>
    <ul class="treslist">${ex.answers.map((a, i) => `<li><span>${esc(a.label)}</span> <span>Your answer: <b class="${ok[i] === true ? 'isok' : ok[i] === false || !it.result ? 'isbad' : ''}">${mine(a, i)}${ok[i] === true ? ' ✓' : ok[i] === false ? ' ✕' : ''}</b></span>${ok[i] === true && a.kind !== 'talk' ? '' : ` <span>Right answer: <b>${right(a)}</b></span>`}</li>`).join('')}</ul>
    ${ex.quiz ? '' : `<h3>Step-by-step solution</h3><ol class="solution">${withNotes(ex.steps).map((s) => `<li><div>${s.t}</div>${s.x ? `<code class="xl">${esc(s.x)}</code>${noteHTML(s.w)}` : ''}${s.v ? `<div class="sv">= <b>${s.v}</b></div>` : ''}</li>`).join('')}</ol>`}${link}`;
}

// "Ask AI" under a finished test question
function askAnswered(l, it, box) {
  if (oldNumbers(itemKey(l, it), it)) return;
  const e = l.exercises.find((x) => x.id === it.id), ex = e.gen(rng(it.seed)), el = box.appendChild(document.createElement('div')); let sheet = null;
  wireAsk(el, () => askExercise(ex, { course: courseName(), title: esc(e.title), mine: (a, i) => givenText(a, it.inputs?.[i], () => (sheet ||= new SheetModel(it.sheet || {}))), ok: Array.isArray(it.result?.ok) ? it.result.ok : ex.answers.map(() => false), sheet: it.sheet }), toast, 'question');
}

// ---------- my notes: a private notepad under each exercise type ----------
const NOTE_MAX = 5000;
function notesHTML(k) {
  const t = notes[k]?.t || '';
  return `<details class="panel notes" id="notes" ${t ? 'open' : ''}>
    <summary><span class="notesico" aria-hidden="true">✎</span> My notes <span class="muted small notestate" id="noteState">${t ? 'Saved' : 'Only you can see these'}</span></summary>
    <textarea id="noteText" rows="5" maxlength="${NOTE_MAX}" spellcheck="true" aria-label="My notes for this exercise" placeholder="Write anything that helps you. For example: which formula to use, a trick to remember, or where you went wrong last time.">${esc(t)}</textarea>
    <p class="muted small notehelp">Saves by itself in this browser and stays when you get new numbers. Use <b>Save backup</b> in Settings to take your notes to another device. Drag any corner ⤡ of this card to make the box bigger.</p>
  </details>`;
}
function wireNotes(k) {
  const ta = document.getElementById('noteText'), stEl = document.getElementById('noteState');
  if (!ta) return;
  let timer, was = notes[k]?.t || '';
  const say = () => { stEl.textContent = was ? 'Saved' : 'Only you can see these'; };
  const store = () => {
    clearTimeout(timer);
    if (!ta.isConnected) return; // this exercise is no longer on screen: an old copy must not overwrite newer notes
    const t = ta.value.replace(/\s+$/, '');
    if (t === was) return say(); // nothing new: do not write an old text over a newer one
    if (t) notes[k] = { t, at: Date.now() }; else delete notes[k];
    if (save(NKEY, notes)) { was = t; say(); } else stEl.textContent = 'Not saved';
  };
  ta.addEventListener('input', () => { stEl.textContent = 'Saving…'; clearTimeout(timer); timer = setTimeout(store, 400); });
  ta.addEventListener('blur', store);
  wireNotes.off?.(); // the notes of the page before: stop listening, or that whole page stays in memory
  window.addEventListener('pagehide', store, { once: true });
  wireNotes.off = () => window.removeEventListener('pagehide', store);
}

// Exercise types whose numbers changed in an update (raise the number when it happens again). The saved seed then makes another
// question than the one the student worked on, so old open work would be marked wrong: it gets new numbers, and a word about it.
const CHANGED = {
  'bada1/break-even': 1, 'bada1/price-table': 1, 'bada1/quiz-models': 1,
  'bada2/criteria': 1, 'bada2/quiz-trees': 1, 'bada2/tree-two-stage': 1,
  'bada3/evpi': 1, 'bada3/evsi': 1, 'bada3/quiz-information': 1,
  'bada4/certainty-equivalent': 1, 'bada4/quiz-risk': 1, 'bada4/risk-choice': 1, 'bada4/risk-numbers': 1,
  'bada5/quiz-simulation': 1, 'bada5/read-results': 1,
  'bada6/newsvendor-list': 1, 'bada6/newsvendor-simulation': 1, 'bada6/quiz-orders': 1,
  'bada7/lp-sensitivity': 1, 'bada7/quiz-lp': 1,
  'bada8/ip-fixed-cost': 1, 'bada8/ip-projects': 1, 'bada8/ip-staffing': 1, 'bada8/quiz-ip': 1,
  'bada9/price-elasticity': 1, 'bada9/price-fit-line': 1, 'bada9/price-two-part': 1, 'bada9/price-two-products': 2, 'bada9/quiz-pricing': 1,
  'bada10/bundle-pure': 1, 'bada10/quiz-revenue': 1,
  'bada11/bass-fit': 1, 'bada11/bass-value': 1, 'bada11/quiz-bass': 1,
  'bada12/case-launch': 2, 'bada12/quiz-which-model': 1,
};
const oldNumbers = (k, st) => !!(st && CHANGED[k] && st.v !== CHANGED[k]); // saved work of a question that is not the same any more
const freshWork = (k) => ({ seed: newSeed(), ...(CHANGED[k] ? { v: CHANGED[k] } : {}) });

// "Download": one exercise as an Excel file. note = the saved note, used when the notepad is not on the page
async function downloadOne(l, e, ex, st, note = '') {
  try {
    const { downloadExerciseWorkbook } = await lazy('export');
    const ta = document.getElementById('noteText');
    await downloadExerciseWorkbook(l, e, ex, st, ta ? ta.value : note);
    toast('Downloaded. Open the file in Excel, Numbers or Google Sheets.');
  } catch (_) { toast('Sorry, the download did not work. Try again.'); }
}

// ---------- single exercise practice ----------
function renderExercise(l, e) {
  setTitle(e.title);
  const k = key(l, e);
  let st = state[k];
  if (st && CHANGED[k] && st.v !== CHANGED[k]) { if (hasWork(st)) toast('We improved this exercise since your last visit, so you get new numbers.', 6000); st = undefined; }
  // opened from Review: new numbers when these were solved already, or when they went wrong (work on a new type that is still open stays)
  const back = progress[k]?.missed > (progress[k]?.last || 0) && hasWork(st);
  const solvedBefore = reviewHash === location.hash && (st?.counted || back) ? st : null;
  if (round && !round.list.includes(k)) round = null;
  const nextUp = round && nextInRound(k);
  reviewHash = ''; openKey = k;
  if (!st || solvedBefore) { st = state[k] = freshWork(k); save(SKEY, state); }
  const ex = e.gen(rng(st.seed));
  if (solvedBefore) toastUndo(ex.quiz ? 'New questions for your review.' : 'New numbers for your review.', k, solvedBefore, lecHref(l, e.id));
  const idx = l.exercises.indexOf(e);
  const nextEx = l.exercises[idx + 1], nextL = LECTURES[LECTURES.indexOf(l) + 1];
  const persist = () => save(SKEY, state);
  setLast(e.title, `${unit(l)} ${l.n} · exercise ${idx + 1} of ${l.exercises.length}`);
  const lvs = lectureMastery(l);

  app.innerHTML = '';
  app.appendChild(h(`
    <nav class="crumbs"><a href="${course.home}">${esc(courseName())}</a> <span>/</span> <a href="${lecHref(l)}">${unit(l)} ${l.n}</a> <span>/</span> ${esc(e.title)}${round ? ` <span>·</span> <b>${esc(round.name)}: ${round.list.indexOf(k) + 1} of ${round.list.length}</b>${nextUp ? ' <a href="#" id="roundSkip">Skip →</a>' : ''}` : ''}</nav>
    <div class="exhead">
      <div><p class="eyebrow">${esc(e.ch)} · exercise ${idx + 1} of ${l.exercises.length} · <span class="lvchip lv${mastery(progress[k]).lv}">${mastery(progress[k]).name}</span></p><h1>${esc(e.title)}</h1></div>
      <div class="exbtns">
        <a class="btn ghost iconish ${idx ? '' : 'off'}" ${idx ? `href="${lecHref(l, l.exercises[idx - 1].id)}"` : ''} title="Previous exercise ( [ )" aria-label="Previous exercise">←</a>
        <a class="btn ghost iconish ${nextEx ? '' : 'off'}" ${nextEx ? `href="${lecHref(l, nextEx.id)}"` : ''} title="Next exercise ( ] )" aria-label="Next exercise">→</a>
        <button class="btn ghost" id="recapBtn" title="Formulas (F)">Formulas</button>
        <button class="btn ghost" id="newBtn" title="${ex.quiz ? 'New questions' : 'New numbers'} (N)">↻ ${ex.quiz ? 'New questions' : 'New numbers'}</button>
        <button class="btn ghost" id="dlBtn" title="Download this exercise as an Excel file: your spreadsheet with its formulas, the question, your answers, your notes and the solution">↓ Download</button>
      </div>
    </div>
    <nav class="lecpath" aria-label="Exercises in this ${unit(l).toLowerCase()}">${l.exercises.map((x, i) => `<a href="${lecHref(l, x.id)}" class="lv${lvs[i]} ${x === e ? 'cur' : ''}" title="${esc(x.title)}" aria-label="${esc(x.title)}, ${['new', 'tried', 'practised', 'mastered'][lvs[i]] || 'new'}" ${x === e ? 'aria-current="page"' : ''}></a>`).join('')}</nav>
    ${questionHTML(ex, st.inputs, notesHTML(k))}
    <p class="reportrow">${reportButton()}</p>
    ${feedbackBar(`<button class="btn ghost big" id="solBtn" title="Show solution (S)">Show solution</button><button class="btn primary big" id="checkBtn">Check</button>${nextEx ? `<a class="btn primary big hidden" id="goNext" href="${lecHref(l, nextEx.id)}">Next exercise →</a>` : nextL ? `<a class="btn primary big hidden" id="goNext" href="${lecHref(nextL)}">Next ${unit(l).toLowerCase()}: ${esc(nextL.title)} →</a>` : `<a class="btn primary big hidden" id="goNext" href="${lecHref(l)}">Back to ${unit(l).toLowerCase()} →</a>`}`)}
    <dialog id="recapDlg"><div class="dlghead"><b>${esc(recapHead(l))}</b><button class="btn small ghost" id="closeDlg">Close</button></div><div class="recapbody">${panelHTML(l)}</div></dialog>
  `));
  document.body.classList.add('hasbar');
  const own = ex.answers.every((a) => a.kind === 'talk'); // answers in own words: nobody judges them, the student compares them
  const askBar = () => (own ? setFeedback('', 'Say it first, then write the key words', '<span class="kbd">Ctrl</span> + <span class="kbd">Enter ↵</span> checks from a text box') : setFeedback('', 'Work it out, then check your answer', '<span class="kbd">Enter ↵</span> checks from any answer box'));
  askBar();

  const q = wireQuestion(ex, st, persist, { lec: l.n, id: e.id, dir: l.course.dir });
  document.getElementById('roundSkip')?.addEventListener('click', (ev) => { ev.preventDefault(); openKeyed(nextUp); });
  const showAsk = () => { const el = document.getElementById('askai'); if (!hasAsk(el)) wireAsk(el, () => q.asked({ course: courseName(), title: esc(e.title) }), toast); };
  const goNext = document.getElementById('goNext'), checkBtn = document.getElementById('checkBtn'), solBtn = document.getElementById('solBtn');
  const check = () => {
    const res = q.grade(true);
    if (res.every((r) => r.empty && !r.cellErr)) { // nothing to check: this is not a try
      if (res.some((r) => r.unread)) setFeedback('bad', 'I cannot read this answer yet', 'Look at the message under the answer box.');
      else setFeedback('bad', 'Nothing to check yet', 'Fill in an answer first, then press Check.');
      app.querySelector('.arow input:not([type=hidden]), .arow textarea')?.focus();
      return;
    }
    showAsk();
    const allOk = res.every((r) => r.ok);
    const p = progress[k] = progress[k] || { tries: 0, correct: 0, solved: false };
    const counted = !!st.counted; // these numbers were solved before: checking them again is no new try and no new practice
    if (!counted || !p.tries) p.tries++;
    if (allOk) {
      let goal = false;
      const wasLv = mastery(p).lv;
      if (!counted) { p.correct++; st.counted = true; persist(); goal = recordSolve(); if (st.slip) p.soon = 1; else delete p.soon; } // went wrong on the way: it comes back after a day
      p.solved = true; if (!counted || !p.last) p.last = Date.now();
      saveSolvedWork(k, state[k] || st, 'practice');
      const m = mastery(p);
      if (m.lv === 3 && wasLv < 3) setTimeout(() => toast(`${LEAF} <b>Mastered:</b> ${esc(e.title)}`), 400);
      if (goal) setTimeout(() => toast(`<b>Daily goal reached!</b> ${streak()} day streak.`), 900);
      setFeedback('ok', own ? 'Now compare your answers' : goal ? 'Daily goal reached!' : pick(PRAISE), `${own ? 'Tick the points you had. Did you miss some? Say the answer again with them. ' : ''}${m.lv === 3 ? `Mastered. You solved it ${+p.correct || 0} times. Try <a href="#" id="again">new ${ex.quiz ? 'questions' : 'numbers'}</a> for more practice` : `Solved ${+p.correct || 0}× so far. Try <a href="#" id="again">new ${ex.quiz ? 'questions' : 'numbers'}</a> to lock it in`}${nextEx || round ? '<span class="keytip">, or press Enter to move on</span>' : ''}.`);
      const ag = document.getElementById('again'); if (ag) ag.onclick = (ev) => { ev.preventDefault(); newNumbers(); };
      if (!own) document.getElementById('solution').classList.remove('hidden'); // the good answers already stand under each box
      checkBtn.classList.add('hidden'); goNext.classList.remove('hidden');
      if (round) { // opened from Review or from a result: the big button goes on in that list
        round.done.add(k); const to = nextInRound(k);
        goNext.textContent = `${to ? `Next: ${round.list.length - round.done.size} to go` : round.back.t} →`;
        goNext.href = to ? hrefOf(to) : round.back.href;
        goNext.onclick = (ev) => { if (!to || ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); openKeyed(to); };
      }
      const lost = ex.lostRule?.(q.view.solver, (c) => q.view.valueOf(c));
      if (lost) { const x = document.createElement('p'); x.className = 'svwarn small lostrule'; x.innerHTML = lost; app.querySelector('.lostrule')?.remove(); document.querySelector('.panel.answers').appendChild(x); }
      celebrate();
    } else {
      // a wrong answer (not an empty box, not a rounding slip): remember it, so that this exercise comes back in Review
      if (!counted && !own && res.some((r) => !r.ok && !r.blank && !r.empty && !r.near)) { st.slip = 1; persist(); if (p.solved) { p.missed = Date.now(); p.where = ''; } }
      const right = res.filter((r) => r.ok).length, near = res.some((r) => r.near), open = res.filter((r) => r.blank).length, word = ex.quiz ? 'question' : 'part';
      if (right && right + open === res.length) { // nothing is wrong, some boxes are still empty
        const nos = res.map((r, i) => (r.ok ? i + 1 : 0)).filter(Boolean), Word = word[0].toUpperCase() + word.slice(1);
        const done = right === 1 ? `${Word} ${nos[0]} is right.` : right > 4 ? `${right} ${word}s are right.` : `${Word}s ${nos.slice(0, -1).join(', ')} and ${nos[right - 1]} are right.`;
        setFeedback('', `${done} ${open} ${word}${open === 1 ? '' : 's'} to go.`, 'Fill in the next answer, then press Check again.');
      } else setFeedback('bad', right ? `${right} of ${res.length} correct. ${nudge(right, res.length)}` : near ? 'So close.' : nudge(0, res.length), 'Fix the red answers above. Open a hint if you are stuck, or look at the solution.');
      (app.querySelector('.arow.bad input:not([type=hidden]), .arow.bad textarea') || app.querySelector('.arow:not(.ok) input:not([type=hidden]), .arow:not(.ok) textarea'))?.focus();
    }
    save(PKEY, progress);
    // the label and the path above the exercise show the new level at once
    const now = mastery(p), chip = app.querySelector('.exhead .lvchip'), dot = app.querySelector('.lecpath a.cur');
    if (chip) { chip.className = `lvchip lv${now.lv}`; chip.textContent = now.name; }
    if (dot) dot.className = `lv${now.lv} cur`;
  };
  if (Object.values(st.checked || {}).some((v) => String(v ?? '').trim())) showAsk(); // answered before, and now opened again
  checkBtn.onclick = check;
  // Enter checks; once everything is right, Enter goes on (like the Continue button in learning apps)
  q.inputs.forEach((inp) => inp.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Enter' || ev.repeat || (inp.tagName === 'TEXTAREA' && !ev.ctrlKey && !ev.metaKey)) return; // in a text box Enter starts a new line
    ev.preventDefault();
    if (checkBtn.classList.contains('hidden')) goNext.click(); else check();
  }));
  q.inputs.forEach((inp) => inp.addEventListener('input', () => { if (!checkBtn.classList.contains('hidden')) return; checkBtn.classList.remove('hidden'); goNext.classList.add('hidden'); askBar(); }));
  solBtn.onclick = () => {
    const sol = document.getElementById('solution');
    showAsk(); sol.classList.remove('hidden'); sol.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const newNumbers = () => {
    const old = state[k];
    state[k] = freshWork(k); persist(); renderExercise(l, e); window.scrollTo(0, 0); focusTitle();
    if (hasWork(old)) toastUndo(ex.quiz ? 'New questions.' : 'New numbers.', k, old, lecHref(l, e.id));
  };
  document.getElementById('newBtn').onclick = newNumbers;
  document.getElementById('reportBtn').onclick = () => openReport(`${reportCourse(l)}${unit(l)} ${l.n} · ${e.title} (${e.id})`, st.seed);
  wireNotes(k);
  document.getElementById('dlBtn').onclick = () => downloadOne(l, e, ex, state[k] || st, notes[k]?.t);
  const toggleF = wireFormulas(l);
  // practice exercises open with the formulas already showing, where there is room beside the exercise
  if (!ex.quiz) startFormulas(document.getElementById('recapDlg'), toggleF);
  const prevEx = l.exercises[idx - 1];
  pageKeys = {
    f: toggleF, n: newNumbers, s: () => solBtn.click(),
    h: () => { const b = document.querySelector('#hints .hint.closed:not([disabled])'); if (b) { b.click(); const op = document.querySelectorAll('#hints .hint.open'); (op[op.length - 1] || document.getElementById('hints')).scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } },
    '[': () => { if (prevEx) location.hash = `${lecHref(l, prevEx.id)}`; },
    ']': () => { if (nextEx) location.hash = `${lecHref(l, nextEx.id)}`; },
  };
}


// ================= quality of life =================
const ALL = () => LECTURES.flatMap((l) => l.exercises.map((e, i) => ({ l, e, i, k: key(l, e) })));
const DAY = 86400000;

// ----- weak spots and review: things to come back to, like the review queue in learning apps -----
// 1. wrong since the last solve (practice, test or exam), 2. solved but not practised for a while (spaced review), 3. tried but never solved
function reviewQueue() {
  const now = Date.now(), out = [];
  ALL().forEach((x) => {
    const p = progress[x.k];
    if (!p || !(p.tries || p.missed)) return; // an exercise can be missed in the exam before it was ever tried
    if (p.missed > (p.last || 0)) out.push({ ...x, why: p.where === 'exam' ? 'Missed in an exam' : p.where === 'test' ? 'Missed in a test' : 'Wrong last time', w: 1 });
    else if (!p.solved) out.push({ ...x, why: 'Not solved yet', w: 3 });
    else if (p.soon && now - p.last > DAY) out.push({ ...x, why: 'Not right at first', w: 2 });
    else if (p.last && (p.correct || 0) < MASTER_AT + 2 && now - p.last > (p.correct >= MASTER_AT ? 7 : 3) * DAY) out.push({ ...x, why: `Last solved ${Math.round((now - p.last) / DAY)} days ago`, w: 2 });
  });
  // take turns between the three, so that a pile of unsolved ones never hides the others (the oldest first)
  const pile = (w) => out.filter((x) => x.w === w).sort((a, b) => (progress[a.k].last || 0) - (progress[b.k].last || 0)), piles = [pile(1), pile(2), pile(3)], turns = [], mix = [];
  for (let i = 0; turns.length < out.length; i++) piles.forEach((q) => { if (q[i]) turns.push(q[i]); });
  // and mix the lectures: not two in a row from the same one, as long as there is another
  while (turns.length) { const i = turns.findIndex((x) => x.l !== mix[mix.length - 1]?.l); mix.push(turns.splice(Math.max(0, i), 1)[0]); }
  return mix;
}
// A round: a list of exercises that is worked through one after the other (Review, "Practise these next", what a test missed).
// { name, list: [keys], done: Set of keys, back: { href, t } for the button at the end }. Only in memory: it ends when another page opens.
let round = null;
const startRound = (name, list, back) => { round = { name, list, back, done: new Set() }; };
const nextInRound = (k) => { const i = round.list.indexOf(k); return [...round.list.slice(i + 1), ...round.list.slice(0, i)].find((x) => !round.done.has(x)); };
const hrefOf = (k) => { const x = ALL().find((y) => y.k === k); return x ? lecHref(x.l, x.e.id) : course.home; };
const openKeyed = (k) => openForReview(hrefOf(k));

// The box on the result page of an exam: the exercises behind the lost points. They also go into Review (once: the time of
// the exam is the time of the mistake, so an exercise that was solved after it does not come back).
function practiseNext({ types, theory, at, filled }, el) {
  const all = ALL(), list = types.map((k) => all.find((x) => x.k === k)).filter(Boolean).slice(0, 5);
  if (filled) {
    let news = false;
    list.forEach(({ k }) => { const p = progress[k] ||= { tries: 0, correct: 0, solved: false }; if (!(p.missed >= at)) { p.missed = at; p.where = 'exam'; news = true; } });
    if (news) save(PKEY, progress);
  }
  const lecs = theory.map((n) => LECTURES.find((l) => l.n === n)).filter(Boolean);
  if (!list.length && !lecs.length) return;
  const since = (x) => progress[x.k]?.last > at, open = list.filter((x) => !since(x));
  el.hidden = false; el.innerHTML = '';
  el.append(h(`<h2>Practise these next</h2>
    ${list.length ? `<p class="muted">These exercises train the parts where you lost the most points. You get new numbers.${filled ? ' They also wait for you in Review.' : ''}</p>
    <div class="revlist">${list.map((x) => `<a class="revitem ${since(x) ? 'isdone' : ''}" data-k="${x.k}" href="${lecHref(x.l, x.e.id)}">${since(x) ? '<span class="revwhy">✓ Solved since</span>' : ''}<b>${esc(x.e.title)}</b><span class="muted small">${unit(x.l)} ${x.l.n} · ${esc(x.e.ch)}</span></a>`).join('')}</div>
    ${open.length ? `<p><button type="button" class="btn primary">${open.length === 1 ? 'Practise it' : `Practise ${open.length === 2 ? 'both' : `all ${open.length}`}, one by one`} →</button></p>` : ''}` : ''}
    ${lecs.length ? `<p class="muted small">Multiple choice: read the formula recap again in ${lecs.map((l) => `<a href="${lecHref(l)}">${unit(l)} ${l.n}: ${esc(l.title)}</a>`).join(', ')}.</p>` : ''}`));
  const go = (k) => { const ks = open.map((x) => x.k); startRound('From your exam', ks.includes(k) ? ks : [k], { href: location.hash, t: 'Back to your result' }); openKeyed(k); };
  el.querySelectorAll('.revitem').forEach((a) => { a.onclick = (ev) => { if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); go(a.dataset.k); }; });
  const b = el.querySelector('.btn'); if (b) b.onclick = () => go(open[0].k);
}
// Opening an exercise from Review or Surprise me gives new numbers when the old ones were already solved: otherwise the
// old right answers are still in the boxes and there is nothing to practise.
let reviewHash = '';
const openForReview = (href) => { reviewHash = href; if (location.hash === href) { route(); window.scrollTo(0, 0); } else location.hash = href; };
function surprise() {
  // mixed practice across lectures: prefer review items, then unsolved types, then anything
  const q = reviewQueue();
  const known = ALL().filter((x) => begun(x.l) || !LECTURES.some(begun)), open = known.filter((x) => !progress[x.k]?.solved); // nothing from lectures the student has not reached
  const pool = q.length ? q : open.length ? open : known;
  const pickFrom = pool.length ? pool : ALL();
  const x = pickFrom[Math.floor(Math.random() * Math.min(pickFrom.length, q.length ? 5 : pickFrom.length))];
  return `${lecHref(x.l, x.e.id)}`;
}

// ----- toast -----
function toast(html, ms = 3200) {
  let box = document.getElementById('toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = html;
  box.appendChild(t);
  const close = () => { t.classList.add('out'); setTimeout(() => t.remove(), 300); };
  setTimeout(close, ms);
  return { el: t, close };
}
// "New numbers" replaces the whole exercise: for some seconds the student can go back to the old one
const hasWork = (st) => !!st && (Object.values(st.inputs || {}).some((v) => String(v ?? '').trim()) || Object.keys(st.sheet || {}).length > 0);
let undoToast = null;
const toastUndo = (text, k, old, href) => undoable(text, () => { state[k] = old; save(SKEY, state); if (location.hash === href) { route(); window.scrollTo(0, 0); } else location.hash = href; });
function undoable(text, undo) {
  undoToast?.close();
  const t = undoToast = toast(`${text} `, 10000), b = document.createElement('button');
  b.type = 'button'; b.className = 'linkbtn'; b.textContent = 'Undo';
  b.style.cssText = 'color:inherit;font-weight:700;padding:0 4px;text-decoration-color:currentColor;pointer-events:auto'; // toasts let clicks through, this button must not
  b.onclick = () => { t.close(); undoToast = null; undo(); };
  t.el.appendChild(b);
}

// ----- search palette (Ctrl+K or /) -----
function openSearch() {
  if (document.getElementById('palette')) return;
  const was = document.activeElement; // the focus goes back there when the window closes
  const live = COURSES.filter((c) => c.status === 'live');
  // opens at once with the courses that are here; the others are added when they arrive
  let waiting = live.filter((c) => !loaded[c.id]).length;
  const build = () => [
    // the mock exam of the course you are in stands first, not always the one of Finance
    ...(course.page && course.exam && loaded[course.id] ? [{ t: 'Mock exam', s: `${courseName(course)} · multiple choice with a clock`, href: course.exam, g: 'Go to' }] : []),
    { t: 'Mock exam', s: 'Finance · a full random exam with a score', href: '#/exam', g: 'Go to' },
    { t: 'Study exam', s: 'Finance · a full exam with hints, formulas, Check and solutions', href: '#/exam/study', g: 'Go to' },
    ...(course.page || !chosen ? [] : [{ t: 'Surprise me', s: 'A random exercise, weak spots first', href: null, act: () => { loadCourse().then(() => openForReview(surprise()), () => toast('The course could not load. Check your internet.')); }, g: 'Go to' },
      { t: 'Mix of 5', s: 'Five exercises from different places in the course. You find the right method', href: null, act: () => { loadCourse().then(() => startMix(), () => toast('The course could not load. Check your internet.')); }, g: 'Go to' }]),
    { t: 'All courses', s: 'The start page: choose a course', href: '#/', g: 'Go to' },
    ...live.map((c) => ({ t: `${courseName(c)} home`, s: 'Your path and today’s goal', href: c.home, g: 'Go to' })),
    // the course you are in comes first
    ...[course, ...live.filter((c) => c !== course)].filter((c) => loaded[c.id]).flatMap((c) => {
      const tag = live.length > 1 ? `${courseName(c)} · ` : '';
      if (c.page) { try { return (loaded[c.id].search?.() || []).filter((x) => safeHash(x.href) && x.href !== (c === course && course.exam)).map((x) => ({ t: String(x.title), s: tag + String(x.sub || '').replace(tag, ''), href: x.href, g: courseName(c), w: String(x.words || '') })); } catch (_) { return []; } }
      const ls = loaded[c.id];
      return [
        ...ls.map((l) => ({ t: `${unit(l)} ${l.n}: ${l.title}`, s: tag + l.chapters, href: lecHref(l), g: `${courseName(c)}: ${c.unit.toLowerCase()}s` })),
        ...ls.flatMap((l) => l.exercises.map((e) => ({ t: e.title, s: `${tag}${unit(l)} ${l.n} · ${e.ch} · ${mastery(progress[key(l, e)]).name}`, href: lecHref(l, e.id), g: `${courseName(c)}: exercises` }))),
      ];
    }),
  ];
  let items = build();
  const wrap = document.createElement('div');
  wrap.id = 'palette'; wrap.className = 'palette';
  wrap.innerHTML = `<div class="palbox" role="dialog" aria-modal="true" aria-label="Search">
    <div class="palin"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
    <input id="palq" role="combobox" aria-label="Search all courses" aria-expanded="true" aria-autocomplete="list" aria-controls="pallist" placeholder="Search all courses, e.g. ${esc(course.find || 'NPV, bond, WACC')}" autocomplete="off"><span class="kbd">Esc</span></div>
    <div class="pallist" id="pallist" role="listbox" aria-label="Results" tabindex="-1"></div>
    <div class="palfoot"><span><span class="kbd">↑</span><span class="kbd">↓</span> move</span><span><span class="kbd">Enter ↵</span> open</span><span><span class="kbd">?</span> all shortcuts</span></div></div>`;
  document.body.appendChild(wrap);
  const q = wrap.querySelector('#palq'), list = wrap.querySelector('#pallist');
  let shown = [], idx = 0;
  const norm = (x) => x.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, ''), text = (it) => norm(`${it.t} ${it.s} ${it.w || ''}`); // NFKD: "r2" finds R². w = more words, not shown
  const draw = () => {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    shown = items.filter((it) => { const hay = text(it); return words.every((w) => hay.includes(w)); });
    // inside each group, hits at the start of a word come first: "ave" is AVE before "have"
    const groups = [...new Set(shown.map((it) => it.g))], late = (it) => (words.every((w) => ` ${text(it).replace(/[^a-z0-9]+/g, ' ')}`.includes(` ${w}`)) ? 0 : 1);
    if (words.length) shown = shown.map((it) => [groups.indexOf(it.g), late(it), it]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
    shown = shown.slice(0, 40);
    idx = Math.min(idx, Math.max(0, shown.length - 1));
    let g = '';
    list.innerHTML = shown.length ? shown.map((it, i) => `${it.g !== g ? `<div class="palg" role="presentation">${(g = it.g)}</div>` : ''}<a class="palitem ${i === idx ? 'on' : ''}" id="pal${i}" role="option" aria-selected="${i === idx}" tabindex="-1" data-i="${i}" ${it.href ? `href="${it.href}"` : 'href="#"'}><b>${esc(it.t)}</b><span>${esc(it.s)}</span></a>`).join('') : `<p class="muted small" style="padding:12px 16px">${waiting ? 'Still loading the courses…' : 'Nothing found. Try another word.'}</p>`;
    if (shown.length) q.setAttribute('aria-activedescendant', `pal${idx}`); else q.removeAttribute('aria-activedescendant');
    list.querySelector('.palitem.on')?.scrollIntoView({ block: 'nearest' });
  };
  const close = (back) => { wrap.remove(); if (back) was?.focus?.({ preventScroll: true }); };
  const go = (i) => { const it = shown[i]; if (!it) return; close(); if (it.act) it.act(); else location.hash = it.href; };
  q.addEventListener('input', () => { idx = 0; draw(); });
  q.addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowDown') { idx = Math.min(idx + 1, shown.length - 1); draw(); ev.preventDefault(); }
    else if (ev.key === 'ArrowUp') { idx = Math.max(idx - 1, 0); draw(); ev.preventDefault(); }
    else if (ev.key === 'Enter') { go(idx); ev.preventDefault(); }
  });
  // the arrow keys walk through the results; Tab stays in the window, Esc closes it from everywhere
  wrap.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); close(true); } else if (ev.key === 'Tab') { ev.preventDefault(); q.focus(); } });
  list.addEventListener('click', (ev) => { const a = ev.target.closest('.palitem'); if (a) { ev.preventDefault(); go(+a.dataset.i); } });
  wrap.addEventListener('mousedown', (ev) => { if (ev.target === wrap) close(); });
  draw(); q.focus();
  live.filter((c) => !loaded[c.id]).forEach((c) => loadCourse(c).catch(() => {}).then(() => { waiting--; if (!wrap.isConnected) return; const on = shown[idx]?.t + shown[idx]?.s; items = build(); draw(); const at = shown.findIndex((x) => x.t + x.s === on); if (idx && at >= 0) { idx = at; draw(); } }));
}

// ----- shortcuts -----
const SHORTCUTS = [
  ['Ctrl K  or  /', 'Search exercises and lectures'],
  ['Enter', 'Check your answer, then go on'],
  ['H', 'Open the next hint'],
  ['N', 'New numbers or a new question'],
  ['S', 'Show the solution'],
  ['F', 'Formulas side panel'],
  ['[  and  ]', 'Previous / next exercise'],
  ['R', 'Surprise me: a random exercise'],
  ['D', 'Switch light / dark'],
  ['?', 'This list'],
];
function showShortcuts() {
  const d = document.getElementById('kbdDlg') || document.body.appendChild(Object.assign(document.createElement('dialog'), { id: 'kbdDlg', className: 'smalldlg' }));
  d.innerHTML = `<div class="dlghead"><b>Keyboard shortcuts</b><button class="btn small ghost" data-x="close">Close</button></div>
    <div class="kbdlist">${(course.page && placeOf(location.hash) ? [...SHORTCUTS.filter(([k]) => !/^R/.test(k)), ['Shift  N', 'New question, when N gives new numbers'], ['1  to  5', 'Pick an answer']] : SHORTCUTS).map(([k, t]) => `<div><span>${k.split('  ').map((x) => /^(or|and|to)$/.test(x.trim()) ? `<i>${x.trim()}</i>` : `<span class="kbd">${x.trim()}</span>`).join(' ')}</span><span>${t}</span></div>`).join('')}</div>
    <p class="muted small">Letter shortcuts work when you are not typing in a box.</p>`;
  d.querySelector('[data-x="close"]').onclick = () => d.close();
  if (!d.open) d.showModal();
}
const typing = (el) => el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable);
// page-specific actions, set by the exercise page
let pageKeys = {};
const modalOpen = () => { try { return !!document.querySelector('dialog[open]:modal'); } catch (_) { return [...document.querySelectorAll('dialog[open]')].some((d) => !d.classList.contains('drawer')); } };
document.addEventListener('keydown', (ev) => {
  if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); openSearch(); return; }
  if (ev.ctrlKey || ev.metaKey || ev.altKey || typing(ev.target) || modalOpen() || document.getElementById('palette')) return;
  const k = ev.key;
  if (k === '/') { ev.preventDefault(); openSearch(); }
  else if (k === '?') showShortcuts();
  else if ((k === 'r' || k === 'R') && placeOf(location.hash) && !course.page && !app.querySelector('#quitBtn, #quitExam')) // not in the middle of a test or an exam
    loadCourse().then(() => openForReview(surprise()), () => {});
  else if (k === 'd' || k === 'D') document.getElementById('themeBtn')?.click();
  else if (pageKeys[k.toLowerCase()] || pageKeys[k]) { ev.preventDefault(); (pageKeys[k] || pageKeys[k.toLowerCase()])(); }
});

// ----- formulas as a side panel (the spreadsheet stays usable) -----
function wireFormulas(l) {
  const dlg = document.getElementById('recapDlg');
  drawerSplit(); dlg.classList.add('drawer');
  const toggle = (quiet) => { if (dlg.open) dlg.close(); else { const was = document.activeElement; dlg.show(); dlg.scrollTop = 0; if (quiet !== true) document.getElementById('closeDlg').focus({ preventScroll: true }); else if (was && was !== document.body) was.focus({ preventScroll: true }); else document.activeElement?.blur(); document.body.classList.add('drawer-open'); } };
  dlg.addEventListener('close', () => { if (!dlg.open) document.body.classList.remove('drawer-open'); }); // (this comes a moment later: it may be open again)
  dlg.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') dlg.close(); });
  document.getElementById('recapBtn').onclick = toggle;
  document.getElementById('closeDlg').onclick = () => dlg.close();
  return toggle;
}

// ----- settings: daily goal, backup and restore, reset -----
const STORE_KEYS = ['rfl-progress-v1', 'rfl-state-v1', 'rfl-tests-v1', 'rfl-exam-v1', 'rfl-activity-v1', 'rfl-theme', 'rfl-lb-v1', 'rfl-notes-v1', 'rfl-done-v1', ...COURSES.flatMap((c) => c.storeKeys || [])];
function openSettings() {
  const d = document.getElementById('setDlg') || document.body.appendChild(Object.assign(document.createElement('dialog'), { id: 'setDlg', className: 'smalldlg' }));
  const g = GOAL();
  d.innerHTML = `<div class="dlghead"><b>Settings</b><button class="btn small ghost" data-x="close">Close</button></div>
    <h3>Daily goal</h3>
    <p class="muted small">How many exercises do you want to solve each day?</p>
    <div class="seg">${[1, 3, 5, 10].map((n) => `<button class="${n === g ? 'on' : ''}" data-goal="${n}">${n}<span>${n === 1 ? 'Casual' : n === 3 ? 'Regular' : n === 5 ? 'Serious' : 'Exam week'}</span></button>`).join('')}</div>
    <h3>Theme</h3>
    <div class="checkrow" style="margin-top:0"><button class="btn ghost" data-x="theme">Switch light / dark</button></div>
    <h3>Your progress</h3>
    <p class="muted small">Progress and your notes live in this browser only. Save a backup file to move it to another computer or phone, then load it there.</p>
    <div class="checkrow"><button class="btn ghost" data-x="export">↓ Save backup</button><label class="btn ghost">↑ Load backup<input type="file" accept=".json,application/json" hidden data-x="import"></label><button class="btn ghost danger" data-x="reset">Reset everything</button></div>
    ${lbEnabled() ? '<p class="muted small">Reset does not touch the leaderboard. To leave it, use <b>Remove me</b> below.</p>' : ''}
    ${lbSettingsHTML()}
    <h3>Privacy</h3>
    <p class="muted small">No account, no cookies, no tracking. <a href="#/privacy" data-x="close">Read the privacy note</a>.</p>
    <h3>Shortcuts</h3>
    <p class="muted small">Press <span class="kbd">?</span> anywhere to see all keyboard shortcuts, and <span class="kbd">Ctrl K</span> to search.</p>`;
  d.onclick = (ev) => {
    const b = ev.target.closest('[data-goal],[data-x]');
    if (!b) return;
    if (b.dataset.goal) { activity.goal = +b.dataset.goal; save(AKEY, activity); updateTopbar(); openSettings(); if (location.hash === course.home) route(); toast(`Daily goal set to <b>${b.dataset.goal}</b> exercise${b.dataset.goal === '1' ? '' : 's'}.`); }
    else if (b.dataset.x === 'close') d.close();
    else if (b.dataset.x === 'lbremove') return;
    else if (b.dataset.x === 'theme') document.getElementById('themeBtn')?.click();
    else if (b.dataset.x === 'export') {
      const data = { app: 'study-greenhouse', version: 1, saved: new Date().toISOString(), data: Object.fromEntries(STORE_KEYS.map((k) => [k, savedText(k)])) };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
      a.download = `study-greenhouse-backup-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    } else if (b.dataset.x === 'reset') {
      if (!window.confirm('Delete all your progress, notes, tests, exams and streak in this browser? This cannot be undone. Save a backup first if you might want it back.')) return;
      stopSaving();
      STORE_KEYS.filter((k) => k !== 'rfl-theme' && k !== 'rfl-lb-v1').forEach((k) => localStorage.removeItem(k));
      try { indexedDB.deleteDatabase('rfl-pics'); } catch (_) {} // pictures on the sheets
      location.hash = '#/'; setTimeout(() => location.reload(), 150);
    }
  };
  d.querySelector('[data-x="import"]').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!['study-greenhouse', 'ruc-finance-lab'].includes(j.app) || !j.data) throw new Error('not ours');
      if (!window.confirm(`Load the backup from ${new Date(j.saved).toLocaleString('en-GB')}? It replaces the progress in this browser.`)) return;
      // only our own keys, and only values of the right shape, are taken from the file
      const okValue = (k, v) => typeof v === 'string' && v.length < 5e6 && (k === 'rfl-theme' ? ['light', 'dark'].includes(v) : (() => { const o = JSON.parse(v); return o && typeof o === 'object' && !Array.isArray(o); })());
      const entries = Object.entries(j.data).filter(([k]) => STORE_KEYS.includes(k));
      entries.forEach(([k, v]) => { if (v != null && !okValue(k, v)) throw new Error('bad value'); });
      stopSaving(); // the open page must not write its old work over the backup
      // a file saved before the site had several courses knows nothing about the new ones: their work in this browser stays
      if (!('rfl-ima-v1' in j.data)) entries.forEach((en) => {
        if (!['rfl-progress-v1', 'rfl-state-v1', 'rfl-tests-v1', 'rfl-notes-v1', 'rfl-done-v1'].includes(en[0])) return;
        const mine = Object.entries(load(en[0])).filter(([k]) => COURSES.some((c) => c.id !== 'finance' && c.store?.test(`${k}/`)));
        if (mine.length) en[1] = JSON.stringify({ ...JSON.parse(en[1] || '{}'), ...Object.fromEntries(mine) });
      });
      // an empty leaderboard entry in the file never deletes yours: without its code you could not leave the board or use your name again
      entries.forEach(([k, v]) => { if (v != null) localStorage.setItem(k, v); else if (k !== 'rfl-lb-v1') localStorage.removeItem(k); });
      location.reload();
    } catch (_) { stopSaving(false); window.alert('That file is not a backup from this site.'); }
  };
  wireLbSettings(d, { rerender: openSettings, toast, after: () => { if (/^#\/leaderboard/.test(location.hash)) route(); } });
  if (!d.open) d.showModal();
}

// ---------- router ----------
// what a course with its own pages (courses.js, kind B) gets from the site
const courseCtx = (c) => ({
  course: c, setTitle, setLast, toast, celebrate, openReport, reportButton, ring, esc, pageKeys, reduceMotion, feedbackBar, setFeedback,
  wireFormulas, startFormulas, // the formulas panel on the right (dialog #recapDlg, button #recapBtn)
  notesHTML, wireNotes, toastUndo: undoable, download: downloadOne, // My notes, New numbers with Undo and the Excel download work the same in every course
  recordSolve, // counts one solved task for the streak, the daily goal and the leaderboard; true when it completes the daily goal
  home: { todayPanel, examCard, galleryHTML, boardHTML, GALLERY, EXAMICON, wire: wireHomeMotion }, // the course home looks and scrolls the same in every course
  isCurrent: () => placeOf(location.hash)?.course === c,
});
// the tab in the top bar an address belongs to
function tabOf(hash) {
  const p = (hash || '').replace(/^#\/?/, '').split('/')[0], at = placeOf(hash);
  if (p === 'leaderboard' || p === 'privacy') return p;
  return at?.course.exam && (hash === at.course.exam || hash.startsWith(at.course.exam + '/')) ? 'exam' : 'learn';
}
// An error while drawing a page is a mistake in the site or in the saved data, not in the internet: say so, with a way out.
function crashed(e) {
  console.error(e);
  const inCourse = placeOf(location.hash) && location.hash !== course.home;
  app.innerHTML = `<p>Sorry, this page could not open. Reload the page to try again.</p><p><a class="btn ghost" href="${inCourse ? course.home : '#/'}">Back to ${inCourse ? esc(courseName()) : 'the start page'}</a></p>`;
}
const LATER = 'later'; // drawPage() returns this when the page itself comes a moment later, after its files
function route() { try { return drawPage(); } catch (e) { crashed(e); } }
function drawPage() {
  if (reviewHash !== location.hash) reviewHash = ''; // the student went somewhere else in the meantime
  openKey = openTest = null;
  undoToast?.close(); undoToast = null; // the Undo of the page before would cover buttons of this one
  if (!/^#\/(l|bada)\/\d+\/(?!test$)/.test(location.hash)) round = null; // a round lasts from exercise to exercise
  document.body.classList.remove('hasbar');
  document.documentElement.classList.remove('workview'); app.style.removeProperty('--workh'); app.style.removeProperty('--lw');
  document.onkeydown = null;
  pageKeys = {};
  document.body.classList.remove('drawer-open');
  document.getElementById('palette')?.remove();
  updateTopbar();
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const at = placeOf(location.hash);
  if (at) { useCourse(at.course); chosen = true; }
  document.documentElement.dataset.course = at ? at.course.id : '';
  // the footer links to the plain list of all exercises (folder with the name of the course): of this course, or of all on the start page
  const footAll = document.getElementById('footAll');
  if (footAll) footAll.innerHTML = COURSES.filter((c) => c.status === 'live' && (!at || c === at.course)).map((c) => `<a href="${c.id}/">${esc(courseName(c))}</a>`).join(' · ');
  // the greenhouse is bright while browsing and calms down while you work on an exercise, a test or the exam
  document.documentElement.classList.toggle('gh-calm', !!at && ((at.page === 'lecture' && !!at.rest[1]) || at.page === 'exam' || (at.page === 'own' && !!loaded[at.course.id]?.calm?.(at.rest))));
  syncCritters();
  // the Learn and Mock exam tabs belong to the course you are in (or were in last)
  const tabs = document.querySelectorAll('.nav a'), tab = tabOf(location.hash);
  tabs.forEach((a) => {
    if (a.dataset.nav === 'learn') a.setAttribute('href', chosen ? course.home : '#/');
    if (a.dataset.nav === 'exam') { a.hidden = !course.exam || !chosen; if (course.exam) a.setAttribute('href', course.exam); }
    a.classList.toggle('on', a.dataset.nav === tab);
  });
  if (at && !loaded[at.course.id]) {
    // the course is still on its way (first visit straight into it): draw the page as soon as it arrives
    const want = location.hash;
    const slow = setTimeout(() => { if (!loaded[at.course.id] && location.hash === want) app.innerHTML = '<p class="muted">Loading the course…</p>'; }, 500);
    loadCourse(at.course).then(() => { clearTimeout(slow); if (location.hash === want) { if (route() !== LATER) toSpot(); moveNavPill(false); } },
      () => { clearTimeout(slow); if (location.hash === want) app.innerHTML = '<p>Sorry, the course could not load. Check your internet and reload the page.</p>'; });
    return LATER;
  }
  // a course with its own pages draws everything under its home address
  if (at?.page === 'own') return loaded[at.course.id].render(app, at.rest, courseCtx(at.course));
  if (at?.page === 'lecture') {
    const l = LECTURES.find((x) => String(x.n) === at.rest[0] && x.exercises), sub = at.rest[1];
    if (at.rest[0] === 'mix' && sub === 'test') return renderTest(mixLec());
    if (l) {
      if (sub === 'test') return renderTest(l);
      const e = sub && l.exercises.find((x) => x.id === sub);
      if (e) return renderExercise(l, e);
      return renderLecture(l);
    }
  }
  if (at?.page === 'exam') {
    const want = location.hash;
    const study = at.rest[0] === 'study';
    if (!lazyDone.exam) app.innerHTML = `<p>Loading the ${study ? 'study' : 'mock'} exam…</p>`;
    const recaps = Object.fromEntries(LECTURES.map((l) => [l.n, l.recap]));
    lazy('exam').then(({ renderExam }) => { if (location.hash === want) try { renderExam(app, { gradeOne, setTitle, toast, study, recaps, notesHTML, wireNotes, practiseNext }); toSpot(); } catch (e) { crashed(e); } },
      () => { if (location.hash === want) app.innerHTML = '<p>Sorry, the mock exam could not load. Check your internet and reload the page.</p>'; });
    return LATER;
  }
  if (parts[0] === 'leaderboard') return renderLeaderboard(app, { setTitle, toast, openSettings });
  if (parts[0] === 'privacy') return renderPrivacy(app, { setTitle });
  if (at && at.course.id !== 'finance' && at.page !== 'home') { location.replace(at.course.home); return; } // an old or mistyped link inside a course
  if (at) return renderHome();
  renderCourses();
}
// light / dark theme (follows the system until the student picks one)
document.getElementById('searchBtn')?.addEventListener('click', openSearch);
document.getElementById('setBtn')?.addEventListener('click', openSettings);
document.getElementById('topstats')?.addEventListener('click', (ev) => { if (ev.target.closest('.goalchip')) openSettings(); });
// pause / play all movement (falling leaves, animals, page slides, scroll effects); the choice is remembered
function syncMotionBtn() {
  const b = document.getElementById('motionBtn'); if (!b) return;
  const off = document.documentElement.classList.contains('nomotion');
  b.setAttribute('aria-pressed', off ? 'true' : 'false');
  b.title = off ? 'Animations are off. Click to turn them on' : 'Stop all animations';
  b.setAttribute('aria-label', b.title);
}
document.getElementById('motionBtn')?.addEventListener('click', () => {
  const off = !document.documentElement.classList.contains('nomotion');
  document.documentElement.classList.toggle('nomotion', off);
  try { localStorage.setItem('rfl-motion', off ? 'off' : 'on'); } catch (_) {}
  syncMotionBtn();
  toast(off ? 'Animations are off' : 'Animations are on');
  // no page reload: the animals glide to a stop or start again, and the home page effects follow the switch
  syncCritters();
  const still = reduceMotion() || !('IntersectionObserver' in window);
  document.documentElement.classList.toggle('still', still);
  homeFx.on = !still && !!homeFx.hero?.isConnected;
  if (still) app.querySelectorAll('.reveal').forEach((e) => e.classList.add('in')); else if (homeFx.on) homeTick();
});
syncMotionBtn();
const PET_SKIP = 'a,button,input,textarea,select,label,summary,dialog,[contenteditable],.card,.topbar,.fbbar,table,p,h1,h2,h3,h4,li,img,svg:not(.gh-critters)';
// always on (Filip): a click on an animal in the background makes it react
const petOn = () => true;
const petTarget = (ev) => (petOn() && !ev.target.closest?.(PET_SKIP) ? animalAt(ev.clientX, ev.clientY) : null);
let petHoverQ = false;
document.addEventListener('pointermove', (ev) => {
  if (!petOn() || petHoverQ) return;
  petHoverQ = true;
  requestAnimationFrame(() => { petHoverQ = false; document.documentElement.classList.toggle('ghpet-hover', !!petTarget(ev) && animalsMoving()); });
}, { passive: true });
// a double or triple click on an animal must not select the page text next to it (that opened Google Translate's
// pop-up in Filip's Chrome), so a press on an animal never starts a text selection
document.addEventListener('mousedown', (ev) => { if (ev.button === 0 && petTarget(ev)) ev.preventDefault(); });
// quick double or triple clicks (on buttons, labels, headings, the greenhouse around the page...) must not select
// text either: Chrome then shows Google Translate's pop-up (Filip). A double or triple click only selects words in
// the text people read and copy: the problem, answers boxes, hints, solutions, notes, formulas and the spreadsheet.
// Selecting by dragging still works everywhere.
const READ_TEXT = 'input,textarea,select,[contenteditable],table.grid,.problem,.fb,.hints,.solution,.notes,.recapbody,.examsol,.model,.qt,.revwhy,.vfb,.vhints,.prose,code';
document.addEventListener('mousedown', (ev) => {
  if (ev.button !== 0 || ev.detail < 2) return;
  const t = ev.target.nodeType === 1 ? ev.target : ev.target.parentElement;
  if (!t?.closest?.(READ_TEXT)) ev.preventDefault();
});
// the same while the pointer is swollen from a bee sting: no text selection anywhere until it is over (CSS does the
// rest; this also catches browsers that start a word selection on a double click anyway)
document.addEventListener('selectstart', (ev) => { if (document.documentElement.classList.contains('gh-nosel') && !ev.target.closest?.('input,textarea')) ev.preventDefault(); });
document.addEventListener('click', (ev) => {
  const el = petTarget(ev); if (!el) return;
  if (document.documentElement.classList.contains('nomotion')) { toast('Turn the animations on (▶) to play with the animals.'); return; }
  playWithAnimal(el, ev.clientX, ev.clientY, ev.pointerType === 'touch');
});
document.getElementById('themeBtn')?.addEventListener('click', () => {
  const root = document.documentElement;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = dark ? 'light' : 'dark';
  try { localStorage.setItem('rfl-theme', root.dataset.theme); } catch (_) {}
});
// ---------- Apple-style motion: pages slide in the direction you move, a pill slides under the active tab ----------
// motion is off when the system asks for it, or when the student pressed the pause button in the top bar
const reduceMotion = () => document.documentElement.classList.contains('nomotion') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const TAB_ORDER = { learn: 0, exam: 1, leaderboard: 2, privacy: 3 };
// depth: start page 0, a course home 1, a lecture 2, an exercise 3 (pages slide forward as you go deeper)
function place(hash) {
  const at = placeOf(hash);
  const depth = !at ? (/^#\/\w/.test(hash || '') ? 1 : 0) : at.page === 'home' || at.page === 'exam' ? 1 : 1 + Math.min(2, at.rest.length);
  return { tab: tabOf(hash), depth };
}
function moveNavPill(animate = true) {
  const nav = document.querySelector('.nav'); if (!nav) return;
  let pill = nav.querySelector('.navpill');
  if (!pill) { pill = document.createElement('span'); pill.className = 'navpill'; pill.setAttribute('aria-hidden', 'true'); nav.prepend(pill); }
  const on = nav.querySelector('a.on');
  if (!on) { pill.style.opacity = 0; return; }
  if (!animate) pill.style.transition = 'none';
  pill.style.opacity = 1;
  pill.style.width = on.offsetWidth + 'px';
  pill.style.transform = `translateX(${on.offsetLeft - 4}px)`;
  if (!animate) { pill.offsetWidth; pill.style.transition = ''; }
}
let lastHash = location.hash;
// Back and Forward return to the place on the page where you were. Every page in the history gets a number (history.state.n),
// and the scroll position is remembered per number, also over a reload. Links still open a page at its top.
const spots = (() => { try { return JSON.parse(sessionStorage.getItem('rfl-spots')) || {}; } catch (_) { return {}; } })();
let spot = +history.state?.n || 0, spotMax = Math.max(spot, ...Object.keys(spots).map(Number)), goingBack = false, wantY = 0;
try { wantY = +spots[spot] || 0; if (!history.state) { spot = ++spotMax; wantY = 0; } history.scrollRestoration = 'manual'; history.replaceState({ n: spot }, ''); } catch (_) {}
const keepSpot = () => { if (!wantY) spots[spot] = Math.round(window.scrollY); };
window.addEventListener('popstate', () => { // comes before hashchange (the old page is still there), for links as well as for Back and Forward
  keepSpot();
  const n = history.state?.n;
  if (n === undefined) { spot = ++spotMax; goingBack = false; delete spots[spot]; history.replaceState({ n: spot }, ''); }
  else { spot = n; goingBack = true; }
});
window.addEventListener('pagehide', () => { keepSpot(); try { sessionStorage.setItem('rfl-spots', JSON.stringify(spots)); } catch (_) {} });
// after a page is drawn: go to the remembered place. The mock exam and a course that is still loading are drawn a moment later.
let toTitle = false; // a click opened a new page: its title gets the focus once the page is drawn
function toSpot() { const y = wantY; wantY = 0; window.scrollTo(0, y); if (toTitle) focusTitle(); }
// Keyboard and screen reader go on from the title of the page, not from the top of the window again
function focusTitle() {
  toTitle = false;
  const now = document.activeElement, h1 = app.querySelector('h1');
  if (!h1 || modalOpen() || (now !== app && app.contains(now))) return; // the page has put the focus somewhere itself
  h1.tabIndex = -1; h1.focus({ preventScroll: true });
}
document.querySelector('.skip')?.addEventListener('click', (ev) => { ev.preventDefault(); focusTitle(); app.querySelector('h1')?.scrollIntoView({ block: 'center' }); });
function navigate() {
  // a click into the course before its files have arrived: wait for them, then slide to the page as usual
  if (!ready(location.hash)) { const want = location.hash; loadCourse(placeOf(want).course).then(() => { if (location.hash === want) navigate(); }, () => { if (location.hash === want) route(); }); return; }
  const a = place(lastHash), b = place(location.hash);
  lastHash = location.hash;
  const dir = b.tab !== a.tab ? (TAB_ORDER[b.tab] > TAB_ORDER[a.tab] ? 'fwd' : 'back') : b.depth > a.depth ? 'fwd' : b.depth < a.depth ? 'back' : 'same';
  document.documentElement.dataset.dir = dir;
  const run = () => { toTitle = true; wantY = goingBack ? spots[spot] || 0 : 0; goingBack = false; if (route() === LATER) window.scrollTo(0, 0); else toSpot(); moveNavPill(true); };
  if (reduceMotion()) return run();
  // Only the page content animates. The background, top bar and bottom bar stay still.
  // (document.startViewTransition snapshots the whole window, which made the background and top bar blink on every click.)
  // The old page stays on screen as a lifeless copy that slides out while the new page slides in.
  document.querySelectorAll('.pgghost').forEach((g) => g.remove());
  let ghost = null;
  try {
    const r = app.getBoundingClientRect();
    if (app.childElementCount && r.bottom > 0) {
      ghost = document.createElement('div'); ghost.className = 'pgghost out-' + dir; ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true;
      const inner = app.cloneNode(true); inner.removeAttribute('id'); inner.className = 'pgghost-in';
      inner.querySelectorAll('.fbbar, dialog, .confetti').forEach((e) => e.remove());
      inner.querySelectorAll('[id]').forEach((e) => { e.dataset.gid = e.id; }); // ids stay for styling; the copy sits after <main>, so getElementById still finds the live page
      inner.style.cssText = `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;margin:0;`;
      ghost.appendChild(inner);
    }
  } catch (_) { ghost = null; }
  run();
  if (ghost) { app.after(ghost); ghost.addEventListener('animationend', (ev) => { if (ev.target === ghost) ghost.remove(); }); setTimeout(() => ghost.remove(), 700); }
  app.classList.remove('enter-fwd', 'enter-back', 'enter-same'); void app.offsetWidth; app.classList.add('enter-' + dir);
  clearTimeout(navigate.t); navigate.t = setTimeout(() => app.classList.remove('enter-fwd', 'enter-back', 'enter-same'), 1000); // after the cards' own entrance would have ended
}
window.addEventListener('hashchange', navigate);
window.addEventListener('resize', () => moveNavPill(false));
document.fonts?.ready.then(() => moveNavPill(false));
// the top bar gets a hairline and soft shadow once the page scrolls under it
const topEl = document.querySelector('.top');
const onScroll = () => topEl?.classList.toggle('scrolled', window.scrollY > 4);
window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
// installable app with offline support
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
// a different greenhouse behind the page on every load (?scene=N shows layout N)
const sceneQ = new URLSearchParams(location.search).get('scene');
// tabs and links start in the course used last
if (activity.last) { const c = placeOf(activity.last.hash)?.course; if (c) { useCourse(c); chosen = true; } }
// The page itself is drawn first; the greenhouse follows one frame later, so the text shows a bit sooner.
if (route() !== LATER) toSpot();
moveNavPill(false);
requestAnimationFrame(() => { try { mountGreenhouse(document.getElementById('greenhouse'), sceneQ === null ? undefined : +sceneQ); } catch (e) { console.warn(e); } });
// When the browser is idle, fetch the parts that load on demand, so they open at once later and also work offline.
// The lectures come first (one click away), then the mock exam and the other extras.
// The little plants on cards and buttons are fetched too, so they are already there when the next page slides in.
const SPROUTS = ['cactus', 'calathea', 'fern', 'ivy', 'monstera', 'moss', 'snake', 'sprout', 'succulent', 'trail', 'vine-corner'];
// Only for courses this student uses: a Finance student need not download the other two courses (a third of a megabyte), nor have
// them checked again on every visit. On the start page all courses are one click away, so there they are all fetched.
const warmOthers = () => { const home = !placeOf(location.hash), used = lastBy(); COURSES.filter((c) => c.status === 'live' && (home || used[c.id])).forEach((c) => loadCourse(c).catch(() => {})); };
const warmUp = () => {
  SPROUTS.forEach((n) => { const im = new Image(); im.decoding = 'async'; im.src = `img/sprouts/${n}.svg`; });
  // the course you are in first, then the extras it uses, then the other courses
  const extras = () => Promise.all((course.page ? [] : Object.keys(LAZY).filter((k) => k !== 'exam' || course.id === 'finance')).map((k) => lazy(k).catch(() => {})));
  loadCourse().catch(() => {}).then(extras).then(() => {
    warmOthers();
    window.addEventListener('hashchange', () => { if (placeOf(location.hash)) loadCourse().then(extras, () => {}); else warmOthers(); });
  });
};
// Pointing at a link (mouse over it, finger down on it, or Tab onto it) starts loading that page's files right away,
// so they are usually there before the click is over, even if the background loading above has not finished yet.
const hint = (ev) => {
  const a = ev.target.closest?.('a[href^="#/"]'); if (!a) return;
  const to = a.getAttribute('href');
  const at = placeOf(to); if (at) loadCourse(at.course).catch(() => {});
  if (/^#\/exam/.test(to)) lazy('exam').catch(() => {});
};
['pointerover', 'touchstart', 'focusin'].forEach((t) => document.addEventListener(t, hint, { passive: true }));
if ('requestIdleCallback' in window) requestIdleCallback(warmUp, { timeout: 2000 }); else setTimeout(warmUp, 1000);
lbFlush(); // send points that were saved while offline
// js/boot.js brought the progress over from the old address: say so once.
try { if (sessionStorage.getItem('rfl-moved-toast')) { sessionStorage.removeItem('rfl-moved-toast'); setTimeout(() => toast(`${LEAF} Welcome to the new address! Your progress came with you.`, 5000), 600); } } catch (_) {}
window.APPOK = true; // the site has started (js/boot.js looks at this)
