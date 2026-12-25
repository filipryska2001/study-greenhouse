// The oral questions (#/ima/oral) and the round with a clock (#/ima/oral/run). page.js loads this file only on these addresses (api).
// Saved in S.oral (bank.js): box = { key: { box: 0 to 4, last } } with 0 = "Not yet", me = the facts of the own report.
// key = the place in UNITS[13].oral, so a new oral question goes to the END of that list. An own question has 100 + its number in OWN.
// Nothing here counts for solved, mastered or the daily goal.
import { S, save } from './bank.js'; // S changes when another tab saves, so it is always read from there
import { rng, newSeed } from '../core.js';
import { wireAsk, askOral } from '../askai.js';

const N = 5, MIN = 10, MINE = 3; // questions and minutes of a round, and at most so many about the own report
const ROUND = 'rfl-ima-oral'; // the open round, only in this browser tab: { ids, i, start, r: { key: 0 or 1 }, open, end }

// ---------- the questions on the own report ----------
// [group, [key, label, example, type]]. bank.js keeps only these keys. Type n = a whole number, x = a number
// The number pad of a phone has no minus and no "<", so the path and the p-value get the normal keyboard
const FIELDS = [
  ['Model', [['out', 'Outcome', 'loyalty'], ['driver', 'Most important driver', 'service'], ['med', 'Mediator', 'trust'], ['form', 'Formative construct', 'service']]],
  ['Data', [['n', 'Number of people', '212', 'n'], ['how', 'How did you find them?', 'social media']]],
  ['Results', [['item', 'Question with the lowest loading', 'loyal_4'], ['load', 'Its loading', '0.64', 'x'], ['htmt', 'Highest HTMT', '0.58', 'x'], ['r2', 'R² of the outcome', '0.31', 'x'], ['h', 'A hypothesis that is not supported', 'H4'], ['b', 'Its path (β)', '0.09', 'x'], ['p', 'Its p-value', '0.12', 'x'], ['nec', 'A necessary condition (NCA)', 'price fairness'], ['d', 'Its effect size d', '0.20', 'x']]],
];
const ALLF = FIELDS.flatMap((g) => g[1]), LIMIT = { load: [-1, 1], htmt: [0, 3], r2: [0, 1], b: [-3, 3], p: [0, 1], d: [0, 1] };
// "0,64", ".64", "-0.09", "p = 0.13" and "<0.001" are all fine. Gives the text to show and its value, or null
function number(t, k, whole) {
  let s = String(t).trim().replace(/^[a-zβ²]+\s*=\s*/i, '').replace(/^[-−–]\s*/, '-');
  if (k === 'p') s = s.replace(/^<\s*/, '');
  if (whole) { s = s.replace(/^(\d{1,3})(?:[.,\s]\d{3})+$/, (x) => x.replace(/\D/g, '')); return /^\d{1,7}$/.test(s) && +s > 0 ? { t: s, v: +s } : null; }
  s = s.replace(',', '.').replace(/^(-?)\./, '$10.'); const v = +s;
  return /^-?\d+(\.\d+)?$/.test(s) && v >= LIMIT[k][0] && v <= LIMIT[k][1] ? { t: s.replace('-', '−'), v } : null;
}
// [number (never change it), the fields it needs, when, the question, three points]. v = the values as numbers
const OWN = [
  [1, 'out driver', null, (m) => `Why do you think that ${m.driver} has an effect on ${m.out}?`, ['the theory or a study behind it', 'why this direction and not the other', 'what else could explain it']],
  [2, 'driver med out', null, (m) => `How does ${m.med} explain the link between ${m.driver} and ${m.out}?`, ['both paths of the way, and the indirect effect from bootstrapping', 'is the direct effect significant too: partial or full', 'one survey cannot show what came first']],
  [3, 'form', null, (m) => `Why is ${m.form} formative? What would change if it were reflective?`, ['the parts build it, and they do not have to move together', 'its own checks: redundancy analysis, VIF, weights', 'reliability and AVE are only for reflective constructs']],
  [4, 'n', null, (m) => `You have ${m.n} people. How do you know that this is enough?`, ['the smallest path you wanted to find', 'the inverse square root method and its result', 'more people cannot repair a sample that is not random']],
  [5, 'how', null, (m) => `You found your people like this: ${m.how}. Who is missing?`, ['which people could not answer', 'what this can change in the result', 'for whom your results count']],
  [6, 'item load', (v) => v.load >= 0.4 && v.load < 0.708, (m) => `The question ${m.item} has a loading of ${m.load}. Why is it still in the model?`, ['the limits 0.708 and 0.40', 'reliability and AVE with it and without it', 'what part of the meaning would get lost']],
  [7, 'item load', (v) => v.load < 0.4, (m) => `The question ${m.item} has a loading of only ${m.load}. What did you do with it?`, ['the rule: below 0.40 a reflective question goes out', 'what changed after that', 'what this says about the wording of the question']],
  [8, 'htmt', null, (m) => `Your highest HTMT is ${m.htmt}. What does it tell you?`, ['the limit you chose, 0.85 or 0.90, and why', 'the interval from bootstrapping', 'if it is too high: which two constructs are too much alike']],
  [9, 'out r2', null, (m) => `The R² of ${m.out} is ${m.r2}. Is this good?`, ['say it as percent explained', 'compare it with similar studies', 'a high R² does not prove that the model is right']],
  [10, 'h b p', (v) => v.p >= 0.05, (m) => `${m.h} is not supported (β = ${m.b}, p = ${m.p}). Why?`, ['what you expected', 'two possible reasons: no effect, or a small effect and too few people', '“not supported” does not prove that there is no effect']],
  [11, 'nec d', (v) => v.d >= 0.1, (m) => `${m.nec} is a necessary condition (d = ${m.d}). What does this mean for a manager?`, ['without enough of it a high outcome is not possible', 'the minimum level from the bottleneck table', 'more than this level is not needed to make the high outcome possible']],
  [12, 'nec d', (v) => v.d < 0.1, (m) => `The d of ${m.nec} is only ${m.d}. Can you still call it necessary?`, ['the limit is 0.1, and your d is below it', 'a small p-value alone is not enough', 'say it openly: the effect is too small to call it necessary']],
  [13, 'out driver', null, (m) => `A manager reads only one page of your report. What do you say about ${m.driver} and ${m.out}?`, ['one clear piece of advice', 'the number behind it', 'how sure you are']],
];
const mine = () => (S.oral ||= { box: {}, me: {} }).me, boxes = () => (mine(), S.oral.box);
// the own questions whose fields are filled in. All typed text is escaped here, in one place
function ownList(esc) {
  const v = {}, m = {};
  ALLF.forEach(([k, , , type]) => { const t = String(mine()[k] || '').trim(); if (!t) return; if (!type) m[k] = `<b>${esc(t)}</b>`; else { const x = number(t, k, type === 'n'); if (x) { m[k] = esc(x.t); v[k] = x.v; } } });
  return OWN.filter(([, need, when]) => need.split(' ').every((k) => m[k]) && (!when || when(v))).map(([no, , , ask, points]) => ({ k: String(100 + no), q: ask(m).replace(/^(<b>)?([a-z])/, (_, a = '', c) => a + c.toUpperCase()), points }));
}
// what a field says when its number gives no question
function note(k, type, ex) {
  const t = String(mine()[k] || '').trim(), x = t && type && number(t, k, type === 'n');
  if (!t || !type) return '';
  if (!x) return `Type a number, for example ${ex}.`;
  if (k === 'load' && x.v >= 0.708) return 'This is 0.708 or higher, so it is fine. There is nothing to defend.';
  if (k === 'p' && x.v < 0.05) return 'This p is below 0.05. Check it: is the hypothesis really not supported?';
  return '';
}

const chip = (k) => { const b = boxes()[k]; return b ? `<span class="lvchip lv${b.box ? 2 : 1}">${b.box ? 'I could say it' : 'Not yet'}</span>` : ''; };
const answer = (x) => (x.points ? `<p><b>A good answer has:</b></p><ul>${x.points.map((p) => `<li>${p}</li>`).join('')}</ul>` : `<p>${x.a}</p>`);
const row = (x, i, open = false) => `<details class="panel imaoral" data-q="${x.k}" ${open ? 'open' : ''}><summary><span class="exnum" aria-hidden="true">${i + 1}</span><span>${x.q}</span>${chip(x.k)}</summary>${answer(x)}<div class="oralask"></div></details>`;
// "Ask AI" comes under a question when it is opened. all() = the questions with their answers
const askRows = (ctx, page, all) => page.addEventListener('toggle', (ev) => {
  const el = ev.target.open && ev.target.dataset.q && ev.target.querySelector('.oralask'), x = el && !el.childElementCount && all().find((y) => y.k === ev.target.dataset.q);
  if (x) wireAsk(el, () => askOral(x.q, answer(x)), ctx.toast, 'question');
}, true);
const load = () => { try { const R = JSON.parse(sessionStorage.getItem(ROUND)); return R && Array.isArray(R.ids) && R.ids.length && R.start > 0 && R.r && typeof R.r === 'object' ? { ...R, i: Math.max(0, Math.trunc(+R.i) || 0) } : null; } catch (_) { return null; } };
const keep = (R) => { try { sessionStorage.setItem(ROUND, JSON.stringify(R)); } catch (_) { /* then a reload ends the round */ } };
const left = (R) => Math.max(0, Math.min(MIN * 60000, R.start + MIN * 60000 - Date.now()));
const mmss = (ms) => { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function oralPage(api) {
  const list = api.UNITS[13].oral.map(([q, a], i) => ({ k: String(i), q, a }));
  if (api.rest[1] === 'run') { const R = load(); return R ? round(api, list, R) : location.replace('#/ima/oral'); }
  start(api, list);
}

// a new round: first "Not yet", then the ones never tried, then the rest. By chance inside each group, never one twice
function newRound(api, list) {
  const r = rng(newSeed()), rank = (x) => { const b = boxes()[x.k]; return !b ? 1 : b.box ? 1 + b.box : 0; };
  const own = r.shuffle(ownList(api.ctx.esc)).sort((a, b) => rank(a) - rank(b)).slice(0, MINE), rest = r.shuffle(list).sort((a, b) => rank(a) - rank(b)).slice(0, N - own.length);
  keep({ ids: r.shuffle([...own, ...rest]).map((x) => x.k), i: 0, start: Date.now(), r: {} });
  if (location.hash === '#/ima/oral/run') { round(api, list, load()); window.scrollTo(0, 0); } else location.hash = '#/ima/oral/run';
}

// ---------- start page: the round, the own report, all questions ----------
function start(api, list) {
  const { app, ctx, crumbs, uLink, UNITS } = api, $ = (s) => app.querySelector(s), R = load(), going = R && !R.end && left(R) > 0;
  ctx.setTitle('Oral questions');
  app.innerHTML = `${crumbs(uLink(UNITS[13]), 'Oral questions')}<div class="imalesson"><h1>Oral questions</h1>
    <p class="lead">Say your answer out loud, for about one minute. Then compare it with the model answer.</p>
    <div class="imatabs">${going ? `<a class="btn primary" href="#/ima/oral/run">Go on: question ${Math.min(R.i + 1, R.ids.length)} of ${R.ids.length} →</a>` : ''}<button type="button" class="btn ${going ? 'ghost' : 'primary'}" id="go">${going ? 'Start again' : 'Practise like the exam →'}</button></div>
    <p class="muted small">${N} questions, ${MIN} minutes on the clock.</p>
    <details class="panel imaall imaown" id="own"><summary>Questions on my own report</summary>
      <p class="muted">Fill in what you know. Every field may stay empty. It is saved only in this browser and in your backup file. Please write no names of people or firms.</p>
      ${FIELDS.map(([g, l]) => `<fieldset><legend>${g}</legend>${l.map(([k, label, ex, type]) => `<div class="imaf1"><label for="me-${k}">${label}</label><input id="me-${k}" data-k="${k}" maxlength="40" autocomplete="off" ${type && k !== 'b' && k !== 'p' ? 'inputmode="decimal"' : ''} placeholder="e.g. ${ex}" aria-describedby="no-${k}" value="${ctx.esc(mine()[k] || '')}"><span class="small" id="no-${k}" role="status"></span></div>`).join('')}</fieldset>`).join('')}
      <p><button type="button" class="btn small ghost" id="del">Delete my answers</button></p>
      <p id="count" role="status"></p><div id="mine"></div></details>
    <h2>All questions</h2><p class="muted">Try this order: what you did, why you did it, and what the weak point is. These questions are our own guesses, not from the teacher.</p>
    ${list.map((x, i) => row(x, i)).join('')}</div>`;
  const inputs = [...app.querySelectorAll('[data-k]')], field = (k) => ALLF.find((x) => x[0] === k);
  let had = '';
  const draw = () => {
    const l = ownList(ctx.esc), any = inputs.some((x) => x.value.trim()), n = l.length, t = n ? `You have <b>${n} own question${n > 1 ? 's' : ''}</b>. ${n > MINE ? `Up to ${MINE}` : n > 1 ? 'They' : 'It'} will come in the next round.` : any ? 'No question yet. Fill in one more field.' : '';
    if ($('#count').innerHTML !== t) $('#count').innerHTML = t;
    const html = l.map((x, i) => row(x, i)).join(''); if (html !== had) { $('#mine').innerHTML = had = html; } // an open answer stays open as long as nothing changes
    $('#del').disabled = !any;
  };
  const say = (x) => { const [k, , ex, type] = field(x.dataset.k), t = note(k, type, ex); $(`#no-${k}`).textContent = t; x.toggleAttribute('aria-invalid', false); if (t.startsWith('Type')) x.setAttribute('aria-invalid', 'true'); };
  inputs.forEach((x) => {
    x.oninput = () => { const t = x.value.slice(0, 40); if (t.trim()) mine()[x.dataset.k] = t; else delete mine()[x.dataset.k]; save(); if ($(`#no-${x.dataset.k}`).textContent) say(x); draw(); };
    x.onchange = () => say(x); // the tip comes when the field is left, not in the middle of typing
    say(x);
  });
  $('#del').onclick = () => {
    const was = { ...mine() }, marks = Object.fromEntries(Object.entries(boxes()).filter(([k]) => +k >= 100)), put = (me) => { inputs.forEach((x) => { x.value = me[x.dataset.k] || ''; say(x); }); draw(); };
    S.oral.me = {}; Object.keys(marks).forEach((k) => { delete boxes()[k]; }); save(); put({}); inputs[0].focus();
    ctx.toastUndo('Your answers are deleted.', () => { mine(); S.oral.me = was; Object.assign(boxes(), marks); save(); if ($('#own')?.isConnected) put(was); });
  };
  $('#go').onclick = () => newRound(api, list);
  askRows(ctx, $('.imalesson'), () => [...list, ...ownList(ctx.esc)]);
  draw();
}

// ---------- the round ----------
function round(api, list, R) {
  const { app, ctx, crumbs } = api, $ = (s) => app.querySelector(s), all = [...list, ...ownList(ctx.esc)], of = (k) => all.find((x) => x.k === k);
  R.i -= R.ids.slice(0, R.i).filter((k) => !of(k)).length; R.ids = R.ids.filter(of); if (!R.ids.length) return location.replace('#/ima/oral'); // an own question whose fields are empty by now
  if (R.end || R.i >= R.ids.length) return done(api, list, R, of);
  const x = of(R.ids[R.i]), n = R.ids.length;
  ctx.setTitle('Oral practice'); document.body.classList.add('hasbar');
  app.innerHTML = `${crumbs('<a href="#/ima/oral">Oral questions</a>', 'Practice')}<div class="imalesson">
    <div class="imatop"><p class="eyebrow">Question ${R.i + 1} of ${n}</p><span class="examclock" id="oclk" role="timer" aria-label="Time left"></span></div>
    <p class="muted small" id="late" role="status"></p>
    <section class="panel imatext">${x.points ? '<span class="lvchip lv2">Your report</span>' : ''}<h1 class="imaoq" tabindex="-1">${x.q}</h1><p class="muted">Say it out loud: what you did, why, and the weak point.</p>
      <div id="ans" class="imaans" tabindex="-1" hidden>${x.points ? '' : '<p><b>Model answer</b></p>'}${answer(x)}<div id="askai"></div></div></section></div>
    ${ctx.feedbackBar('<button type="button" class="btn primary big" id="show">Show the model answer</button><button type="button" class="btn ghost big hidden" id="no">Not yet</button><button type="button" class="btn primary big hidden" id="yes">I could say it</button>')}`;
  wireAsk($('#askai'), () => askOral(x.q, answer(x)), ctx.toast, 'question'); // hidden together with the answer
  if (x.points) $('#show').textContent = 'Show the points';
  const key = (k) => `<span class="kbd">${k}</span>`, rate = (ok) => {
    const p = boxes()[x.k] ||= { box: 0, last: 0 }; p.box = ok ? Math.min(4, p.box + 1) : 0; p.last = Date.now(); save();
    R.r[x.k] = ok ? 1 : 0; R.i++; R.open = 0; if (R.i >= R.ids.length) R.end = Date.now(); keep(R);
    round(api, list, R); window.scrollTo(0, 0); $('h1').focus({ preventScroll: true });
  };
  const show = (focus = true) => {
    R.open = 1; keep(R); $('#ans').hidden = false; $('#show').classList.add('hidden'); $('#no').classList.remove('hidden'); $('#yes').classList.remove('hidden');
    ctx.setFeedback('', 'Could you say it?', `${key('1')} Not yet, ${key('2')} I could say it`);
    if (focus) { $('#ans').focus({ preventScroll: true }); $('#ans').scrollIntoView({ block: 'nearest', behavior: ctx.reduceMotion() ? 'auto' : 'smooth' }); }
  };
  ctx.setFeedback('', 'Say your answer first', `${key('Enter ↵')} shows ${x.points ? 'the points' : 'the model answer'}`);
  $('#show').onclick = () => show(); $('#no').onclick = () => rate(false); $('#yes').onclick = () => rate(true);
  if (R.open) show(false);
  document.onkeydown = (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || ev.repeat || document.querySelector('dialog[open],#palette') || ev.target.closest?.('input,textarea')) return;
    if (R.open) { if (ev.key === '1' || ev.key === '2') { ev.preventDefault(); rate(ev.key === '2'); } } else if ((ev.key === 'Enter' || ev.key === ' ') && !ev.target.closest?.('a,button,summary')) { ev.preventDefault(); show(); }
  };
  const box = $('#oclk'), tick = () => {
    if (!box.isConnected) return clearInterval(t);
    const ms = left(R); box.textContent = mmss(ms); box.classList.toggle('low', ms < 60000);
    if (!ms) { clearInterval(t); $('#late').textContent = `${MIN} minutes are over. The real oral would stop here. You can still finish.`; }
  }, t = setInterval(tick, 500);
  tick();
}

function done(api, list, R, of) {
  const { app, ctx, crumbs } = api, no = R.ids.filter((k) => R.r[k] === 0), good = R.ids.filter((k) => R.r[k] === 1).length, n = R.ids.length, took = Math.max(0, (R.end || Date.now()) - R.start);
  R.end ||= Date.now(); keep(R); document.onkeydown = null; document.body.classList.remove('hasbar'); ctx.setTitle('Oral practice');
  app.innerHTML = `${crumbs('<a href="#/ima/oral">Oral questions</a>', 'Practice')}<div class="imalesson"><section class="panel imatext"><h1 tabindex="-1">You could say ${good} of ${n}.</h1>
    <p>Time: ${mmss(took)}${took > MIN * 60000 ? `. The real oral has only ${MIN} minutes` : ''}.</p>
    <div class="checkrow"><button type="button" class="btn primary" id="go">${N} more questions</button><a class="btn ghost" href="#/ima/oral">Done</a></div></section>
    ${no.length ? `<h2>Not yet</h2><p class="muted">These come first next time. Read the answer, then say it again in your own words.</p>${no.map((k, i) => row(of(k), i)).join('')}` : ''}</div>`;
  app.querySelector('#go').onclick = () => newRound(api, list);
  askRows(ctx, app.querySelector('.imalesson'), () => R.ids.map(of));
}
