// Topic 11: the Bass model for new products.
import { n, s, p, ps } from '../../core.js';
import { K, S, B, choose, pick, quiz, topic, chart, firm } from '../kit.js';

const sales = (P, Q, m, T) => { const out = []; let N = 0; for (let t = 1; t <= T; t++) { const x = (P + (Q * N) / m) * (m - N); N += x; out.push([t, x]); } return out; };
const curve = sales(0.03, 0.4, 100, 15);
const recap = `
<h3>How does a new product spread?</h3>
<div class="formulas">
  <div>Most new products start slowly, then grow fast, reach a <b>peak</b>, and slow down again when almost everybody has one. The <b>Bass model</b> describes this with only three numbers.</div>
  <div><b>Innovators</b> buy because of ads or curiosity. <b>Imitators</b> buy because others already have it and talk about it. This is called <b>word of mouth</b>.</div>
</div>
${chart({ series: [{ pts: curve, c: 'sage' }], marks: [[...curve.reduce((a, b) => (b[1] > a[1] ? b : a)), 'peak', 0, 22, 'middle']], x: 'year', y: 'new buyers' })}
<h3>The three numbers</h3>
<div class="formulas">
  <div><b>m</b> = market size: how many people will buy one day, in total.<br><b>p</b> = innovation: often about 0.01 to 0.03.<br><b>q</b> = imitation, or word of mouth: often about 0.3 to 0.5.</div>
</div>
<h3>The formula</h3>
<div class="formulas">
  <div class="fx">New buyers = ( p + q × N ÷ m ) × ( m − N )</div>
  <div>N = everybody who had bought <b>before</b> this year. m − N = the people who are left. N ÷ m = the share who already have it: the larger it is, the more people talk about it.</div>
  <div>The first bracket is a chance: how likely it is that a person who does not have the product yet buys it this year. The second bracket is the number of these people. Chance × people = new buyers. In year 1 nobody has it yet, so N = 0 and only the innovators buy: p × m.</div>
  <div>Example: m = 1,000, p = 0.03, q = 0.4. Year 1: 0.03 × 1,000 = <b>30</b>. Year 2: (0.03 + 0.4 × 30 ÷ 1,000) × 970 = <b>40.7</b>. Now N = 70.7, and so on.</div>
  <div>After the peak there are fewer and fewer people left who do not have it (m − N gets small). So the sales fall, although word of mouth is strong.</div>
  <div>A high p (many ads) gives a strong start. A p near 0 with a high q gives a very slow start and later a sudden boom. If p is larger than q, there is no peak later: the sales fall from the start.</div>
</div>
<h3>When is the peak?</h3>
<div class="formulas">
  <div class="fx">Peak time = ln(q ÷ p) ÷ (p + q)</div>
  <div class="fx">New buyers per year at the peak = m × (p + q)² ÷ (4 × q)</div>
  <div>ln is <code>LN</code> in Excel. Example with the same numbers: ln(0.4 ÷ 0.03) ÷ (0.03 + 0.4) = 2.59 ÷ 0.43 = <b>6 years</b>. At the peak: 1,000 × 0.43² ÷ (4 × 0.4) = <b>116</b> new buyers per year.</div>
  <div>These formulas see time as flowing without steps. The table by years moves in steps: each year only counts the word of mouth of the years <b>before</b>. So in the table the peak comes later, often by one or two years. In this example the table has its peak in year 8, with 115 new buyers. So the height is nearly the same. Use the formula for a quick answer, and the table to plan single years.</div>
</div>
<h3>Where do p, q and m come from?</h3>
<div class="formulas">
  <div><b>With sales data:</b> guess three numbers and work out the model sales of each year. The <b>error</b> of a year = real sales − model sales. Square the errors, so that plus and minus errors cannot cancel out, and add them up. A small sum means that the model is close to the real sales. So let Solver (method GRG Nonlinear, for smooth curves) change p, q and m until this sum is as small as possible.<br><b>Without data:</b> borrow p and q from a similar older product, and estimate m with a survey.</div>
</div>
<h3>Is a launch worth it?</h3>
<div class="formulas">
  <div>The <b>margin</b> is what is left of the price after the cost of the unit. New buyers × margin = the money each year brings.</div>
  <div>Money that comes later is worth less today, because money you have today can earn interest. At 8%, 100 today grows to 108 in one year. So 108 in one year is worth 108 ÷ 1.08 = 100 today. For two years, divide by 1.08 twice.</div>
  <div class="fx">Value today (present value) = money in year t ÷ (1 + rate)<sup>t</sup></div>
  <div class="fx">NPV = all present values added − launch cost</div>
  <div>NPV above 0: the launch pays off. NPV below 0: it does not earn back its cost in these years.</div>
</div>
<p class="tip">Early data tell you little about m. Before the peak, very different market sizes fit almost equally well. Always show a low, a middle and a high case.</p>`;

// The Bass formula is a parabola in N: new = pm + (q - p) N - (q / m) N². So the least-squares fit can be worked out
// directly, and it is the same point that Solver finds.
function fitBass(x) {
  let N = 0; const rows = x.map((y) => { const k = [1, N, N * N, y]; N += y; return k; });
  const A = [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => rows.reduce((t, k) => t + k[i] * k[j], 0)));
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) if (k !== i) { const z = A[k][i] / A[i][i]; A[k] = A[k].map((v, j) => v - z * A[i][j]); }
  const [a, b, c] = A.map((k, i) => k[3] / k[i]), m = (-b - Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * c);
  return [a / m, a / m + b, m];
}
const PROD = ['a home battery', 'an air fryer', 'smart glasses', 'a cargo bike', 'a robot lawn mower', 'an e-reader'];
const par = (r) => ({ P: r.step(0.008, 0.035, 0.001), Q: r.step(0.28, 0.55, 0.01), m: r.step(40, 400, 10) * 1000 });

const first = {
  id: 'bass-table', title: 'Forecast the first four years', ch: 'The model',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P, Q, m } = par(r), T = 4;
    return {
      text: `<p>${f} launches ${g}. It expects a market of ${n(m, 0)} buyers in total. From a similar product it takes p = ${P} and q = ${Q}.</p><p>Use the Bass model. How many new buyers come in year 1, in year 2 and in year 4? How many buyers are there in total after four years?</p><p>(The small table with the years on the sheet is only a place for your own notes. You can leave it empty.)</p>`,
      how: 'Work year by year, because each year needs the total of the years before. New buyers = (p + q × N ÷ m) × (m − N), where N is everybody who bought in the years <b>before</b>. In year 1, N is 0.',
      vars: `m = ${n(m, 0)} · p = ${P} · q = ${Q} · N starts at 0`,
      data: [['Market size m', K('m', m)], ['Innovation p', K('P', P)], ['Imitation q', K('Q', Q)], ['Year', 'New buyers', 'Total so far'], [0, 0, K('N.0', 0)], ...Array.from({ length: T }, (_, i) => [K(`y.${i + 1}`, i + 1)])],
      steps: Array.from({ length: T }, (_, i) => i + 1).flatMap((t) => [
        S(`n${t}`, `New buyers in year ${t}`, t === 1 ? '({P}+{Q}*0/{m})*({m}-0)' : `({P}+{Q}*{N${t - 1}}/{m})*({m}-{N${t - 1}})`, t === 1 ? 'nobody has it yet, so N is 0 and only the innovators buy' : `the Bass formula. N is the total after year ${t - 1}`, 'n2'),
        S(`N${t}`, `Total after year ${t}`, t === 1 ? '{n1}' : `{N${t - 1}}+{n${t}}`, 'old total plus the new buyers', 'n2')]),
      answers: [{ label: 'New buyers in year 1', of: 'n1' }, { label: 'New buyers in year 2', of: 'n2', how: 'Now N is the number of buyers from year 1. They tell others about it, so q starts to work.' }, { label: 'New buyers in year 4', of: 'n4', how: 'Do year 3 first. In every year, use the total of all years before.' }, { label: 'Total buyers after four years', of: 'N4', how: 'Add the new buyers of all four years.' }],
      slips: [
        { at: 'n2', wrong: '({P}+{Q}*{N1}/{m})*{m}', why: 'You forgot that the buyers from year 1 are not in the market any more.', fix: 'Multiply by m − N, not by m.' },
        { at: 'n2', wrong: '({P}+{Q}*{N1})*({m}-{N1})', why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'n2', wrong: '{P}*({m}-{N1})', why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'n4', wrong: '({P}+{Q}*{n3}/{m})*({m}-{n3})', why: 'You used only the buyers of year 3.', fix: 'N is the total of <b>all</b> years before: year 1 + 2 + 3.' },
        { at: 'N4', wrong: '{n4}', why: 'These are only the new buyers of year 4.', fix: 'Add all four years.' },
      ],
      meaning: (v) => { const n5 = (P + (Q * v('N4')) / m) * (m - v('N4')); return `The firm should plan for ${n(v('n1'), 0)} buyers in year 1 and ${n(v('n4'), 0)} in year 4. After four years, ${p(v('N4') / m, 0)} of the market has the product. ${n5 > v('n4') ? 'Next year the sales still grow, because more owners means more word of mouth.' : 'Next year the sales stop growing, because fewer people are left who do not have it.'}`; },
    };
  },
};

const peak = {
  id: 'bass-peak', title: 'When is the peak, and how high?', ch: 'The model',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P, Q, m } = par(r), cap = Math.round(((m * (P + Q) ** 2) / (4 * Q)) * r.pick([0.7, 0.85, 1.15, 1.3]) / 100) * 100;
    return {
      text: `<p>${f} sells ${g}. The Bass model has p = ${P}, q = ${Q} and m = ${n(m, 0)}. The factory can make ${n(cap, 0)} a year.</p><p>After how many years do the sales reach the peak? How many are sold per year at the peak? Is the factory large enough for the peak? If strong ads <b>double p</b>, when is the peak then?</p>`,
      how: 'Use the two peak formulas of the lesson. Peak time = ln(q ÷ p) ÷ (p + q). Sales per year at the peak = m × (p + q)² ÷ (4 × q). More ads bring more innovators, so p goes up. Then put the new p into the first formula again.',
      vars: `p = ${P} · q = ${Q} · m = ${n(m, 0)} · factory = ${n(cap, 0)} a year`,
      data: [['Market size m', K('m', m)], ['Innovation p', K('P', P)], ['Imitation q', K('Q', Q)], ['Factory per year', K('cap', cap)]],
      steps: [S('t', 'Peak time in years', 'LN({Q}/{P})/({P}+{Q})', 'ln(q ÷ p) divided by p + q', 'n2'), S('h', 'Sales per year at the peak', '{m}*({P}+{Q})^2/(4*{Q})', 'm × (p + q)² ÷ (4 × q)', 'n2'), S('P2', 'p with strong ads', '2*{P}', 'twice the old p', 'num'), S('t2', 'New peak time', 'LN({Q}/{P2})/({P2}+{Q})', 'the same formula with the new p', 'n2')],
      answers: [{ label: 'Peak time (years)', of: 't' }, { label: 'Sales per year at the peak', of: 'h', how: 'Use m × (p + q)² ÷ (4 × q). In Excel, put brackets around 4 × q.' }, { label: 'Peak time with strong ads (years)', of: 't2', how: 'Double p and use the peak-time formula again. p appears twice in it.' },
        { kind: 'choice', make: (v) => { const y = cap >= v('h'); return choose('Is the factory large enough for the peak?', [['Yes', y ? 'It can make more than the peak sales.' : 'The peak is higher than what the factory can make.'], ['No', y ? 'The peak stays below what the factory can make.' : 'The peak is higher. The firm must build stock early or find a partner.']], y ? 0 : 1, { how: 'Compare two numbers: what the factory can make per year, and the sales per year at the peak.' }); } }],
      slips: [
        { at: 't', wrong: 'LN({P}/{Q})/({P}+{Q})', why: 'You put p on top. The result is negative.', fix: 'Use ln(q ÷ p).' },
        { at: 't', wrong: 'LOG({Q}/{P})/({P}+{Q})', why: 'You used LOG, the logarithm with base 10.', fix: 'Use LN, the natural logarithm.' },
        { at: 'h', wrong: '{m}*({P}+{Q})/(4*{Q})', why: 'You forgot the square.', fix: 'Use (p + q)².' },
        { at: 'h', wrong: '{m}*({P}+{Q})^2/4*{Q}', why: 'You divided by 4 and then multiplied by q.', fix: 'Put brackets around the bottom: / (4*q).' },
        { at: 't2', wrong: 'LN({Q}/{P2})/({P}+{Q})', why: 'You changed p in only one place.', fix: 'p appears twice. Use the new p in both.' },
        { at: 't2', wrong: '{t}/2', why: 'You halved the time.', fix: 'Double p does not mean half the time. Use the formula again.' },
      ],
      check: (v) => v('t') > 2,
      meaning: (v) => `The sales are highest after about ${s(v('t'), 1)} years, with ${n(v('h'), 0)} a year. The factory can make ${n(cap, 0)} a year, so it is ${cap >= v('h') ? 'large enough' : 'too small. The firm must build stock early or find a partner'}. Doubling p brings the peak forward by about ${s(v('t') - v('t2'), 1)} ${s(v('t') - v('t2'), 1) === '1' ? 'year' : 'years'}. The market size m stays the same: the ads make people buy earlier, but not more people buy in the end. (In a table by years, the peak comes a little later than in the formula, but it is nearly as high.)`,
    };
  },
};

const fitB = {
  id: 'bass-fit', title: 'Fit the Bass model to sales (Solver)', ch: 'Fit and forecast',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P, Q } = par(r), m = r.step(200, 900, 50), T = 9, x = sales(P, Q, m, T).map((q) => +(q[1] * (1 + (r.next() - 0.5) * 0.08)).toFixed(1)), start = Math.round((x.reduce((a, b) => a + b, 0) * 1.5) / 10) * 10;
    return {
      text: `<p>${f} has sold ${g} for ${T} years. The sales are on the sheet (in 1,000 units). Fit the Bass model: find the p, q and m that make the sum of the squared errors as small as possible. Then forecast the sales in year ${T + 1}.</p>`,
      how: 'Put three guesses for p, q and m in cells. For each year, work out three columns: the real total before this year (N), the model sales with the Bass formula, and the squared error (real sales − model sales)². Let Solver make the sum of the squared errors as small as possible by changing the three guesses.',
      vars: `Sales in column B · start with p = 0.02, q = 0.35 and m = ${start}`,
      data: [['p', K('x.1', 0.02)], ['q', K('x.2', 0.35)], ['m', K('x.3', start)], ['Year', 'Sales'], ...x.map((v, i) => [i + 1, K(`s.${i + 1}`, v)])],
      along: 's',
      steps: [
        B('N', T, 'Total before this year', (i) => (i === 1 ? `SUM({$s.1}:{s.1})-{s.1}` : `SUM({$s.1}:{s.${i}})-{s.${i}}`), 'all sales up to this year, minus this year itself', 'n2'),
        B('F', T, 'Model sales', (i) => `({$x.1}+{$x.2}*{N.${i}}/{$x.3})*({$x.3}-{N.${i}})`, 'the Bass formula with your three numbers', 'n2'),
        B('E', T, 'Squared error', (i) => `({s.${i}}-{F.${i}})^2`, 'real sales minus model sales, squared, so that plus and minus errors cannot cancel out', 'n2'),
        S('z', 'Sum of squared errors', 'SUM({E})', 'how far the model is from the real sales in total. Solver makes this as small as possible', 'n2'), S('Nt', `Total after year ${T}`, 'SUM({s})', 'everything sold so far', 'n2'),
        S('fc', `Forecast for year ${T + 1}`, '({x.1}+{x.2}*{Nt}/{x.3})*({x.3}-{Nt})', 'the Bass formula once more, with the total of all years so far as N', 'n2'),
      ],
      solver: { goal: 'z', max: false, vars: 'x', names: ['p', 'q', 'm'], rules: [], method: 'grg', at: fitBass(x) },
      check: (v, q) => q.x.every(isFinite) && q.x[0] > 0.003 && q.x[1] > 0.15 && q.x[2] < 2.5 * m && q.x[2] > v('Nt'),
      answers: [{ label: 'p', of: 'x.1', dp: 4 }, { label: 'q', of: 'x.2', dp: 3 }, { label: 'm (1,000 units)', of: 'x.3' }, { label: `Forecast for year ${T + 1} (1,000 units)`, of: 'fc', how: 'Use the Bass formula once more. Now N is the total of all years so far.' }],
      slips: [{ at: 'fc', wrong: '({x.1}+{x.2}*{N.9}/{x.3})*({x.3}-{N.9})', why: 'You used the total before year 9. That gives year 9 again.', fix: 'Add the sales of year 9 too.' }],
      meaning: (v) => `The model says that ${n(v('x.3'), 0)} thousand people will buy one day (m). So far ${n(v('Nt'), 0)} thousand have bought. This is ${p(v('Nt') / v('x.3'), 0)} of them. For year ${T + 1} the firm can expect about ${s(v('fc'), 1)} thousand. Compare this with the model sales of year ${T} (${s(v(`F.${T}`), 1)}): ${v('fc') < v(`F.${T}`) ? 'the model sales go down now, so the peak is over. This is not the time for a bigger factory.' : 'the model sales still go up, so the peak is not over yet.'}`,
    };
  },
};

const next = {
  id: 'bass-forecast', title: 'Forecast the next two years', ch: 'Fit and forecast',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P, Q } = par(r), m = r.step(100, 400, 10) * 1000, N = Math.round((m * r.step(0.1, 0.4, 0.02)) / 100) * 100, m2 = Math.round(m * 1.4 / 1000) * 1000;
    return {
      text: `<p>So far, ${n(N, 0)} people have bought ${g} from ${f}. The fitted numbers are p = ${P}, q = ${Q} and m = ${n(m, 0)}.</p><p>Forecast the new buyers of the next two years. The boss says that the market may be larger: m = ${n(m2, 0)}. What is the forecast for next year then?</p>`,
      how: 'Next year: use the Bass formula with N = the buyers so far. For the year after that, first add the new buyers to N. For the larger market, change m in both places of the formula.',
      vars: `N = ${n(N, 0)} · p = ${P} · q = ${Q} · m = ${n(m, 0)} or ${n(m2, 0)}`,
      data: [['Buyers so far', K('N', N)], ['p', K('P', P)], ['q', K('Q', Q)], ['m', K('m', m)], ['Larger m', K('M', m2)]],
      steps: [S('a', 'New buyers next year', '({P}+{Q}*{N}/{m})*({m}-{N})', 'the Bass formula: chance to buy × people who are left', 'n2'), S('N1', 'Total after next year', '{N}+{a}', 'old total plus new', 'n2'), S('b', 'New buyers in the second year', '({P}+{Q}*{N1}/{m})*({m}-{N1})', 'the same formula with the new total as N', 'n2'), S('c', 'New buyers next year with the larger market', '({P}+{Q}*{N}/{M})*({M}-{N})', 'the Bass formula with the larger m in both places', 'n2')],
      answers: [{ label: 'New buyers next year', of: 'a' }, { label: 'New buyers in the second year', of: 'b', how: 'Add next year’s new buyers to N first. Then use the formula again.' }, { label: 'New buyers next year, larger market', of: 'c', how: 'Put the larger m into both places of the formula.' },
        { ...pick(r, 'Word of mouth gets stronger. Which number goes up?', [['q', 'q is the effect of people who already have the product.'], ['p', 'p is the effect of ads and curiosity.'], ['m', 'm is the size of the market. The same people just buy earlier.'], ['None of them', 'Word of mouth is a part of the model.']], { how: 'Look at the formula. Which number belongs to N ÷ m, the share of people who already have the product and talk about it?' }) }],
      slips: [
        { at: 'a', wrong: '({P}+{Q}*{N}/{m})*{m}', why: 'You let people buy who already have one.', fix: 'Multiply by m − N.' },
        { at: 'b', wrong: '({P}+{Q}*{a}/{m})*({m}-{a})', why: 'You used only the new buyers as N.', fix: 'N is everybody so far: old total + new buyers.' },
        { at: 'c', wrong: '({P}+{Q}*{N}/{m})*({M}-{N})', why: 'You changed m in only one place.', fix: 'm appears twice in the formula.' },
        { at: 'c', wrong: '{a}*{M}/{m}', why: 'You made the forecast larger by the same share as the market.', fix: 'The share of owners gets smaller in a larger market, so word of mouth is weaker. Use the formula again.' },
      ],
      meaning: (v) => `The firm can expect ${n(v('a'), 0)} new buyers next year and ${n(v('b'), 0)} in the year after. If the boss is right about the larger market, next year brings ${n(v('c'), 0)}. So a market that is 40% larger changes next year’s forecast by only ${p(Math.abs(v('c') / v('a') - 1), 0)}. The size of the market matters most in the later years, because in a small market there is soon nobody left to buy. If word of mouth gets stronger, q goes up, and the sales grow faster.`,
    };
  },
};

const value = {
  id: 'bass-value', title: 'Is the launch worth it?', ch: 'Fit and forecast',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P, Q } = par(r), m = r.step(50, 200, 10), k = r.step(200, 600, 50), i = r.step(0.06, 0.14, 0.01), T = 5, tot = sales(P, Q, m, T).reduce((a, [t, x]) => a + (x * k) / (1 + i) ** t, 0), inv = Math.round((tot * r.pick([0.7, 0.85, 1.15, 1.3])) / 100) * 100;
    return {
      text: `<p>${f} thinks about launching ${g}. The market is ${m} thousand buyers, p = ${P} and q = ${Q}. Each buyer takes one unit. Each unit brings a margin of ${k} DKK (what is left of the price after the cost of the unit). The launch costs ${n(inv, 0)} thousand DKK today. The firm looks at the first ${T} years and uses an interest rate of ${ps(i)}.</p><p>How many new buyers come in year 5? What is the present value (the value today) of the margins of all five years? What is the NPV? Should the firm launch, if only these five years count?</p><p>(The small table with the years on the sheet is only a place for your own notes. You can leave it empty.)</p>`,
      how: 'First forecast the new buyers of each year with the Bass model. Then multiply by the margin. Money that comes later is worth less today, because money of today can earn interest. So move each year back to today: divide by (1 + rate)^year. Last, subtract the launch cost.',
      vars: `m = ${m} thousand · p = ${P} · q = ${Q} · margin = ${k} · launch = ${n(inv, 0)} thousand · rate = ${ps(i)}`,
      data: [['m (1,000 buyers)', K('m', m)], ['p', K('P', P)], ['q', K('Q', Q)], ['Margin per unit', K('k', k)], ['Interest rate', K('i', i)], ['Launch cost (1,000 DKK)', K('I', inv)], ['Year', 'Total before'], ...Array.from({ length: T }, (_, j) => [K(`y.${j + 1}`, j + 1), ...(j ? [''] : [K('z0', 0)])])],
      along: 'y',
      steps: [
        ...Array.from({ length: T }, (_, j) => j + 1).flatMap((t) => [S(`n${t}`, `New buyers in year ${t}`, t === 1 ? '{P}*{m}' : `({P}+{Q}*{N${t - 1}}/{m})*({m}-{N${t - 1}})`, t === 1 ? 'nobody has it yet, so only the innovators buy: p times m' : `the Bass formula. N is the total after year ${t - 1}`, 'n2'), ...(t < T ? [S(`N${t}`, `Total after year ${t}`, t === 1 ? '{n1}' : `{N${t - 1}}+{n${t}}`, 'old total plus the new buyers', 'n2')] : [])]),
        S('pv', 'Present value of the margins', `{k}*(${[1, 2, 3, 4, 5].map((t) => `{n${t}}/(1+{i})^${t}`).join('+')})`, 'for each year: buyers times margin, divided by (1 + rate) to the power of the year. Then add the five years. The buyers are in thousands, so the result is in 1,000 DKK', 'n2'), S('npv', 'NPV', '{pv}-{I}', 'present value of the margins minus the launch cost', 'n2'),
      ],
      answers: [{ label: 'New buyers in year 5 (1,000)', of: 'n5', dp: 3 }, { label: 'Present value of the margins (1,000 DKK)', of: 'pv', kind: 'money', how: 'For each year: buyers × margin ÷ (1 + rate)^year. Add the five years.' }, { label: 'NPV (1,000 DKK)', of: 'npv', kind: 'money', how: 'Present value minus the launch cost.' },
        { kind: 'choice', make: (v) => { const y = v('npv') > 0; return choose('Launch, if only these five years count?', [['Yes', y ? 'The NPV is positive.' : 'The NPV is negative: the first five years do not pay back the launch.'], ['No', y ? 'The NPV is positive, so the launch pays off.' : 'The NPV is negative. But look at the years after that before you say a final no.']], y ? 0 : 1, { how: 'Look at the sign of the NPV. Above 0: the launch brings more than it costs. Below 0: it brings less.' }); } }],
      slips: [
        { at: 'pv', wrong: '{k}*({n1}+{n2}+{n3}+{n4}+{n5})', why: 'You added the years without moving them back to today.', fix: 'Divide each year by (1 + rate)^year.' },
        { at: 'npv', wrong: '{pv}+{I}', why: 'You added the launch cost.', fix: 'Subtract it. The firm pays it.' },
      ],
      meaning: (v) => `The margins of the five years are worth ${n(v('pv'), 0)} thousand DKK today. The launch costs ${n(inv, 0)} thousand. ${v('npv') > 0 ? `The NPV is above 0, so yes, launch: the firm earns back its cost and ${n(v('npv'), 0)} thousand more.` : `The NPV is below 0, so no, not if only these five years count: ${n(-v('npv'), 0)} thousand is missing.`} But people will still buy after year 5. Show your reader what happens if you look at eight or ten years instead.`,
    };
  },
};

const bank = [
  ['What does m stand for in the Bass model?', [['Everybody who will buy one day', 'The total market size.'], ['The sales in the first year', 'That is p × m.'], ['The margin per unit', 'The Bass model only counts buyers.'], ['The month of the peak', 'The peak time comes from p and q.']]],
  ['Why do sales fall after the peak?', [['Fewer and fewer people are left who do not have it', 'm − N gets small.'], ['People stop talking about it', 'In the model word of mouth even gets stronger. There is just nobody left to buy.'], ['The price goes up', 'The price is not in this model.'], ['The ads stop', 'p stays the same in all years.']]],
  ['You have no sales data yet. Where do p and q come from?', [['From a similar product in the past', 'Then test a low, a middle and a high case.'], ['From Solver', 'Solver needs data to fit.'], ['They are always 0.03 and 0.38', 'These are averages. Your product can be very different.'], ['You cannot use the model then', 'You can, with care.']]],
  ['In year 1, who buys?', [['Only the innovators', 'Nobody has it yet, so there is no word of mouth.'], ['Only the imitators', 'They need somebody to copy.'], ['Half of the market', 'The first year is p × m, often 1 to 3% of the market.'], ['Nobody', 'p is above 0, so some people buy.']]],
  ['p is almost 0 and q is high. How do the sales look?', [['A very slow start, then a sudden boom', 'It needs time until enough people talk about it.'], ['High from the first day', 'That needs a high p.'], ['The same every year', 'Then nobody would copy others.'], ['They fall from the start', 'This happens when p is larger than q.']]],
  ['You fit the model with only three early years. What is the problem?', [['The market size m is very uncertain', 'Before the peak, small and large markets look alike.'], ['Solver does not work with three rows', 'It works, but the answer is shaky.'], ['p cannot be found', 'p is the number early data show best.'], ['There is no problem', 'Three numbers from three data points is a lot to ask.']]],
];

export default topic(11, 'New products: the Bass model', 'Innovators · imitators · peak · fit with Solver', recap, [first, peak, fitB, next, value, quiz('quiz-bass', 'Quick quiz: new products', bank)]);
