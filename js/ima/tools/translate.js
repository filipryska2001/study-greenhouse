// Writes the Excel steps of a calculation question (q.sheet, see ../kit.js) in the language of R and SPSS.
// Nothing is written by hand per question, so a new question or a new variation has its R and SPSS solution at once.
// tests/check.mjs runs every translated solution and compares it with the right answer.

// ---- names: "Variances of the questions" → variances, "R² with trust" → r2_with_trust ----
const SKIP = new Set(['of', 'the', 'to', 'a', 'an', 'in', 'for', 'your', 'on', 'is', 'and']);
const TAKEN = new Set(['if', 'else', 'for', 'in', 'next', 'break', 'while', 'repeat', 'function', 'true', 'false', 'null', 'na', 'nan', 'inf', 'all', 'and', 'by', 'eq', 'ge', 'gt', 'le', 'lt', 'ne', 'not', 'or', 'to', 'with']);
const words = (t) => String(t).replace(/<[^>]+>/g, '').replace(/\([^)]*\)/g, ' ').replace(/²/g, '2').replace(/[’']/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((w) => w && !SKIP.has(w));
const slug = (t) => { const s = words(t).slice(0, 4).join('_') || 'x'; return /^[a-z]/.test(s) && !TAKEN.has(s) ? s : `x_${s}`; };

const COL = 'BCDEFGHIJKLMNOP';
// raw = the numbers are the answers of several people, and the question asks for something SPSS and SmartPLS show in a table
const RAW = /^=(STDEV\.S|VAR\.S|AVERAGE|MEDIAN)\(B1:[A-Z]1\)$/;
export function names(q) {
  const used = new Set(), one = (n) => { let k = n, i = 2; while (used.has(k)) k = `${n}_${i++}`; used.add(k); return k; };
  const rows = q.sheet[0].map(([label, ...vals]) => {
    const [head, tail] = String(label).split(':'), parts = tail ? tail.split(',').map((x) => x.trim()) : [];
    if (vals.length === 1) return { label, vals, each: [one(slug(label))] };
    if (parts.length === vals.length) return { label, vals, each: parts.map((p) => one(slug(`${head} ${p}`))) };
    const w = words(label), v = one(w[0] && /[^s]s$/.test(w[0]) ? w[0] : slug(label)), stem = v.replace(/s$/, '');
    return { label, vals, vec: v, each: vals.map((_, i) => one(`${stem}${i + 1}`)) };
  });
  const n = q.sheet[1].length, end = one(slug(String(q.label).replace(/ in %$/, '')));
  return { rows, steps: q.sheet[1].map((_, i) => (i === n - 1 ? end : one(`step${i + 1}`))), raw: rows.length === 1 && !!rows[0].vec && RAW.test(q.sheet[2] || '') };
}

// ---- Excel formula → tree ----
function parse(src) {
  const t = String(src).replace(/^=/, '').match(/\{\d\}|[A-Z][A-Z.]*(?=\()|\$?[A-Z]\$?\d+|\d+\.?\d*|[-+*/^(),:]/g) || []; let i = 0;
  if (t.join('') !== String(src).replace(/^=/, '').replace(/\s/g, '')) throw new Error(`cannot translate ${src}`);
  const cell = (c) => ({ k: 'cell', c: COL.indexOf(c.replace(/\$/g, '')[0]), r: +c.replace(/\$/g, '').slice(1) - 1 });
  const atom = () => {
    const x = t[i++];
    if (x === '(') { const v = sum(); if (t[i++] !== ')') throw new Error(`bracket in ${src}`); return v.k === 'bin' ? { ...v, par: true } : v; }
    if (x === '-') return { k: 'neg', a: pow() };
    if (/^\{/.test(x)) return { k: 'step', n: +x[1] };
    if (/^\$?[A-Z]\$?\d+$/.test(x)) { const a = cell(x); if (t[i] !== ':') return a; i++; return { k: 'range', a, b: cell(t[i++]) }; }
    if (/^[A-Z]/.test(x || '')) { i++; const args = []; while (t[i] !== ')') { args.push(sum()); if (t[i] === ',') i++; else if (t[i] !== ')') throw new Error(`bracket in ${src}`); } i++; return { k: 'call', f: x, args }; }
    if (!/^\d/.test(x || '')) throw new Error(`cannot translate ${src}`);
    return { k: 'num', v: x };
  };
  const bin = (next, ops) => () => { let v = next(); while (ops.includes(t[i])) { const op = t[i++]; v = { k: 'bin', op, a: v, b: next() }; } return v; };
  const pow = bin(atom, ['^']), mul = bin(pow, ['*', '/']), sum = bin(mul, ['+', '-']);
  const v = sum(); if (i < t.length) throw new Error(`cannot translate ${src}`);
  return v;
}
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
// prints a tree. L = the language: { cell, step, call, op }
function print(n, L, p = 0, right = false) {
  if (n.k === 'num') return n.v;
  if (n.k === 'step') return L.step(n.n);
  if (n.k === 'cell') return L.cell(n);
  if (n.k === 'neg') { const s = `-${print(n.a, L, 3)}`; return p > 0 ? `(${s})` : s; }
  if (n.k === 'range') return L.range(n);
  if (n.k === 'call') { const [s, own] = [].concat(L.call(n.f, n.args, (a, q = 0) => print(a, L, q))); return own && p >= own ? `(${s})` : s; }
  const v = L.sum?.(n); if (v) return v;
  const me = PREC[n.op], s = `${print(n.a, L, me - (n.op === '^' ? 0 : 1) + 0.5)}${n.op === '^' ? L.pow : ` ${n.op} `}${print(n.b, L, me, true)}`;
  return p >= me || (right && p === me) || (n.par && p && PREC[n.op] === 1) ? `(${s})` : s;
}

// ---- R ----
function rLang(N) {
  const row = (r) => { if (!N.rows[r]) throw new Error('cell outside the data'); return N.rows[r]; };
  const cell = ({ r, c }) => { const w = row(r); if (!w.each[c]) throw new Error('empty cell'); return w.vec ? `${w.vec}[${c + 1}]` : w.each[c]; };
  const range = ({ a, b }) => {
    const w = row(a.r); if (a.r === b.r && w.vec) return a.c === 0 && b.c === w.vals.length - 1 ? w.vec : `${w.vec}[${a.c + 1}:${b.c + 1}]`;
    const l = []; for (let r = a.r; r <= b.r; r++) for (let c = a.c; c <= b.c; c++) l.push(cell({ r, c })); return `c(${l.join(', ')})`;
  };
  const F = { AVERAGE: 'mean', SUM: 'sum', COUNT: 'length', SQRT: 'sqrt', 'STDEV.S': 'sd', 'VAR.S': 'var', MIN: 'min', MAX: 'max', MEDIAN: 'median', ABS: 'abs' };
  const L = {
    pow: '^', cell, range, step: (n) => N.steps[n - 1],
    call: (f, a, pr) => {
      if (f === 'SUMSQ' && a.length === 1) return `sum(${pr(a[0], 3)}^2)`;
      if (f === 'ROUNDUP' && a[1]?.v === '0') return `ceiling(${pr(a[0])})`;
      if (!F[f]) throw new Error(`no R for ${f}`);
      return `${F[f]}(${a.length > 1 ? `c(${a.map((x) => pr(x)).join(', ')})` : pr(a[0])})`;
    },
    // (B1-m)^2+(C1-m)^2+(D1-m)^2 → sum((answers - m)^2)
    sum: (n) => {
      if (n.op !== '+') return '';
      const l = []; let x = n; while (x.k === 'bin' && x.op === '+') { l.unshift(x.b); x = x.a; } l.unshift(x);
      const w = N.rows.findIndex((r) => r.vec && r.vals.length === l.length); if (w < 0) return '';
      const form = l.map((t, i) => { let ok = false; const s = JSON.stringify(t, (k, v) => { if (v && v.k === 'cell' && v.r === w) { if (v.c === i) { ok = true; return { k: 'all' }; } return { k: 'no' }; } return v; }); return ok ? s : ''; });
      if (!form[0] || form.some((s) => s !== form[0]) || form[0].includes('"no"')) return '';
      const one = print(l[0], { ...L, sum: null, cell: (c) => (c.r === w ? N.rows[w].vec : cell(c)) });
      return `sum(${/^\(([^()]*)\)$/.test(one) ? one.slice(1, -1) : one})`;
    },
  };
  return L;
}
const cache = new WeakMap(), memo = (q, k, f) => { let m = cache.get(q); if (!m) cache.set(q, m = {}); return (m[k] ||= f()); };
// { data: ['loadings <- c(0.8, 0.7)'], code: ['step1 <- sum(loadings^2)', ...], short }
export const inR = (q) => memo(q, 'r', () => {
  const N = names(q), L = rLang(N);
  return { N, data: N.rows.flatMap((r) => (r.vec ? [`${r.vec} <- c(${r.vals.join(', ')})`] : r.each.map((n, i) => `${n} <- ${r.vals[i]}`))),
    code: q.sheet[1].map((f, i) => `${N.steps[i]} <- ${print(parse(f), L)}`), short: q.sheet[2] ? print(parse(q.sheet[2]), L) : '' };
});

// ---- SPSS: every number is a variable, and there is one row ----
function sLang(N) {
  const cell = ({ r, c }) => { const n = N.rows[r]?.each[c]; if (!n) throw new Error('cell outside the data'); return n; };
  const list = ({ a, b }) => { const l = []; for (let r = a.r; r <= b.r; r++) for (let c = a.c; c <= b.c; c++) l.push(cell({ r, c })); return l; };
  const range = (n) => (n.a.r === n.b.r && n.b.c - n.a.c > 1 ? `${cell(n.a)} TO ${cell(n.b)}` : list(n).join(', '));
  const F = { AVERAGE: 'MEAN', SUM: 'SUM', COUNT: 'NVALID', SQRT: 'SQRT', 'STDEV.S': 'SD', 'VAR.S': 'VARIANCE', MIN: 'MIN', MAX: 'MAX', MEDIAN: 'MEDIAN', ABS: 'ABS' };
  return { pow: '**', cell, range, step: (n) => N.steps[n - 1], call: (f, a, pr) => {
    if (f === 'SUMSQ') return [a.flatMap((x) => (x.k === 'range' ? list(x).map((n) => `${n}**2`) : [`${pr(x, 3)}**2`])).join(' + '), 1];
    if (f === 'ROUNDUP') return pr(a[0]); // SPSS has no function for this: the student rounds the last number
    if (!F[f]) throw new Error(`no SPSS for ${f}`);
    return `${F[f]}(${a.map((x) => pr(x)).join(', ')})`;
  } };
}
// { vars: [[name, value]], code: ['COMPUTE step1 = ...'], raw: the answers stand under each other, and the menu gives the result }
export const inSpss = (q) => memo(q, 's', () => {
  const N = names(q), L = sLang(N);
  if (N.raw) { const v = N.rows[0].vec; return { N, raw: v, vars: [[v, ...N.rows[0].vals]], code: [`DESCRIPTIVES VARIABLES=${v}\n  /STATISTICS=MEAN STDDEV VARIANCE MIN MAX.`], short: '' }; }
  return { N, vars: N.rows.flatMap((r) => r.each.map((n, i) => [n, r.vals[i]])), code: q.sheet[1].map((f, i) => `COMPUTE ${N.steps[i]} = ${print(parse(f), L)}.`), short: q.sheet[2] ? print(parse(q.sheet[2]), L) : '', up: /^=ROUNDUP\(/.test(q.sheet[1][q.sheet[1].length - 1]) };
});
