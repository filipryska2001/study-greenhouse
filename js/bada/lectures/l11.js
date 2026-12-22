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

// for the slips: the same wrong Bass formula in every year from year 2 on; f gets the total before the year
const yrs = (T, f) => Object.fromEntries(Array.from({ length: T - 1 }, (_, i) => [`n${i + 2}`, f(`{N${i + 1}}`, i + 2)]));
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
      more: (at, fill) => { // another layout: innovators and imitators in their own columns
        const ts = [1, 2, 3, 4], N = (t) => (t === 1 ? '{N.0}' : `{N${t - 1}}`), col = (C, f, a = 1) => Object.fromEntries(ts.filter((t) => t >= a).map((t) => [`${C}${t}`, fill(f(N(t), t))]));
        return [{ alt: { ...col('F', (x) => `{P}*({m}-${x})`), ...col('G', (x) => `{Q}*${x}/{m}*({m}-${x})`), ...Object.fromEntries(ts.map((t) => [at[`n${t}`], `=F${t}+G${t}`])) },
          names: Object.fromEntries(ts.flatMap((t) => [[`F${t}`, `Innovators in year ${t}: p times the people who are left`], [`G${t}`, `Imitators in year ${t}: q times the share who have it, times the people who are left`]])),
          lib: [
            { id: 'G-m', step: 'G2', over: col('G', (x) => `{Q}*${x}`), why: 'The imitators come only from the people who are left. You did not take off those who already bought one.', fix: 'Multiply q × N ÷ m by m − N.' },
            { id: 'G-share', step: 'G2', over: col('G', (x) => `{Q}*${x}*({m}-${x})`), why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
            { id: 'G-new', step: 'G3', over: col('G', (x, t) => `{Q}*{n${t - 1}}/{m}*({m}-{n${t - 1}})`, 3), why: 'You used only the new buyers of the year before. Everybody who has the product tells others about it.', fix: 'Use the total of all years before.' },
          ] }];
      },
      answers: [{ label: 'New buyers in year 1', of: 'n1' }, { label: 'New buyers in year 2', of: 'n2', how: 'Now N is the number of buyers from year 1. They tell others about it, so q starts to work.' }, { label: 'New buyers in year 4', of: 'n4', how: 'Do year 3 first. In every year, use the total of all years before.' }, { label: 'Total buyers after four years', of: 'N4', how: 'Add the new buyers of all four years.' }],
      slips: [
        { at: 'n2', id: 'all-y', over: yrs(4, (N, t) => `({P}+{Q}*{y.${t - 1}}/{m})*({m}-${N})`), why: 'You put a year number into the word-of-mouth part. What counts is how many people already have the product.', fix: 'Use N ÷ m there, with N = the total of all years before.' },
        { at: 'n2', id: 'all-y1', over: yrs(4, (N, t) => `({P}+{Q}*{y.${t}}/{m})*({m}-${N})`), why: 'You put a year number into the word-of-mouth part. What counts is how many people already have the product.', fix: 'Use N ÷ m there, with N = the total of all years before.' },
        { at: 'n2', id: 'all-m', over: yrs(4, (N) => `({P}+{Q}*${N}/{m})*{m}`), why: 'You multiplied by the whole market. People who already bought one do not buy again.', fix: 'Multiply by m − N, not by m.' },
        { at: 'n2', id: 'all-br', over: yrs(4, (N) => `({P}+{Q}*${N}/{m})*{m}-${N}`), why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'n2', id: 'all-share', over: yrs(4, (N) => `({P}+{Q}*${N})*({m}-${N})`), why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'n2', id: 'all-p', over: yrs(4, (N) => `{P}*({m}-${N})`), why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'n2', id: 'all-q', over: yrs(4, (N) => `{Q}*${N}/{m}*({m}-${N})`), why: 'You left out the innovators. Some people buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'n2', id: 'all-pq', over: yrs(4, (N) => `({P}+{Q})*({m}-${N})`), why: 'You let q work with full strength from the start. Word of mouth depends on how many people already have the product.', fix: 'Multiply q by the share N ÷ m first.' },
        { at: 'n2', id: 'all-br2', over: yrs(4, (N) => `{P}+{Q}*${N}/{m}*({m}-${N})`), why: 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N.' },
        { at: 'n2', id: 'all-sum', over: yrs(4, (N) => `{P}*{m}+{Q}*${N}`), why: 'You did not take off the people who already have one. So both groups of buyers are too large.', fix: 'Multiply p + q × N ÷ m by m − N.' },
        { at: 'n2', id: 'all-left', over: yrs(4, (N) => `({P}+{Q}*${N}/({m}-${N}))*({m}-${N})`), why: 'You divided N by the people who are left. The share of owners is measured against the whole market.', fix: 'Divide N by m.' },
        { at: 'n3', id: 'all-new', over: { n3: '({P}+{Q}*{n2}/{m})*({m}-{n2})', n4: '({P}+{Q}*{n3}/{m})*({m}-{n3})' }, why: 'You used only the new buyers of the year before as N. But the buyers of the earlier years have the product too.', fix: 'N is the total of all years before.' },
        { at: 'n3', id: 'all-new1', over: { n3: '({P}+{Q}*{n2}/{m})*({m}-{N2})', n4: '({P}+{Q}*{n3}/{m})*({m}-{N3})' }, why: 'In the word-of-mouth part you used only the new buyers of the year before. Everybody who has the product tells others about it.', fix: 'Use the total of all years before in both places.' },
        { at: 'n3', id: 'all-new2', over: { n3: '({P}+{Q}*{N2}/{m})*({m}-{n2})', n4: '({P}+{Q}*{N3}/{m})*({m}-{n3})' }, why: 'In the last bracket you took off only the buyers of the year before. Everybody who already bought one is out of the market.', fix: 'Use the total of all years before in both places.' },
        { at: 'n1', wrong: '({P}+{Q})*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n1', wrong: '{Q}*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n4', wrong: '({P}+{Q}*{N2}/{m})*({m}-{N2})', why: 'This is the number for year 3. You used the total after year 2.', fix: 'For year 4 use the total after year 3.' },
        { at: 'N4', wrong: '4*{n4}', why: 'You counted four years like year 4. The early years have fewer buyers.', fix: 'Add the new buyers of each year.' },
        { at: 'N4', wrong: '4*{n1}', why: 'You counted four years like year 1. The later years have more buyers.', fix: 'Add the new buyers of each year.' },
        { at: 'N4', wrong: '{N3}+{N3}+{n4}', why: 'You added the total before year 4 twice.', fix: 'Old total plus the new buyers of year 4.' },
        { at: 'N4', wrong: '{N1}+{N2}+{N3}+{n4}', why: 'You added the totals. They already contain the years before, so these buyers are counted again and again.', fix: 'Add the new buyers of the four years, not the totals.' },
        { at: 'N4', wrong: '{m}-({N3}+{n4})', why: 'These are the people who have not bought yet.', fix: 'Add the new buyers of all four years.' },
        { at: 'N4', wrong: '{N3}', why: 'You stopped after three years.', fix: 'Add the new buyers of year 4 too.' },
        { at: 'n2', wrong: '({P}+{Q}*{N1}/{m})*{m}', id: 'n2-one', why: 'You forgot that the buyers from year 1 are not in the market any more.', fix: 'Multiply by m − N, not by m.' },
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
      more: (at, fill) => [ // another layout: q ÷ p and p + q in their own cells
        { alt: { H1: fill('{Q}/{P}'), H2: fill('{P}+{Q}'), [at.t]: '=LN(H1)/H2', [at.h]: fill('{m}*H2^2/(4*{Q})'), H3: fill('{P2}+{Q}'), [at.t2]: fill('LN({Q}/{P2})/H3') },
          names: { H1: 'q divided by p', H2: 'p plus q', H3: 'New p plus q' },
          lib: [
            { id: 'h1turn', step: 'H1', wrong: fill('{P}/{Q}'), why: 'You put p on top. Then the logarithm is negative.', fix: 'Divide q by p.' },
            { id: 'h2diff', step: 'H2', wrong: fill('{Q}-{P}'), why: 'You subtracted. The formula needs p plus q.', fix: 'Add p and q.' },
            { id: 'h3old', step: 'H3', wrong: fill('{P}+{Q}'), why: 'You used the old p here.', fix: 'Use the doubled p in both places.' },
            { id: 'h3two', step: 'H3', wrong: fill('2*({P}+{Q})'), why: 'You doubled the whole sum. The ads double only p.', fix: 'Add the doubled p and the old q.' },
            { id: 'h3three', step: 'H3', wrong: fill('3*{P}+{Q}'), why: 'You added the doubled p on top of the old p.', fix: 'The doubled p takes the place of the old one.' },
          ] },
      ],
      answers: [{ label: 'Peak time (years)', of: 't' }, { label: 'Sales per year at the peak', of: 'h' }, { label: 'Peak time with strong ads (years)', of: 't2', how: 'Double p and use the peak-time formula again. p appears twice in it.' },
        { kind: 'choice', make: (v) => { const y = cap >= v('h'); return choose('Is the factory large enough for the peak?', [['Yes', y ? 'It can make more than the peak sales.' : 'The peak is higher than what the factory can make.'], ['No', y ? 'The peak stays below what the factory can make.' : 'The peak is higher. The firm must build stock early or find a partner.']], y ? 0 : 1); } }],
      slips: [
        { at: 't', wrong: 'LN({Q}/{P})/{Q}', why: 'You divided by q only.', fix: 'Divide by p + q.' },
        { at: 't', wrong: 'LN({Q}/{P})/{P}', why: 'You divided by p only.', fix: 'Divide by p + q.' },
        { at: 't', wrong: 'LN({Q}/{P})/({Q}-{P})', why: 'You divided by q minus p.', fix: 'Divide by p + q.' },
        { at: 't', wrong: 'LN({Q}/{P})*({P}+{Q})', why: 'You multiplied by p + q.', fix: 'Divide by p + q.' },
        { at: 't', wrong: 'LN({Q}/{P})/{P}+{Q}', why: 'Brackets. You divided only by p and then added q.', fix: 'Put p + q in brackets.' },
        { at: 't', wrong: '{Q}/{P}/({P}+{Q})', why: 'You forgot the logarithm.', fix: 'Take LN of q ÷ p first.' },
        { at: 't', wrong: 'LN({Q}-{P})/({P}+{Q})', why: 'You subtracted p inside the logarithm.', fix: 'Divide inside the logarithm: q ÷ p.' },
        { at: 't', wrong: 'LN({Q})/LN({P})/({P}+{Q})', why: 'You divided two logarithms. The logarithm must be taken of the ratio q ÷ p.', fix: 'Use LN(q ÷ p).' },
        { at: 'h', wrong: '{m}/2/{t}', why: 'You divided half of the market by the years until the peak. That is an average per year before the peak, not the highest sales in one year.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}/{t}', why: 'You divided the market by the years until the peak. That is not the highest sales in one year.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{cap}*({P}+{Q})^2/(4*{Q})', why: 'You used what the factory can make as the size of the market.', fix: 'Use the market size m. The factory comes in only at the end, to compare.' },
        { at: 'h', wrong: '{m}*({P}^2+{Q}^2)/(4*{Q})', why: 'You squared p and q one by one. First add them, then square the sum.', fix: 'Use (p + q)².' },
        { at: 'h', wrong: '{m}*({P}+{Q})^2/4/{P}', why: 'You divided by 4 × p.', fix: 'Divide by 4 × q.' },
        { at: 'h', wrong: '{m}*({P}+{Q})^2/4', why: 'You forgot to divide by q.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}*({P}+{Q})^2/{Q}', why: 'You forgot the 4 below the line.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}*({P}+{Q})^2/(2*{Q})', why: 'You divided by 2 × q. It must be 4 × q.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}*({P}+{Q})/2', why: 'You did not square p + q, and you did not divide by 4 × q.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}*{Q}/4', why: 'You left out p.', fix: 'Use (p + q)² on top.' },
        { at: 'h', wrong: '({P}+{Q}*{t}/{m})*({m}-{t})', why: 'You put the peak time into the Bass formula as if it were a number of buyers.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'P2', wrong: '{P}^2', why: 'You squared p. Double means times 2.', fix: 'Multiply p by 2.' },
        { at: 'P2', wrong: '{P}+2', why: 'You added 2 to p. Double means times 2.', fix: 'Multiply p by 2.' },
        { at: 'P2', wrong: '{P}/2', why: 'You halved p. Strong ads make it larger.', fix: 'Multiply p by 2.' },
        { at: 't2', wrong: 'LN({Q}/{P2})/{Q}', why: 'You divided by q only.', fix: 'Divide by p + q.' },
        { at: 't2', wrong: 'LN({Q}/{P2})/{P2}', why: 'You divided by p only.', fix: 'Divide by p + q.' },
        { at: 't2', wrong: 'LN({Q}/{P2})/({Q}-{P2})', why: 'You divided by q minus p.', fix: 'Divide by p + q.' },
        { at: 't2', wrong: 'LN({Q}/{P2})*({P2}+{Q})', why: 'You multiplied by p + q.', fix: 'Divide by p + q.' },
        { at: 't2', wrong: 'LN({Q}/{P2})/{P2}+{Q}', why: 'Brackets. You divided only by p and then added q.', fix: 'Put p + q in brackets.' },
        { at: 't2', wrong: '{Q}/{P2}/({P2}+{Q})', why: 'You forgot the logarithm.', fix: 'Take LN of q ÷ p first.' },
        { at: 't2', wrong: 'LN({Q}-{P2})/({P2}+{Q})', why: 'You subtracted p inside the logarithm.', fix: 'Divide inside the logarithm: q ÷ p.' },
        { at: 't2', wrong: 'LN({Q})/LN({P2})/({P2}+{Q})', why: 'You divided two logarithms. The logarithm must be taken of the ratio q ÷ p.', fix: 'Use LN(q ÷ p).' },
        { at: 't2', wrong: 'LN({Q}/{P})/({P2}+{Q})', why: 'You changed p only below the line.', fix: 'p appears twice. Use the new p in both.' },
        { at: 't2', wrong: 'LN({P2}/{Q})/({P2}+{Q})', why: 'You put p on top. The result is negative.', fix: 'Use ln(q ÷ new p).' },
        { at: 't2', wrong: 'LOG({Q}/{P2})/({P2}+{Q})', why: 'You used LOG, the logarithm with base 10.', fix: 'Use LN, the natural logarithm.' },
        { at: 't2', wrong: 'LN(2*{Q}/{P})/({P}+2*{Q})', why: 'You doubled q. The ads make p larger, not q.', fix: 'Double p and use the peak-time formula again.' },
        { at: 't2', wrong: '{t}*2', why: 'You doubled the time. But with more innovators the sales start faster, so the peak comes earlier.', fix: 'Double p and use the formula again.' },
        { at: 't', wrong: 'LN({P}/{Q})/({P}+{Q})', why: 'You put p on top. The result is negative.', fix: 'Use ln(q ÷ p).' },
        { at: 't', wrong: 'LOG({Q}/{P})/({P}+{Q})', why: 'You used LOG, the logarithm with base 10.', fix: 'Use LN, the natural logarithm.' },
        { at: 'h', wrong: '{m}*({P}+{Q})/(4*{Q})', why: 'You forgot the square.', fix: 'Use (p + q)².' },
        { at: 'h', wrong: '{m}*({P}+{Q})^2/4*{Q}', why: 'You divided by 4 and then multiplied by q.', fix: 'Put brackets around the bottom: / (4*q).' },
        { at: 't2', wrong: 'LN({Q}/{P2})/({P}+{Q})', why: 'You changed p in only one place.', fix: 'p appears twice. Use the new p in both.' },
        { at: 't2', wrong: '{t}/2', why: 'This is half of the first peak time. But a doubled p does not mean half the time.', fix: 'Double only p and use the formula again.' },
        { at: 't', wrong: 'LN({Q}/{P})', why: 'You forgot to divide by p + q.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 'h', wrong: '({P}+{Q})^2/(4*{Q})', why: 'You forgot the market size. This is only the share of the market that buys in the peak year.', fix: 'Multiply by m.' },
        { at: 't2', wrong: 'LN({Q}/{P2})', why: 'You forgot to divide by p + q.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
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
      solver: { traps: [
        { fixed: { 2: +x.reduce((a, b) => a + b, 0).toFixed(6) }, why: 'You used everything sold so far as the market size m, and Solver changed only p and q. Then nobody is left to buy in the next year.', fix: 'Let Solver change all three cells: p, q and m.' },
        { over: { N: (i) => `SUM({$s.1}:{s.${i}})` }, why: 'The total before a year already includes the sales of the year itself.', fix: 'Take off the sales of the year itself. Before year 1 the total is 0.' },
      ], goal: 'z', max: false, vars: 'x', names: ['p', 'q', 'm'], rules: [], method: 'grg', at: fitBass(x) },
      check: (v, q) => q.x.every(isFinite) && q.x[0] > 0.003 && q.x[1] > 0.15 && q.x[2] < 2.5 * m && q.x[2] > v('Nt'),
      answers: [{ label: 'p', of: 'x.1', dp: 4 }, { label: 'q', of: 'x.2', dp: 3 }, { label: 'm (1,000 units)', of: 'x.3' }, { label: `Forecast for year ${T + 1} (1,000 units)`, of: 'fc', how: 'Use the Bass formula once more. Now N is the total of all years so far.' }],
      slips: [
        { at: 'N', wrong: (i) => `SUM({$s.1}:{s.${i}})`, why: 'Your total already includes the sales of the year itself. The formula needs the people who had the product before this year.', fix: 'Take off the sales of the year itself. Before year 1 the total is 0.' },
        { at: 'N', wrong: (i) => (i === 1 ? `{s.1}-{s.1}` : `{s.${i - 1}}`), why: 'You used only the sales of the year before. Everybody who bought earlier has the product too.', fix: 'Add up all years before.' },
        { at: 'F', wrong: (i) => `({$x.1}+{$x.2}*{N.${i}}/{$x.3})*{$x.3}`, why: 'You let people buy who already have one.', fix: 'Multiply by m minus the total before the year.' },
        { at: 'F', wrong: (i) => `({$x.1}+{$x.2}*{N.${i}}/{$x.3})*{$x.3}-{N.${i}}`, why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'F', wrong: (i) => `({$x.1}+{$x.2}*{N.${i}})*({$x.3}-{N.${i}})`, why: 'You forgot to divide the total by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'F', wrong: (i) => `{$x.2}*{N.${i}}/{$x.3}*({$x.3}-{N.${i}})`, why: 'You left out p, the people who buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'F', wrong: (i) => `{$x.1}*({$x.3}-{N.${i}})`, why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'E', wrong: (i) => `{s.${i}}-{F.${i}}`, why: 'You did not square the errors. Then errors above and below the line cancel each other out.', fix: 'Square every error: (real − model)².' },
        { at: 'E', wrong: (i) => `ABS({s.${i}}-{F.${i}})`, why: 'You took the size of each error, not its square. The question asks for the squared errors, and they lead to other numbers.', fix: 'Square every error: (real − model)².' },
        { at: 'E', wrong: (i) => `{s.${i}}^2-{F.${i}}^2`, why: 'You squared the two numbers first and then subtracted. The error itself must be squared.', fix: 'Subtract first, then square: (real − model)².' },
        { at: 'E', wrong: (i) => `(({s.${i}}-{F.${i}})/{s.${i}})^2`, why: 'You used the errors in percent of the sales. Then small years count as much as large ones.', fix: 'Use (real − model)² without dividing.' },
        { at: 'z', wrong: 'SUM({E.1}:{E.8})', why: 'You left year 9 out of the sum.', fix: 'Add the squared errors of all years.' },
        { at: 'z', wrong: 'SUM({E.2}:{E.9})', why: 'You left year 1 out of the sum.', fix: 'Add the squared errors of all years.' },
        { at: 'Nt', wrong: 'SUM({s.1}:{s.8})', why: 'You left out the sales of year 9.', fix: 'Add all nine years.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{Nt}/{x.3})*{x.3}', why: 'You let people buy who already have one.', fix: 'Multiply by m minus everything sold so far.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{Nt}/{x.3})*{x.3}-{Nt}', why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{Nt})*({x.3}-{Nt})', why: 'You forgot to divide the total by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{s.9}/{x.3})*({x.3}-{s.9})', why: 'You used only the sales of year 9 as N.', fix: 'N is the total of all nine years.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{s.9}/{x.3})*({x.3}-{Nt})', why: 'In the word-of-mouth part you used only the sales of year 9. Everybody who has the product tells others about it.', fix: 'Use the total of all nine years in both places.' },
        { at: 'fc', wrong: '{x.1}*({x.3}-{Nt})', why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'fc', wrong: '{x.2}*{Nt}/{x.3}*({x.3}-{Nt})', why: 'You left out p, the people who buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'fc', wrong: '{s.9}+({s.9}-{s.8})', why: 'You continued the last step in a straight line. In the Bass model the sales do not grow by the same amount each year.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{s.9}*{s.9}/{s.8}', why: 'You repeated the last growth rate. In the Bass model the growth changes from year to year.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: 'AVERAGE({s})', why: 'This is the average of the nine years.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{N.9}/{x.3})*({x.3}-{N.9})', why: 'You used the total before year 9. That gives year 9 again.', fix: 'Add the sales of year 9 too.' },
        { at: 'fc', wrong: '{x.3}-{Nt}', why: 'These are all people who are left. They do not all buy in the next year.', fix: 'Multiply by p + q × N ÷ m.' },
      ],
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
      more: (at, fill) => [ // another layout: share of owners and people who are left in their own cells
        { alt: { H1: fill('{N}/{m}'), H2: fill('{m}-{N}'), [at.a]: fill('({P}+{Q}*H1)*H2'), H3: fill('{N1}/{m}'), H4: fill('{m}-{N1}'), [at.b]: fill('({P}+{Q}*H3)*H4'), H5: fill('{N}/{M}'), H6: fill('{M}-{N}'), [at.c]: fill('({P}+{Q}*H5)*H6') },
          names: { H1: 'Share of the market that already has one', H2: 'People who have not bought yet', H3: 'Share after next year', H4: 'People who are left after next year', H5: 'Share in the larger market', H6: 'People who are left in the larger market' },
          lib: [
            { id: 'h1left', step: 'H1', wrong: fill('{N}/({m}-{N})'), why: 'You divided by the people who are left. The share is measured against the whole market.', fix: 'Divide N by m.' },
            { id: 'h1turn', step: 'H1', wrong: fill('{m}/{N}'), why: 'You divided the wrong way round. A share is never above 1.', fix: 'Divide N by m.' },
            { id: 'h3old', step: 'H3', wrong: fill('{N}/{m}'), why: 'You used the old total. After next year more people have the product.', fix: 'Add the new buyers of next year first.' },
            { id: 'h3new', step: 'H3', wrong: fill('{a}/{m}'), why: 'You used only the buyers of next year. N is everybody who has the product.', fix: 'Use old total plus new buyers.' },
            { id: 'h4old', step: 'H4', wrong: fill('{m}-{N}'), why: 'You took off only the old buyers. Those who buy next year are out of the market too.', fix: 'Subtract the new total.' },
            { id: 'h4new', step: 'H4', wrong: fill('{m}-{a}'), why: 'You took off only the buyers of next year.', fix: 'Subtract the new total: old buyers plus new buyers.' },
          ] },
      ],
      answers: [{ label: 'New buyers next year', of: 'a' }, { label: 'New buyers in the second year', of: 'b', how: 'Add next year’s new buyers to N first. Then use the formula again.' }, { label: 'New buyers next year, larger market', of: 'c', how: 'Put the larger m into both places of the formula.' },
        { ...pick(r, 'Word of mouth gets stronger. Which number goes up?', [['q', 'q is the effect of people who already have the product.'], ['p', 'p is the effect of ads and curiosity.'], ['m', 'm is the size of the market. The same people just buy earlier.'], ['None of them', 'Word of mouth is a part of the model.']], { how: 'Look at the formula. Which number belongs to N ÷ m, the share of people who already have the product and talk about it?' }) }],
      slips: [
        { at: 'a', wrong: '({P}+{Q}*{N}/{m})*{m}-{N}', why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'a', wrong: '({P}+{Q}*{N})*({m}-{N})', why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'a', wrong: '{P}*({m}-{N})', why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'a', wrong: '{Q}*{N}/{m}*({m}-{N})', why: 'You left out the innovators. Some people buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'a', wrong: '({P}+{Q})*({m}-{N})', why: 'You used q with full strength. Word of mouth depends on how many people already have the product.', fix: 'Multiply q by the share N ÷ m first.' },
        { at: 'a', wrong: '{P}+{Q}*{N}/{m}*({m}-{N})', why: 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N.' },
        { at: 'a', wrong: '({Q}+{P}*{N}/{m})*({m}-{N})', why: 'You swapped p and q.', fix: 'p stands alone, q belongs to N ÷ m.' },
        { at: 'a', wrong: '({P}+{Q}*{N}/{m})*{N}', why: 'You multiplied by the people who already have one. They do not buy again.', fix: 'Multiply by the people who are left: m − N.' },
        { at: 'N1', wrong: '{N}+2*{a}', why: 'You added the new buyers of next year twice.', fix: 'Old total plus the new buyers, once.' },
        { at: 'N1', wrong: '{N}-{a}', why: 'You subtracted the new buyers. The total grows.', fix: 'Add them to the old total.' },
        { at: 'N1', wrong: '{m}-{N}-{a}', why: 'These are the people who have not bought yet.', fix: 'Old total plus the new buyers.' },
        { at: 'b', wrong: '({P}+{Q}*{N1}/{m})*{m}-{N1}', why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'b', wrong: '({P}+{Q}*{N1})*({m}-{N1})', why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'b', wrong: '{P}*({m}-{N1})', why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'b', wrong: '{Q}*{N1}/{m}*({m}-{N1})', why: 'You left out the innovators. Some people buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'b', wrong: '({P}+{Q})*({m}-{N1})', why: 'You used q with full strength. Word of mouth depends on how many people already have the product.', fix: 'Multiply q by the share N ÷ m first.' },
        { at: 'b', wrong: '{P}+{Q}*{N1}/{m}*({m}-{N1})', why: 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N.' },
        { at: 'b', wrong: '({Q}+{P}*{N1}/{m})*({m}-{N1})', why: 'You swapped p and q.', fix: 'p stands alone, q belongs to N ÷ m.' },
        { at: 'b', wrong: '({P}+{Q}*{N1}/{m})*{m}', why: 'You let people buy who already have one.', fix: 'Multiply by m − N, with the new total as N.' },
        { at: 'b', wrong: '({P}+{Q}*{N}/{m})*({m}-{N1})', why: 'You used the old total in the word-of-mouth part. After next year more people have the product.', fix: 'Use the new total in both places.' },
        { at: 'b', wrong: '({P}+{Q}*{N1}/{m})*({m}-{N})', why: 'You took off only the old buyers in the last bracket. Those who buy next year are out of the market too.', fix: 'Use the new total in both places.' },
        { at: 'b', wrong: '({P}+{Q}*{a}/{m})*({m}-{N1})', why: 'In the word-of-mouth part you used only the buyers of next year. Everybody who has the product tells others about it.', fix: 'Use the new total in both places.' },
        { at: 'b', wrong: '{a}*(1+{a}/{N})', why: 'You repeated the growth rate of the first year. In the Bass model the growth slows down, because fewer people are left.', fix: 'Use the Bass formula again with the new total.' },
        { at: 'b', wrong: '{a}*{N1}/{N}', why: 'You let the new buyers grow in step with the total. In the Bass model the growth slows down, because fewer people are left.', fix: 'Use the Bass formula again with the new total.' },
        { at: 'b', wrong: '{a}+({P}+{Q}*{N1}/{m})*({m}-{N1})', why: 'You added the buyers of both years. The question asks for the second year alone.', fix: 'Leave the buyers of the first year out.' },
        { at: 'c', wrong: '({P}+{Q}*{N}/{M})*({m}-{N})', why: 'You changed m in only one place.', fix: 'm appears twice in the formula.' },
        { at: 'c', wrong: '({P}+{Q}*{N}/({m}+{M}))*({m}+{M}-{N})', why: 'You added the larger m to the old one. It is the new size of the whole market.', fix: 'Use the larger m in place of the old one.' },
        { at: 'c', wrong: '({P}+{Q}*{N1}/{M})*({M}-{N1})', why: 'You started from the total after next year. The question is about next year itself.', fix: 'Use the buyers so far as N.' },
        { at: 'c', wrong: '({P}+{Q}*{N}/{M})*{M}', why: 'You let people buy who already have one.', fix: 'Multiply by the larger m minus N.' },
        { at: 'c', wrong: '({P}+{Q}*{N}/{M})*{M}-{N}', why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'c', wrong: '{P}*({M}-{N})', why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'c', wrong: '({P}+{Q}*{N})*({M}-{N})', why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'a', wrong: '({P}+{Q}*{N}/{m})*{m}', why: 'You let people buy who already have one.', fix: 'Multiply by m − N.' },
        { at: 'b', wrong: '({P}+{Q}*{a}/{m})*({m}-{a})', why: 'You used only the new buyers as N.', fix: 'N is everybody so far: old total + new buyers.' },
        { at: 'c', wrong: '({P}+{Q}*{N}/{m})*({M}-{N})', why: 'You changed m in only one place.', fix: 'm appears twice in the formula.' },
        { at: 'c', wrong: '{a}*{M}/{m}', why: 'You made the forecast larger by the same share as the market.', fix: 'The share of owners gets smaller in a larger market, so word of mouth is weaker. Use the formula again.' },
        { at: 'b', wrong: '2*{a}', why: 'You doubled the forecast of next year.', fix: 'Use the Bass formula again with the new total.' },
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
      more: (at, fill) => { // another layout: margin and present value of each year in their own columns
        const ts = [1, 2, 3, 4, 5], col = (C, f) => Object.fromEntries(ts.map((t) => [`${C}${t}`, fill(f(t))]));
        return [{ alt: { ...col('H', (t) => `{n${t}}*{k}`), ...col('I', (t) => `H${t}/(1+{i})^{y.${t}}`), [at.pv]: '=SUM(I1:I5)' },
          names: Object.fromEntries(ts.flatMap((t) => [[`H${t}`, `Margin of year ${t}: new buyers times margin per unit`], [`I${t}`, `Present value of year ${t}: margin divided by (1 + rate) to the power of the year`]])),
          lib: [
            { id: 'I-once', step: 'I2', over: col('I', (t) => `H${t}/(1+{i})`), why: 'You divided every year only once by (1 + rate). Money of a later year must be moved back more years.', fix: 'Divide each year by (1 + rate) to the power of its own year.' },
            { id: 'I-early', step: 'I5', over: col('I', (t) => `H${t}/(1+{i})^({y.${t}}-1)`), why: 'You moved each year back one year too little. The first money comes at the end of year 1, not today.', fix: 'Use the year itself as the power.' },
            { id: 'I-simple', step: 'I5', over: col('I', (t) => `H${t}/(1+{i}*{y.${t}})`), why: 'You used simple interest. The money also earns interest on interest.', fix: 'Use (1 + rate) to the power of the year.' },
            { id: 'I-times', step: 'I2', over: col('I', (t) => `H${t}*(1+{i})^{y.${t}}`), why: 'You multiplied by (1 + rate). That moves money into the future.', fix: 'Divide, to move it back to today.' },
            { id: 'I-last', step: 'I2', over: col('I', (t) => `H${t}/(1+{i})^5`), why: 'You moved every year back five years. Only the money of year 5 comes that late.', fix: 'Use the year of the row as the power.' },
            { id: 'H-total', step: 'H3', over: col('H', (t) => `${t < 5 ? `{N${t}}` : '({N4}+{n5})'}*{k}`), why: 'You used the total number of buyers so far. Then the early buyers pay again in every year.', fix: 'Use only the new buyers of each year.' },
          ] }];
      },
      answers: [{ label: 'New buyers in year 5 (1,000)', of: 'n5', dp: 3 }, { label: 'Present value of the margins (1,000 DKK)', of: 'pv', kind: 'money', how: 'For each year: buyers × margin ÷ (1 + rate)^year. Add the five years.' }, { label: 'NPV (1,000 DKK)', of: 'npv', kind: 'money', how: 'Present value minus the launch cost.' },
        { kind: 'choice', make: (v) => { const y = v('npv') > 0; return choose('Launch, if only these five years count?', [['Yes', y ? 'The NPV is positive.' : 'The NPV is negative: the first five years do not pay back the launch.'], ['No', y ? 'The NPV is positive, so the launch pays off.' : 'The NPV is negative. But look at the years after that before you say a final no.']], y ? 0 : 1, { how: 'Look at the sign of the NPV. Above 0: the launch brings more than it costs. Below 0: it brings less.' }); } }],
      slips: [
        { at: 'n2', id: 'all-m', over: yrs(5, (N) => `({P}+{Q}*${N}/{m})*{m}`), why: 'You multiplied by the whole market. People who already bought one do not buy again.', fix: 'Multiply by m − N, not by m.' },
        { at: 'n2', id: 'all-br', over: yrs(5, (N) => `({P}+{Q}*${N}/{m})*{m}-${N}`), why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'n2', id: 'all-share', over: yrs(5, (N) => `({P}+{Q}*${N})*({m}-${N})`), why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'n2', id: 'all-p', over: yrs(5, (N) => `{P}*({m}-${N})`), why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'n2', id: 'all-q', over: yrs(5, (N) => `{Q}*${N}/{m}*({m}-${N})`), why: 'You left out the innovators. Some people buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'n2', id: 'all-pq', over: yrs(5, (N) => `({P}+{Q})*({m}-${N})`), why: 'You let q work with full strength from the start. Word of mouth depends on how many people already have the product.', fix: 'Multiply q by the share N ÷ m first.' },
        { at: 'n2', id: 'all-br2', over: yrs(5, (N) => `{P}+{Q}*${N}/{m}*({m}-${N})`), why: 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N.' },
        { at: 'n2', id: 'all-sum', over: yrs(5, (N) => `{P}*{m}+{Q}*${N}`), why: 'You did not take off the people who already have one. So both groups of buyers are too large.', fix: 'Multiply p + q × N ÷ m by m − N.' },
        { at: 'n2', id: 'all-left', over: yrs(5, (N) => `({P}+{Q}*${N}/({m}-${N}))*({m}-${N})`), why: 'You divided N by the people who are left. The share of owners is measured against the whole market.', fix: 'Divide N by m.' },
        { at: 'n3', id: 'all-new', over: { n3: '({P}+{Q}*{n2}/{m})*({m}-{n2})', n4: '({P}+{Q}*{n3}/{m})*({m}-{n3})', n5: '({P}+{Q}*{n4}/{m})*({m}-{n4})' }, why: 'You used only the new buyers of the year before as N. But the buyers of the earlier years have the product too.', fix: 'N is the total of all years before.' },
        { at: 'n3', id: 'all-new1', over: { n3: '({P}+{Q}*{n2}/{m})*({m}-{N2})', n4: '({P}+{Q}*{n3}/{m})*({m}-{N3})', n5: '({P}+{Q}*{n4}/{m})*({m}-{N4})' }, why: 'In the word-of-mouth part you used only the new buyers of the year before. Everybody who has the product tells others about it.', fix: 'Use the total of all years before in both places.' },
        { at: 'n3', id: 'all-new2', over: { n3: '({P}+{Q}*{N2}/{m})*({m}-{n2})', n4: '({P}+{Q}*{N3}/{m})*({m}-{n3})', n5: '({P}+{Q}*{N4}/{m})*({m}-{n4})' }, why: 'In the last bracket you took off only the buyers of the year before. Everybody who already bought one is out of the market.', fix: 'Use the total of all years before in both places.' },
        { at: 'n1', wrong: '({P}+{Q})*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n1', wrong: '{Q}*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n5', wrong: '({P}+{Q}*{N3}/{m})*({m}-{N3})', why: 'This is the number for year 4. You used the total after year 3.', fix: 'For year 5 use the total after year 4.' },
        { at: 'pv', wrong: '{k}*({n1}+{n2}+{n3}+{n4}+{n5})/(1+{i})^5', why: 'You added all five years and moved the whole sum back five years. The money of the earlier years comes sooner.', fix: 'Divide each year by (1 + rate) to the power of its own year, then add.' },
        { at: 'pv', wrong: '{k}*({n1}+{n2}+{n3}+{n4}+{n5})/(1+{i})', why: 'You divided every year only once by (1 + rate). Money of year 5 must be moved back five years.', fix: 'Divide each year by (1 + rate) to the power of its own year.' },
        { at: 'pv', wrong: '{k}*({n1}/(1+{i})^0+{n2}/(1+{i})^1+{n3}/(1+{i})^2+{n4}/(1+{i})^3+{n5}/(1+{i})^4)', why: 'You moved each year back one year too little. The first buyers come at the end of year 1, not today.', fix: 'Year 1 is divided by (1 + rate) once, year 2 twice, and so on.' },
        { at: 'pv', wrong: '{k}*({n1}/(1+{i})^2+{n2}/(1+{i})^3+{n3}/(1+{i})^4+{n4}/(1+{i})^5+{n5}/(1+{i})^6)', why: 'You moved each year back one year too far.', fix: 'Year 1 is divided by (1 + rate) once, year 2 twice, and so on.' },
        { at: 'pv', wrong: '{k}*({n1}/(1+{i}*1)+{n2}/(1+{i}*2)+{n3}/(1+{i}*3)+{n4}/(1+{i}*4)+{n5}/(1+{i}*5))', why: 'You used simple interest. The money also earns interest on interest.', fix: 'Use (1 + rate) to the power of the year.' },
        { at: 'pv', wrong: '{k}*({n1}*(1+{i})^1+{n2}*(1+{i})^2+{n3}*(1+{i})^3+{n4}*(1+{i})^4+{n5}*(1+{i})^5)', why: 'You multiplied by (1 + rate). That moves money into the future.', fix: 'Divide, to move it back to today.' },
        { at: 'pv', wrong: '{k}*({n1}+{n2}+{n3}+{n4}+{n5})/5*(1-(1+{i})^-5)/{i}', why: 'You used the average number of buyers for every year. But the sales start low and grow, so most of the money comes late.', fix: 'Use the buyers of each year and discount them one by one.' },
        { at: 'pv', wrong: '({n1}/(1+{i})^1+{n2}/(1+{i})^2+{n3}/(1+{i})^3+{n4}/(1+{i})^4+{n5}/(1+{i})^5)', why: 'You forgot the margin. These are buyers, not money.', fix: 'Multiply the buyers by the margin per unit.' },
        { at: 'pv', wrong: '{k}*({n1}/(1+{i})+{N2}/(1+{i})^2+{N3}/(1+{i})^3+{N4}/(1+{i})^4+({N4}+{n5})/(1+{i})^5)', why: 'You used the total number of buyers so far. Then the early buyers pay again in every year.', fix: 'Use only the new buyers of each year.' },
        { at: 'pv', wrong: '{k}*({n1}/(1+{i})+{n2}/(1+{i})^2+{n3}/(1+{i})^3+{n4}/(1+{i})^4)', why: 'You left out year 5.', fix: 'Add all five years.' },
        { at: 'pv', wrong: '{k}*5*{n5}/(1+{i})^5', why: 'You counted every year like year 5.', fix: 'Use the buyers of each year.' },
        { at: 'npv', wrong: '{I}-{pv}', why: 'You took cost minus value. Then a good launch gets a minus sign.', fix: 'Take the present value of the margins minus the launch cost.' },
        { at: 'npv', wrong: '{pv}-{I}/(1+{i})', why: 'You discounted the launch cost. It is paid today.', fix: 'Subtract the launch cost as it is.' },
        { at: 'npv', wrong: '({pv}-{I})/(1+{i})', why: 'You discounted once more. The present value is already in the money of today, and the launch is paid today.', fix: 'Subtract the launch cost and stop there.' },
        { at: 'npv', wrong: '{k}*({n1}+{n2}+{n3}+{n4}+{n5})-{I}', why: 'You used the margins without moving them back to today.', fix: 'Use the present value of the margins.' },
        { at: 'npv', wrong: '{pv}-{I}*1000', why: 'You turned the launch cost into single DKK. The present value is counted in thousands, so both are already in the same unit.', fix: 'Subtract the number as it stands.' },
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
