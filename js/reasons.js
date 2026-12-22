// Says in plain words what differs between the student's formula (or one part of it) and the right one.
// Every function returns a text, or '' when it has nothing concrete to say.
import { ast, ser } from './diagnose.js';

const kids = (q) => (q.k === 'bin' ? [q.l, q.r] : q.k === 'neg' || q.k === 'pct' ? [q.e] : q.k === 'fn' ? q.args : []);
const has = (q, f) => !!q && (f(q) || kids(q).some((x) => has(x, f)));
const key = (q) => ser(q).replace(/[\s$]/g, '');
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1e-12, Math.abs(a), Math.abs(b));
const isN = (v) => typeof v === 'number' && isFinite(v);
const lit = (q) => (q.k === 'num' ? q.v : q.k === 'pct' && q.e.k === 'num' ? q.e.v / 100 : q.k === 'neg' ? -lit(q.e) : NaN);
const list = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);

// a sum as a list of plus and minus terms: B5-(B6-D1) → +B5 −B6 +D1
function terms(q, s = 1, out = []) {
  if (q.k === 'bin' && (q.op === '+' || q.op === '-')) { terms(q.l, s, out); terms(q.r, q.op === '-' ? -s : s, out); } else if (q.k === 'neg') terms(q.e, -s, out); else out.push({ q, s, k: key(q) });
  return out;
}
const isSum = (q) => (q.k === 'neg' ? isSum(q.e) : q.k === 'bin' && (q.op === '+' || q.op === '-'));

// a typed number against the exact one: rounded, or a decimal point in the wrong place
export function typedWrong(v, exact, nf) {
  if (!isN(v) || !isN(exact) || !exact || !v || near(v, exact)) return '';
  const r = v / exact, p = Math.log10(Math.abs(r));
  if (r > 0 && Math.abs(r - 1) < 0.06) return `<b>Rounded too early.</b> You typed ${nf(v)} by hand. The exact number is ${nf(exact)}. A small rounding in the middle of the work moves the final answer.`;
  if (r > 0 && Math.abs(p) > 0.5 && Math.abs(p - Math.round(p)) < 1e-9) {
    if (Math.round(p) === 2 && Math.abs(exact) < 1) return `<b>Percent.</b> You typed ${nf(v)}, but ${nf(v)}% is the number ${+exact.toPrecision(6)}.`;
    if (Math.round(p) === -3) return `<b>Thousands.</b> You typed ${nf(v)}, but the question gives the full number ${nf(exact)}. Use the full numbers everywhere.`;
    return `<b>Typing mistake.</b> You typed ${nf(v)}, but the number is ${nf(exact)}. The decimal point is in the wrong place.`;
  }
  return '';
}

// both formulas are sums: name the terms that are missing, extra or have the wrong sign
export function sumDiff(o, n, { say, esc }) {
  if (!isSum(o) && !isSum(n)) return '';
  const a = terms(o), b = terms(n), show = (t) => (t.q.k === 'ref' ? say(t.k) : `<code>${esc(ser(t.q))}</code>`);
  for (let i = a.length - 1; i >= 0; i--) { const j = b.findIndex((t) => t.k === a[i].k && t.s === a[i].s); if (j >= 0) { a.splice(i, 1); b.splice(j, 1); } }
  const all = terms(n).length, same = all - b.length; if (!a.length && !b.length) return '';
  const flip = a.filter((x) => b.some((y) => y.k === x.k)), extra = a.filter((x) => !flip.includes(x)), miss = b.filter((y) => !flip.some((x) => x.k === y.k));
  if (!(same + flip.length) || extra.length + miss.length + flip.length > 3 || (extra.length && miss.length)) return '';
  const out = [];
  if (flip.length) out.push(`<b>Plus and minus.</b> ${flip.map((t) => `You ${t.s > 0 ? 'add' : 'subtract'} ${show(t)}. Here it must be ${t.s > 0 ? 'subtracted' : 'added'}.`).join(' ')}`);
  if (extra.length) out.push(`<b>One number too many.</b> ${extra.map((t) => `You ${t.s > 0 ? 'add' : 'subtract'} ${show(t)}, but that does not belong in this step. Take it out.`).join(' ')}`);
  if (miss.length) { const m = miss.filter((t) => t.s < 0), p = miss.filter((t) => t.s > 0); out.push(`<b>Something is missing.</b> You still need to ${[p.length ? `add ${list(p.map(show))}` : '', m.length ? `subtract ${list(m.map(show))}` : ''].filter(Boolean).join(' and to ')}.`); }
  return out.join(' ');
}

// one part x of the student's formula that must be y
export function partText(x, y, { say, val, nf, esc, known, inExp }) {
  const code = (q) => (q.k === 'ref' ? say(key(q)) : `<code>${esc(ser(q))}</code>`), c1 = (q) => `<code>${esc(ser(q))}</code>`;
  // the typed number is a rounded copy of another step: not a rounding slip, but the wrong step
  const k = known && isN(lit(x)) && !near(lit(x), val(y)) ? known(lit(x), val(y)) : ''; if (k) return `<b>Wrong number.</b> You typed ${nf(lit(x))}. That is ${k}. This place needs ${code(y)}${y.k !== 'ref' && isN(val(y)) ? `, that is ${nf(val(y))}` : ''}.`;
  const t = typedWrong(lit(x), val(y), nf); if (t) return `${t} Use ${code(y)} instead of the typed number.`;
  if (isN(lit(x)) && y.k !== 'num' && y.k !== 'ref' && near(lit(x), val(y))) return `${code(x)} is the same as ${code(y)}. That part is fine, but click the cells instead of typing.`;
  if (isN(lit(x)) && y.k !== 'num') return `<b>Typed number.</b> You typed ${nf(lit(x))}. This place needs ${code(y)}${y.k !== 'ref' && isN(val(y)) ? `, that is ${nf(val(y))}` : ''}.`;
  if (y.k === 'fn' && y.name === 'SQRT' && y.args.length === 1 && (key(y.args[0]) === key(x) || (y.args[0].k === 'bin' && key(y.args[0].l) === key(x)))) return `<b>The square root is missing.</b> You wrote ${c1(x)}. It must be ${c1(y)}.`;
  if (y.k === 'bin' && key(y.l) === key(x) && y.op === '/' && y.r.k === 'num' && y.r.v === 12) return `<b>Months, not years.</b> ${code(x)} is in months. This formula needs years, so divide by 12: ${c1(y)}.`;
  const simple = (q) => q.k === 'bin' && q.op === '+' && has(q, (z) => z.k === 'bin' && z.op === '*') && !has(q, (z) => z.k === 'bin' && z.op === '^'), comp = (q) => q.k === 'bin' && q.op === '^';
  if (simple(x) && comp(y)) return `<b>Interest on interest is missing.</b> ${c1(x)} is simple interest. This step needs compound interest: ${c1(y)}.`;
  if (comp(x) && simple(y)) return `<b>Too much interest.</b> ${c1(x)} is compound interest. This step needs simple interest, the same amount every year: ${c1(y)}.`;
  if (y.k === 'fn' && y.name === 'IF' && y.args.length === 3 && y.args.slice(1).some((q) => key(q) === key(x))) { const [q, a, b] = y.args; return `<b>One case is missing.</b> You always use ${code(x)}. But it depends: take ${code(a)} when ${c1(q)} is true, and ${code(b)} when it is not.`; }
  if (y.k === 'bin' && y.op === '^' && y.r.k === 'bin' && y.r.op === '/' && y.r.l.k === 'num' && y.r.l.v === 1 && !has(x, (z) => z.k === 'bin' && z.op === '^')) return `<b>The root is missing.</b> The growth happened over several years. To get the growth of one year you take a root, ${c1(y)}. You cannot divide by the number of years.`;
  const rest = (q, z) => q.k === 'bin' && q.op === '-' && q.l.k === 'num' && q.l.v === 1 && key(q.r) === key(z);
  if (rest(x, y)) return `<b>1 minus too much.</b> ${c1(x)} is the part that is left over. This place needs ${code(y)} itself.`;
  if (rest(y, x)) return `<b>1 minus is missing.</b> You used ${code(x)}. This place needs the part that is left over: ${c1(y)}.`;
  const W = { '+': (z) => `add ${z}`, '-': (z) => `subtract ${z}`, '*': (z) => `multiply by ${z}`, '/': (z) => `divide by ${z}` };
  if (y.k === 'bin' && W[y.op] && key(y.l) === key(x)) return `<b>A piece is missing.</b> After ${code(x)} you still need to ${W[y.op](code(y.r))}: ${c1(y)}.`;
  if (y.k === 'bin' && (y.op === '+' || y.op === '*') && key(y.r) === key(x)) return `<b>A piece is missing.</b> You still need to ${W[y.op](code(y.l))}: ${c1(y)}.`;
  if (x.k === 'bin' && W[x.op] && key(x.l) === key(y)) return `<b>One piece too many.</b> In ${c1(x)} you also ${W[x.op](code(x.r))}. That does not belong here. Use only ${code(y)}.`;
  if (x.k === 'ref' && y.k === 'ref') return `<b>Wrong cell.</b> You used ${say(key(x))}. This place needs ${say(key(y))}.`;
  if ((y.k === 'neg' && key(y.e) === key(x)) || (x.k === 'neg' && key(x.e) === key(y))) return `<b>Plus and minus.</b> You wrote ${c1(x)}. It must be ${c1(y)}.${inExp ? (y.k === 'neg' ? ' With the minus, EXP brings money back to today. Without it, the money grows forward in time.' : ' Without the minus, EXP lets the money grow. With the minus, it goes back in time.') : /\b(?:LN|LOG|EXP|SQRT)\b/.test(key(x)) ? '' : ' Excel needs a minus in front of money you pay and no minus in front of money you get.'}`;
  return sumDiff(x, y, { say, esc });
}

// the big idea that is missing, from the whole formulas. all = every formula on the way to this cell
export function ideaText(o, n, all, { mine, target, nf, esc, isRound = () => true }) {
  const fn = (...f) => (q) => q.k === 'fn' && f.includes(q.name), pow = (q) => q.k === 'bin' && q.op === '^' && !(q.r.k === 'num' && q.r.v === 2);
  if (has(o, fn('ROUND')) && !has(n, fn('ROUND'))) return `<b>Rounded too early.</b> Your ROUND cuts off the decimals (${nf(mine)} instead of ${nf(target)}). A small rounding in the middle of the work moves the final answer. Leave ROUND away and keep all decimals.`;
  const N = (neg) => (q) => q.k === 'fn' && /^NORM/.test(q.name) && q.args[0] && (q.args[0].k === 'neg') === neg;
  if (has(o, N(true)) && has(n, N(false)) && !has(n, N(true))) return '<b>This is the formula for a put.</b> N(−d1) and N(−d2) belong to a put, the right to sell. This step is about a call, the right to buy: use N(d1) and N(d2), and start with the price today.';
  const k = target / mine;
  const facs = []; (function walk(q) { if (q.k === 'num') facs.push(q.v); kids(q).forEach(walk); })(n);
  if (isN(k) && facs.includes(Math.round(k > 1 ? k : 1 / k)) && [2, 0.5, 12, 1 / 12].some((q) => near(q, k)) && !near(mine, target)) { const big = k > 1, m = Math.round(big ? k : 1 / k); return `<b>${big ? `Not yet multiplied by ${m}` : `Not yet divided by ${m}`}.</b> Your formula gives ${nf(mine)}. That is ${m === 2 ? (big ? 'only half of' : 'twice') : (big ? 'only one twelfth of' : '12 times')} the right number, ${nf(target)}. ${big ? 'Multiply' : 'Divide'} your result by ${m}.${big && has(o, fn('RATE')) ? ` RATE gives the rate for one payment period, and there are ${m} periods in a year.` : ''}`; }
  const nums = []; (function walk(q) { if (q.k === 'num' && !Number.isInteger(q.v)) nums.push(q.v); kids(q).forEach(walk); })(o);
  if (nums.length === 1 && isRound(nums[0]) && isN(k) && Math.abs(k - 1) < 0.03 && !near(k, 1)) return `<b>Rounded too early.</b> You typed ${nf(nums[0])} by hand. That is a rounded number, so your result (${nf(mine)}) is close, but not exact (${nf(target)}). Let Excel work this number out with a formula and keep all decimals.`;
  const time = (q) => pow(q) || fn('PV', 'FV', 'NPV', 'EXP', 'PMT', 'RATE', 'NPER', 'IRR', 'LN')(q);
  if (!all.some((f) => { const q = ast(f); return q && has(q, time); }) && has(n, (q) => pow(q) && q.r.k === 'bin' && q.r.op === '/' && q.r.l.k === 'num' && q.r.l.v === 1) && !has(o, pow)) return '<b>The root is missing.</b> The growth happened over several years. To get the growth of one year you take a root, ^(1/years).';
  const simp = (q) => q.k === 'bin' && q.op === '+' && q.l.k === 'num' && q.l.v === 1 && q.r.k === 'bin' && q.r.op === '*';
  if (has(o, simp) && !has(o, pow) && has(n, time)) return '<b>Simple interest instead of compound.</b> 1 + rate × years gives the same interest every year. Here you also earn interest on the interest, so the years belong in a power: (1 + rate)^years.';
  const disc = (q) => fn('PV', 'NPV')(q) || (q.k === 'bin' && q.op === '/' && has(q.r, pow));
  if (!all.some((f) => { const q = ast(f); return q && (has(q, time) || has(q, simp)); }) && has(n, time)) return has(n, disc) ? '<b>Time is left out.</b> Money that comes later is worth less today. Nothing in your formula discounts the later money back to today.' : has(n, pow) && !has(n, fn('EXP')) ? '<b>Time is left out.</b> Your formula does not use how many years the money moves. That is what the power ^ in the right formula does.' : '';
  return '';
}

// a rate found with a straight line between two typed guesses
export function guessLine(o, n, typed) {
  const refs = new Set(), bare = (q) => q.v.replace(/\$/g, ''); let line = false;
  (function walk(q) { if (q.k === 'ref') refs.add(bare(q)); if (q.k === 'bin' && q.op === '/' && q.r.k === 'bin' && q.r.op === '-' && q.r.l.k === 'ref' && q.r.r.k === 'ref') line = true; kids(q).forEach(walk); })(o);
  if (!line || [...refs].filter(typed).length < 2) return '';
  const f = has(n, (q) => q.k === 'fn' && q.name === 'IRR') ? 'IRR' : has(n, (q) => q.k === 'fn' && q.name === 'RATE') ? 'RATE' : '';
  if (!f && !has(n, (q) => q.k === 'bin' && q.op === '^')) return '';
  return `<b>A straight line between two guesses.</b> You tried two rates and drew a straight line between them. But the value does not change in a straight line when the rate changes, it follows a curve. So your number is close, but not exact. ${f ? `${f} finds the exact rate.` : 'Work the rate out with a root: ^(1/years).'}`;
}

// well-known wrong ideas, seen in the two formulas
export function bigIdea(o, n) {
  const fn = (...f) => (q) => q.k === 'fn' && f.includes(q.name), sq = (q) => q.k === 'bin' && q.op === '^' && q.r.k === 'num' && q.r.v === 2;
  if (has(o, fn('ABS')) && !has(o, sq) && has(n, sq)) return '<b>Not squared.</b> You used ABS: the plain size of each distance from the average. The variance and the standard deviation work with the square of each distance (distance^2). A big distance then counts more than a small one.';
  const inner = (q) => sq(q) && q.l.k === 'bin' && q.l.op === '*' && [q.l.l, q.l.r].some((x) => x.k === 'bin' && '+-'.includes(x.op)), outer = (q) => q.k === 'bin' && q.op === '*' && [q.l, q.r].some((x) => sq(x) && x.l.k === 'bin' && '+-'.includes(x.l.op));
  if (has(o, inner) && !has(n, inner) && has(n, outer)) return '<b>The chance is inside the square.</b> You multiplied by the chance first and squared it all. So the chance is squared too. Square only the distance from the average. Then multiply by the chance.';
  if (has(o, fn('AVERAGE')) && !has(n, fn('AVERAGE')) && has(n, fn('SUMPRODUCT'))) return '<b>Plain average.</b> AVERAGE counts every number the same. But here the numbers do not count the same. Multiply each number by its weight (its chance or its size) and add them up.';
  return '';
}

// What differs between two whole formulas, told part by part: minus 1 missing, brackets missing, a number added outside a
// function that belongs inside, factors that are missing, extra or upside down, the wrong test. '' = nothing sure to say
const factors = (q, s = 1, out = []) => { if (q.k === 'neg') return factors(q.e, s, out); if (q.k === 'bin' && (q.op === '*' || q.op === '/')) { factors(q.l, s, out); factors(q.r, q.op === '/' ? -s : s, out); } else out.push({ q, s, k: key(q) }); return out; };
const bareNeg = (q) => (q.k === 'neg' ? bareNeg(q.e) : q);
const FV = { PV: 'fv', PMT: 'fv', FV: 'pv' };
export function contrast(o, n, sp, T) {
  const { say, val, nf, esc, argName, spots } = T, c1 = (q) => `<code>${esc(ser(q))}</code>`, W = (q) => (q.k === 'ref' ? say(key(q)) : c1(q)), num = (q) => isN(lit(q));
  const parts = (l) => { const t = [...new Set(l.map(([x, y]) => partText(x, y, T) || (x.k === 'ref' || num(x) || ser(x).length + ser(y).length < 40 ? `You wrote ${W(x)}. This place needs ${W(y)}.` : '')))]; return t.length <= 2 && t.every(Boolean) ? t.join(' ') : null; };
  // the wrong test in every IF
  const cmp = (q) => q.k === 'bin' && /^[<>]=?$/.test(q.op);
  if (sp.length > 1 && sp.every(([x, y]) => cmp(x) && cmp(y))) { const [x, y] = sp[0]; if (key(x.l) !== key(y.l) || key(x.r) !== key(y.r)) return `<b>This is the wrong test.</b> You test ${c1(x)}: ${W(x.l)} against ${W(x.r)}. The right test is ${c1(y)}: ${W(y.l)} against ${W(y.r)}. The other parts of your formula need the same change.`; }
  // minus 1 at the end
  if (n.k === 'bin' && n.op === '-' && n.r.k === 'num' && n.r.v === 1 && !(o.k === 'bin' && '+-'.includes(o.op))) {
    const l = spots(o, n.l), t = l.length ? (l[0][0] === o ? null : parts(l)) : '';
    if (t !== null) return `<b>Minus 1 is missing.</b> At the end you still need to subtract 1. Without it you have a growth factor (1 + the rate), not the rate itself.${t ? ` ${t}` : ''}`;
  }
  // a number added after the function that belongs inside it
  const N = bareNeg(n), tO = terms(o);
  if (N.k === 'fn' && tO.length === 2) for (const i of [0, 1]) {
    const X = bareNeg(tO[i].q), Y = tO[1 - i]; if (X.k !== 'fn' || X.name !== N.name || Y.q.k !== 'ref' || has(X, (z) => key(z) === Y.k)) continue;
    const at = N.args.findIndex((q) => has(q, (z) => key(z) === Y.k)); if (at < 0) continue; const nm = argName(N.name, at), more = N.args.map((q, j) => [X.args[j], q, j]).filter(([x, q, j]) => j !== at && x && !near(Math.abs(val(x)), Math.abs(val(q)))).map(([x, q, j]) => `${argName(N.name, j) ? `<b>${argName(N.name, j)}</b> in ${N.name}` : `Part ${j + 1} of ${N.name}`} is ${W(x)} in your formula. It must be ${c1(q)}${isN(val(q)) ? ` (= ${nf(val(q))})` : ''}.`);
    if (more.length > 2) continue; const act = Y.s > 0 ? 'add' : 'subtract';
    const head = nm === FV[N.name] && key(bareNeg(N.args[at])) === Y.k && N.name === 'PV' ? `<b>One amount is not discounted.</b> You ${act} ${say(Y.k)} as it is. But this money comes at the end, so it is worth less today. Put it inside PV, in the fourth place (fv). Then PV brings it back to today too.` : `<b>This number is in the wrong place.</b> You ${act} ${say(Y.k)} after ${N.name} is done. It belongs inside ${N.name}: ${c1(N.args[at])}.`;
    return `${head}${more.length ? ` ${more.join(' ')}` : ''}`;
  }
  // the amount shared out in a helper cell and added after the function: no interest on it
  if (N.k === 'fn' && tO.length === 2) for (const i of [0, 1]) {
    const X = bareNeg(tO[i].q), Y = tO[1 - i], F = Y.q.k === 'ref' ? T.form(Y.k) : Y.q; if (X.k !== 'fn' || X.name !== N.name || !F || F.k !== 'bin' || F.op !== '/') continue;
    let c = null; N.args.forEach((q) => has(q, (z) => { if (z.k === 'ref' && !c && (key(z) === key(F.l) || (num(F.l) && near(lit(F.l), val(z)) && Math.abs(lit(F.l)) > 12)) && !has(X, (u) => key(u) === key(z))) c = [z, q]; return false; }));
    if (c) return `<b>This number is in the wrong place.</b> You add ${Y.q.k === 'ref' ? `cell ${Y.k}` : c1(Y.q)} (${nf(val(Y.q))}) after ${N.name} is done. That is ${say(key(c[0]))} divided by ${W(F.r)}, so no interest is paid on it. It belongs inside ${N.name}: ${c1(c[1])}.`;
  }
  // divided by 1.28 to take 28% off
  if (o.k === 'bin' && o.op === '/' && isN(T.mine)) { const d = val(o.r), top = val(o.l), r = d - 1; if (isN(d) && isN(top) && r > 0 && r < 1 && (T.lits || []).some((g) => near(g, r) || Math.abs(g - r) < 1e-9) && Math.abs(T.target - top * (1 - r)) <= 1e-9 * Math.abs(top)) { const pc = `${+(r * 100).toFixed(4)}%`; return `<b>Dividing by ${nf(d)} does not take ${pc} off.</b> It only works backwards from an amount to which ${pc} was added. Here ${pc} of ${W(o.l)} itself is taken off. So work out that ${pc} first and subtract it.`; } }
  // brackets around a sum: only the last number is multiplied
  if (n.k === 'bin' && (n.op === '*' || n.op === '/') && isSum(n.l) && isSum(o)) {
    const L = terms(n.l), O = tO.slice(); if (L.length === O.length) for (const t of L) {
      const rest = O.slice(), ok = L.filter((x) => x !== t).every((x) => { const j = rest.findIndex((y) => y.k === x.k && y.s === x.s); if (j < 0) return false; rest.splice(j, 1); return true; }); if (!ok || rest.length !== 1 || rest[0].s !== t.s) continue;
      const f = rest[0].q; if (f.k !== 'bin' || f.op !== n.op || key(f.l) !== t.k) continue; const diff = key(f.r) === key(n.r) ? '' : parts(spots(f.r, n.r)); if (diff === null) continue;
      return `<b>Brackets are missing.</b> Excel first ${n.op === '*' ? 'multiplies' : 'divides'}, and only then adds and subtracts. So only ${W(t.q)} is ${n.op === '*' ? 'multiplied' : 'divided'} by ${c1(f.r)}. It must be the whole sum: put ${c1(n.l)} in brackets.${diff ? ` There is one more mistake in it. ${diff}` : ''}`;
    }
  }
  // factors
  if (!isSum(o) && !isSum(n)) {
    const a = factors(o), b = factors(n); let hit = 0; for (let i = a.length - 1; i >= 0; i--) { const j = b.findIndex((t) => t.s === a[i].s && (t.k === a[i].k || (isN(val(t.q)) && !Number.isInteger(val(t.q)) && near(val(t.q), val(a[i].q))))); if (j >= 0) { a.splice(i, 1); b.splice(j, 1); hit++; } }
    let inFn = ''; for (let i = a.length - 1; i >= 0; i--) { const x = a[i].q, j = x.k === 'fn' ? b.findIndex((t) => t.s === a[i].s && t.q.k === 'fn' && t.q.name === x.name && t.q.args.length === x.args.length) : -1; if (j < 0 || inFn || hit) continue; const l = spots(x, b[j].q), t = l.length && l.length < 3 && l[0][0] !== x ? parts(l) : ''; if (t && a.length + b.length > 2) { inFn = `Inside ${x.name}: ${t}`; a.splice(i, 1); b.splice(j, 1); hit++; } }
    if (hit && a.length + b.length && a.length <= 2 && b.length <= 2 && ![...a, ...b].some((t) => t.q.k === 'num' && t.q.v === 1)) {
      const out = [], M = (s) => (s > 0 ? 'multiply' : 'divide'), V = (q) => W(q) + (q.k !== 'ref' && isN(val(q)) && !num(q) ? ` (= ${nf(val(q))})` : '');
      for (let i = a.length - 1; i >= 0; i--) { const j = b.findIndex((t) => t.k === a[i].k); if (j >= 0) { out.push(`You ${M(a[i].s)} by ${V(a[i].q)}. Here you must ${M(b[j].s)} by it.`); a.splice(i, 1); b.splice(j, 1); } }
      if (a.length === 1 && b.length === 1 && a[0].s === b[0].s && b[0].q.k === 'bin' && b[0].q.op === '^' && b[0].q.r.k === 'num' && b[0].q.r.v === 2 && a[0].q.k === 'bin' && a[0].q.op === '-' && key(b[0].q.l) === key(a[0].q)) out.push(`${W(a[0].q)} is only the plain distance. Here you need the square of the distance: ${W(b[0].q)}. Without the square, distances above and below the average cancel out.`); else if (a.length === 1 && b.length === 1 && a[0].s === b[0].s) { const sub = spots(a[0].q, b[0].q), t = sub.length && sub[0][0] !== a[0].q ? parts(sub) : ''; out.push(t || `You ${M(a[0].s)} by ${V(a[0].q)}. It must be ${V(b[0].q)}.`); } else if (a.length === 1 && b.length === 1 && a[0].q.k === 'bin' && a[0].q.op === '^' && b[0].q.k === 'bin' && b[0].q.op === '^' && a[0].q.l.k === 'bin' && a[0].q.l.op === '+' && a[0].q.l.l.k === 'num' && a[0].q.l.l.v === 1 && key(a[0].q.l) === key(b[0].q.l)) out.push(a[0].s > 0 ? `You multiply by ${V(a[0].q)}. That moves money forward in time. Here it must go back in time, so divide by ${V(b[0].q)}.` : `You divide by ${V(a[0].q)}. That moves money back in time. Here it must go forward in time, so multiply by ${V(b[0].q)}.`); else { a.forEach((t) => out.push(`You ${M(t.s)} by ${V(t.q)}, but that does not belong in this step.`)); b.forEach((t) => out.push(`You still need to ${M(t.s)} by ${V(t.q)}.`)); }
      if (inFn) out.push(inFn); if (out.length <= 3) return `<b>${out.length === 1 ? 'One part is wrong' : `${out.length === 2 ? 'Two' : 'Three'} parts are wrong`}.</b> ${out.join(' ')}`;
    }
  }
  return '';
}
