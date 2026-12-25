// A small spreadsheet: values, formulas (=...), cell references, ranges and Excel-style functions.
import * as F from './fin.js';
import { plainNumber } from './core.js';
import { buildRibbon } from './ribbon.js';
import { wireContextMenu } from './sheetmenu.js';
import { wirePics, cleanPics } from './sheetpics.js';
import { wireInk, cleanInk } from './sheetink.js';
import { showFind, sortBlock } from './sheetfind.js';

// the engine knows columns A–Z and rows 1–200; the sheet on screen starts with A–H and 30 rows and can grow
const COLS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const REF_COLORS = ['#2f6fb5', '#c2473a', '#7a4fb0', '#2f7a55', '#c2742c', '#b03a7c', '#1f8a8a'];
const ROWS = 200;
const START_C = 8, START_R = 30;
const COL_A = 170, SHEET_MIN = 820; // px: column A and the narrowest sheet, as in style.css (table.grid)

class SheetError extends Error {
  constructor(code, what, at) { super(code); this.code = code; this.what = what; this.at = at; } // what = one line for the student about this error, at = the cell where it started, see cellTip()
}
const err = (c, what) => { throw new SheetError(c, what); };

// ---------- tokenizer ----------
function tokenize(src) {
  const toks = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    const rest = src.slice(i);
    let m;
    if ((m = rest.match(/^"((?:[^"]|"")*)"/))) { toks.push({ t: 'str', v: m[1].replace(/""/g, '"') }); i += m[0].length; continue; }
    if ((m = rest.match(/^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i))) {
      toks.push({ t: 'num', v: parseFloat(m[0]) }); i += m[0].length; continue;
    }
    if ((m = rest.match(/^\$?([A-Za-z])\$?(\d+)(:\$?([A-Za-z])\$?(\d+))?(?![A-Za-z0-9_.(])/))) {
      if (m[3]) toks.push({ t: 'range', a: (m[1] + m[2]).toUpperCase(), b: (m[4] + m[5]).toUpperCase() });
      else toks.push({ t: 'ref', v: (m[1] + m[2]).toUpperCase() });
      i += m[0].length; continue;
    }
    if ((m = rest.match(/^[A-Za-zÆØÅæøå][A-Za-z0-9_.ÆØÅæøå]*/))) {
      toks.push({ t: 'name', v: m[0].toUpperCase() }); i += m[0].length; continue;
    }
    if ((m = rest.match(/^(<=|>=|<>)/))) { toks.push({ t: 'op', v: m[0] }); i += 2; continue; }
    if ('+-*/^&(),;%<>='.includes(c)) {
      toks.push({ t: c === ';' ? ',' : (c === '(' || c === ')' || c === ',' ? c : 'op'), v: c === ';' ? ',' : c });
      i++; continue;
    }
    err('#ERROR!');
  }
  return toks;
}

// Danish/European decimal commas in a formula, turned into dots.
// =PV(0,05;10;-100): with ; as the separator, every comma between digits is a decimal comma.
// =B1*0,05 or =(1+0,05)^2: outside a function a comma can only be a decimal comma. "1,234" is left alone there: it may mean 1234.
// =EXP(-0,5): a function that takes one number has no second part, so the comma is a decimal comma there too.
const ONE_ARG = new Set(['ABS', 'SQRT', 'EXP', 'LN', 'LOG10', 'INT', 'SIGN', 'NOT', 'NORM.S.INV', 'NORMSINV', 'NORMSDIST', 'FACT']);
export function decimalDots(src) {
  if (src.includes(';')) return src.replace(/(\d),(\d)/g, '$1.$2');
  if (!/\d,\d/.test(src)) return src;
  const open = []; // for every open bracket: does it belong to a function with more than one input?
  let out = '', quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '"') quoted = !quoted;
    else if (quoted) { /* text in quotes stays as it is */ }
    else if (c === '(') { const nm = (src.slice(0, i).match(/([A-Za-z0-9_.]+)\s*$/) || [])[1]; open.push(!!nm && !ONE_ARG.has(nm.toUpperCase())); }
    else if (c === ')') open.pop();
    else if (c === ',' && !open[open.length - 1]) {
      const before = (src.slice(0, i).match(/(?:^|[^A-Za-z0-9_.,$])(\d+)$/) || [])[1], after = (src.slice(i + 1).match(/^\d+(?![\d.,]*[,.]\d)/) || [])[0];
      if (before && after && (+before === 0 || after.length !== 3 || before.length > 3 || src[i + 4] === '%')) { out += '.'; continue; }
    }
    out += c;
  }
  return out;
}

// ---------- parser (recursive descent, Excel precedence) ----------
export function parse(src) {
  src = decimalDots(src);
  const toks = tokenize(src);
  let p = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];
  const isOp = (v) => peek() && peek().t === 'op' && peek().v === v;

  function compare() {
    let l = joined();
    while (peek() && peek().t === 'op' && ['<', '>', '=', '<=', '>=', '<>'].includes(peek().v)) {
      const op = next().v; const r = joined(); l = { k: 'bin', op, l, r };
    }
    return l;
  }
  function joined() { // & glues texts together, as in COUNTIF(B2:B9, ">="&E1)
    let l = additive();
    while (isOp('&')) { next(); const r = additive(); l = { k: 'bin', op: '&', l, r }; }
    return l;
  }
  function additive() {
    let l = term();
    while (isOp('+') || isOp('-')) { const op = next().v; const r = term(); l = { k: 'bin', op, l, r }; }
    return l;
  }
  function term() {
    let l = power();
    while (isOp('*') || isOp('/')) { const op = next().v; const r = power(); l = { k: 'bin', op, l, r }; }
    return l;
  }
  function power() {
    let l = unary();
    while (isOp('^')) { next(); const r = unary(); l = { k: 'bin', op: '^', l, r }; }
    return l;
  }
  function unary() {
    if (isOp('-')) { next(); return { k: 'neg', e: unary() }; }
    if (isOp('+')) { next(); return unary(); }
    return postfix();
  }
  function postfix() {
    let e = primary();
    while (isOp('%')) { next(); e = { k: 'pct', e }; }
    return e;
  }
  function primary() {
    const t = next();
    if (!t) err('#ERROR!');
    if (t.t === 'num') return { k: 'num', v: t.v };
    if (t.t === 'str') return { k: 'str', v: t.v };
    if (t.t === 'ref') return { k: 'ref', v: t.v };
    if (t.t === 'range') return { k: 'range', a: t.a, b: t.b };
    // like Excel, a missing ) at the very end is added for you
    if (t.t === '(') { const e = compare(); if (!peek()) return e; if (next().t !== ')') err('#ERROR!'); return e; }
    if (t.t === 'name') {
      if (peek() && peek().t === '(') {
        next();
        const args = [];
        if (peek() && peek().t === ')') { next(); return { k: 'fn', name: t.v, args }; }
        if (!peek()) err('#ERROR!'); // just "=PV(" with nothing typed yet
        for (;;) {
          // an empty argument (",," or a comma at the end) counts as left out, so it uses its default (usually 0)
          if (!peek() || peek().t === ',' || peek().t === ')') args.push({ k: 'empty' });
          else args.push(compare());
          const s = next();
          if (!s) break; // missing ) at the very end: close it, like Excel
          if (s.t === ')') break;
          if (s.t !== ',') err('#ERROR!');
        }
        return { k: 'fn', name: t.v, args };
      }
      if (t.v === 'TRUE') return { k: 'num', v: 1 };
      if (t.v === 'FALSE') return { k: 'num', v: 0 };
      if (t.v === 'PI') return { k: 'num', v: Math.PI };
      if (t.v === 'X' && p > 1) err('#ERROR!', 'Excel cannot read this formula. Use * for times, not x.');
      noName(t.v);
    }
    err('#ERROR!');
  }
  const ast = compare();
  if (p < toks.length) err('#ERROR!', toks[p].t === 'name' && toks[p].v === 'X' ? 'Excel cannot read this formula. Use * for times, not x.' : toks[p].t === 'str' || toks[p].t === 'ref' || toks[p].t === 'num' || toks[p].t === 'name' || toks[p].t === '(' ? 'A sign is missing between two parts of this formula, for example * for times.' : undefined);
  return ast;
}

// Like Excel: when a formula is saved with brackets left open, add the missing ) at the end.
export function closeBrackets(raw) {
  if (typeof raw !== 'string' || raw[0] !== '=') return raw;
  let open = 0;
  for (const c of raw) { if (c === '(') open++; else if (c === ')' && open > 0) open--; }
  return open > 0 ? raw + ')'.repeat(open) : raw;
}

function splitRef(r) { const m = r.match(/^([A-Z])(\d+)$/); return [COLS.indexOf(m[1]), parseInt(m[2], 10) - 1]; }
function refName(c, r) { return COLS[c] + (r + 1); }

// ---------- functions ----------
const num = (v) => {
  if (Array.isArray(v)) v = v[0];
  if (v === null || v === undefined || v === '') return 0;
  if (typeof v !== 'number' || !isFinite(v)) err('#VALUE!');
  return v;
};
const flat = (args) => args.flat(Infinity).filter((x) => typeof x === 'number' && isFinite(x));
const opt = (v, d) => (v === undefined || v === null ? d : num(v));
const chk = (x) => (isFinite(x) ? x : err('#NUM!'));

const FUNCS = {
  SUM: (a) => flat(a).reduce((s, x) => s + x, 0),
  AVERAGE: (a) => { const v = flat(a); if (!v.length) err('#DIV/0!'); return v.reduce((s, x) => s + x, 0) / v.length; },
  MIN: (a) => { const v = flat(a); return v.length ? Math.min(...v) : 0; }, // nothing to compare gives 0, like in Excel
  MAX: (a) => { const v = flat(a); return v.length ? Math.max(...v) : 0; },
  COUNT: (a) => flat(a).length,
  PRODUCT: (a) => flat(a).reduce((s, x) => s * x, 1),
  ABS: (a) => Math.abs(num(a[0])),
  SQRT: (a) => { const x = num(a[0]); if (x < 0) err('#NUM!'); return Math.sqrt(x); },
  EXP: (a) => Math.exp(num(a[0])),
  LN: (a) => { const x = num(a[0]); if (x <= 0) err('#NUM!'); return Math.log(x); },
  LOG: (a) => { const x = num(a[0]); const b = opt(a[1], 10); if (x <= 0) err('#NUM!'); return Math.log(x) / Math.log(b); },
  LOG10: (a) => Math.log10(num(a[0])),
  POWER: (a) => chk(Math.pow(num(a[0]), num(a[1]))),
  ROUND: (a) => { const f = Math.pow(10, opt(a[1], 0)), x = num(a[0]); return (Math.sign(x) * Math.round(+(Math.abs(x) * f).toPrecision(15))) / f; }, // 15 digits, like Excel: 1.005 gives 1.01 and -2.5 gives -3
  IF: (a) => { const v = num(a[0]) ? a[1] : a[2]; return typeof v === 'string' ? v : num(a[0]) ? opt(a[1], 1) : opt(a[2], 0); }, // a text stays a text, also the empty text ""
  VAR: (a) => variance(flat(a), 1), 'VAR.S': (a) => variance(flat(a), 1), 'VAR.P': (a) => variance(flat(a), 0), VARP: (a) => variance(flat(a), 0),
  STDEV: (a) => Math.sqrt(variance(flat(a), 1)), 'STDEV.S': (a) => Math.sqrt(variance(flat(a), 1)), 'STDEV.P': (a) => Math.sqrt(variance(flat(a), 0)),
  PV: (a) => chk(F.pv(num(a[0]), num(a[1]), opt(a[2], 0), opt(a[3], 0), opt(a[4], 0))),
  FV: (a) => chk(F.fv(num(a[0]), num(a[1]), opt(a[2], 0), opt(a[3], 0), opt(a[4], 0))),
  PMT: (a) => chk(F.pmt(num(a[0]), num(a[1]), num(a[2]), opt(a[3], 0), opt(a[4], 0))),
  NPER: (a) => chk(F.nper(num(a[0]), num(a[1]), num(a[2]), opt(a[3], 0), opt(a[4], 0))),
  RATE: (a) => chk(F.rate(num(a[0]), num(a[1]), num(a[2]), opt(a[3], 0), opt(a[4], 0), opt(a[5], 0.1))),
  NPV: (a) => chk(F.npv(num(a[0]), flat(a.slice(1)))),
  IRR: (a) => { const v = flat([a[0]]); if (!v.some((x) => x > 0) || !v.some((x) => x < 0)) err('#NUM!'); return chk(F.irr(v, opt(a[1], 0.1))); }, // like Excel: needs money in and money out
  EFFECT: (a) => { const n = num(a[0]), m = Math.trunc(num(a[1])); return Math.pow(1 + n / m, m) - 1; },
  NOMINAL: (a) => { const e = num(a[0]), m = Math.trunc(num(a[1])); return m * (Math.pow(1 + e, 1 / m) - 1); },
  'NORM.S.DIST': (a) => { const z = num(a[0]); return opt(a[1], 1) ? F.normsdist(z) : Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); },
  NORMSDIST: (a) => F.normsdist(num(a[0])),
  // ---- statistics, simulation and models (Business Analytics) ----
  SUMPRODUCT: (a) => { const v = a.map((x) => (Array.isArray(x) ? x : [x])); if (v.some((x) => x.length !== v[0].length || (x.w || 1) !== (v[0].w || 1))) err('#VALUE!', 'The lists in SUMPRODUCT must have the same shape: all rows or all columns, and the same length.'); return v[0].reduce((s, _, i) => s + v.reduce((q, x) => q * (typeof x[i] === 'number' ? x[i] : 0), 1), 0); },
  SUMSQ: (a) => flat(a).reduce((s, x) => s + x * x, 0),
  SUMXMY2: (a) => pairs(a[0], a[1]).reduce((s, [x, y]) => s + (x - y) * (x - y), 0),
  COUNTIF: (a) => { const ok = criterion(a[1]); return [a[0]].flat().filter(ok).length; },
  COUNTA: (a) => a.flat(Infinity).filter((x) => x !== '' && x !== undefined && x !== null).length,
  SUMIF: (a) => { const ok = criterion(a[1]), r = [a[0]].flat(), t = a[2] === undefined ? r : [a[2]].flat(); return r.reduce((s, x, i) => s + (ok(x) && typeof t[i] === 'number' ? t[i] : 0), 0); },
  // the same with more than one test: first the numbers, then pairs of a list and its test
  COUNTIFS: (a) => manyTests(a, 0).filter(Boolean).length,
  SUMIFS: (a) => manyTests(a, 1).reduce((s, ok, i) => s + (ok && typeof [a[0]].flat()[i] === 'number' ? [a[0]].flat()[i] : 0), 0),
  AVERAGEIFS: (a) => { const v = passing(a); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : err('#DIV/0!'); },
  MAXIFS: (a) => { const v = passing(a); return v.length ? Math.max(...v) : 0; }, MINIFS: (a) => { const v = passing(a); return v.length ? Math.min(...v) : 0; },
  COUNTBLANK: (a) => [a[0]].flat().filter((x) => x === '').length,
  AVERAGEIF: (a) => { const ok = criterion(a[1]), r = [a[0]].flat(), t = a[2] === undefined ? r : [a[2]].flat(), v = r.map((x, i) => (ok(x) ? t[i] : '')).filter((x) => typeof x === 'number'); if (!v.length) err('#DIV/0!'); return v.reduce((s, x) => s + x, 0) / v.length; },
  MEDIAN: (a) => percentile(flat(a), 0.5),
  PERCENTILE: (a) => percentile(flat([a[0]]), num(a[1])), 'PERCENTILE.INC': (a) => percentile(flat([a[0]]), num(a[1])),
  LARGE: (a) => { const v = flat([a[0]]).sort((x, y) => y - x), k = num(a[1]); return k >= 1 && k <= v.length ? v[Math.ceil(k) - 1] : err('#NUM!'); },
  SMALL: (a) => { const v = flat([a[0]]).sort((x, y) => x - y), k = num(a[1]); return k >= 1 && k <= v.length ? v[Math.ceil(k) - 1] : err('#NUM!'); },
  CORREL: (a) => { const r = regress(a[0], a[1]); return chk(r.sxy / Math.sqrt(r.sxx * r.syy)); },
  RSQ: (a) => { const r = regress(a[0], a[1]); return chk((r.sxy * r.sxy) / (r.sxx * r.syy)); },
  SLOPE: (a) => { const r = regress(a[1], a[0]); return r.sxx ? r.sxy / r.sxx : err('#DIV/0!'); },
  INTERCEPT: (a) => { const r = regress(a[1], a[0]); return r.sxx ? r.my - (r.sxy / r.sxx) * r.mx : err('#DIV/0!'); },
  'NORM.DIST': (a) => { const x = num(a[0]), m = num(a[1]), sd = num(a[2]); if (sd <= 0) err('#NUM!'); const z = (x - m) / sd; return opt(a[3], 1) ? F.normsdist(z) : Math.exp(-z * z / 2) / (sd * Math.sqrt(2 * Math.PI)); },
  'NORM.S.INV': (a) => normInv(num(a[0])), NORMSINV: (a) => normInv(num(a[0])),
  'NORM.INV': (a) => { if (num(a[2]) <= 0) err('#NUM!'); return num(a[1]) + num(a[2]) * normInv(num(a[0])); }, NORMINV: (a) => FUNCS['NORM.INV'](a),
  RAND: () => Math.random(),
  RANDBETWEEN: (a) => { const lo = Math.ceil(num(a[0])), hi = Math.floor(num(a[1])); if (hi < lo) err('#NUM!'); return lo + Math.floor(Math.random() * (hi - lo + 1)); },
  INT: (a) => Math.floor(num(a[0])),
  TRUNC: (a) => FUNCS.ROUNDDOWN(a), SIGN: (a) => Math.sign(num(a[0])),
  CEILING: (a) => steps(a, Math.ceil), 'CEILING.MATH': (a) => steps(a, Math.ceil), FLOOR: (a) => steps(a, Math.floor), 'FLOOR.MATH': (a) => steps(a, Math.floor), MROUND: (a) => steps(a, Math.round),
  FACT: (a) => { const k = Math.trunc(num(a[0])); if (k < 0 || k > 170) err('#NUM!'); let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; },
  COMBIN: (a) => { const k = Math.trunc(num(a[0])), j = Math.trunc(num(a[1])); return j < 0 || j > k ? err('#NUM!') : Math.round(Math.exp(lnFact(k) - lnFact(j) - lnFact(k - j))); },
  'POISSON.DIST': (a) => { const k = Math.trunc(num(a[0])), m = num(a[1]); if (k < 0 || m < 0) err('#NUM!'); const one = (i) => (m === 0 ? +(i === 0) : Math.exp(i * Math.log(m) - m - lnFact(i))); return num(a[2]) ? addUp(k, one) : one(k); },
  'BINOM.DIST': (a) => { const k = Math.trunc(num(a[0])), t = Math.trunc(num(a[1])), q = num(a[2]); if (k < 0 || k > t || q < 0 || q > 1) err('#NUM!'); const one = (i) => (q === 0 ? +(i === 0) : q === 1 ? +(i === t) : Math.exp(lnFact(t) - lnFact(i) - lnFact(t - i) + i * Math.log(q) + (t - i) * Math.log(1 - q))); return num(a[3]) ? addUp(k, one) : one(k); },
  'EXPON.DIST': (a) => { const x = num(a[0]), l = num(a[1]); if (x < 0 || l <= 0) err('#NUM!'); return num(a[2]) ? 1 - Math.exp(-l * x) : l * Math.exp(-l * x); },
  'CONFIDENCE.NORM': (a) => { const al = num(a[0]), sd = num(a[1]), k = Math.trunc(num(a[2])); if (al <= 0 || al >= 1 || sd <= 0 || k < 1) err('#NUM!'); return (normInv(1 - al / 2) * sd) / Math.sqrt(k); },
  NORMDIST: (a) => FUNCS['NORM.DIST'](a), STDEVP: (a) => FUNCS['STDEV.P'](a), CONFIDENCE: (a) => FUNCS['CONFIDENCE.NORM'](a),
  'FORECAST.LINEAR': (a) => { const r = regress(a[2], a[1]); return r.sxx ? r.my + (r.sxy / r.sxx) * (num(a[0]) - r.mx) : err('#DIV/0!'); }, FORECAST: (a) => FUNCS['FORECAST.LINEAR'](a),
  LINEST: (a) => { if (a[1] === undefined) err('#VALUE!', 'LINEST needs two lists here: first the y numbers, then the x numbers.'); const r = regress(a[1], a[0]); if (!r.sxx) err('#DIV/0!'); const b = r.sxy / r.sxx, out = [b, r.my - b * r.mx]; out.w = 2; return out; }, // slope and start, next to each other
  STEYX: (a) => { const r = regress(a[1], a[0]); if (r.k < 3) err('#DIV/0!'); return Math.sqrt(Math.max(0, r.syy - (r.sxy * r.sxy) / r.sxx) / (r.k - 2)); },
  'COVARIANCE.S': (a) => { const r = regress(a[0], a[1]); return r.k > 1 ? r.sxy / (r.k - 1) : err('#DIV/0!'); }, 'COVARIANCE.P': (a) => { const r = regress(a[0], a[1]); return r.sxy / r.k; },
  QUARTILE: (a) => percentile(flat([a[0]]), Math.trunc(num(a[1])) / 4), 'QUARTILE.INC': (a) => FUNCS.QUARTILE(a),
  'PERCENTILE.EXC': (a) => { const v = flat([a[0]]).sort((x, y) => x - y), at = num(a[1]) * (v.length + 1), i = Math.floor(at); if (at < 1 || at > v.length) err('#NUM!'); return i < v.length ? v[i - 1] + (at - i) * (v[i] - v[i - 1]) : v[i - 1]; },
  RANK: (a) => { const x = num(a[0]), v = flat([a[1]]); if (!v.includes(x)) err('#N/A'); return 1 + v.filter((y) => (opt(a[2], 0) ? y < x : y > x)).length; }, 'RANK.EQ': (a) => FUNCS.RANK(a),
  FREQUENCY: (a) => { const v = flat([a[0]]), b = flat([a[1]]).sort((x, y) => x - y), out = [...b, Infinity].map((hi, i) => v.filter((x) => x <= hi && (i === 0 || x > b[i - 1])).length); out.w = 1; return out; },
  TRUE: () => 1, FALSE: () => 0,
  ISNUMBER: (a) => +(typeof a[0] === 'number'), ISTEXT: (a) => +(typeof a[0] === 'string' && a[0] !== ''),
  CONCAT: (a) => a.flat(Infinity).map((x) => x ?? '').join('').slice(0, 32767), CONCATENATE: (a) => FUNCS.CONCAT(a),
  ROUNDUP: (a) => { const f = Math.pow(10, opt(a[1], 0)), x = num(a[0]); return (Math.sign(x) * Math.ceil(+(Math.abs(x) * f).toPrecision(14))) / f; },
  ROUNDDOWN: (a) => { const f = Math.pow(10, opt(a[1], 0)), x = num(a[0]); return (Math.sign(x) * Math.floor(+(Math.abs(x) * f).toPrecision(14))) / f; },
  MOD: (a) => { const x = num(a[0]), y = num(a[1]); return y ? x - y * Math.floor(x / y) : err('#DIV/0!'); },
  AND: (a) => +a.flat(Infinity).filter((x) => typeof x === 'number').every((x) => x !== 0),
  OR: (a) => +a.flat(Infinity).filter((x) => typeof x === 'number').some((x) => x !== 0),
  NOT: (a) => +!num(a[0]),
  PI: () => Math.PI,
  MATCH: (a) => { const i = findIn([a[1]].flat(), a[0], opt(a[2], 1)); return i < 0 ? err('#N/A') : i + 1; },
  INDEX: (a) => { const t = [a[0]].flat(), w = (a[0] && a[0].w) || 1; let r = opt(a[1], 1), c = opt(a[2], 1); if (w === t.length && a[2] === undefined) { c = r; r = 1; } const v = c >= 1 && c <= w && r >= 1 ? t[(r - 1) * w + c - 1] : undefined; return v === undefined ? err('#REF!') : v === '' ? 0 : v; },
  HLOOKUP: (a) => {
    const t = [a[1]].flat(), w = (a[1] && a[1].w) || 1, k = Math.trunc(num(a[2])); if (k < 1) err('#VALUE!'); if (k > t.length / w) err('#REF!');
    const i = findIn(t.slice(0, w), a[0], opt(a[3], 1) ? 1 : 0); if (i < 0) err('#N/A');
    const v = t[(k - 1) * w + i]; return v === '' ? 0 : v;
  },
  LOOKUP: (a) => { const l = [a[1]].flat(), t = a[2] === undefined ? l : [a[2]].flat(), i = findIn(l, a[0], 1); if (i < 0) err('#N/A'); return t[i] === undefined ? err('#N/A') : t[i] === '' ? 0 : t[i]; },
  // match_mode: 0 = exactly, -1 = or the next smaller one, 1 = or the next larger one. The list does not have to be sorted
  XLOOKUP: (a) => {
    const l = [a[1]].flat(), t = [a[2]].flat(), mode = opt(a[4], 0); if (l.length !== t.length) err('#VALUE!', 'The two lists in XLOOKUP must have the same length.');
    const seq = opt(a[5], 1) < 0 ? l.map((_, k) => l.length - 1 - k) : l.map((_, k) => k); let i = seq.find((k) => findIn([l[k]], a[0], 0) === 0) ?? -1;
    if (i < 0 && mode) l.forEach((x, k) => { if (x === '' || typeof x !== typeof a[0] || (mode < 0 ? x > a[0] : x < a[0])) return; if (i < 0 || (mode < 0 ? x > l[i] : x < l[i])) i = k; });
    if (i < 0) return a[3] === undefined || a[3] === null ? err('#N/A') : a[3];
    return t[i] === '' ? 0 : t[i];
  },
  VLOOKUP: (a) => {
    const t = [a[1]].flat(), w = (a[1] && a[1].w) || 1, c = Math.trunc(num(a[2])); if (c < 1) err('#VALUE!'); if (c > w) err('#REF!');
    const i = findIn(t.filter((_, k) => k % w === 0), a[0], opt(a[3], 1) ? 1 : 0); if (i < 0) err('#N/A');
    const v = t[i * w + c - 1]; return v === '' ? 0 : v;
  },
};
// one of + - * / ^ and the comparisons, cell by cell over a block
const LISTS = new Set(['SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT', 'COUNTA', 'COUNTBLANK', 'PRODUCT', 'MEDIAN', 'VAR', 'VAR.S', 'VAR.P', 'VARP', 'STDEV', 'STDEV.S', 'STDEV.P', 'STDEVP', 'CONCAT', 'CONCATENATE']);
const EACH = new Set(['ABS', 'SQRT', 'EXP', 'LN', 'LOG', 'LOG10', 'POWER', 'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'INT', 'IF', 'NORM.INV', 'NORM.DIST', 'NORM.S.INV', 'NORM.S.DIST', 'NORMSDIST']);
const near = (x, y) => x === y || (Math.abs(x - y) <= 1e-14 * Math.max(Math.abs(x), Math.abs(y)) && +x.toPrecision(15) === +y.toPrecision(15)); // Excel compares 15 digits, so =0.1+0.2=0.3 is true
// a comparison like in Excel: capital letters do not matter, and a number is always smaller than a text
function compareTo(op, x, y) {
  if (typeof x === 'string' || typeof y === 'string') {
    // an empty cell in a list is "" next to a text and 0 next to a number
    if (x === '' && typeof y !== 'string') x = 0; if (y === '' && typeof x !== 'string') y = 0;
    if (typeof x === 'string' && typeof y === 'string') { x = x.toLowerCase(); y = y.toLowerCase(); }
    else if (typeof x === 'string' || typeof y === 'string') { x = +(typeof x === 'string'); y = +(typeof y === 'string'); }
  }
  const eq = typeof x === 'number' && typeof y === 'number' ? near(x, y) : x === y;
  return +(op === '=' ? eq : op === '<>' ? !eq : op === '<=' ? eq || x < y : op === '>=' ? eq || x > y : op === '<' ? !eq && x < y : !eq && x > y);
}
const COMPARE = new Set(['<', '>', '=', '<=', '>=', '<>']);
const DO = { '+': (x, y) => x + y, '-': (x, y) => x - y, '*': (x, y) => x * y, '/': (x, y) => (y === 0 ? err('#DIV/0!') : x / y), '^': (x, y) => chk(Math.pow(x, y)) };
// two lists of the same shape go cell by cell; a row and a column (or one of them and a table) make a table, like in Excel
function blockOp(op, l, r) {
  const A = Array.isArray(l) ? l : null, B = Array.isArray(r) ? r : null, f = COMPARE.has(op) ? (x, y) => compareTo(op, x, y) : (x, y) => DO[op](num(x), num(y));
  const wide = (v) => v.w || 1;
  if (A && B && A.length > 1 && B.length > 1 && (A.length !== B.length || wide(A) !== wide(B))) {
    const wa = wide(A), wb = wide(B), ha = A.length / wa, hb = B.length / wb, w = Math.max(wa, wb), h = Math.max(ha, hb);
    if ((wa !== w && wa !== 1) || (wb !== w && wb !== 1) || (ha !== h && ha !== 1) || (hb !== h && hb !== 1)) err('#VALUE!', 'The two lists do not have the same shape. Both must be equally long.');
    const out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.push(f(A[(ha === 1 ? 0 : y) * wa + (wa === 1 ? 0 : x)], B[(hb === 1 ? 0 : y) * wb + (wb === 1 ? 0 : x)]));
    out.w = w; return out;
  }
  const big = A && B ? (A.length >= B.length ? A : B) : A || B;
  const out = big.map((_, i) => f(A ? A[A.length === 1 ? 0 : i] : l, B ? B[B.length === 1 ? 0 : i] : r)); out.w = big.w; return out;
}
const lnFact = (k) => { let t = 0; for (let i = 2; i <= k; i++) t += Math.log(i); return t; };
const addUp = (k, one) => { let t = 0; for (let i = 0; i <= Math.min(k, 100000); i++) t += one(i); return Math.min(1, t); };
const steps = (a, f) => { const x = num(a[0]), by = Math.abs(opt(a[1], 1)); return by ? +(f(+(x / by).toPrecision(14)) * by).toPrecision(14) : 0; };
// COUNTIFS, SUMIFS ...: for every place in the lists, does it pass all tests?
function manyTests(a, from) {
  const first = [a[from]].flat(); if (a.length < from + 2 || (a.length - from) % 2) err('#VALUE!', 'After every list there must be a test, like B2:B9,">0".');
  const out = first.map(() => true);
  for (let i = from; i < a.length; i += 2) { const l = [a[i]].flat(), ok = criterion(a[i + 1]); if (l.length !== first.length) err('#VALUE!', 'All lists must have the same length.'); l.forEach((x, k) => { if (!ok(x)) out[k] = false; }); }
  if (from && [a[0]].flat().length !== first.length) err('#VALUE!', 'All lists must have the same length.');
  return out;
}
const passing = (a) => { const v = [a[0]].flat(); return manyTests(a, 1).map((ok, i) => (ok ? v[i] : '')).filter((x) => typeof x === 'number'); };
// does a text fit a pattern? * stands for any text and ? for one letter; ~* is a real star
function wild(pat, text) {
  const P = []; for (let i = 0; i < pat.length; i++) P.push(pat[i] === '~' && /[*?~]/.test(pat[i + 1] || '') ? { c: pat[++i] } : pat[i] === '*' ? { any: true } : pat[i] === '?' ? { one: true } : { c: pat[i] });
  let p = 0, t = 0, star = -1, back = 0;
  while (t < text.length) {
    if (P[p]?.any) { star = p++; back = t; } else if (P[p] && (P[p].one || P[p].c === text[t])) { p++; t++; } else if (star >= 0) { p = star + 1; t = ++back; } else return false;
  }
  while (P[p]?.any) p++; return p === P.length;
}
// the test in COUNTIF, SUMIF, AVERAGEIF: a number, a text, or a text like ">=100"
function criterion(c) {
  if (typeof c === 'number') return (x) => x === c;
  const m = String(c ?? '').trim().match(/^(<=|>=|<>|<|>|=)?\s*(.*)$/), op = m[1] || '=', lit = parseLiteral(m[2]);
  if (typeof lit !== 'number') {
    const t = m[2].toLowerCase(); if (op !== '=' && op !== '<>') return (x) => typeof x === 'string' && x !== '' && !!compareTo(op, x, t);
    // * stands for any text and ? for one letter; ~* is a real star
    if (/[*?]/.test(t)) return (x) => (typeof x === 'string' && x !== '' && wild(t, x.toLowerCase())) === (op === '=');
    return (x) => (String(x).toLowerCase() === t) === (op === '=');
  }
  if (op === '<>') return (x) => x !== lit; // like Excel, a text and an empty cell are also "not 3"
  const f = { '<': (x) => x < lit, '>': (x) => x > lit, '<=': (x) => x <= lit, '>=': (x) => x >= lit, '=': (x) => x === lit }[op];
  return (x) => typeof x === 'number' && f(x);
}
// place of a value in a list; mode 0 = exactly this value, 1 = the last one not above it (sorted list), -1 = the last one not below it
function findIn(list, v, mode) {
  const eq = (x) => (typeof x === 'string' && typeof v === 'string' ? x.toLowerCase() === v.toLowerCase() : x === v);
  if (!mode) return list.findIndex(eq);
  let at = -1;
  for (let i = 0; i < list.length; i++) { const x = list[i]; if (typeof x !== typeof v || x === '') continue; if (mode > 0 ? x <= v : x >= v) at = i; else break; }
  return at;
}
function pairs(x, y) {
  const a = [x].flat(), b = [y].flat(); if (a.length !== b.length) err('#N/A');
  const out = a.map((v, i) => [v, b[i]]).filter(([p, q]) => typeof p === 'number' && typeof q === 'number'); return out.length ? out : err('#DIV/0!');
}
function regress(x, y) {
  const v = pairs(x, y), k = v.length, mx = v.reduce((s, p) => s + p[0], 0) / k, my = v.reduce((s, p) => s + p[1], 0) / k;
  let sxx = 0, syy = 0, sxy = 0; v.forEach(([p, q]) => { sxx += (p - mx) ** 2; syy += (q - my) ** 2; sxy += (p - mx) * (q - my); });
  return { mx, my, sxx, syy, sxy, k };
}
function percentile(v, k) {
  if (!v.length || k < 0 || k > 1) err('#NUM!');
  const s = v.slice().sort((x, y) => x - y), at = (s.length - 1) * k, i = Math.floor(at);
  return i + 1 < s.length ? s[i] + (at - i) * (s[i + 1] - s[i]) : s[i];
}
// inverse of the standard normal distribution (Acklam's approximation, then two steps with an accurate normal curve)
export function normInv(p) {
  if (!(p > 0 && p < 1)) err('#NUM!');
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const tail = (q) => (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  let x;
  if (p < 0.02425) x = tail(Math.sqrt(-2 * Math.log(p)));
  else if (p > 0.97575) x = -tail(Math.sqrt(-2 * Math.log(1 - p)));
  else { const q = p - 0.5, r = q * q; x = ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
  for (let i = 0; i < 2; i++) { const e = cdf(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2); x -= u / (1 + x * u / 2); }
  return x;
}
// normal curve area to the left of z, by its series (accurate to about 1e-15 for |z| < 6)
function cdf(z) {
  if (Math.abs(z) > 6) return F.normsdist(z);
  let t = z, sum = z; for (let k = 1; k < 120 && Math.abs(t) > 1e-17; k++) { t *= (z * z) / (2 * k + 1); sum += t; }
  return 0.5 + sum * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
}
function variance(v, ddof) {
  if (v.length - ddof <= 0) err('#DIV/0!');
  const m = v.reduce((s, x) => s + x, 0) / v.length;
  return v.reduce((s, x) => s + (x - m) * (x - m), 0) / (v.length - ddof);
}


// black or white text, whichever reads best on this background colour (#rrggbb)
const inkOn = (hex) => {
  const n = parseInt(String(hex).slice(1), 16);
  if (!isFinite(n)) return '';
  const l = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * l(n >> 16) + 0.7152 * l((n >> 8) & 255) + 0.0722 * l(n & 255) > 0.18 ? '#1f2a2a' : '#ffffff';
};

// Function help for autocomplete: signature and a short description.
export const FUNC_HELP = {
  PV: ['rate, nper, pmt, [fv], [type]', 'Present value of a loan or annuity'],
  FV: ['rate, nper, pmt, [pv], [type]', 'Future value of an investment or annuity'],
  PMT: ['rate, nper, pv, [fv], [type]', 'Payment per period of a loan or annuity'],
  NPER: ['rate, pmt, pv, [fv], [type]', 'Number of periods'],
  RATE: ['nper, pmt, pv, [fv], [type], [guess]', 'Interest rate per period'],
  NPV: ['rate, value1, [value2], ...', 'Net present value of cash flows from period 1 on'],
  IRR: ['values, [guess]', 'Internal rate of return (include the period-0 cash flow)'],
  EFFECT: ['nominal_rate, npery', 'Effective annual rate from a quoted rate'],
  NOMINAL: ['effect_rate, npery', 'Quoted (nominal) rate from an effective rate'],
  EXP: ['number', 'e raised to a power (continuous compounding)'],
  LN: ['number', 'Natural logarithm'],
  LOG: ['number, [base]', 'Logarithm (base 10 by default)'],
  SQRT: ['number', 'Square root'],
  POWER: ['number, power', 'Number raised to a power'],
  ABS: ['number', 'Absolute value'],
  ROUND: ['number, num_digits', 'Round to a number of decimals'],
  SUM: ['number1, [number2], ...', 'Adds numbers or a range'],
  AVERAGE: ['number1, [number2], ...', 'Arithmetic mean'],
  PRODUCT: ['number1, [number2], ...', 'Multiplies numbers'],
  MIN: ['number1, [number2], ...', 'Smallest value'],
  MAX: ['number1, [number2], ...', 'Largest value'],
  COUNT: ['value1, [value2], ...', 'Counts numbers'],
  IF: ['test, value_if_true, value_if_false', 'Chooses a value based on a test'],
  IFERROR: ['value, value_if_error', 'Shows something else when the value is an error'],
  'VAR.S': ['number1, [number2], ...', 'Sample variance'],
  'VAR.P': ['number1, [number2], ...', 'Population variance'],
  VAR: ['number1, [number2], ...', 'Sample variance'],
  'STDEV.S': ['number1, [number2], ...', 'Sample standard deviation'],
  'STDEV.P': ['number1, [number2], ...', 'Population standard deviation'],
  STDEV: ['number1, [number2], ...', 'Sample standard deviation'],
  'NORM.S.DIST': ['z, [cumulative]', 'Standard normal distribution N(z) (cumulative = 1: chance of z or less)'],
  NORMSDIST: ['z', 'Standard normal cumulative distribution N(z)'],
  SUMPRODUCT: ['array1, [array2], ...', 'Multiplies the lists cell by cell, then adds up'],
  SUMSQ: ['number1, [number2], ...', 'Adds up the squares'],
  SUMXMY2: ['array_x, array_y', 'Adds up the squared differences of two lists'],
  COUNTIF: ['range, criteria', 'Counts the cells that pass a test, e.g. "<0"'],
  COUNTA: ['value1, [value2], ...', 'Counts cells that are not empty'],
  SUMIF: ['range, criteria, [sum_range]', 'Adds the cells that pass a test'],
  AVERAGEIF: ['range, criteria, [average_range]', 'Mean of the cells that pass a test'],
  MEDIAN: ['number1, [number2], ...', 'The middle value'],
  'PERCENTILE.INC': ['array, k', 'The value with a share k of the list below it'],
  LARGE: ['array, k', 'The k-th largest value'],
  SMALL: ['array, k', 'The k-th smallest value'],
  CORREL: ['array1, array2', 'Correlation of two lists'],
  RSQ: ['known_ys, known_xs', 'R squared of a straight line'],
  SLOPE: ['known_ys, known_xs', 'Slope of the best straight line'],
  INTERCEPT: ['known_ys, known_xs', 'Where the best straight line starts (x = 0)'],
  'NORM.DIST': ['x, mean, standard_dev, cumulative', 'Normal distribution (cumulative = 1: chance of x or less)'],
  'NORM.INV': ['probability, mean, standard_dev', 'The value with this chance of being at or below it'],
  'NORM.S.INV': ['probability', 'The z value with this chance of being at or below it'],
  RAND: ['', 'A random number between 0 and 1 (F9 gives new ones)'],
  RANDBETWEEN: ['bottom, top', 'A random whole number'],
  INT: ['number', 'Rounds down to a whole number'],
  ROUNDUP: ['number, num_digits', 'Rounds up'],
  ROUNDDOWN: ['number, num_digits', 'Rounds down'],
  MOD: ['number, divisor', 'What is left after a division'],
  AND: ['test1, [test2], ...', '1 if all tests are true'],
  OR: ['test1, [test2], ...', '1 if at least one test is true'],
  COUNTIFS: ['range1, criteria1, [range2], [criteria2], ...', 'Counts the rows that pass all tests'],
  SUMIFS: ['sum_range, range1, criteria1, ...', 'Adds the cells where all tests are passed'],
  AVERAGEIFS: ['average_range, range1, criteria1, ...', 'Mean of the cells where all tests are passed'],
  MAXIFS: ['max_range, range1, criteria1, ...', 'Largest value where all tests are passed'],
  MINIFS: ['min_range, range1, criteria1, ...', 'Smallest value where all tests are passed'],
  IFS: ['test1, value1, [test2], [value2], ...', 'The value that belongs to the first test that is true'],
  IFNA: ['value, value_if_na', 'Shows something else when nothing was found (#N/A)'],
  CHOOSE: ['index, value1, [value2], ...', 'Takes the first, second, third ... value'],
  'POISSON.DIST': ['x, mean, cumulative', 'Chance of x events (cumulative = 1: x or fewer)'],
  'BINOM.DIST': ['number_s, trials, probability_s, cumulative', 'Chance of a number of successes (cumulative = 1: this many or fewer)'],
  'EXPON.DIST': ['x, lambda, cumulative', 'Exponential distribution, for waiting times'],
  'CONFIDENCE.NORM': ['alpha, standard_dev, size', 'The margin around an average (alpha 0.05 = 95% sure)'],
  'FORECAST.LINEAR': ['x, known_ys, known_xs', 'The value of the best straight line at x'],
  LINEST: ['known_ys, known_xs', 'Slope and start of the best line. Read one with INDEX(LINEST(...),1)'],
  STEYX: ['known_ys, known_xs', 'How far the points usually are from the best line'],
  'COVARIANCE.S': ['array1, array2', 'Sample covariance of two lists'],
  'COVARIANCE.P': ['array1, array2', 'Population covariance of two lists'],
  'QUARTILE.INC': ['array, quart', 'Quarter 1, 2 (the middle) or 3 of a list'],
  'PERCENTILE.EXC': ['array, k', 'Percentile that leaves out the ends 0 and 1'],
  'RANK.EQ': ['number, list, [order]', 'The place of a number in a list (1 = largest)'],
  FREQUENCY: ['data, bins', 'Counts the numbers in each class (use INDEX to read one)'],
  CEILING: ['number, significance', 'Rounds up to a multiple, e.g. of 5'],
  FLOOR: ['number, significance', 'Rounds down to a multiple, e.g. of 5'],
  MROUND: ['number, multiple', 'Rounds to the nearest multiple'],
  TRUNC: ['number, [num_digits]', 'Cuts the decimals off'],
  SIGN: ['number', '1, 0 or -1: is it above, at or below zero?'],
  FACT: ['number', 'Factorial: 4! = 1 x 2 x 3 x 4'],
  COMBIN: ['number, number_chosen', 'In how many ways can you choose?'],
  COUNTBLANK: ['range', 'Counts the empty cells'],
  ISNUMBER: ['value', '1 if it is a number'],
  CONCAT: ['text1, [text2], ...', 'Glues texts together'],
  XLOOKUP: ['lookup_value, lookup_list, return_list, [if_not_found], [match_mode], [search_mode]', 'Finds a value in one list and returns the value at the same place in another (match_mode -1: or the next smaller one)'],
  LOOKUP: ['lookup_value, lookup_list, [result_list]', 'Finds the last value that is not larger (sorted list)'],
  HLOOKUP: ['lookup_value, table, row_index, [approximate]', 'Finds a column in a table and returns one of its rows'],
  VLOOKUP: ['lookup_value, table, col_index, [approximate]', 'Finds a row in a table and returns one of its columns'],
  MATCH: ['lookup_value, list, [match_type]', 'The place of a value in a list'],
  INDEX: ['table, row, [column]', 'The value at a place in a table'],
};

// The most inputs a function can take, read from its help line. One too many is a mistake: =NORM.INV(0,9,100,15) has a decimal comma, not four inputs.
const MOST = Object.fromEntries(Object.entries(FUNC_HELP).filter(([, h]) => !h[0].includes('...')).map(([k, h]) => [k, h[0] ? h[0].split(',').length : 0]));
[['LOG10', 1], ['NOT', 1], ['NORMSINV', 1], ['NORMINV', 3], ['NORMDIST', 4], ['PERCENTILE', 2], ['QUARTILE', 2], ['RANK', 3], ['CONFIDENCE', 3], ['FORECAST', 3], ['PI', 0], ['TRUE', 0], ['FALSE', 0]].forEach(([k, v]) => { MOST[k] = v; });
MOST.LINEST = 4;
// Danish names of functions: Danish Excel shows these, this sheet uses the English ones
const DANISH = { HVIS: 'IF', 'HVIS.FEJL': 'IFERROR', MIDDEL: 'AVERAGE', SUMPRODUKT: 'SUMPRODUCT', MAKS: 'MAX', KVROD: 'SQRT', EKSP: 'EXP', AFRUND: 'ROUND', 'RUND.OP': 'ROUNDUP', 'RUND.NED': 'ROUNDDOWN', 'TÆL': 'COUNT', 'TÆLV': 'COUNTA', 'TÆL.HVIS': 'COUNTIF', 'TÆL.HVISER': 'COUNTIFS', 'SUM.HVIS': 'SUMIF', 'SUM.HVISER': 'SUMIFS', 'MIDDEL.HVIS': 'AVERAGEIF', LOPSLAG: 'VLOOKUP', VOPSLAG: 'HLOOKUP', XOPSLAG: 'XLOOKUP', INDEKS: 'INDEX', SAMMENLIGN: 'MATCH', SLUMP: 'RAND', SLUMPMELLEM: 'RANDBETWEEN', 'NORM.FORDELING': 'NORM.DIST', NORMFORDELING: 'NORM.DIST', NORMINV: 'NORM.INV', 'STANDARD.NORM.INV': 'NORM.S.INV', 'STANDARD.NORM.FORDELING': 'NORM.S.DIST', STDAFV: 'STDEV', 'STDAFV.S': 'STDEV.S', 'STDAFV.P': 'STDEV.P', VARIANS: 'VAR', 'VARIANS.S': 'VAR.S', 'VARIANS.P': 'VAR.P', FRAKTIL: 'PERCENTILE.INC', 'FRAKTIL.MEDTAG': 'PERCENTILE.INC', KORRELATION: 'CORREL', 'STIGNING': 'SLOPE', 'SKÆRING': 'INTERCEPT', 'FORKLARINGSGRAD': 'RSQ', STØRSTE: 'LARGE', MINDSTE: 'SMALL', OG: 'AND', ELLER: 'OR', IKKE: 'NOT', HELTAL: 'INT', REST: 'MOD', KVADRATSUM: 'SUMSQ', PRODUKT: 'PRODUCT', 'KONFIDENS.NORM': 'CONFIDENCE.NORM', NV: 'PV', YDELSE: 'PMT', RENTE: 'RATE', NUTIDSVÆRDI: 'NPV', IA: 'IRR' };
const noName = (name) => err('#NAME?', DANISH[name] ? `In English the function ${name} is called ${DANISH[name]}. Use the English name here.` : /^[A-Z]{2,}\d+$/.test(name) ? `This sheet has the columns A to Z only, so there is no cell ${name}.` : `The sheet does not know the name ${name}. Check the spelling. A text needs quotes, like "yes".`);

// What to suggest for the text before the caret. In the two other courses the finance functions stand last.
const MONEY = new Set(['PV', 'FV', 'PMT', 'NPER', 'RATE', 'NPV', 'IRR', 'EFFECT', 'NOMINAL']), OLD = new Set(['VAR', 'STDEV', 'NORMSDIST']);
const notFinance = () => /^#\/(bada|ima)/.test(globalThis.location?.hash || '');
export function formulaContext(text) {
  if (!text.startsWith('=')) return null;
  const body = text.slice(1);
  const tok = body.match(/(^|[^A-Za-z0-9_.$])([A-Za-z][A-Za-z0-9_.]*)$/);
  let suggestions = [];
  if (tok && !/^[A-Za-z]\d+$/.test(tok[2]) ) {
    const pre = tok[2].toUpperCase();
    suggestions = Object.keys(FUNC_HELP).filter((f) => f.startsWith(pre) && f !== pre);
    if (notFinance()) { const late = (f) => (MONEY.has(f) ? 2 : OLD.has(f) ? 1 : 0); suggestions.sort((a, b) => late(a) - late(b)); }
    if (FUNC_HELP[pre]) suggestions.unshift(pre);
  } else if (tok && /^[A-Za-z]$/.test(tok[2].replace(/\d+$/, '')) && /^[A-Za-z]\d+$/.test(tok[2])) {
    suggestions = [];
  }
  // innermost open function call, and which argument we are in
  let depth = 0, arg = 0, fn = null;
  for (let i = body.length - 1; i >= 0; i--) {
    const c = body[i];
    if (c === ')') depth++;
    else if (c === '(') {
      if (depth === 0) { const m = body.slice(0, i).match(/([A-Za-z][A-Za-z0-9_.]*)$/); fn = m ? m[1].toUpperCase() : null; break; }
      depth--;
    } else if ((c === ',' || c === ';') && depth === 0) arg++;
  }
  return { token: tok ? tok[2] : '', suggestions, fn: fn && FUNC_HELP[fn] ? fn : null, arg };
}

// ---------- model ----------
export class SheetModel {
  constructor(raw = {}) {
    // saved sheets can come from a backup file: keep only real cells (A1 to H30) that hold text or a number
    this.raw = {};
    for (const [k, v] of Object.entries(raw || {})) if (/^[A-Z]([1-9]\d?|1\d\d|200)$/.test(k) && ((typeof v === 'string' && v.length <= 2000) || (typeof v === 'number' && Number.isFinite(v)))) this.raw[k] = v;
    this.cache = {};
  }
  static cleanMerges(list) { return cleanMerges(list); } // also for the Excel download
  set(ref, value) { if (value === '' || value == null) delete this.raw[ref]; else this.raw[ref] = value; this.cache = {}; }
  get(ref) { return this.raw[ref] ?? ''; }
  clear() { this.raw = {}; this.cache = {}; }

  // Returns a number, '' for empty, a string for text, or {error}
  value(ref, stack = new Set()) {
    if (ref in this.cache) return this.cache[ref];
    if (stack.has(ref)) throw new SheetError('#CIRC!');
    const raw = this.raw[ref];
    let out;
    if (raw === undefined || raw === '') out = '';
    else if (raw[0] === '=') {
      stack.add(ref);
      try { out = this.evalAst(parse(raw.slice(1)), stack); if (Array.isArray(out)) { if (out.length > 1) (this.many ||= {})[ref] = out.length; else if (this.many) delete this.many[ref]; out = out[0]; } else if (this.many) delete this.many[ref]; if (typeof out === 'number' && !isFinite(out)) out = { error: '#NUM!' }; }
      catch (e) { if (e instanceof SheetError) { if (e.code === '#CIRC!' && stack.size > 1) { stack.delete(ref); throw e; } out = { error: e.code, what: e.what, at: e.at || ref }; } else out = { error: '#ERROR!' }; }
      stack.delete(ref);
    } else {
      out = parseLiteral(raw);
    }
    this.cache[ref] = out;
    return out;
  }

  evalAst(n, stack) {
    switch (n.k) {
      case 'num': case 'str': return n.v;
      case 'empty': return undefined;
      case 'ref': { const [c0, r0] = splitRef(n.v); if (c0 < 0 || r0 < 0 || r0 >= ROWS) err('#REF!'); const v = this.value(n.v, stack); if (v && v.error) throw new SheetError(v.error, v.what, v.at || n.v); return v === '' ? 0 : v; }
      case 'range': {
        const [c1, r1] = splitRef(n.a), [c2, r2] = splitRef(n.b);
        // a range outside the sheet (like B2:Z999999999) would freeze the page
        if (c1 < 0 || c2 < 0 || r1 < 0 || r2 < 0 || r1 >= ROWS || r2 >= ROWS) err('#REF!');
        const out = [];
        out.w = Math.abs(c2 - c1) + 1; // columns of the block, for functions that look at rows and columns (VLOOKUP, INDEX)
        for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++)
          for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
            const v = this.value(refName(c, r), stack);
            if (v && v.error) throw new SheetError(v.error, v.what, v.at || refName(c, r));
            out.push(v);
          }
        return out;
      }
      case 'neg': { const v = this.evalAst(n.e, stack); return Array.isArray(v) && v.length > 1 ? blockOp('*', v, -1) : -num(v); }
      case 'pct': return num(this.evalAst(n.e, stack)) / 100;
      case 'bin': {
        let L = this.evalAst(n.l, stack), Rr = this.evalAst(n.r, stack);
        if (n.op === '&') { const t = String([L].flat()[0] ?? '') + String([Rr].flat()[0] ?? ''); if (t.length > 32767) err('#VALUE!'); return t; } // Excel's limit for one cell; without it =A1&A1 filled down freezes the page
        // two blocks (or a block and a number) work cell by cell, as in =SUMPRODUCT((B2:B5-C2:C5)*D2:D5)
        if (Array.isArray(L) || Array.isArray(Rr)) return blockOp(n.op, L, Rr);
        if (COMPARE.has(n.op)) {
          // =IF(B2="","empty","full"): next to a text an empty cell is an empty text, not a 0
          if (typeof Rr === 'string' && L === 0 && this.isEmpty(n.l)) L = ''; else if (typeof L === 'string' && Rr === 0 && this.isEmpty(n.r)) Rr = '';
          return compareTo(n.op, L ?? 0, Rr ?? 0);
        }
        if (DO[n.op]) return DO[n.op](num(L), num(Rr));
        break;
      }
      case 'fn': {
        // like Excel, IF works out only the side it needs, so =IF(B2=0,0,B1/B2) has no error when B2 is 0
        if (n.name === 'IF' && n.args.length > 1) {
          const test = this.evalAst(n.args[0], stack);
          if (!(Array.isArray(test) && test.length > 1)) {
            const at = num(test) ? 1 : 2, side = n.args[at] && this.evalAst(n.args[at], stack);
            return FUNCS.IF(at === 1 ? [1, side] : [0, undefined, side]);
          }
        }
        if (n.name === 'IFERROR' || n.name === 'IFNA') return this.ifError(n.args, stack, n.name === 'IFNA');
        // these also work out only what they need
        if (n.name === 'IFS') { for (let i = 0; i + 1 < n.args.length; i += 2) if (num(this.evalAst(n.args[i], stack))) return this.evalAst(n.args[i + 1], stack) ?? 0; err('#N/A', 'None of the tests in IFS is true. Add a last test that is always true: TRUE, and then a value.'); }
        if (n.name === 'CHOOSE' && n.args.length) { const k = Math.trunc(num(this.evalAst(n.args[0], stack))); return k >= 1 && k < n.args.length ? this.evalAst(n.args[k], stack) ?? 0 : err('#VALUE!', `CHOOSE got the number ${k}, but there are ${n.args.length - 1} values to choose from.`); }
        const f = FUNCS[n.name];
        if (!f) noName(n.name);
        if (n.args.length > (MOST[n.name] ?? Infinity)) err('#ERROR!', `${n.name} has too many inputs. Did you write a decimal comma? Use a point: 0.5.`);
        // SUM(B1,B2), COUNT(B1): an empty cell is skipped here, also when it is named one by one
        const skip = LISTS.has(n.name), args = n.args.map((a) => { const v = this.evalAst(a, stack); return skip && v === 0 && a.k === 'ref' && this.value(a.v, stack) === '' ? '' : v; });
        // a block inside one of these works cell by cell, as in =SUMPRODUCT(B2:B5,1-EXP(-C2:C5/B9))
        if (EACH.has(n.name) && Array.isArray(args[0]) && args[0].length > 1) {
          // IF without a third part: a row that fails gives nothing, so AVERAGE, MIN and COUNT skip it
          const lone = n.name === 'IF' && n.args.length < 3;
          const out = args[0].map((q0, i) => (lone && !num(q0) ? '' : f(args.map((q) => (Array.isArray(q) && q.length === args[0].length ? q[i] : q))))); out.w = args[0].w; return out;
        }
        return f(args);
      }
    }
    err('#ERROR!');
  }
  // =IFERROR(B1/B2,0): the second part when the first one is an error. A circle of cells stays an error,
  // and so does a calculation with a whole block (Excel would check it cell by cell).
  isEmpty(n) { if (n.k !== 'ref') return false; const raw = this.raw[n.v]; return raw === undefined || raw === ''; }
  ifError([value, other], stack, onlyNA = false) {
    if (!value) err('#ERROR!');
    let v;
    try { v = this.evalAst(value, stack); if (typeof v === 'number' && !isFinite(v)) err('#NUM!'); return v ?? 0; }
    catch (e) {
      if (!(e instanceof SheetError) || e.code === '#CIRC!' || isBlock(value) || (onlyNA && e.code !== '#N/A')) throw e;
      return (other && this.evalAst(other, stack)) ?? 0;
    }
  }
}
// does this part of a formula work cell by cell on a block, as in B2:B5/C2:C5?
const isBlock = (n) => !!n && (n.k === 'range' || (n.k === 'bin' && (isBlock(n.l) || isBlock(n.r))) || (n.k === 'neg' && isBlock(n.e)) || (n.k === 'fn' && EACH.has(n.name) && n.args.some(isBlock)));

export function parseLiteral(raw) {
  let s = plainNumber(raw).replace(/\s+%$/, '%');
  if (!/^[-+]?(0+,\d+%?|\d{1,3},\d{3}%)$/.test(s)) s = s.replace(/[\s,](?=\d{3}\b)/g, ''); // thousands: 1,234 or 1 234 (but 0,125 and 7,125% are decimals)
  if (/^[-+]?\d+,\d+%?$/.test(s)) s = s.replace(',', '.'); // decimal comma: 7,5% or 0,05
  if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?%$/i.test(s)) return parseFloat(s) / 100;
  if (/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return parseFloat(s);
  return String(raw);
}

export function formatCell(v, raw) {
  if (v === '' || v === undefined) return '';
  if (v && v.error) return v.error;
  if (typeof v === 'string') return v;
  if (typeof raw === 'string' && raw[0] !== '=' && /kr|dkk|eur|[€£$]/i.test(raw)) return raw.trim(); // "500 kr" counts as 500 and keeps its unit on screen
  if (typeof raw === 'string' && /%\s*$/.test(raw) && raw[0] !== '=') return +(v * 100).toFixed(6) + '%';
  const a = Math.abs(v);
  if (a >= 1000) return Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  if (a === 0) return '0';
  if (a >= 1) return String(+v.toFixed(4));
  return String(+v.toPrecision(6));
}

// ---------- cell formats (from the ribbon) ----------
const FMT_BOOL = ['b', 'i', 'u', 's', 'wrap', 'bt', 'bb', 'bl', 'br'];
const FMT_FONTS = ['Calibri', 'Arial', 'Times New Roman', 'Courier New', 'Georgia'];
// keeps only known keys with sensible values (saved data is untrusted)
export function cleanFmt(v) {
  const o = {};
  if (!v || typeof v !== 'object') return o;
  FMT_BOOL.forEach((k) => { if (v[k] === true || v[k] === 2) o[k] = v[k]; });
  if (['l', 'c', 'r'].includes(v.al)) o.al = v.al;
  if (['t', 'm', 'b'].includes(v.va)) o.va = v.va;
  if (['num', 'cur', 'pct', 'sci', 'txt'].includes(v.nf)) o.nf = v.nf;
  if (Number.isInteger(v.dp) && v.dp >= 0 && v.dp <= 10) o.dp = v.dp;
  if (['kr', '€', '$'].includes(v.sym)) o.sym = v.sym;
  ['fill', 'color'].forEach((k) => { if (typeof v[k] === 'string' && /^#[0-9a-f]{6}$/i.test(v[k])) o[k] = v[k]; });
  if (FMT_FONTS.includes(v.font)) o.font = v.font;
  if (typeof v.fs === 'number' && v.fs >= 8 && v.fs <= 36) o.fs = v.fs;
  return o;
}
// a number shown with a format: Number, Currency, Percentage, Scientific
export function fmtValue(v, raw, f) {
  if (f && f.nf === 'txt') return raw;
  if (!f || !f.nf || typeof v !== 'number' || !isFinite(v)) return formatCell(v, raw);
  const dp = f.dp ?? 2;
  const n = (x) => x.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  if (f.nf === 'num') return n(v);
  if (f.nf === 'pct') return `${n(v * 100)}%`;
  if (f.nf === 'sci') return v.toExponential(dp).toUpperCase();
  if (f.nf === 'cur') { const sym = f.sym || 'kr'; return sym === 'kr' ? `${n(v)} kr` : `${v < 0 ? '-' : ''}${sym}${n(Math.abs(v))}`; }
  return formatCell(v, raw);
}
// Every reference in a formula, one by one: f({ dc, col, dr, row }, the second corner of a range or null) gives the new text.
// col and row count from 0, dc and dr are true when that part has a $. Text between quotes stays as it is: "Q1" is a name, not a cell.
function eachRef(raw, f) {
  return raw.split(/("(?:[^"]|"")*"?)/).map((part, k) => (k % 2 ? part : part.replace(/(^|[^A-Za-z0-9_.$])(\$?)([A-Za-z])(\$?)(\d{1,3})(?::(\$?)([A-Za-z])(\$?)(\d{1,3}))?(?![A-Za-z0-9_(.])/g, (m, pre, dc, col, dr, row, dc2, col2, dr2, row2) => {
    const at = (d1, c, d2, r) => ({ dc: !!d1, col: c.toUpperCase().charCodeAt(0) - 65, dr: !!d2, row: +r - 1 });
    return pre + f(at(dc, col, dr, row), row2 === undefined ? null : at(dc2, col2, dr2, row2));
  }))).join('');
}
const inSheet = (x) => x.col >= 0 && x.col < COLS.length && x.row >= 0 && x.row < ROWS;
const refText = (...L) => L.filter(Boolean).map((x) => (inSheet(x) ? (x.dc ? '$' : '') + COLS[x.col] + (x.dr ? '$' : '') + (x.row + 1) : '#REF!')).join(':');

// moves references when rows or columns are inserted or deleted (axis 'row' or 'col', 0-based index, count; n < 0 deletes)
function adjustFormula(raw, axis, at, n) {
  const k = axis === 'row' ? 'row' : 'col', gone = (i) => n < 0 && i >= at && i < at - n;
  const go = (i) => (n > 0 ? (i >= at ? i + n : i) : i >= at - n ? i + n : i);
  return eachRef(raw, (a, b) => {
    if (gone(a[k]) && (!b || gone(b[k]))) return '#REF!';
    if (!b) return refText({ ...a, [k]: go(a[k]) });
    // one end is gone: the range gets shorter
    const [lo, hi] = a[k] <= b[k] ? [a, b] : [b, a], q = new Map([[lo, gone(lo[k]) ? at : go(lo[k])], [hi, gone(hi[k]) ? at - 1 : go(hi[k])]]);
    return refText({ ...a, [k]: q.get(a) }, { ...b, [k]: q.get(b) });
  });
}

// moves the references in a formula, like Excel does when you copy a cell ($ keeps a column or row fixed)
function shiftFormula(raw, dc, dr) {
  const go = (x) => x && { ...x, col: x.dc ? x.col : x.col + dc, row: x.dr ? x.row : x.row + dr };
  return eachRef(raw, (a, b) => refText(go(a), go(b)));
}

// after cut and paste: a reference to a cell (or a whole range) inside the moved block g follows it, like in Excel
function followMove(raw, g, dc, dr) {
  const inside = (x) => x.col >= g.c1 && x.col <= g.c2 && x.row >= g.r1 && x.row <= g.r2, go = (x) => x && { ...x, col: x.col + dc, row: x.row + dr };
  return eachRef(raw, (a, b) => (inside(a) && (!b || inside(b)) ? refText(go(a), go(b)) : refText(a, b)));
}
// the same change for the cells in the Solver window
const solverRefs = (st, f) => (st ? { ...st, objective: f(String(st.objective ?? '')), changing: f(String(st.changing ?? '')), constraints: (Array.isArray(st.constraints) ? st.constraints : []).map((k) => ({ ...k, l: f(String(k?.l ?? '')), r: f(String(k?.r ?? '')) })) } : st);

// Dragging the fill handle over 1, 2 goes on with 3, 4, ... and "Year 1" with "Year 2".
// Takes the cells of one row or column and returns i -> what cell number i gets (0 = the first cell taken), or null when they are only copied.
export function series(cells) {
  const even = (v) => { const st = v[1] - v[0]; return v.every((x, i) => i === 0 || Math.abs(x - v[i - 1] - st) <= 1e-9 * Math.max(1, Math.abs(st))) ? st : null; };
  if (cells.some((x) => String(x).trim()[0] === '=')) return null; // formulas: their references move along instead (=$B$1 must stay =$B$1)
  const raws = cells.map((x) => String(x).trim()), lits = raws.map((x) => (x && x[0] !== '=' ? parseLiteral(x) : ''));
  if (lits.every((x) => typeof x === 'number')) {
    if (raws.length < 2) return null; // one number is copied, like in Excel
    const pct = raws.every((x) => x.endsWith('%')), v = pct ? lits.map((x) => x * 100) : lits;
    if (!pct && raws.some((x) => /[^\d\s.,+\-−–e]/i.test(x))) return null; // a mix with % or kr
    const st = even(v);
    return st === null ? null : (i) => String(+(v[0] + st * i).toPrecision(12)) + (pct ? '%' : '');
  }
  // words that end in a whole number, all with the same words in front
  const m = raws.map((x) => x.match(/^(\D*[A-Za-zÀ-ž]\D*?)(\d{1,6})$/));
  if (m.some((x) => !x || x[1] !== m[0][1] || /[-−–.,/]$/.test(x[1]))) return null;
  const v = m.map((x) => +x[2]), st = v.length > 1 ? even(v) : 1, w = m[0][2][0] === '0' ? m[0][2].length : 0;
  return st === null ? null : (i) => m[0][1] + String(Math.abs(v[0] + st * i)).padStart(w, '0');
}

// merged areas from a file or a backup: only real ones inside the sheet, and never two on top of each other
function cleanMerges(list) {
  const taken = new Set(), out = [];
  for (const g of Array.isArray(list) ? list : []) {
    if (!g || ![g.c1, g.r1, g.c2, g.r2].every((x) => Number.isInteger(x) && x >= 0) || g.c2 >= COLS.length || g.r2 >= ROWS || g.c1 > g.c2 || g.r1 > g.r2 || (g.c2 === g.c1 && g.r2 === g.r1)) continue;
    const cells = []; for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) cells.push(r * 26 + c);
    if (cells.some((k) => taken.has(k))) continue;
    cells.forEach((k) => taken.add(k)); out.push({ c1: g.c1, r1: g.r1, c2: g.c2, r2: g.r2 });
  }
  return out;
}

// a formula that was typed without = in front: B1*B4 or SUM(B1:B4)
export const likeFormula = (raw) => { const t = String(raw).trim(); return /^\(*\$?[A-Za-z]\$?\d{1,3}\)*\s*[-+*/^]\s*[\w$(.]/.test(t) && !/[A-Za-z]{2,}\s+[A-Za-z]{2,}/.test(t) ? parses(t) : /^[A-Za-z][A-Za-z.]*\(.*\)?$/.test(t) && !!FUNCS[t.slice(0, t.indexOf('(')).toUpperCase()] && parses(t); };
const parses = (t) => { try { parse(t); return true; } catch (_) { return false; } };
const ERROR_TIP = {
  '#NAME?': 'The sheet does not know a name in this formula. Check the spelling.',
  '#VALUE!': 'A cell with text is used as a number. Look at the cells in this formula.',
  '#DIV/0!': 'You divide by 0 or by an empty cell.',
  '#N/A': 'The value was not found in the list.',
  '#NUM!': 'The function cannot work with this number. A chance must lie between 0 and 1, and LN and SQRT need a number above 0.',
  '#REF!': 'This formula points to a cell that is not there (any more).',
  '#CIRC!': 'The formula uses its own cell, so it goes round in a circle. Point it to other cells.',
  '#ERROR!': 'Something is missing or too much: look for a bracket, a comma or a sign.',
};

// ---------- UI ----------
export class SheetView {
  static live = []; // the sheets that still listen to the whole page
  // opts.sizes = { cols: {0: px}, rows: {0: px} } and opts.onSizes(sizes): column widths and row heights, remembered by the page
  constructor(container, model, onChange, opts = {}) {
    this.el = container; this.model = model;
    const saveRaw = onChange || (() => {});
    this.saveRaw = saveRaw;
    this.onChange = (raw) => { saveRaw(raw); this.record(); };
    this.sel = 'A1'; this.inputs = {};
    this.need = {}; this.fit = {}; this.fitMin = 0; // column widths for long numbers, see fitNumbers()
    const px = (o, max) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => typeof v === 'number' && v > 0).map(([k, v]) => [k, Math.min(max, v)])); // saved data: only real sizes
    this.sizes = { cols: px(opts.sizes?.cols, 900), rows: px(opts.sizes?.rows, 400) };
    this.onSizes = opts.onSizes || (() => {});
    // cell formats from the ribbon: { B2: { b, i, u, al, nf, dp, sym, fill, color, bt, bb, bl, br } }
    this.fmt = {};
    Object.entries(opts.fmt || {}).forEach(([k, v]) => { if (/^[A-Z]\d{1,3}$/.test(k) && v && typeof v === 'object') this.fmt[k] = cleanFmt(v); });
    this.merges = cleanMerges(opts.fmt?._m);
    const saveFmt = opts.onFmt || (() => {});
    this.images = cleanPics(opts.fmt?._img); // pictures floating on the sheet
    this.ink = cleanInk(opts.fmt?._ink); // drawings from the Draw tab
    this.solver = opts.fmt?._solver && typeof opts.fmt._solver === 'object' ? opts.fmt._solver : null; // what was typed in the Solver window (checked there)
    this.saveFmt = () => saveFmt({ ...this.fmt, ...(this.solver ? { _solver: this.solver } : {}), _m: this.merges, _img: this.images.map((p) => ({ ...p })), _ink: this.ink.map((k) => ({ ...k, p: k.p.slice() })) });
    this.onFmt = () => { this.saveFmt(); this.record(); };
    // undo / redo: a list of snapshots of the cells, formats and merged cells
    this.hist = [this.snapshot()]; this.histAt = 0;
    this.showF = false;
    this.useRibbon = opts.ribbon !== false;
    // listeners on the whole page end when this sheet leaves the page (checked when the next sheet is made)
    this.gone = new AbortController();
    SheetView.live = SheetView.live.filter((v) => v.el.isConnected || (v.gone.abort('gone'), v.pop?.remove(), false));
    SheetView.live.push(this);
    this.build();
  }

  build() {
    this.el.innerHTML = '';
    this.el.classList.add('sheet');
    const bar = document.createElement('div');
    bar.className = 'fbar';
    bar.innerHTML = '<span class="fref">A1</span><span class="fx">fx</span>';
    if (this.useRibbon) this.el.appendChild(buildRibbon(this, FUNC_HELP));
    this.fbar = document.createElement('input');
    this.fbar.className = 'finput';
    this.fbar.spellcheck = false;
    this.fbar.placeholder = `Type a number or a formula like ${notFinance() ? '=B1*B2' : '=PV(B2,B3,0,-B1)'}`;
    const fwrap = document.createElement('div');
    fwrap.className = 'fwrap';
    fwrap.appendChild(this.fbar);
    bar.appendChild(fwrap);
    this.el.appendChild(bar);
    const mk = (cls) => { const d = document.createElement('div'); d.className = 'mirror hidden ' + cls; d.appendChild(document.createElement('span')); return d; };
    this.mirrorF = mk('mf'); this.mirrorC = mk('mc');
    fwrap.appendChild(this.mirrorF); this.el.appendChild(this.mirrorC);
    const syncScroll = (el, mir) => () => { mir.firstChild.style.transform = `translateX(${-el.scrollLeft}px)`; };
    this.fbar.addEventListener('scroll', syncScroll(this.fbar, this.mirrorF));
    this.fbar.addEventListener('focus', () => { this.startEdit(); this.highlight(); });
    this.onUp = () => { this.dragging = false; this.selDragging = false; document.removeEventListener('mousemove', this.onEdge); clearInterval(this.edgeT); this.edgeT = 0; document.documentElement.classList.remove('sheetdrag'); };
    document.addEventListener('mouseup', this.onUp, { signal: this.gone.signal });
    this.gone.signal.addEventListener('abort', this.onUp); // a drag that was still going on ends too
    this.onEdge = (e) => { if (!(e.buttons & 1)) return this.onUp(); /* the release was not heard, e.g. in another window */ this.edgeXY = [e.clientX, e.clientY]; if (!this.edgeT) this.edgeT = setInterval(() => this.edgeScroll(), 50); };
    this.fref = bar.querySelector('.fref');

    const wrap = document.createElement('div');
    wrap.className = 'gridwrap';
    wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', 'Spreadsheet. To leave it, press Esc and then Tab.');
    const table = document.createElement('table');
    table.className = 'grid';
    this.table = table; this.wrap = wrap;
    // how big the sheet is on screen: at least A–H and 30 rows, more when the data or the student needs it
    let needC = 0, needR = 0;
    Object.keys(this.model.raw).forEach((ref) => { const [c, r] = splitRef(ref); needC = Math.max(needC, c + 1); needR = Math.max(needR, r + 1); });
    this.nc = Math.min(COLS.length, Math.max(START_C, this.sizes.nc || 0, needC));
    this.nr = Math.min(ROWS, Math.max(START_R, this.sizes.nr || 0, needR));
    // column widths live on <col> elements, so a drag changes one number
    this.cg = document.createElement('colgroup');
    this.colEls = [document.createElement('col')];
    this.cg.appendChild(this.colEls[0]);
    table.appendChild(this.cg);
    this.head = document.createElement('tr');
    const corner = document.createElement('th'); corner.className = 'corner'; corner.title = 'Select all';
    corner.addEventListener('mousedown', (e) => { e.preventDefault(); this.headerSelect('all'); });
    this.head.appendChild(corner);
    table.appendChild(this.head);
    this.rowEls = [];
    const nc = this.nc, nr = this.nr;
    this.nc = 0; this.nr = 0;
    this.addCols(nc, true);
    this.addRows(nr, true);
    wrap.appendChild(table);
    // Excel's moving dashed border around copied cells, and the fill handle (the small square at the corner of the selection)
    this.ants = document.createElement('div'); this.ants.className = 'ants hidden'; this.ants.setAttribute('aria-hidden', 'true');
    this.fillBox = document.createElement('div'); this.fillBox.className = 'fillbox hidden'; this.fillBox.setAttribute('aria-hidden', 'true');
    this.fillH = document.createElement('div'); this.fillH.className = 'fillh'; this.fillH.title = 'Drag to fill the next cells: formulas move along, and 1, 2 goes on with 3, 4. Double-click fills down as far as the column next to it.';
    this.fillH.setAttribute('aria-hidden', 'true');
    this.fillH.addEventListener('pointerdown', (e) => this.fillStart(e));
    this.fillH.addEventListener('dblclick', (e) => { e.preventDefault(); e.stopPropagation(); this.fillToEnd(); });
    // a short explanation under a cell with an error, only while that cell is selected
    this.tip = document.createElement('div'); this.tip.className = 'celltip hidden'; this.tip.setAttribute('role', 'status');
    wrap.append(this.ants, this.fillBox, this.fillH, this.tip);
    this.el.appendChild(wrap);
    wireContextMenu(this);
    wirePics(this);
    wireInk(this);
    this.wireDrop();
    this.applySizes();
    new ResizeObserver(() => { this.placeOverlays(); requestAnimationFrame(() => { if (this.el.isConnected) this.fitNumbers(); }); }).observe(table);
    document.fonts?.ready.then(() => { if (this.el.isConnected) { this.measureNumbers(); this.fitNumbers(); } }); // measured again with the real font
    // like the status bar in Excel: sum, average and count of the selected cells
    const foot = document.createElement('div');
    foot.className = 'sheetfoot';
    const mkBtn = (fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'growbtn'; b.addEventListener('mousedown', (e) => e.preventDefault()); b.addEventListener('click', fn); return b; };
    this.growC = mkBtn(() => { this.addCols(1); this.wrap.scrollLeft = this.wrap.scrollWidth; });
    this.growR = mkBtn(() => { this.addRows(10); this.wrap.scrollTop = this.wrap.scrollHeight; });
    this.growC.title = 'Add a column on the right'; this.growR.title = 'Add 10 rows at the bottom';
    this.stat = document.createElement('div');
    this.stat.className = 'selstat';
    this.stat.setAttribute('aria-live', 'polite');
    this.importB = mkBtn(() => this.pickImport()); this.importB.textContent = '⇪ Import Excel file'; this.importB.title = 'Open an Excel (.xlsx) or CSV file in this sheet';
    this.picB = mkBtn(() => this.pickPicture()); this.picB.textContent = '+ Picture'; this.picB.title = 'Put a picture on the sheet (you can also paste or drag one in)';
    this.msg = document.createElement('span'); this.msg.className = 'sheetmsg'; this.msg.setAttribute('role', 'status');
    foot.append(this.growC, this.growR, this.importB, this.picB, this.msg, this.stat);
    this.el.appendChild(foot);
    this.updateGrowBtns();
    this.pop = document.createElement('div');
    this.pop.className = 'suggest hidden';
    // the popup lives on <body>, fixed to the window, so neither a narrow spreadsheet column
    // nor the Formulas panel can cut the one-line hint off
    this.pop.owner = this.el;
    document.querySelectorAll('body > .suggest').forEach((d) => { if (!d.owner?.isConnected) d.remove(); });
    document.body.appendChild(this.pop);
    // when anything scrolls, move it along with its cell; when the sheet is gone, remove it
    const follow = () => {
      if (!this.el.isConnected) { this.pop.remove(); window.removeEventListener('scroll', follow, true); window.removeEventListener('resize', follow); return; }
      if (!this.pop.classList.contains('hidden') && this.sugInput && document.activeElement === this.sugInput) this.suggest(this.sugInput);
    };
    window.addEventListener('scroll', follow, { capture: true, passive: true, signal: this.gone.signal });
    window.addEventListener('resize', follow, { signal: this.gone.signal });
    this.sugIdx = 0; this.sugList = [];

    this.fbar.addEventListener('input', () => { this.point = null; this.inEdit = true; this.inputs[this.sel].value = this.fbar.value; this.suggest(this.fbar); this.highlight(); });
    this.fbar.addEventListener('keydown', (e) => {
      if (this.suggestKey(e, this.fbar)) return;
      if (e.key === 'Enter' || e.key === 'Tab') { if (e.key === 'Tab' && !this.inEdit) return; e.preventDefault(); this.inputs[this.sel].value = this.fbar.value; this.commit(this.sel); if (e.key === 'Tab') this.move(e.shiftKey ? -1 : 1, 0); else this.move(0, 1); }
      else if (e.key === 'Escape') { e.preventDefault(); this.cancelEdit(); this.keepRange = true; this.inputs[this.sel].focus(); this.keepRange = false; }
      else if (e.key === 'F4' && this.fbar.value.startsWith('=')) { e.preventDefault(); e.stopPropagation(); this.cycleAbs(this.fbar); }
    });
    this.fbar.addEventListener('blur', () => { this.point = null; this.clearHighlight(); this.hideSuggest(); this.inputs[this.sel].value = this.fbar.value; this.commit(this.sel, true); });
    this.refresh();
  }

  // ---- point mode: click or drag cells while writing a formula to insert their references ----
  activeInput() {
    const a = document.activeElement;
    if (a === this.fbar) return a;
    if (a && a.dataset && a.dataset.ref && this.inputs[a.dataset.ref] === a) return a;
    return null;
  }

  maybeInsertRef(e, ref) {
    const inp = this.activeInput();
    if (!inp || e.button !== 0) return;
    const editingRef = inp === this.fbar ? this.sel : inp.dataset.ref;
    if (editingRef === ref) return;
    const v = inp.value;
    if (!v.startsWith('=')) return;
    const pos = inp.selectionStart ?? v.length;
    const pt = this.point;
    let start;
    if (pt && pt.inp === inp && pt.end === pos && v.slice(pt.start, pt.end) === pt.text) start = pt.start; // replace the reference just picked
    else if (/[=+\-*/^(,;:<>]\s*$/.test(v.slice(0, pos))) start = pos;
    else return; // not expecting a reference: behave like a normal click
    e.preventDefault();
    this.point = { inp, start, end: pos, text: v.slice(start, pos), anchor: ref };
    this.putPoint(ref);
    this.dragging = true;
    document.addEventListener('mousemove', this.onEdge);
    return true;
  }

  // ---- selecting a block of cells, like Excel: drag, Shift+click or Shift+arrows ----
  cellDown(e, ref) {
    if (e.button !== 0) return;
    if (this.maybeInsertRef(e, ref)) return;
    this.escaped = false;
    if (e.shiftKey) {
      e.preventDefault(); // keep the first cell as the active one
      this.setRange(this.anchor || this.sel, ref);
      return;
    }
    this.clearRange();
    this.clickEdit = ref; // clicked with the mouse: typing adds to what is there instead of wiping it (only "=" starts a new formula)
    this.anchor = ref; this.selDragging = true;
    document.addEventListener('mousemove', this.onEdge);
    document.documentElement.classList.add('sheetdrag');
  }

  rangeRefs() {
    const g = this.range; if (!g) return [];
    const out = [];
    for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) out.push(refName(c, r));
    return out;
  }

  setRange(a, b) {
    if (!a || !b || a === b) { this.clearRange(); this.anchor = a || this.sel; return; }
    this.anchor = a; this.rangeEnd = b;
    const [c1, r1] = splitRef(a), [c2, r2] = splitRef(b);
    this.range = { c1: Math.min(c1, c2), r1: Math.min(r1, r2), c2: Math.max(c1, c2), r2: Math.max(r1, r2) };
    const inside = new Set(this.rangeRefs());
    for (const ref in this.inputs) this.inputs[ref].parentElement.classList.toggle('insel', inside.has(ref));
    const g = this.range;
    this.fref.textContent = `${refName(g.c1, g.r1)}:${refName(g.c2, g.r2)}`;
    this.showStats();
    this.placeOverlays();
  }

  clearRange() {
    if (this.keepRange || !this.range) return;
    this.range = null; this.rangeEnd = null;
    this.el.querySelectorAll('td.insel').forEach((td) => td.classList.remove('insel'));
    this.fref.textContent = this.sel;
    this.stat.textContent = '';
    this.placeOverlays();
  }

  showStats() {
    const nums = [];
    let filled = 0;
    this.rangeRefs().forEach((ref) => {
      if (!this.model.get(ref)) return;
      filled++;
      let v; try { v = this.model.value(ref); } catch (_) { v = null; }
      if (typeof v === 'number' && isFinite(v)) nums.push(v);
    });
    const f = (v) => formatCell(v, '');
    const sum = nums.reduce((a, b) => a + b, 0);
    this.stat.innerHTML = nums.length
      ? `<span>Average: <b>${f(sum / nums.length)}</b></span><span>Count: <b>${filled}</b></span><span>Sum: <b>${f(sum)}</b></span>`
      : filled ? `<span>Count: <b>${filled}</b></span>` : '';
  }

  // Shift+arrows grow the block from the first cell
  extend(dc, dr) {
    const [c, r] = splitRef(this.rangeEnd || this.sel);
    const nc = Math.max(0, Math.min(this.nc - 1, c + dc)), nr = Math.max(0, Math.min(this.nr - 1, r + dr));
    if (!this.range) this.anchor = this.sel;
    this.setRange(this.anchor, refName(nc, nr));
  }

  // ---- growing the sheet: more columns (up to Z) and more rows (up to 200) ----
  makeCell(tr, ci, r) {
    const ref = COLS[ci] + (r + 1);
    const td = document.createElement('td');
    const inp = document.createElement('input');
    inp.dataset.ref = ref; inp.spellcheck = false; inp.autocomplete = 'off';
    inp.setAttribute('aria-label', 'Cell ' + ref);
    inp.addEventListener('focus', () => { this.dirty = false; this.select(ref, true); this.highlight(); });
    inp.addEventListener('mousedown', (e) => this.cellDown(e, ref));
    inp.addEventListener('dblclick', () => { this.startEdit(); this.dirty = true; const n = inp.value.length; try { inp.setSelectionRange(n, n); } catch (_) {} }); // like Excel: double-click edits inside the cell (caret at the end, no word selected that the next key would wipe)
    inp.addEventListener('keydown', (e) => this.typeOver(e, inp), true);
    inp.addEventListener('beforeinput', (e) => { if (e.data === '=' && !this.inEdit && !this.dirty && !this.range) inp.select(); }); // phones do not say which key it is: the same rule as in typeOver
    inp.addEventListener('mouseenter', (e) => { if (!(e.buttons & 1)) return; if (this.dragging) this.dragTo(ref); else if (this.selDragging) this.setRange(this.anchor, ref); });
    inp.addEventListener('input', () => { this.dirty = true; this.inEdit = true; inp.parentElement.classList.add('editing'); this.tip.classList.add('hidden'); this.clearAnts(); this.point = null; this.fbar.value = inp.value; this.suggest(inp); this.highlight(); });
    inp.addEventListener('copy', (e) => this.copyRange(e, false));
    inp.addEventListener('cut', (e) => this.copyRange(e, true));
    inp.addEventListener('paste', (e) => this.pasteBlock(e));
    inp.addEventListener('scroll', () => { this.mirrorC.firstChild.style.transform = `translateX(${-inp.scrollLeft}px)`; });
    inp.addEventListener('blur', () => { this.point = null; this.clearHighlight(); this.hideSuggest(); this.commit(ref); });
    inp.addEventListener('keydown', (e) => this.key(e, ci, r));
    const h = this.sizes.rows[r];
    if (h) inp.style.height = `${h - 1}px`;
    td.appendChild(inp); tr.appendChild(td);
    this.inputs[ref] = inp;
  }

  addCols(n, quiet) {
    const to = Math.min(COLS.length, this.nc + n);
    for (let ci = this.nc; ci < to; ci++) {
      const col = document.createElement('col'); this.colEls.push(col); this.cg.appendChild(col);
      const th = document.createElement('th'); th.textContent = COLS[ci]; th.className = 'colhead'; th.dataset.c = ci;
      const rs = document.createElement('span'); rs.className = 'colrs'; rs.title = 'Drag to change the width. Double-click to fit the contents.';
      th.appendChild(rs);
      th.addEventListener('mousedown', (e) => { if (e.target === rs) return; e.preventDefault(); this.headerSelect('col', ci, e.shiftKey); });
      th.addEventListener('mouseenter', (e) => { if ((e.buttons & 1) && this.hdrDrag?.kind === 'col') this.headerSelect('col', ci, true); });
      rs.addEventListener('pointerdown', (e) => this.resizeStart(e, 'col', ci));
      rs.addEventListener('dblclick', () => this.autoFit('col', ci));
      this.head.appendChild(th);
      this.rowEls.forEach((tr, r) => this.makeCell(tr, ci, r));
      if (this.baseW) this.baseW[ci] = 96;
    }
    const added = to - this.nc;
    this.nc = to;
    if (!quiet && added) { this.sizes.nc = this.nc; this.afterGrow(); }
    return added;
  }

  addRows(n, quiet) {
    const to = Math.min(ROWS, this.nr + n);
    for (let r = this.nr; r < to; r++) {
      const tr = document.createElement('tr');
      this.rowEls.push(tr);
      const th = document.createElement('th'); th.textContent = r + 1; th.className = 'rowhead'; th.dataset.r = r;
      const rrs = document.createElement('span'); rrs.className = 'rowrs'; rrs.title = 'Drag to change the height. Double-click to reset.';
      th.appendChild(rrs);
      th.addEventListener('mousedown', (e) => { if (e.target === rrs) return; e.preventDefault(); this.headerSelect('row', r, e.shiftKey); });
      th.addEventListener('mouseenter', (e) => { if ((e.buttons & 1) && this.hdrDrag?.kind === 'row') this.headerSelect('row', r, true); });
      rrs.addEventListener('pointerdown', (e) => this.resizeStart(e, 'row', r));
      rrs.addEventListener('dblclick', () => this.autoFit('row', r));
      tr.appendChild(th);
      for (let ci = 0; ci < this.nc; ci++) this.makeCell(tr, ci, r);
      if (this.sizes.rows[r]) tr.style.height = `${this.sizes.rows[r]}px`;
      this.table.appendChild(tr);
    }
    const added = to - this.nr;
    this.nr = to;
    if (!quiet && added) { this.sizes.nr = this.nr; this.afterGrow(); }
    return added;
  }

  afterGrow() {
    this.refresh(); this.applySizes(); this.updateGrowBtns(); this.onSizes(this.sizes);
  }

  // makes sure the sheet on screen reaches column c and row r (0-based), e.g. before a paste or a fill
  ensure(c, r) {
    if (c >= this.nc) this.addCols(c + 1 - this.nc);
    if (r >= this.nr) this.addRows(r + 1 - this.nr);
  }

  updateGrowBtns() {
    if (!this.growC) return;
    this.growC.disabled = this.nc >= COLS.length;
    this.growR.disabled = this.nr >= ROWS;
    this.growC.textContent = this.nc >= COLS.length ? 'Columns: A–Z (max)' : `+ Column ${COLS[this.nc]}`;
    this.growR.textContent = this.nr >= ROWS ? `Rows: ${ROWS} (max)` : '+ 10 rows';
  }

  // ---- Excel habits ----
  // typing in a cell you reached with the keyboard replaces what was there, like Excel;
  // a cell you clicked on keeps its text and you type at the end (so going back to fix an answer never wipes it)
  typeOver(e, inp) {
    if (this.clickEdit === inp.dataset.ref && !this.range) {
      // "=" as the first key starts a new formula in place of the old one, or both would stick together: =A1+B1=A1*B1
      if (e.key === '=' && !this.inEdit && !this.dirty) { inp.select(); return; }
      // clicked cell: any other first letter or Backspace opens the formula, so you add to it or remove one letter (never wipes it)
      if (!this.inEdit && !this.dirty && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key.length === 1 || e.key === 'Backspace')) this.startEdit();
      return;
    }
    if (this.dirty || e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || this.point) return;
    if (e.key === ' ' && e.shiftKey) return; // Shift+Space marks the rows of the whole selection
    this.clearRange();
    inp.select();
  }

  headerSelect(kind, i, extend) {
    const last = { c: this.nc - 1, r: this.nr - 1 };
    let a, b;
    if (kind === 'all') { a = 'A1'; b = refName(last.c, last.r); }
    else if (kind === 'col') {
      const from = extend && this.hdrDrag?.kind === 'col' ? this.hdrDrag.i : i;
      if (!extend || this.hdrDrag?.kind !== 'col') this.hdrDrag = { kind, i };
      a = refName(Math.min(from, i), 0); b = refName(Math.max(from, i), last.r);
    } else {
      const from = extend && this.hdrDrag?.kind === 'row' ? this.hdrDrag.i : i;
      if (!extend || this.hdrDrag?.kind !== 'row') this.hdrDrag = { kind, i };
      a = refName(0, Math.min(from, i)); b = refName(last.c, Math.max(from, i));
    }
    const first = this.inputs[a];
    if (document.activeElement !== first) { this.keepRange = true; first.focus(); this.keepRange = false; }
    this.setRange(a, b);
  }

  // where a block of cells is inside the scrolling grid, in px
  boxOf(g) {
    const t1 = this.inputs[refName(g.c1, g.r1)].parentElement, t2 = this.inputs[refName(g.c2, g.r2)].parentElement;
    return { left: t1.offsetLeft, top: t1.offsetTop, width: t2.offsetLeft + t2.offsetWidth - t1.offsetLeft, height: t2.offsetTop + t2.offsetHeight - t1.offsetTop };
  }
  setBox(el, g) { const b = this.boxOf(g); Object.assign(el.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` }); }
  placeOverlays() {
    if (!this.wrap) return;
    if (this.clip && !this.ants.classList.contains('hidden')) this.setBox(this.ants, this.clip.g);
    const [c, r] = splitRef(this.sel);
    const g = this.range || { c1: c, r1: r, c2: c, r2: r };
    const b = this.boxOf(g);
    this.fillH.style.left = `${b.left + b.width - 4}px`; this.fillH.style.top = `${b.top + b.height - 4}px`;
    this.placePics?.();
  }
  showAnts(g) { this.ants.classList.remove('hidden'); this.setBox(this.ants, g); }
  clearAnts() { if (this.ants && !this.ants.classList.contains('hidden')) { this.ants.classList.add('hidden'); if (this.clip) this.clip.live = false; } }

  // column widths and row heights
  applySizes() {
    const custom = Object.keys(this.sizes.cols).length > 0;
    const def = (ci) => (ci === 0 ? Math.max(COL_A, this.fit[0] || 0) : this.fit[ci]);
    const ownW = (ci) => Math.max(this.sizes.cols[ci] ?? this.defaultColW(ci), this.need[ci] || 0);
    this.colEls.forEach((col, i) => {
      if (i === 0) { col.style.width = '38px'; return; }
      const w = custom ? ownW(i - 1) : def(i - 1);
      col.style.width = w ? `${w}px` : '';
    });
    if (custom) {
      let total = 38; for (let ci = 0; ci < this.nc; ci++) total += ownW(ci);
      this.table.style.width = `${total}px`; this.table.style.minWidth = '0';
    } else { this.table.style.width = ''; this.table.style.minWidth = this.fitMin ? `${this.fitMin}px` : ''; }
    this.rowEls.forEach((tr, r) => {
      const h = this.sizes.rows[r];
      tr.style.height = h ? `${h}px` : '';
      tr.querySelectorAll('input').forEach((i) => { i.style.height = h ? `${h - 1}px` : ''; });
    });
    this.placeOverlays();
  }
  defaultColW(ci) { return this.baseW?.[ci] ?? (ci === 0 ? COL_A : 96); }
  // the widths the columns have right now, before the first one gets a custom size
  freezeWidths() {
    if (this.baseW) return;
    this.baseW = []; for (let ci = 0; ci < this.nc; ci++) this.baseW.push(this.table.rows[0].cells[ci + 1].offsetWidth);
  }
  resizeStart(e, kind, i) {
    e.preventDefault(); e.stopPropagation();
    const h = e.target; h.setPointerCapture(e.pointerId);
    document.documentElement.classList.add(kind === 'col' ? 'colresize' : 'rowresize');
    if (kind === 'col') this.freezeWidths();
    const x0 = e.clientX, y0 = e.clientY;
    const w0 = kind === 'col' ? this.table.rows[0].cells[i + 1].offsetWidth : (this.sizes.rows[i] ?? this.rowEls[i].offsetHeight);
    const move = (ev) => {
      if (kind === 'col') this.sizes.cols[i] = Math.round(Math.max(28, this.need[i] || 0, Math.min(900, w0 + ev.clientX - x0)));
      else this.sizes.rows[i] = Math.round(Math.max(18, Math.min(300, w0 + ev.clientY - y0)));
      this.applySizes();
    };
    const up = () => {
      h.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('colresize', 'rowresize');
      this.onSizes(this.sizes);
    };
    h.addEventListener('pointermove', move);
    h.addEventListener('pointerup', up, { once: true });
    h.addEventListener('pointercancel', up, { once: true });
  }
  autoFit(kind, i) {
    if (kind === 'row') { delete this.sizes.rows[i]; this.applySizes(); this.onSizes(this.sizes); return; }
    this.freezeWidths();
    const ctx = (this.measure ||= document.createElement('canvas').getContext('2d'));
    ctx.font = getComputedStyle(this.inputs.A1).font || '13.5px sans-serif';
    let w = ctx.measureText(COLS[i]).width;
    for (let r = 0; r < this.nr; r++) {
      const inp = this.inputs[refName(i, r)];
      if (inp.value) w = Math.max(w, ctx.measureText(inp.value).width);
    }
    this.sizes.cols[i] = Math.round(Math.max(40, Math.min(900, w + 22)));
    this.applySizes(); this.onSizes(this.sizes);
  }

  // fill handle: drag the little square down or right to copy the cells along, like Excel
  fillStart(e) {
    e.preventDefault(); e.stopPropagation();
    this.fillH.setPointerCapture(e.pointerId);
    document.documentElement.classList.add('filldrag');
    const [c, r] = splitRef(this.sel);
    const src = this.range ? { ...this.range } : { c1: c, r1: r, c2: c, r2: r };
    let target = { ...src };
    const move = (ev) => {
      const el = document.elementsFromPoint(ev.clientX, ev.clientY).find((x) => x.dataset && x.dataset.ref && this.inputs[x.dataset.ref] === x);
      if (!el) return;
      const [tc, tr] = splitRef(el.dataset.ref);
      const down = Math.max(0, tr - src.r2), up = Math.max(0, src.r1 - tr), right = Math.max(0, tc - src.c2), left = Math.max(0, src.c1 - tc);
      target = { ...src };
      // like Excel, fill in one direction: the one you dragged furthest
      const best = Math.max(down, up, right, left);
      if (best === 0) target = { ...src };
      else if (best === down) target.r2 = tr; else if (best === up) target.r1 = tr; else if (best === right) target.c2 = tc; else target.c1 = tc;
      this.fillBox.classList.remove('hidden'); this.setBox(this.fillBox, target);
    };
    const up = () => {
      this.fillH.removeEventListener('pointermove', move);
      document.documentElement.classList.remove('filldrag');
      this.fillBox.classList.add('hidden');
      this.fill(src, target, true);
    };
    this.fillH.addEventListener('pointermove', move);
    this.fillH.addEventListener('pointerup', up, { once: true });
    this.fillH.addEventListener('pointercancel', up, { once: true });
  }
  // count = go on with a series (the fill handle); without it the cells are only copied (Ctrl+D, Ctrl+R)
  fill(src, t, count = false) {
    if (t.c1 === src.c1 && t.c2 === src.c2 && t.r1 === src.r1 && t.r2 === src.r2) return;
    if (this.activeInput() === this.inputs[this.sel]) this.commit(this.sel);
    const h = src.r2 - src.r1 + 1, w = src.c2 - src.c1 + 1;
    const mod = (a, n) => ((a % n) + n) % n;
    const down = t.r1 !== src.r1 || t.r2 !== src.r2, lanes = {};
    if (count) for (let k = down ? src.c1 : src.r1; k <= (down ? src.c2 : src.r2); k++) lanes[k] = series(Array.from({ length: down ? h : w }, (_, i) => this.model.get(down ? refName(k, src.r1 + i) : refName(src.c1 + i, k))));
    for (let r = t.r1; r <= t.r2; r++) for (let c = t.c1; c <= t.c2; c++) {
      if (r >= src.r1 && r <= src.r2 && c >= src.c1 && c <= src.c2) continue;
      const sr = src.r1 + mod(r - src.r1, h), sc = src.c1 + mod(c - src.c1, w);
      const raw = this.model.get(refName(sc, sr));
      const next = lanes[down ? c : r];
      this.model.set(refName(c, r), next ? next(down ? r - src.r1 : c - src.c1) : raw.startsWith('=') ? shiftFormula(raw, c - sc, r - sr) : raw);
      const f = this.fmt[refName(sc, sr)];
      if (f) this.fmt[refName(c, r)] = { ...f }; else delete this.fmt[refName(c, r)];
    }
    this.onChange(this.model.raw); this.onFmt(this.fmt);
    this.refresh();
    this.setRange(refName(t.c1, t.r1), refName(t.c2, t.r2));
    this.inEdit = false; this.fbar.value = this.model.get(this.sel); this.inputs[this.sel].value = this.shown(this.sel);
  }

  // double-click on the fill handle: down to the last filled row of the column on the left (or right), like in Excel
  fillToEnd() {
    const g = this.targetBox(), end = (c) => { let r = g.r2; while (c >= 0 && c < this.nc && r + 1 < this.nr && this.filled(c, r + 1)) r++; return r; };
    const r2 = end(g.c1 - 1) > g.r2 ? end(g.c1 - 1) : end(g.c2 + 1);
    if (r2 > g.r2) this.fill(g, { ...g, r2 }, true);
  }

  clearBlock() {
    let changed = false;
    (this.range ? this.rangeRefs() : [this.sel]).forEach((ref) => { if (this.model.get(ref)) { this.model.set(ref, ''); changed = true; } });
    this.inEdit = false; this.dirty = false; this.inputs[this.sel].value = ''; this.fbar.value = '';
    if (changed) this.onChange(this.model.raw);
    this.refresh(); this.showStats();
  }

  // copy a block: plain text with tabs (pastes into Excel or Google Sheets); inside this sheet formulas move along like in Excel
  copyRange(e, cut) {
    if (this.dirty) return; // typing inside a cell: normal text copy
    e.preventDefault();
    e.clipboardData.setData('text/plain', this.copySel(cut));
  }

  // targets: the selected block, or the active cell
  targetBox() { const [c, r] = splitRef(this.sel); return this.range ? { ...this.range } : { c1: c, r1: r, c2: c, r2: r }; }
  targetRefs() { const g = this.targetBox(), out = []; for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) out.push(refName(c, r)); return out; }

  copySel(cut) {
    const [sc, sr] = splitRef(this.sel);
    const g = this.range ? { ...this.range } : { c1: sc, r1: sr, c2: sc, r2: sr }, rows = [];
    for (let r = g.r1; r <= g.r2; r++) {
      const line = [];
      for (let c = g.c1; c <= g.c2; c++) {
        const ref = refName(c, r);
        let v; try { v = this.model.value(ref); } catch (err) { v = { error: err.code || '#ERROR!' }; }
        const raw = this.model.get(ref);
        line.push(!raw ? '' : typeof v === 'number' ? String(v) : v && v.error ? v.error : String(v ?? ''));
      }
      rows.push(line.join('\t'));
    }
    const text = rows.join('\n');
    const refs = [];
    for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) refs.push(refName(c, r));
    // like Excel: cut cells stay until you paste, then they move
    this.clip = { text, c: g.c1, r: g.r1, g, cut, live: true, raw: refs.map((ref) => [ref, this.model.get(ref), this.fmt[ref] ? { ...this.fmt[ref] } : null]) };
    this.showAnts(g);
    return text;
  }

  pasteBlock(e) {
    const img = [...(e.clipboardData?.files || [])].find((f) => /^image\//.test(f.type));
    if (img && !this.dirty) { e.preventDefault(); this.insertPicture(img); return; }
    const text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
    const own = this.clip && this.clip.text === text && (this.clip.live || !this.clip.cut);
    const multi = /[\t\n]/.test(text.replace(/\r?\n$/, ''));
    if (!text || ((this.inEdit || this.dirty) && (!multi || (own && !this.clip.text.includes('\t') && !this.clip.text.includes('\n'))))) { if (this.range) this.clearRange(); return; } // in the middle of typing: a normal paste into the text
    e.preventDefault();
    this.pasteText(text);
  }

  // paste from the ribbon button (or the keyboard): cells copied here keep their formulas and formats
  pasteText(text) {
    const own = this.clip && this.clip.text === text && (this.clip.live || !this.clip.cut);
    const [c0, r0] = this.range ? [this.range.c1, this.range.r1] : splitRef(this.sel);
    const lines = own ? null : text.replace(/\r/g, '').replace(/\n$/, '').split('\n').map((line) => line.split('\t'));
    // the size of the copied block; like Excel it is repeated when the selection is a whole number of these blocks
    const bw = own ? this.clip.g.c2 - this.clip.g.c1 + 1 : Math.max(...lines.map((l) => l.length)), bh = own ? this.clip.g.r2 - this.clip.g.r1 + 1 : lines.length;
    const { nx, ny } = this.pasteTimes(bw, bh, own && this.clip.cut);
    let w = 0, h = 0;
    if (own) {
      const dc = c0 - this.clip.c, dr = r0 - this.clip.r, cut = this.clip.cut;
      if (cut) this.clip.raw.forEach(([ref]) => { this.model.set(ref, ''); delete this.fmt[ref]; }); // a cut moves the cells
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) this.clip.raw.forEach(([ref, raw, f]) => {
        const [c, r] = splitRef(ref), mc = dc + x * bw, mr = dr + y * bh, nc = c + mc, nr = r + mr;
        if (nc >= COLS.length || nr >= ROWS) return;
        // copied formulas move their references along; moved (cut) formulas keep them, like in Excel
        this.model.set(refName(nc, nr), raw.startsWith('=') && !cut ? shiftFormula(raw, mc, mr) : raw);
        if (f) this.fmt[refName(nc, nr)] = { ...f }; else delete this.fmt[refName(nc, nr)];
        w = Math.max(w, nc - c0); h = Math.max(h, nr - r0);
      });
      if (cut) {
        // like in Excel, the formulas that use the moved cells follow them to the new place
        const g = this.clip.g; Object.entries(this.model.raw).forEach(([ref, v]) => { if (typeof v === 'string' && v[0] === '=') { const f = followMove(v, g, dc, dr); if (f !== v) this.model.set(ref, f); } });
        this.moveSolver((t) => followMove(t, g, dc, dr));
        this.clip = null; this.clearAnts();
      }
    } else {
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) lines.forEach((cells, i) => cells.forEach((cell, j) => {
        const nc = c0 + x * bw + j, nr = r0 + y * bh + i;
        if (nc >= COLS.length || nr >= ROWS) return;
        this.model.set(refName(nc, nr), cell.trim());
        w = Math.max(w, nc - c0); h = Math.max(h, nr - r0);
      }));
    }
    this.ensure(Math.min(COLS.length - 1, c0 + w), Math.min(ROWS - 1, r0 + h)); // a big paste makes the sheet bigger, like Excel
    this.onChange(this.model.raw);
    if (own) this.onFmt(this.fmt);
    this.inEdit = false; this.fbar.value = this.model.get(this.sel); this.inputs[this.sel].value = this.shown(this.sel);
    this.dirty = false;
    this.refresh();
    this.setRange(refName(c0, r0), refName(Math.min(this.nc - 1, c0 + w), Math.min(this.nr - 1, r0 + h)));
    // the pasted cells glow softly once, so it is easy to see where the copy landed
    for (let r = r0; r <= Math.min(this.nr - 1, r0 + h); r++) for (let c = c0; c <= Math.min(this.nc - 1, c0 + w); c++) {
      const td = this.inputs[refName(c, r)]?.parentElement; if (!td) continue;
      td.classList.remove('pasted'); void td.offsetWidth; td.classList.add('pasted'); setTimeout(() => td.classList.remove('pasted'), 800);
    }
  }

  moveSolver(f) { if (this.solver) { this.solver = solverRefs(this.solver, f); this.onSolverMoved?.(); } }

  // how many times a copied block of w x h cells fits in the selection (1 when it does not fit exactly, for a cut, or when the whole sheet is selected)
  pasteTimes(w, h, cut) {
    const g = this.range; if (!g || cut || (this.fullRows() && this.fullCols())) return { nx: 1, ny: 1 };
    const nx = (g.c2 - g.c1 + 1) / w, ny = (g.r2 - g.r1 + 1) / h;
    return Number.isInteger(nx) && Number.isInteger(ny) ? { nx, ny } : { nx: 1, ny: 1 };
  }

  dragTo(ref) {
    if (!this.dragging || !this.point) return;
    this.point.at = ref;
    const a = this.point.anchor;
    if (a === ref) return this.putPoint(a);
    const [c1, r1] = splitRef(a), [c2, r2] = splitRef(ref);
    this.putPoint(refName(Math.min(c1, c2), Math.min(r1, r2)) + ':' + refName(Math.max(c1, c2), Math.max(r1, r2)));
  }

  // = and then an arrow key: pick a cell for the formula with the keyboard, like in Excel. Shift+arrow makes a range
  pointKey(shift, dx, dy) {
    const inp = this.activeInput(); if (!inp || inp === this.fbar || !this.dirty || !inp.value.startsWith('=')) return false;
    const v = inp.value, pos = inp.selectionStart ?? v.length, pt = this.point; if (pos !== (inp.selectionEnd ?? pos)) return false;
    const going = pt && pt.inp === inp && pt.end === pos && v.slice(pt.start, pt.end) === pt.text;
    if (!going && !/[=+\-*/^(,;<>&]\s*$/.test(v.slice(0, pos))) return false; // no place for a cell here: the arrow does its normal work
    if ((v.slice(0, pos).split('"').length - 1) % 2) return false; // between quotes
    const step = (ref) => { const [c, r] = splitRef(ref); return refName(Math.max(0, Math.min(this.nc - 1, c + dx)), Math.max(0, Math.min(this.nr - 1, r + dy))); };
    if (!going) this.point = { inp, start: pos, end: pos, text: '', anchor: this.sel, at: this.sel };
    const p = this.point; p.at = step(p.at || p.anchor); if (!shift || !going) p.anchor = p.at;
    const [c1, r1] = splitRef(p.anchor), [c2, r2] = splitRef(p.at), a = refName(Math.min(c1, c2), Math.min(r1, r2)), b = refName(Math.max(c1, c2), Math.max(r1, r2));
    this.putPoint(a === b ? a : `${a}:${b}`);
    this.inputs[p.at].parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return true;
  }

  putPoint(text) {
    const pt = this.point, inp = pt.inp;
    const v = inp.value;
    inp.value = v.slice(0, pt.start) + text + v.slice(pt.end);
    pt.end = pt.start + text.length; pt.text = text;
    inp.setSelectionRange(pt.end, pt.end);
    if (inp === this.fbar) this.inputs[this.sel].value = inp.value; else this.fbar.value = inp.value;
    this.hideSuggest();
    this.highlight();
  }

  // ---- coloured references, like Excel ----
  highlight() {
    const inp = this.activeInput();
    const text = inp ? inp.value : '';
    this.clearHighlight();
    if (!inp || !text.startsWith('=')) return;
    const re = /(^|[^A-Za-z0-9_.])(\$?[A-Za-z]\$?\d{1,3}(?::\$?[A-Za-z]\$?\d{1,3})?)(?![A-Za-z0-9_(.])/g;
    const colors = {}; let n = 0, html = '', last = 0, m;
    const escH = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    while ((m = re.exec(text))) {
      const refText = m[2], at = m.index + m[1].length;
      const k = refText.replace(/\$/g, '').toUpperCase();
      const [a, b] = k.split(':');
      const [c1, r1] = splitRef(a), [c2, r2] = splitRef(b || a);
      if (Math.max(r1, r2) >= this.nr || Math.max(c1, c2) >= this.nc) continue;
      if (!(k in colors)) colors[k] = REF_COLORS[n++ % REF_COLORS.length];
      const col = colors[k];
      html += escH(text.slice(last, at)) + `<span style="color:${col}">${escH(refText)}</span>`;
      last = at + refText.length;
      for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++)
        for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
          const td = this.inputs[refName(c, r)].parentElement;
          td.classList.add('refhl'); td.style.setProperty('--hl', col);
        }
    }
    html += escH(text.slice(last));
    if (!n) return;
    // paint the coloured text over the formula bar and the cell being edited
    const cell = this.inputs[this.sel];
    [[this.fbar, this.mirrorF], [cell, this.mirrorC]].forEach(([el, mir]) => {
      if (mir.parentElement !== el.parentElement) el.parentElement.appendChild(mir);
      mir.firstChild.innerHTML = html;
      // the coloured copy must use the same font, size and spacing as the real text, or the caret looks out of place
      const cs = getComputedStyle(el);
      Object.assign(mir.style, { font: cs.font, letterSpacing: cs.letterSpacing, paddingLeft: cs.paddingLeft, paddingRight: cs.paddingRight, textAlign: 'left',
        paddingTop: '0', paddingBottom: '0', boxSizing: 'border-box', display: 'flex', alignItems: 'center', left: `${el.offsetLeft + parseFloat(cs.borderLeftWidth || 0)}px`, top: `${el.offsetTop}px`, width: `${el.clientWidth}px`, height: `${el.offsetHeight}px`, right: 'auto', bottom: 'auto' });
      mir.firstChild.style.transform = `translateX(${-el.scrollLeft}px)`;
      mir.classList.remove('hidden');
      el.classList.add('mirrored');
    });
  }

  clearHighlight() {
    this.el.querySelectorAll('td.refhl').forEach((td) => { td.classList.remove('refhl'); td.style.removeProperty('--hl'); });
    this.el.querySelectorAll('.mirrored').forEach((i) => i.classList.remove('mirrored'));
    this.mirrorF.classList.add('hidden'); this.mirrorC.classList.add('hidden');
  }

  select(ref, focusCell) {
    this.sel = ref; this.editing = ref; this.inEdit = false;
    if (!this.range) this.anchor = ref;
    const inp = this.inputs[ref];
    this.fbar.value = this.model.get(ref);
    inp.value = this.shown(ref); // like Excel: the cell keeps showing the result, the formula is in the bar on top
    if (!this.range) this.fref.textContent = ref;
    Object.values(this.inputs).forEach((i) => i.parentElement.classList.remove('sel', 'editing'));
    inp.parentElement.classList.add('sel');
    this.placeOverlays(); this.showTip();
    this.onSelect?.();
    if (focusCell) requestAnimationFrame(() => { const n = inp.value.length; try { inp.setSelectionRange(n, n); } catch (_) {} }); // caret to the end, also after fast typing
  }

  // one line that says what an error means, or that a cell holds something else than it seems. '' = nothing to say
  cellTip(ref) {
    const raw = String(this.model.get(ref)); if (!raw) return '';
    let v; try { v = this.model.value(ref); } catch (e) { v = { error: e.code || '#ERROR!', what: e.what, at: e.at }; }
    if (v && v.error) {
      if (v.at && v.at !== ref) return `This formula uses cell ${v.at}, and that cell shows ${v.error}. Repair ${v.at} first.`;
      return v.what || ERROR_TIP[v.error] || '';
    }
    if (raw[0] === '=' && this.model.many?.[ref]) return `This formula gives ${this.model.many[ref]} values, and the cell shows only the first one. Write the formula for one row and fill it down.`;
    if (raw[0] !== '=' && likeFormula(raw)) return `This is only a text. A formula starts with =, so type =${raw.trim()}`;
    return '';
  }
  showTip() {
    if (!this.tip) return;
    const t = this.range || this.inEdit || this.dirty || !this.wrap.contains(document.activeElement) ? '' : this.cellTip(this.sel);
    this.tip.classList.toggle('hidden', !t); if (this.tip.textContent !== t) this.tip.textContent = t;
    if (!t) return;
    const [c, r] = splitRef(this.sel), b = this.boxOf({ c1: c, r1: r, c2: c, r2: r });
    this.tip.style.top = `${b.top + b.height + 5}px`; this.tip.style.left = `${Math.max(4, Math.min(b.left, this.wrap.scrollLeft + this.wrap.clientWidth - 290))}px`;
  }

  // what a cell shows when it is not being edited: the result (or the formula when "Show formulas" is on)
  shown(ref) {
    const raw = this.model.get(ref);
    if (this.showF) return raw;
    let v; try { v = this.model.value(ref); } catch (e) { v = { error: e.code || '#ERROR!' }; }
    return fmtValue(v, raw, this.fmt[ref]);
  }
  // start editing the selected cell, like F2 or a double-click in Excel: the cell now shows the formula
  startEdit() {
    if (this.inEdit) return;
    this.inEdit = true; this.tip?.classList.add('hidden');
    const inp = this.inputs[this.sel], raw = this.model.get(this.sel);
    inp.parentElement.classList.add('editing');
    if (inp.value !== raw) inp.value = raw;
    const cv = inp.parentElement.querySelector(':scope > .cv'); if (cv) cv.textContent = raw;
    const n = raw.length; try { inp.setSelectionRange(n, n); } catch (_) {}
  }
  // Esc: forget what was typed and show the result again
  cancelEdit() {
    this.inEdit = false; this.dirty = false; this.point = null;
    this.hideSuggest(); this.clearHighlight();
    this.fbar.value = this.model.get(this.sel);
    this.refresh();
  }

  commit(ref, keepDisplay) {
    const inp = this.inputs[ref];
    const before = this.model.get(ref);
    if (ref === this.sel && !this.inEdit && !this.dirty) { if (this.range) this.showStats(); this.refresh(); return; } // only selected, not edited: nothing to save
    if (ref === this.sel) this.inEdit = false;
    const val = closeBrackets(inp.value.trim());
    if (val !== inp.value) inp.value = val;
    if (val !== before) { this.model.set(ref, val); this.onChange(this.model.raw); }
    if (this.range) this.showStats();
    if (this.editing === ref) this.editing = null;
    this.refresh(keepDisplay ? null : undefined);
  }

  // dragging past the edge of the visible sheet scrolls it and marks the cell under the pointer, like Excel
  edgeScroll() {
    if (!this.wrap.isConnected) { this.onUp(); return; }
    const box = this.wrap.closest('.ownscroll') || this.wrap, r = box.getBoundingClientRect(), g = this.wrap.getBoundingClientRect(), [x, y] = this.edgeXY;
    const dy = y > r.bottom - 4 ? 14 : y < r.top + 14 ? -14 : 0, dx = x > g.right - 4 ? 20 : x < g.left + 10 ? -20 : 0;
    if (!dy && !dx) return;
    box.scrollTop += dy; this.wrap.scrollLeft += dx;
    const px = Math.min(g.right - 6, Math.max(g.left + 40, x)), py = Math.min(r.bottom - 6, Math.max(r.top + 6, y));
    const cell = document.elementsFromPoint(px, py).find((el) => el.dataset.ref && this.wrap.contains(el));
    if (!cell) return;
    if (this.dragging) this.dragTo(cell.dataset.ref); else this.setRange(this.anchor, cell.dataset.ref);
  }

  // ---- autocomplete ----
  suggest(inp) {
    const pos = inp.selectionStart ?? inp.value.length;
    const ctx = formulaContext(inp.value.slice(0, pos));
    if (!ctx || (!ctx.suggestions.length && !ctx.fn)) return this.hideSuggest();
    this.sugInput = inp; this.sugCtx = ctx; this.sugList = ctx.suggestions.slice(0, 8);
    if (this.sugIdx >= this.sugList.length) this.sugIdx = 0;
    let html = '';
    if (this.sugList.length) {
      html += this.sugList.map((f, i) => `<div class="sug ${i === this.sugIdx ? 'on' : ''}" data-f="${f}"><b>${f}</b><span>${FUNC_HELP[f][1]}</span></div>`).join('');
    } else if (ctx.fn) {
      // all the arguments on one line, like Excel; the one being typed now is bold and coloured
      const args = FUNC_HELP[ctx.fn][0].split(', ');
      let cur = Math.min(ctx.arg, args.length - 1);
      if (args[cur] === '...') cur--; // past the listed ones in NPV/SUM etc.: keep marking the repeating one
      const shown = args.map((a, i) => (i === cur ? `<b class="argnow">${a}</b>` : `<span class="arg">${a}</span>`)).join('<span class="argsep">, </span>');
      html = `<div class="sighint"><div class="sigline">${ctx.fn}(${shown})</div><span class="sigdesc">${FUNC_HELP[ctx.fn][1]}</span></div>`;
    }
    this.pop.innerHTML = html;
    this.pop.classList.remove('hidden');
    const r = inp.getBoundingClientRect();
    // the argument hint sits above the cell and lets clicks through, so cells below stay clickable
    const hintOnly = !this.sugList.length;
    this.pop.classList.toggle('passive', hintOnly);
    this.pop.classList.toggle('sigonly', hintOnly);
    // the popup is fixed to the window, so a narrow spreadsheet column never cuts the one-line hint off
    const vw = document.documentElement.clientWidth;
    this.pop.style.left = Math.max(4, Math.min(r.left, vw - this.pop.offsetWidth - 4)) + 'px';
    // keep the whole list on the screen: under the cell, or above it when there is more room there
    this.pop.style.maxHeight = '';
    const vh = document.documentElement.clientHeight, below = vh - r.bottom - 8, above = r.top - 8, need = this.pop.offsetHeight;
    const up = hintOnly || (need > below && above > below);
    if (!hintOnly) this.pop.style.maxHeight = Math.max(120, up ? above : below) + 'px';
    this.pop.style.top = (up ? r.top - this.pop.offsetHeight - 4 : r.bottom + 2) + 'px';
    this.pop.querySelector('.sug.on')?.scrollIntoView({ block: 'nearest' });
    this.pop.querySelectorAll('.sug').forEach((d) => d.addEventListener('mousedown', (ev) => { ev.preventDefault(); this.acceptSuggest(d.dataset.f); }));
  }
  hideSuggest() { this.pop.classList.add('hidden'); this.sugList = []; this.sugIdx = 0; }
  acceptSuggest(f) {
    const inp = this.sugInput; if (!inp) return;
    const pos = inp.selectionStart ?? inp.value.length;
    const before = inp.value.slice(0, pos), after = inp.value.slice(pos);
    const nb = before.slice(0, before.length - this.sugCtx.token.length) + f + '(';
    inp.value = nb + after;
    inp.setSelectionRange(nb.length, nb.length);
    if (inp === this.fbar) this.inputs[this.sel].value = inp.value; else this.fbar.value = inp.value;
    this.sugIdx = 0;
    this.suggest(inp);
    this.highlight();
  }
  suggestKey(e, inp) {
    if (this.pop.classList.contains('hidden') || !this.sugList.length) return false;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      this.sugIdx = (this.sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + this.sugList.length) % this.sugList.length;
      this.suggest(inp); return true;
    }
    if (e.key === 'Tab' || e.key === 'Enter') { e.preventDefault(); this.acceptSuggest(this.sugList[this.sugIdx]); return true; }
    if (e.key === 'Escape') { this.hideSuggest(); return false; }
    return false;
  }

  // Tab moves from cell to cell, so the keyboard needs another way out: Esc (with nothing left to cancel), then Tab or Shift+Tab
  leave(back) {
    const all = [...document.querySelectorAll('a[href], button:not([disabled]), input:not([type=hidden]):not([disabled]), textarea, select, summary, [tabindex="0"]')]
      .filter((el) => !el.closest('.pgghost, [inert]') && !this.wrap.contains(el) && !(back && this.el.contains(el)) && el.getClientRects().length); // back: before the ribbon
    const side = back ? Node.DOCUMENT_POSITION_PRECEDING : Node.DOCUMENT_POSITION_FOLLOWING;
    const next = all.filter((el) => this.wrap.compareDocumentPosition(el) & side);
    (back ? next.pop() : next[0])?.focus();
  }

  key(e, c, r) {
    const out = this.escaped; if (e.key !== 'Shift') this.escaped = false;
    if (out && e.key === 'Tab' && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); this.leave(e.shiftKey); return; }
    if (this.suggestKey(e, this.inputs[this.sel])) return;
    if (this.shortcut(e)) return;
    if (e.key === 'F2') { this.startEdit(); this.dirty = true; return; } // like Excel: F2 lets the arrows move inside the text
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    if (mod && !e.altKey && (k === 'b' || k === 'i' || k === 'u')) { e.preventDefault(); this.toggleFmt(k); this.onSelect?.(); return; }
    if (mod && (e.key === '`' || e.code === 'Backquote')) { e.preventDefault(); this.toggleShowFormulas(); this.onSelect?.(); return; }
    if (e.altKey && (e.key === '=' || e.code === 'Equal') && !mod) { e.preventDefault(); this.autoSum('SUM'); return; }
    if (e.key === 'Escape') { this.escaped = !this.dirty && !this.inEdit && !this.range && this.ants.classList.contains('hidden'); this.clearRange(); this.clearAnts(); }
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[e.key] && !mod && !e.altKey && this.pointKey(e.shiftKey, ...arrows[e.key])) { e.preventDefault(); return; }
    // while you are typing in a cell, left and right move the cursor in the text; otherwise they move between cells
    if (arrows[e.key] && e.shiftKey && (!this.dirty || e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); this.extend(...arrows[e.key]); return; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && !this.dirty && !this.inEdit && !(e.key === 'Backspace' && this.clickEdit === this.sel && !this.range)) { e.preventDefault(); this.clearAnts(); this.clearBlock(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a' && !this.dirty) { e.preventDefault(); this.setRange('A1', refName(this.nc - 1, this.nr - 1)); return; }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.shiftKey && !this.dirty && !this.inEdit) { e.preventDefault(); this.move(arrows[e.key][0], 0); return; }
    // while typing: once the cursor is already at the end (or start) of the text, the arrow goes on to the next cell
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const t = e.target, a = t.selectionStart, b = t.selectionEnd;
      if (a != null && a === b && (e.key === 'ArrowRight' ? a >= t.value.length : a === 0)) { e.preventDefault(); this.move(arrows[e.key][0], 0); return; }
    }
    if (e.key === 'Enter') { e.preventDefault(); this.move(0, e.shiftKey ? -1 : 1); }
    else if (e.key === 'Tab') { e.preventDefault(); this.move(e.shiftKey ? -1 : 1, 0); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); this.move(0, 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); this.move(0, -1); }
    else if (e.key === 'Escape') this.cancelEdit();
  }

  // Excel keyboard shortcuts; returns true when the key was used
  shortcut(e) {
    const mod = e.ctrlKey || e.metaKey, k = e.key, kl = k.toLowerCase(), inp = this.inputs[this.sel], typing = this.dirty;
    const stop = () => { e.preventDefault(); e.stopPropagation(); return true; };
    if (e.key === 'F4' && inp.value.startsWith('=')) { stop(); this.dirty = true; this.cycleAbs(inp); return true; }
    if ((e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) && !typing) { stop(); this.openMenu?.(null); return true; }
    if (mod && e.key === 'Enter') { stop(); this.commit(this.sel); this.refocus(); return true; }
    if (!e.altKey && !e.shiftKey && ((mod && (kl === 'f' || kl === 'h' || kl === 'g')) || (!mod && k === 'F5'))) { stop(); if (typing) this.commit(this.sel); this.showFind(kl === 'h' ? 'replace' : kl === 'f' ? 'find' : 'goto'); return true; }
    if (!mod) {
      if (typing || e.altKey) return false;
      if (e.shiftKey && k === ' ') { stop(); this.selectRows(); return true; }
      if (k === 'F9') { stop(); this.model.cache = {}; this.refresh(); this.onChange(this.model.raw); return true; } // new random numbers
      if (k === 'Home' && !e.shiftKey) { stop(); this.goTo(refName(0, splitRef(this.sel)[1])); return true; }
      if (k === 'PageDown' || k === 'PageUp') { stop(); const [cc, rr] = splitRef(this.sel); this.goTo(refName(cc, Math.max(0, Math.min(this.nr - 1, rr + (k === 'PageDown' ? 20 : -20))))); return true; }
      return false;
    }
    if (e.altKey) return false;
    // these work even while typing, like in Excel
    if (!typing && (kl === 'z' && !e.shiftKey)) { stop(); this.undo(); return true; }
    if (!typing && (kl === 'y' || (kl === 'z' && e.shiftKey))) { stop(); this.redo(); return true; }
    if (typing) return false;
    const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (arrows[k]) {
      stop();
      if (e.shiftKey) { if (!this.range) this.anchor = this.sel; const to = this.edgeFrom(this.rangeEnd || this.sel, ...arrows[k]); this.setRange(this.anchor, to); }
      else this.goTo(this.edgeFrom(this.sel, ...arrows[k]));
      return true;
    }
    if (k === 'Home') { stop(); this.goTo('A1'); return true; }
    if (k === 'End') { stop(); this.goTo(this.lastUsed()); return true; }
    if (k === ' ') { stop(); this.selectCols(); return true; }
    if (k === '+' || e.code === 'NumpadAdd' || (e.shiftKey && e.code === 'Equal' && k !== '=')) { stop(); this.insertKey(false); return true; }
    if (k === '-' || e.code === 'NumpadSubtract') { stop(); this.insertKey(true); return true; }
    if (kl === 'd' && !e.shiftKey) { stop(); this.fillDir('down'); return true; }
    if (kl === 'r' && !e.shiftKey) { stop(); this.fillDir('right'); return true; }
    if (k === '1' && !e.shiftKey) { stop(); this.showRibbon?.(); return true; }
    if (k === '5' && !e.shiftKey) { stop(); this.toggleFmt('s'); return true; }
    if (e.shiftKey) {
      if (k === '$' || k === '¤' || e.code === 'Digit4') { stop(); this.setFmt({ nf: 'cur', sym: 'kr', dp: 2 }); return true; }
      if (k === '%' || e.code === 'Digit5') { stop(); this.setFmt({ nf: 'pct', dp: 0 }); return true; }
      if (k === '!' || e.code === 'Digit1') { stop(); this.setFmt({ nf: 'num', dp: 2 }); return true; }
      if (k === '~') { stop(); this.setFmt({ nf: null, dp: null, sym: null }); return true; }
      if (k === '^') { stop(); this.setFmt({ nf: 'sci', dp: 2 }); return true; }
      if (k === '&' || e.code === 'Digit7') { stop(); this.setBorders('out'); return true; }
      if (k === '_') { stop(); this.setBorders('none'); return true; }
    }
    return false;
  }

  move(dc, dr) {
    this.clearRange(); this.clickEdit = null;
    let [c, r] = splitRef(this.sel);
    // merged cells count as one cell: step out of the whole block, and land on a block's top-left cell
    const here = this.mergeAt(this.sel);
    if (here) { c = dc > 0 ? here.c2 : dc < 0 ? here.c1 : c; r = dr > 0 ? here.r2 : dr < 0 ? here.r1 : r; }
    let nc = Math.max(0, Math.min(this.nc - 1, c + dc)), nr = Math.max(0, Math.min(this.nr - 1, r + dr));
    const there = this.mergeAt(refName(nc, nr));
    if (there) { nc = there.c1; nr = there.r1; }
    const to = this.inputs[refName(nc, nr)];
    if (to === document.activeElement) this.commit(this.sel); // at the edge of the grid: keep the cell, but still save it
    else to.focus();
  }

  refresh() {
    for (const ref in this.inputs) {
      const inp = this.inputs[ref];
      inp.parentElement.classList.toggle('editing', ref === this.editing && !!this.inEdit);
      if (ref === this.editing && this.inEdit) continue;
      let v;
      try { v = this.model.value(ref); } catch (e) { v = { error: e.code || '#ERROR!' }; }
      const raw = this.model.get(ref), f = this.fmt[ref];
      inp.value = this.showF ? raw : fmtValue(v, raw, f);
      const td = inp.parentElement;
      if (td.firstElementChild?.classList?.contains('cv')) td.firstElementChild.textContent = inp.value;
      td.classList.toggle('num', typeof v === 'number');
      td.classList.toggle('formula', this.model.get(ref).startsWith('='));
      td.classList.toggle('error', !!(v && v.error));
    }
    this.paintAll();
    this.measureNumbers();
    this.fitNumbers();
    this.showTip(); this.onRefreshed?.();
  }

  // ---------- a number is never shown with digits cut off: like in Excel, its column grows ----------
  // the width every column needs for its numbers; it stays that wide until the sheet is empty again, so the columns do not jump
  measureNumbers() {
    if (!Object.keys(this.model.raw).length) { this.need = {}; return; }
    if (this.showF) return;
    const ctx = (this.measure ||= document.createElement('canvas').getContext('2d')), fonts = {};
    for (const ref in this.model.raw) {
      const inp = this.inputs[ref], f = this.fmt[ref] || {}; if (!inp) continue;
      const text = inp.value, td = inp.parentElement;
      // a label that is cut off by a filled cell on its right makes its column wider too, up to a limit
      if (!td.classList.contains('num') && !td.classList.contains('editing') && !f.wrap && !this.mergeAt(ref) && !td.classList.contains('error')) {
        const [ci, r] = splitRef(ref); if (ci + 1 >= this.nc || !this.model.get(refName(ci + 1, r))) continue;
        ctx.font = getComputedStyle(inp).font; const w = Math.min(ci ? 150 : 250, Math.ceil(ctx.measureText(text).width * 1.04) + 18); if (w > (this.need[ci] || 0)) this.need[ci] = w;
        continue;
      }
      if (!td.classList.contains('num') || td.classList.contains('editing') || f.wrap || this.mergeAt(ref)) continue;
      const k = `${!!f.b}|${f.fs}|${f.font}`;
      if (!fonts[k]) { const cs = getComputedStyle(inp); fonts[k] = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; }
      ctx.font = fonts[k];
      const w = Math.ceil(ctx.measureText(text).width * 1.04) + 18, ci = splitRef(ref)[0]; // 18 = the space left and right of the text
      if (w > (this.need[ci] || 0)) this.need[ci] = w;
    }
  }
  // shares the width of the sheet: columns with a long number get what they need, the others share the rest (never less than on a small screen)
  fitNumbers() {
    const own = Object.keys(this.sizes.cols).length > 0, full = this.wrap.clientWidth, fit = {};
    let min = 0;
    if (!own && full && !this.showF) {
      const W = Math.max(full, SHEET_MIN), least = Math.min(96, (W - 38 - COL_A) / (this.nc - 1));
      for (;;) {
        let fixed = 38 + Math.max(COL_A, fit[0] || 0), flex = 0;
        for (let ci = 1; ci < this.nc; ci++) if (fit[ci]) fixed += fit[ci]; else flex++;
        const share = flex ? Math.max(least, (W - fixed) / flex) : 0;
        min = fixed + share * flex;
        const more = Object.keys(this.need).filter((ci) => +ci < this.nc && !fit[ci] && this.need[ci] > (+ci === 0 ? COL_A : share));
        if (!more.length) break;
        more.forEach((ci) => { fit[ci] = this.need[ci]; });
      }
      if (min <= W + 1) min = 0;
    }
    const now = JSON.stringify([own ? this.need : fit, Math.ceil(min)]);
    if (now === this.fitted) return;
    this.fitted = now; this.fit = fit; this.fitMin = Math.ceil(min);
    this.applySizes();
  }

  // ---------- formats on screen ----------
  paint(ref) {
    const inp = this.inputs[ref]; if (!inp) return;
    const td = inp.parentElement, f = this.fmt[ref] || {};
    td.classList.toggle('fb', !!f.b); td.classList.toggle('fi', !!f.i); td.classList.toggle('fu', !!f.u); td.classList.toggle('fs', !!f.s);
    td.classList.toggle('al-l', f.al === 'l'); td.classList.toggle('al-c', f.al === 'c'); td.classList.toggle('al-r', f.al === 'r');
    td.style.verticalAlign = f.va === 't' ? 'top' : f.va === 'b' ? 'bottom' : f.va === 'm' ? 'middle' : '';
    td.classList.toggle('va', !!f.va); td.classList.toggle('va-t', f.va === 't'); td.classList.toggle('va-m', f.va === 'm'); td.classList.toggle('va-b', f.va === 'b');
    td.style.background = f.fill || '';
    // text without its own colour stays readable on a coloured cell, in the light and the dark theme
    const ink = f.color || (f.fill ? inkOn(f.fill) : '');
    inp.style.color = ink;
    inp.style.fontFamily = f.font ? `"${f.font}", sans-serif` : '';
    inp.style.fontSize = f.fs ? `${f.fs}pt` : '';
    const line = (k) => (f[k] === 2 ? '2.5px solid var(--ink)' : f[k] ? '1.5px solid var(--ink)' : '');
    ['bt', 'bb', 'bl', 'br'].forEach((k) => { const v = line(k); if (v) td.style.setProperty(`--${k}`, v); else td.style.removeProperty(`--${k}`); });
    td.classList.toggle('bd', !!(f.bt || f.bb || f.bl || f.br));
    // wrapped text: the text is shown in a span that can break lines; the input sits on top for editing
    let cv = td.querySelector(':scope > .cv');
    if (f.wrap) {
      if (!cv) { cv = document.createElement('span'); cv.className = 'cv'; td.insertBefore(cv, inp); }
      cv.textContent = inp.value; cv.style.color = ink; cv.style.fontFamily = inp.style.fontFamily; cv.style.fontSize = inp.style.fontSize;
      td.classList.add('wrap');
    } else if (cv) { cv.remove(); td.classList.remove('wrap'); }
  }
  paintAll() {
    for (const ref in this.inputs) this.paint(ref);
    // merged cells: the top-left cell spans the block, the others are hidden
    for (const ref in this.inputs) { const td = this.inputs[ref].parentElement; if (td.colSpan !== 1 || td.rowSpan !== 1 || td.classList.contains('mhide')) { td.colSpan = 1; td.rowSpan = 1; td.classList.remove('mhide', 'merged'); } }
    this.merges.forEach((g) => {
      if (g.c2 >= this.nc || g.r2 >= this.nr) return;
      for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) this.inputs[refName(c, r)].parentElement.classList.add('mhide');
      const td = this.inputs[refName(g.c1, g.r1)].parentElement;
      td.classList.remove('mhide'); td.classList.add('merged'); td.colSpan = g.c2 - g.c1 + 1; td.rowSpan = g.r2 - g.r1 + 1;
    });
    this.placeOverlays?.();
  }
  mergeAt(ref) { const [c, r] = splitRef(ref); return this.merges.find((g) => c >= g.c1 && c <= g.c2 && r >= g.r1 && r <= g.r2) || null; }
  curFmt() { const m = this.mergeAt(this.sel); return this.fmt[m ? refName(m.c1, m.r1) : this.sel] || {}; }
  refocus() { const i = this.inputs[this.sel]; if (i && document.activeElement !== i) { this.keepRange = true; i.focus(); this.keepRange = false; } }

  // applies a change to every selected cell; a key set to null is removed
  setFmt(patch) {
    if (this.activeInput() === this.inputs[this.sel] && this.dirty) this.commit(this.sel);
    this.targetRefs().forEach((ref) => {
      const f = { ...(this.fmt[ref] || {}) };
      Object.entries(patch).forEach(([k, v]) => { if (v === null || v === undefined || v === false) delete f[k]; else f[k] = v; });
      const c = cleanFmt(f);
      if (Object.keys(c).length) this.fmt[ref] = c; else delete this.fmt[ref];
    });
    this.onFmt(); this.refresh(); this.refocus(); this.onSelect?.();
  }
  toggleFmt(k, v) {
    const cur = this.curFmt()[k];
    if (v === undefined) this.setFmt({ [k]: cur ? null : true });
    else this.setFmt({ [k]: cur === v ? null : v });
  }
  stepDecimals(d) {
    const f = this.curFmt();
    let nf = f.nf, dp = f.dp;
    if (!nf || dp === undefined) {
      const shown = this.inputs[this.sel].parentElement.querySelector('.cv')?.textContent ?? (() => { let v; try { v = this.model.value(this.sel); } catch (_) { v = ''; } return fmtValue(v, this.model.get(this.sel), f); })();
      const m = String(shown).match(/\.(\d+)/); dp = m ? m[1].length : 0;
      if (!nf) nf = /%\s*$/.test(String(shown)) ? 'pct' : 'num';
    }
    this.setFmt({ nf, dp: Math.max(0, Math.min(10, dp + d)) });
  }
  setBorders(mode) {
    const g = this.targetBox();
    const set = (ref, patch) => { const f = { ...(this.fmt[ref] || {}), ...patch }; Object.keys(f).forEach((k) => { if (f[k] === null) delete f[k]; }); const c = cleanFmt(f); if (Object.keys(c).length) this.fmt[ref] = c; else delete this.fmt[ref]; };
    for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) {
      const ref = refName(c, r), top = r === g.r1, bot = r === g.r2, lef = c === g.c1, rig = c === g.c2;
      if (mode === 'none') set(ref, { bt: null, bb: null, bl: null, br: null });
      else if (mode === 'all') set(ref, { bt: true, bb: true, bl: true, br: true });
      else if (mode === 'out' || mode === 'thick') { const w = mode === 'thick' ? 2 : true; set(ref, { ...(top ? { bt: w } : {}), ...(bot ? { bb: w } : {}), ...(lef ? { bl: w } : {}), ...(rig ? { br: w } : {}) }); }
      else if (mode === 'bottom' && bot) set(ref, { bb: true });
      else if (mode === 'dbl' && bot) set(ref, { bb: 2 });
      else if (mode === 'top' && top) set(ref, { bt: true });
      else if (mode === 'left' && lef) set(ref, { bl: true });
      else if (mode === 'right' && rig) set(ref, { br: true });
    }
    this.onFmt(); this.refresh(); this.refocus();
  }
  mergeCells(mode) {
    const g = this.targetBox();
    const overlap = (a) => !(a.c2 < g.c1 || a.c1 > g.c2 || a.r2 < g.r1 || a.r1 > g.r2);
    this.merges = this.merges.filter((a) => !overlap(a));
    if (mode !== 'un') {
      const blocks = mode === 'across' ? Array.from({ length: g.r2 - g.r1 + 1 }, (_, i) => ({ c1: g.c1, c2: g.c2, r1: g.r1 + i, r2: g.r1 + i })) : [g];
      const lost = [];
      blocks.forEach((b) => { for (let r = b.r1; r <= b.r2; r++) for (let c = b.c1; c <= b.c2; c++) if ((r !== b.r1 || c !== b.c1) && this.model.get(refName(c, r))) lost.push(refName(c, r)); });
      if (lost.length && !window.confirm('Merging keeps only the value in the upper-left cell. The other values are deleted. Merge anyway?')) { this.paintAll(); return; }
      lost.forEach((ref) => this.model.set(ref, ''));
      if (lost.length) this.onChange(this.model.raw);
      blocks.forEach((b) => { if (b.c2 > b.c1 || b.r2 > b.r1) this.merges.push(b); });
      if (mode === 'center') blocks.forEach((b) => { const k = refName(b.c1, b.r1); this.fmt[k] = cleanFmt({ ...(this.fmt[k] || {}), al: 'c' }); });
    }
    this.onFmt();
    this.clearRange();
    this.refresh();
    const tl = refName(g.c1, g.r1);
    this.keepRange = true; this.inputs[tl].focus(); this.keepRange = false;
    this.onSelect?.();
  }
  clearSel(mode) {
    const refs = this.targetRefs();
    if (mode !== 'fmt') { refs.forEach((ref) => this.model.set(ref, '')); this.inputs[this.sel].value = this.fbar.value = ''; this.onChange(this.model.raw); }
    if (mode !== 'content') { refs.forEach((ref) => delete this.fmt[ref]); this.onFmt(); }
    this.refresh(); this.showStats(); this.refocus();
  }
  resetFmt() { this.fmt = {}; this.solver = null; this.merges = []; this.images = []; this.ink = []; this.renderPics?.(); this.drawInk?.(); this.onFmt(); this.refresh(); }
  toggleShowFormulas() { this.showF = !this.showF; this.el.classList.toggle('showf', this.showF); this.refresh(); this.refocus(); this.onSelect?.(); }

  // AutoSum: adds up the numbers right above the cell (or to its left), like Excel. With a block selected, the result goes under it.
  autoSum(fn = 'SUM') {
    const isNum = (c, r) => { let v; try { v = this.model.value(refName(c, r)); } catch (_) { return false; } return typeof v === 'number'; };
    let target, range;
    if (this.range) {
      const g = this.range;
      target = refName(g.c1, Math.min(this.nr - 1, g.r2 + 1));
      if (g.r2 + 1 >= this.nr) this.ensure(g.c1, g.r2 + 1);
      range = `${refName(g.c1, g.r1)}:${refName(g.c2, g.r2)}`;
      target = refName(g.c1, g.r2 + 1);
    } else {
      const [c, r] = splitRef(this.sel);
      target = this.sel;
      let r0 = r - 1; while (r0 >= 0 && isNum(c, r0)) r0--;
      if (r0 < r - 1) range = `${refName(c, r0 + 1)}:${refName(c, r - 1)}`;
      else { let c0 = c - 1; while (c0 >= 0 && isNum(c0, r)) c0--; if (c0 < c - 1) range = `${refName(c0 + 1, r)}:${refName(c - 1, r)}`; }
    }
    this.clearRange();
    const inp = this.inputs[target];
    this.keepRange = true; inp.focus(); this.keepRange = false;
    inp.value = `=${fn}(${range || ''}${range ? ')' : ''}`;
    this.fbar.value = inp.value; this.dirty = true; this.inEdit = true; inp.parentElement.classList.add('editing');
    const pos = range ? inp.value.length : inp.value.length;
    requestAnimationFrame(() => { try { inp.setSelectionRange(pos, pos); } catch (_) {} this.highlight(); if (!range) this.suggest(inp); });
  }
  // puts =FN( into the active cell (or adds FN( where the cursor is, inside a formula you are writing)
  insertFunction(fn) {
    const inp = this.inputs[this.sel];
    this.keepRange = true; inp.focus(); this.keepRange = false;
    const v = inp.value;
    if (this.dirty && v.startsWith('=')) {
      const pos = inp.selectionStart ?? v.length;
      inp.value = v.slice(0, pos) + fn + '(' + v.slice(pos);
      requestAnimationFrame(() => { const p = pos + fn.length + 1; try { inp.setSelectionRange(p, p); } catch (_) {} this.suggest(inp); this.highlight(); });
    } else {
      inp.value = `=${fn}(`;
      requestAnimationFrame(() => { const p = inp.value.length; try { inp.setSelectionRange(p, p); } catch (_) {} this.suggest(inp); this.highlight(); });
    }
    this.fbar.value = inp.value; this.dirty = true; this.inEdit = true; inp.parentElement.classList.add('editing');
  }

  // ---------- insert and delete rows / columns: everything below or to the right moves, formulas follow ----------
  insertAt(axis) { const g = this.targetBox(); this.shiftSheet(axis, axis === 'row' ? g.r1 : g.c1, axis === 'row' ? g.r2 - g.r1 + 1 : g.c2 - g.c1 + 1); }
  deleteAt(axis) { const g = this.targetBox(); this.shiftSheet(axis, axis === 'row' ? g.r1 : g.c1, -(axis === 'row' ? g.r2 - g.r1 + 1 : g.c2 - g.c1 + 1)); }
  shiftSheet(axis, at, n) {
    if (this.activeInput() === this.inputs[this.sel] && this.dirty) this.commit(this.sel);
    const max = axis === 'row' ? ROWS : COLS.length;
    const move = (ref) => {
      let [c, r] = splitRef(ref);
      let i = axis === 'row' ? r : c;
      if (n > 0) { if (i >= at) i += n; } else { if (i >= at - n) i += n; else if (i >= at) return null; }
      if (i >= max) return null;
      if (axis === 'row') r = i; else c = i;
      return refName(c, r);
    };
    const raw = {}, fmt = {};
    Object.entries(this.model.raw).forEach(([ref, v]) => { const to = move(ref); if (to) raw[to] = typeof v === 'string' && v.startsWith('=') ? adjustFormula(v, axis, at, n) : v; });
    Object.entries(this.fmt).forEach(([ref, f]) => { const to = move(ref); if (to) fmt[to] = f; });
    this.merges = this.merges.map((g) => {
      const a = move(refName(g.c1, g.r1)), b = move(refName(g.c2, g.r2));
      if (!a || !b) return null;
      const [c1, r1] = splitRef(a), [c2, r2] = splitRef(b);
      return { c1, r1, c2, r2 };
    }).filter(Boolean);
    const key = axis === 'row' ? 'rows' : 'cols', sz = {};
    Object.entries(this.sizes[key]).forEach(([i, v]) => { let j = +i; if (n > 0) { if (j >= at) j += n; } else { if (j >= at - n) j += n; else if (j >= at) return; } if (j < max) sz[j] = v; });
    this.sizes[key] = sz;
    this.model.raw = raw; this.model.cache = {}; this.fmt = fmt;
    this.moveSolver((t) => adjustFormula(t, axis, at, n));
    this.clip = null; this.clearAnts(); this.need = {};
    if (n > 0) { if (axis === 'row') this.addRows(n, true); else this.addCols(n, true); this.sizes[axis === 'row' ? 'nr' : 'nc'] = axis === 'row' ? this.nr : this.nc; }
    this.onChange(this.model.raw); this.onFmt(); this.onSizes(this.sizes);
    this.editing = null;
    this.applySizes(); this.updateGrowBtns(); this.refresh();
    this.inEdit = false; this.fbar.value = this.model.get(this.sel); this.inputs[this.sel].value = this.shown(this.sel);
    this.editing = this.sel;
  }

  setAll(raw) {
    this.model.raw = { ...raw }; this.model.cache = {};
    let c = 0, r = 0;
    Object.keys(this.model.raw).forEach((ref) => { const [cc, rr] = splitRef(ref); c = Math.max(c, cc); r = Math.max(r, rr); });
    this.ensure(c, r);
    this.refresh();
    this.record();
  }

  // ---------- undo and redo ----------
  snapshot() { return JSON.stringify([this.model.raw, this.fmt, this.merges, this.images || [], this.ink || []]); }
  record() {
    if (this.recordQueued) return;
    this.recordQueued = true;
    queueMicrotask(() => {
      this.recordQueued = false;
      const now = this.snapshot();
      if (now === this.hist[this.histAt]) return;
      this.hist = this.hist.slice(0, this.histAt + 1);
      this.hist.push(now);
      if (this.hist.length > 100) this.hist.shift();
      this.histAt = this.hist.length - 1;
    });
  }
  undo(step = -1) {
    if (this.activeInput() === this.inputs[this.sel] && this.dirty) this.commit(this.sel);
    const at = this.histAt + step;
    if (at < 0 || at >= this.hist.length) return false;
    this.histAt = at;
    const [raw, fmt, merges, images, ink] = JSON.parse(this.hist[at]);
    this.model.raw = raw; this.model.cache = {}; this.fmt = fmt; this.merges = merges; this.images = images || []; this.ink = ink || [];
    this.drawInk?.();
    this.renderPics?.();
    let c = 0, r = 0;
    Object.keys(raw).forEach((ref) => { const [cc, rr] = splitRef(ref); c = Math.max(c, cc); r = Math.max(r, rr); });
    this.ensure(c, r);
    this.saveRaw(this.model.raw); this.saveFmt();
    this.clip = null; this.clearAnts();
    this.editing = null; this.refresh();
    this.inEdit = false; this.fbar.value = this.model.get(this.sel); this.inputs[this.sel].value = this.shown(this.sel);
    this.editing = this.sel; this.dirty = false;
    if (this.range) this.showStats();
    this.onSelect?.();
    return true;
  }
  redo() { return this.undo(1); }

  // ---------- keyboard jumps, like Excel ----------
  filled(c, r) { return !!this.model.get(refName(c, r)); }
  // Ctrl+arrow: to the edge of the block of filled cells, or to the next filled cell, or to the end of the sheet
  edgeFrom(ref, dc, dr) {
    let [c, r] = splitRef(ref);
    const inside = (cc, rr) => cc >= 0 && rr >= 0 && cc < this.nc && rr < this.nr;
    if (!inside(c + dc, r + dr)) return ref;
    if (this.filled(c, r) && this.filled(c + dc, r + dr)) {
      while (inside(c + dc, r + dr) && this.filled(c + dc, r + dr)) { c += dc; r += dr; }
    } else {
      c += dc; r += dr;
      while (inside(c + dc, r + dr) && !this.filled(c, r)) { c += dc; r += dr; }
    }
    return refName(c, r);
  }
  showFind(tab) { showFind(this, tab); }
  showSolver() { return import('./solverui.js').then((m) => m.showSolver(this)); } // loaded when it is first used
  showGoalSeek() { return import('./solverui.js').then((m) => m.showGoalSeek(this)); }
  sort(desc) { sortBlock(this, desc); }

  goTo(ref) {
    this.clearRange();
    const m = this.mergeAt(ref); if (m) ref = refName(m.c1, m.r1);
    const to = this.inputs[ref]; if (!to) return;
    if (to === document.activeElement) return;
    to.focus();
  }
  lastUsed() {
    let c = 0, r = 0;
    Object.keys(this.model.raw).forEach((ref) => { const [cc, rr] = splitRef(ref); c = Math.max(c, cc); r = Math.max(r, rr); });
    return refName(Math.min(c, this.nc - 1), Math.min(r, this.nr - 1));
  }
  // F4 while writing a formula: A1 → $A$1 → A$1 → $A1 → A1 for the reference at the cursor
  cycleAbs(inp) {
    const v = inp.value, pos = inp.selectionStart ?? v.length;
    const re = /(\$?)([A-Za-z])(\$?)(\d{1,3})(?::(\$?)([A-Za-z])(\$?)(\d{1,3}))?(?![A-Za-z0-9_(])/g;
    let m, hit = null; const real = () => !/[A-Za-z0-9_.]/.test(v[m.index - 1] || '') && (v.slice(0, m.index).split('"').length - 1) % 2 === 0; // not inside a name or a text
    while ((m = re.exec(v))) { if (m.index <= pos && pos <= m.index + m[0].length && real()) { hit = m; break; } }
    if (!hit) { re.lastIndex = 0; let last = null; while ((m = re.exec(v))) { if (m.index + m[0].length <= pos && real()) last = m; } hit = last; }
    if (!hit) return;
    const [, dc, col, dr, row, , col2, , row2] = hit;
    // both ends of a range get the same $ signs
    const turn = (c, r) => (!dc && !dr ? `$${c}$${r}` : dc && dr ? `${c}$${r}` : !dc && dr ? `$${c}${r}` : `${c}${r}`);
    const next = turn(col, row) + (row2 === undefined ? '' : `:${turn(col2, row2)}`);
    inp.value = v.slice(0, hit.index) + next + v.slice(hit.index + hit[0].length);
    const end = hit.index + next.length;
    try { inp.setSelectionRange(end, end); } catch (_) {}
    const cell = this.inputs[this.sel]; if (inp === this.fbar) cell.value = inp.value; else { this.fbar.value = inp.value; this.dirty = true; }
    this.inEdit = true; this.point = null; cell.parentElement.classList.add('editing'); this.highlight();
  }
  // which rows / columns the selection covers completely
  fullRows() { const g = this.targetBox(); return g.c1 === 0 && g.c2 === this.nc - 1; }
  fullCols() { const g = this.targetBox(); return g.r1 === 0 && g.r2 === this.nr - 1; }
  selectCols() { const g = this.targetBox(); this.setRange(refName(g.c1, 0), refName(g.c2, this.nr - 1)); }
  selectRows() { const g = this.targetBox(); this.setRange(refName(0, g.r1), refName(this.nc - 1, g.r2)); }
  // Ctrl+D / Ctrl+R: copy the top row down (or the left column right); one cell copies the cell above / to the left
  fillDir(dir) {
    if (this.activeInput() === this.inputs[this.sel] && this.dirty) this.commit(this.sel);
    const g = this.targetBox();
    if (dir === 'down') {
      if (g.r2 > g.r1) this.fill({ c1: g.c1, c2: g.c2, r1: g.r1, r2: g.r1 }, g);
      else if (g.r1 > 0) { this.fill({ c1: g.c1, c2: g.c2, r1: g.r1 - 1, r2: g.r1 - 1 }, { ...g, r1: g.r1 - 1 }); if (g.c1 === g.c2) this.clearRange(); }
    } else {
      if (g.c2 > g.c1) this.fill({ c1: g.c1, c2: g.c1, r1: g.r1, r2: g.r2 }, g);
      else if (g.c1 > 0) { this.fill({ c1: g.c1 - 1, c2: g.c1 - 1, r1: g.r1, r2: g.r2 }, { ...g, c1: g.c1 - 1 }); if (g.r1 === g.r2) this.clearRange(); }
    }
  }
  // copy / cut / paste for the ribbon and the right-click menu (the system clipboard when the browser allows it)
  clipCopy(cut) { const t = this.copySel(cut); try { navigator.clipboard?.writeText(t).catch(() => {}); } catch (_) {} this.refocus(); }
  async clipPaste() {
    // a picture on the clipboard goes onto the sheet
    try {
      if (navigator.clipboard?.read) {
        const items = await navigator.clipboard.read();
        for (const it of items) { const t = it.types.find((x) => /^image\//.test(x)); if (t && !it.types.includes('text/plain')) { const b = await it.getType(t); return this.insertPicture(new File([b], 'pasted', { type: t })); } }
      }
    } catch (_) {}
    const own = this.clip && (this.clip.live || !this.clip.cut) ? this.clip.text : null;
    const go = (t) => { if (t != null && t !== '') this.pasteText(t); this.refocus(); };
    if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then((t) => go(t || own), () => go(own)); else go(own);
  }
  toast(t) { if (!this.msg) return; this.msg.textContent = t; clearTimeout(this.msgT); this.msgT = setTimeout(() => { this.msg.textContent = ''; }, 6000); }
  pickImport() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.xlsx,.xlsm,.csv,.tsv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv';
    inp.addEventListener('change', () => { if (inp.files[0]) this.importFile(inp.files[0]); });
    inp.click();
  }
  // Import an Excel or CSV file: it replaces the cells of this sheet (Ctrl+Z brings the old ones back)
  async importFile(file) {
    if (this.activeInput() === this.inputs[this.sel] && this.dirty) this.commit(this.sel);
    let data;
    try {
      const { readSpreadsheetFile } = await import('./xlsximport.js');
      data = await readSpreadsheetFile(file, (names) => this.pickSheet(names));
    } catch (err) {
      this.toast(err && err.message === 'old-xls' ? 'This is an old .xls file. Save it as .xlsx in Excel first, then import it.' : 'Sorry, this file could not be read. Use an Excel .xlsx file or a .csv file.');
      return false;
    }
    if (!data) return false;
    const hasData = Object.keys(this.model.raw).length > 0;
    if (hasData && !window.confirm('Importing replaces what is in this sheet now. You can undo it with Ctrl+Z. Import the file?')) return false;
    this.model.raw = {}; this.model.cache = {};
    Object.entries(data.raw).forEach(([ref, v]) => this.model.set(ref, v));
    this.fmt = {}; Object.entries(data.fmt).forEach(([ref, f]) => { const c = cleanFmt(f); if (Object.keys(c).length) this.fmt[ref] = c; });
    this.merges = cleanMerges(data.merges);
    if (data.sheet !== 'CSV') { this.sizes.cols = { ...data.sizes.cols }; this.sizes.rows = { ...data.sizes.rows }; } // a CSV file has no sizes: keep the ones you have
    let c = data.maxC, r = data.maxR;
    Object.keys(this.fmt).forEach((ref) => { const [cc, rr] = splitRef(ref); c = Math.max(c, cc); r = Math.max(r, rr); });
    this.merges.forEach((g) => { c = Math.max(c, g.c2); r = Math.max(r, g.r2); });
    this.clip = null; this.clearAnts(); this.clearRange(); this.need = {};
    this.ensure(c, r);
    this.sizes.nc = this.nc; this.sizes.nr = this.nr;
    this.onChange(this.model.raw); this.onFmt(); this.onSizes(this.sizes);
    this.editing = null; this.applySizes(); this.refresh();
    this.inEdit = false; this.fbar.value = this.model.get(this.sel); this.inputs[this.sel].value = this.shown(this.sel); this.editing = this.sel;
    const n = Object.keys(data.raw).length;
    this.toast(`Imported ${n} cell${n === 1 ? '' : 's'}${data.sheets > 1 ? ` from the sheet “${data.sheet}”` : ''}.${data.skipped ? ` ${data.skipped === 1 ? '1 cell was' : `${data.skipped} cells were`} outside A–Z or rows 1–200, so ${data.skipped === 1 ? 'it was' : 'they were'} left out.` : ''}`);
    return true;
  }
  // a file with more sheets: the student picks one
  pickSheet(names) {
    return new Promise((res) => {
      const d = document.createElement('dialog'); d.className = 'smalldlg';
      d.innerHTML = '<div class="dlghead"><b>Which sheet do you want to import?</b><button class="btn small ghost" type="button" data-x>Cancel</button></div><div class="sheetpick"></div>';
      const box = d.querySelector('.sheetpick');
      names.forEach((nm, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ghost'; b.textContent = nm; b.addEventListener('click', () => { res(i); d.close(); }); box.appendChild(b); });
      d.querySelector('[data-x]').addEventListener('click', () => d.close());
      d.addEventListener('close', () => { res(-1); d.remove(); });
      document.body.appendChild(d); d.showModal();
    });
  }
  // drag a picture or an Excel / CSV file onto the sheet
  wireDrop() {
    const w = this.wrap;
    w.addEventListener('dragover', (e) => { if ([...(e.dataTransfer?.types || [])].includes('Files')) { e.preventDefault(); w.classList.add('dropping'); } });
    w.addEventListener('dragleave', (e) => { if (!w.contains(e.relatedTarget)) w.classList.remove('dropping'); });
    w.addEventListener('drop', (e) => {
      const f = e.dataTransfer?.files?.[0]; w.classList.remove('dropping');
      if (!f) return;
      e.preventDefault();
      if (/^image\//.test(f.type)) { const ref = document.elementFromPoint(e.clientX, e.clientY)?.closest('td')?.querySelector('input')?.dataset.ref; this.insertPicture(f, ref); }
      else this.importFile(f);
    });
  }

  // Ctrl++ and Ctrl+-: whole rows or columns when they are selected, otherwise ask which one
  insertKey(del) {
    if (this.fullRows()) return del ? this.deleteAt('row') : this.insertAt('row');
    if (this.fullCols()) return del ? this.deleteAt('col') : this.insertAt('col');
    this.openMenu?.(null, del ? 'delete' : 'insert');
  }

  valueOf(ref) {
    try { const v = this.model.value(ref.toUpperCase()); return v; } catch (e) { return { error: e.code }; }
  }
}

export { COLS, ROWS, shiftFormula, adjustFormula, splitRef, refName };
