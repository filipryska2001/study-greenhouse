// Excel-compatible finance and maths functions used by the spreadsheet and the exercise generators.

export function fv(rate, nper, pmt = 0, pv = 0, type = 0) {
  if (rate === 0) return -(pv + pmt * nper);
  const f = Math.pow(1 + rate, nper);
  return -(pv * f + pmt * (1 + rate * type) * (f - 1) / rate);
}

export function pv(rate, nper, pmt = 0, fvv = 0, type = 0) {
  if (rate === 0) return -(fvv + pmt * nper);
  const f = Math.pow(1 + rate, nper);
  return -(fvv + pmt * (1 + rate * type) * (f - 1) / rate) / f;
}

export function pmt(rate, nper, pvv, fvv = 0, type = 0) {
  if (rate === 0) return -(pvv + fvv) / nper;
  const f = Math.pow(1 + rate, nper);
  return -(rate * (pvv * f + fvv)) / ((1 + rate * type) * (f - 1));
}

export function nper(rate, pmtv, pvv, fvv = 0, type = 0) {
  if (rate === 0) return -(pvv + fvv) / pmtv;
  const a = pmtv * (1 + rate * type) / rate;
  const num = a - fvv;
  const den = pvv + a;
  if (num / den <= 0) return NaN;
  return Math.log(num / den) / Math.log(1 + rate);
}

export function rate(nperv, pmtv, pvv, fvv = 0, type = 0, guess = 0.1) {
  const f = (r) => {
    if (Math.abs(r) < 1e-12) return pvv + pmtv * nperv + fvv;
    const g = Math.pow(1 + r, nperv);
    return pvv * g + pmtv * (1 + r * type) * (g - 1) / r + fvv;
  };
  const r = solve(f, guess);
  if (r > -0.95) return r;
  // the search ran away to -100%: look for the real rate nearest to the guess
  const steps = []; for (let x = -0.9; x <= 10; x += x < 1 ? 0.02 : 0.1) steps.push(x);
  let best = r, gap = Infinity;
  for (let i = 1; i < steps.length; i++) {
    let lo = steps[i - 1], hi = steps[i], a = f(lo); const b = f(hi);
    if (!isFinite(a) || !isFinite(b) || a * b > 0) continue;
    for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2, y = f(m); if (a * y <= 0) hi = m; else { lo = m; a = y; } }
    const x = (lo + hi) / 2; if (Math.abs(x - guess) < gap) { gap = Math.abs(x - guess); best = x; }
  }
  return best;
}

export function npv(r, values) {
  let s = 0;
  values.forEach((v, i) => { s += v / Math.pow(1 + r, i + 1); });
  return s;
}

export function irr(values, guess = 0.1) {
  const f = (r) => values.reduce((s, v, i) => s + v / Math.pow(1 + r, i), 0);
  return solve(f, guess);
}

// Newton with numeric derivative, falling back to bisection on a bracket.
export function solve(f, guess = 0.1) {
  let x = guess;
  for (let i = 0; i < 100; i++) {
    const y = f(x);
    if (!isFinite(y)) break;
    if (Math.abs(y) < 1e-10) return x;
    const h = 1e-7 * Math.max(1, Math.abs(x));
    const d = (f(x + h) - y) / h;
    if (!isFinite(d) || d === 0) break;
    let nx = x - y / d;
    if (nx <= -0.999999) nx = (x - 0.999999) / 2;
    if (Math.abs(nx - x) < 1e-12) { if (nx > -0.99999) return nx; break; } // stuck at -100%: that is the edge, not an answer
    x = nx;
  }
  // bisection: walk from -90% to 1000% in small steps and take the change of sign closest to the guess
  let lo = -0.99, hi = 10, flo = f(lo), fhi = f(hi), best = Infinity;
  for (let a = -0.9, fa = f(a); a < 10;) {
    const b = a + (a < 1 ? 0.013 : 0.2), fb = f(b);
    if (isFinite(fa) && isFinite(fb) && fa * fb < 0 && Math.abs(a - guess) < best) { best = Math.abs(a - guess); lo = a; hi = b; flo = fa; fhi = fb; }
    a = b; fa = fb;
  }
  if (!isFinite(flo) || !isFinite(fhi) || flo * fhi > 0) return NaN;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2, fm = f(mid);
    if (Math.abs(fm) < 1e-10) return mid;
    if (flo * fm < 0) { hi = mid; fhi = fm; } else { lo = mid; flo = fm; }
  }
  return (lo + hi) / 2;
}

export function normsdist(z) {
  // Hart's algorithm as published by G. West (2005), accurate to about 1e-15
  const x = Math.abs(z);
  if (x > 37) return z > 0 ? 1 : 0;
  const e = Math.exp(-x * x / 2);
  let c;
  if (x < 7.07106781186547) {
    const a = ((((((0.0352624965998911 * x + 0.700383064443688) * x + 6.37396220353165) * x + 33.912866078383) * x + 112.079291497871) * x + 221.213596169931) * x + 220.206867912376);
    const b = (((((((0.0883883476483184 * x + 1.75566716318264) * x + 16.064177579207) * x + 86.7807322029461) * x + 296.564248779674) * x + 637.333633378831) * x + 793.826512519948) * x + 440.413735824752);
    c = e * a / b;
  } else c = e / (x + 1 / (x + 2 / (x + 3 / (x + 4 / (x + 0.65))))) / 2.506628274631;
  return z > 0 ? 1 - c : c;
}
