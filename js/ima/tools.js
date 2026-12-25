// "Calculate in": Excel, SPSS, SmartPLS or RStudio, for every calculation question. This file has the switch and all texts that
// depend on the program (hint 3, solution, download). The programs themselves are in tools/ and load only when they are used.
import { esc } from '../core.js';
import { answerFrom, fmtAns, fly, loadHelp, helpError } from '../ansfield.js';
import { sheetHTML, wireSheet, workOf, keepWork } from './calcsheet.js';
import { num, mistakeOf } from './kit.js';
import { inR, inSpss } from './tools/translate.js';
import { project, wayTo, cellOf } from './tools/pls.js';

export const TOOLS = [['xl', 'Excel'], ['spss', 'SPSS'], ['pls', 'SmartPLS'], ['r', 'RStudio']];
const has = (t) => TOOLS.some(([k]) => k === t), LAST = '_tool'; // the program used last is the one the next question starts with
export const toolOf = (st) => (has(st?.tool) ? st.tool : has(workOf(LAST)?.p) ? workOf(LAST).p : 'xl');
const code = (t) => `<code>${esc(t).replace(/\n/g, '<br>')}</code>`;

export const toolsHTML = (t) => `<div class="panel right"><div class="toolsw"><span id="toolLab">Calculate in</span><div role="radiogroup" aria-labelledby="toolLab">${TOOLS.map(([k, n]) => `<button type="button" role="radio" data-t="${k}" aria-checked="${k === t}" tabindex="${k === t ? 0 : -1}">${n}</button>`).join('')}</div></div>
  <div data-pane="xl"${t === 'xl' ? '' : ' class="hidden"'}>${sheetHTML}</div>${TOOLS.slice(1).map(([k]) => `<div data-pane="${k}" class="prog${k === t ? '' : ' hidden'}"></div>`).join('')}
  <p class="imause"><button type="button" class="btn primary" id="useNum">Use this number as my answer</button></p></div>`; // phones only (ima.css): the answer box is far above the program

// ---- what you do in this program with the answers of ALL people (the question only gives a few numbers). [SPSS, R] ----
const REG = 'Analyze → Regression → Linear', FAC = 'Analyze → Dimension Reduction → Factor', NOPLS = 'SPSS has no PLS-SEM. With all answers you would use SmartPLS or R.';
const REAL = {
  '3-sd': ['', 'sd(data$service)'], '3-z': ['Analyze → Descriptive Statistics → Descriptives, with a tick at "Save standardized values as variables"', 'scale(data$service)'],
  '4-t': [`${REG}. Read the column t in the table Coefficients`, 'summary(lm(loyalty ~ trust, data))'], '5-predict': [`${REG} → Save → Predicted Values`, 'predict(model, new_customer)'], '5-residcalc': [`${REG} → Save → Residuals`, 'residuals(model)'],
  '5-adjr2': [`${REG}. Read the table Model Summary`, 'summary(model)'], '5-vif': [`${REG} → Statistics → Collinearity diagnostics`, 'car::vif(model)'], '6-explained': [`${FAC}. Read the table Total Variance Explained`, 'eigen(cor(data))'], '6-comm': [`${FAC}. Read the table Communalities`, 'psych::principal(data, nfactors = 3)'],
  '8-indrel': [NOPLS, 'summary(pls_model)$loadings^2'], '8-ave': [NOPLS, 'summary(pls_model)$reliability'], '8-cr': [NOPLS, 'summary(pls_model)$reliability'], '8-alpha': ['Analyze → Scale → Reliability Analysis', 'summary(pls_model)$reliability'], '8-htmtcalc': [NOPLS, 'summary(pls_model)$validity$htmt'], '8-flroot': [NOPLS, 'summary(pls_model)$validity$fl_criteria'],
  '9-t': [NOPLS, 'summary(boot_model)$bootstrapped_weights'], '10-total': [NOPLS, 'summary(pls_model)$total_effects'], '10-f2': [NOPLS, 'summary(pls_model)$fSquare'], '11-indirect': [NOPLS, 'summary(pls_model)$total_indirect_effects'], '13-scope': ['SPSS has no NCA. With all answers you would use SmartPLS or R.', 'NCA::nca_analysis(data, "trust", "loyalty")'],
};
const realHTML = (q, id, t) => { const x = !q.task && Object.hasOwn(REAL, id) && REAL[id][t === 'spss' ? 0 : 1]; if (!x) return ''; return t === 'r' ? `<p class="muted small">In your own project you have the answers of all people. Then one line does it: ${code(x)}${/pls_model|boot_model/.test(x) ? ' (package seminr)' : ''}</p>` : `<p class="muted small">${/^SPSS/.test(x) ? x : `In your own project you have the answers of all people. Then the menu does it: ${esc(x)}.`}</p>`; };
const inWords = (q, h) => (q.words ? q.words(h) : h); // a version with other constructs (variations.js)
const upText = (q) => `Then round up to the next whole number yourself: ${num(q.steps[q.steps.length - 1].v, 2)} gives ${q.value}.`;
const spssRaw = (s, q) => `<ol><li>Open <b>Analyze → Descriptive Statistics → Descriptives</b>.</li><li>Take <b>${s.raw}</b> to the right side, choose what you need and press <b>OK</b>.</li><li>Read the number in the table (${esc(q.label)}).</li></ol><p>The same as syntax: ${code(s.code[0])}</p>`;
const plsHow = (q, id, full) => {
  const p = project(q, id), g = p.goal, val = (x) => (full ? ` = <b>${num(cellOf(p, x), 3)}</b>` : '');
  if (g) return `<ol><li>${esc(wayTo(p, g))}</li><li>Find the line <b>${esc(g.row)}</b> and the column <b>${esc(g.col)}</b>${val(g)}.</li></ol>${p.extra ? `<p class="muted small">${p.extra}</p>` : ''}`;
  if (p.general) return '<ol><li>SmartPLS has no report for this question. Press <b>Data</b> to see the numbers.</li><li>Do the steps with <b>Your calculator</b> under the program.</li></ol>';
  const ways = p.take ? [...new Set(p.take.map((x) => wayTo(p, x)))] : [];
  return `<ol>${ways.map((w) => `<li>${esc(w)}. Read: ${p.take.filter((x) => wayTo(p, x) === w).map((x) => `<b>${esc(x.row)}</b>${p.take.filter((y) => y.row === x.row).length > 1 || x.col !== x.t ? `, ${esc(x.col)}` : ''}${val(x)}`).join('; ')}.</li>`).join('')}<li>SmartPLS stops here. Finish with <b>Your calculator</b> under the program${p.hand ? `: ${p.hand.replace(/^./, (c) => c.toLowerCase())}` : ''}.</li></ol>`;
};

// ---- hint 3 and the solution, in the words of the program ----
export function howHTML(q, id, t) {
  if (t === 'pls') return `In SmartPLS:${plsHow(q, id)}`;
  if (t === 'r') { const r = inR(q); return `In RStudio, press <b>Paste the data</b>. Then write these lines and press <b>Run all</b>:<ul class="imaxl">${r.code.map((c) => `<li>${code(c)}</li>`).join('')}</ul>`; }
  const s = inSpss(q); if (s.raw) return `In SPSS, press <b>Paste the data</b>. Then:${spssRaw(s, q)}`;
  return `In SPSS, press <b>Paste the data</b>. Then open <b>Transform → Compute Variable</b> once for each line. Left of the = is the target variable, right of it the expression. Or write the lines in <b>Syntax</b>, with <code>EXECUTE.</code> at the end:<ul class="imaxl">${s.code.map((c) => `<li>${code(c)}</li>`).join('')}</ul>${s.up ? 'Then round up to the next whole number.' : ''}`;
}
export const solution = (q, id, t) => {
  if (t === 'r') { const r = inR(q); return { step: (i) => `<div class="imaxl">R: ${code(r.code[i])}</div>`, foot: `<p class="muted small">First run the lines with the data: ${r.data.map(code).join(' ')}${r.short ? `<br>Shorter, all in one line: ${code(r.short)}` : ''}</p>${inWords(q, realHTML(q, id, t))}` }; }
  if (t === 'spss') { const s = inSpss(q); return s.raw ? { head: `<p><b>In SPSS:</b></p>${spssRaw(s, q)}<p><b>This is what SPSS does for you:</b></p>` } : { step: (i) => `<div class="imaxl">SPSS: ${code(s.code[i])}</div>`, foot: `<p class="muted small">These lines work in Syntax after you press Paste the data. Put <code>EXECUTE.</code> at the end. ${s.up ? upText(q) : ''}</p>${inWords(q, realHTML(q, id, t))}` }; }
  if (t === 'pls') return { head: `<p><b>In SmartPLS:</b></p>${plsHow(q, id, true)}<p><b>${project(q, id).goal ? 'This is what SmartPLS does for you' : 'The whole calculation'}:</b></p>` };
  return null;
};

// ---- a script instead of an Excel file ----
// The data of the SPSS file: the columns that the student pasted or typed, with the names they had before the first command. d = the columns of the
// question, cmds = the commands of the file. Not a column that a command makes. After DELETE VARIABLES a column is gone: then the question's data
function spssData(d, s, cmds) {
  const low = (x) => x.toLowerCase(), renamed = [...cmds.matchAll(/^\s*REN\w*\s+VAR\w*\s*\(?\s*([^\s=]+)\s*=\s*([^\s).]+)/gim)].reverse(), before = (n) => renamed.reduce((x, [, a, b]) => (low(x) === low(b) ? a : x), n);
  const vars = Array.isArray(s.vars) ? s.vars.map((v) => before(String(v?.name))) : [], rows = Array.isArray(s.rows) ? s.rows.filter(Array.isArray) : [];
  if (!vars.length || new Set(vars.map(low)).size < vars.length || /^\s*DEL\w*\s+VAR/im.test(cmds)) return d;
  const asked = new Map(d.map((v) => [low(v[0]), v])), made = new Set([...cmds.matchAll(/^\s*COM\w*\s+([^\s=]+)\s*=/gim)].map((m) => low(m[1]))); if (/\/\s*SAVE\b/i.test(cmds)) vars.forEach((v) => made.add(`z${low(v)}`));
  const own = vars.flatMap((v, i) => (!made.has(low(v)) ? [[v, ...rows.map((r) => r[i])]] : asked.has(low(v)) ? [asked.get(low(v))] : [])), has = new Set(own.map((v) => low(v[0]))), words = new Set((low(cmds).match(/[a-z@#$][\w.@#$]*/g) || []).map((w) => w.replace(/\.$/, '')));
  if (!own.length) return d;
  return d.some((v) => !has.has(low(v[0])) && words.has(low(v[0]))) ? [...d, ...own.filter((v) => !asked.has(low(v[0])))] : own; // a name was changed after a command had used it
}
export function scriptOf(q, st) {
  const t = toolOf(st), strip = (h) => h.replace(/<br>|<\/tr>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(), said = `${q.label}: ${st?.num || ''}`;
  const mine = t === 'r' && (st?.r?.script?.trim() || (Array.isArray(st?.r?.log) ? st.r.log : []).join('\n').trim()); // only worked in the console: its lines
  if (mine) return { ext: 'R', text: `# ${strip(q.q)}\n# My answer. ${said}\n\n${mine}\n` };
  const s = st?.spss; if (t !== 'spss' || !(s?.syn?.trim() || s?.log?.length)) return null;
  const cmds = [...(s.log || []).filter((c) => !(s.syn || '').includes(c)), (s.syn || '').trim()].filter(Boolean).join('\n');
  const l = spssData(inSpss(q).vars, s, cmds), n = Math.max(...l.map((v) => v.length)) - 1;
  return { ext: 'sps', text: `* ${strip(q.q).replace(/\.(?=\s|$)/g, ',')}\n  My answer, ${said}.\n\nDATA LIST FREE / ${l.map((v) => v[0]).join(' ')}.\nBEGIN DATA\n${Array.from({ length: n }, (_, i) => l.map((v) => v[i + 1] ?? '.').join(' ')).join('\n')}\nEND DATA.\n\n${cmds}\n` };
}

// The panel. onTool(t) is called at the start and after every switch, so that the page can write its hints for this program.
// undo(text, back) shows a message with an Undo button.
// Gives the same two things as wireSheet: read (the answer box) and explain.
export function wireTools({ q, id, inp, cellBtn, grid, st, keep, changed, onTool, undo }) {
  const panel = document.querySelector('.toolsw').parentElement, bs = [...panel.querySelectorAll('.toolsw button')], links = st.links && typeof st.links === 'object' ? st.links : (st.links = {});
  const xl = wireSheet({ q, inp, cellBtn, grid, st, keep, changed }), views = {}, hintOf = inp.placeholder; let tool = toolOf(st), V = null, busy = null;
  const put = (v, from) => { const txt = fmtAns(v); links[0] = { txt, v }; inp.value = txt; inp.dispatchEvent(new Event('input', { bubbles: true })); fly(from, inp, txt); };
  const open = async (t) => {
    const el = panel.querySelector(`[data-pane="${t}"]`); if (t === 'xl' || views[t]) return;
    if (!el.innerHTML) el.innerHTML = '<p class="muted small">Loading…</p>';
    try {
      V = await loadHelp(() => (busy ||= import('./tools/view.js').catch((e) => { busy = null; throw e; })));
      if (el.isConnected && !views[t]) views[t] = V.start(t, { el, q, id, st, keep, put, undo });
    } catch (e) { console.error(e); if (el.isConnected) { el.innerHTML = '<p class="muted">This program could not load. Check your internet.</p><button type="button" class="btn small ghost">Try again</button>'; el.querySelector('button').onclick = () => { el.innerHTML = ''; open(t); }; } }
  };
  const set = (t) => {
    tool = t; bs.forEach((b) => { const on = b.dataset.t === t; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
    panel.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('hidden', p.dataset.pane !== t));
    inp.placeholder = t === 'xl' ? hintOf : hintOf.replace(/ or B4$/, '');
    cellBtn.textContent = t === 'xl' ? '← cell' : '← number'; cellBtn.title = t === 'xl' ? 'Use the selected spreadsheet cell' : 'Use the number you clicked in the program';
    onTool(t); return open(t);
  };
  bs.forEach((b, i) => {
    b.onclick = () => { if (b.dataset.t === tool) return; st.tool = b.dataset.t; keep(); keepWork(LAST, { p: b.dataset.t }); set(b.dataset.t); };
    b.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!d || ev.ctrlKey || ev.metaKey || ev.altKey) return; ev.preventDefault(); ev.stopPropagation(); const n = bs[(i + d + bs.length) % bs.length]; n.click(); n.focus(); });
  });
  cellBtn.addEventListener('click', (ev) => { if (tool === 'xl') return; ev.stopImmediatePropagation(); views[tool]?.take(); }, true);
  const use = document.getElementById('useNum'); use.addEventListener('mousedown', (ev) => ev.preventDefault()); // the selected cell stays selected
  use.onclick = () => { let got = false; const on = () => { got = true; }; inp.addEventListener('input', on); cellBtn.click(); inp.removeEventListener('input', on); if (got) inp.scrollIntoView({ block: 'center' }); };
  // typed in a cell of the program: the page must not take the keys (Enter = Check, letters = shortcuts)
  panel.addEventListener('keydown', (ev) => { if (ev.target.closest('.prog') && !(ev.ctrlKey || ev.metaKey) && ev.key !== 'Tab') ev.stopPropagation(); });
  set(tool);
  return {
    Model: xl.Model,
    read: (parse) => (tool === 'xl' ? xl.read(parse) : answerFrom(inp.value, links[0], (t) => { const v = views[tool]?.valueOf?.(String(t).trim()); return typeof v === 'number' ? { v, pct: false } : parse(t); })),
    misread: () => (tool === 'pls' && links[0] && inp.value.trim() === links[0].txt && views.pls?.misread?.(links[0].v)) || '',
    explain: async (el) => {
      if (tool === 'xl') return xl.explain(el);
      try { await open(tool); const l = links[0], v = l && inp.value.trim() === l.txt ? l.v : parseFloat(inp.value.replace(/,/g, '').replace('−', '-')); const typed = !l || inp.value.trim() !== l.txt, known = tool === 'pls' ? '' : mistakeOf(q, v, typed ? (inp.value.split(/[.,]/)[1] || '').length : null); el.innerHTML = `<div class="xp">${known ? `<p>${known}</p>` : ''}${views[tool].explain(v)}</div>`; } catch (e) { el.innerHTML = helpError(e); }
    },
  };
}
