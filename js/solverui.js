// The Solver window (ribbon: Data > Solver), laid out like Excel's Solver Parameters. The maths is in js/solver.js.
// The window stays open next to the sheet, so cells can be picked with "use selected".
import { refName, splitRef, shiftFormula } from './sheet.js';
import { solveSheet, goalSeek, cellsOf } from './solver.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const OPS = [['<=', '≤ at most'], ['>=', '≥ at least'], ['=', '= exactly'], ['int', 'whole number (int)'], ['bin', 'yes or no (bin)']];
const num = (v) => (v === Infinity || v === null ? 'no limit' : (+(+v).toFixed(Math.abs(v) >= 100 ? 2 : 4)).toLocaleString('en-US', { maximumFractionDigits: 4 }));

// saved settings can come from a backup file: keep only the parts we know, as short texts
export function cleanSolver(s) {
  if (!s || typeof s !== 'object') return null;
  const t = (v) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, 60) : '');
  return {
    objective: t(s.objective), sense: ['max', 'min', 'value'].includes(s.sense) ? s.sense : 'max', target: t(s.target), changing: t(s.changing),
    constraints: (Array.isArray(s.constraints) ? s.constraints : []).slice(0, 30).map((k) => ({ l: t(k?.l), op: OPS.some((o) => o[0] === k?.op) ? k.op : '<=', r: t(k?.r) })),
    nonneg: s.nonneg !== false, method: ['lp', 'grg', 'evo'].includes(s.method) ? s.method : 'lp',
  };
}

// Clicking or dragging over cells fills the box the student was in last, like in Excel.
// When the student then types in that cell, the click was not meant for the box: it gets its old text back.
const picked = (view) => (view.range ? `${refName(view.range.c1, view.range.r1)}:${refName(view.range.c2, view.range.r2)}` : view.sel);
function pickCells(d, view, set) {
  let box = null, was = '';
  const mark = (i) => { d.querySelectorAll('.picking').forEach((x) => x.classList.remove('picking')); box = i; if (i) i.classList.add('picking'); };
  d.addEventListener('focusin', (e) => { const i = e.target.closest('.svf input'); if (i) { if (i !== box) { mark(i); was = i.value; } } else mark(null); });
  d.addEventListener('input', () => { if (box) was = box.value; });
  let down = false; const sheet = (e) => { const c = e.target.closest?.('input[data-ref]'); return !!c && view.wrap.contains(c); };
  const onDown = (e) => { down = !!box && box.isConnected && e.button === 0 && sheet(e) && !(view.activeInput()?.value.startsWith('=') && (view.inEdit || view.dirty)); };
  const onUp = () => { if (!down) return; down = false; setTimeout(() => { if (box?.isConnected) { box.value = picked(view); set(box.dataset.k, box.value); } }, 0); };
  const onType = (e) => { if (box && (e.target === view.fbar || view.wrap.contains(e.target))) { if (box.isConnected && box.value !== was) { box.value = was; set(box.dataset.k, was); } mark(null); } };
  document.addEventListener('mousedown', onDown, true); document.addEventListener('mouseup', onUp); view.el.addEventListener('input', onType, true);
  d.addEventListener('close', () => { document.removeEventListener('mousedown', onDown, true); document.removeEventListener('mouseup', onUp); view.el.removeEventListener('input', onType, true); });
}
const field = (k, label, ph) => `<span class="svf"><input type="text" data-k="${k}" aria-label="${label}" placeholder="${ph}" autocomplete="off" spellcheck="false"><button type="button" class="svpick" data-pick="${k}" title="Use the cells you have selected on the sheet" aria-label="Use the selected cells: ${label}">⌖</button></span>`;
const PICK = '<p class="muted small svhow">Click in a box, then click or drag over the cells on the sheet.</p>';
// the name of a cell for a report: the text cell to the left of it and the one above it, like Excel does
function nameOf(ref, view) {
  const isText = (r) => { const v = view.valueOf(r); return typeof v === 'string' && v.trim() ? v.trim().slice(0, 28) : ''; };
  const c = ref.charCodeAt(0), r = +ref.slice(1); let row = '', col = '';
  for (let k = c - 1; k >= 65 && !row; k--) row = isText(String.fromCharCode(k) + r);
  for (let k = r - 1; k >= 1 && !col; k--) col = isText(ref[0] + k);
  return esc([row, col].filter(Boolean).join(', '));
}
const table = (head, rows) => `<div class="svscroll"><table><tr>${head.map((x) => `<th>${x}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
// one formula cell that stands alone (not one of a filled-down block of “used” hours) is probably the objective
function goalCell(view) {
  const f = (c, r) => { const v = c >= 0 && r >= 0 && c < 26 && r < 200 ? String(view.model.get(refName(c, r))) : ''; return v[0] === '=' ? v : ''; }, [c, r] = splitRef(view.sel), me = f(c, r);
  return me && !view.range && ![[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dc, dr]) => { const o = f(c + dc, r + dr); return o && o === shiftFormula(me, dc, dr); });
}

let dlg = null;
export function showSolver(view) {
  if (dlg?.isConnected) { if (dlg.view === view) return; dlg.close(); }
  const st = cleanSolver(view.solver) || cleanSolver({});
  const d = document.createElement('dialog'); dlg = d; d.view = view;
  d.className = 'finddlg solverdlg'; d.setAttribute('aria-label', 'Solver');
  document.body.appendChild(d);
  const keep = () => { view.solver = JSON.parse(JSON.stringify(st)); view.saveFmt(); };
  const draw = () => {
    d.innerHTML = `<div class="fdhead"><b>Solver</b><button type="button" class="fdx" data-x aria-label="Close">×</button></div>
      <div class="svbody">${PICK}
        <div class="svrow"><span>Set objective</span>${field('objective', 'Objective cell', 'e.g. B9')}</div>
        <div class="svrow"><span>To</span><span class="svto">${[['max', 'Max'], ['min', 'Min'], ['value', 'Value of']].map(([v, t]) => `<label><input type="radio" name="svsense" value="${v}" ${st.sense === v ? 'checked' : ''}> ${t}</label>`).join('')}<input type="text" data-k="target" aria-label="Target value" class="svtarget ${st.sense === 'value' ? '' : 'hidden'}"></span></div>
        <div class="svrow"><span>By changing</span>${field('changing', 'Changing cells', 'e.g. B2:D2')}</div>
        <div class="svcons"><span>Subject to the constraints</span>
          ${st.constraints.map((k, i) => `<div class="svcon">${field(`l${i}`, `Constraint ${i + 1}, left side`, 'e.g. E5:E7')}<select data-op="${i}" aria-label="Constraint ${i + 1}, type">${OPS.map(([v, t]) => `<option value="${v}" ${k.op === v ? 'selected' : ''}>${t}</option>`).join('')}</select>${k.op === 'int' || k.op === 'bin' ? '<span class="svf"></span>' : field(`r${i}`, `Constraint ${i + 1}, right side`, 'cell or number')}<button type="button" class="fdx" data-del="${i}" aria-label="Remove constraint ${i + 1}">×</button></div>`).join('')}
          <button type="button" class="btn small ghost" data-add>+ Add a constraint</button></div>
        <label class="svnon"><input type="checkbox" data-non ${st.nonneg ? 'checked' : ''}> Changing cells cannot be negative</label>
        <div class="svrow"><span>Method</span><select data-method aria-label="Solving method"><option value="lp">Simplex LP: straight lines</option><option value="grg">GRG Nonlinear: smooth curves</option><option value="evo">Evolutionary: IF, MAX, steps</option></select></div>
        <div class="fdbtns"><button type="button" class="btn primary" data-solve>Solve</button></div>
        <div class="svout" role="status" aria-live="polite"></div>
      </div>`;
    d.querySelectorAll('[data-k]').forEach((i) => { i.value = get(i.dataset.k); });
    d.querySelector('[data-method]').value = st.method;
  };
  // an answer in the window that no longer belongs to the settings or to the sheet
  let solved = null;
  const old = () => { const o = d.querySelector('.svmsg.ok'); if (!o || !solved || o.classList.contains('old')) return; o.classList.add('old'); o.insertAdjacentHTML('beforebegin', '<p class="svwarn small"><b>You changed something.</b> The answer below is from before. Press Solve again.</p>'); };
  const get = (k) => (/^[lr]\d+$/.test(k) ? st.constraints[+k.slice(1)]?.[k[0]] ?? '' : st[k] ?? '');
  const set = (k, v) => { if (/^[lr]\d+$/.test(k)) st.constraints[+k.slice(1)][k[0]] = v; else st[k] = v; keep(); old(); };
  draw(); pickCells(d, view, set);
  d.addEventListener('input', (e) => { if (e.target.dataset.k) set(e.target.dataset.k, e.target.value.trim().slice(0, 60)); });
  d.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'svsense') { st.sense = t.value; keep(); old(); d.querySelector('.svtarget').classList.toggle('hidden', t.value !== 'value'); }
    else if (t.dataset.op) { st.constraints[+t.dataset.op].op = t.value; keep(); draw(); d.querySelector(`[data-op="${t.dataset.op}"]`).focus(); }
    else if (t.dataset.non !== undefined) { st.nonneg = t.checked; keep(); old(); }
    else if (t.dataset.method !== undefined) { st.method = t.value; keep(); old(); }
  });
  let before = null;
  const write = (cells, x) => { view.beforeSolver?.(); cells.forEach((c, i) => view.model.set(c, x[i])); view.onChange(view.model.raw); view.inEdit = false; view.fbar.value = view.model.get(view.sel); view.refresh(); };
  const solve = () => {
    const out = d.querySelector('.svout'), btn = d.querySelector('[data-solve]');
    btn.disabled = true; out.innerHTML = '<p class="muted small">Solving…</p>';
    // one frame later, so the text shows while the search runs
    setTimeout(() => {
      let r; try { r = solveSheet(view.model.raw, st); } catch (e) { console.error(e); r = { ok: false, title: 'Solver could not read this sheet', text: 'Check the cells you typed above.' }; }
      btn.disabled = false; if (document.activeElement === document.body) btn.focus({ preventScroll: true }); // so the page shortcuts stay off (N = new numbers)
      if (!r.ok) { out.innerHTML = `<div class="svmsg bad"><b>${esc(r.title)}.</b> ${esc(r.text)}</div>`; out.scrollIntoView({ block: 'nearest' }); return; }
      solved = null; before = { cells: r.cells, x: r.cells.map((c) => view.model.get(c)) };
      // tidy numbers: 6 instead of 5.9999999999
      write(r.cells, r.x.map((v) => { const t = +v.toFixed(6); return String(Math.abs(t - v) <= 1e-7 * Math.max(1, Math.abs(v)) ? t : +v.toPrecision(12)); }));
      solved = { cells: r.cells, x: r.cells.map((c) => view.model.get(c)) }; btn.focus({ preventScroll: true });
      const many = (r.blank || []).length > 1;
      out.innerHTML = `<div class="svmsg ok"><b>${esc(r.title)}.</b> ${esc(r.text)}</div>
        <p class="small">${esc(r.objective)}${nameOf(r.objective, view) ? ` (${nameOf(r.objective, view)})` : ''} = <b>${num(r.z)}</b> · ${r.cells.map((c, i) => `${c} = <b>${num(r.x[i])}</b>`).join(', ')}. The numbers are now in your sheet.</p>
        <div class="fdbtns"><button type="button" class="btn small ghost" data-undo>Restore the old numbers</button>${r.report ? '<button type="button" class="btn small" data-report="sens">Sensitivity report</button>' : ''}${r.cons.some((k) => !k.hide) ? '<button type="button" class="btn small ghost" data-report="ans">Answer report</button>' : ''}</div>
        ${r.blank?.length ? `<p class="small svwarn"><b>Check ${esc(r.blank.join(', '))}.</b> ${many ? 'These cells stand' : 'This cell stands'} on the right side of a rule, but ${many ? 'they are' : 'it is'} empty. Solver reads an empty cell as 0. Did you mean the cells with the limits?</p>` : ''}
        ${r.whole ? '<p class="muted small">There is no sensitivity report when some cells must be whole numbers (same as in Excel).</p>' : ''}${r.idle?.length ? `<p class="small svwarn"><b>Check ${esc(r.idle.join(', '))}.</b> ${r.idle.length > 1 ? 'These cells stand' : 'This cell stands'} on the left side of a constraint, but ${r.idle.length > 1 ? 'they hold' : 'it holds'} no formula. So this rule does nothing. Usually a “used” formula belongs there.</p>` : ''}${r.noReport ? `<p class="muted small">${esc(r.noReport)}</p>` : ''}<div class="svrep hidden" data-rep="sens">${r.report ? reportHTML(r.report, view) : ''}</div><div class="svrep hidden" data-rep="ans">${answerHTML(r, view)}</div>`;
      out.scrollIntoView({ block: 'nearest' });
    }, 30);
  };
  const restore = () => { write(before.cells, before.x); before = solved = null; d.querySelector('.svout').innerHTML = '<p class="muted small">The old numbers are back.</p>'; d.querySelector('[data-solve]').focus({ preventScroll: true }); };
  d.addEventListener('mousedown', (e) => { if (e.target.closest('[data-pick]')) e.preventDefault(); });
  d.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.pick) { set(b.dataset.pick, picked(view)); const i = d.querySelector(`[data-k="${b.dataset.pick}"]`); i.value = get(b.dataset.pick); i.classList.remove('ansglow'); void i.offsetWidth; i.classList.add('ansglow'); return; }
    if (b.dataset.add !== undefined) { st.constraints.push({ l: '', op: '<=', r: '' }); keep(); draw(); d.querySelector(`[data-k="l${st.constraints.length - 1}"]`).focus(); return; }
    if (b.dataset.del) { st.constraints.splice(+b.dataset.del, 1); keep(); draw(); d.querySelector('[data-add]').focus(); return; }
    if (b.dataset.solve !== undefined) return solve();
    if (b.dataset.undo !== undefined && before) { return restore(); }
    if (b.dataset.report !== undefined) { const p = d.querySelector(`.svrep[data-rep="${b.dataset.report}"]`); d.querySelectorAll('.svrep').forEach((x) => { if (x !== p) x.classList.add('hidden'); }); p.classList.toggle('hidden'); d.classList.toggle('wide', !p.classList.contains('hidden')); if (!p.classList.contains('hidden')) p.scrollIntoView({ block: 'nearest' }); }
  });
  d.addEventListener('keydown', (e) => {
    // Ctrl+Z after Solve: take the new numbers back. Without this the browser takes back the last typed rule, unseen
    const k = e.key.toLowerCase(); if (!(e.ctrlKey || e.metaKey) || (k !== 'z' && k !== 'y') || e.target.matches('input[type=text]')) return;
    e.preventDefault(); e.stopPropagation(); if (k === 'z' && !e.shiftKey) { if (solved && before) restore(); else view.undo(); } else view.redo();
  });
  d.addEventListener('keydown', (e) => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); if (e.key === 'Escape') d.close(); else if (e.key === 'Enter' && e.target.dataset.k) { e.preventDefault(); solve(); } });
  // drag the window by its title
  d.addEventListener('pointerdown', (e) => {
    const hd = e.target.closest('.fdhead'); if (!hd || e.target.closest('button')) return;
    const r = d.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; hd.setPointerCapture(e.pointerId);
    const mv = (ev) => { d.style.inset = 'auto'; d.style.left = Math.max(0, Math.min(innerWidth - 80, ev.clientX - dx)) + 'px'; d.style.top = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy)) + 'px'; };
    hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', () => hd.removeEventListener('pointermove', mv), { once: true });
  });
  view.onRefreshed = () => { if (solved && solved.cells.some((c, i) => view.model.get(c) !== solved.x[i])) old(); };
  view.onSolverMoved = () => { Object.assign(st, cleanSolver(view.solver)); draw(); solved = null; };
  const bye = () => d.close(); window.addEventListener('hashchange', bye);
  // the phone was turned, or the browser window got smaller: a dragged window must not stay outside the screen
  const back = () => { const r = d.getBoundingClientRect(); if (r.top > innerHeight - 40 || r.left > innerWidth - 80) d.style.inset = d.style.left = d.style.top = ''; }; window.addEventListener('resize', back);
  // New numbers, the next question: the sheet of this window is gone from the page, so the window must go too
  const gone = new MutationObserver(() => { if (!view.fbar.isConnected) d.close(); }); gone.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  const opener = document.activeElement;
  d.addEventListener('close', () => { gone.disconnect(); view.onRefreshed = view.onSolverMoved = null; if (d.contains(document.activeElement) && opener?.isConnected) opener.focus({ preventScroll: true }); window.removeEventListener('hashchange', bye); window.removeEventListener('resize', back); d.remove(); if (dlg === d) dlg = null; });
  if (!st.objective && goalCell(view)) { set('objective', view.sel); d.querySelector('[data-k="objective"]').value = view.sel; }
  d.show();
  // a touch screen: do not open the keyboard before the student taps a box
  if (matchMedia('(hover: none) and (pointer: coarse)').matches) { d.tabIndex = -1; d.focus({ preventScroll: true }); } else { const i = d.querySelector('[data-k="objective"]'); i.focus({ preventScroll: true }); i.select(); }
  // phone, tablet: the window stands at the bottom, so bring the sheet to the top of the screen, above it
  if (innerWidth <= 980 && innerHeight > 500) window.scrollBy(0, view.fbar.getBoundingClientRect().top - (document.querySelector('.top')?.getBoundingClientRect().bottom || 0) - 6);
}

// Excel's answer report: which rules are used up (binding), and how much is left of the others
function answerHTML(r, view) {
  const OP = { '<=': '≤', '>=': '≥', '=': '=' }, L = r.cons.filter((k) => !k.hide);
  return `<h4>Rules</h4>${table(['Cell', 'Name', 'Value', 'Rule', 'Binding?', 'Slack'], L.map((k) => [k.l, nameOf(k.l, view), num(k.value), `${OP[k.op] || ''} ${num(k.rhs)}`, k.tight ? '<b>Binding</b>' : 'Not binding', num(k.tight ? 0 : Math.abs(k.rhs - k.value))]))}
    <p class="muted small"><b>Binding</b> means: this limit is used up, so it holds the plan back. <b>Slack</b> is what is left over.</p>`;
}
// Excel's sensitivity report
function reportHTML(rep, view) {
  const name = (ref) => nameOf(ref, view);
  return `<h4>Decisions (changing cells)</h4>${table(['Cell', 'Name', 'Final value', 'Reduced cost', 'Objective coefficient', 'Allowable increase', 'Allowable decrease'], rep.vars.map((v) => [v.cell, name(v.cell), num(v.value), num(v.reduced), num(v.coef), num(v.inc), num(v.dec)]))}
    <h4>Constraints</h4>${rep.cons.length ? table(['Cell', 'Name', 'Final value', 'Shadow price', 'Right-hand side', 'Allowable increase', 'Allowable decrease'], rep.cons.map((k) => [k.cell, name(k.cell), num(k.value), num(k.shadow), num(k.rhs), num(k.inc), num(k.dec)])) : '<p class="muted small">No constraints.</p>'}
    <p class="muted small"><b>Shadow price</b>: how much the objective changes when the right-hand side goes up by 1, as long as you stay inside the allowable increase and decrease. <b>Reduced cost</b>: how far a decision that is 0 is from being worth using. ${rep.limits ? `A rule directly on a changing cell (${esc(rep.limits.join(', '))}) is not in the list of constraints, just like in Excel. When a decision stands on its own limit, its reduced cost says what one unit more of that limit is worth.` : ''}${rep.spare ? ` The rule for ${esc(rep.spare)} follows from the other rules, so its shadow price is shown as 0, and other shadow prices are possible too.` : ''}${rep.other ? ' At least one other plan is just as good as this one.' : ''}</p>`;
}

// ---------- Goal Seek (ribbon: Data > Goal Seek): three boxes, as in Excel ----------
export function showGoalSeek(view) {
  if (dlg?.isConnected) dlg.close();
  const d = document.createElement('dialog'); dlg = d; d.view = null; d.className = 'finddlg solverdlg goaldlg'; d.setAttribute('aria-label', 'Goal Seek');
  d.innerHTML = `<div class="fdhead"><b>Goal Seek</b><button type="button" class="fdx" data-x aria-label="Close">×</button></div>
    <div class="svbody">${PICK}
      <div class="svrow"><span>Set cell</span>${field('cell', 'Set cell: the cell with the formula', 'the result, e.g. B6')}</div>
      <div class="svrow"><span>To value</span><input type="text" class="svtarget" data-k="to" aria-label="To value" placeholder="the number you want" autocomplete="off"></div>
      <div class="svrow"><span>By changing</span>${field('by', 'By changing cell: a typed number', 'one input, e.g. B1')}</div>
      <div class="fdbtns"><button type="button" class="btn primary" data-go>Find it</button></div>
      <div class="svout" role="status" aria-live="polite"></div></div>`;
  document.body.appendChild(d);
  const v = (k) => d.querySelector(`[data-k="${k}"]`), out = d.querySelector('.svout'); let before = null;
  const write = (c, x) => { view.beforeSolver?.(); view.model.set(c, x); view.onChange(view.model.raw); view.inEdit = false; view.fbar.value = view.model.get(view.sel); view.refresh(); };
  const back = () => { write(before[0], before[1]); before = null; out.innerHTML = '<p class="muted small">The old number is back.</p>'; d.querySelector('[data-go]').focus({ preventScroll: true }); };
  const go = () => {
    let r; try { r = goalSeek(view.model.raw, { cell: v('cell').value, to: v('to').value, by: v('by').value }); } catch (e) { console.error(e); r = { ok: false, title: 'Goal Seek could not read this sheet', text: 'Check the cells you typed above.' }; }
    if (!r.ok) { out.innerHTML = `<div class="svmsg bad"><b>${esc(r.title)}.</b> ${esc(r.text)}</div>`; return; }
    before = [r.cells[0], view.model.get(r.cells[0])]; write(r.cells[0], String(+r.x[0].toPrecision(12)));
    out.innerHTML = `<div class="svmsg ok"><b>Found.</b> With ${r.cells[0]} = <b>${num(r.x[0])}</b>, ${esc(r.objective)} is <b>${num(r.z)}</b>. The new number is now in ${r.cells[0]}. It was ${num(r.old)}.</div><div class="fdbtns"><button type="button" class="btn small ghost" data-undo>Restore the old number</button></div>`;
    d.querySelector('[data-go]').focus({ preventScroll: true });
  };
  pickCells(d, view, () => {});
  d.addEventListener('mousedown', (e) => { if (e.target.closest('[data-pick]')) e.preventDefault(); });
  d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x !== undefined) d.close(); else if (b.dataset.pick) v(b.dataset.pick).value = picked(view); else if (b.dataset.go !== undefined) go(); else if (b.dataset.undo !== undefined && before) back(); });
  d.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.target.matches('input')) { e.preventDefault(); e.stopPropagation(); if (before) back(); else view.undo(); return; }
    if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); if (e.key === 'Escape') d.close(); else if (e.key === 'Enter' && e.target.dataset.k) { e.preventDefault(); go(); }
  });
  const bye = () => d.close(); window.addEventListener('hashchange', bye);
  const gone = new MutationObserver(() => { if (!view.fbar.isConnected) d.close(); }); gone.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  d.addEventListener('close', () => { gone.disconnect(); window.removeEventListener('hashchange', bye); d.remove(); if (dlg === d) dlg = null; });
  if (goalCell(view)) v('cell').value = view.sel;
  d.show();
  if (!matchMedia('(hover: none) and (pointer: coarse)').matches) { const i = v(v('cell').value ? 'to' : 'cell'); i.focus({ preventScroll: true }); }
}
