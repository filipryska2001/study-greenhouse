// Small helpers shared by the lecture and exam generators.
import { n } from '../core.js';
import * as F from '../fin.js';
import { noteRounding } from '../arith.js';
import { helper } from '../refs/helper.js';

// Price of a coupon bond. c = coupon rate, y = yield (both per year), t = years, m = coupons per year.
export const bond = (c, y, t, face = 1000, m = 1) => -F.pv(y / m, t * m, (c * face) / m, face);

export const sum = (a) => a.reduce((x, y) => x + y, 0);

// NPV of cash flows that start at year 0.
export const npv0 = (r, cfs) => cfs.reduce((a, c, i) => a + c / Math.pow(1 + r, i), 0);

// HTML table for the problem text. First column is left-aligned.
export const table = (head, rows) => `<table class="data"><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;

// Cash-flow table for one or more projects: names = ['A','B'], cfs = [[...],[...]] starting at year 0.
export const cfTable = (names, cfs) => table(['Year', ...names], cfs[0].map((_, i) => [i, ...cfs.map((c) => n(c[i], 0))]));

// Spreadsheet rows for the same thing (label in A, values in B, C...).
export const cfData = (names, cfs) => [['Year', ...names], ...cfs[0].map((_, i) => [i, ...cfs.map((c) => c[i])])];

// "a/b^1 + c/b^2" style text
export const pvText = (cfs, r, start = 1) => cfs.map((c, i) => `${n(c, c % 1 ? 2 : 0)}/${+(1 + r).toFixed(4)}^${i + start}`).join(' + ');

// Invented company and people names so every version reads like a new case.
const FIRMS = ['Nordlys Energi A/S', 'Fjordline Foods', 'Birkely Møbler A/S', 'Havbrise Shipping', 'Kastanje Software', 'Lindegaard Pharma', 'Solsikke Bikes', 'Granit Byg A/S', 'Tangkrogen Robotics', 'Mosevang Dairy', 'Klitrose Hotels', 'Egeskov Tools', 'Vesterhav Wind', 'Rosenholm Media', 'Bøgelund Paper', 'Strandvejen Coffee', 'Hyldeblomst Drinks', 'Skovsø Logistics'];
const PEOPLE = ['Freja', 'Magnus', 'Ida', 'Oskar', 'Signe', 'Malthe', 'Alma', 'Viggo', 'Clara', 'Emil', 'Nora', 'Anton', 'Karla', 'Storm', 'Liva', 'Aksel'];
export const firm = (r) => r.pick(FIRMS);
export const person = (r) => r.pick(PEOPLE);
export const two = (r, arr) => r.shuffle(arr).slice(0, 2);
export const firms2 = (r) => two(r, FIRMS);

// Black–Scholes with continuous compounding. Returns d1, d2, call and put.
export function bs(S, E, r, sig, T) {
  const d1 = (Math.log(S / E) + (r + sig * sig / 2) * T) / (sig * Math.sqrt(T)), d2 = d1 - sig * Math.sqrt(T);
  const call = S * F.normsdist(d1) - E * Math.exp(-r * T) * F.normsdist(d2);
  return { d1, d2, n1: F.normsdist(d1), n2: F.normsdist(d2), call, put: call + E * Math.exp(-r * T) - S };
}

// Three hints, opened one at a time by the student. The app shows the hints of the first answer that is not yet right.
// 1 = which kind of problem and which formula (`how`), 2 = what is what (`vars`), 3 = how to set up the calculation, without results.
// Hint 3 is built from the solution steps that lead to that answer (matched through the step's result).
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmts = (v) => [n(v), n(v, 0), n(v, 4), (v * 100).toFixed(2) + '%', (v * 100).toFixed(4) + '%', ...[2, 3, 4, 5].map((d) => (+v.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }))];
const stepList = (steps) => `<ol>${steps.map((st) => `<li>${st.t}${st.x ? ` <code>${esc(st.x)}</code>` : ''}</li>`).join('')}</ol>`;
// ---- hint 3 from the model solution sheet (refs/l<n>.js), the same steps "Explain my mistake" checks against ----
// no lookbehind here: Safari before 16.4 refuses the whole file. Group 1 is the sign before the cell, give it back.
const CELL = /(^|[^A-Za-z0-9_$.])\$?([A-H])\$?(\d{1,3})(?::\$?([A-H])\$?(\d{1,3}))?(?![A-Za-z0-9_(])/g;
function cellsIn(f) {
  const out = []; String(f).replace(CELL, (m, pre, c1, r1, c2, r2) => { if (!c2) { out.push(c1 + r1); return m; }
    for (let c = c1.charCodeAt(0); c <= c2.charCodeAt(0); c++) for (let r = +r1; r <= +r2; r++) out.push(String.fromCharCode(c) + r); return m; });
  return out;
}
function dataLabels(ex) {
  const raw = {}; ex.data.forEach((row, i) => row.forEach((v, c) => { if (v !== '' && v !== null && v !== undefined) raw['ABCDEFGH'[c] + (i + 1)] = v; }));
  const isTxt = (v) => typeof v === 'string' && v.trim() !== '' && !/^[-+]?[\d.,]+%?$/.test(v.trim());
  let hr = 0; for (let r = 1; r <= 12 && !hr; r++) if (isTxt(raw['A' + r]) && isTxt(raw['B' + r])) hr = r;
  const head = (c) => (hr && isTxt(raw[c + hr]) ? String(raw[c + hr]) : '');
  const label = (ref) => { const c = ref[0], r = +ref.slice(1), inT = hr && r > hr, left = raw['A' + r];
    if (c === 'A') return inT && head('A') ? `${head('A')} ${left}` : '';
    const leftNum = left !== undefined && !isTxt(left);
    const row = left === undefined ? '' : leftNum ? (inT && head('A') ? `${head('A')} ${left}` : '') : String(left);
    const col = inT && head(c) && (leftNum || raw['C' + r] !== undefined) ? head(c) : '';
    return row && col ? (leftNum ? `${col}, ${row}` : `${row}, ${col}`) : row || col; };
  return { raw, label };
}
// Per answer: the model steps on the way to it, the numbers it needs, and what it is in words.
// Every hint stands on its own: only earlier ANSWERS are taken as known. Other cells from an earlier part are listed
// again, or (when there are many) named after their step.
export function refHints(ex, ref) {
  if (!ref || !ref.cells || !Array.isArray(ref.answers) || ref.answers.length !== ex.answers.length) return null;
  const { raw, label } = dataLabels(ex), order = Object.keys(ref.cells), names = ref.names || {};
  const nameOf = (c) => { const nm = String(names[c] || ''), k = nm.indexOf(':'); return k > 0 ? [nm.slice(0, k), nm.slice(k + 1).trim()] : [nm, '']; };
  const low = (t) => (/^[A-Z][a-z]/.test(t) || /^[A-Z] /.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t);
  const shown = (v) => (typeof v === 'number' && Math.abs(v) >= 1000 ? v.toLocaleString('en-US', { maximumFractionDigits: 4 }) : String(v).replace(/^-/, '−'));
  const known = new Map(); // answer cell -> how a later part calls it
  const seenBefore = new Set(); // helper cells of earlier parts
  return ref.answers.map((ans, ai) => {
    // the cells this answer needs, each one after the cells it is built from
    const walk = (stop) => { const out = [], seen = new Set(), go = (c) => { if (seen.has(c) || ref.cells[c] === undefined || (c !== ans && stop(c))) return; seen.add(c); [...new Set(cellsIn(ref.cells[c]))].sort((x, y) => order.indexOf(x) - order.indexOf(y)).forEach(go); out.push(c); }; go(ans); return out; };
    let mine = walk((c) => known.has(c));
    const again = mine.filter((c) => seenBefore.has(c)).length;
    if (again > 3) mine = walk((c) => known.has(c) || seenBefore.has(c));
    const num = new Map(mine.map((c, i) => [c, i + 1])), told = new Set(), needs = [], needsOld = [];
    const callIt = (q) => (known.has(q) ? known.get(q) : low(nameOf(q)[0]));
    const items = mine.map((c) => {
      const [title, rest] = nameOf(c), legend = [];
      const one = (q) => { if (num.has(q)) return `[step ${num.get(q)}]`; if (!needsOld.includes(callIt(q))) needsOld.push(callIt(q)); return `[${callIt(q)}]`; };
      const f = String(ref.cells[c]).replace(CELL, (whole, pre, c1, r1, c2) => pre + ((m) => {
        const all = cellsIn(m).filter((q) => ref.cells[q] !== undefined || raw[q] !== undefined);
        const own = all.filter((q) => ref.cells[q] !== undefined);
        if (own.length) {
          if (all.length === 1) return one(all[0]);
          const ks = all.map((q) => num.get(q));
          if (ks.every((k, i) => k && k === ks[0] + i)) return `[steps ${ks[0]} to ${ks[ks.length - 1]}]`;
          if (ks.every((k) => !k) && !all.some((q) => known.has(q))) { const t = `${callIt(all[0])} … ${callIt(all[all.length - 1])}`; if (!needsOld.includes(t)) needsOld.push(t); return `[${t}]`; }
          return all.map(one).join(',');
        }
        const fresh = all.filter((q) => !told.has(q));
        if (fresh.length) {
          all.forEach((q) => told.add(q));
          const l1 = label(all[0]), l2 = label(all[all.length - 1]);
          if (l1) legend.push(`${m} = ${esc(l1)}${c2 && l2 && l2 !== l1 ? ' … ' + esc(l2) : ''}`);
          needs.push(c2 ? `${esc(l1)}${l2 && l2 !== l1 ? ' … ' + esc(l2) : ''} (cells ${m})` : `${esc(l1)}${l1 ? ' ' : ''}(cell ${m}) = ${esc(shown(raw[m.replace(/\$/g, '')]))}`);
        }
        return m;
      })(whole.slice(pre.length)));
      const f12 = f.replace(/\((?:3\*4|2\*6)\)/g, '12');
      return `<li><b>${esc(title)}</b>${rest ? `: ${esc(rest)}` : ''} <code>${esc(f12)}</code>${legend.length ? `<br><span class="muted small">${legend.join(' · ')}</span>` : ''}</li>`;
    });
    const lab = String(ex.answers[ai].label || `answer ${ai + 1}`).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
    known.set(ans, lab.length > 60 ? `your answer ${ai + 1}` : `your ${low(lab)}`);
    mine.forEach((c) => seenBefore.add(c));
    const [title, rest] = nameOf(ans);
    return { setup: `<ol>${items.join('')}</ol>`, needs: [...needs, ...needsOld.map((t) => `${esc(t)} (from an earlier part)`)], what: `<b>${esc(title)}</b>${rest ? `: ${esc(rest)}` : ''}.` };
  });
}
// "1 years" becomes "1 year" (but 11 years and 0.1 years stay)
const oneYear = (t) => String(t).replace(/(^|[^\d.,])1 years\b/g, (_, a) => `${a}1 year`);
export function withHints(e, refs) {
  return { ...e, gen(rng) {
    const ex = e.gen(rng);
    ['text', 'how', 'vars'].forEach((k) => { if (ex[k]) ex[k] = oneYear(ex[k]); });
    ex.steps = ex.steps.map((st) => noteRounding({ ...st, t: oneYear(st.t) }));
    const how = ex.how || 'Decide what is being asked for: a value today, a value in the future, a payment, a rate or a number of periods. The <b>Formulas</b> button lists the formulas of this lecture.';
    const vars = ex.vars || `The given numbers: ${ex.data.filter((d) => d[1] !== '' && d[1] != null).map((d) => `${esc(d[0])} = ${esc(d[1])}`).join(' · ')}`;
    const calc = ex.steps.filter((st) => st.x || st.v);
    let model = null;
    try { const f = refs && typeof refs === 'object' && refs[e.id]; if (f && globalThis.__HINT_REF !== 0) model = refHints(ex, f(ex, helper(ex))); } catch (_) { model = null; }
    let from = 0;
    ex.answers.forEach((a, ai) => {
      if (a.hints) return;
      const f = fmts(a.value);
      let idx = calc.findIndex((st, i) => i >= from && st.v && f.some((x) => String(st.v).includes(x)));
      if (idx < 0) idx = calc.findIndex((st, i) => i >= from && f.some((x) => st.t.includes(x)));
      const mine = idx < 0 ? calc.slice(from) : calc.slice(from, idx + 1);
      if (idx >= 0) from = idx + 1;
      const setup = a.setup || (model && model[ai].setup) || (mine.length ? stepList(mine) : stepList(calc));
      const many = ex.answers.length > 1, m = model && model[ai];
      const h1 = !many ? how : a.how || (ai === 0 ? (m ? `${how}<br>First you need: ${m.what}` : how) : m ? `${m.what}<br>The idea behind the whole exercise: ${how}` : `The idea behind the whole exercise: ${how}`);
      const need = many && m && m.needs.length && m.needs.length <= 10 ? `<b>For this answer you need:</b> ${m.needs.join(' · ')}` : '';
      const h2 = a.vars || (need ? `${need}<br><b>The whole exercise:</b> ${vars}` : vars);
      a.hints = [h1, h2, `Set it up like this and do the calculation yourself:${setup}`];
    });
    ex.hints = ex.answers[0].hints;
    ex.plain = [how, vars]; // the first two hints without cell addresses: the exam's short cases move the data to other rows
    return ex;
  } };
}
