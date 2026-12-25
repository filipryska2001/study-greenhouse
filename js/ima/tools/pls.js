// The practice SmartPLS: for every question a small project with a drawn model, the calculations of the "Calculate" menu
// and their reports. SmartPLS has no formula language: its language is "which calculation, which table, which number".
// All tables of a project are worked out from one model, so they fit together, and the numbers of the question are in them.
import { rng } from '../../core.js';
import { reword } from '../variations.js';
import { phi } from './rlang.js';

// ---- a model: cons = { name: [loadings] }, edges = [[from, to, path]], in causal order ----
const solve = (A, b) => { // small systems of equations
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k; [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let c = i; c <= n; c++) M[k][c] -= f * M[i][c]; } }
  return M.map((r, i) => r[n] / r[i]);
};
function corrOf(names, edges, exo = 0.3) {
  const C = Object.fromEntries(names.map((a) => [a, { [a]: 1 }]));
  names.forEach((y, i) => { const into = edges.filter((e) => e[1] === y); names.slice(0, i).forEach((x) => { C[x][y] = C[y][x] = into.length ? into.reduce((s, [f, , b]) => s + b * C[f][x], 0) : exo; }); });
  return C;
}
const r2Of = (C, y, xs) => { if (!xs.length) return 0; const b = solve(xs.map((a) => xs.map((c) => C[a][c])), xs.map((a) => C[a][y])); return b.reduce((s, v, i) => s + v * C[xs[i]][y], 0); };
// VIF = the diagonal of the inverse of the correlations
const vifs = (X) => X.map((_, i) => solve(X, X.map((_, j) => +(i === j)))[i]);
const sum = (v) => v.reduce((a, b) => a + b, 0), sq = (v) => sum(v.map((x) => x * x));
// alpha, rho_a, rho_c and AVE from the loadings. A loading is the correlation of a question with its construct, and the construct is made of
// the questions. So m × AVE = 1 + (m − 1) × the average correlation inside, and alpha is lower than rho_c, as in real reports. rho_a lies between.
const rel = (l) => { const m = l.length, A = sq(l), e = sum(l.map((x) => 1 - x * x)), r = Math.max(0.15, (A - 1) / (m - 1)), c = sum(l) ** 2 / (sum(l) ** 2 + e), alpha = (m * r) / (1 + (m - 1) * r); return m < 2 ? { r: 1, alpha: 1, a: 1, c: 1, ave: A } : { r, alpha, a: alpha + 0.25 * (c - alpha), c, ave: A / m }; };
// VIF of the questions of one construct: a question with a higher loading goes more with the others. Their average correlation is the r of rel()
const itemVif = (l, r) => { const m = l.length; if (m < 2) return [1]; const g = Math.sqrt(r / ((sum(l) ** 2 - sq(l)) / (m * (m - 1)))); return vifs(l.map((a, i) => l.map((b, j) => (i === j ? 1 : a * b * g * g)))); };
// three formative questions with one given weight: all correlate RHO with each other, the other two weights a and c share the rest, so that
// the construct has the variance 1. Then loading = own weight + RHO x the other weights
const RHO = 0.3;
const formWeights = (w, a, c) => { const A = a * a + c * c + 2 * RHO * a * c, B = 2 * RHO * w * (a + c), s = (-B + Math.sqrt(B * B + 4 * A * (1 - w * w))) / (2 * A), W = [a * s, w, c * s]; return { W, L: W.map((x) => x + RHO * (sum(W) - x)) }; };
const short = (n) => n.toLowerCase().replace(/[^a-z]+/g, '_');
const AR = ' -> ';
function routes(edges, a, y) { return edges.filter((e) => e[0] === a).flatMap(([, t, b]) => (t === y ? [[[a, y], b]] : routes(edges, t, y).map(([p, v]) => [[a, ...p], b * v]))); }

const row = (n, ...v) => [n, ...v];
const BOOT = ['Original sample (O)', 'Sample mean (M)', 'Standard deviation (STDEV)', 'T statistics (|O/STDEV|)', 'P values'];
// one line of a bootstrapping table. se = the standard error of the question, when it gives one
const boot = (r, name, o, se = Math.max(0.025, Math.sqrt((1 - Math.min(0.9, o * o)) / 190) * (0.85 + 0.3 * r.next()))) => row(name, o, o + se * (r.next() - 0.5) * 0.12, se, se ? Math.abs(o) / se : null, se ? 2 * phi(-Math.abs(o) / se) : null); // se 0: a construct with one question, SmartPLS has no t for it
// the 95% interval around O (not M), so that it always agrees with the p-value of the same line: zero outside = p below 0.05
const Z95 = 1.959964, INT = { sub: 'Confidence intervals', note: 'Here the interval is O ± 1.96 × STDEV. The real SmartPLS reads it from its 10,000 samples, so the limits can differ a little. For intervals of HTMT, choose "Complete (slower)" in the real program.' };
const intervals = (l) => l.map((t) => ({ ...t, ...INT, t: `${t.t} (95% interval)`, cols: [...BOOT.slice(0, 2), '2.5%', '97.5%'], rows: t.rows.map(([n, o, m, se]) => row(n, o, m, o - Z95 * se, o + Z95 * se)) }));

const PLS = 'PLS-SEM algorithm', BT = 'Bootstrapping', IPMA = 'Importance-performance map analysis (IPMA)', NCA = 'Necessary condition analysis (NCA)', REG = 'Regression analysis', PCA = 'Principal component analysis (PCA)', DATA = 'Data view';
const FR = 'Final results', QC = 'Quality criteria', AL = 'Algorithm', MD = 'Model and data', DV = { sub: 'Discriminant validity' };
// fix = numbers of the question that go into one cell: [[table, row, column, value], ...]
function plsProject(r, { cons, edges, n = 200, exo, se = {}, ht = {}, perf = {}, nca, weights = {}, formative = [] }) {
  const names = Object.keys(cons), C = corrOf(names, edges, exo), into = (y) => edges.filter((e) => e[1] === y).map((e) => e[0]), ends = names.filter((y) => into(y).length), last = names[names.length - 1];
  const ind = (c) => cons[c].map((_, i) => `${short(c)}_${i + 1}`), R = Object.fromEntries(ends.map((y) => [y, r2Of(C, y, into(y))]));
  const pairs = names.flatMap((a) => names.filter((y) => y !== a).map((y) => [a, y, routes(edges, a, y)])).filter((p) => p[2].length), ways = pairs.flatMap(([a, y, w]) => w.filter(([p]) => p.length > 2).map(([p, v]) => [p.join(AR), v]));
  const K = Object.fromEntries(names.map((c) => [c, rel(cons[c])])), wOf = (c) => { const l = cons[c], A = sq(l); return l.map((x, i) => weights[ind(c)[i]] ?? x / A); }; // loadings x weights add up to 1, as in real reports
  const htmt = (a, b) => ht[`${a}|${b}`] ?? ht[`${b}|${a}`] ?? Math.min(0.89, Math.abs(C[a][b]) / Math.sqrt(K[a].alpha * K[b].alpha));
  const isF = (c) => formative.includes(c), noF = formative.length ? { note: `${formative.join(', ')} is formative. This check is only for reflective constructs, so its cells are empty.` } : {};
  const low = (f) => ({ cols: names, rows: names.map((a, i) => row(a, ...names.map((b, j) => (j < i ? f(a, b) : j === i ? f(a, a) : null)))) });
  const perfs = names.slice(0, -1).map((c) => [c, perf[c]?.v ?? 45 + 35 * r.next()]), minP = Math.min(...edges.map((e) => Math.abs(e[2])));
  const T = (g, t, cols, rows, more) => ({ g, t, cols, rows, ...more }); // more: sub = a heading between g and t, note = a line under the table
  // Bootstrapping: an indirect effect gets its STDEV from the paths it is made of (Sobel), so two strong paths never give a weak indirect effect.
  // A total effect with only one way is that way, so its line is the same. (r.next() is still called for them: the later numbers stay as they were)
  const paths = edges.map(([a, y, b]) => boot(r, a + AR + y, b, se[a + AR + y])), lineOf = (p) => paths.find((x) => x[0] === p.join(AR)) || inds.find((x) => x[0] === p.join(AR));
  const inds = ways.map(([w, v]) => { const l = w.split(AR), on = l.slice(1).map((y, i) => lineOf([l[i], y])); r.next(); return boot(r, w, v, Math.sqrt(sq(on.map((x, i) => x[3] * on.reduce((m, o, j) => (j === i ? m : m * o[1]), 1))))); });
  const totals = pairs.map(([a, y, w]) => { const t = boot(r, a + AR + y, sum(w.map((x) => x[1]))); return w.length > 1 ? t : row(t[0], ...lineOf(w[0][0]).slice(1)); });
  const run = {
    [PLS]: [
      T(FR, 'Path coefficients', ['Path coefficients'], edges.map(([a, y, b]) => row(a + AR + y, b))),
      ...(ways.length ? [T(FR, 'Specific indirect effects', ['Specific indirect effects'], ways.map(([w, v]) => row(w, v)))] : []),
      T(FR, 'Total effects', ['Total effects'], pairs.map(([a, y, w]) => row(a + AR + y, sum(w.map((x) => x[1]))))),
      T(FR, 'Outer loadings', ['Outer loadings'], names.flatMap((c) => ind(c).map((k, i) => row(`${k} <- ${c}`, cons[c][i])))),
      T(FR, 'Outer weights', ['Outer weights'], names.flatMap((c) => wOf(c).map((w, i) => row(`${ind(c)[i]} -> ${c}`, w)))),
      T(QC, 'R-square', ['R-square', 'R-square adjusted'], ends.map((y) => row(y, R[y], 1 - ((1 - R[y]) * (n - 1)) / (n - into(y).length - 1)))),
      T(QC, 'f-square', ['f-square'], edges.map(([a, y]) => row(a + AR + y, (R[y] - r2Of(C, y, into(y).filter((x) => x !== a))) / (1 - R[y])))),
      T(QC, 'Construct reliability and validity', ["Cronbach's alpha", 'Composite reliability (rho_a)', 'Composite reliability (rho_c)', 'Average variance extracted (AVE)'], names.map((c) => (isF(c) ? row(c, null, null, null, null) : row(c, K[c].alpha, K[c].a, K[c].c, K[c].ave))), noF),
      T(QC, 'Heterotrait-monotrait ratio (HTMT)', ...Object.values(low((a, b) => (a === b || isF(a) || isF(b) ? null : htmt(a, b)))), { ...DV, ...noF }),
      T(QC, 'Fornell-Larcker criterion', ...Object.values(low((a, b) => (a === b ? (isF(a) ? null : Math.sqrt(K[a].ave)) : C[a][b]))), { ...DV, ...noF }),
      T(QC, 'Collinearity statistics (VIF): Inner model', ['VIF'], edges.map(([a, y]) => row(a + AR + y, 1 / (1 - r2Of(C, a, into(y).filter((x) => x !== a))))), { note: 'The inner model: do the constructs that point to the same construct say the same thing?' }),
      T(AL, 'Posthoc minimum sample size', ['Smallest path', 'Technically required sample size'], [row('Model', minP, Math.ceil((2.486 / minP) ** 2 - 1e-9))]),
      T(QC, 'Collinearity statistics (VIF): Outer model', ['VIF'], names.flatMap((c) => (isF(c) ? vifs(cons[c].map((_, i) => cons[c].map((_, j) => (i === j ? 1 : RHO)))) : itemVif(cons[c], K[c].r)).map((v, i) => row(ind(c)[i], v))), { note: 'The outer model: do the questions of one construct say the same thing? You need this check for formative constructs.' }),
    ],
    [BT]: [
      T(FR, 'Path coefficients', BOOT, paths),
      ...(ways.length ? [T(FR, 'Specific indirect effects', BOOT, inds)] : []),
      T(FR, 'Total effects', BOOT, totals),
      T(FR, 'Outer weights', BOOT, names.flatMap((c) => wOf(c).map((w, i) => boot(r, `${ind(c)[i]} -> ${c}`, w, se[ind(c)[i]] ?? (cons[c].length < 2 ? 0 : undefined))))),
      T(FR, 'Outer loadings', BOOT, names.flatMap((c) => ind(c).map((k, i) => boot(r, `${k} <- ${c}`, cons[c][i], (0.04 + 0.06 * r.next()) * (1 - cons[c][i] ** 2))))), // the nearer to 1, the smaller: no interval goes over 1
    ],
    [IPMA]: [
      T(FR, 'Construct performances', ['Performance'], perfs.map(([c, v]) => row(c, v))),
      T(FR, 'Total effects (importance)', [last], names.slice(0, -1).map((c) => row(c, sum(routes(edges, c, last).map((x) => x[1])))), { note: 'These are standardized effects. The real SmartPLS uses unstandardized effects for the importance, so its numbers can be different.' }),
    ],
    [NCA]: ncaTables(r, nca || names.slice(0, -1).map((c) => ({ x: c, d: 0.04 + 0.28 * r.next() })), last),
  };
  run[BT].push(...intervals(run[BT])); // new tables always at the end: the open table is saved by its place
  if (Object.keys(perf).length) run[IPMA].push(T(MD, 'Mean and scale', ['Mean', 'Lowest possible', 'Highest possible'], Object.entries(perf).map(([c, p]) => row(c, p.mean, p.lo, p.hi))));
  return { kind: 'pls', n, run, draw: { kind: 'pls', names, edges, ind: Object.fromEntries(names.map((c) => [c, ind(c)])), loads: Object.fromEntries(names.map((c) => [c, formative.includes(c) ? wOf(c) : cons[c]])), form: formative, R } }; // form: these arrows go from the questions to the circle, with the outer weights
}
const ncaTables = (r, l, y) => {
  const p = (d) => (d > 0.1 ? 0.001 + 0.02 * r.next() : 0.08 + 0.3 * r.next());
  return [{ g: FR, t: 'Effect size (CE-FDH)', cols: ['Effect size d', 'Permutation p value'], rows: l.map((x) => row(x.x + AR + y, x.d, p(x.d))), note: 'The p-value has its own calculation in the real program: Calculate → NCA permutation.' },
    { g: FR, t: 'Ceiling line details (CE-FDH)', cols: ['Ceiling zone', 'Scope'], rows: l.map((x) => { const s = x.scope ?? 36; return row(x.x + AR + y, x.zone ?? x.d * s, s); }) }];
};
// The numbers of a regression report belong together: correlations of the predictors → VIF, standardized coefficients → R² → standard errors.
// The question can fix one se (in coef), R2 or one VIF (vif = { at, v }); these are kept exactly. b never changes.
function fitReg(r, coef, { n, R2, vif }) {
  const k = coef.length, df = n - k - 1, g = coef.map(() => (k < 2 ? 0 : 0.3 + 0.35 * r.next())), shared = vif && Math.sqrt(((1 - 1 / vif.v) * (1 + (k - 2) * RHO)) / (k - 1));
  const X = coef.map((_, i) => coef.map((_, j) => (i === j ? 1 : !vif ? g[i] * g[j] : i === vif.at || j === vif.at ? shared : RHO))), r2 = (s) => sum(s.map((a, i) => a * sum(s.map((b, j) => b * X[i][j]))));
  const V = vifs(X), own = coef.findIndex((c) => c[2] !== undefined); let s = coef.map(([, b]) => b * (0.75 + 0.25 * r.next()));
  const to = (R) => { const f = Math.sqrt(R / r2(s)); s = s.map((x) => x * f); };
  if (R2 !== undefined) to(R2); else if (r2(s) > 0.85) to(0.85);
  if (own >= 0) for (let i = 0; i < 400; i++) s[own] = (coef[own][1] / coef[own][2]) * Math.sqrt((Math.max(0.05, 1 - r2(s)) * V[own]) / df);
  const R = r2(s); return { R, V, s, se: coef.map(([, b, se], i) => se ?? Math.abs(b / s[i]) * Math.sqrt(((1 - R) * V[i]) / df)) };
}
// a regression with survey answers: coef = [[name, b, se?]]
function regProject(r, { y, coef, cons = 0.8 + r.next(), R2, n = 120, vif, people }) {
  const k = coef.length, { R, V, s, se: SE } = fitReg(r, coef, { n, R2, vif }), line = (nm, b, se, std) => row(nm, b, std, se, Math.abs(b) / se, 2 * phi(-Math.abs(b) / se));
  const run = { [REG]: [
    { g: FR, t: 'Coefficients', cols: ['Unstandardized coefficients', 'Standardized coefficients', 'SE', 'T value', 'P value'], rows: [...coef.map(([nm, b], i) => line(nm, b, SE[i], s[i])), line('Intercept', cons, 0.2 + 0.1 * r.next(), null)] },
    { g: QC, t: 'R-square', cols: ['R-square', 'R-square adjusted'], rows: [row(y, R, 1 - ((1 - R) * (n - 1)) / (n - k - 1))] },
    { g: QC, t: 'Collinearity statistics (VIF)', cols: ['VIF'], rows: coef.map(([nm], i) => row(nm, V[i])) },
    ...(people ? [{ g: MD, t: 'Predicted values and residuals', cols: [coef[0][0], `${y} (real)`, `${y} (predicted)`, 'Residual'], rows: people.map(([x, real], i) => row(`Person ${i + 1}`, x, real, cons + coef[0][1] * x, real - cons - coef[0][1] * x)), note: `These are only the first ${people.length} of the ${n} people.` }] : []),
  ] };
  return { kind: 'reg', n, run, draw: { kind: 'reg', y, xs: coef.map((c) => c[0]) } };
}
const describe = (v) => { const m = sum(v) / v.length, s = [...v].sort((a, b) => a - b), h = Math.floor(v.length / 2); return [m, v.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2, s[0], s[v.length - 1], Math.sqrt(sum(v.map((x) => (x - m) ** 2)) / (v.length - 1))]; };

// ---- which construct is the question about? ----
const NAMES = ['Trust', 'Quality', 'Satisfaction', 'Loyalty', 'Price', 'Service', 'Image', 'Comfort', 'Design', 'Reputation', 'Brand', 'Value', 'Delivery', 'Support', 'Innovation', 'Risk', 'Ease'];
const cap = (t) => t.trim().replace(/^./, (c) => c.toUpperCase());
const who = (q, d = 'Trust') => { const t = ` ${q.q.replace(/<[^>]+>/g, ' ')} `, hit = NAMES.map((n) => [t.search(new RegExp(`\\b${n}\\b`, 'i')), n]).filter((x) => x[0] >= 0).sort((a, b) => a[0] - b[0]); return hit.length ? hit[0][1] : d; };
const loads = (r, m = 3) => Array.from({ length: m }, () => r.step(0.71, 0.93, 0.001));
// m loadings that give exactly this alpha (rel the other way round), not all equal
const forAlpha = (a, m) => { const A = (1 + ((m - 1) * a) / (m - (m - 1) * a)) / m, d = Math.min(0.08, 0.94 - A); return Array.from({ length: m }, (_, i) => Math.sqrt(A + d * (1 - (2 * i) / (m - 1)))); };
// four constructs around the one of the question: two causes, a middle one and loyalty
function around(r, name, own, opt = {}) {
  const rest = ['Quality', 'Service', 'Satisfaction'].filter((x) => x !== name), L = name === 'Loyalty', l = L ? [...rest, name] : [...rest.slice(0, 1), name, rest[1], 'Loyalty'], b = () => r.step(0.14, 0.33, 0.001);
  const cons = Object.fromEntries(l.map((c) => [c, c === name ? own : loads(r)])), z = l[l.length - 1], mid = l[l.length - 2];
  return plsProject(r, { cons, edges: [...l.slice(0, -2).map((c) => [c, mid, b()]), ...l.slice(0, -1).map((c) => [c, z, b()])], ...opt });
}
const chain = (r, q, [a, m, y], [p1, p2, p3], opt) => plsProject(r, { cons: { [a]: loads(r), [m]: loads(r), [y]: loads(r) }, edges: [[a, m, p1], [a, y, p3], [m, y, p2]], ...opt });
const at = (calc, t, rw, col) => ({ calc, t, row: rw, col });
const pathNames = (q) => { const [a, m] = String(q.sheet[0][0][0]).split('→'), y = String(q.sheet[0][1][0]).split('→')[1]; return a && m && y ? [cap(a), cap(m), cap(y)] : ['Quality', 'Satisfaction', 'Loyalty']; };
const AVE = 'Average variance extracted (AVE)', CRV = 'Construct reliability and validity';

// One entry per question id. D = the numbers of the sheet, row by row. Gives the project and
//   goal: the place where the answer stands, or take: the numbers you need (then you finish by hand)
//   about: what the student must know to find the right line
const P = {
  '3-sd': (q, r, D) => ({ data: [['service', D[0]], ['price', D[0].map((_, i) => 1 + ((i * 3 + 2) % 7))], ['design', D[0].map((_, i) => 7 - ((i * 2) % 5))]], about: 'The four answers are in the indicator <b>service</b>.', goal: at(DATA, 'Indicators', 'service', 'Standard deviation') }),
  '3-z': (q, r, D) => { const [x, m, s] = D.flat(), o = r.shuffle([1, 2, 3, 4, 5, 6, 7].filter((v) => v !== x)).slice(0, 5), l = [...o.slice(0, 2), x, ...o.slice(2)];
    const T = (t, f) => ({ g: MD, t, cols: ['service_1'], rows: l.map((v, i) => row(`Person ${i + 1}`, f(v))) });
    const p = around(r, 'Service', loads(r)); p.run[PLS].splice(-1, 0, T('Indicator data (original)', (v) => v), T('Indicator data (standardized)', (v) => (v - m) / s));
    return { ...p, about: `The question is the indicator <b>service_1</b>. The person who answered ${x} is <b>Person 3</b>.`, goal: at(PLS, 'Indicator data (standardized)', 'Person 3', 'service_1') }; },
  '4-t': (q, r, D) => ({ ...regProject(r, { y: 'Loyalty', coef: [['Quality', r.step(0.15, 0.4, 0.01)], ['Trust', D[0][0], D[1][0]], ['Price', -r.step(0.05, 0.2, 0.01)]] }), about: 'The effect is the coefficient of <b>Trust</b>.', goal: at(REG, 'Coefficients', 'Trust', 'T value') }),
  '5-predict': (q, r, D) => { const n = q.sheet[0].slice(1).map((x) => cap(String(x[0]).split(':')[0])); return { ...regProject(r, { y: 'Loyalty', cons: +D[0][0], coef: n.map((x, i) => [x, +D[i + 1][0]]) }), about: 'The customer is new, so SmartPLS has no line for this person.', take: [at(REG, 'Coefficients', 'Intercept', 'Unstandardized coefficients'), ...n.map((x) => at(REG, 'Coefficients', x, 'Unstandardized coefficients'))] }; },
  '5-residcalc': (q, r, D) => { const [a, b, x, y] = D.flat().map(Number), rest = (p) => p[1] - a - b * p[0], o = [...r.shuffle([[2, 3], [6, 5], [3, 5], [7, 6], [1, 2]].filter((p) => p[0] !== x)), [4, 3], [5, 6], [4, 6]].filter((p) => p[0] !== x && Math.abs(rest(p) - rest([x, y])) > 0.05).slice(0, 4); return { ...regProject(r, { y: 'Loyalty', cons: a, coef: [['Trust', b]], people: [...o.slice(0, 3), [x, y], o[3]] }), about: `The customer with trust ${x} and loyalty ${y} is <b>Person 4</b>.`, goal: at(REG, 'Predicted values and residuals', 'Person 4', 'Residual') }; },
  '5-adjr2': (q, r, D) => { const [R2, n, k] = D.flat(), l = ['Trust', 'Quality', 'Price', 'Service', 'Design', 'Image', 'Comfort', 'Delivery', 'Support', 'Value', 'Brand', 'Risk']; return { ...regProject(r, { y: 'Loyalty', R2, n, coef: Array.from({ length: k }, (_, i) => [l[i] || `X${i + 1}`, r.step(0.05, 0.4, 0.01)]) }), about: `The project has ${k} predictors and ${n} people.`, goal: at(REG, 'R-square', 'Loyalty', 'R-square adjusted') }; },
  '5-vif': (q, r, D) => { const v = 1 / (1 - D[0][0]), t = who(q), l = ['Quality', 'Trust', 'Price', 'Service'].filter((x) => x !== t).slice(0, 3); l.splice(1, 0, t); return { ...regProject(r, { y: 'Loyalty', coef: l.map((x) => [x, r.step(0.1, 0.4, 0.01)]), vif: { at: l.indexOf(t), v } }), about: `You check the predictor <b>${t}</b>.`, goal: at(REG, 'Collinearity statistics (VIF)', t, 'VIF') }; },
  '6-explained': (q, r, D) => { const e = +D[0][0], k = +D[1][0], a = (k - e) / (k - 1), s = Math.max(0, Math.min(0.75, (e / a - 1) * 0.9)), l = [e, ...Array.from({ length: k - 1 }, (_, i) => a * (1 + s * (k > 2 ? 1 - (2 * i) / (k - 2) : 0)))]; let c = 0; return { kind: 'pca', n: 200, draw: { kind: 'pca', k }, run: { [PCA]: [{ g: FR, t: 'Eigenvalues', cols: ['Eigenvalue', 'Explained variance (%)', 'Cumulative (%)'], rows: l.map((v, i) => row(`Component ${i + 1}`, v, (v / k) * 100, (c += (v / k) * 100))) }] }, about: `The project has ${k} questions. The first factor is called <b>Component 1</b> here.`, goal: at(PCA, 'Eigenvalues', 'Component 1', 'Explained variance (%)') }; },
  '6-comm': (q, r, D) => { const f = D[0].length, l = Array.from({ length: 6 }, (_, i) => (i === 3 ? D[0].map(Number) : Array.from({ length: f }, (_, c) => (c === i % f ? r.step(0.65, 0.88, 0.01) : r.step(0.05, 0.28, 0.01))))), cols = D[0].map((_, i) => `Component ${i + 1}`); return { kind: 'pca', n: 200, draw: { kind: 'pca', k: 6 }, run: { [PCA]: [{ g: FR, t: 'Loadings', cols, rows: l.map((v, i) => row(`question_${i + 1}`, ...v)) }] }, about: 'The question is <b>question_4</b>.', take: cols.map((c) => at(PCA, 'Loadings', 'question_4', c)) }; },
  '7-inverse': (q, r, D) => { const p = Math.abs(D[1][0]); return { ...plsProject(r, { cons: { Quality: loads(r), Trust: loads(r), Loyalty: loads(r) }, edges: [['Quality', 'Trust', p + 0.22], ['Quality', 'Loyalty', p], ['Trust', 'Loyalty', p + 0.13]] }), about: `The smallest path of this model is ${p}.`, goal: at(PLS, 'Posthoc minimum sample size', 'Model', 'Technically required sample size') }; },
  '8-indrel': (q, r, D) => { const l = loads(r); l[1] = +D[0][0]; return { ...around(r, 'Trust', l), about: 'The question is the indicator <b>trust_2</b>.', take: [at(PLS, 'Outer loadings', 'trust_2 <- Trust', 'Outer loadings')] }; },
  '8-ave': (q, r, D) => { const w = who(q); return { ...around(r, w, D[0].map(Number)), about: `The construct is <b>${w}</b>.`, goal: at(PLS, CRV, w, AVE) }; },
  '8-cr': (q, r, D) => { const w = who(q); return { ...around(r, w, D[0].map(Number)), about: `The construct is <b>${w}</b>.`, goal: at(PLS, CRV, w, 'Composite reliability (rho_c)') }; },
  '8-alpha': (q, r) => { const w = who(q), m = +q.sheet[0][2][1], a = q.value, l = r.shuffle(forAlpha(a, m)); return { ...around(r, w, l), about: `The construct is <b>${w}</b>.`, goal: at(PLS, CRV, w, "Cronbach's alpha"), extra: 'The real SmartPLS first standardizes the answers. So its alpha can be a little different from the formula with variances.' }; },
  '8-htmtcalc': (q, r) => { const [a, b] = q.sheet[0].slice(1).map((x) => cap(String(x[0]).replace(/^inside\s+/i, ''))), p = plsProject(r, { cons: { [a]: loads(r), [b]: loads(r), Satisfaction: loads(r), Loyalty: loads(r) }, edges: [[a, 'Satisfaction', 0.41], [b, 'Satisfaction', 0.28], [a, 'Loyalty', 0.19], ['Satisfaction', 'Loyalty', 0.46]], exo: Math.min(0.75, q.value * 0.75), ht: { [`${a}|${b}`]: q.value } }); return { ...p, about: `The two constructs are <b>${a}</b> and <b>${b}</b>.`, goal: at(PLS, 'Heterotrait-monotrait ratio (HTMT)', b, a) }; },
  '8-flroot': (q, r, D) => { const a = +D[0][0], e = Math.min(0.06, (0.97 - Math.sqrt(a)) / 2), l = [a + e, a - e, a].map(Math.sqrt); return { ...around(r, 'Trust', l), about: 'The construct is <b>Trust</b>.', goal: at(PLS, 'Fornell-Larcker criterion', 'Trust', 'Trust') }; },
  '9-t': (q, r, D) => { const [a, , c] = loads(r), { W, L } = formWeights(+D[0][0], a, c); return { ...around(r, 'Service', L, { formative: ['Service'], weights: { service_1: W[0], service_2: W[1], service_3: W[2] }, se: { service_2: +D[1][0] } }), about: 'The formative question is <b>service_2</b> of the construct Service.', goal: at(BT, 'Outer weights', 'service_2 -> Service', BOOT[3]) }; },
  '10-total': (q, r, D) => { const n = pathNames(q); return { ...chain(r, q, n, D.flat().map(Number)), about: `You need the effect of <b>${n[0]}</b> on <b>${n[2]}</b>.`, goal: at(PLS, 'Total effects', n[0] + AR + n[2], 'Total effects') }; },
  '10-f2': (q, r, D) => { const [R, W] = D.flat().map(Number), w = who({ q: String(q.sheet[0][0][0]) }), o = w === 'Quality' ? 'Service' : 'Quality', c = 0.3, b = Math.sqrt((R - W) / (1 - c * c)), oy = Math.sqrt(W); return { ...plsProject(r, { cons: { [o]: loads(r), [w]: loads(r), Loyalty: loads(r) }, edges: [[o, 'Loyalty', oy - b * c], [w, 'Loyalty', b]], exo: c }), about: `You need the effect of <b>${w}</b> on <b>Loyalty</b>.`, goal: at(PLS, 'f-square', w + AR + 'Loyalty', 'f-square') }; },
  '11-indirect': (q, r, D) => { const n = pathNames(q); return { ...chain(r, q, n, D.flat().map(Number)), about: `The way goes from <b>${n[0]}</b> over <b>${n[1]}</b> to <b>${n[2]}</b>.`, goal: at(PLS, 'Specific indirect effects', n.join(AR), 'Specific indirect effects') }; },
  '11-vaf': (q, r, D) => ({ ...chain(r, q, ['Quality', 'Satisfaction', 'Loyalty'], D.flat().map(Number)), about: 'The mediator is <b>Satisfaction</b>. The way goes from Quality to Loyalty.', take: [at(PLS, 'Specific indirect effects', 'Quality -> Satisfaction -> Loyalty', 'Specific indirect effects'), at(PLS, 'Total effects', 'Quality -> Loyalty', 'Total effects')], hand: 'Divide the indirect effect by the total effect and multiply by 100' }),
  '11-simple': (q, r, D) => { const s = String(q.sheet[0][1][0]), X = 'Switching costs x Satisfaction'; return { ...plsProject(r, { cons: { 'Switching costs': loads(r), Satisfaction: loads(r), [X]: [1], Loyalty: loads(r) }, edges: [['Switching costs', 'Loyalty', 0.14], ['Satisfaction', 'Loyalty', +D[0][0]], [X, 'Loyalty', +D[1][0]]], exo: 0.08 }), about: `The ${s ? 'interaction' : 'moderation'} is the line <b>${X}${AR}Loyalty</b>.`, take: [at(PLS, 'Path coefficients', `Satisfaction${AR}Loyalty`, 'Path coefficients'), at(PLS, 'Path coefficients', `${X}${AR}Loyalty`, 'Path coefficients')] }; },
  '12-perf': (q, r, D) => { const [m, lo, hi] = D.flat().map(Number), w = who(q, 'Service'); return { ...around(r, w, loads(r), { perf: { [w]: { v: q.value, mean: m, lo, hi } } }), about: `The construct is <b>${w}</b>. In the real program, first set the range of every question to the ends of its scale, here ${lo} and ${hi}. SmartPLS starts with the lowest and the highest answer in your data.`, goal: at(IPMA, 'Construct performances', w, 'Performance') }; },
  '13-scope': (q, r, D) => { const [[a, b], [c, d], [z]] = D.map((l) => l.map(Number)), [x, y] = q.sheet[0].map((l) => cap(String(l[0]).split(':')[0])), s = (b - a) * (d - c), rest = ['Quality', 'Service', 'Trust'].filter((n) => n !== x).slice(0, 1), l = [...rest, x, y]; return { ...plsProject(r, { cons: Object.fromEntries(l.map((n) => [n, loads(r)])), edges: [[rest[0], x, 0.42], [rest[0], y, 0.27], [x, y, 0.45]], nca: [{ x: rest[0], d: 0.07, scope: s }, { x, d: z / s, scope: s, zone: z }] }), about: `The condition is <b>${x}</b>, the outcome is <b>${y}</b>. The ceiling line is CE-FDH.`, goal: at(NCA, 'Effect size (CE-FDH)', x + AR + y, 'Effect size d') }; },
};

const cache = new WeakMap();
export const tablesOf = (p, calc) => p.run?.[calc] || [];
export const cellOf = (p, g) => { const t = tablesOf(p, g.calc).find((x) => x.t === g.t), c = t && t.cols.indexOf(g.col), r = t && t.rows.find((x) => x[0] === g.row); return r && c >= 0 ? r[c + 1] : undefined; };
// the project of a question. Unknown question or numbers that do not fit any more: only the numbers of the question, to finish by hand
export function project(q, id) {
  let p = cache.get(q); if (p) return p;
  if (q.base) { p = reword(project(q.base, id), q.words); cache.set(q, p); return p; } // a version with other constructs (variations.js)
  const D = q.sheet[0].map((x) => x.slice(1)), r = rng(Math.abs(Math.round(q.value * 1e6) + D.flat().reduce((a, x, i) => a + Math.round(+x * 1000) * (i + 3), 7)) + 1);
  try {
    if (Object.hasOwn(P, id) && !q.task) { // another task with the same id (cal in kit.js): its answer is not in the report
      p = P[id](q, r, D);
      if (p.data) p.run = { [DATA]: [{ g: MD, t: 'Indicators', cols: ['Mean', 'Median', 'Observed min', 'Observed max', 'Standard deviation'], rows: p.data.map(([n, v]) => row(n, ...describe(v.map(Number)))) }, { g: MD, t: 'Indicator data (original)', cols: p.data.map((d) => d[0]), rows: p.data[0][1].map((_, i) => row(`Person ${i + 1}`, ...p.data.map((d) => +d[1][i]))) }] };
      if (p.goal && !(Math.abs(cellOf(p, p.goal) - q.value) < 1e-6)) p = null;
      if (p?.take && p.take.some((g) => typeof cellOf(p, g) !== 'number')) p = null;
    }
  } catch (_) { p = null; }
  if (!p) p = { general: true, run: { [DATA]: [{ g: MD, t: 'Numbers of the question', cols: D.every((x) => x.length === 1) ? ['Value'] : ['1', '2', '3', '4', '5', '6', '7', '8'].slice(0, Math.max(...D.map((x) => x.length))), rows: q.sheet[0].map((x) => row(...x.map((v, i) => (i ? +v : v)))) }] }, about: 'SmartPLS has no report for this question. It shows the numbers, and you finish by hand.' };
  p.about ||= ''; cache.set(q, p); return p;
}
// the way to a number, as text: Calculate → PLS-SEM algorithm → Quality criteria → f-square
export const wayTo = (p, g) => { const t = tablesOf(p, g.calc).find((x) => x.t === g.t); return `${g.calc === DATA ? '' : `Calculate → ${g.calc}. Then `}${t.g} → ${t.sub ? `${t.sub} → ` : ''}${g.t}`; };
// every place of the project where a number stands: for "Explain my mistake"
export function placesOf(p, v, dp) {
  const out = [], tol = 0.55 * 10 ** -Math.min(3, Math.max(1, dp));
  for (const [calc, l] of Object.entries(p.run)) for (const t of l) for (const r of t.rows) r.slice(1).forEach((x, i) => { if (typeof x === 'number' && Math.abs(x - v) <= tol) out.push({ calc, t: t.t, g: t.sub ? `${t.g} → ${t.sub}` : t.g, row: r[0], col: t.cols[i] }); });
  return out;
}
export const CALCS = { PLS, BT, IPMA, NCA, REG, PCA, DATA };
export const PLS_IDS = Object.keys(P);
