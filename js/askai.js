// "Ask AI": opens the student's own Claude or ChatGPT in a new tab, with the question, the answer and the solution filled in.
// This site talks to no AI itself: it only makes a link, so everybody uses their own account and their own limit.
// Shown only after an answer (or an opened solution), and in a mock exam only on the result page.
// The two addresses are not documented for the web. Tried on 25 December 2026: ChatGPT fills in a link of 7,000 characters, but an old
// text that was never sent stays in its box and wins. So the text is also copied (see wireAsk). That is the way out when a link stops working too.
import { esc, fmtAnswer } from './core.js';

export const AIS = [['Claude', 'https://claude.ai/new?q='], ['ChatGPT', 'https://chatgpt.com/?q=']];
const LINK_MAX = 7000; // characters of the finished link. A longer text is cut in the link; the copied text is always whole

// ---- our own HTML as plain text. Without the browser, so that tests/check.mjs can run it ----
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', thinsp: ' ', shy: '', times: '×', minus: '−' };
export function plainText(html) {
  return String(html ?? '')
    .replace(/<svg\b([^>]*)>[\s\S]*?<\/svg>/g, (_, at) => { const m = /aria-label="([^"]*)"/.exec(at); return `\n[Drawing${m ? `: ${m[1]}` : ''}]\n`; })
    .replace(/\s*\n\s*/g, ' ')
    .replace(/<sup>([\s\S]*?)<\/sup>/g, '^$1').replace(/<sub>([\s\S]*?)<\/sub>/g, '_$1')
    .replace(/<\/t[dh]>\s*<t[dh]\b[^>]*>/g, ' | ')
    .replace(/<li\b[^>]*>/g, '\n- ')
    .replace(/<br\s*\/?>|<\/?(p|div|tr|table|ul|ol|li|h\d|figure|figcaption)\b[^>]*>/g, '\n')
    .replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&(?:#(\d+)|(\w+));/g, (m, no, name) => (no ? String.fromCodePoint(+no) : NAMED[name] ?? m))
    .replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{2,}/g, '\n').trim();
}

// x = { course, title, question (HTML), answers: [{ label, mine, ok, right }], steps: [HTML or text], why (HTML), work (text) }
// ok: true, false, or null when nobody judged it (own words). right is left out when the student has it already.
export function askText(x) {
  const all = x.answers.every((a) => a.ok === true), one = x.answers.length === 1;
  const name = (a) => { const l = plainText(a.label); return one && !l ? '' : `- ${l}${/[?:.]$/.test(l) ? '' : ':'} `; };
  const said = x.answers.map((a) => `${name(a)}${String(a.mine ?? '').trim() || 'no answer yet'}${a.ok === true ? ' (right)' : a.ok === false && String(a.mine ?? '').trim() ? ' (wrong)' : ''}`);
  const right = x.answers.filter((a) => a.ok !== true && a.right).map((a) => `${name(a)}${plainText(a.right)}`);
  const steps = (x.steps || []).map(plainText).filter(Boolean);
  const parts = [
    `I am a student practising ${x.course}. Please help me understand this exercise${x.title ? `: ${plainText(x.title)}` : ''}`.replace(/([^?!.])$/, '$1.'),
    `QUESTION\n${plainText(x.question)}`,
    x.answers.length ? `MY ANSWER\n${said.join('\n')}` : '',
    x.model ? `MODEL ANSWER\n${plainText(x.model)}` : '',
    right.length ? `RIGHT ANSWER\n${right.join('\n')}` : '',
    steps.length ? `SOLUTION\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}` : '',
    x.why ? `WHY\n${plainText(x.why)}` : '',
    x.work ? `MY WORK\n${x.work.trim()}` : '',
  ].filter(Boolean);
  const wrong = x.answers.some((a) => a.ok === false && String(a.mine ?? '').trim()), own = x.answers.some((a) => a.ok === null && String(a.mine ?? '').trim());
  const end = x.end || `${all ? 'Explain in simple words why this solution works, step by step.'
    : wrong ? 'Explain in simple words where I went wrong and how to get to the right answer, step by step.'
      : own ? 'Tell me in simple words what is good and what is missing in my answer.'
        : 'Explain in simple words how to get to the right answer, step by step.'} Keep it short. Then ask me what is still unclear.`;
  return { parts, end, text: [...parts, end].join('\n\n') };
}

// The link must stay short enough for every browser and for the chat itself: first the student's own work is left out, then the end of the longest part
export function askLink(base, t) {
  const url = (parts) => base + encodeURIComponent([...parts, t.end].join('\n\n').replace(/\p{Surrogate}/gu, '')); // half an emoji would stop encodeURIComponent
  let parts = t.parts, u = url(parts);
  if (u.length > LINK_MAX) { parts = parts.filter((p) => !p.startsWith('MY WORK\n')); u = url(parts); }
  while (u.length > LINK_MAX) {
    const i = parts.reduce((a, p, k) => (p.length > parts[a].length ? k : a), 0), p = parts[i].replace(/ …$/, '');
    parts = parts.map((q, k) => (k === i ? `${Array.from(p).slice(0, Math.floor(p.length * 0.85)).join('')} …` : q)); u = url(parts);
  }
  return u;
}

// ---- Finance and Business Analytics: an exercise ex (js/lectures) as input for askText ----
// mine(a, i) = what the student gave, ok = [true, false, null]
const rightOf = (a) => (a.kind === 'choice' ? esc(a.options[a.value - 1]) : a.kind === 'talk' ? esc(a.model) : fmtAnswer(a.value, a.kind));
export const askExercise = (ex, { course, title, mine, ok = [], sheet = {} }) => ({
  course, title, question: ex.text + ex.answers.filter((a) => a.kind === 'choice').map((a) => `<p>${esc(a.label)}</p><ul>${a.options.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>`).join(''),
  answers: ex.answers.map((a, i) => ({ label: esc(a.label), mine: mine(a, i), ok: a.kind === 'talk' ? null : ok[i] ?? null, right: rightOf(a) })),
  steps: stepsText(ex.steps), work: cellsText(sheet),
});
export const stepsText = (steps) => (steps || []).map((s) => `${s.t}${s.x ? ` ${esc(s.x)}` : ''}${s.v ? ` = ${s.v}` : ''}`);
// the formulas in the spreadsheet: only these tell how the student worked. The numbers of the question stand in the question
export function cellsText(raw) {
  const f = Object.entries(raw || {}).filter(([c, v]) => /^[A-Z]\d+$/.test(c) && String(v).startsWith('='));
  if (!f.length) return '';
  const all = Object.entries(raw).filter(([c, v]) => /^[A-Z]\d+$/.test(c) && String(v).trim()), at = (c) => +c.slice(1) * 100 + c.charCodeAt(0);
  return `Cells of my spreadsheet:\n${all.sort((a, b) => at(a[0]) - at(b[0])).slice(0, 60).map(([c, v]) => `${c}: ${v}`).join('\n')}`;
}

// ---- questions without an answer box: said out loud, or on a card. model = the answer of the site (HTML) ----
const IMA = 'International Market Analytics (survey data and PLS-SEM)';
export const askOral = (question, model) => ({ course: `${IMA} for my oral exam`, question, answers: [], model,
  end: 'Explain the model answer in simple words. Keep it short. Then ask me the same question, wait for my answer, and tell me what was good and what was missing.' });
export const askCard = (front, back) => ({ course: `${IMA} with cards to learn by heart`, question: front, answers: [], model: back,
  end: 'Explain this in simple words, with one small example. Keep it short. Then ask me one short question to see if I understood it.' });
export const askWrite = (question, model) => ({ course: `${IMA}. I am learning to write the report`, question, answers: [], model,
  end: 'Explain in simple words why the text is written like this. Keep it short. Then ask me what is still unclear.' });

// ---- the box on the page ----
// before the first answer this line stands in the place of the box, so that the student knows where to look
export const ASK_LATER = '<p class="muted small askwait">Ask AI: after you answer, you can ask your own Claude or ChatGPT about this question here.</p>';
export const hasAsk = (el) => !!el?.querySelector('.askai');
// get() gives the input of askText at the moment of the click, so the text always holds the newest answer
// of = 'problem' or 'question': the short form, for a result page that has the box many times
export function wireAsk(el, get, toast = () => {}, of = '') {
  if (!el) return;
  el.innerHTML = `<section class="${of ? 'askai short' : 'panel askai'}" aria-label="Ask AI"><div>${of ? `<b>Ask AI about this ${of}</b>` : '<h3 role="heading" aria-level="2">Still have a question? Ask AI</h3>'}
    <p class="muted small"${of ? ' hidden' : ''}>Opens your own Claude or ChatGPT in a new tab, with the question, your answer and the solution filled in. AI can be wrong, so compare it with the solution here.</p></div>
    <div class="askbtns">${AIS.map(([n], i) => `<a class="btn ghost" data-ai="${i}" target="_blank" rel="noopener noreferrer" aria-label="Ask ${n}, opens in a new tab" title="Opens your own ${n} with this exercise filled in">Ask ${n} ↗</a>`).join('')}<button type="button" class="linkbtn small">Copy the text</button></div><p class="small asksaid" role="status"></p></section>`;
  const text = () => askText(get()), links = [...el.querySelectorAll('[data-ai]')], said = el.querySelector('.asksaid');
  const copy = (t) => { try { return navigator.clipboard.writeText(t.text).then(() => true, () => false); } catch (_) { return Promise.resolve(false); } };
  const fill = (a) => { const t = text(); a.href = askLink(AIS[+a.dataset.ai][1], t); return t; };
  links.forEach((a) => {
    fill(a);
    // the link is made again just before it opens: also for the right-click menu and the middle button
    ['pointerdown', 'focus'].forEach((ev) => a.addEventListener(ev, () => fill(a)));
    a.addEventListener('click', () => { copy(fill(a)).then((ok) => { if (ok) said.textContent = 'The text is copied too. Is the chat box empty, or does it show an older text? Then paste it there (Ctrl + V).'; }); });
  });
  el.querySelector('button').onclick = () => copy(text()).then((ok) => toast(ok ? 'Copied. Paste it into any AI chat.' : 'Your browser did not allow copying. Use one of the two buttons.', 5000));
}

// ---- the mock exam and the study exam of Finance: one problem with all its questions. cur = the saved exam ----
export function askProblem(pr, pi, cur, okOf, textOf = (a, id) => cur.inputs[id]) {
  const L = 'abcdefgh', answers = [], q = [`<p>${pr.intro || ''}</p>`], steps = stepsText(pr.steps);
  if (pr.mc) pr.questions.forEach((x, i) => {
    const pick = cur.mc[`${pi}-${i}`], opt = (k) => (x.opts[k] === undefined ? '' : `${L[k]}) ${x.opts[k]}`);
    q.push(`<p>Question ${i + 1}: ${esc(x.q)}</p>${x.opts.map((_, k) => `<p>${esc(opt(k))}</p>`).join('')}`);
    answers.push({ label: `Question ${i + 1}`, mine: opt(pick), ok: pick === undefined ? false : pick === x.correct, right: `${esc(opt(x.correct))}. ${esc(x.why)}` });
  });
  else pr.parts.forEach((part, qi) => {
    q.push(`<p>${L[qi]}) ${part.text}</p>`);
    if (part.explain) answers.push({ label: `${L[qi]}) in my own words`, mine: cur.texts[`${pi}-${qi}`], ok: null, right: part.model });
    else part.answers.forEach((a, ai) => { const id = `${pi}-${qi}-${ai}`; answers.push({ label: `${L[qi]}) ${esc(a.label)}`, mine: textOf(a, id), ok: okOf(a, id), right: fmtAnswer(a.value, a.kind) }); });
  });
  return { course: 'Corporate Finance (an exam problem)', title: esc(pr.title), question: q.join(''), answers, steps };
}

// ---- Market Analytics: the four kinds of questions (js/ima/bank.js). ans = what the student picked, st = the work on a calculation ----
export function askQuestion(q, { ans = null, title = '', shown = '', num = '', ok = null, steps = [], work = '' } = {}) {
  const list = (l) => `<ul>${l.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  const x = { course: IMA, title, question: `${q.q}${q.fig || ''}${q.table || ''}`, answers: [], steps, why: q.why || '', work };
  if (q.kind === 'mc') { const a = q.o[ans]; x.question += list(q.o.map((o) => o.t)); x.answers = [{ label: '', mine: a ? plainText(a.t) : '', ok: !!a?.ok, right: q.o.find((o) => o.ok).t }]; }
  if (q.kind === 'read') x.answers = q.parts.map((p, i) => ({ label: p.label, mine: plainText(p.o[ans?.[i]] ?? ''), ok: ans?.[i] === p.a, right: `${p.o[p.a]}. ${p.why}` }));
  if (q.kind === 'order') { const say = (l) => l.map((v, i) => `${i + 1}. ${plainText(q.list[v])}`).join('; '); x.question += list(q.mix.map((v) => q.list[v])); x.answers = [{ label: '', mine: say(ans || []), ok: !!ans && ans.every((v, i) => v === i), right: esc(say(q.list.map((_, i) => i))) }]; }
  if (q.kind === 'calc') { x.answers = [{ label: q.label, mine: num, ok, right: shown }]; x.why = q.verdict || ''; }
  return x;
}
