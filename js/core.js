// Shared helpers: seeded random numbers, number formatting, answer checking.

export function rng(seed) {
  let s = seed >>> 0 || 1;
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  const r = {
    next,
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    // random multiple of step in [a, b]
    step: (a, b, st) => { const n = Math.floor((b - a) / st); return +(a + st * Math.floor(next() * (n + 1))).toFixed(10); },
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle: (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  };
  return r;
}

export const newSeed = () => Math.floor(Math.random() * 2147483647) + 1;

// 130.625 is often stored as 130.62499999999997. This tiny push makes such ties round up, as Excel does.
const tie = (x) => x * (1 + 1e-12);
// a tiny negative number rounds to "-0.00": show 0.00
const noMinusZero = (t) => (/^-[0.]+$/.test(t) ? t.slice(1) : t);
// money / plain numbers with thousand separators
export function n(x, d = 2) {
  if (!isFinite(x)) return String(x);
  return noMinusZero(tie(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }));
}
// short numbers: drop trailing zeros
export function s(x, d = 4) {
  if (!isFinite(x)) return String(x);
  return noMinusZero((+tie(x).toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d }));
}
// percentage from a decimal
export function p(x, d = 2) { return noMinusZero(tie(x * 100).toFixed(d)) + '%'; }
// "a" or "an" in front of a number: an 8% coupon, an 18-year bond, a 7% coupon
export const an = (x) => (/^(8|11(?!\d)|18(?!\d))/.test(String(x)) ? 'an ' : 'a ') + x;
// percentage in short form (8%, 6.5%)
export function ps(x) { return +(x * 100).toFixed(4) + '%'; }

// Other ways to write a number, made plain: "−45" (long minus), "500 kr", "€ 20", and with Danish dots "1.234,56" or "1.234.567".
// A single "1.234" stays 1.234, because it can be meant in two ways.
const UNIT = 'kr\\.?|dkk|eur|[€£$]';
const UNIT_FRONT = new RegExp(`^([-+]?)\\s*(?:${UNIT})\\s*(?=[-+]?[\\d.,])`, 'i'), UNIT_END = new RegExp(`([\\d.,])\\s*(?:${UNIT})$`, 'i');
// Returns the text unchanged when it is something else.
export function plainNumber(str) {
  const t0 = String(str).trim().replace(/^[−–](?=\s*\D{0,4}[\d.,])/, '-');
  let t = t0.replace(UNIT_FRONT, '$1').replace(UNIT_END, '$1');
  if (t !== t0 && /^[-+]?[1-9]\d{0,2}\.\d{3}$/.test(t)) return t0; // "1.234 kr" may well be 1234: do not guess
  if (/^[-+]?[1-9]\d{0,2}(\.\d{3})+,\d+\s*%?$/.test(t) || /^[-+]?[1-9]\d{0,2}(\.\d{3}){2,}\s*%?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  return t.replace(/^([-+]?),(?=\d+\s*%?$)/, '$10.'); // ",5"
}

// Parse what the student typed: "1,234.5", "7.12%", "-45", "0.0712"
export function parseAnswer(str) {
  if (str == null) return null;
  let t = plainNumber(String(str).replace(/\s/g, '')).replace(/[€£$]/g, '');
  if (!t) return null;
  let pct = false, alt;
  if (t.endsWith('%')) { pct = true; t = t.slice(0, -1); }
  if (/^[-+]?0+,\d+$/.test(t)) t = t.replace(',', '.'); // "0,125" can only be a decimal comma
  // "2,325" can be two thousand (comma groups) or 2.325 (decimal comma): keep both readings
  if (/^-?\d{1,3},\d{3}$/.test(t)) alt = parseFloat(t.replace(',', '.'));
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  else if (/^-?\d+,\d+$/.test(t)) t = t.replace(',', '.');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const v = parseFloat(t);
  return alt === undefined ? { v, pct } : { v, pct, alt };
}

// Compare a typed value with the correct one.
// kind: 'money' | 'pct' | 'num' | 'years'
// dp: optional number of decimals the answer is asked for (e.g. 4 for a variance like 0.0321)
// dp 0 = a whole number that must be exact ("round up to a whole run"): 228, not 227.6 and not 227
export function close(user, correct, kind, dp) {
  if (dp === 0) return Math.abs(user - correct) < 0.01;
  const relTol = kind === 'pct' ? 0.003 : 0.002;
  const absTol = dp ? 0.6 * 10 ** -dp : kind === 'pct' ? 0.00006 : kind === 'money' ? 0.015 : 0.0051;
  const d = Math.abs(user - correct);
  return d <= absTol || d <= relTol * Math.abs(correct);
}

// Turn the parsed input into a decimal value for comparison against the answer.
// For percentage answers students may type 7.12, 7.12% or 0.0712.
export function candidates(parsed, kind) {
  if (!parsed) return [];
  const vs = parsed.alt !== undefined && kind !== 'money' ? [parsed.v, parsed.alt] : [parsed.v];
  if (parsed.pct) return vs.map((v) => v / 100);
  if (kind === 'pct') return vs.flatMap((v) => [v, v / 100]);
  return vs;
}

export function fmtAnswer(v, kind) {
  if (kind === 'pct') return p(v, 2);
  if (kind === 'money') return n(v, 2);
  if (kind === 'years') return s(v, 2);
  return s(v, 4);
}

export function esc(t) {
  return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
