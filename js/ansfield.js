// Answer boxes that take a number from the spreadsheet.
// "← cell" or pasting a copied cell puts the cell's NUMBER in the box, shown tidy (at most 3 decimals, thousand
// separators), while the full number of the cell is what counts. The box stays linked to the cell as long as the
// text in it is the text we put there: change the cell and the box follows; type over it and it is a normal answer.
// A typed plain number gets thousand separators when the box loses focus. Typing a cell name (B7) still works.
const reduceMotion = () => document.documentElement.classList.contains('nomotion') || document.documentElement.classList.contains('still') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const fmtAns = (v) => {
  if (typeof v !== 'number' || !isFinite(v)) return '';
  const a = Math.abs(v);
  if (a !== 0 && a < 0.001) return String(+v.toPrecision(3));
  return (v + 0 === 0 ? 0 : v).toLocaleString('en-US', { maximumFractionDigits: 3 }); // never -0
};
// 1234567.891 -> 1,234,567.891 (keeps every typed decimal)
const group = (t) => { const m = t.match(/^(-?)(\d+)(\.\d+)?$/); return m ? m[1] + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (m[3] || '') : t; };
const COLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// links: an object kept by the page ({ key: { ref, txt, v } }), saved with the rest of its state
export function wireAnswer(inp, key, { view, links, save, canRefresh = () => true, onFollow = () => {} }) {
  // a small “from B6” in the box: this answer follows that cell
  const tag = document.createElement('span'); tag.className = 'fromtag hidden'; tag.title = 'This answer follows the cell. Type over it to break the link.'; if (inp.closest('.ainput')) inp.after(tag);
  const showTag = () => { const l = links[key], on = !!(l && l.ref && inp.value.trim() === l.txt); tag.classList.toggle('hidden', !on); inp.classList.toggle('linked', on); if (on) { tag.textContent = `from ${l.ref}`; const box = inp.parentElement; tag.style.right = `${Math.max(8, box.clientWidth - inp.offsetLeft - inp.offsetWidth + 8)}px`; } };
  inp.addEventListener('input', showTag);
  const put = (txt) => { inp.value = txt; inp.dispatchEvent(new Event('input', { bubbles: true })); };
  const linkTo = (ref, from) => {
    const v = view.valueOf(ref);
    if (typeof v !== 'number' || !isFinite(v)) { delete links[key]; save(); put(ref); return; } // empty or error: keep the cell name, so Check can say why
    const txt = fmtAns(v); links[key] = { ref, txt, v }; save(); put(txt);
    fly(from || view.inputs?.[ref], inp, txt);
  };
  inp.addEventListener('paste', (e) => {
    const text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
    const c = view.clip;
    if (c && c.text === text && c.g && c.g.c1 === c.g.c2 && c.g.r1 === c.g.r2) { e.preventDefault(); linkTo(COLS[c.g.c1] + (c.g.r1 + 1)); return; }
    const t = text.trim();
    if (/^-?\d+\.\d{4,}$/.test(t)) { e.preventDefault(); const v = parseFloat(t), txt = fmtAns(v); links[key] = { txt, v }; save(); put(txt); }
  });
  inp.addEventListener('blur', () => {
    const t = inp.value.trim(), l = links[key];
    if (l && t === l.txt) return;
    if (/^-?\d{4,}(\.\d+)?$/.test(t)) put(group(t));
  });
  const refresh = () => {
    const l = links[key];
    if (!l || !l.ref || inp.value.trim() !== l.txt || !canRefresh()) return;
    const v = view.valueOf(l.ref);
    if (v && v.error) { const ref = l.ref; delete links[key]; save(); put(ref); onFollow(); return; } // the cell shows an error now: an old number must not stay in the box
    if (typeof v !== 'number' || !isFinite(v) || v === l.v) return;
    l.v = v; l.txt = fmtAns(v); save(); put(l.txt); onFollow();
  };
  // keeps the number and lets the cell go, before Goal Seek or Solver tries other inputs. true = there was a link
  const freeze = () => { const l = links[key]; if (!l || !l.ref || inp.value.trim() !== l.txt) return false; delete l.ref; save(); showTag(); return true; };
  showTag();
  return { linkTo, refresh, freeze };
}

// the answer for a box: the linked full number when the box still shows our text, else read the text
export function answerFrom(txt, link, read) {
  if (link && String(txt || '').trim() === link.txt && typeof link.v === 'number') return { v: link.v, pct: false };
  return read(txt);
}

// a small chip with the number glides from the cell to the answer box, then the box glows once
export function fly(fromEl, toEl, txt) {
  toEl.classList.remove('ansglow'); void toEl.offsetWidth; toEl.classList.add('ansglow');
  setTimeout(() => toEl.classList.remove('ansglow'), 900);
  if (!fromEl || reduceMotion()) return;
  const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const chip = document.createElement('div'); chip.className = 'ansfly'; chip.textContent = txt;
  chip.style.left = a.left + 'px'; chip.style.top = a.top + 'px'; chip.style.minWidth = a.width + 'px'; chip.style.height = a.height + 'px';
  document.body.appendChild(chip);
  const dx = b.left + 10 - a.left, dy = b.top + (b.height - a.height) / 2 - a.top;
  const an = chip.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(1)`, opacity: 1, offset: 0.85 }, { transform: `translate(${dx}px,${dy}px) scale(.96)`, opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.3,.7,.2,1)' });
  an.onfinish = an.oncancel = () => chip.remove();
}

// "Explain my mistake" is loaded when it is first used. Was it the loading that failed (no internet), or something else?
export const loadHelp = (get) => get().catch((e) => { throw e instanceof SyntaxError ? e : Object.assign(new Error('not loaded'), { notLoaded: true }); });
export const helpError = (e) => (e && e.notLoaded ? '<p>This help could not load. Check your internet and press the button again.</p>' : '<p>Sorry, I could not read this spreadsheet. Compare your steps with the solution.</p>');
