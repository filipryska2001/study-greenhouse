// Topic 11: the Bass model for new products.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, pick, talk, quiz, topic, chart, firm } from '../kit.js';

const sales = (P, Q, m, T) => { const out = []; let N = 0; for (let t = 1; t <= T; t++) { const x = (P + (Q * N) / m) * (m - N); N += x; out.push([t, x]); } return out; };
// The Bass column of a real year table (new buyers in one column, totals in another), with the mistakes seen in all rows.
// b(t) = cell with the total before year t, x(t) = new buyers of year t, y(t) = the year; w = [m, p, q] with $ signs.
const bassCol = (id, T, b, x, [m, P, Q], total, y) => {
  const ts = Array.from({ length: T }, (_, i) => i + 1), all = (f, a = 1) => Object.fromEntries(ts.filter((t) => t >= a).map((t) => [x(t), `=${f(b(t), t)}`]));
  const E = (k, over, why, fix) => ({ id: `${id}-${k}`, step: x(over[x(2)] ? 2 : 3), over, why, fix: over[x(2)] ? `${fix} In year 2 this N is just the buyers of year 1.` : fix });
  const share = 'Use N ÷ m there, with N = the total of all years before.', two = 'Use the total of all years before in both places.', model = 'Use the Bass formula in every year: p plus q times the share who have it, times the people who are left.';
  return [
    E('m', all((N) => `(${P}+${Q}*${N}/${m})*${m}`), 'You multiplied by the whole market. People who already bought one do not buy again.', 'Multiply by m − N, not by m.'),
    E('br', all((N) => `(${P}+${Q}*${N}/${m})*${m}-${N}`), 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', 'Put m − N in brackets, then multiply.'),
    E('share', all((N) => `(${P}+${Q}*${N})*(${m}-${N})`), 'You forgot to divide N by m.', 'q works on the share of people who have it: N ÷ m.'),
    E('p', all((N) => `${P}*(${m}-${N})`), 'You left out the imitators.', 'Add q × N ÷ m to p.'),
    E('pm', all((N) => `${P}*${m}+${Q}*${N}/${m}*(${m}-${N})`, 2), 'In every year you took p times the whole market. But the people who already bought are gone from the market, so p works only on the people who are left.', 'Multiply p by m − N too. The two parts have the same bracket: (p + q × N ÷ m) × (m − N).'),
    E('q', all((N) => `${Q}*${N}/${m}*(${m}-${N})`, 2), 'You left out the innovators. Some people buy without hearing about it from others.', 'Add p to q × N ÷ m.'),
    E('pq', all((N) => `(${P}+${Q})*(${m}-${N})`), 'You let q work with full strength from the start. Word of mouth depends on how many people already have the product.', 'Multiply q by the share N ÷ m first.'),
    E('br2', all((N) => `${P}+${Q}*${N}/${m}*(${m}-${N})`), 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', 'Put p + q × N ÷ m in brackets, then multiply by m − N.'),
    E('sum', all((N) => `${P}*${m}+${Q}*${N}`), 'You did not take off the people who already have one. So both groups of buyers are too large.', 'Multiply p + q × N ÷ m by m − N.'),
    E('left', all((N) => `(${P}+${Q}*${N}/(${m}-${N}))*(${m}-${N})`), 'You divided N by the people who are left. The share of owners is measured against the whole market.', 'Divide N by m.'),
    E('swap', all((N) => `(${Q}+${P}*${N}/${m})*(${m}-${N})`), 'You swapped p and q. p stands alone, because innovators buy without looking at others. q belongs to the people who copy the owners.', 'Write p first, then q times N ÷ m.'),
    E('mult', all((N) => `${P}*${Q}*${N}/${m}*(${m}-${N})`, 2), 'You multiplied p by the word-of-mouth part. Innovators and imitators are two groups of buyers, so their chances are added.', 'Put a plus between p and q × N ÷ m.'),
    E('minus', all((N) => `(${P}-${Q}*${N}/${m})*(${m}-${N})`), 'You subtracted the word-of-mouth part. Owners who talk about the product bring more buyers, not fewer.', 'Add q × N ÷ m to p.'),
    E('plus', all((N) => `(${P}+${Q}*${N}/${m})*(${m}+${N})`), 'You added the old buyers to the market. They already have the product, so they are out of it.', 'Multiply by m − N.'),
    E('rest', all((N) => `(${P}+${Q}*(${m}-${N})/${m})*(${m}-${N})`), 'You let the people without the product do the talking. Word of mouth comes from the people who already have it.', share),
    E('same', all(() => `${P}*${m}`), 'Your number is p times m, as if nobody had the product yet. That fits only year 1.', 'N must hold everybody who bought before this year. Check the column with the totals too.'),
    E('y0', all((N, t) => `(${P}+${Q}*${t - 1}/${m})*(${m}-${N})`), 'You put a year number into the word-of-mouth part. What counts is how many people already have the product.', share),
    E('y1', all((N, t) => `(${P}+${Q}*${y(t)}/${m})*(${m}-${N})`), 'You put a year number into the word-of-mouth part. What counts is how many people already have the product.', share),
    E('yq', all((N, t) => `(${P}+${Q}*${y(t)})*(${m}-${N})`), 'You multiplied q by the year number. Word of mouth does not grow with the calendar, it grows with the number of owners.', share),
    E('new', all((N, t) => `(${P}+${Q}*${x(t - 1)}/${m})*(${m}-${x(t - 1)})`, 3), 'You used only the new buyers of the year before as N. But the buyers of the earlier years have the product too.', 'N is the total of all years before. Correct the later years in the same way.'),
    E('new1', all((N, t) => `(${P}+${Q}*${x(t - 1)}/${m})*(${m}-${N})`, 3), 'In the word-of-mouth part you used only the new buyers of the year before. Everybody who has the product tells others about it.', two),
    E('new2', all((N, t) => `(${P}+${Q}*${N}/${m})*(${m}-${x(t - 1)})`, 3), 'In the last bracket you took off only the buyers of the year before. Everybody who already bought one is out of the market.', two),
    E('late', all((N, t) => `(${P}+${Q}*${b(t - 1)}/${m})*(${m}-${b(t - 1)})`, 3), 'Your total before the year is one year too old. The buyers of the last year already have the product too.', 'Use the total up to the end of the year before.'),
    E('grow', all((N, t) => `${x(t - 1)}*${x(2)}/${x(1)}`, 3), 'After year 2 you repeated the growth from year 1 to year 2. In the Bass model this growth gets smaller, because fewer and fewer people are left to buy.', model),
    E('line', all((N, t) => `${x(t - 1)}+(${x(2)}-${x(1)})`, 3), 'After year 2 you added the same increase every year, like a straight line. In the Bass model the sales follow a curve, because owners bring new buyers and fewer people are left.', model),
    E('stay', all(() => `${x(2)}`, 3), 'You kept the number of year 2 for all later years. But every year there are more owners who talk and fewer people who are left.', model),
    ...total,
  ];
};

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
  <div><b>With sales data:</b> guess three numbers and work out the model sales of each year. The <b>error</b> of a year = real sales − model sales. Square the errors, so that plus and minus errors cannot cancel out, and add them up. A small sum means that the model is close to the real sales. So let Solver (method GRG Nonlinear, for smooth curves) change p, q and m until this sum is as small as possible. For N in each year, use the <b>real</b> sales of the years before, not the model sales. You know them, so use them.<br><b>Without data:</b> borrow p and q from a similar older product, and estimate m with a survey.</div>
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
const first = {
  id: 'bass-table', title: 'Forecast the first four years', ch: 'The model',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P, Q, m } = par(r), T = 4;
    return {
      text: `<p>${f} launches ${g}. It expects a market of ${n(m, 0)} buyers in total. From a similar product it takes p = ${P} and q = ${Q}.</p><p>Use the Bass model. How many new buyers come in year 1, in year 2 and in year 4? How many buyers are there in total after four years?</p>`,
      how: 'Work year by year, because each year needs the total of the years before. New buyers = (p + q × N ÷ m) × (m − N), where N is everybody who bought in the years <b>before</b>. In year 1, N is 0.',
      vars: `m = ${n(m, 0)} · p = ${P} · q = ${Q} · N starts at 0`,
      near: () => [{ v: P, f: 'B2', name: 'The innovation number p from the question', tol: 0.5, why: 'p is a small number, so cutting off a digit changes the new buyers of every year.', fix: 'Point to the cell with p (B2) and do not type it. Put $ signs in it, so that it stays the same when you fill down.' }, { v: Q, f: 'B3', name: 'The imitation number q from the question', tol: 0.5, why: 'q is multiplied by all earlier buyers, so a rounded q changes every year after the first.', fix: 'Point to the cell with q (B3) and do not type it. Put $ signs in it, so that it stays the same when you fill down.' }],
      data: [['Market size m', K('m', m)], ['Innovation p', K('P', P)], ['Imitation q', K('Q', Q)], ['Year', 'New buyers', 'Total so far'], [0, 0, K('N.0', 0)], ...Array.from({ length: T }, (_, i) => [K(`y.${i + 1}`, i + 1)])],
      steps: Array.from({ length: T }, (_, i) => i + 1).flatMap((t) => [
        { ...S(`n${t}`, `New buyers in year ${t}`, `({$P}+{$Q}*${t === 1 ? '{N.0}' : `{N${t - 1}}`}/{$m})*({$m}-${t === 1 ? '{N.0}' : `{N${t - 1}}`})`, t === 1 ? 'the Bass formula. Nobody has it yet, so N is 0, and the result is just p × m. With the $ signs you can fill this formula down to year 4' : `the same formula, filled down. N is now the total after year ${t - 1}`, 'n2'), place: `B${t + 5}` },
        { ...S(`N${t}`, `Total after year ${t}`, t === 1 ? '{N.0}+{n1}' : `{N${t - 1}}+{n${t}}`, t === 1 ? 'old total plus the new buyers. Fill it down too' : 'old total plus the new buyers', 'n2'), place: `C${t + 5}` }]),
      more: (at, fill) => { // another layout: innovators and imitators in their own columns
        const ts = [1, 2, 3, 4], N = (t) => (t === 1 ? '{N.0}' : `{N${t - 1}}`), col = (C, f, a = 1) => Object.fromEntries(ts.filter((t) => t >= a).map((t) => [`${C}${t}`, fill(f(N(t), t))]));
        const tab = { b: (t) => `C${t + 4}`, x: (t) => `B${t + 5}`, y: (t) => `A${t + 5}` }, w = ['$B$1', '$B$2', '$B$3'];
        const tot = (f, a = 1) => Object.fromEntries(ts.filter((t) => t >= a).map((t) => [`C${t + 5}`, `=${f(t + 5)}`]));
        return [{ alt: Object.fromEntries(ts.flatMap((t) => [[`B${t + 5}`, `=($B$2+$B$3*C${t + 4}/$B$1)*($B$1-C${t + 4})`], [`C${t + 5}`, `=C${t + 4}+B${t + 5}`]])), answers: ['B6', 'B7', 'B9', 'C9'], // the year table on the sheet
          names: Object.fromEntries(ts.flatMap((t) => [[`B${t + 5}`, `New buyers in year ${t}`], [`C${t + 5}`, `Total after year ${t}`]])),
          lib: bassCol('tab', 4, tab.b, tab.x, w, [
            { id: 'tab-Ttwo', step: 'C8', over: Object.fromEntries([7, 8, 9].map((r) => [`C${r}`, `=SUM(B${r - 1}:B${r})`])), why: 'Your total adds only the last two years. That happens when a SUM is filled down without $ signs: the first cell of the range moves down too, so the earlier buyers fall out. But they still have the product.', fix: 'Add the new buyers to the old total. With SUM, hold the first cell with $ signs, so that every total starts in the first year. Correct the later rows in the same way.' },
            { id: 'tab-q2', step: 'B7', over: Object.fromEntries([2, 3, 4].map((t) => [`B${t + 5}`, `=$B$3*C${t + 4}/$B$1*($B$1-C${t + 4})`])), why: 'From year 2 on you left p out. You counted only the people who hear about the product from others. But in every year some people still buy on their own.', fix: 'Add p to q × N ÷ m, before you multiply by m − N. Correct the later years in the same way.' },
            { id: 'tab-Tnew', step: 'C7', over: tot((r) => `B${r}`), why: 'Your total holds only the new buyers of one year. The buyers of the earlier years still count.', fix: 'New total = old total plus the new buyers of the year. Correct the later rows in the same way.' },
            { id: 'tab-Tlate', step: 'C7', over: tot((r) => `C${r - 1}+B${r - 1}`), why: 'You added the new buyers of the year before, so your totals are one year behind.', fix: 'Add the new buyers of the same row to the old total.' },
            { id: 'tab-Tleft', step: 'C7', over: tot((r) => (r === 6 ? '$B$1-B6' : `C${r - 1}-B${r}`)), why: 'This column counts the people who are left. The formula needs the people who already bought.', fix: 'Start at 0 and add the new buyers of each year.' },
            { id: 'tab-Tskip', step: 'C9', over: { C9: '=SUM(B7:B9)' }, why: 'You left out the buyers of year 1.', fix: 'Add the new buyers of all four years.' },
            { id: 'tab-Tline', step: 'C9', over: { B8: '=B7+(B7-B6)', B9: '=B8+(B7-B6)', C9: '=SUM(B7:B9)' }, why: 'After year 2 you drew a straight line, and your total leaves out year 1. In the Bass model the sales follow a curve.', fix: 'Use the Bass formula in every year. Then add the new buyers of all four years.' },
          ], tab.y) }, { alt: { ...col('F', (x) => `{P}*({m}-${x})`), ...col('G', (x) => `{Q}*${x}/{m}*({m}-${x})`, 2), ...Object.fromEntries(ts.map((t) => [at[`n${t}`], t === 1 ? '=F1' : `=F${t}+G${t}`])) },
          names: Object.fromEntries(ts.flatMap((t) => [[`F${t}`, `Innovators in year ${t}: p times the people who are left`], ...(t > 1 ? [[`G${t}`, `Imitators in year ${t}: q times the share who have it, times the people who are left`]] : [])])),
          lib: [
            { id: 'G-m', step: 'G2', over: col('G', (x) => `{Q}*${x}`, 2), why: 'The imitators come only from the people who are left. You did not take off those who already bought one.', fix: 'Multiply q × N ÷ m by m − N.' },
            { id: 'G-share', step: 'G2', over: col('G', (x) => `{Q}*${x}*({m}-${x})`, 2), why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
            { id: 'G-new', step: 'G3', over: col('G', (x, t) => `{Q}*{n${t - 1}}/{m}*({m}-{n${t - 1}})`, 3), why: 'You used only the new buyers of the year before. Everybody who has the product tells others about it.', fix: 'Use the total of all years before.' },
          ] }, { alt: { ...col('U', (x) => `${x}/{m}`, 2), ...Object.fromEntries([2, 3, 4].map((t) => [at[`n${t}`], fill(`({P}+{Q}*U${t})*({m}-${N(t)})`)])) }, // the share of people who have it in its own cells
          names: Object.fromEntries([2, 3, 4].map((t) => [`U${t}`, `Share of the market that has the product before year ${t}: N divided by m`])),
          lib: [
            { id: 'U-hundred', step: 'U2', over: col('U', (x) => `${x}/{m}*100`, 2), why: 'You turned the share N ÷ m into a number out of 100. Then the word-of-mouth part is 100 times too large. The formula needs the share itself, a number between 0 and 1.', fix: 'Use N ÷ m without × 100.' },
            { id: 'U-turn', step: 'U2', over: col('U', (x) => `{m}/${x}`, 2), why: 'You divided the wrong way round. The share is a number between 0 and 1.', fix: 'Divide the people who have the product (N) by the whole market (m).' },
            { id: 'U-left', step: 'U2', over: col('U', (x) => `1-${x}/{m}`, 2), why: 'This is the share of people who do not have the product yet. Word of mouth comes from the people who have it.', fix: 'Use N ÷ m.' },
          ] }];
      },
      answers: [{ label: 'New buyers in year 1', of: 'n1' }, { label: 'New buyers in year 2', of: 'n2', how: 'Now N is the number of buyers from year 1. They tell others about it, so q starts to work.' }, { label: 'New buyers in year 4', of: 'n4', how: 'Do year 3 first. In every year, use the total of all years before.' }, { label: 'Total buyers after four years', of: 'N4', how: 'Add the new buyers of all four years.' }],
      slips: [
        { id: 'n3-new', at: 'n3', wrong: '({P}+{Q}*{n2}/{m})*({m}-{n2})', why: 'You used only the new buyers of year 2 as N. But the buyers of year 1 have the product too. They also talk about it, and they do not buy again.', fix: 'N is the total of all years before: year 1 + year 2.' },
        { id: 'all-br', at: 'n2', over: { n2: '{P}+{Q}*{N1}/{m}*({m}-{N1})', n3: '{P}+{Q}*{N2}/{m}*({m}-{N2})', n4: '{P}+{Q}*{N3}/{m}*({m}-{N3})' }, why: 'The brackets are missing. Excel multiplies first and adds last, so only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N. Correct the later years in the same way.' },
        { id: 'all-swap', at: 'n2', over: { n2: '({Q}+{P}*{N1}/{m})*({m}-{N1})', n3: '({Q}+{P}*{N2}/{m})*({m}-{N2})', n4: '({Q}+{P}*{N3}/{m})*({m}-{N3})' }, why: 'You swapped p and q. p stands alone, because some people buy without looking at others. q belongs to N ÷ m, because it is about the people who already have the product.', fix: 'Write p first, then q × N ÷ m. Correct the later years in the same way.' },
        { id: 'all-share', at: 'n2', over: { n2: '({P}+{Q}*{N1})*({m}-{N1})', n3: '({P}+{Q}*{N2})*({m}-{N2})', n4: '({P}+{Q}*{N3})*({m}-{N3})' }, why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m. Correct the later years in the same way.' },
        { id: 'N4-n3', at: 'N4', wrong: '{N3}+{n3}', why: 'You added the new buyers of year 3 again. They are already in the total after year 3. The new buyers of year 4 are missing.', fix: 'Add the new buyers of year 4 to the total after year 3.' },
        { id: 'N4-tot3', at: 'N4', wrong: '{N1}+{N2}+{N3}', why: 'You added the totals of the first three years. But every total already holds the buyers of the years before it, so these people are counted again and again. The new buyers of year 4 are missing.', fix: 'Take the last total and add only the new buyers of year 4.' },
        { id: 'all-p', at: 'n2', over: { n2: '{P}*({m}-{N1})', n3: '{P}*({m}-{N2})', n4: '{P}*({m}-{N3})' }, why: 'Here you counted only the people who buy on their own (p). From year 2 on, some people also buy because others tell them about it. This word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N. N is everybody who bought before this year. If the part with q is also missing in your later years, add it there too.' },
        { id: 'all-new', at: 'n3', over: { n3: '({P}+{Q}*{n2}/{m})*({m}-{n2})', n4: '({P}+{Q}*{n3}/{m})*({m}-{n3})' }, why: 'You used only the new buyers of the year before as N. But the buyers of the earlier years have the product too. They also talk about it, and they do not buy again.', fix: 'N is the total of all years before: in year 3 use year 1 + year 2, and in year 4 use year 1 + year 2 + year 3.' },
        { id: 'all-m', at: 'n2', over: { n2: '({P}+{Q}*{N1}/{m})*{m}', n3: '({P}+{Q}*{N2}/{m})*{m}', n4: '({P}+{Q}*{N3}/{m})*{m}' }, why: 'You multiplied by the whole market. But the people who already have the product do not buy again.', fix: 'Multiply by the people who are left: m − N. Check the later years for the same mistake.' },
        { id: 'n3-p', at: 'n3', wrong: '{P}*({m}-{N2})', why: 'In year 3 you counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { id: 'n4-p', at: 'n4', wrong: '{P}*({m}-{N3})', why: 'In year 4 you counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { id: 'n2-q', at: 'n2', wrong: '{Q}*{N1}/{m}*({m}-{N1})', why: 'You counted only the people who buy because others tell them about it (q). Some people still buy on their own. This part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        { id: 'n4-q', at: 'n4', wrong: '{Q}*{N3}/{m}*({m}-{N3})', why: 'You counted only the people who buy because others tell them about it (q). Some people still buy on their own. This part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        ...[2, 3, 4].map((t) => ({ id: `n${t}-hundred`, at: `n${t}`, wrong: `({P}+{Q}*{N${t - 1}}/{m}*100)*({m}-{N${t - 1}})`, why: 'You turned the share N ÷ m into a number out of 100. Then the word-of-mouth part is 100 times too large. The formula needs the share itself, a number between 0 and 1.', fix: 'Use N ÷ m without × 100.' })),
        ...[[3, 1, 2], [4, 2, 3]].map(([t, a, b]) => ({ id: `n${t}-ratio`, at: `n${t}`, wrong: `{n${b}}*{n${b}}/{n${a}}`, why: `You let the new buyers grow by the same factor as from year ${a} to year ${b}. But the growth changes every year: more people talk about the product, and fewer are left to buy.`, fix: `Use the Bass formula with the total after year ${b}: (p + q × N ÷ m) × (m − N).` })),
        { id: 'n2-plus', at: 'n2', wrong: '({P}+{Q}*{N1}/{m})*({m}+{N1})', why: 'You added the people who already bought to the market. But they have the product and do not buy again.', fix: 'Subtract them: multiply by m − N.' },
        { id: 'n2-same', at: 'n2', wrong: '{n1}', why: 'You used the number of year 1 again. But in year 2 the first buyers tell others about the product, and fewer people are left.', fix: 'If your sheet already has a cell for year 2, leave this cell as it is and give the cell of year 2 as your answer. If not, use the Bass formula with N = the buyers of year 1.' },
        { at: 'n1', wrong: '({P}+{Q})*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n1', wrong: '{Q}*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n4', wrong: '({P}+{Q}*{N2}/{m})*({m}-{N2})', why: 'You stopped one year too early. This is the number for year 3, because it is made with the total after year 2.', fix: 'If your sheet already has a cell for year 4, leave this cell as it is and give the cell of year 4 as your answer. If not, go on for one more year: use the same formula with the total after year 3. That is the total after year 2 plus the new buyers of year 3.' },
        { id: 'all-growth', at: 'n2', over: { n2: '{n1}*(1+{P}+{Q})', n3: '{n2}*(1+{P}+{Q})', n4: '{n3}*(1+{P}+{Q})' }, why: 'You let the new buyers grow by p + q every year, like a growth rate. But p and q are not growth rates. They are chances to buy, and only the people who do not have the product yet can still buy.', fix: 'Use the Bass formula in every year: (p + q × N ÷ m) × (m − N). N is everybody who bought in the years before.' },
        { id: 'all-growth-q', at: 'n2', over: { n2: '{n1}*(1+{Q})', n3: '{n2}*(1+{Q})', n4: '{n3}*(1+{Q})' }, why: 'You let the new buyers grow by q every year, like a growth rate. But q is a chance to buy because others tell you about it. It works on the share of people who have the product.', fix: 'Use the Bass formula in every year: (p + q × N ÷ m) × (m − N). N is everybody who bought in the years before.' },
        { id: 'all-growth-p', at: 'n2', over: { n2: '{n1}*(1+{P})', n3: '{n2}*(1+{P})', n4: '{n3}*(1+{P})' }, why: 'You let the new buyers grow by p every year, like a growth rate. But p is the chance that somebody buys without hearing about it from others.', fix: 'Use the Bass formula in every year: (p + q × N ÷ m) × (m − N). N is everybody who bought in the years before.' },
        { id: 'n2-pq', at: 'n2', wrong: '({P}+{Q})*({m}-{N1})', why: 'You used q with full strength. Word of mouth depends on how many people already have the product.', fix: 'Multiply q by the share N ÷ m first, then add p.' },
        { id: 'n4-pq', at: 'n4', wrong: '({P}+{Q})*({m}-{N3})', why: 'You used q with full strength. Word of mouth depends on how many people already have the product.', fix: 'Multiply q by the share N ÷ m first, then add p.' },
        { id: 'n4-one', at: 'n4', wrong: '({P}+{Q}*{N3}/{m})*{m}', why: 'You multiplied by the whole market. But the people who bought in the first three years do not buy again.', fix: 'Multiply by the people who are left: m − N.' },
        { id: 'N2-new', at: 'N4', over: { N4: '{n3}+{n4}' }, why: 'You added only the last two years. The buyers of years 1 and 2 count too.', fix: 'Add the new buyers of all four years.' },
        { at: 'N4', wrong: '{n4}*{y.4}/2', why: 'You took half of year 4 times four years, as if the sales grew in a straight line from 0. The Bass sales follow a curve.', fix: 'Add the new buyers of each year.' },
        { at: 'N4', wrong: '4*{n4}', why: 'You counted four years like year 4. The early years have fewer buyers.', fix: 'Add the new buyers of each year.' },
        { at: 'N4', wrong: '4*{n1}', why: 'You counted four years like year 1. The later years have more buyers.', fix: 'Add the new buyers of each year.' },
        { at: 'N4', wrong: '{N3}+{N3}+{n4}', why: 'You added the total before year 4 twice.', fix: 'Old total plus the new buyers of year 4.' },
        { at: 'N4', wrong: '{N1}+{N2}+{N3}+{n4}', why: 'You added the totals. They already contain the years before, so these buyers are counted again and again.', fix: 'Add the new buyers of the four years, not the totals.' },
        { at: 'N4', wrong: '{m}-({N3}+{n4})', why: 'These are the people who have not bought yet.', fix: 'Add the new buyers of all four years.' },
        { at: 'N4', wrong: '{N3}', why: 'You stopped after three years.', fix: 'If your sheet already has the total after year 4, give that cell as your answer. If not, add the new buyers of year 4 too.' },
        { at: 'n2', wrong: '({P}+{Q}*{N1}/{m})*{m}', id: 'n2-one', why: 'You forgot that the buyers from year 1 are not in the market any more.', fix: 'Multiply by m − N, not by m.' },
        { at: 'n2', wrong: '({P}+{Q}*{N1})*({m}-{N1})', why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'n2', wrong: '{P}*({m}-{N1})', why: 'You counted only the people who buy on their own (p). From year 2 on, some people also buy because others tell them about it. This word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N. N is everybody who bought in the years before. Do this in every later year too.' },
        { at: 'n4', wrong: '({P}+{Q}*{n3}/{m})*({m}-{n3})', why: 'You used only the buyers of year 3. But the buyers of years 1 and 2 have the product too.', fix: 'N is the total of <b>all</b> years before: year 1 + 2 + 3.' },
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
      slips: [
        { id: 'h-min', at: 'h', wrong: 'MIN({cap},{m}*({P}+{Q})^2/(4*{Q}))', why: 'You used MIN to stop at what the factory can make. But the question asks how many people want to buy at the peak. Only the last question compares this with the factory.', fix: 'Leave the MIN and the factory out: peak sales = m × (p + q)² ÷ (4 × q).' },
        { id: 't-mh', at: 't', wrong: '{m}/{h}', why: 'You divided the whole market by the sales at the peak. That would be the time to sell everything if every year were as good as the best one. It does not say when the best year comes.', fix: 'Use the peak-time formula: ln(q ÷ p) ÷ (p + q).' },
        { id: 't-lnln', at: 't', wrong: 'LN({Q})/LN({P})', why: 'You divided one logarithm by the other. But ln(q ÷ p) is one logarithm of a fraction, and p + q stands below the line.', fix: 'Divide q by p first, take LN of the result, and then divide by p + q.' },
        { id: 't-lndiff', at: 't', wrong: '(LN({Q})/LN({P}))/({P}+{Q})', why: 'You took two logarithms and divided them. The formula has only one logarithm: ln(q ÷ p).', fix: 'Divide q by p first, and take LN of the result.' },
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
        { at: 't2', wrong: '{t}/2', why: 'This is exactly half of the first peak time. You would get it if both p and q were doubled. But the ads double only p.', fix: 'Double only p, keep q, and use the peak-time formula again.' },
        { at: 't', wrong: 'LN({Q}/{P})', why: 'You forgot to divide by p + q.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 'h', wrong: '({P}+{Q})^2/(4*{Q})', why: 'You forgot the market size. This is only the share of the market that buys in the peak year.', fix: 'Multiply by m.' },
        { at: 't2', wrong: 'LN({Q}/{P2})', why: 'You forgot to divide by p + q.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 't', wrong: 'LN({Q}/{P})/({P}*{Q})', why: 'You multiplied p and q below the line. They must be added.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 't', wrong: '1/({P}+{Q})', why: 'You left out the logarithm on top.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 't', wrong: 'LN({Q}/{P})/2', why: 'You divided by 2. The peak time depends on how strong ads and word of mouth are together.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 't', wrong: '({Q}-{P})/({P}+{Q})', why: 'You subtracted p from q. The peak time needs the logarithm of q ÷ p.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 't', wrong: 'LN({Q}+{P})/({P}+{Q})', why: 'You added p and q inside the logarithm. It must be the ratio.', fix: 'Peak time = ln(q ÷ p) ÷ (p + q).' },
        { at: 'h', wrong: '{m}*({P}+{Q}/2)/2', why: 'You used the Bass formula when half of the market has the product. The peak comes a bit earlier than that.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}/2', why: 'This is half of the market. It is about how many people have the product near the peak, not how many buy in that one year.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}*{P}', why: 'These are the buyers of year 1. The peak comes later and is higher.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '{m}*({P}+{Q})^2*4*{Q}', why: 'You multiplied by 4 × q. It stands below the line.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 'h', wrong: '({m}*({P}+{Q}))^2/(4*{Q})', why: 'You squared the market size too. Only p + q is squared.', fix: 'Peak sales = m × (p + q)² ÷ (4 × q).' },
        { at: 't2', wrong: '{t}-2', why: 'You took 2 years off the old peak time. Double ads do not shorten the time by a fixed number.', fix: 'p stands in the formula twice. Double p and use the peak-time formula again.' },
        { at: 't2', wrong: 'LN(2*{Q}/{P2})/({P2}+2*{Q})', why: 'This is exactly half of the first peak time. You would get it if both p and q were doubled. But the ads double only p.', fix: 'Double only p, keep q, and use the peak-time formula again.' },
        { at: 't2', wrong: '{t}*({P}+{Q})/({P2}+{Q})', why: 'You changed p only below the line. It also stands inside the logarithm.', fix: 'p stands in the formula twice. Double p and use the peak-time formula again.' },
        { at: 't2', wrong: 'LN({Q}/({P}+2))/({P}+2+{Q})', why: 'You added 2 to p. Double means times 2.', fix: 'Multiply p by 2.' },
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
      text: `<p>${f} has sold ${g} for ${T} years. The sales are on the sheet (in 1,000 units). Fit the Bass model: find the p, q and m that make the sum of the squared errors as small as possible. For N, use the <b>real</b> sales of the years before, not the model sales. Then forecast the sales in year ${T + 1}.</p>`,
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
        { first: true, when: (x, v, broken, b) => Math.abs(x[2] - v('Nt')) < 0.01 && Math.abs(b[2] - x[2]) > 0.01, why: (x, v) => `Your m is ${s(v('Nt'), 1)}. That is just everything sold in the ${T} years. But m is the whole market: everybody who buys one day, also in the years to come. With your m nobody is left to buy.`, fix: 'Do not put a formula or the total sales into the cell of m. It is a guess that Solver must change, together with p and q' },
        { first: true, when: (x, v, broken, b) => Math.abs(x[2] - Math.max(...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => v(`s.${i}`)))) < 0.01, why: 'Your m is the highest sales of one year. But m is the whole market: everybody who buys one day, in all years together.', fix: 'Let Solver change m too, together with p and q' },
        { plan: (v) => [v('x.2'), v('x.1'), v('x.3')], why: (x, v) => `The numbers of p and q have changed places: the cell of p holds ${s(x[0], 4)} and the cell of q holds ${s(x[1], 4)}. p is the small one: only few people buy on their own. q is the large one: most people buy because others have the product.`, fix: 'Swap the numbers in the cells of p and q. The formulas can stay as they are' },
        { plan: (v) => [100 * v('x.1'), 100 * v('x.2'), v('x.3')], why: 'Your p and q are 100 times too large. You typed them as percent numbers, but the formula needs shares: 1% is 0.01.', fix: 'Divide both by 100, or take the numbers just as Solver gives them' },
        { plan: (v) => [v('x.1'), v('x.2'), 1000 * v('x.3')], why: 'Your m is 1,000 times too large. The sales in the table are in 1,000 units, so m is in 1,000 units too.', fix: 'Take m just as Solver gives it' },
        { when: (x, v, broken, b) => [0.02, 0.35].every((t, i) => Math.abs(x[i] - t) < 1e-9) && Math.abs(x[2] - start) > 0.5, why: 'p and q still have their start numbers. Only m was changed. But the three numbers work together: with other values of p and q the errors get much smaller.', fix: 'All three cells must stand in “By changing”' },
        { when: (x, v, broken, b) => Math.abs(x[2] - start) < 1e-6 && Math.abs(x[0] - 0.02) > 1e-6, why: 'm still has its start number. Only p and q were changed. But the three numbers work together.', fix: 'All three cells must stand in “By changing”' },
        { fixed: { 2: +x.reduce((a, b) => a + b, 0).toFixed(6) }, why: 'You used everything sold so far as the market size m, and Solver changed only p and q. Then nobody is left to buy in the next year.', fix: 'Let Solver change all three cells: p, q and m.' },
        { over: { N: (i) => (i === 1 ? '0' : `SUM({$F.1}:{F.${i - 1}})`), Nt: 'SUM({F})' }, why: 'You added up the <b>model</b> sales to get N. But the real sales of the earlier years are known. Use them, as the question says.', fix: 'N = the sum of the real sales of all years before this one.' },
        { over: { N: (i) => (i === 1 ? '0' : `SUM({$F.1}:{F.${i - 1}})`) }, why: 'You added up the <b>model</b> sales to get N. But the real sales of the earlier years are known. Use them, as the question says.', fix: 'N = the sum of the real sales of all years before this one.' },
        { over: { N: (i) => `SUM({$s.1}:{s.${i}})` }, why: 'The total before a year already includes the sales of the year itself.', fix: 'Take off the sales of the year itself. Before year 1 the total is 0.' },
      ], goal: 'z', max: false, vars: 'x', names: ['p', 'q', 'm'], rules: [], method: 'grg', at: fitBass(x) },
      check: (v, q) => q.x.every(isFinite) && q.x[0] > 0.003 && q.x[1] > 0.15 && q.x[2] < 2.5 * m && q.x[2] > v('Nt') && Math.abs(q.x[0] - 0.02) > 0.001 && Math.abs(q.x[1] - 0.35) > 0.01, // the start numbers are never the answer
      answers: [{ label: 'p (3 decimals or more)', of: 'x.1', dp: 3 }, { label: 'q (2 decimals or more)', of: 'x.2', dp: 2 }, { label: 'm (1,000 units)', of: 'x.3' }, { label: `Forecast for year ${T + 1} (1,000 units)`, of: 'fc', how: 'Use the Bass formula once more. Now N is the total of all years so far.' }],
      slips: [
        { at: 'N', wrong: (i) => `SUM({$s.1}:{s.${i}})`, why: 'Your total already includes the sales of the year itself. The formula needs the people who had the product before this year.', fix: 'Take off the sales of the year itself. Before year 1 the total is 0.' },
        { at: 'N', wrong: (i) => (i === 1 ? `{s.1}-{s.1}` : `{s.${i - 1}}`), why: 'You used only the sales of the year before. Everybody who bought earlier has the product too.', fix: 'Add up all years before.' },
        { at: 'F', wrong: (i) => `({$x.1}+{$x.2}*{N.${i}}/{$x.3})*{$x.3}`, why: 'You let people buy who already have one.', fix: 'Multiply by m minus the total before the year.' },
        { at: 'F', wrong: (i) => `({$x.1}+{$x.2}*{N.${i}}/{$x.3})*{$x.3}-{N.${i}}`, why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { id: 'F-wom', at: 'F', wrong: (i) => `{$x.1}*({$x.3}-{N.${i}})+{$x.2}*{N.${i}}`, why: 'You multiplied q by all people who already have the product. But they can only win people who do not have it yet. This part of the formula never gets smaller, although fewer and fewer people are left.', fix: 'Add p and q × N ÷ m first, in brackets. Then multiply both by the people who are left: m − N.' },
        { at: 'F', wrong: (i) => `({$x.1}+{$x.2}*{N.${i}})*({$x.3}-{N.${i}})`, why: 'You forgot to divide the total by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'F', wrong: (i) => `{$x.2}*{N.${i}}/{$x.3}*({$x.3}-{N.${i}})`, why: 'You left out p, the people who buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'F', wrong: (i) => `{$x.1}*({$x.3}-{N.${i}})`, why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'E', wrong: (i) => `{s.${i}}-{F.${i}}`, why: 'You did not square the errors. Then errors above and below the line cancel each other out.', fix: 'Square every error: (real − model)².' },
        { at: 'E', wrong: (i) => `ABS({s.${i}}-{F.${i}})`, why: 'You took the size of each error, not its square. The question asks for the squared errors, and they lead to other numbers.', fix: 'Square every error: (real − model)².' },
        { at: 'E', wrong: (i) => `{s.${i}}^2-{F.${i}}^2`, why: 'You squared the two numbers first and then subtracted. The error itself must be squared.', fix: 'Subtract first, then square: (real − model)².' },
        { at: 'E', wrong: (i) => `(({s.${i}}-{F.${i}})/{s.${i}})^2`, why: 'You used the errors in percent of the sales. Then small years count as much as large ones.', fix: 'Use (real − model)² without dividing.' },
        { at: 'z', wrong: 'SUM({E.1}:{E.8})', why: 'You left year 9 out of the sum.', fix: 'Add the squared errors of all years.' },
        { at: 'z', wrong: 'SUM({E.2}:{E.9})', why: 'You left year 1 out of the sum.', fix: 'Add the squared errors of all years.' },
        { at: 'Nt', wrong: '{s.9}', why: 'You took only the sales of year 9. N is everybody who has bought so far.', fix: 'Add all nine years.' },
        { at: 'Nt', wrong: 'SUM({s.2}:{s.9})', why: 'You left out the sales of year 1.', fix: 'Add all nine years.' },
        { at: 'Nt', wrong: '{N.9}', why: 'This is the total before year 9. The buyers of year 9 are missing.', fix: 'Add the sales of year 9 too.' },
        { at: 'Nt', wrong: 'SUM({F})', why: 'You added the model values. For the buyers so far you know the real sales.', fix: 'Add the real sales of all nine years.' },
        { at: 'z', wrong: 'AVERAGE({E})', why: 'You took the average of the squared errors. The question asks for the sum.', fix: 'Use SUM over all nine years.' },
        { at: 'z', wrong: 'SQRT(SUM({E}))', why: 'You took the square root of the sum. The question asks for the sum itself.', fix: 'Stop after SUM.' },
        { at: 'Nt', wrong: 'SUM({s.1}:{s.8})', why: 'You left out the sales of year 9.', fix: 'Add all nine years.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{Nt}/{x.3})*{x.3}', why: 'You let people buy who already have one.', fix: 'Multiply by m minus everything sold so far.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{Nt}/{x.3})*{x.3}-{Nt}', why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { id: 'fc-wom', at: 'fc', wrong: '{x.1}*({x.3}-{Nt})+{x.2}*{Nt}', why: 'You multiplied q by all people who already have the product. But they can only win people who do not have it yet.', fix: 'Add p and q × N ÷ m first, in brackets. Then multiply both by the people who are left: m − N.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{Nt})*({x.3}-{Nt})', why: 'You forgot to divide the total by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{s.9}/{x.3})*({x.3}-{s.9})', why: 'You used only the sales of year 9 as N.', fix: 'N is the total of all nine years.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{s.9}/{x.3})*({x.3}-{Nt})', why: 'In the word-of-mouth part you used only the sales of year 9. Everybody who has the product tells others about it.', fix: 'Use the total of all nine years in both places.' },
        { at: 'fc', wrong: '{x.1}*({x.3}-{Nt})', why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'fc', wrong: '{x.2}*{Nt}/{x.3}*({x.3}-{Nt})', why: 'You left out p, the people who buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'fc', wrong: '{s.9}+({s.9}-{s.8})', why: 'You continued the last step in a straight line. In the Bass model the sales do not grow by the same amount each year.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{s.9}*{s.9}/{s.8}', why: 'You repeated the last growth rate. In the Bass model the growth changes from year to year.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: 'AVERAGE({s.7}:{s.9})', why: 'You took the average sales of the last three years. An average only looks back. The model looks at how many people are left to buy and how many talk about the product.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: 'AVERAGE({s.8}:{s.9})', why: 'You took the average sales of the last two years. An average only looks back. The model looks at how many people are left to buy and how many talk about the product.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{s.9}', why: 'You used the sales of year 9 once more. But after year 9 there are more owners and fewer people who are left, so the number changes.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{F.9}', why: 'This is the model value of year 9. For year 10 the buyers of year 9 must be in the total too.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{F.9}+({F.9}-{F.8})', why: 'You continued the last step of the model in a straight line. The model does not change by the same amount each year.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{F.9}*{F.9}/{F.8}', why: 'You repeated the last growth rate of the model. In the Bass model the growth changes from year to year.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{s.9}+({s.9}-{s.1})/8', why: 'You added the average change per year. That is a straight line, but new products follow a curve.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '({x.2}+{x.1}*{Nt}/{x.3})*({x.3}-{Nt})', why: 'You swapped p and q. p stands alone, and q is multiplied by the share of people who have the product.', fix: 'Write p first, then q × N ÷ m.' },
        { at: 'fc', wrong: '({x.1}+{x.2})*({x.3}-{Nt})', why: 'You let q work with full strength. Word of mouth depends on the share of people who already have the product.', fix: 'Multiply q by N ÷ m first.' },
        { at: 'fc', wrong: '{x.1}+{x.2}*{Nt}/{x.3}*({x.3}-{Nt})', why: 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N.' },
        { at: 'fc', wrong: '{x.1}*{x.3}', why: 'This is the number for year 1, when nobody has the product yet.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '{x.1}+{x.2}*{Nt}/{x.3}', why: 'This is only the chance that one person buys. It is not yet a number of buyers.', fix: 'Multiply it by the people who are left: m − N.' },
        { at: 'fc', wrong: '{Nt}+({x.1}+{x.2}*{Nt}/{x.3})*({x.3}-{Nt})', why: 'This is the total after year 10. The question asks for the new sales of year 10 only.', fix: 'Leave out the sales of the years before.' },
        { at: 'F', wrong: (i) => `({$x.2}+{$x.1}*{N.${i}}/{$x.3})*({$x.3}-{N.${i}})`, why: 'You swapped p and q in the formula. p stands alone, and q is multiplied by the share of people who have the product.', fix: 'Write p first, then q × N ÷ m.' },
        { at: 'F', wrong: (i) => `({$x.1}+{$x.2})*({$x.3}-{N.${i}})`, why: 'You let q work with full strength from the start. Word of mouth depends on the share of people who already have the product.', fix: 'Multiply q by N ÷ m first.' },
        { at: 'F', wrong: (i) => `{$x.1}+{$x.2}*{N.${i}}/{$x.3}*({$x.3}-{N.${i}})`, why: 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N.' },
        { at: 'fc', wrong: 'AVERAGE({s})', why: 'This is the average of the nine years.', fix: 'Use the Bass formula with the total of all nine years.' },
        { at: 'fc', wrong: '({x.1}+{x.2}*{N.9}/{x.3})*({x.3}-{N.9})', why: 'You used the total before year 9. That gives year 9 again.', fix: 'Add the sales of year 9 too.' },
        { at: 'fc', wrong: '{x.3}-{Nt}', why: 'These are all people who are left. They do not all buy in the next year.', fix: 'Multiply by p + q × N ÷ m.' },
      ],
      meaning: (v) => `The model says that ${n(v('x.3'), 0)} thousand people will buy one day (m). So far ${n(v('Nt'), 0)} thousand have bought. This is ${p(v('Nt') / v('x.3'), 0)} of them. For year ${T + 1} the firm can expect about ${s(v('fc'), 1)} thousand. ${Math.abs(v('fc') / v(`F.${T}`) - 1) < 0.03 || (v('fc') < v(`F.${T}`) && x[T - 1] > x[T - 2]) ? `The model sales of year ${T} are ${s(v(`F.${T}`), 1)}, so the model is at its peak about now. Wait for one more year of sales before you decide on a bigger factory.` : `The model sales of year ${T} are ${s(v(`F.${T}`), 1)}: ${v('fc') < v(`F.${T}`) ? 'they go down now, so the peak is over. This is not the time for a bigger factory.' : 'they still go up, so the peak is not over yet.'}`}${v('x.3') > 3 * v('Nt') ? ' But the peak is not in the data yet, so m is very uncertain. Show a low, a middle and a high case.' : ''}`,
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
        { id: 'a-p10', at: 'a', wrong: '({P}*10+{Q}*{N}/{m})*({m}-{N})', why: 'Your p is ten times too large. One zero is missing after the decimal point.', fix: 'Use the p from the question.' },
        { id: 'a-noshare', at: 'a', wrong: '({P}+{Q}*(1-{N}/{m}))*({m}-{N})', why: 'You let the people without the product do the talking. Word of mouth comes from the people who already have it.', fix: 'Use N ÷ m in the first bracket, not 1 − N ÷ m.' },
        { id: 'c-p10', at: 'c', wrong: '({P}*10+{Q}*{N}/{M})*({M}-{N})', why: 'Your p is ten times too large. One zero is missing after the decimal point.', fix: 'Use the p from the question.' },
        { id: 'c-noshare', at: 'c', wrong: '({P}+{Q}*(1-{N}/{M}))*({M}-{N})', why: 'You let the people without the product do the talking. Word of mouth comes from the people who already have it.', fix: 'Use N ÷ m in the first bracket, not 1 − N ÷ m.' },
        { id: 'b-noshare', at: 'b', wrong: '({P}+{Q}*(1-{N1}/{m}))*({m}-{N1})', why: 'You let the people without the product do the talking. Word of mouth comes from the people who already have it.', fix: 'Use N ÷ m in the first bracket, not 1 − N ÷ m.' },
        { id: 'c-year1', at: 'c', wrong: '{P}*{M}', why: 'This is the number for year 1, when nobody has the product yet. But some people have already bought.', fix: 'Use the whole Bass formula with N = the buyers so far and the larger m.' },
        { id: 'b-totall', at: 'b', wrong: '{N1}+{a}', why: 'You added the new buyers of next year to a total that already holds them. And the question asks only for the new buyers of the second year, not for a total.', fix: 'Use the Bass formula again, with the total after next year as N.' },
        { id: 'b-growq', at: 'b', wrong: '{a}*(1+{Q})', why: 'You let the new buyers grow by q, like a growth rate. But q is a chance to buy because others talk about the product. It works on the share of people who have it.', fix: 'Use the Bass formula again with the total after next year as N.' },
        { id: 'b-growpq', at: 'b', wrong: '{a}*(1+{P}+{Q})', why: 'You let the new buyers grow by p + q, like a growth rate. But p and q are chances to buy, and they work on the people who are left.', fix: 'Use the Bass formula again with the total after next year as N.' },
        { id: 'b-lefta', at: 'b', wrong: '({P}+{Q}*{N1}/{m})*({m}-{a})', why: 'In the last bracket you took off only the buyers of next year. But everybody who already bought one is out of the market, also the buyers so far.', fix: 'Take the whole total after next year off m.' },
        { id: 'b-leftN', at: 'b', wrong: '({P}+{Q}*{N1}/{m})*({m}-{N})', why: 'In the last bracket you took off only the buyers so far. The buyers of next year are out of the market too.', fix: 'Take the whole total after next year off m.' },
        { id: 'b-total', at: 'b', wrong: '{N1}+({P}+{Q}*{N1}/{m})*({m}-{N1})', why: 'You added everybody who bought before. This is the total number of buyers after two years. The question asks only for the new buyers in the second year.', fix: 'Leave the old total out and keep only the Bass formula.' },
        { id: 'a-total', at: 'a', wrong: '{N}+({P}+{Q}*{N}/{m})*({m}-{N})', why: 'You added everybody who bought before. This is the total number of buyers after next year. The question asks only for the new buyers.', fix: 'Leave the old total out and keep only the Bass formula.' },
        { id: 'c-total', at: 'c', wrong: '{N}+({P}+{Q}*{N}/{M})*({M}-{N})', why: 'You added everybody who bought before. This is the total number of buyers after next year. The question asks only for the new buyers.', fix: 'Leave the old total out and keep only the Bass formula.' },
        { id: 'N1-copy', at: 'N1', wrong: '{a}', why: 'This cell only repeats the new buyers of next year. The people who bought before have the product too, so they belong to the total.', fix: 'Old total plus the new buyers of next year.' },
        { id: 'a-pall', at: 'a', wrong: '{P}*{m}+{Q}*{N}/{m}*({m}-{N})', why: 'You multiplied p by the whole market and only the q part by the people who are left. But the people who already have the product do not buy again, so p also counts only for the people who are left.', fix: 'Add p and q × N ÷ m in brackets first. Then multiply both by m − N.' },
        { id: 'a-qall', at: 'a', wrong: '{P}*({m}-{N})+{Q}*{N}', why: 'You multiplied q by the people who have the product, but not by the share who is still left. The people who already have it cannot be talked into buying again.', fix: 'Both parts, p and q × N ÷ m, go times m − N.' },
        { id: 'a-ponly', at: 'a', wrong: '{P}*({m}-{N})', why: 'You counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { id: 'a-qonly', at: 'a', wrong: '{Q}*{N}/{m}*({m}-{N})', why: 'You counted only the people who hear about it from others (q). Some people still buy on their own, and this part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        { id: 'b-pall', at: 'b', wrong: '{P}*{m}+{Q}*{N1}/{m}*({m}-{N1})', why: 'You multiplied p by the whole market and only the q part by the people who are left. But the people who already have the product do not buy again, so p also counts only for the people who are left.', fix: 'Add p and q × N ÷ m in brackets first. Then multiply both by m − N.' },
        { id: 'b-qall', at: 'b', wrong: '{P}*({m}-{N1})+{Q}*{N1}', why: 'You multiplied q by the people who have the product, but not by the share who is still left. The people who already have it cannot be talked into buying again.', fix: 'Both parts, p and q × N ÷ m, go times m − N.' },
        { id: 'b-ponly', at: 'b', wrong: '{P}*({m}-{N1})', why: 'You counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { id: 'b-qonly', at: 'b', wrong: '{Q}*{N1}/{m}*({m}-{N1})', why: 'You counted only the people who hear about it from others (q). Some people still buy on their own, and this part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        { id: 'c-pall', at: 'c', wrong: '{P}*{M}+{Q}*{N}/{M}*({M}-{N})', why: 'You multiplied p by the whole market and only the q part by the people who are left. But the people who already have the product do not buy again, so p also counts only for the people who are left.', fix: 'Add p and q × N ÷ m in brackets first. Then multiply both by m − N.' },
        { id: 'c-qall', at: 'c', wrong: '{P}*({M}-{N})+{Q}*{N}', why: 'You multiplied q by the people who have the product, but not by the share who is still left. The people who already have it cannot be talked into buying again.', fix: 'Both parts, p and q × N ÷ m, go times m − N.' },
        { id: 'c-ponly', at: 'c', wrong: '{P}*({M}-{N})', why: 'You counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { id: 'c-qonly', at: 'c', wrong: '{Q}*{N}/{M}*({M}-{N})', why: 'You counted only the people who hear about it from others (q). Some people still buy on their own, and this part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        { at: 'a', wrong: '({P}+{Q}*{N}/{m})*{m}-{N}', why: 'The brackets are in the wrong place. You multiplied by the whole market first and took off the old buyers afterwards.', fix: 'Put m − N in brackets, then multiply.' },
        { at: 'a', wrong: '({P}+{Q}*{N})*({m}-{N})', why: 'You forgot to divide N by m.', fix: 'q works on the share of people who have it: N ÷ m.' },
        { at: 'a', wrong: '{P}*({m}-{N})', why: 'You left out the imitators.', fix: 'Add q × N ÷ m to p.' },
        { at: 'a', wrong: '{Q}*{N}/{m}*({m}-{N})', why: 'You left out the innovators. Some people buy without hearing about it from others.', fix: 'Add p to q × N ÷ m.' },
        { at: 'a', wrong: '({P}+{Q})*({m}-{N})', why: 'You used q with full strength. Word of mouth depends on how many people already have the product.', fix: 'Multiply q by the share N ÷ m first.' },
        { at: 'a', wrong: '{P}+{Q}*{N}/{m}*({m}-{N})', why: 'Brackets. Only the word-of-mouth part was multiplied by the people who are left, not p.', fix: 'Put p + q × N ÷ m in brackets, then multiply by m − N.' },
        { at: 'a', wrong: '({Q}+{P}*{N}/{m})*({m}-{N})', why: 'You swapped p and q.', fix: 'p stands alone, q belongs to N ÷ m.' },
        { at: 'a', wrong: '({P}+{Q}*{N}/{m})*{N}', why: 'You multiplied by the people who already have one. They do not buy again.', fix: 'Multiply by the people who are left: m − N.' },
        { at: 'N1', wrong: '{N}*(1+{P}+{Q}*{N}/{m})', why: 'You let the old total grow by the chance to buy. But this chance is for the people who do not have the product yet, not for the people who have it.', fix: 'New total = old total plus the new buyers of next year.' },
        { at: 'N1', wrong: '{N}*(1+{P}+{Q})', why: 'You let the old total grow by p + q, like a growth rate. But p and q are chances to buy for the people who do not have the product yet.', fix: 'New total = old total plus the new buyers of next year.' },
        { at: 'N1', wrong: '2*{N}', why: 'You doubled the old total. The number of new buyers comes from the Bass formula.', fix: 'New total = old total plus the new buyers of next year.' },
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
        { at: 'b', wrong: '({P}+{Q}*{a}/{m})*({m}-{a})', why: 'Your total after next year holds only the new buyers of next year. The buyers so far are not in it.', fix: 'Add the buyers so far to the new buyers. Use this total as N in both places of the formula.' },
        { at: 'c', wrong: '({P}+{Q}*{N}/{m})*({M}-{N})', why: 'You changed m in only one place.', fix: 'm appears twice in the formula.' },
        { at: 'c', wrong: '{a}*{M}/{m}', why: 'You made the forecast larger by the same share as the market.', fix: 'The share of owners gets smaller in a larger market, so word of mouth is weaker. Use the formula again.' },
        { at: 'b', wrong: '2*{a}', why: 'You doubled the forecast of next year.', fix: 'Use the Bass formula again with the new total.' },
        { at: 'a', wrong: '({P}-{Q}*{N}/{m})*({m}-{N})', why: 'You subtracted the word-of-mouth part. Owners who talk about the product bring more buyers, not fewer.', fix: 'Add q × N ÷ m to p.' },
        { at: 'a', wrong: '({P}+{Q}*({m}-{N})/{m})*({m}-{N})', why: 'You let the people without the product do the talking. Word of mouth comes from the people who already have it.', fix: 'Use N ÷ m in the first bracket.' },
        { at: 'a', wrong: '{P}*{m}', why: 'This is the number for year 1, when nobody has the product yet.', fix: 'Use the whole Bass formula with N = the buyers so far.' },
        { at: 'a', wrong: '{P}+{Q}*{N}/{m}', why: 'This is only the chance that one person buys. It is not yet a number of buyers.', fix: 'Multiply it by the people who are left: m − N.' },
        { at: 'a', wrong: '{P}*{Q}*{N}/{m}*({m}-{N})', why: 'You multiplied p by the word-of-mouth part. Innovators and imitators are two groups of buyers, so their chances are added.', fix: 'Put a plus between p and q × N ÷ m.' },
        { at: 'a', wrong: '({P}+{Q}*{N}/{m})*({m}+{N})', why: 'You added the old buyers to the market. They already have the product, so they are out of it.', fix: 'Multiply by m − N.' },
        { at: 'b', wrong: '{a}', why: 'You used the number of next year once more. But then more people have the product and fewer are left.', fix: 'Use the Bass formula again with the new total.' },
        { at: 'b', wrong: '{a}+({a}-{N})', why: 'You continued in a straight line. The buyers so far come from several years, so this difference is not a yearly step.', fix: 'Use the Bass formula again with the new total.' },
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
      text: `<p>${f} thinks about launching ${g}. The market is ${m} thousand buyers, p = ${P} and q = ${Q}. Each buyer takes one unit. Each unit brings a margin of ${k} DKK (what is left of the price after the cost of the unit). The launch costs ${n(inv, 0)} thousand DKK today. The firm looks at the first ${T} years and uses an interest rate of ${ps(i)}.</p><p>How many new buyers come in year 5? What is the present value (the value today) of the margins of all five years? What is the NPV? Should the firm launch, if only these five years count?</p>`,
      how: 'First forecast the new buyers of each year with the Bass model. Then multiply by the margin. Money that comes later is worth less today, because money of today can earn interest. So move each year back to today: divide by (1 + rate)^year. Last, subtract the launch cost.',
      vars: `m = ${m} thousand · p = ${P} · q = ${Q} · margin = ${k} · launch = ${n(inv, 0)} thousand · rate = ${ps(i)}`,
      data: [['m (1,000 buyers)', K('m', m)], ['p', K('P', P)], ['q', K('Q', Q)], ['Margin per unit', K('k', k)], ['Interest rate', K('i', i)], ['Launch cost (1,000 DKK)', K('I', inv)], ['Year', 'Total before', 'New buyers'], ...Array.from({ length: T }, (_, j) => [K(`y.${j + 1}`, j + 1), ...(j ? [''] : [K('z0', 0)])])],
      along: 'y',
      steps: [
        ...Array.from({ length: T }, (_, j) => j + 1).flatMap((t) => [{ ...S(`n${t}`, `New buyers in year ${t}`, `({$P}+{$Q}*${t === 1 ? '{z0}' : `{N${t - 1}}`}/{$m})*({$m}-${t === 1 ? '{z0}' : `{N${t - 1}}`})`, t === 1 ? 'the Bass formula. Nobody has it yet, so the result is just p times m. With the $ signs you can fill this formula down to year 5' : `the same formula, filled down. N is the total after year ${t - 1}`, 'num'), place: `C${t + 7}` }, ...(t < T ? [{ ...S(`N${t}`, `Total after year ${t}`, t === 1 ? '{z0}+{n1}' : `{N${t - 1}}+{n${t}}`, `old total plus the new buyers. It stands in the row of year ${t + 1}, because that year needs it`, 'num'), place: `B${t + 8}` }] : [])]),
        B('w', 5, 'Value today', (t) => `{n${t}}*{$k}/(1+{$i})^{y.${t}}`, 'buyers times margin, divided by (1 + rate) to the power of the year. The buyers are in thousands, so the result is in 1,000 DKK', 'n2'),
        S('pv', 'Present value of the margins', 'SUM({w})', 'the values of the five years added', 'n2'), S('npv', 'NPV', '{pv}-{I}', 'present value of the margins minus the launch cost', 'n2'),
      ],
      more: (at, fill) => { // another layout: margin and present value of each year in their own columns
        const ts = [1, 2, 3, 4, 5], col = (C, f) => Object.fromEntries(ts.map((t) => [`${C}${t}`, fill(f(t))]));
        const R = (t) => t + 7, on = (C, f) => Object.fromEntries(ts.map((t) => [`${C}${R(t)}`, `=${f(R(t), t)}`]));
        const later = 'Use only the new buyers of each year.', own = 'Divide each year by (1 + rate) to the power of its own year.';
        return [{ alt: { U8: '=$B$2*$B$1', V8: '=U8', ...Object.fromEntries(ts.slice(1).flatMap((t) => [[`U${R(t)}`, `=($B$2+$B$3*V${R(t) - 1}/$B$1)*($B$1-V${R(t) - 1})`], [`V${R(t)}`, `=V${R(t) - 1}+U${R(t)}`]])), ...on('W', (r) => `U${r}*$B$4/(1+$B$5)^A${r}`), G1: '=SUM(W8:W12)', G2: '=G1-B6' }, answers: ['U12', 'G1', 'G2', ''], // the total AFTER each year stands next to the new buyers
          names: Object.fromEntries(ts.flatMap((t) => [[`U${R(t)}`, `New buyers in year ${t}`], [`V${R(t)}`, `Total after year ${t}: old total plus the new buyers`], [`W${R(t)}`, `Present value of year ${t}: new buyers times margin, divided by (1 + rate) to the power of the year`]]).concat([['G1', 'Present value of the margins: the five present values added'], ['G2', 'NPV: present value of the margins minus the launch cost']])),
          lib: [
            ...bassCol('aft', 5, (t) => (t === 1 ? 'B8' : `V${R(t) - 1}`), (t) => `U${R(t)}`, ['$B$1', '$B$2', '$B$3'], [], (t) => `A${R(t)}`),
            { id: 'aft-Dnew', step: 'V9', over: Object.fromEntries([2, 3, 4, 5].map((t) => [`V${R(t)}`, `=U${R(t)}`])), why: 'This total holds only the new buyers of one year. The people who bought earlier have the product too.', fix: 'New total = old total plus the new buyers of one more year. Correct the later rows in the same way.' },
            { id: 'aft-Eall', step: 'W9', over: on('W', (r) => `V${r}*$B$4/(1+$B$5)^A${r}`), why: 'You took the margin on all owners so far. Then the early buyers pay again in every year.', fix: later },
            { id: 'aft-Eonce', step: 'W9', over: on('W', (r) => `U${r}*$B$4/(1+$B$5)`), why: 'You divided every year only once by (1 + rate). Money of a later year must be moved back more years.', fix: own },
            { id: 'aft-Efive', step: 'W8', over: on('W', (r) => `U${r}*$B$4/(1+$B$5)^5`), why: 'You moved every year back five years. Only the money of year 5 comes that late.', fix: own },
            { id: 'aft-Eearly', step: 'W9', over: Object.fromEntries([2, 3, 4, 5].map(R).map((r) => [`W${r}`, `=U${r}*$B$4/(1+$B$5)^(A${r}-1)`])), why: 'You moved each year back one year too little. The first money comes at the end of year 1, not today.', fix: 'Use the year itself as the power.' },
            { id: 'aft-Esimple', step: 'W9', over: on('W', (r) => `U${r}*$B$4/(1+$B$5*A${r})`), why: 'You used simple interest. The money also earns interest on interest.', fix: own },
            { id: 'aft-Etimes', step: 'W8', over: on('W', (r) => `U${r}*$B$4*(1+$B$5)^A${r}`), why: 'You multiplied by (1 + rate). That moves money into the future.', fix: 'Divide, to move it back to today.' },
            { id: 'aft-Emargin', step: 'W8', over: on('W', (r) => `U${r}/(1+$B$5)^A${r}`), why: 'You moved the buyers back to today, not the money. The margin per unit is missing.', fix: 'Multiply the new buyers by the margin first.' },
          ] }, { alt: { ...Object.fromEntries(ts.slice(1).map((t) => [`B${R(t)}`, `=B${R(t) - 1}+C${R(t) - 1}`])), ...on('C', (r) => `($B$2+$B$3*B${r}/$B$1)*($B$1-B${r})`), ...on('D', (r) => `C${r}*$B$4`), ...on('E', (r) => `D${r}/(1+$B$5)^A${r}`), G1: '=SUM(E8:E12)', G2: '=G1-B6' }, answers: ['C12', 'G1', 'G2', ''], // the year table on the sheet
          names: Object.fromEntries(ts.flatMap((t) => [...(t > 1 ? [[`B${R(t)}`, `Total before year ${t}`]] : []), [`C${R(t)}`, `New buyers in year ${t}`], [`D${R(t)}`, `Margin of year ${t}: new buyers times margin per unit`], [`E${R(t)}`, `Present value of year ${t}: margin divided by (1 + rate) to the power of the year`]]).concat([['G1', 'Present value of the margins: the five present values added'], ['G2', 'NPV: present value of the margins minus the launch cost']])),
          lib: [
            ...['C9'].map((st, k) => ({ id: `tab-allm${k}`, step: st, over: Object.fromEntries([1, 2, 3, 4, 5].filter((t) => k !== 0 || t > 1).map((t) => [`C${R(t)}`, `=($B$2+$B$3*B${R(t)}/$B$1)*$B$1`])), why: 'You multiplied by the whole market in every year. But the people who already have the product do not buy again.', fix: 'Multiply by the people who are left: m minus the total before the year. Correct every row in the same way.' })),
            { id: 'tab-Tnew', step: 'B10', over: Object.fromEntries([2, 3, 4, 5].map((t) => [`B${R(t)}`, `=C${R(t) - 1}`])), why: 'Your total before the year holds only the new buyers of the last year. The buyers of the earlier years have the product too.', fix: 'New total = old total plus the new buyers of the last year. Correct the later rows in the same way.' },
            ...bassCol('tab', 5, (t) => `B${R(t)}`, (t) => `C${R(t)}`, ['$B$1', '$B$2', '$B$3'], [], (t) => `A${R(t)}`),
            { id: 'tab-Dall', step: 'D11', over: on('D', (r) => `(B${r}+C${r})*$B$4`), why: 'You took the margin on all owners so far. Then the early buyers pay again in every year.', fix: later },
            { id: 'tab-Dold', step: 'D11', over: on('D', (r) => `B${r}*$B$4`), why: 'You took the margin on the people who bought in earlier years. They have already paid.', fix: later },
            { id: 'tab-Dcost', step: 'D11', over: on('D', (r) => `C${r}*$B$4-$B$6/5`), why: 'You spread the launch cost over the five years. But it is paid once, today, and it is subtracted only in the NPV.', fix: 'Margin of the year = new buyers times margin per unit. Nothing more.' },
            { id: 'tab-Dcost1', step: 'D8', over: { D8: '=C8*$B$4-$B$6' }, why: 'You took the launch cost off the money of year 1. But it is paid today, and it is subtracted only in the NPV.', fix: 'Margin of the year = new buyers times margin per unit. Nothing more.' },
            { id: 'tab-Eearly', step: 'E11', over: on('E', (r) => `D${r}/(1+$B$5)^(A${r}-1)`), why: 'You moved each year back one year too little. The first money comes at the end of year 1, not today.', fix: 'Use the year itself as the power.' },
            { id: 'tab-Elate', step: 'E11', over: on('E', (r) => `D${r}/(1+$B$5)^(A${r}+1)`), why: 'You moved each year back one year too far.', fix: 'Use the year itself as the power.' },
            { id: 'tab-Eonce', step: 'E11', over: on('E', (r) => `D${r}/(1+$B$5)`), why: 'You divided every year only once by (1 + rate). Money of a later year must be moved back more years.', fix: own },
            { id: 'tab-Eoncet', step: 'E11', over: on('E', (r) => `D${r}/${+(1 + i).toFixed(4)}`), why: 'You divided every year only once by (1 + rate). Money of a later year must be moved back more years.', fix: own },
            ...[2, 3, 4, 5].map((t) => ({ id: `tab-Erep${t}`, step: `E${R(t)}`, wrong: `=D${R(t)}/(1+$B$5)^${t - 1}`, why: `You moved the money of year ${t} back only ${t - 1} year${t > 2 ? 's' : ''}. The power in this row must be ${t}. This often happens when you copy the formula of the row above.`, fix: own })),
            { id: 'tab-Efivet', step: 'E9', over: on('E', (r) => `D${r}/${+(1 + i).toFixed(4)}^5`), why: 'You moved every year back five years. Only the money of year 5 comes that late.', fix: own },
            { id: 'tab-Clate', step: 'C10', over: Object.fromEntries([2, 3, 4, 5].map((t) => [`C${R(t)}`, `=($B$2+$B$3*B${R(t) - 1}/$B$1)*($B$1-B${R(t) - 1})`])), why: 'You took the total before the year from the row above. So N is one year too old, and the buyers of the last year are missing in it.', fix: 'Use the total before the year from the same row. Correct every year in the same way.' },
            { id: 'tab-Esub', step: 'E11', over: on('E', (r) => `D${r}*(1-$B$5)^A${r}`), why: 'You took the rate off as a percentage each year. Moving money back means dividing by 1 + rate.', fix: own },
            { id: 'tab-Erate', step: 'E11', over: on('E', (r) => `D${r}/$B$5^A${r}`), why: 'You divided by the rate alone. After one year the money has grown to 1 + rate, so the 1 belongs in the bracket.', fix: own },
            { id: 'tab-Esimple', step: 'E11', over: on('E', (r) => `D${r}/(1+$B$5*A${r})`), why: 'You used simple interest. The money also earns interest on interest.', fix: own },
            { id: 'tab-Emargin', step: 'E11', over: on('E', (r) => `C${r}/(1+$B$5)^A${r}`), why: 'You moved the buyers back to today, not the money. The margin per unit is missing.', fix: 'Multiply the new buyers by the margin first.' },
            { id: 'tab-NPVsum', step: 'G2', wrong: '=SUM(D8:D12)-B6', why: 'You used the margins without moving them back to today.', fix: 'Use the present value of the margins.' },
            { id: 'tab-NPV2', step: 'G2', wrong: '=NPV(B5,E8:E12)-B6', why: 'You moved the money back to today twice. Your column already holds present values.', fix: 'Add the column and subtract the launch cost.' },
            { id: 'tab-PV2', step: 'G1', wrong: '=NPV(B5,E8:E12)', why: 'You moved the money back to today twice. Your column already holds present values.', fix: 'Just add the column.' },
          ] }, { alt: { ...col('S', (t) => `1/(1+{i})^{y.${t}}`), ...col('T', (t) => `{n${t}}*{k}*S${t}`), [at.pv]: '=SUM(T1:T5)' }, // a column of discount factors
          names: Object.fromEntries(ts.flatMap((t) => [[`S${t}`, `Discount factor of year ${t}: 1 divided by (1 + rate) to the power of the year`], [`T${t}`, `Present value of year ${t}: new buyers times margin times the discount factor`]])),
          lib: [
            { id: 'S-simple', step: 'S2', over: col('S', (t) => `1/(1+{i}*{y.${t}})`), why: 'You used simple interest: rate times years. The money also earns interest on interest, so the factor must use a power.', fix: 'Use 1 divided by (1 + rate) to the power of the year.' },
            { id: 'S-early', step: 'S1', over: col('S', (t) => `1/(1+{i})^({y.${t}}-1)`), why: 'Your factors are one year too early: year 1 gets the factor 1, as if its money came today. But the first money comes at the end of year 1.', fix: 'Use the year itself as the power.' },
            { id: 'S-late', step: 'S1', over: col('S', (t) => `1/(1+{i})^({y.${t}}+1)`), why: 'Your factors are one year too late. The money of year 1 must be moved back only one year.', fix: 'Use the year itself as the power.' },
            { id: 'S-once', step: 'S2', over: col('S', (t) => `1/(1+{i})`), why: 'You used the factor of one year for every year. Money of a later year must be moved back more years.', fix: 'Use the year as the power.' },
            { id: 'S-turn', step: 'S1', over: col('S', (t) => `(1+{i})^{y.${t}}`), why: 'This is a growth factor. It moves money into the future, so the later years become worth more.', fix: 'Turn it round: 1 divided by (1 + rate) to the power of the year.' },
            { id: 'S-minus', step: 'S1', over: col('S', (t) => `(1-{i})^{y.${t}}`), why: 'You took the rate off as a percentage each year. Moving money back means dividing by 1 + rate.', fix: 'Use 1 divided by (1 + rate) to the power of the year.' },
            { id: 'S-minus1', step: 'S1', over: col('S', (t) => `1-{i}*{y.${t}}`), why: 'You took the rate off once for every year. Moving money back means dividing by 1 + rate, once for every year.', fix: 'Use 1 divided by (1 + rate) to the power of the year.' },
          ] }, { alt: { ...col('H', (t) => `{n${t}}*{k}`), ...col('I', (t) => `H${t}/(1+{i})^{y.${t}}`), [at.pv]: '=SUM(I1:I5)' },
          names: Object.fromEntries(ts.flatMap((t) => [[`H${t}`, `Margin of year ${t}: new buyers times margin per unit`], [`I${t}`, `Present value of year ${t}: margin divided by (1 + rate) to the power of the year`]])),
          lib: [
            { id: 'all-m', step: at.n2, over: { [at.n2]: fill('({P}+{Q}*{N1}/{m})*{m}'), [at.n3]: fill('({P}+{Q}*{N2}/{m})*{m}'), [at.n4]: fill('({P}+{Q}*{N3}/{m})*{m}'), [at.n5]: fill('({P}+{Q}*{N4}/{m})*{m}') }, why: 'You multiplied by the whole market in every year. But the people who already have the product do not buy again.', fix: 'Multiply by the people who are left: m − N. Do this in every year after year 1.' },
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
        // the interest factor typed as a number, for example 1.07
        { id: 'pv-29t', at: 'pv', wrong: `{k}*({n1}+{n2}+{n3}+{n4}+{n5})/${+(1 + i).toFixed(4)}^5`, why: 'You added all five years and moved the whole sum back five years. The money of the earlier years comes sooner.', fix: 'Divide each year by (1 + rate) to the power of its own year, then add.' },
        { id: 'pv-onet', at: 'pv', wrong: `{k}*({n1}+{n2}+{n3}+{n4}+{n5})/${+(1 + i).toFixed(4)}`, why: 'You moved the money of every year back only one year. The later years must be moved back more years.', fix: 'Divide each year by (1 + rate) to the power of its own year, then add.' },
        { id: 'pv-1000', at: 'pv', wrong: '{k}*1000*({n1}/(1+{i})^1+{n2}/(1+{i})^2+{n3}/(1+{i})^3+{n4}/(1+{i})^4+{n5}/(1+{i})^5)', why: 'You multiplied by 1,000. But the buyers are counted in thousands, so buyers times margin already gives thousands of DKK, as the question asks.', fix: 'Leave the 1,000 out.' },
        { id: 'pv-tot4', at: 'pv', wrong: '{k}*{N4}/(1+{i})^5', why: 'You added up the buyers and moved all their money back five years at once. But the early buyers pay earlier, so their money is moved back fewer years. The buyers of year 5 are missing too.', fix: 'Work out the value of each year: new buyers of the year times margin, divided by (1 + rate) to the power of the year. Then add the five values.' },
        ...[1, 2, 3, 4, 5].map((t) => ({ id: `pv-only${t}`, at: 'pv', wrong: `{k}*{n${t}}/(1+{i})^${t}`, why: `This is the value of year ${t} only. The other four years bring money too.`, fix: 'Do the same for every year: buyers times margin, divided by (1 + rate) to the power of the year. Then add the five years.' })),
        { id: 'pv-npvall', at: 'pv', wrong: '{k}*NPV({i},{n1},{N1},{n2},{N2},{n3},{N3},{n4},{N4},{n5})', why: 'Your range also holds the totals after each year. NPV then counts them as money of extra years.', fix: 'Give NPV only the new buyers of the five years, or divide each year by (1 + rate)^year yourself and add up.' },
        ...[1, 5].map((t) => ({ id: `npv-I${t}`, at: 'npv', wrong: `{pv}-{I}/(1+{i})^${t}`, why: `You moved the launch cost back ${t === 1 ? 'one year' : 'five years'}. But it is paid today, so it is worth its full amount already.`, fix: 'Subtract the launch cost just as it is.' })),
        { id: 'npv-pvdisc', at: 'npv', wrong: '({pv}-{I})/(1+{i})^5', why: 'You moved the result back five years. But the present value of the margins is already a value of today, and the launch cost is paid today.', fix: 'Subtract the launch cost from the present value and stop there.' },
        { id: 'npv-pvdisc1', at: 'npv', wrong: '({pv}-{I})/(1+{i})', why: 'You moved the result back one more year. But the present value of the margins is already a value of today, and the launch cost is paid today.', fix: 'Subtract the launch cost from the present value and stop there.' },
        { id: 'npv-Iup', at: 'npv', wrong: '{pv}-{I}*(1+{i})', why: 'You added one year of interest to the launch cost. But it is paid today, so it is already money of today.', fix: 'Subtract the launch cost just as it is.' },
        { id: 'npv-5I', at: 'npv', wrong: '{pv}-5*{I}', why: 'You subtracted the launch cost once for every year. But it is paid only once, today.', fix: 'Subtract the launch cost one time.' },
        ...[3, 4].map((t) => ({ id: `N${t}-copy`, at: `N${t}`, wrong: `{N${t - 1}}`, why: `This cell only repeats the total after year ${t - 1}. The new buyers of year ${t} are missing.`, fix: `Old total plus the new buyers of year ${t}.` })),
        ...[2, 3, 4].map((t) => ({ id: `N${t}-new`, at: `N${t}`, wrong: `{n${t}}`, why: `This cell holds only the new buyers of year ${t}. The people who bought earlier have the product too.`, fix: `Old total plus the new buyers of year ${t}.` })),
        ...[1, 2, 3, 4, 5].map((t) => ({ id: `pv-same${t}`, at: 'pv', wrong: `{k}*{n${t}}*(1-(1+{i})^-5)/{i}`, why: `You used the buyers of year ${t} for all five years, as if every year were the same. That is what PV does: it needs one equal amount per year. But in the Bass model each year has its own number of buyers.`, fix: 'Move each year back on its own: buyers of this year times margin, divided by (1 + rate) to the power of the year. Then add the five years.' })),
        { id: 'pv-avg', at: 'pv', wrong: '{k}*({n1}+{n2}+{n3}+{n4}+{n5})/5*(1-(1+{i})^-5)/{i}', why: 'You used the average buyers for every year. But the later years have other numbers of buyers than the first ones, and later money is worth less.', fix: 'Move each year back on its own, then add the five years.' },
        { id: 'pv-one', at: 'pv', wrong: '{k}*({n1}+{n2}+{n3}+{n4}+{n5})/(1+{i})', why: 'You added the five years and moved everything back only one year. The later years must be moved back more years.', fix: 'Divide each year by (1 + rate) to the power of its own year, then add.' },
        { id: 'pv-late', at: 'pv', wrong: '{k}*({n1}/(1+{i})^2+{n2}/(1+{i})^3+{n3}/(1+{i})^4+{n4}/(1+{i})^5+{n5}/(1+{i})^6)', why: 'You moved every year back one year too far. That happens when an amount of today is put inside NPV together with the later years.', fix: 'Use the year itself as the power: year 1 gets power 1.' },
        { id: 'all-p', at: 'n2', over: { n2: '{P}*({m}-{N1})', n3: '{P}*({m}-{N2})', n4: '{P}*({m}-{N3})', n5: '{P}*({m}-{N4})' }, why: 'In every year you counted only the people who buy on their own (p). From year 2 on, some people also buy because others tell them about it. This word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N. N is everybody who bought in the years before. Do this in every year after year 1.' },
        { id: 'all-new', at: 'n3', over: { n3: '({P}+{Q}*{n2}/{m})*({m}-{n2})', n4: '({P}+{Q}*{n3}/{m})*({m}-{n3})', n5: '({P}+{Q}*{n4}/{m})*({m}-{n4})' }, why: 'You used only the new buyers of the year before as N. But the buyers of the earlier years have the product too. They also talk about it, and they do not buy again.', fix: 'N is the total of all years before. In year 3 use year 1 + year 2, in year 4 add year 3 too, and so on.' },
        { id: 'n3-p', at: 'n3', wrong: '{P}*({m}-{N2})', why: 'In year 3 you counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { id: 'n4-p', at: 'n4', wrong: '{P}*({m}-{N3})', why: 'In year 4 you counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { id: 'n2-q', at: 'n2', wrong: '{Q}*{N1}/{m}*({m}-{N1})', why: 'You counted only the people who buy because others tell them about it (q). Some people still buy on their own. This part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        { id: 'n4-q', at: 'n4', wrong: '{Q}*{N3}/{m}*({m}-{N3})', why: 'You counted only the people who buy because others tell them about it (q). Some people still buy on their own. This part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        { id: 'n2-plus', at: 'n2', wrong: '({P}+{Q}*{N1}/{m})*({m}+{N1})', why: 'You added the people who already bought to the market. But they have the product and do not buy again.', fix: 'Subtract them: multiply by m − N.' },
        { id: 'n2-same', at: 'n2', wrong: '{n1}', why: 'You used the number of year 1 again. But in year 2 the first buyers tell others about the product, and fewer people are left.', fix: 'Use the Bass formula with N = the buyers of year 1.' },
        { at: 'n1', wrong: '({P}+{Q})*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n1', wrong: '{Q}*{m}', why: 'You used q in year 1. But nobody has the product yet, so nobody can tell others about it.', fix: 'In year 1 only p counts: p × m.' },
        { at: 'n5', wrong: '{P}*({m}-{N4})', why: 'In year 5 you counted only the people who buy on their own (p). The word-of-mouth part (q) is missing.', fix: 'Add q × N ÷ m to p, before you multiply by m − N.' },
        { at: 'n5', wrong: '({P}+{Q}*{N4}/{m})*{m}', why: 'You multiplied by the whole market. But the people who already have the product do not buy again.', fix: 'Multiply p + q × N ÷ m by the people who are left: m − N. N is the total after year 4.' },
        { at: 'n5', wrong: '{Q}*{N4}/{m}*({m}-{N4})', why: 'You counted only the people who buy because others tell them about it (q). Some people still buy on their own. This part (p) is missing.', fix: 'Add p to q × N ÷ m, before you multiply by m − N.' },
        { at: 'n5', wrong: '({P}+{Q}*{n4}/{m})*({m}-{n4})', why: 'You used only the new buyers of year 4 as N. But the buyers of the earlier years have the product too.', fix: 'Add the new buyers of years 1 to 4. This total is N.' },
        { at: 'n5', wrong: '({Q}+{P}*{N4}/{m})*({m}-{N4})', why: 'You swapped p and q. p stands alone, and q is multiplied by the share of people who have the product.', fix: 'Write p first, then q × N ÷ m.' },
        { at: 'n5', wrong: '({P}+{Q})*({m}-{N4})', why: 'You let q work with full strength. Word of mouth depends on the share of people who already have the product.', fix: 'Multiply q by N ÷ m first.' },
        { at: 'n5', wrong: '{N4}+({P}+{Q}*{N4}/{m})*({m}-{N4})', why: 'This is the total after year 5. The question asks only for the new buyers of year 5.', fix: 'Leave out the buyers of the years before.' },
        { at: 'n5', wrong: '{P}+{Q}*{N4}/{m}', why: 'This is only the chance that one person buys. It is not yet a number of buyers.', fix: 'Multiply p + q × N ÷ m by the people who are left: m − N. N is the total after year 4.' },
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
        { at: 'npv', wrong: '{pv}+{I}', why: 'You added the launch cost. But the firm has to pay it.', fix: 'Subtract the launch cost from the present value.' },
        { at: 'npv', wrong: '{pv}-{I}/(1+{i})', why: 'You moved the launch cost back one year. But it is paid today, so it is already money of today.', fix: 'Subtract the launch cost as it is.' },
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

// the long table: read the peak and the size of the factory from it
const plan = {
  id: 'bass-year-plan', title: 'Plan the factory year by year', ch: 'The model',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P, Q, m } = par(r), T = 15, x = sales(P, Q, m, T).map((q) => q[1]), top = Math.max(...x), cap = Math.round((top * r.pick([0.6, 0.7, 0.8])) / 500) * 500, N = (i) => (i === 1 ? '{T0}' : `{T.${i - 1}}`), form = Math.log(Q / P) / (P + Q);
    return {
      text: `<p>${f} launches ${g}. It expects m = ${n(m, 0)} buyers in total, p = ${P} and q = ${Q}. The factory can make <b>${n(cap, 0)}</b> a year.</p><p>Fill in the table for ${T} years with the Bass model. In which year are the most new buyers, and how many are they? In which year is the factory too small for the first time? And in how many of the ${T} years is it too small?</p>`,
      how: 'New buyers = (p + q × N ÷ m) × (m − N), with N = the total at the end of the year before. Write the formula once with $ signs on m, p and q, and fill it down. Then let Excel search in the table: MAX finds the largest number, and MATCH finds its row.',
      vars: `m = ${n(m, 0)} · p = ${P} · q = ${Q} · factory = ${n(cap, 0)} a year`,
      data: [['Market size m', K('m', m)], ['Innovation p', K('P', P)], ['Imitation q', K('Q', Q)], ['Factory per year', K('cap', cap)], ['Year', 'New buyers', 'Total so far'], [0, 0, K('T0', 0)], ...Array.from({ length: T }, (_, i) => [K(`y.${i + 1}`, i + 1)])],
      along: 'y',
      steps: [
        { ...B('x', T, 'New buyers', (i) => `({$P}+{$Q}*${N(i)}/{$m})*({$m}-${N(i)})`, 'the Bass formula. N is the total in the row above', 'n2'), place: 'B' },
        { ...B('T', T, 'Total so far', (i) => `${N(i)}+{x.${i}}`, 'total of the row above plus the new buyers', 'n2'), place: 'C' },
        B('over', T, 'Factory too small? (1 = yes)', (i) => `IF({x.${i}}>{$cap},1,0)`, '1 when more people want to buy than the factory can make', 'num'),
        S('h', 'Most new buyers in one year', 'MAX({x})', 'the largest number in the column', 'n2'), S('t', 'Year with the most new buyers', 'INDEX({y},MATCH({h},{x},0))', 'MATCH finds the row of the largest number, and INDEX reads the year in this row', 'int'),
        S('first', 'First year when the factory is too small', 'INDEX({y},MATCH(1,{over},0))', 'the row with the first 1', 'int'), S('cnt', 'Years when the factory is too small', 'SUM({over})', 'all the 1s added', 'int'),
      ],
      check: (v) => { const L = x.slice().sort((a, b) => b - a); return L[0] / L[1] > 1.004 && v('t') < T && v('first') > 2 && x.every((q) => Math.abs(q / cap - 1) > 0.01) && Math.round(form) !== v('t'); },
      answers: [{ label: 'Year with the most new buyers', of: 't', dp: 0 }, { label: 'New buyers in this year', of: 'h' }, { label: 'First year when the factory is too small', of: 'first', dp: 0, how: 'Go down the column of new buyers. Where is it above the factory size for the first time?' }, { label: 'Number of years when it is too small', of: 'cnt', dp: 0, how: 'Count the years with more new buyers than the factory can make. COUNTIF can do this in one cell.' }],
      slips: [
        ...[['m', (N1) => `({$P}+{$Q}*${N1}/{$m})*{$m}`, 'You multiplied by the whole market. People who already bought one do not buy again.', 'Multiply by m − N.'], ['share', (N1) => `({$P}+{$Q}*${N1})*({$m}-${N1})`, 'You forgot to divide N by m.', 'q works on the share of people who have it: N ÷ m.'], ['q', (N1) => `{$P}*({$m}-${N1})`, 'You left out the imitators.', 'Add q × N ÷ m to p.'], ['br', (N1) => `{$P}+{$Q}*${N1}/{$m}*({$m}-${N1})`, 'The brackets are missing, so p is not multiplied by the people who are left.', 'Put p + q × N ÷ m in brackets.']].map(([id, w, why, fix]) => ({ id: `x-${id}`, at: 'x', wrong: (i) => w(N(i)), why, fix })),
        { id: 't-formula', at: 't', wrong: 'ROUND(LN({Q}/{P})/({P}+{Q}),0)', why: 'You used the formula for the peak time. It sees time as flowing. In a table by years the peak comes later, and the factory works by years.', fix: 'Read the peak from the table.' },
        { id: 'h-formula', at: 'h', wrong: '{m}*({P}+{Q})^2/(4*{Q})', why: 'You used the formula for the height of the peak. It is close, but the question asks for the number in the table.', fix: 'Use MAX on the column of new buyers.' },
        { id: 'first-total', at: 'first', wrong: `INDEX({y},MATCH({cap},{T},1)+1)`, why: 'You compared the factory with the total of all years. But the factory makes this number every year.', fix: 'Compare it with the new buyers of each year.' },
        { id: 'cnt-ok', at: 'cnt', wrong: `${T}-SUM({over})`, why: 'You counted the years when the factory is large enough.', fix: 'Count the years with more new buyers than the factory can make.' },
        { id: 't-last', at: 't', wrong: 'MAX({y})', why: 'You took the last year of the table. It has the highest total, but not the most new buyers.', fix: 'Look at the column of new buyers.' },
      ],
      meaning: (v) => `The most new buyers come in year ${v('t')}: ${n(v('h'), 0)}. The factory makes only ${n(cap, 0)}, so it is too small in ${v('cnt')} years, for the first time in year ${v('first')}. Before you build a bigger one, think of the years after the peak: then the big factory stands half empty. The firm could also build stock early, buy from a partner, or keep the price high in the busy years. (The formula for the peak says ${s(form, 1)} years. For planning, use the table.)`,
    };
  },
};

// three cases side by side
const cases = {
  id: 'bass-cases', title: 'Low, middle and high case', ch: 'Fit and forecast',
  gen(r) {
    const f = firm(r), g = r.pick(PROD), { P } = par(r), T = 5, mid = r.step(80, 200, 10), M = [Math.round(mid * 0.6), mid, Math.round(mid * 1.5)], q0 = r.step(0.36, 0.46, 0.01), Q = [+(q0 - 0.08).toFixed(2), q0, +(q0 + 0.08).toFixed(2)], k = r.step(200, 600, 50), i = r.step(0.06, 0.12, 0.01), val = [0, 1, 2].map((c) => sales(P, Q[c], M[c], T).reduce((a, [t, x]) => a + (x * k) / (1 + i) ** t, 0)), I = Math.round(r.pick([val[0] * 0.85, val[0] * 1.2, val[1] * 0.85, val[1] * 1.15, val[2] * 0.9, val[2] * 1.15]) / 100) * 100;
    const nm = ['Low', 'Middle', 'High'], col = ['BC', 'DE', 'FG'], cs = [0, 1, 2], good = val.filter((x) => x > I).length;
    return {
      text: `<p>${f} thinks about launching ${g}. Nobody knows the market size m and the word of mouth q for sure, so it works with three cases (buyers in thousands):</p>${table(['', ...nm], [['Market size m', ...M], ['Imitation q', ...Q]])}<p>In all cases p = ${P}, the margin per unit is ${k} DKK, the interest rate is ${ps(i)}, and the launch costs ${n(I, 0)} thousand DKK today. The firm looks at ${T} years.</p><p>What is the NPV in each case? What do you tell the boss?</p>`,
      how: 'Make the Bass table three times, side by side: new buyers and total for each case. Then NPV = margin × NPV(rate, new buyers) − launch cost. The Excel function NPV moves every year back to today.',
      vars: `m = ${M.join(', ')} · q = ${Q.join(', ')} · p = ${P} · margin = ${k} · rate = ${ps(i)} · launch = ${n(I, 0)}`,
      data: [['', ...nm], ['Market size m', ...M.map((x, c) => K(`m${c}`, x))], ['Imitation q', ...Q.map((x, c) => K(`q${c}`, x))], ['Innovation p', K('P', P)], ['Margin per unit', K('k', k)], ['Interest rate', K('i', i)], ['Launch cost (1,000 DKK)', K('I', I)], ['Year', ...nm.flatMap((q) => [`${q}: new`, `${q}: total`])], [0, ...cs.flatMap((c) => [0, K(`T0${c}`, 0)])], ...Array.from({ length: T }, (_, j) => [K(`y.${j + 1}`, j + 1)])],
      along: 'y',
      steps: [
        ...cs.flatMap((c) => { const N = (j) => (j === 1 ? `{T0${c}}` : `{T${c}.${j - 1}}`); return [
          { ...B(`x${c}`, T, `${nm[c]} case: new buyers`, (j) => `({$P}+{$q${c}}*${N(j)}/{$m${c}})*({$m${c}}-${N(j)})`, 'the Bass formula with m and q of this case', 'num'), place: col[c][0] },
          { ...B(`T${c}`, T, `${nm[c]} case: total`, (j) => `${N(j)}+{x${c}.${j}}`, 'total of the row above plus the new buyers', 'num'), place: col[c][1] }]; }),
        ...cs.map((c) => S(`v${c}`, `NPV in the ${nm[c].toLowerCase()} case`, `{k}*NPV({i},{x${c}})-{I}`, 'margin times the discounted buyers, minus the launch cost. The buyers are in thousands, so the result is in 1,000 DKK', 'n2')),
      ],
      check: () => val.every((x) => Math.abs(x - I) > 0.03 * I),
      answers: [...cs.map((c) => ({ label: `NPV in the ${nm[c].toLowerCase()} case (1,000 DKK)`, of: `v${c}`, kind: 'money', ...(c ? { how: 'The same table with m and q of this case.' } : {}) })),
        choose('What do the three cases say?', [['Launch: it pays off even in the low case', good === 3 ? 'All three NPVs are above 0.' : `The NPV is above 0 in only ${good} of the 3 cases.`], ['It depends on the case: find out more first', good === 1 || good === 2 ? `The NPV is above 0 in ${good} of the 3 cases. A survey or a small test market can show which case is right.` : `The answer is the same in all three cases.`], ['Do not launch: it does not pay off even in the high case', good === 0 ? 'All three NPVs are below 0, at least in these five years.' : `The NPV is above 0 in ${good} of the 3 cases.`]], good === 3 ? 0 : good === 0 ? 2 : 1, { how: 'In how many cases is the NPV above 0?' }),
        talk('Tell the boss in two or three sentences if you would launch, and which number you trust least.', ['The advice comes first: launch, do not launch, or test first', 'The NPV of the cases, not only the middle one', 'The number you trust least: m or q', 'What you would do next to learn more about it'], `${good === 3 ? 'I would launch, because even the low case earns money' : good === 0 ? 'I would not launch now, because even the high case does not earn back the cost in five years' : 'I would not decide yet, because the launch pays off only in some of the cases'}: the NPV goes from ${n(val[0] - I, 0)} to ${n(val[2] - I, 0)} thousand DKK. The number I trust least is the market size m, because we have no sales yet. A survey or a small test market would show which case is closest.`)],
      slips: [
        ...cs.flatMap((c) => [
          { id: `v${c}-noI`, at: `v${c}`, wrong: `{k}*NPV({i},{x${c}})`, why: 'The launch cost is missing.', fix: 'Subtract it at the end.' },
          { id: `v${c}-nodisc`, at: `v${c}`, wrong: `{k}*SUM({x${c}})-{I}`, why: 'You added the money of all years as if it came today.', fix: 'Move each year back to today: divide by (1 + rate)^year, or use NPV.' },
          { id: `v${c}-tot`, at: `v${c}`, wrong: `{k}*NPV({i},{T${c}})-{I}`, why: 'You used the totals. Then the early buyers pay again in every year.', fix: 'Use the new buyers of each year.' },
          { id: `v${c}-in`, at: `v${c}`, wrong: `({k}*NPV({i},{x${c}})*(1+{i}))-{I}`, why: 'You moved every year back one year too little. The first money comes at the end of year 1.', fix: 'Use NPV as it is.' },
        ]),
        { id: 'x0-q', at: 'x0', wrong: (j) => { const N = j === 1 ? '{T00}' : `{T0.${j - 1}}`; return `({$P}+{$q1}*${N}/{$m0})*({$m0}-${N})`; }, why: 'You used the q of the middle case.', fix: 'Take m and q from the column of this case.' },
        { id: 'x2-m', at: 'x2', wrong: (j) => { const N = j === 1 ? '{T02}' : `{T2.${j - 1}}`; return `({$P}+{$q2}*${N}/{$m1})*({$m1}-${N})`; }, why: 'You used the market size of the middle case.', fix: 'Take m and q from the column of this case.' },
      ],
      meaning: () => `The NPV goes from ${n(val[0] - I, 0)} in the low case to ${n(val[2] - I, 0)} in the high case. One number alone would hide this. ${good === 3 ? 'Here the advice is the same in every case. That makes it strong.' : good === 0 ? 'Here the advice is the same in every case. But only five years count here, and most people buy later. Look at ten years before you give up.' : 'Here the advice changes with the case. So it pays to learn more about m before the firm spends the money.'}`,
    };
  },
};

const bank = [
  ['What does m stand for in the Bass model?', [['Everybody who will buy one day', 'The total market size.'], ['The people who bought in the first year', 'That is p × m.'], ['The margin per unit', 'The Bass model only counts buyers.'], ['The month of the peak', 'The peak time comes from p and q.']]],
  ['Why do sales fall after the peak?', [['Few people are left who do not have it', 'm − N gets small.'], ['People stop talking about the product', 'In the model word of mouth even gets stronger. There is just nobody left to buy.'], ['The price goes up after some years', 'The price is not in this model.'], ['The ads stop', 'p stays the same in all years.']]],
  ['You have no sales data yet. Where do p and q come from?', [['From a similar product in the past', 'Then test a low, a middle and a high case.'], ['From Solver, with the numbers of the forecast', 'Solver needs real sales to fit.'], ['They are always 0.03 and 0.38', 'These are averages. Your product can be very different.'], ['You cannot use the model then', 'You can, with care.']]],
  ['In year 1, who buys?', [['Only the innovators', 'Nobody has it yet, so there is no word of mouth.'], ['Only the imitators, who copy others', 'They need somebody to copy.'], ['Half of the market', 'The first year is p × m, often 1 to 3% of the market.'], ['Nobody, because no one knows the product', 'p is above 0, so some people buy.']]],
  ['p is almost 0 and q is high. How do the sales look?', [['A very slow start, then a boom', 'It needs time until enough people talk about it.'], ['A high start, then slowly fewer buyers', 'That needs a high p.'], ['The same number every year', 'Then nobody would copy others.'], ['They fall from the start', 'This happens when p is larger than q.']]],
  ['You fit the model with only three early years. What is the problem?', [['The market size m is very uncertain', 'Before the peak, small and large markets look alike.'], ['Solver does not work with three rows of data', 'It works, but the answer is shaky.'], ['p cannot be found from early data at all', 'p is the number early data show best.'], ['There is no problem', 'Three numbers from three data points is a lot to ask.']]],
  ['What does q × N ÷ m tell you?', [['The chance to buy because others have it', 'It grows with the share of people who already have the product.'], ['The number of people who bought last year', 'It is a chance, not a number of people.'], ['The share of the market that is left', 'That is (m − N) ÷ m.'], ['The chance to buy because of ads', 'That is p.']]],
  ['A firm doubles its ads, so p is twice as high. What happens to m, the total number of buyers?', [['It stays the same', 'People buy earlier, but not more people buy in the end.'], ['It doubles too', 'p changes the speed, not the size of the market.'], ['It falls, because the market is used up sooner', 'The market is used up sooner, but its size does not change.'], ['It grows by p × m', 'm is a fixed number in this model.']]],
  ['You fit the Bass model to six years of real sales. Which N do you use for year 4?', [['The real sales of years 1 to 3', 'You know them, so use them.'], ['The model sales of years 1 to 3', 'Then an error of year 1 also changes all later years.'], ['The real sales of years 1 to 4', 'Year 4 itself is not over when its buyers decide.'], ['The real sales of year 3', 'N is everybody who bought before, not only last year.']]],
  ['Why do you square the errors before you add them?', [['Plus and minus errors would cancel out', 'A bad model could then have a sum of 0.'], ['Excel can only add positive numbers', 'It can add all numbers.'], ['To make the numbers smaller', 'Squares are often larger.'], ['To turn units into percent', 'A square is not a percent.']]],
  ['The formula says the peak is after 6 years. Your table by years has it in year 8. Which one do you use to plan the factory?', [['The table: year 8', 'The factory works by years, and the table does too.'], ['The formula: year 6, because it is exact', 'It is exact for time that flows, not for steps of one year.'], ['The average: year 7', 'There is no reason for an average.'], ['Neither, because they do not agree', 'It is normal that the table is one or two years later.']]],
  ['p is larger than q. What do the sales look like?', [['They fall from the first year', 'The first year has the most buyers, as with a film in the cinema.'], ['They rise for many years', 'That needs strong word of mouth: q much larger than p.'], ['They stay the same every year', 'Fewer people are left every year.'], ['There are no sales', 'p × m people buy in year 1.']]],
];

export default topic(11, 'New products: the Bass model', 'Innovators · imitators · peak · fit with Solver', recap, [first, peak, plan, fitB, next, value, cases, quiz('quiz-bass', 'Quick quiz: new products', bank)]);
