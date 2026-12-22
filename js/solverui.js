// The Solver window (ribbon: Data > Solver), laid out like Excel's Solver Parameters. The maths is in js/solver.js.
// The window stays open next to the sheet, so cells can be picked with "use selected".
import { refName } from './sheet.js';
import { solveSheet, cellsOf } from './solver.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const OPS = [['<=', '≤ at most'], ['>=', '≥ at least'], ['=', '= exactly'], ['int', 'whole number'], ['bin', 'yes or no (0 or 1)']];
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

let dlg = null;
export function showSolver(view) {
  if (dlg?.isConnected) { if (dlg.view === view) return; dlg.close(); }
  const st = cleanSolver(view.solver) || cleanSolver({});
  const d = document.createElement('dialog'); dlg = d; d.view = view;
  d.className = 'finddlg solverdlg'; d.setAttribute('aria-label', 'Solver');
  document.body.appendChild(d);
  const keep = () => { view.solver = JSON.parse(JSON.stringify(st)); view.saveFmt(); };
  const picked = () => (view.range ? `${refName(view.range.c1, view.range.r1)}:${refName(view.range.c2, view.range.r2)}` : view.sel);
  const field = (k, label, ph) => `<span class="svf"><input type="text" data-k="${k}" aria-label="${label}" placeholder="${ph}" autocomplete="off" spellcheck="false"><button type="button" class="svpick" data-pick="${k}" title="Use the cells you have selected on the sheet" aria-label="Use the selected cells: ${label}">⌖</button></span>`;
  const draw = () => {
    d.innerHTML = `<div class="fdhead"><b>Solver</b><button type="button" class="fdx" data-x aria-label="Close">×</button></div>
      <div class="svbody">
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
  const get = (k) => (/^[lr]\d+$/.test(k) ? st.constraints[+k.slice(1)]?.[k[0]] ?? '' : st[k] ?? '');
  const set = (k, v) => { if (/^[lr]\d+$/.test(k)) st.constraints[+k.slice(1)][k[0]] = v; else st[k] = v; keep(); };
  draw();
  d.addEventListener('input', (e) => { if (e.target.dataset.k) set(e.target.dataset.k, e.target.value.trim().slice(0, 60)); });
  d.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'svsense') { st.sense = t.value; keep(); d.querySelector('.svtarget').classList.toggle('hidden', t.value !== 'value'); }
    else if (t.dataset.op) { st.constraints[+t.dataset.op].op = t.value; keep(); draw(); d.querySelector(`[data-op="${t.dataset.op}"]`).focus(); }
    else if (t.dataset.non !== undefined) { st.nonneg = t.checked; keep(); }
    else if (t.dataset.method !== undefined) { st.method = t.value; keep(); }
  });
  let before = null;
  const write = (cells, x) => { cells.forEach((c, i) => view.model.set(c, x[i])); view.onChange(view.model.raw); view.inEdit = false; view.fbar.value = view.model.get(view.sel); view.refresh(); };
  const solve = () => {
    const out = d.querySelector('.svout'), btn = d.querySelector('[data-solve]');
    btn.disabled = true; out.innerHTML = '<p class="muted small">Solving…</p>';
    // one frame later, so the text shows while the search runs
    setTimeout(() => {
      let r; try { r = solveSheet(view.model.raw, st); } catch (e) { console.error(e); r = { ok: false, title: 'Solver could not read this sheet', text: 'Check the cells you typed above.' }; }
      btn.disabled = false; if (document.activeElement === document.body) btn.focus({ preventScroll: true }); // so the page shortcuts stay off (N = new numbers)
      if (!r.ok) { out.innerHTML = `<div class="svmsg bad"><b>${esc(r.title)}.</b> ${esc(r.text)}</div>`; out.scrollIntoView({ block: 'nearest' }); return; }
      before = { cells: r.cells, x: r.cells.map((c) => view.model.get(c)) };
      // tidy numbers: 6 instead of 5.9999999999
      write(r.cells, r.x.map((v) => { const t = +v.toFixed(6); return String(Math.abs(t - v) <= 1e-7 * Math.max(1, Math.abs(v)) ? t : +v.toPrecision(12)); }));
      out.innerHTML = `<div class="svmsg ok"><b>${esc(r.title)}.</b> ${esc(r.text)}</div>
        <p class="small">${esc(r.objective)} = <b>${num(r.z)}</b> · ${r.cells.map((c, i) => `${c} = <b>${num(r.x[i])}</b>`).join(', ')}. The numbers are now in your sheet.</p>
        <div class="fdbtns"><button type="button" class="btn small ghost" data-undo>Restore the old numbers</button>${r.report ? '<button type="button" class="btn small" data-report>Sensitivity report</button>' : ''}</div>
        ${r.whole ? '<p class="muted small">There is no sensitivity report when some cells must be whole numbers (same as in Excel).</p>' : ''}${r.idle?.length ? `<p class="small svwarn"><b>Check ${esc(r.idle.join(', '))}.</b> ${r.idle.length > 1 ? 'These cells stand' : 'This cell stands'} on the left side of a constraint, but ${r.idle.length > 1 ? 'they hold' : 'it holds'} no formula. So this rule does nothing. Usually a “used” formula belongs there.</p>` : ''}${r.noReport ? `<p class="muted small">${esc(r.noReport)}</p>` : ''}<div class="svrep hidden"></div>`;
      if (r.report) d.querySelector('.svrep').innerHTML = reportHTML(r.report, view);
      out.scrollIntoView({ block: 'nearest' });
    }, 30);
  };
  d.addEventListener('mousedown', (e) => { if (e.target.closest('[data-pick]')) e.preventDefault(); });
  d.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.x !== undefined) return d.close();
    if (b.dataset.pick) { set(b.dataset.pick, picked()); const i = d.querySelector(`[data-k="${b.dataset.pick}"]`); i.value = get(b.dataset.pick); i.classList.remove('ansglow'); void i.offsetWidth; i.classList.add('ansglow'); return; }
    if (b.dataset.add !== undefined) { st.constraints.push({ l: '', op: '<=', r: '' }); keep(); draw(); d.querySelector(`[data-k="l${st.constraints.length - 1}"]`).focus(); return; }
    if (b.dataset.del) { st.constraints.splice(+b.dataset.del, 1); keep(); draw(); d.querySelector('[data-add]').focus(); return; }
    if (b.dataset.solve !== undefined) return solve();
    if (b.dataset.undo !== undefined && before) { write(before.cells, before.x); d.querySelector('.svout').innerHTML = '<p class="muted small">The old numbers are back.</p>'; d.querySelector('[data-solve]').focus({ preventScroll: true }); return; }
    if (b.dataset.report !== undefined) { const p = d.querySelector('.svrep'); p.classList.toggle('hidden'); d.classList.toggle('wide', !p.classList.contains('hidden')); if (!p.classList.contains('hidden')) p.scrollIntoView({ block: 'nearest' }); }
  });
  d.addEventListener('keydown', (e) => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); if (e.key === 'Escape') d.close(); else if (e.key === 'Enter' && e.target.dataset.k) { e.preventDefault(); solve(); } });
  // drag the window by its title
  d.addEventListener('pointerdown', (e) => {
    const hd = e.target.closest('.fdhead'); if (!hd || e.target.closest('button')) return;
    const r = d.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top; hd.setPointerCapture(e.pointerId);
    const mv = (ev) => { d.style.inset = 'auto'; d.style.left = Math.max(0, Math.min(innerWidth - 80, ev.clientX - dx)) + 'px'; d.style.top = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy)) + 'px'; };
    hd.addEventListener('pointermove', mv); hd.addEventListener('pointerup', () => hd.removeEventListener('pointermove', mv), { once: true });
  });
  const bye = () => d.close(); window.addEventListener('hashchange', bye);
  // the phone was turned, or the browser window got smaller: a dragged window must not stay outside the screen
  const back = () => { const r = d.getBoundingClientRect(); if (r.top > innerHeight - 40 || r.left > innerWidth - 80) d.style.inset = d.style.left = d.style.top = ''; }; window.addEventListener('resize', back);
  // New numbers, the next question: the sheet of this window is gone from the page, so the window must go too
  const gone = new MutationObserver(() => { if (!view.fbar.isConnected) d.close(); }); gone.observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  const opener = document.activeElement;
  d.addEventListener('close', () => { gone.disconnect(); if (d.contains(document.activeElement) && opener?.isConnected) opener.focus({ preventScroll: true }); window.removeEventListener('hashchange', bye); window.removeEventListener('resize', back); d.remove(); if (dlg === d) dlg = null; });
  d.show();
  // a touch screen: do not open the keyboard before the student taps a box
  if (matchMedia('(hover: none) and (pointer: coarse)').matches) { d.tabIndex = -1; d.focus({ preventScroll: true }); } else d.querySelector('[data-k="objective"]').focus({ preventScroll: true });
  // phone, tablet: the window stands at the bottom, so bring the sheet to the top of the screen, above it
  if (innerWidth <= 980 && innerHeight > 500) window.scrollBy(0, view.fbar.getBoundingClientRect().top - (document.querySelector('.top')?.getBoundingClientRect().bottom || 0) - 6);
  if (!st.objective && cellsOf(view.sel) && String(view.model.get(view.sel))[0] === '=') { set('objective', view.sel); d.querySelector('[data-k="objective"]').value = view.sel; }
}

// Excel's sensitivity report. The label comes from the text cell to the left of a cell or above it.
function reportHTML(rep, view) {
  const name = (ref) => {
    const isText = (r) => { const v = view.valueOf(r); return typeof v === 'string' && v.trim() ? v.trim().slice(0, 28) : ''; };
    const c = ref.charCodeAt(0), r = +ref.slice(1); let row = '', col = '';
    for (let k = c - 1; k >= 65 && !row; k--) row = isText(String.fromCharCode(k) + r);
    for (let k = r - 1; k >= 1 && !col; k--) col = isText(ref[0] + k);
    return esc([row, col].filter(Boolean).join(', '));
  };
  const table = (head, rows) => `<div class="svscroll"><table><tr>${head.map((x) => `<th>${x}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`;
  return `<h4>Decisions (changing cells)</h4>${table(['Cell', 'Name', 'Final value', 'Reduced cost', 'Objective coefficient', 'Allowable increase', 'Allowable decrease'], rep.vars.map((v) => [v.cell, name(v.cell), num(v.value), num(v.reduced), num(v.coef), num(v.inc), num(v.dec)]))}
    <h4>Constraints</h4>${rep.cons.length ? table(['Cell', 'Name', 'Final value', 'Shadow price', 'Right-hand side', 'Allowable increase', 'Allowable decrease'], rep.cons.map((k) => [k.cell, name(k.cell), num(k.value), num(k.shadow), num(k.rhs), num(k.inc), num(k.dec)])) : '<p class="muted small">No constraints.</p>'}
    <p class="muted small"><b>Shadow price</b>: how much the objective changes when the right-hand side goes up by 1, as long as you stay inside the allowable increase and decrease. <b>Reduced cost</b>: how far a decision that is 0 is from being worth using.${rep.other ? ' At least one other plan is just as good as this one.' : ''}</p>`;
}
