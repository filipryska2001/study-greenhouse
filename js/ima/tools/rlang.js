// A small R for practice: numbers, text, TRUE/FALSE, vectors, the usual operators and the functions of a first statistics course.
// It answers in the same form as R ("[1] 0.5589667") and with the same error messages, plus a tip in simple words.
export class RError extends Error { constructor(msg, tip = '') { super(msg); this.tip = tip; } }
const num = (v) => ({ t: 'num', v: [].concat(v) }), lgl = (v) => ({ t: 'lgl', v: [].concat(v) }), str = (v) => ({ t: 'str', v: [].concat(v) }), NIL = { t: 'null', v: [] };

// ---- reading ----
const RX = /[ \t\r\f\u00a0]+|#[^\n]*|(\n|;)|(\d+\.?\d*(?:[eE][-+]?\d+)?L?|\.\d+(?:[eE][-+]?\d+)?)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|((?:[A-Za-z]|\.(?!\d))[\w.]*|`[^`]+`)|(<-|<<-|->|\|>|<=|>=|==|!=|&&|\|\||%%|%\/%|%in%|::|[-+*/^:(),=<>!&|[\]{}$~?])/y;
const KIND = [, 'nl', 'num', 'str', 'id', 'op'];
function lex(src) {
  const out = []; RX.lastIndex = 0;
  while (RX.lastIndex < src.length) {
    const at = RX.lastIndex, m = RX.exec(src);
    if (!m) { const c = src[at]; throw new RError(/["']/.test(c) ? 'Error: unexpected INCOMPLETE_STRING' : `Error: unexpected input in "${src.slice(src.lastIndexOf('\n', at - 1) + 1, at + 1)}"`, /[−–×÷²√“”]/.test(c) ? `R does not know the sign ${c}. Use the signs of your keyboard: - * / ^2 sqrt( ) "` : /["']/.test(c) ? 'A text needs a quotation mark at both ends.' : ''); }
    const k = m.findIndex((x, i) => i && x !== undefined); if (k > 0) out.push({ k: KIND[k], x: m[k], at, end: RX.lastIndex });
  }
  return out;
}
const PREC = { '||': 1, '|': 1, '&&': 2, '&': 2, '==': 4, '!=': 4, '<': 4, '>': 4, '<=': 4, '>=': 4, '+': 5, '-': 5, '*': 6, '/': 6, '%%': 7, '%/%': 7, '%in%': 7, '|>': 7, ':': 8 };
export function parse(src) {
  const T = lex(src), out = []; let i = 0, deep = 0;
  const peek = () => { if (deep) while (T[i]?.k === 'nl' && T[i].x === '\n') i++; return T[i]; };
  const is = (x) => { const t = peek(); return !!t && t.k === 'op' && t.x === x; };
  const bad = (t) => {
    if (!t) throw new RError('Error: unexpected end of input', 'Something is not closed yet. Count the brackets: every ( needs a ).');
    const from = src.lastIndexOf('\n', t.at - 1) + 1, seen = src.slice(from, t.end), b = T[T.indexOf(t) - 1];
    const what = { num: 'numeric constant', id: 'symbol', str: 'string constant', nl: t.x === ';' ? "';'" : 'end of line' }[t.k] || `'${t.x}'`;
    const tip = t.x === ',' && b?.k === 'num' ? 'Write decimals with a point: 0.8, not 0,8.' : t.x === ')' ? 'There is one ) too many, or a number is missing before it.' : ['id', 'num'].includes(t.k) && b && ['num', 'id'].includes(b.k) ? 'A sign is missing between these two. For times, always write *.' : '';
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
    const t = peek(); if (!t || t.k === 'nl') bad(t); i++;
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
      if (n.x === '(') { i++; v = { k: 'call', f: v, a: args(')') }; } else if (n.x === '[') { i++; v = { k: 'idx', o: v, a: args(']') }; }
      else if (n.x === '$') throw new RError('Error in $ : $ operator is invalid for atomic vectors', 'There is no data table here. Write only the name, for example mean(loadings).');
      else break;
    }
    return v;
  };
  const pow = () => { const b = atom(); if (is('^')) { i++; return { k: 'bin', op: '^', a: b, b: un() }; } return b; };
  const un = () => { if (is('-') || is('+')) { const op = T[i++].x; return { k: 'un', op, a: un() }; } return pow(); };
  const bin = (p) => {
    let v = is('!') && p <= 3 ? (i++, { k: 'un', op: '!', a: bin(3) }) : un();
    for (;;) { const t = peek(); if (!t || t.k !== 'op' || !(PREC[t.x] >= p)) return v; i++; if (!T[i]) bad(); while (T[i]?.k === 'nl' && T[i].x === '\n') i++; v = { k: 'bin', op: t.x, a: v, b: bin(PREC[t.x] + 1) }; }
  };
  const expr = () => {
    const v = bin(0), t = peek(); if (!t || t.k !== 'op') return v;
    if (['<-', '<<-', '='].includes(t.x)) { i++; return { k: 'set', to: v, e: expr() }; }
    if (t.x === '->') { i++; return { k: 'set', to: bin(0), e: v }; }
    return v;
  };
  while (i < T.length) {
    if (T[i].k === 'nl') { i++; continue; }
    const at = T[i].at; deep = 0; const e = expr(); if (T[i] && T[i].k !== 'nl') bad(T[i]);
    out.push({ e, src: src.slice(at, T[i - 1].end) });
  }
  return out;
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
const half = (x, d) => { const k = 10 ** d, y = x * k, f = Math.floor(y); return (Math.abs(y - f - 0.5) < 1e-9 ? (f % 2 ? f + 1 : f) : Math.round(y)) / k; }; // R rounds a last 5 to the even digit
const all = (a, f) => a.filter((x) => !['na.rm', 'digits'].includes(x.n)).flatMap((x) => nums(x.v, f)), keep = (a, v) => (a.find((x) => x.n === 'na.rm')?.v.v[0] ? v.filter((x) => x !== null) : v);
const sumup = (f, g) => (a) => { const v = keep(a, all(a, f)); return num(v.includes(null) ? null : g(v)); };
// a function that looks at ONE vector: mean(1, 2, 3) gives 1 in R, a trap worth a warning
const single = (f, g) => (a, W) => { const p = a.filter((x) => !x.n || x.n === 'x'); if (!p.length) throw new RError(`Error in ${f}() : argument "x" is missing, with no default`, `Put the numbers in the brackets, for example ${f}(answers).`); if (p.length > 1 && p.every((x) => x.v.v.length === 1)) W.push(`${f}() looks only at the first number here. Put the numbers together with c( ), like ${f}(c(1, 2, 3)).`); const v = keep(a, nums(p[0].v, f)); return num(v.includes(null) ? null : g(v)); };
const map = (f, g) => (a) => { if (!a.length) throw new RError(`Error in ${f}() : 0 arguments passed to '${f}' which requires 1`); return num(nums(a[0].v, f).map((x) => (x === null ? null : g(x)))); };
const digits = (a, d) => { const x = a.find((y) => y.n === 'digits') || a.filter((y) => !y.n)[1]; return x ? +x.v.v[0] : d; };
const FN = {
  c: (a) => { const v = a.map((x) => x.v).filter((x) => x.t !== 'null'), t = v.some((x) => x.t === 'str') ? 'str' : v.some((x) => x.t === 'num') ? 'num' : 'lgl'; return v.length ? { t, v: v.flatMap((x) => (t === 'str' && x.t !== 'str' ? texts(x) : t === 'num' ? x.v.map((y) => (y === null ? null : +y)) : x.v)) } : NIL; },
  mean: single('mean', avg), sd: single('sd', (v) => { const s = vari(v); return s === null ? null : Math.sqrt(s); }), var: single('var', vari), median: single('median', med),
  sum: sumup('sum', add), prod: sumup('prod', (v) => v.reduce((x, y) => x * y, 1)), min: sumup('min', (v) => Math.min(...v)), max: sumup('max', (v) => Math.max(...v)), range: (a) => { const v = all(a, 'range'); return num([Math.min(...v), Math.max(...v)]); },
  length: (a) => num(a[0]?.v.v.length ?? 0), sqrt: (a, W) => { if (a[0]?.v.v.some((x) => x < 0)) W.push('NaNs produced. You cannot take the square root of a number below 0.'); return map('sqrt', Math.sqrt)(a); }, abs: map('abs', Math.abs), exp: map('exp', Math.exp), log: map('log', Math.log), log10: map('log10', Math.log10),
  ceiling: map('ceiling', (x) => Math.ceil(x - 1e-12)), floor: map('floor', Math.floor), round: (a) => { const d = digits(a, 0); return map('round', (x) => half(x, d))(a); }, signif: (a) => { const d = digits(a, 6); return map('signif', (x) => +x.toPrecision(d))(a); },
  rev: (a) => ({ t: a[0].v.t, v: [...a[0].v.v].reverse() }), sort: (a) => num(nums(a[0].v, 'sort').sort((x, y) => x - y)), cumsum: (a) => { let s = 0; return num(nums(a[0].v, 'cumsum').map((x) => (s += x))); },
  scale: (a) => { const v = nums(a[0].v, 'scale'), m = avg(v), s = Math.sqrt(vari(v)); return num(v.map((x) => (x - m) / s)); },
  cor: (a) => { const x = nums(a[0].v, 'cor'), y = nums(a[1]?.v || NIL, 'cor'); if (x.length !== y.length) throw new RError('Error in cor() : incompatible dimensions', 'cor() needs two vectors with the same number of values.'); const mx = avg(x), my = avg(y); return num(add(x.map((v, i) => (v - mx) * (y[i] - my))) / Math.sqrt(add(x.map((v) => (v - mx) ** 2)) * add(y.map((v) => (v - my) ** 2)))); },
  seq: (a) => { const g = (n, i, d) => +(a.find((x) => x.n === n)?.v.v[0] ?? a.filter((x) => !x.n)[i]?.v.v[0] ?? d), f = g('from', 0, 1), t = g('to', 1, 1), b = g('by', 2, t < f ? -1 : 1), o = []; if (!(b * (t - f) >= 0) || !b) throw new RError("Error in seq.default() : wrong sign in 'by' argument"); for (let k = 0; f + k * b <= t + 1e-9 === (b > 0) || Math.abs(f + k * b - t) < 1e-9; k++) { o.push(f + k * b); if (o.length > 9999) break; } return num(o); },
  rep: (a) => { const n = +(a.find((x) => x.n === 'times')?.v.v[0] ?? a[1]?.v.v[0] ?? 1); return { t: a[0].v.t, v: Array.from({ length: Math.min(n, 9999) }, () => a[0].v.v).flat() }; },
  pnorm: (a) => { const up = a.find((x) => x.n === 'lower.tail')?.v.v[0] === false, m = +(a.filter((x) => !x.n)[1]?.v.v[0] ?? 0), s = +(a.filter((x) => !x.n)[2]?.v.v[0] ?? 1); return map('pnorm', (x) => (up ? phi(-(x - m) / s) : phi((x - m) / s)))(a); },
  ifelse: (a) => ({ t: a[1].v.t, v: a[0].v.v.map((c, i) => (c ? a[1].v.v[i % a[1].v.v.length] : a[2].v.v[i % a[2].v.v.length])) }),
  any: (a) => lgl(a[0].v.v.some(Boolean)), all: (a) => lgl(a[0].v.v.every(Boolean)), which: (a) => num(a[0].v.v.flatMap((x, i) => (x ? [i + 1] : []))), 'is.na': (a) => lgl(a[0].v.v.map((x) => x === null)),
  paste: (a) => str(a.filter((x) => !x.n).map((x) => (x.v.t === 'str' ? x.v.v : texts(x.v)).join(' ')).join(a.find((x) => x.n === 'sep')?.v.v[0] ?? ' ')), summary: null, print: null, cat: null, ls: null, rm: null,
};
export const KNOWN = Object.keys(FN);
// what students type out of habit from Excel or SPSS
const HABIT = { average: 'mean', stdev: 'sd', 'stdev.s': 'sd', std: 'sd', count: 'length', nvalid: 'length', roundup: 'ceiling', ceil: 'ceiling', 'var.s': 'var', variance: 'var', sumsq: 'sum(x^2)', power: 'x^2', stddev: 'sd', sqr: 'sqrt' };
const PKG = { library: 1, require: 1, 'install.packages': 1, lm: 1, 'data.frame': 1, 'read.csv': 1, t_test: 1, 't.test': 1, aov: 1, factanal: 1, princomp: 1, prcomp: 1, alpha: 1, nca: 1, nca_analysis: 1, estimate_pls: 1, vif: 1, 'cor.test': 1, plot: 1, hist: 1 };

// ---- running. env = Map(name → value) ----
export class R {
  constructor() { this.env = new Map(); this.warn = []; }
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
    if (f === 'rm') { n.a.forEach((a) => a.e?.k === 'id' && this.env.delete(a.e.x)); return { ...NIL, quiet: true }; }
    if (f === 'ls') return str([...this.env.keys()].sort());
    if (!Object.hasOwn(FN, f)) {
      const low = f.toLowerCase();
      if (Object.hasOwn(PKG, f)) throw new RError(`Error in ${f}() : not part of this practice R`, 'It needs the answers of all people, and this question only gives a few numbers. Calculate with + - * / and functions like sum() and sqrt().');
      if (this.env.has(f)) throw new RError(`Error in ${f}() : could not find function "${f}"`, `${f} is a number, not a function. For times, write ${f} * ( ).`);
      const h = Object.hasOwn(HABIT, low) ? HABIT[low] : Object.hasOwn(FN, low) ? low : '';
      throw new RError(`Error in ${f}() : could not find function "${f}"`, h ? `In R you write ${/[(^]/.test(h) ? h : `${h}( )`}.` : 'Check the spelling. Small letters matter in R.');
    }
    const a = n.a.filter((x) => x.e).map((x) => ({ n: x.n, v: this.ev(x.e) }));
    if (f === 'print') { this.out.push(...show(a[0]?.v || NIL)); return { ...(a[0]?.v || NIL), quiet: true }; }
    if (f === 'cat') { this.out.push(...a.filter((x) => !x.n).map((x) => (x.v.t === 'str' ? x.v.v.join(' ') : texts(x.v).join(' '))).join(' ').split('\n').map((s) => [{ s }])); return { ...NIL, quiet: true }; }
    if (f === 'summary') { const v = nums(a[0]?.v, 'summary').sort((x, y) => x - y), Q = (p) => { const h = (v.length - 1) * p, l = Math.floor(h); return v[l] + (h - l) * ((v[l + 1] ?? v[l]) - v[l]); }, t = [v[0], Q(0.25), Q(0.5), avg(v), Q(0.75), v[v.length - 1]], s = fmtNums(t.map((x) => +x.toPrecision(4))); this.out.push([{ s: ['Min.', '1st Qu.', 'Median', 'Mean', '3rd Qu.', 'Max.'].map((x) => x.padStart(8)).join('') }], s.flatMap((x, i) => [{ s: ' '.repeat(Math.max(1, 8 - x.length)) }, { s: x, v: t[i] }])); return { ...NIL, quiet: true }; }
    if (!a.length && f !== 'c') throw new RError(`Error in ${f}() : argument "x" is missing, with no default`, `Put something in the brackets, for example ${f}(4).`);
    try { return FN[f](a, this.warn); } catch (e) { if (e instanceof RError) throw e; throw new RError(`Error in ${f}() : invalid argument`, 'Look at what stands in the brackets.'); }
  }
  ev(n) {
    if (n.k === 'val') return n.v;
    if (n.k === 'id') return this.get(n.x);
    if (n.k === 'par') { const v = this.ev(n.e); return { t: v.t, v: v.v }; }
    if (n.k === 'call') return this.call(n);
    if (n.k === 'set') {
      const v = this.ev(n.e), x = n.to.k === 'val' && n.to.v.t === 'str' ? n.to.v.v[0] : n.to.x;
      if (n.to.k === 'idx' && n.to.o.k === 'id') { const o = this.get(n.to.o.x), i = this.ev(n.to.a[0].e).v[0], c = [...o.v]; while (c.length < i - 1) c.push(null); c[i - 1] = v.v[0]; this.env.set(n.to.o.x, { t: v.t === 'str' ? 'str' : o.t, v: c }); return { ...v, quiet: true }; }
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
    if (op === ':') { const f = +a.v[0], t = +b.v[0], o = []; for (let k = 0; k <= Math.min(9999, Math.abs(t - f) + 1e-9); k++) o.push(f + (t < f ? -k : k)); return num(o); }
    const F = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => x / y, '^': (x, y) => x ** y, '%%': (x, y) => x - y * Math.floor(x / y), '%/%': (x, y) => Math.floor(x / y), '==': (x, y) => x === y, '!=': (x, y) => x !== y, '<': (x, y) => x < y, '>': (x, y) => x > y, '<=': (x, y) => x <= y, '>=': (x, y) => x >= y, '&': (x, y) => !!x && !!y, '|': (x, y) => !!x || !!y, '&&': (x, y) => !!x && !!y, '||': (x, y) => !!x || !!y }[op];
    if (!a.v.length || !b.v.length) return cmp ? lgl([]) : num([]);
    const N = Math.max(a.v.length, b.v.length); if (N % a.v.length || N % b.v.length) this.warn.push('longer object length is not a multiple of shorter object length');
    const conv = (x, t) => (t === 'str' ? x : x === null ? null : +x);
    const v = Array.from({ length: N }, (_, i) => { const x = conv(a.v[i % a.v.length], a.t), y = conv(b.v[i % b.v.length], b.t); return x === null || y === null ? null : F(x, y); });
    return cmp ? lgl(v) : num(v);
  }
  // runs a piece of code. → [{ k: 'in' | 'out' | 'err' | 'warn' | 'tip', s?, parts? }]
  run(src) {
    const L = []; let list;
    const say = (e) => { L.push({ k: 'err', s: e.message }); if (e.tip) L.push({ k: 'tip', s: e.tip }); };
    try { list = parse(src); } catch (e) { if (!(e instanceof RError)) throw e; src.trim().split('\n').forEach((s) => L.push({ k: 'in', s })); say(e); return L; }
    for (const x of list) {
      x.src.split('\n').forEach((s, i) => L.push({ k: 'in', s, more: i > 0 })); this.out = []; this.warn = [];
      let v, err; try { v = this.ev(x.e); } catch (e) { if (!(e instanceof RError)) throw e; err = e; }
      if (v && !v.quiet) this.out.push(...show(v));
      this.out.forEach((parts) => L.push({ k: 'out', parts })); if (v && v.v.length) this.last = v;
      this.warn.forEach((s) => L.push({ k: 'warn', s: `Warning message: ${s}` }));
      if (err) { say(err); break; }
    }
    return L;
  }
}
