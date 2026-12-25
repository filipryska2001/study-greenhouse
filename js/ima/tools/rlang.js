// A small R for practice: numbers, text, TRUE/FALSE, vectors, the usual operators and the functions of a first statistics course.
// It answers in the same form as R ("[1] 0.5589667") and with the same error messages, plus a tip in simple words.
export class RError extends Error { constructor(msg, tip = '') { super(msg); this.tip = tip; } }
const tooLong = () => new RError('Error: this line is too long for the practice version', 'Split it into smaller steps.');
const num = (v) => ({ t: 'num', v: [].concat(v) }), lgl = (v) => ({ t: 'lgl', v: [].concat(v) }), str = (v) => ({ t: 'str', v: [].concat(v) }), NIL = { t: 'null', v: [] };

// ---- reading ----
const RX = /[ \t\r\f\u00a0]+|#[^\n]*|(\n|;)|(\d+\.?\d*(?:[eE][-+]?\d+)?L?|\.\d+(?:[eE][-+]?\d+)?)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|((?:[A-Za-z]|\.(?!\d))[\w.]*|`[^`]+`)|(<-|<<-|->|\|>|<=|>=|==|!=|&&|\|\||%%|%\/%|%in%|::|\*\*|[-+*/^:(),=<>!&|[\]{}$~?])/y;
const KIND = [, 'nl', 'num', 'str', 'id', 'op'];
function lex(src) {
  const out = []; RX.lastIndex = 0; // a sign R does not know becomes the last token, so the lines before it still run
  while (RX.lastIndex < src.length) {
    const at = RX.lastIndex, m = RX.exec(src);
    if (!m) { const c = src[at]; out.push({ k: 'bad', at, end: at + 1, err: new RError(/["']/.test(c) ? 'Error: unexpected INCOMPLETE_STRING' : `Error: unexpected input in "${src.slice(src.lastIndexOf('\n', at - 1) + 1, at + 1)}"`, /[−–×÷²√“”]/.test(c) ? `R does not know the sign ${c}. Use the signs of your keyboard: - * / ^2 sqrt( ) "` : /["']/.test(c) ? 'A text needs a quotation mark at both ends.' : c === '%' ? 'R does not read 50%. Write 0.5 or 50 / 100.' : '') }); return out; }
    const k = m.findIndex((x, i) => i && x !== undefined); if (k > 0) out.push({ k: KIND[k], x: m[k] === '**' ? '^' : m[k], at, end: RX.lastIndex });
  }
  return out;
}
const PREC = { '||': 1, '|': 1, '&&': 2, '&': 2, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%%': 7, '%/%': 7, '%in%': 7, '|>': 7, ':': 8 };
// → { list: the finished statements, err: the first mistake, from, to: where the statement with the mistake stands }
export function read(src) {
  const T = lex(src), out = []; let i = 0, deep = 0, from = 0;
  const keep = (n, a) => { n.src = src.slice(T[a].at, T[i - 1].end).replace(/\s+/g, ' '); return n; }; // how the student wrote this part (see R.parts)
  const peek = () => { if (deep) while (T[i]?.k === 'nl' && T[i].x === '\n') i++; return T[i]; };
  const is = (x) => { const t = peek(); return !!t && t.k === 'op' && t.x === x; };
  const bad = (t) => {
    if (!t) { const z = T[T.length - 1]; throw new RError('Error: unexpected end of input', z?.k === 'op' && /^(<-|<<-|=|[-+*/^,])$/.test(z.x) && !deep ? `Something is missing after ${z.x}` : 'Something is not closed yet. Count the brackets: every ( needs a ).'); }
    if (t.err) throw t.err;
    const j = T.indexOf(t), b = T[j - 1], seen = src.slice(src.lastIndexOf('\n', t.at - 1) + 1, t.end), name = T.slice(0, j + 1).map((x) => (x.k === 'id' ? x.x : ' ')).join('_').split(' ').pop().replace(/^_/, '');
    const what = { num: 'numeric constant', id: 'symbol', str: 'string constant', nl: t.x === ';' ? "';'" : 'end of line' }[t.k] || `'${t.x}'`;
    const tip = t.x === ',' && b?.k === 'num' ? (b.x.includes('.') ? 'For several numbers, put c before the bracket: c(0.8, 0.7).' : 'Write decimals with a point: 0.8, not 0,8.') : t.x === ';' && deep ? 'Put a comma between the numbers: c(0.8, 0.7).' : t.x === '=' && (!b || b.k === 'nl') ? 'R needs no = at the start of a calculation.'
      : t.k === 'id' && b?.k === 'id' && ['<-', '='].includes(T[j + 1]?.x) ? `A name has no spaces. Write ${name}.` : t.x === ')' ? 'There is one ) too many, or a number is missing before it.' : ['id', 'num'].includes(t.k) && b && ['num', 'id'].includes(b.k) ? 'A sign is missing between these two. For times, always write *.' : '';
    throw new RError(`Error: unexpected ${what} in "${seen}"`, tip);
  };
  const need = (x) => { if (!is(x)) bad(peek()); i++; };
  const args = (end) => {
    const l = []; deep++;
    while (!is(end)) {
      const t = peek(); if (!t) bad();
      if (is(',')) { l.push({ e: null }); i++; continue; }
      let n; if ((t.k === 'id' || t.k === 'str') && T[i + 1]?.x === '=' && T[i + 1].k === 'op') { n = t.x.replace(/^["'`]|["'`]$/g, ''); i += 2; }
      l.push({ n, e: expr() }); if (is(',')) i++; else if (!is(end)) bad(peek());
    }
    i++; deep--; return l;
  };
  const atom = () => {
    const t = peek(), a0 = i; if (!t || t.k === 'nl') bad(t); i++;
    let v;
    if (t.k === 'num') v = { k: 'val', v: num(parseFloat(t.x)) };
    else if (t.k === 'str') v = { k: 'val', v: str(t.x.slice(1, -1).replace(/\\n/g, '\n').replace(/\\(.)/g, '$1')) };
    else if (t.k === 'id') {
      if (['if', 'for', 'while', 'function', 'repeat'].includes(t.x)) throw new RError(`Error: ${t.x} is not part of this practice R`, 'You do not need it here. Write the calculation line by line.');
      v = { k: 'id', x: t.x.replace(/`/g, '') };
      if (is('::')) { i++; const f = peek(); i++; v = { k: 'id', x: f?.x || '' }; }
    } else if (t.x === '(') { deep++; const e = expr(); need(')'); deep--; v = { k: 'par', e }; }
    else { i--; bad(t); }
    for (;;) {
      const n = T[i]; if (!n || n.k !== 'op') break;
      if (n.x === '(') { i++; v = { k: 'call', f: v, a: args(')') }; keep(v, a0); } else if (n.x === '[') { i++; v = { k: 'idx', o: v, a: args(']') }; }
      else if (n.x === '$') throw new RError('Error in $ : $ operator is invalid for atomic vectors', 'There is no data table here. Write only the name, for example mean(loadings).');
      else break;
    }
    return v;
  };
  const pow = () => { peek(); const a0 = i, b = atom(); if (is('^')) { i++; return keep({ k: 'bin', op: '^', a: b, b: un() }, a0); } return b; };
  const un = () => { if (is('-') || is('+')) { const op = T[i++].x; return { k: 'un', op, a: un() }; } return pow(); };
  const bin = (p) => {
    peek(); const a0 = i;
    let v = is('!') && p <= 3 ? (i++, { k: 'un', op: '!', a: bin(3) }) : un();
    for (;;) { const t = peek(); if (!t || t.k !== 'op' || !(PREC[t.x] >= p)) return v; i++; if (!T[i]) bad(); while (T[i]?.k === 'nl' && T[i].x === '\n') i++; v = keep({ k: 'bin', op: t.x, a: v, b: bin(PREC[t.x] + 1) }, a0); }
  };
  const expr = () => {
    const v = bin(0), t = peek(); if (!t || t.k !== 'op') return v;
    if (['<-', '<<-', '='].includes(t.x)) { i++; while (T[i]?.k === 'nl' && T[i].x === '\n') i++; return { k: 'set', to: v, e: expr() }; }
    if (t.x === '->') { i++; return { k: 'set', to: bin(0), e: v }; }
    return v;
  };
  try {
    while (i < T.length) {
      if (T[i].k === 'nl') { i++; continue; }
      from = T[i].at; deep = 0; const e = expr(); if (T[i] && T[i].k !== 'nl') bad(T[i]);
      out.push({ e, at: from, end: T[i - 1].end, src: src.slice(from, T[i - 1].end) });
    }
  } catch (err) {
    if (err instanceof RangeError) err = tooLong(); // thousands of brackets
    if (!(err instanceof RError)) throw err;
    const to = i < T.length ? src.indexOf('\n', T[i].at) : -1; return { list: out, err, from, to: to < 0 ? src.length : to };
  }
  return { list: out };
}

// ---- printing, with 7 digits like R ----
export function fmtNums(v) {
  let sig = 1, dec = 0, wide = 1;
  for (const x of v) {
    if (x === null || !isFinite(x)) continue;
    const [m, e] = Math.abs(x).toExponential(6).split('e'), d = m.replace('.', '').replace(/0+$/, '').length || 1;
    sig = Math.max(sig, d); dec = Math.max(dec, d - 1 - +e); wide = Math.max(wide, +e + 1);
  }
  const sci = wide + (dec ? dec + 1 : 0) > sig + (sig > 1 ? 1 : 0) + 4;
  return v.map((x) => (x === null ? 'NA' : Number.isNaN(x) ? 'NaN' : !isFinite(x) ? (x < 0 ? '-Inf' : 'Inf') : sci ? x.toExponential(sig - 1).replace(/e([-+])(\d)$/, 'e$10$2') : (+x.toFixed(Math.min(15, dec)) === 0 ? 0 : x).toFixed(Math.min(15, dec))));
}
const texts = (x) => (x.t === 'num' ? fmtNums(x.v) : x.t === 'lgl' ? x.v.map((b) => (b === null ? 'NA' : b ? 'TRUE' : 'FALSE')) : x.v.map((s) => (s === null ? 'NA' : `"${s}"`)));
// lines of { s: text, v: number }; v only on real numbers, so that they can be clicked
export function show(x, width = 60) {
  if (!x.v.length) return [[{ s: x.t === 'null' ? 'NULL' : `${{ num: 'numeric', lgl: 'logical', str: 'character' }[x.t]}(0)` }]];
  const t = texts(x), w = Math.max(...t.map((s) => s.length)), tag = String(t.length).length + 2, per = Math.max(1, Math.floor((width - tag) / (w + 1))), out = [];
  for (let i = 0; i < t.length; i += per) out.push([{ s: `[${i + 1}]`.padStart(tag) }, ...t.slice(i, i + per).flatMap((s, k) => [{ s: ' '.repeat(1 + w - s.length) }, x.t === 'num' && x.v[i + k] !== null ? { s, v: x.v[i + k] } : { s }])]);
  return out;
}

// ---- the functions ----
const nums = (x, f) => { if (!x || x.t === 'str') throw new RError(`Error in ${f} : non-numeric argument to mathematical function`, 'This is a text (with quotation marks). R can only calculate with numbers.'); return x.v.map((a) => (a === null ? null : +a)); };
const add = (v) => v.reduce((a, b) => a + b, 0), avg = (v) => add(v) / v.length, vari = (v) => { if (v.length < 2) return null; const m = avg(v); return add(v.map((x) => (x - m) ** 2)) / (v.length - 1); };
const med = (v) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export function phi(z) { // normal distribution function
  const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.5 * x);
  const r = t * Math.exp(-x * x - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return z >= 0 ? 1 - r / 2 : r / 2;
}
const half = (x, d) => { if (d > 15) return x; const k = 10 ** d, y = x * k, f = Math.floor(y); return (Math.abs(y - f - 0.5) < 1e-9 ? (f % 2 ? f + 1 : f) : Math.round(y)) / k; }; // R rounds a last 5 to the even digit
const all = (a, f) => a.filter((x) => x.n !== 'na.rm').flatMap((x) => nums(x.v, f)), keep = (a, v) => (a.find((x) => x.n === 'na.rm')?.v.v[0] ? v.filter((x) => x !== null) : v);
const sumup = (f, g) => (a) => { const v = keep(a, all(a, f)); return num(v.includes(null) ? null : g(v)); };
// a function that looks at ONE vector: mean(1, 2, 3) gives 1 in R, a trap worth a warning
const single = (f, g) => (a, W) => { const p = a.filter((x) => x.n === 'x'), more = a.some((x) => x.n !== 'x' && !(x.n === 'na.rm' && x.v.t === 'lgl')); if (!p.length) throw new RError(`Error in ${f}() : argument "x" is missing, with no default`, `Put the numbers in the brackets, for example ${f}(answers).`); if (more) W.push(`${f}() looks only at the first thing here. Put all numbers together with c( ), like ${f}(c(1, 2, 3)).`); const v = keep(a, nums(p[0].v, f)); return num(v.includes(null) ? null : g(v)); };
const map = (f, g) => (a) => { if (!a.length) throw new RError(`Error in ${f}() : 0 arguments passed to '${f}' which requires 1`); return num(nums(a[0].v, f).map((x) => (x === null ? null : g(x)))); };
const opt = (a, n, d) => { const x = a.find((y) => y.n === n)?.v; return x ? (x.t === 'num' ? +x.v[0] : x.v[0]) : d; };
const digits = (a, d, W) => { const k = opt(a, 'digits', d); if (k > 15) W.push(`You ask for ${k} decimals here. Write decimals with a point: 0.51, not 0,51.`); return k; };
const MAXLEN = 9999, long = (n) => { if (!(n <= MAXLEN)) throw new RError('Error: this practice R stops at 10,000 numbers', 'You only need a few numbers here.'); return n; };
const FN = {
  c: (a) => { const v = a.map((x) => x.v).filter((x) => x.t !== 'null'), t = v.some((x) => x.t === 'str') ? 'str' : v.some((x) => x.t === 'num') ? 'num' : 'lgl'; long(add(v.map((x) => x.v.length))); return v.length ? { t, v: v.flatMap((x) => (t === 'str' && x.t !== 'str' ? texts(x) : t === 'num' ? x.v.map((y) => (y === null ? null : +y)) : x.v)) } : NIL; },
  mean: single('mean', avg), sd: single('sd', (v) => { const s = vari(v); return s === null ? null : Math.sqrt(s); }), var: single('var', vari), median: single('median', med),
  sum: sumup('sum', add), prod: sumup('prod', (v) => v.reduce((x, y) => x * y, 1)), min: sumup('min', (v) => Math.min(...v)), max: sumup('max', (v) => Math.max(...v)), range: (a) => { const v = all(a, 'range'); return num([Math.min(...v), Math.max(...v)]); },
  length: (a) => num(a[0]?.v.v.length ?? 0), sqrt: (a, W) => { if (a[0]?.v.v.some((x) => x < 0)) W.push('NaNs produced. You cannot take the square root of a number below 0.'); return map('sqrt', Math.sqrt)(a); }, abs: map('abs', Math.abs), exp: map('exp', Math.exp), log: (a) => { const b = opt(a, 'base', Math.E); return map('log', (x) => (b === Math.E ? Math.log(x) : Math.log(x) / Math.log(b)))(a); }, log10: map('log10', Math.log10),
  ceiling: map('ceiling', (x) => Math.ceil(x - 1e-12)), floor: map('floor', Math.floor), round: (a, W) => { const d = digits(a, 0, W); return map('round', (x) => half(x, d))(a); }, signif: (a) => { const d = Math.max(1, Math.min(15, opt(a, 'digits', 6))); return map('signif', (x) => +x.toPrecision(d))(a); },
  rev: (a) => ({ t: a[0].v.t, v: [...a[0].v.v].reverse() }), sort: (a) => { const v = nums(a[0].v, 'sort').filter((x) => x !== null).sort((x, y) => x - y); return num(opt(a, 'decreasing', false) ? v.reverse() : v); }, cumsum: (a) => { let s = 0; return num(nums(a[0].v, 'cumsum').map((x) => (s += x))); },
  scale: (a) => { const v = nums(a[0].v, 'scale'), m = avg(v), s = Math.sqrt(vari(v)); return num(v.map((x) => (x - m) / s)); },
  cor: (a) => { const x = nums(a[0].v, 'cor'), y = nums(a[1]?.v || NIL, 'cor'); if (x.length !== y.length) throw new RError('Error in cor() : incompatible dimensions', 'cor() needs two vectors with the same number of values.'); const mx = avg(x), my = avg(y); return num(add(x.map((v, i) => (v - mx) * (y[i] - my))) / Math.sqrt(add(x.map((v) => (v - mx) ** 2)) * add(y.map((v) => (v - my) ** 2)))); },
  seq: (a) => {
    const n = opt(a, 'length.out'), o = []; let f = opt(a, 'from', 1), t = opt(a, 'to', 1), b = opt(a, 'by'); if (a.length === 1 && a[0].n === 'from') { t = f; f = 1; } // seq(5) is 1 2 3 4 5
    if (n !== undefined) { const has = (k) => a.some((x) => x.n === k); if (b === undefined) b = has('to') && n > 1 ? (t - f) / (n - 1) : 1; else if (!has('from') && has('to')) f = t - b * (n - 1); for (let k = 0; k < long(n); k++) o.push(f + k * b); return num(o); }
    b ??= t < f ? -1 : 1; if (!(b * (t - f) >= 0) || !b) { if (t === f) return num(f); throw new RError("Error in seq.default() : wrong sign in 'by' argument"); }
    for (let k = 0; k <= long(Math.floor((t - f) / b + 1e-9)); k++) o.push(f + k * b); return num(o);
  },
  rep: (a) => {
    const x = a[0].v, k = opt(a, 'each', 1), T = a.find((y) => y.n === 'times')?.v.v || [1], n = opt(a, 'length.out'), v = x.v.slice(0, k > MAXLEN ? long(k) : MAXLEN).flatMap((y) => Array(k).fill(y));
    if (n !== undefined) return { t: x.t, v: Array.from({ length: long(n) }, (_, i) => v[i % v.length]) };
    if (T.length > 1) { if (T.length !== v.length) throw new RError("Error in rep() : invalid 'times' argument"); long(add(T)); return { t: x.t, v: v.flatMap((y, i) => Array(T[i]).fill(y)) }; }
    long(v.length * T[0]); return { t: x.t, v: Array.from({ length: T[0] }, () => v).flat() };
  },
  pnorm: (a) => { const up = opt(a, 'lower.tail', true) === false, m = opt(a, 'mean', 0), s = opt(a, 'sd', 1); return map('pnorm', (x) => (up ? phi(-(x - m) / s) : phi((x - m) / s)))(a); },
  ifelse: (a) => ({ t: a[1].v.t, v: a[0].v.v.map((c, i) => (c ? a[1].v.v[i % a[1].v.v.length] : a[2].v.v[i % a[2].v.v.length])) }),
  any: (a) => lgl(a.flatMap((x) => x.v.v).some(Boolean)), all: (a) => lgl(a.flatMap((x) => x.v.v).every(Boolean)), which: (a) => num(a[0].v.v.flatMap((x, i) => (x ? [i + 1] : []))), 'is.na': (a) => lgl(a[0].v.v.map((x) => x === null)),
  paste: (a) => { const l = a.filter((x) => !x.n).map((x) => (x.v.t === 'str' ? x.v.v : x.v.v.map((y) => texts({ t: x.v.t, v: [y] })[0]))), n = Math.max(0, ...l.map((x) => x.length)), v = Array.from({ length: n }, (_, i) => l.filter((x) => x.length).map((x) => x[i % x.length]).join(opt(a, 'sep', ' '))), c = opt(a, 'collapse'); return str(typeof c === 'string' ? v.join(c) : v); },
  summary: null, print: null, cat: null, ls: null, rm: null,
};
export const KNOWN = Object.keys(FN);
// What stands in the brackets, by name and in the order of R. '...' = as many as you like. MORE = real options that this practice R does not have
const ARGS = Object.fromEntries(Object.entries({
  mean: 'x ... na.rm', median: 'x na.rm ...', sd: 'x na.rm', var: 'x y na.rm', sum: '... na.rm', prod: '... na.rm', min: '... na.rm', max: '... na.rm', range: '... na.rm', any: '...', all: '...',
  length: 'x', sqrt: 'x', abs: 'x', exp: 'x', ceiling: 'x', floor: 'x', cumsum: 'x', log10: 'x', log: 'x base', round: 'x digits', signif: 'x digits', rev: 'x', scale: 'x', which: 'x', 'is.na': 'x', print: 'x', summary: 'object',
  sort: 'x decreasing', cor: 'x y', seq: 'from to by length.out', rep: 'x times each length.out', pnorm: 'q mean sd lower.tail', ifelse: 'test yes no', paste: '... sep collapse', cat: '... sep',
}).map(([k, v]) => [k, v.split(' ')]));
const MORE = { mean: 'trim', var: 'use', scale: 'center scale', cor: 'use method', pnorm: 'log.p', print: 'digits quote', summary: 'digits', sort: 'na.last', cat: 'file fill', seq: 'along.with', which: 'arr.ind' };
const ONLYONE = new Set(['length', 'sqrt', 'abs', 'exp', 'ceiling', 'floor', 'cumsum', 'log10', 'is.na']);
// gives every argument its full name and puts them in the order of the function. Nothing is left out silently
function match(f, a, said, W) {
  const F = ARGS[f]; if (!F) return a;
  const point = 'Write decimals with a point: 0.51, not 0,51. For several numbers, use c( ).';
  if (ONLYONE.has(f) && a.length > 1) throw new RError(`Error in ${said} : ${a.length} arguments passed to '${f}' which requires 1`, point);
  const dots = F.indexOf('...'), left = new Set(F.filter((k) => k !== '...')), out = [];
  for (const x of a) {
    if (!x.n) continue;
    const k = left.has(x.n) ? x.n : F.find((y, i) => left.has(y) && (dots < 0 || i < dots) && y.startsWith(x.n));
    if (k) { left.delete(k); x.n = k; } else if ((MORE[f] || '').split(' ').includes(x.n)) throw new RError(`Error in ${said} : ${x.n} is not part of this practice R`, 'Real R has it. You do not need it for this question.');
    else if (dots === 0) x.n = ''; else if (dots > 0) { W.push(`${f}() does not use ${x.n}, so R leaves it out.`); x.out = true; } else throw new RError(`Error in ${said} : unused argument (${x.n})`, `${f}() knows only: ${F.join(', ')}. Check the spelling.`);
  }
  let i = 0;
  for (const x of a) {
    if (x.out) continue;
    if (!x.n) { while (i < F.length && F[i] !== '...' && !left.has(F[i])) i++; if (i === F.length) throw new RError(`Error in ${said} : unused argument`, `There is too much in the brackets. ${point}`); if (F[i] !== '...') { x.n = F[i]; left.delete(x.n); } }
    out.push(x);
  }
  const at = (x) => (x.n ? F.indexOf(x.n) : dots); return out.sort((x, y) => at(x) - at(y));
}
// real R functions that a student may know. No question needs them
const REALR = new Set('pt qt qnorm dnorm rnorm runif dt rt pf qf pchisq qchisq pbinom paste0 format class str diff quantile trunc as.numeric as.integer as.character numeric character vector matrix rbind cbind apply sapply lapply head tail names data list unique table tapply colMeans rowMeans colSums rowSums order rank sample set.seed setwd getwd view subset with within nchar toupper tolower is.numeric sign tan sin cos log2 log1p cummax cumprod outer crossprod solve det diag dim nrow ncol fivenum IQR mad cov weighted.mean crossprod eigen quantile sprintf message stop return source'.split(' '));
// what students type out of habit from Excel or SPSS
const HABIT = { average: 'mean', stdev: 'sd', 'stdev.s': 'sd', std: 'sd', count: 'length', nvalid: 'length', roundup: 'ceiling', ceil: 'ceiling', 'var.s': 'var', variance: 'var', sumsq: 'sum(x^2)', power: 'x^2', stddev: 'sd', sqr: 'sqrt' };
const PKG = { library: 1, require: 1, 'install.packages': 1, lm: 1, 'data.frame': 1, 'read.csv': 1, t_test: 1, 't.test': 1, aov: 1, factanal: 1, princomp: 1, prcomp: 1, alpha: 1, nca: 1, nca_analysis: 1, estimate_pls: 1, vif: 1, 'cor.test': 1, plot: 1, hist: 1 };

// ---- running. env = Map(name → value) ----
export class R {
  // parts: the values of the smaller calculations inside a line, by the name the line makes ('' = no name). last, lastName: the newest result. stopped: the line of the last mistake
  constructor() { this.env = new Map(); this.parts = new Map(); this.warn = []; this.bag = []; this.last = null; this.lastName = ''; this.stopped = ''; }
  get(x) {
    if (this.env.has(x)) return this.env.get(x);
    if (['TRUE', 'T'].includes(x)) return lgl(true); if (['FALSE', 'F'].includes(x)) return lgl(false);
    if (x === 'pi') return num(Math.PI); if (x === 'NULL') return NIL; if (x === 'NA') return { t: 'num', v: [null] }; if (x === 'Inf') return num(Infinity);
    const near = [...this.env.keys()].find((k) => k.toLowerCase() === x.toLowerCase());
    throw new RError(`Error: object '${x}' not found`, near ? `Big and small letters are different in R. You have ${near}.` : 'R does not know this name yet. First run the line that makes it. Check the spelling too.');
  }
  call(n) {
    if (n.f.k !== 'id') throw new RError('Error: attempt to apply non-function', 'Between a number and a bracket you must write *.');
    const f = n.f.x;
    if (f === 'rm') { n.a.forEach((a) => { if (a.e?.k === 'id') { this.env.delete(a.e.x); this.parts.delete(a.e.x); } }); return { ...NIL, quiet: true }; }
    if (f === 'ls') return str([...this.env.keys()].sort());
    if (!Object.hasOwn(FN, f)) {
      const low = f.toLowerCase();
      if (Object.hasOwn(PKG, f)) throw new RError(`Error in ${f}() : not part of this practice R`, 'It needs the answers of all people, and this question only gives a few numbers. Calculate with + - * / and functions like sum() and sqrt().');
      if (this.env.has(f)) throw new RError(`Error in ${f}() : could not find function "${f}"`, `${f} is a number, not a function. For times, write ${f} * ( ).`);
      const h = Object.hasOwn(HABIT, low) ? HABIT[low] : Object.hasOwn(FN, low) ? low : '';
      throw new RError(`Error in ${f}() : could not find function "${f}"`, h ? `In R you write ${/[(^]/.test(h) ? h : `${h}( )`}.` : REALR.has(f) ? 'This is a real R function, but this practice R does not have it. You do not need it for this question.' : 'Check the spelling. Small letters matter in R.');
    }
    const a = match(f, n.a.filter((x) => x.e).map((x) => ({ n: x.n, v: this.ev(x.e) })), n.src?.length <= 40 ? n.src : `${f}()`, this.warn);
    if (f === 'print') { this.out.push(...show(a[0]?.v || NIL)); return { ...(a[0]?.v || NIL), quiet: true }; }
    if (f === 'cat') { this.out.push(...a.filter((x) => !x.n).flatMap((x) => (x.v.t === 'str' ? x.v.v : texts(x.v))).join(opt(a, 'sep', ' ')).split('\n').map((s) => [{ s }])); return { ...NIL, quiet: true }; }
    if (f === 'summary') { const v = nums(a[0]?.v, 'summary').sort((x, y) => x - y), Q = (p) => { const h = (v.length - 1) * p, l = Math.floor(h); return v[l] + (h - l) * ((v[l + 1] ?? v[l]) - v[l]); }, t = [v[0], Q(0.25), Q(0.5), avg(v), Q(0.75), v[v.length - 1]], s = fmtNums(t.map((x) => +x.toPrecision(4))); this.out.push([{ s: ['Min.', '1st Qu.', 'Median', 'Mean', '3rd Qu.', 'Max.'].map((x) => x.padStart(8)).join('') }], s.flatMap((x, i) => [{ s: ' '.repeat(Math.max(1, 8 - x.length)) }, { s: x, v: t[i] }])); return { ...NIL, quiet: true }; }
    if (!a.length && f !== 'c') throw new RError(`Error in ${f}() : argument "x" is missing, with no default`, `Put something in the brackets, for example ${f}(4).`);
    try { return FN[f](a, this.warn); } catch (e) { if (e instanceof RError || e instanceof RangeError) throw e; throw new RError(`Error in ${f}() : invalid argument`, 'Look at what stands in the brackets.'); }
  }
  ev(n) { const v = this.val(n); if (n.src && v.t === 'num' && v.v.length === 1 && v.v[0] !== null) this.bag.push({ s: n.src, v: v.v[0] }); return v; }
  val(n) {
    if (n.k === 'val') return n.v;
    if (n.k === 'id') return this.get(n.x);
    if (n.k === 'par') { const v = this.ev(n.e); return { t: v.t, v: v.v }; }
    if (n.k === 'call') return this.call(n);
    if (n.k === 'set') {
      const v = this.ev(n.e), x = n.to.k === 'val' && n.to.v.t === 'str' ? n.to.v.v[0] : n.to.x;
      if (n.to.k === 'idx' && n.to.o.k === 'id') { const o = this.get(n.to.o.x), I = this.ev(n.to.a[0].e).v, i = I[0], c = [...o.v]; if (I.length !== 1 || !(i >= 1)) throw new RError('Error: this practice R changes one number at a time', 'Write one place number in the brackets, for example loadings[2] <- 0.8.'); long(i); while (c.length < i - 1) c.push(null); c[i - 1] = v.v[0]; this.env.set(n.to.o.x, { t: v.t === 'str' ? 'str' : o.t, v: c }); return { ...v, quiet: true }; }
      if (!['id', 'val'].includes(n.to.k) || x === undefined) throw new RError('Error: invalid (do_set) left-hand side to assignment', 'The name stands left of <-, and the calculation stands right of it.');
      if (['TRUE', 'FALSE', 'NULL', 'NA', 'Inf'].includes(x)) throw new RError('Error: invalid (do_set) left-hand side to assignment', 'R uses this word itself. Take another name.');
      this.env.set(x, { t: v.t, v: v.v }); return { ...v, quiet: true };
    }
    if (n.k === 'idx') {
      const o = this.ev(n.o); if (!n.a.length || !n.a[0].e) return o; if (n.a.length > 1) throw new RError('Error: incorrect number of dimensions', 'A vector has only one place number, for example loadings[2].');
      const i = this.ev(n.a[0].e); if (i.t === 'lgl') return { t: o.t, v: o.v.filter((_, k) => i.v[k % i.v.length]) };
      return i.v.every((k) => k < 0) ? { t: o.t, v: o.v.filter((_, k) => !i.v.includes(-(k + 1))) } : { t: o.t, v: i.v.filter((k) => k !== 0).map((k) => (k >= 1 && k <= o.v.length ? o.v[Math.trunc(k) - 1] : null)) };
    }
    if (n.k === 'un') { const a = this.ev(n.a); if (a.t === 'str') throw new RError('Error in -"text" : invalid argument to unary operator'); return n.op === '!' ? lgl(a.v.map((x) => !x)) : num(a.v.map((x) => (x === null ? null : n.op === '-' ? -x : +x))); }
    if (n.op === '|>') { if (n.b.k !== 'call') throw new RError('Error: The pipe operator requires a function call as RHS', 'Write brackets after the function: loadings |> mean()'); return this.ev({ ...n.b, a: [{ e: n.a }, ...n.b.a] }); }
    const a = this.ev(n.a), b = this.ev(n.b), op = n.op;
    if (op === '%in%') return lgl(a.v.map((x) => b.v.includes(x)));
    const cmp = PREC[op] === 4 || PREC[op] < 3;
    if (!cmp && (a.t === 'str' || b.t === 'str')) throw new RError(`Error in ${op} : non-numeric argument to binary operator`, 'One of the two is a text (with quotation marks). R can only calculate with numbers.');
    if (op === ':') { const f = +a.v[0], t = +b.v[0], o = []; long(Math.abs(t - f) + 1); for (let k = 0; k <= Math.abs(t - f) + 1e-9; k++) o.push(f + (t < f ? -k : k)); return num(o); }
    const F = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y, '^': (x, y) => x ** y, '%%': (x, y) => x - y * Math.floor(x / y), '%/%': (x, y) => Math.floor(x / y), '==': (x, y) => x === y, '!=': (x, y) => x !== y, '<': (x, y) => x < y, '>': (x, y) => x > y, '<=': (x, y) => x <= y, '>=': (x, y) => x >= y, '&': (x, y) => !!x && !!y, '|': (x, y) => !!x || !!y, '&&': (x, y) => !!x && !!y, '||': (x, y) => !!x || !!y }[op];
    if (!a.v.length || !b.v.length) return cmp ? lgl([]) : num([]);
    const N = Math.max(a.v.length, b.v.length); if (N % a.v.length || N % b.v.length) this.warn.push('longer object length is not a multiple of shorter object length');
    const conv = (x, t) => (t === 'str' ? x : x === null ? null : +x);
    const v = Array.from({ length: N }, (_, i) => { const x = conv(a.v[i % a.v.length], a.t), y = conv(b.v[i % b.v.length], b.t); return x === null || y === null ? null : F(x, y); });
    return cmp ? lgl(v) : num(v);
  }
  // runs a piece of code. → [{ k: 'in' | 'out' | 'err' | 'warn' | 'tip', s?, parts? }]
  run(src) {
    const L = [], say = (e) => { L.push({ k: 'err', s: e.message }); if (e.tip) L.push({ k: 'tip', s: e.tip }); }, { list, err: bad, from, to } = read(src);
    const stop = (s) => { this.stopped = s.trim().split('\n')[0]; this.last = null; }; this.stopped = '';
    for (const x of list) {
      x.src.split('\n').forEach((s, i) => L.push({ k: 'in', s, more: i > 0 })); this.out = []; this.warn = []; this.bag = [];
      let v, err; try { v = this.ev(x.e); } catch (e) { if (e instanceof RangeError) e = tooLong(); if (!(e instanceof RError)) throw e; err = e; }
      if (v && !v.quiet) this.out.push(...show(v));
      this.out.forEach((parts) => L.push({ k: 'out', parts })); if (v && v.v.length) { const e = x.e, name = e.k === 'set' ? e.to.o?.x || e.to.x || e.to.v?.v[0] || '' : ''; this.last = v; this.lastName = name; if (name || this.bag.length) this.parts.set(name, this.bag); }
      this.warn.forEach((s) => L.push({ k: 'warn', s: `Warning message: ${s}` }));
      if (err) { say(err); stop(x.src); return L; }
    }
    if (bad) { const s = src.slice(from, to).trimEnd(); s.split('\n').forEach((l, i) => L.push({ k: 'in', s: l, more: i > 0 })); say(bad); stop(s); }
    return L;
  }
}
