// Topic 2: decisions under uncertainty: payoff tables, EMV and decision trees.
import { n, s, p, ps } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, B, choose, pick, talk, quiz, topic, tree, firm } from '../kit.js';

const recap = `
<h3>When you do not know what will happen</h3>
<div class="formulas">
  <div>You choose a <b>decision</b> (you control it). Then a <b>state</b> happens (you do not control it), such as high or low demand. The money you get in the end is the <b>payoff</b>. All costs are already taken off. A minus means a loss.</div>
  <div>A <b>payoff table</b> has one row for each decision and one column for each state. A <b>probability</b> says how likely a state is. All probabilities together must be 1 (100%).</div>
</div>
<h3>EMV: the average result</h3>
<div class="formulas">
  <div class="fx">EMV = probability 1 × payoff 1 + probability 2 × payoff 2 + …</div>
  <div><b>EMV</b> means expected monetary value. It is the average you would get if you could repeat the decision very many times. It is often a number that can never happen in one try. An EMV of −20 means: you lose 20 per try on average.</div>
  <div>Excel: <code>=SUMPRODUCT(probabilities, payoffs)</code></div>
  <div>A <b>risk-neutral</b> person only looks at the average, and picks the decision with the <b>highest EMV</b>.</div>
</div>
<h3>Decision trees</h3>
<div class="formulas">
  <div>A <b>square</b> is a decision: you choose the branch. A <b>circle</b> is chance: luck chooses the branch. The money stands at the ends.</div>
</div>
${tree({ d: '56', kids: [['launch', { c: 'EMV 56', best: 1, kids: [['success 60%', { e: '120' }], ['failure 40%', { e: '−40' }]] }], ['do not launch', { e: '0' }]] }, 400)}
<div class="formulas">
  <div>You read a tree from left to right, but you <b>solve it from right to left</b>. This is called <b>folding back</b>:</div>
  <div>1. At a <b>circle</b>, work out the EMV of its branches. 2. At a <b>square</b>, keep only the best branch. 3. Move one step to the left and repeat.</div>
  <div>In the picture: 0.6 × 120 + 0.4 × (−40) = <b>56</b>. That is better than 0, so launch.</div>
</div>
<h3>Two decisions in one tree</h3>
<div class="formulas"><div>Sometimes a new choice comes after the luck. Here a shop starts small. If the first year goes well, it can grow.</div></div>
${tree({ d: '38', kids: [['start small', { c: '38', best: 1, kids: [['good year 60%', { d: '70', kids: [['grow', { e: '70', best: 1 }], ['stay small', { e: '50' }]] }], ['bad year 40%', { e: '−10' }]] }], ['do nothing', { e: '0' }]] }, 560)}
<div class="formulas">
  <div>Start with the <b>last</b> square. Growing is worth 70, staying small 50. Keep 70. Now use 70 as if it were an end: 0.6 × 70 + 0.4 × (−10) = <b>38</b>. That is better than 0, so start small, and grow after a good year.</div>
</div>
<h3>A tree in Excel</h3>
<div class="formulas">
  <div>Make one row for each end, with the columns <b>Chance</b>, <b>Income</b>, <b>Cost</b> and <b>End money</b> (income minus cost). A circle is <code>=SUMPRODUCT(chances, end money)</code>. A square is <code>=MAX(…)</code> of its branches. A later square is worked out first, and its cell is then used like an end.</div>
</div>
<h3>Other ways to choose</h3>
<div class="formulas">
  <div><b>Maximin</b> (careful): look at the worst payoff of each decision and take the best of them. <b>Maximax</b> (hopeful): look at the best payoff of each decision and take the largest. Both ignore the probabilities.</div>
  <div>Example: A gives −10 or 50. B gives 5 or 20. The worst payoffs are −10 and 5, so maximin takes B. The best payoffs are 50 and 20, so maximax takes A.</div>
</div>
<h3>How sure is the answer?</h3>
<div class="formulas">
  <div>Probabilities are often guesses. So change them and see when the best decision flips. That is <b>sensitivity analysis</b>. The point where two decisions are equally good is the <b>break-even probability</b>.</div>
  <div>Example: a project gives 100 with chance p, and loses 50 otherwise. Doing nothing gives 0. The two are equally good when p × 100 − (1 − p) × 50 = 0.</div>
  <div>(1 − p) × 50 is the same as 50 − p × 50. So the left side is p × 100 − 50 + p × 50, which is p × 150 − 50. It is 0 when p = 50 ÷ 150 = <b>33%</b>. Is the chance higher? Then do the project.</div>
  <div>Often the other choice also pays something. If it gives 20 for sure, p × 150 − 50 must be 20, so p = 70 ÷ 150 = <b>47%</b>. In general: <b>p = (safe money + loss) ÷ (gain + loss)</b>.</div>
  <div>Money you have <b>already spent</b> is gone whatever you choose now. It is called a <b>sunk cost</b>. Leave it out of the decision.</div>
</div>
<p class="tip">Costs you pay in every case (such as a launch cost) must be in <b>every</b> branch after that decision. Forgetting them in the bad branch is the most common mistake. You can also leave the cost out of the branches and subtract it <b>once</b> from the EMV. The result is the same, because all chances together are 1.</p>`;

const emv = {
  id: 'emv', title: 'Payoff table and EMV', ch: 'EMV',
  gen(r) {
    const f = firm(r), p1 = r.step(0.2, 0.4, 0.05), p3 = r.step(0.2, 0.4, 0.05), p2 = +(1 - p1 - p3).toFixed(2), big = r.step(60, 160, 10), mid = r.step(20, 50, 5);
    const A = [-r.step(40, 100, 10), r.step(20, 50, 10), big + 60], Bb = [-r.step(5, 25, 5), mid, mid + 40], C = [10, 10 + r.step(5, 10, 5), 30];
    const nm = ['Large shop', 'Small shop', 'Online only'];
    return {
      text: `<p>${f} wants to sell in a new city. It can open a large shop, open a small shop, or sell online only. The profit in the first year depends on the demand (1,000 DKK):</p>${table(['', 'Low demand', 'Medium demand', 'High demand'], [['Probability', ps(p1), ps(p2), ps(p3)], ...[A, Bb, C].map((x, i) => [nm[i], ...x])])}<p>Work out the EMV of each choice. Which one should a risk-neutral firm take?</p>`,
      how: 'EMV is an average where likely results count more. Take one row at a time: multiply each payoff by the probability above it, and add the three results.',
      vars: `Probabilities: low ${ps(p1)}, medium ${ps(p2)}, high ${ps(p3)}. They stay the same for every row. Payoffs with a minus are losses, so keep the minus.`,
      data: [['', 'Low', 'Medium', 'High'], ['Probability', K('pr.1', p1), K('pr.2', p2), K('pr.3', p3)], ...[A, Bb, C].map((x, i) => [nm[i], ...x.map((v, j) => K(`${'abc'[i]}.${j + 1}`, v))])],
      steps: [
        ...nm.map((x, i) => S(`e${i + 1}`, `EMV ${x.toLowerCase()}`, `SUMPRODUCT({pr},{${'abc'[i]}})`, 'each payoff times its probability, added up', 'n2')),
        S('best', 'Highest EMV', 'MAX({e1},{e2},{e3})', 'the best average', 'n2'),
      ],
      check: (v) => new Set([v('e1'), v('e2'), v('e3')].map((x) => x.toFixed(1))).size === 3,
      answers: [...nm.map((x, i) => ({ label: `EMV: ${x.toLowerCase()} (1,000 DKK)`, of: `e${i + 1}`, how: 'Same idea, next row. The probabilities do not change.' })),
        { kind: 'choice', make: (v) => { const e = [v('e1'), v('e2'), v('e3')], b = e.indexOf(Math.max(...e)); return choose('Best choice for a risk-neutral firm', nm.map((x, i) => [x, i === b ? 'It has the highest EMV.' : `Its EMV is ${s(e[i], 2)}, and another choice has a higher one.`]), b); } }],
      slips: nm.flatMap((x, i) => { const k = 'abc'[i], at = `e${i + 1}`; return [
        // round 10
        i < 2 && { id: `e${i + 1}-typed`, at, wrong: `{pr.1}*${-[A, Bb, C][i][0]}+{pr.2}*{${k}.2}+{pr.3}*{${k}.3}`, why: 'The payoff with low demand is a loss, but your formula counts it as a gain. The minus sign got lost.', fix: 'Keep the minus sign of the loss.' },
        { id: `e${i + 1}-lowmid`, at, wrong: `{pr.1}*{${k}.1}+{pr.2}*{${k}.2}+({pr.1}+{pr.2})*{${k}.3}`, why: 'You multiplied the payoff with high demand by the chance of low and medium demand together. High demand has its own probability.', fix: 'Multiply each payoff by the probability above it, then add the three parts.' },
        i < 2 && { id: `e${i + 1}-lossdiv3`, at, wrong: `(-{pr.1}*{${k}.1}+{pr.2}*{${k}.2}+{pr.3}*{${k}.3})/3`, why: 'Two things went wrong. The loss with low demand lost its minus sign, so it counts as a gain. And you divided by 3, but the probabilities already make the average.', fix: 'Keep the minus sign of the loss, and leave the division out.' },
        { id: `e${i + 1}-pct`, at, wrong: `SUMPRODUCT({pr},{${k}})*100`, why: 'Your number is 100 times too large. The probabilities count as whole numbers here. But a percent is a part of 1: 40%, for example, is 0.4.', fix: 'Click the cells with the probabilities. They are already written as parts of 1.' },
        { id: `e${i + 1}-pct2`, at, wrong: `${Math.round(p1 * 100)}*{${k}.1}+${Math.round(p2 * 100)}*{${k}.2}+${Math.round(p3 * 100)}*{${k}.3}`, why: 'You typed the probabilities as whole numbers. But a percent is a part of 1: 40%, for example, is 0.4. So your number is 100 times too large.', fix: 'Click the cells with the probabilities. They are already written as parts of 1.' },
        { id: `e${i + 1}-not`, at, wrong: `(1-{pr.1})*{${k}.1}+(1-{pr.2})*{${k}.2}+(1-{pr.3})*{${k}.3}`, why: 'You multiplied each payoff by the chance that it does not happen (1 minus its probability).', fix: 'Use the probabilities as they stand in the table.' },
        { id: `e${i + 1}-divp`, at, wrong: `{${k}.1}/{pr.1}+{${k}.2}/{pr.2}+{${k}.3}/{pr.3}`, why: 'You divided the payoffs by their probabilities. Then a payoff that is not likely counts more, not less.', fix: 'Multiply each payoff by its probability, then add the three parts.' },
        { id: `e${i + 1}-br12`, at, wrong: `{pr.1}*({${k}.1}+{${k}.2})+{pr.3}*{${k}.3}`, why: 'You used the probability of low demand for the payoffs with low and with medium demand. Medium demand has its own probability.', fix: 'Multiply each payoff by the probability above it, then add the three parts.' },
        { id: `e${i + 1}-br23`, at, wrong: `{pr.1}*{${k}.1}+{pr.2}*({${k}.2}+{${k}.3})`, why: 'You used the probability of medium demand for the payoffs with medium and with high demand. High demand has its own probability.', fix: 'Multiply each payoff by the probability above it, then add the three parts.' },
        ...[0, 1, 2].filter((j) => j !== i).map((j) => ({ id: `e${i + 1}-other${j}`, at, wrong: `SUMPRODUCT({pr},{${'abc'[j]}})+0`, why: `This is the EMV of “${nm[j].toLowerCase()}”. The payoffs in your formula come from the wrong row.`, fix: `Use the row of “${x.toLowerCase()}”. The row with the probabilities stays the same.` })),
        ...(i ? [i - 1] : []).map((j) => ({ id: `e${i + 1}-run`, at, wrong: `SUMPRODUCT({pr},{${k}})+{e${j + 1}}`, why: `You added the EMV of “${nm[j].toLowerCase()}” on top. But the firm takes only one of the choices, so each choice has its own EMV.`, fix: 'Use only the payoffs of this row. Leave the other EMV out.' })),
        // round 5
        ...[1, 2, 3].map((j) => ({ id: `e${i + 1}-one${j}`, at, wrong: `{pr.${j}}*SUM({${k}})`, why: `You multiplied all three payoffs by the same probability, the one of ${['low', 'medium', 'high'][j - 1]} demand. But each kind of demand has its own probability.`, fix: 'Multiply each payoff by the probability above it, then add the three parts.' })),
        { id: `e${i + 1}-half`, at, wrong: `({${k}.1}+{${k}.2})/2`, why: 'You took the middle of low and medium demand. High demand is missing, and the probabilities are not used.', fix: 'Multiply each payoff by the probability above it, then add the three parts.' },
        // more (round 8)
        { id: `e${i + 1}-midrange`, at, wrong: `(MIN({${k}})+MAX({${k}}))/2`, why: 'You took the middle between the worst and the best payoff. This does not use the probabilities, and the medium case is left out.', fix: 'Multiply each payoff by its own probability, then add the three parts.' },
        i < 2 && { id: `e${i + 1}-swaploss`, at, wrong: `{pr.3}*${-[A, Bb, C][i][0]}+{pr.2}*{${k}.2}+{pr.1}*{${k}.3}`, why: 'Two things went wrong. The probabilities of low and high demand have changed places, and the loss with low demand lost its minus sign.', fix: 'Use the probability above each payoff, and keep the minus sign of the loss.' },
        { id: `e${i + 1}-shift`, at, wrong: `{pr.2}*{${k}.1}+{pr.3}*{${k}.2}+{pr.1}*{${k}.3}`, why: 'The probabilities are moved by one column, so each payoff gets the probability of another case.', fix: 'Use the probability that stands above the payoff.' },
        { id: `e${i + 1}-swap12`, at, wrong: `{pr.2}*{${k}.1}+{pr.1}*{${k}.2}+{pr.3}*{${k}.3}`, why: 'You swapped the probabilities of low and medium demand.', fix: 'Use the probability that stands above each payoff.' },
        { id: `e${i + 1}-swap23`, at, wrong: `{pr.1}*{${k}.1}+{pr.3}*{${k}.2}+{pr.2}*{${k}.3}`, why: 'You swapped the probabilities of medium and high demand.', fix: 'Use the probability that stands above each payoff.' },
        { id: `e${i + 1}-add`, at, wrong: `SUM({pr})+SUM({${k}})`, why: 'You added the probabilities to the payoffs. A probability tells how much a payoff counts, so it must be multiplied.', fix: 'Multiply each payoff by its probability, then add the three parts.' },
        { id: `e${i + 1}-regret`, at, wrong: `{pr.1}*(MAX({a.1},{b.1},{c.1})-{${k}.1})+{pr.2}*(MAX({a.2},{b.2},{c.2})-{${k}.2})+{pr.3}*(MAX({a.3},{b.3},{c.3})-{${k}.3})`, why: 'This is the average regret: how much this choice misses compared with the best choice in each case. The EMV uses the payoffs themselves.', fix: 'Multiply the payoffs of the row by the probabilities and add them.' },
        { at, wrong: `AVERAGE({${k}})`, why: 'You took the plain average, as if all three demands were equally likely.', fix: 'Multiply each payoff by its own probability, then add.' },
        { at, wrong: `{pr.2}*{${k}.2}+{pr.3}*{${k}.3}`, why: 'You left out the case with low demand.', fix: 'All three cases must be in the sum, also the bad one.' },
        i < 2 && { at, wrong: `{pr.1}*ABS({${k}.1})+{pr.2}*{${k}.2}+{pr.3}*{${k}.3}`, why: 'You counted the loss as a gain.', fix: 'The payoff for low demand is negative. Keep the minus sign.' },
        { at, wrong: `MAX({${k}})`, why: 'This is the best case only.', fix: 'EMV uses all cases, weighted by how likely they are.' },
        // more (round 7)
        i > 0 && { id: `e${i + 1}-row`, at, wrong: `SUMPRODUCT({${'abc'[i - 1]}},{${k}})`, why: 'You filled the formula down without $ signs. So it multiplies by the row above, not by the probabilities.', fix: 'Lock the probabilities with $ signs. Every row uses the same ones.' },
        { id: `e${i + 1}-div3`, at, wrong: `SUMPRODUCT({pr},{${k}})/3`, why: 'You divided by 3. The probabilities already make the average.', fix: 'Leave the division out.' },
        { id: `e${i + 1}-sumsum`, at, wrong: `SUM({pr})*SUM({${k}})`, why: 'You added all payoffs first, and all probabilities first. So the probabilities do not count any more.', fix: 'Multiply each payoff by its own probability first, then add the three results.' },
        { id: `e${i + 1}-sum`, at, wrong: `SUM({${k}})`, why: 'You added the payoffs without weighting them. Only one of the three cases will happen.', fix: 'Multiply each payoff by its own probability first, then add the three results.' },
        i < 2 && { id: `e${i + 1}-less`, at, wrong: `SUMPRODUCT({pr},{${k}})-SUMPRODUCT({pr},{c})`, why: 'You took off the EMV of selling online. This is how much more the shop earns than online.', fix: 'The question asks for the EMV of the shop itself. Leave the subtraction out.' },
        { id: `e${i + 1}-nomid`, at, wrong: `{pr.1}*{${k}.1}+{pr.3}*{${k}.3}`, why: 'You left out the case with medium demand.', fix: 'All three cases must be in the sum.' },
        { id: `e${i + 1}-nohigh`, at, wrong: `{pr.1}*{${k}.1}+{pr.2}*{${k}.2}`, why: 'You left out the case with high demand.', fix: 'All three cases must be in the sum.' },
        { id: `e${i + 1}-swap`, at, wrong: `{pr.3}*{${k}.1}+{pr.2}*{${k}.2}+{pr.1}*{${k}.3}`, why: 'You swapped the probabilities of low and high demand.', fix: 'Use the probability that stands above each payoff.' },
        { id: `e${i + 1}-mid`, at, wrong: `{${k}.2}`, why: 'This is the payoff with medium demand only.', fix: 'EMV uses all three cases, each multiplied by its probability.' },
        { id: `e${i + 1}-min`, at, wrong: `MIN({${k}})`, why: 'This is the worst case only.', fix: 'EMV uses all three cases, each multiplied by its probability.' },
        { id: `e${i + 1}-range`, at, wrong: `MAX({${k}})-MIN({${k}})`, why: 'This is the distance between the best and the worst payoff. It says how far the results lie apart, not what the choice earns on average.', fix: 'Multiply each payoff by its probability and add the three parts.' },
        { id: `e${i + 1}-likely3`, at, wrong: `AVERAGE({${k}})*{pr.3}`, why: 'You took the plain average first and then multiplied it by one probability. But each payoff has its own probability.', fix: 'Multiply each payoff by the probability above it, then add the three parts.' },
        i < 2 && { id: `e${i + 1}-sub`, at, wrong: `-{pr.1}*{${k}.1}+{pr.2}*{${k}.2}+{pr.3}*{${k}.3}`, why: 'The loss became a gain. The payoff with low demand is negative already.', fix: 'Always add probability times payoff. The minus sign of the loss does the rest.' }].filter(Boolean); }),
      more: (at, fill) => { // other layouts (round 7)
        const alt = {}, names = {}, lib = [], cs = ['M', 'N', 'O'], w = ['low demand', 'medium demand', 'high demand'];
        nm.forEach((x, i) => { cs.forEach((c, j) => { alt[c + (i + 3)] = fill(`{pr.${j + 1}}*{${'abc'[i]}.${j + 1}}`); names[c + (i + 3)] = `${x}, ${w[j]}: probability times payoff`; }); alt[at[`e${i + 1}`]] = `=SUM(M${i + 3}:O${i + 3})`;
          cs.forEach((c, j) => { const p = `{pr.${j + 1}}`, q = `{${'abc'[i]}.${j + 1}}`; [['plus', `${p}+${q}`, `You added the probability to the payoff. But the probability says how much this payoff counts, so the two must be multiplied.`, 'Multiply the probability by the payoff.'], ['div', `${q}/${p}`, `You divided the payoff by its probability. Then a payoff that is not likely counts more, not less.`, 'Multiply the probability by the payoff.'], ['nop', `${q}+0`, `This is only the payoff with ${w[j]}. Its probability is missing, so it counts as if it were sure.`, 'Multiply the payoff by the probability above it.']].forEach(([id, f, why, fix]) => lib.push({ id: `cell-${id}${j}${i + 1}`, step: c + (i + 3), wrong: fill(f), why, fix })); });
          lib.push({ id: `avg-prod${i + 1}`, step: at[`e${i + 1}`], wrong: `=AVERAGE(M${i + 3}:O${i + 3})`, why: 'You took the average of the three products. The probabilities already make the average.', fix: 'Add the three products.' },
            ...cs.map((c, j) => ({ id: `only${j}${i + 1}`, step: at[`e${i + 1}`], wrong: `=${c}${i + 3}`, why: `Your number is only the part with ${w[j]}: this payoff times its probability. The other two cases can happen too, so they belong in the average.`, fix: 'Add all three parts: each payoff times its probability.' }))); });
        return [{ alt, names, lib }];
      },
      meaning: (v) => `A risk-neutral firm takes “${nm[[v('e1'), v('e2'), v('e3')].indexOf(v('best'))].toLowerCase()}”, because it has the highest EMV. If the firm could open in very many such cities, this choice would earn about ${s(v('best'), 1)} thousand DKK per city on average. In one single city the result will be one of the numbers in the table.`,
    };
  },
};

const criteria = {
  id: 'criteria', title: 'Careful, hopeful or average?', ch: 'EMV',
  gen(r) {
    const who = person(r), pg = r.step(0.3, 0.65, 0.05), a = [-r.step(40, 80, 5), r.step(100, 150, 10)], b = [-r.step(5, 15, 5), r.step(60, 90, 5)], c = [r.step(12, 24, 2), r.step(30, 44, 2)], nm = ['Festival', 'Garden café', 'Food truck at work places'], pay = [a, b, c], mix = r.shuffle([0, 1, 2]), last = r.pick([0, 1, 2]), T = mix[0] + 1, Z = mix[2] + 1, low = ['festival', 'garden café', 'food truck'];
    return {
      text: `<p>${who} plans the summer. The money earned depends on the weather (1,000 DKK). The chance of good weather is ${ps(pg)}.</p>${table(['', 'Bad weather', 'Good weather'], mix.map((i) => [nm[i], ...pay[i]]))}<p>Three friends give advice. The careful friend uses <b>maximin</b>. The hopeful friend uses <b>maximax</b>. The third friend uses <b>EMV</b>. What does each one find?</p>`,
      how: '<b>Maximin</b>: write down the worst payoff of every row, then take the best of these. <b>Maximax</b>: write down the best payoff of every row, then take the largest. <b>EMV</b>: use the probabilities.',
      vars: `Good weather ${ps(pg)}, so bad weather is 1 − ${pg} = ${ps(+(1 - pg).toFixed(2))}. Maximin and maximax do not use these numbers at all.`,
      data: [['', 'Bad', 'Good'], ['Probability', K('pr.1', +(1 - pg).toFixed(2)), K('pr.2', pg)], ...mix.map((i) => [nm[i], K(`x${i + 1}.1`, pay[i][0]), K(`x${i + 1}.2`, pay[i][1])])],
      along: 'row', // the three choices stand in a mixed order: top and end are the first and the last row
      alias: { 'top.1': `x${T}.1`, 'top.2': `x${T}.2`, 'end.1': `x${Z}.1`, 'end.2': `x${Z}.2` },
      steps: [
        ...mix.map((i, j) => ({ ...S(`m${i + 1}`, `Worst case, ${low[i]}`, `MIN({x${i + 1}})`, 'the smallest payoff in the row'), also: j === 0 ? ['mt'] : j === 2 ? ['mz'] : [] })),
        S('maximin', 'Maximin value', 'MAX({mt}:{mz})', 'the best of the worst cases'),
        S('maximax', 'Maximax value', 'MAX({top.1}:{end.2})', 'the best of the best cases is the largest number in the table'),
        ...mix.map((i, j) => ({ ...S(`e${i + 1}`, `EMV ${low[i]}`, `SUMPRODUCT({pr},{x${i + 1}})`, 'probability times payoff, added up'), also: j === 0 ? ['et'] : j === 2 ? ['ez'] : [] })),
        S('best', 'Highest EMV', 'MAX({et}:{ez})', 'the best average'),
      ],
      check: (v) => Math.abs(v('e1') - v('e2')) > 1,
      answers: [{ label: 'Maximin value (1,000 DKK)', of: 'maximin' }, { label: 'Maximax value (1,000 DKK)', of: 'maximax', how: 'Now be hopeful: look at the best payoff of each row and take the largest.' }, { label: 'Highest EMV (1,000 DKK)', of: 'best', how: 'Now use the probabilities. Work out the EMV of all three rows and take the largest.' },
        last === 2 ? { ...pick(r, 'What is the weak point of maximin and maximax?', [['They ignore how likely each case is', 'A loss with 1% chance counts just as much as one with 60% chance.'], ['They can only be used with two states', 'They work with any number of states.'], ['They always give the same answer', 'They often point to different decisions, as here.'], ['They need the exact probabilities', 'It is the other way round. They do not use them.']]) } : { kind: 'choice', make: (v) => { const E = [v('e1'), v('e2'), v('e3')], hit = last ? 0 : E.indexOf(Math.max(...E)); return choose(last ? 'Which choice does the hopeful friend take?' : 'Which choice does the EMV friend take?', mix.map((i) => [nm[i], last ? (i === hit ? 'It has the largest payoff in the table.' : `Its best payoff is ${s(pay[i][1])}. Another choice has a higher one.`) : i === hit ? 'It has the highest average.' : `Its EMV is ${s(E[i], 2)}. Another choice has a higher one.`]), mix.indexOf(hit), { how: last ? 'The hopeful friend looks only at the best case.' : 'Compare the three EMVs.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          { alt: { ...Object.fromEntries([1, 2, 3].map((i) => ['R' + i, fill(`MAX(MAX({top.1}:{end.1})-{x${i}.1},MAX({top.2}:{end.2})-{x${i}.2})`)])), S1: fill('MIN({top.2}:{end.2})'), [at.maximin]: fill('MAX(MIN({x1}),MIN({x2}),MIN({x3}))'), [at.best]: fill('MAX(SUMPRODUCT({pr},{x1}),SUMPRODUCT({pr},{x2}),SUMPRODUCT({pr},{x3}))') },
            names: { S1: 'Smallest payoff with good weather', R1: 'Largest regret of the festival', R2: 'Largest regret of the garden café', R3: 'Largest regret of the food truck', [at.maximin]: 'Maximin value: the smallest payoff of each choice, then the largest of these', [at.best]: 'Highest EMV: probability times payoff added up for each choice, then the largest of these' },
            lib: [
              { id: 'maximin-goodmin', step: at.maximin, wrong: fill('MIN(MAX({x1}),MAX({x2}),MAX({x3}))'), why: 'Your number is the smallest payoff with good weather. It is the smallest of the best cases. But the careful friend looks at the worst case of each choice, that is, of each row.', fix: 'Take the smallest payoff of each choice (each row). Then take the largest of these three numbers.' },
              { id: 'maximin-tablemax', step: at.maximin, wrong: fill('MAX({top.1}:{end.2})'), why: 'You took the largest number in the whole table. That is maximax, the rule of the hopeful friend.', fix: 'Take the smallest payoff of each choice (each row). Then take the largest of these three numbers.' },
              { id: 'maximin-badmin', step: at.maximin, wrong: fill('MIN({top.1}:{end.2})'), why: 'You took the worst number of the whole table. But the careful friend wants to avoid it. The “min” is only for each row. After that comes the “max”.', fix: 'Take the smallest payoff of each choice (each row). Then take the largest of these three numbers.' },
              { id: 'maximin-regret', step: at.maximin, wrong: '=MIN(R1:R3)', why: 'You used another rule: minimax regret. It looks at how much each choice misses compared with the best one. Maximin does not use regrets. It looks at the money itself.', fix: 'Take the smallest payoff of each choice. Then take the largest of these three numbers.' },
              { id: 'best-n1', step: at.best, wrong: fill('{pr.1}*{maximin}+{pr.2}*{maximax}'), why: 'You put the best payoff with bad weather (the maximin value) and the best payoff with good weather (the maximax value) together. But they come from different choices, and you can take only one choice before you know the weather.', fix: 'Work out the EMV of each choice from its own row. Then take the largest one.' },
              { id: 'best-n2', step: at.best, wrong: fill('({maximin}+{maximax})/2'), why: 'You took the middle of the maximin and the maximax value. But these two payoffs come from different choices.', fix: 'Work out the EMV of each choice from its own row. Then take the largest one.' },
              { id: 'best-n3', step: at.best, wrong: fill('MAX(SUM({x1}),SUM({x2}),SUM({x3}))'), why: 'You added the two payoffs of a choice without their chances. But only one kind of weather will come.', fix: 'Multiply each payoff by its chance first, then add. Do this for all three choices and take the largest.' },
            ] },

          { alt: { M1: fill('MAX({x1})'), M2: fill('MAX({x2})'), M3: fill('MAX({x3})'), [at.maximax]: '=MAX(M1:M3)' },
            names: { M1: 'Best case, festival: the largest payoff in the row', M2: 'Best case, garden café: the largest payoff in the row', M3: 'Best case, food truck: the largest payoff in the row' },
            lib: [
              ...[[1, 'the festival'], [2, 'the garden café'], [3, 'the food truck']].map(([i, w]) => ({ id: `best-is-worst${i}`, step: `M${i}`, wrong: fill(`MIN({x${i}})`), why: `This is the payoff of ${w} in bad weather, the worst one. But the hopeful friend looks at the best case.`, fix: 'Take the largest payoff in the row, with MAX.' })),
              { id: 'min-of-best', step: at.maximin, wrong: '=MIN(M1:M3)', why: 'You took the smallest of the best cases.', fix: 'Maximin is the other way round: take the largest of the worst cases.' },
              { id: 'max-of-best', step: at.maximin, wrong: '=MAX(M1:M3)', why: 'You took the largest of the best cases. That is maximax.', fix: 'Take the largest of the worst cases.' },
              { id: 'avg-best', step: at.maximax, wrong: '=AVERAGE(M1:M3)', why: 'You took the average of the best cases.', fix: 'Take the largest of them.' } ] },
          { alt: { M4: fill('{pr.1}*{x1.1}'), N4: fill('{pr.2}*{x1.2}'), M5: fill('{pr.1}*{x2.1}'), N5: fill('{pr.2}*{x2.2}'), M6: fill('{pr.1}*{x3.1}'), N6: fill('{pr.2}*{x3.2}'), [at.e1]: '=M4+N4', [at.e2]: '=M5+N5', [at.e3]: '=M6+N6' },
            names: { M4: 'Festival, bad weather: probability times payoff', N4: 'Festival, good weather: probability times payoff', M5: 'Garden café, bad weather: probability times payoff', N5: 'Garden café, good weather: probability times payoff', M6: 'Food truck, bad weather: probability times payoff', N6: 'Food truck, good weather: probability times payoff' },
            lib: [
              { id: 'maximin-weighted', step: at.maximin, wrong: '=MAX(MIN(M4:N4),MIN(M5:N5),MIN(M6:N6))', why: 'You used the payoffs after multiplying them by the probabilities. Maximin does not use probabilities.', fix: 'Use the payoffs from the table.' },
              { id: 'maximax-weighted', step: at.maximax, wrong: '=MAX(M4:N6)', why: 'You used the payoffs after multiplying them by the probabilities. Maximax does not use probabilities.', fix: 'Use the payoffs from the table.' } ] },
          { alt: { P3: fill('{x1.1}'), Q3: fill('{x1.2}'), P4: fill('{x2.1}'), Q4: fill('{x2.2}'), P5: fill('{x3.1}'), Q5: fill('{x3.2}'), [at.m1]: '=MIN(P3:Q3)', [at.m2]: '=MIN(P4:Q4)', [at.m3]: '=MIN(P5:Q5)', [at.maximax]: '=MAX(P3:Q5)', [at.e1]: fill('{pr.1}*P3+{pr.2}*Q3'), [at.e2]: fill('{pr.1}*P4+{pr.2}*Q4'), [at.e3]: fill('{pr.1}*P5+{pr.2}*Q5') },
            names: { P3: 'Festival, bad weather: the payoff from the table', Q3: 'Festival, good weather: the payoff from the table', P4: 'Garden café, bad weather: the payoff from the table', Q4: 'Garden café, good weather: the payoff from the table', P5: 'Food truck, bad weather: the payoff from the table', Q5: 'Food truck, good weather: the payoff from the table' },
            lib: [
              { id: 'copy-sign1', step: 'P3', wrong: fill('-{x1.1}'), why: 'The minus sign of the festival in bad weather got lost, so this loss counts as a gain. Check the garden café in the same way.', fix: 'Use the payoffs of the table with their minus signs.' },
              { id: 'copy-sign2', step: 'P4', wrong: fill('-{x2.1}'), why: 'You lost the minus sign of the garden café in bad weather. It is a loss.', fix: 'Copy the payoff with its minus sign.' } ] },
        ];
      },
      slips: [
        // round 5
        // round 11
        { id: 'e-swapall', at: 'e1', over: { e1: '{pr.2}*{x1.1}+{pr.1}*{x1.2}', e2: '{pr.2}*{x2.1}+{pr.1}*{x2.2}', e3: '{pr.2}*{x3.1}+{pr.1}*{x3.2}' }, why: 'You swapped the two chances: bad weather got the chance of good weather, and the other way round.', fix: 'Multiply each payoff by the chance of its own weather, in all three rows.' },
        ...[[1, 'the festival'], [2, 'the garden café']].map(([i, w]) => ({ id: `m${i}-max`, at: `m${i}`, wrong: `MAX({x${i}})`, why: `You took the best payoff of ${w}. But this cell is about the worst case.`, fix: 'Take the smallest payoff in the row, with MIN.' })),
        { id: 'e2-swap', at: 'e2', wrong: '{pr.2}*{x2.1}+{pr.1}*{x2.2}', why: 'You swapped the two chances: bad weather got the chance of good weather.', fix: 'Use the chance that stands above each payoff.' },
        { id: 'e2-bad', at: 'e2', wrong: '{pr.1}*{x2.1}', why: 'You counted only the bad weather.', fix: 'Add good weather too: its chance times its payoff.' },
        { id: 'e2-half', at: 'e2', wrong: 'SUMPRODUCT({pr},{x2})/2', why: 'You divided by 2. The chances already make the average.', fix: 'Leave the division out.' },
        { id: 'e2-copy', at: 'e2', wrong: 'SUMPRODUCT({x1},{x2})', why: 'You multiplied the payoffs of two plans with each other. The probabilities are not in your formula.', fix: 'Every row uses the same two probabilities. Lock them with $ signs before you fill down.' },
        { id: 'e3-swap', at: 'e3', wrong: '{pr.2}*{x3.1}+{pr.1}*{x3.2}', why: 'You swapped the two chances: bad weather got the chance of good weather.', fix: 'Use the chance that stands above each payoff.' },
        { id: 'e3-bad', at: 'e3', wrong: '{pr.1}*{x3.1}', why: 'You counted only the bad weather.', fix: 'Add good weather too: its chance times its payoff.' },
        { id: 'e3-half', at: 'e3', wrong: 'SUMPRODUCT({pr},{x3})/2', why: 'You divided by 2. The chances already make the average.', fix: 'Leave the division out.' },
        { id: 'e3-copy', at: 'e3', wrong: 'SUMPRODUCT({x1},{x3})', why: 'You multiplied the payoffs of two plans with each other. The probabilities are not in your formula.', fix: 'Every row uses the same two probabilities. Lock them with $ signs before you fill down.' },
        // round 5
        { id: 'maximin-tablemin', at: 'maximin', wrong: 'MIN({top.1}:{end.2})', why: 'You took the worst number of the whole table, the festival in bad weather. But the careful friend wants to avoid exactly this. The “min” is only for each row. After that comes the “max”.', fix: 'Take the worst number of each row first. Then take the largest of those three.' },
        { id: 'maximin-tablemax', at: 'maximin', wrong: 'MAX({top.1}:{end.2})', why: 'You took the largest number in the whole table. That is maximax, the rule of the hopeful friend.', fix: 'Take the worst case of each row first. Then take the largest of these three.' },
        // round 5
        { id: 'maximin-spread', at: 'maximin', wrong: 'MAX({top.1}:{end.2})-MIN({top.1}:{end.2})', why: 'You read maximin as “maximum minus minimum”. That is only the distance between the best and the worst number of the table. Maximin means: the best (max) of the worst cases (min).', fix: 'Take the smallest payoff of each row first. Then take the largest of these three numbers.' },
        { id: 'maximin-both', at: 'maximin', wrong: 'MAX({top.1}:{end.2})+MIN({top.1}:{end.2})', why: 'You added the best and the worst number of the table. Maximin means: the best (max) of the worst cases (min).', fix: 'Take the smallest payoff of each row first. Then take the largest of these three numbers.' },
        { id: 'maximin-midtable', at: 'maximin', wrong: '(MAX({top.1}:{end.2})+MIN({top.1}:{end.2}))/2', why: 'You took the middle between the best and the worst number of the table. Maximin means: the best of the worst cases.', fix: 'Take the smallest payoff of each row first. Then take the largest of these three numbers.' },
        { id: 'maximin-spreads', at: 'maximin', wrong: 'MIN(MAX({x1})-MIN({x1}),MAX({x2})-MIN({x2}),MAX({x3})-MIN({x3}))', why: 'You compared how far good and bad weather are apart in each row. Maximin looks only at the worst payoff of each row.', fix: 'Take the smallest payoff of each row first. Then take the largest of these three numbers.' },
        { id: 'maximin-2rows', at: 'maximin', wrong: 'MAX({m1},{m2})', why: 'This is the worst case of the garden café, so you left out the food truck. It has a better worst case: even in bad weather it still earns money.', fix: 'Compare the worst cases of all three rows, with their own signs, and take the largest. If you have a cell for the worst case of each row, check that each one takes MIN of its own row.' },
        { id: 'maximax-spread', at: 'maximax', wrong: 'MAX({top.1}:{end.2})-MIN({top.1}:{end.2})', why: 'You read maximax as a distance: best number minus worst number. Maximax is just the best of the best cases.', fix: 'Take the largest payoff in the table, and subtract nothing.' },
        { id: 'maximax-2rows', at: 'maximax', wrong: 'MAX({x2},{x3})', why: 'You left out the festival. Its best case is the highest of all.', fix: 'Look at all three rows.' },
        { id: 'best-nofirst', at: 'best', wrong: 'MAX({e2},{e3})', why: 'This is the best EMV of the garden café and the food truck only. The festival has a higher EMV.', fix: 'The range must have all three EMVs in it.' },
        { id: 'best-spread', at: 'best', wrong: 'MAX({et}:{ez})-MIN({et}:{ez})', why: 'This is the distance between the best and the worst EMV. The question asks for the highest EMV itself.', fix: 'Take the largest of the three EMVs, and subtract nothing.' },
        // more (round 8)
        { id: 'e-plain', at: 'e1', over: { e1: 'AVERAGE({x1})', e2: 'AVERAGE({x2})', e3: 'AVERAGE({x3})' }, why: 'You took the plain average in every row, as if good and bad weather were equally likely. But the question gives a chance for each kind of weather.', fix: 'In all three rows, multiply each payoff by its own chance and add the two parts. Then take the largest of the three EMVs.' },
        { id: 'e-noprob', at: 'e1', over: { e1: 'SUM({x1})', e2: 'SUM({x2})', e3: 'SUM({x3})' }, why: 'In every row you added good and bad weather without their chances. But only one kind of weather will come.', fix: 'In all three rows, multiply each payoff by its own chance and add the two parts. Then take the largest of the three EMVs.' },
        { id: 'e-good', at: 'e1', over: { e1: '{pr.2}*{x1.2}', e2: '{pr.2}*{x2.2}', e3: '{pr.2}*{x3.2}' }, why: 'In every row you counted only the good weather. Bad weather can come too, and it changes the average.', fix: 'In all three rows, add the chance of bad weather times its payoff. Then take the largest of the three EMVs.' },
        { id: 'maximin-n2', at: 'maximin', wrong: 'MAX({top.1}:{end.1})*{pr.1}', why: 'You multiplied the best of the worst cases by a chance. The careful friend does not use chances at all.', fix: 'Leave the chance out.' },
        { id: 'maximin-n3', at: 'maximin', wrong: 'MAX({mt}:{mz},0)+MIN({mt}:{mz})', why: 'You added the best and the smallest of the worst cases. Maximin is only one of them.', fix: 'Take only the largest of the three worst cases.' },
        { id: 'maximin-n4', at: 'maximin', wrong: '-MIN(ABS({m1}),ABS({m2}),ABS({m3}))', why: 'You looked only at the size of the worst cases and lost the sign. A gain is always better than a loss.', fix: 'Take the largest of the three worst cases, with their own signs.' },
        { id: 'maximax-n1', at: 'maximax', wrong: 'MAX({top.2}:{end.2})-MIN({top.1}:{end.1})', why: 'This is the distance between the best and the worst payoff. Maximax looks only at the best.', fix: 'Take the largest number of the table.' },
        { id: 'maximax-n2', at: 'maximax', wrong: 'MAX(SUM({x1}),SUM({x2}),SUM({x3}))', why: 'You added good and bad weather for each choice. But only one of them will happen.', fix: 'Take the largest single payoff of the table.' },
        { id: 'maximax-n3', at: 'maximax', wrong: '{best}', why: 'This is the highest EMV. The hopeful friend does not use chances.', fix: 'Take the largest payoff of the table.' },
        { id: 'best-n4', at: 'best', wrong: '{maximax}', why: 'This is the largest payoff, as if good weather were sure. The EMV also counts the bad weather.', fix: 'Work out the EMV of each choice, then take the largest one.' },
        { id: 'best-n5', at: 'best', wrong: '{maximin}', why: 'This is the best of the worst cases, as if bad weather were sure. The EMV also counts the good weather.', fix: 'Work out the EMV of each choice, then take the largest one.' },
        { id: 'best-n7', at: 'best', wrong: 'MAX({pr.1}*ABS({x1.1})+{pr.2}*{x1.2},{pr.1}*ABS({x2.1})+{pr.2}*{x2.2},{e3})', why: 'You counted the losses as gains. The minus signs of the bad weather got lost.', fix: 'Keep the minus signs of the losses in every EMV.' },
        { id: 'e1-n1', at: 'e1', wrong: 'SUM({x1})', why: 'You added good and bad weather without their chances. Only one of them will happen.', fix: 'Multiply each payoff by its chance first, then add.' },
        { at: 'maximax', wrong: 'MIN(MAX({x1}),MAX({x2}),MAX({x3}))', why: 'You took the smallest of the best cases.', fix: 'Maximax takes the largest of the best cases.' },
        { at: 'best', wrong: 'MAX(AVERAGE({x1}),AVERAGE({x2}),AVERAGE({x3}))', why: 'You took the plain average, as if good and bad weather were equally likely. But the question gives a chance for each kind of weather.', fix: 'In each of the three rows, multiply each payoff by its own chance and add the two parts. Then take the largest EMV.' },
        { at: 'best', wrong: 'MAX({pr.2}*{x1.2},{pr.2}*{x2.2},{pr.2}*{x3.2})', why: 'You only counted the good weather.', fix: 'Add bad weather too: its probability times its payoff.' },
        // more (round 7)
        { id: 'maximin-m2', at: 'maximin', wrong: 'AVERAGE({mt}:{mz})', why: 'You took the average of the worst cases.', fix: 'Take the best (largest) of the worst cases.' },
        { id: 'maximin-m3', at: 'maximin', wrong: 'SUM({mt}:{mz})', why: 'You added the worst cases.', fix: 'You choose only one plan. Take the best (largest) of the worst cases.' },
        { id: 'maximin-m4', at: 'maximin', wrong: '{m1}', why: 'This is the worst case of the festival, and it is the largest loss of all three choices.', fix: 'Compare the worst cases of all three rows and take the largest one.' },
        { id: 'maximin-m5', at: 'maximin', wrong: '{m2}', why: 'You took the worst case of the garden café.', fix: 'Compare the worst cases of all three rows and take the largest one.' },
        { id: 'maximax-m1', at: 'maximax', wrong: 'MAX({mt}:{mz})', why: 'You took the best of the worst cases. That is maximin.', fix: 'Maximax uses the best case of each row, and takes the largest.' },
        { id: 'maximax-m2', at: 'maximax', wrong: 'MAX({pr.1}:{pr.2})*MAX({top.1}:{end.2})', why: 'You multiplied the best payoff by a probability.', fix: 'Maximax does not use probabilities. Take the largest payoff as it is.' },
        { id: 'maximax-m3', at: 'maximax', wrong: '{pr.2}*MAX({top.1}:{end.2})', why: 'You multiplied the best payoff by its probability.', fix: 'Maximax does not use probabilities. Take the largest payoff as it is.' },
        { id: 'maximax-m4', at: 'maximax', wrong: 'AVERAGE(MAX({x1}),MAX({x2}),MAX({x3}))', why: 'You took the average of the best cases.', fix: 'Take the largest of them.' },
        { id: 'maximax-m5', at: 'maximax', wrong: 'MAX({x1})+MAX({x2})+MAX({x3})', why: 'You added the best cases.', fix: 'You choose only one plan. Take the largest of the best cases.' },
        { id: 'maximax-m6', at: 'maximax', wrong: 'MAX({x2})', why: 'You took the best case of the garden café.', fix: 'Compare the best cases of all three rows and take the largest one.' },
        { id: 'maximax-m7', at: 'maximax', wrong: 'MAX({x3})', why: 'This is the best payoff of the food truck only. It is the smallest of the three best cases. But the hopeful friend wants the best of the best.', fix: 'Look at the best payoff of all three choices, and take the largest one.' },
        { id: 'e1-m1', at: 'e1', wrong: '{pr.1}*ABS({x1.1})+{pr.2}*{x1.2}', why: 'You counted the loss of the festival as a gain.', fix: 'The payoff in bad weather is negative. Keep the minus sign.' },
        { id: 'e1-m2', at: 'e1', wrong: '{pr.2}*{x1.1}+{pr.1}*{x1.2}', why: 'You swapped the two chances: bad weather got the chance of good weather, and the other way round.', fix: 'Multiply each payoff by the chance of its own weather, in all three rows.' },
        { id: 'e2-m1', at: 'e2', wrong: '{pr.1}*ABS({x2.1})+{pr.2}*{x2.2}', why: 'You counted the loss of the garden café as a gain.', fix: 'The payoff in bad weather is negative. Keep the minus sign.' },
        { id: 'best-m1', at: 'best', wrong: 'AVERAGE({et}:{ez})', why: 'You took the average of the three EMVs. But you choose only one plan.', fix: 'Take the largest of the three EMVs.' },
        { id: 'best-m2', at: 'best', wrong: 'SUM({et}:{ez})', why: 'You added the three EMVs. But you choose only one plan.', fix: 'Take the largest of the three EMVs.' },
        { id: 'best-m3', at: 'best', wrong: 'MIN({et}:{ez})', why: 'You took the smallest EMV.', fix: 'A higher average is better, so take the largest one.' },
        { id: 'best-m0', at: 'best', wrong: '{e1}', why: 'This is the EMV of the festival. Another plan has a higher EMV.', fix: 'Compare all three EMVs and take the largest one.' },
        { id: 'best-m4', at: 'best', wrong: '{e2}', why: 'This is the EMV of the garden café.', fix: 'Work out all three EMVs and take the largest one.' },
        { id: 'best-m5', at: 'best', wrong: '{e3}', why: 'This is the EMV of the food truck.', fix: 'Work out all three EMVs and take the largest one.' },
        { id: 'best-m6', at: 'best', wrong: 'MAX({et}:{ez})/2', why: 'You divided by 2. The probabilities already make the average.', fix: 'Leave the division out.' },
        { id: 'best-m7', at: 'best', wrong: 'MAX({pr.2}*{x1.1}+{pr.1}*{x1.2},{pr.2}*{x2.1}+{pr.1}*{x2.2},{pr.2}*{x3.1}+{pr.1}*{x3.2})', why: 'You swapped the two chances: bad weather got the chance of good weather, and the other way round.', fix: 'Multiply each payoff by the chance of its own weather, in all three rows.' },
        { id: 'best-m8', at: 'best', wrong: '{pr.2}*{maximax}', why: 'You multiplied only the best payoff by its chance.', fix: 'The EMV of a row needs both cases: good and bad weather.' },
      ],
      meaning: (v) => `Maximin takes the food truck: its worst result is ${s(v('maximin'))}. Maximax takes the festival: its best result is ${s(v('maximax'))}. EMV takes the ${['festival', 'garden café', 'food truck'][[v('e1'), v('e2'), v('e3')].indexOf(v('best'))]}: its average is ${s(v('best'), 2)}. EMV is the usual rule for a firm that makes many decisions. A person who cannot afford a loss may be more careful. You learn how to measure that in Topic 4.`,
    };
  },
};

const tree1 = {
  id: 'tree-launch', title: 'Decision tree: launch or not?', ch: 'Decision trees',
  gen(r) {
    const f = firm(r), cost = r.step(2, 6, 0.5), ph = r.step(0.25, 0.45, 0.05), pm = r.step(0.25, 0.35, 0.05), pl = +(1 - ph - pm).toFixed(2), hi = r.step(9, 15, 1), mid = r.step(4, 8, 0.5), lo = r.step(0, 2, 0.5), sell = r.step(0.5, 2.5, 0.5);
    return {
      text: `<p>${f} has invented a quiet hair dryer. Bringing it to the market costs ${s(cost)} million DKK. Sales can then bring in ${s(hi)} million (chance ${ps(ph)}), ${s(mid)} million (chance ${ps(pm)}) or ${s(lo)} million (chance ${ps(pl)}). Instead of launching, the firm can sell the patent (the right to be the only one who makes it) today for ${s(sell)} million.</p><p>Draw the tree. What is the money at the end of the best and the worst branch? What is the EMV of launching? What is the best decision worth?</p>`,
      how: 'Draw a square with two branches: launch, or sell the patent. After “launch” comes a circle with three branches. The money at each <b>end</b> is sales minus the launch cost. Then fold back from right to left.',
      vars: `Launch cost = ${s(cost)} (paid in all three launch branches) · sales = ${s(hi)}, ${s(mid)} or ${s(lo)} · chances = ${ps(ph)}, ${ps(pm)}, ${ps(pl)} · patent = ${s(sell)}. All in million DKK.`,
      data: [['Launch cost', K('c', cost)], ['Sell the patent', K('pat', sell)], ['Sales', 'Income', 'Chance'], ['High', K('x.1', hi), K('pr.1', ph)], ['Medium', K('x.2', mid), K('pr.2', pm)], ['Low', K('x.3', lo), K('pr.3', pl)]],
      along: 'x',
      steps: [
        B('end', 3, 'Money at the end of each branch', (i) => `{x.${i}}-{$c}`, 'income minus the launch cost. The cost is paid in every row, so B1 has $ signs.', 'num'),
        S('emv', 'EMV of launching', 'SUMPRODUCT({pr},{end})', 'the value of the circle. Each end times its chance, added up.', 'num'),
        S('best', 'Value of the best decision', 'MAX({emv},{pat})', 'at the square you keep the better branch', 'num'),
      ],
      check: (v) => Math.abs(v('emv') - v('pat')) > 0.1 && v('emv') > 0,
      picture: (v) => { const go = v('emv') > v('pat') ? 1 : 0; return tree({ d: s(v('best'), 2), kids: [['launch', { c: `EMV ${s(v('emv'), 2)}`, best: go, kids: [[`high ${ps(ph)}`, { e: s(v('end.1'), 2) }], [`medium ${ps(pm)}`, { e: s(v('end.2'), 2) }], [`low ${ps(pl)}`, { e: s(v('end.3'), 2) }]] }], ['sell the patent', { e: s(sell, 2), best: !go }]] }, 420); },
      answers: [{ label: 'End of the best branch (million DKK)', of: 'end.1' }, { label: 'End of the worst launch branch (million DKK)', of: 'end.3', how: 'Low sales, and the launch cost is still paid. The result can be negative.' }, { label: 'EMV of launching (million DKK)', of: 'emv', how: 'This is the circle. Each end value times its chance, added up.' }, { label: 'Value of the best decision (million DKK)', of: 'best', how: 'This is the square. Compare the EMV of launching with the patent money and keep the larger one.' },
        { kind: 'choice', make: (v) => choose('What should a risk-neutral firm do?', [['Launch the hair dryer', v('emv') > v('pat') ? 'The EMV of launching is higher than the patent money.' : 'The patent money is higher than the EMV of launching.'], ['Sell the patent', v('emv') > v('pat') ? 'Launching has a higher value on average.' : 'The sure money is higher than the average of launching.']], v('emv') > v('pat') ? 0 : 1) }],
      more: (at, fill) => { // other layouts (round 7)
        const y = +at['x.1'].slice(1), rows = [0, 1, 2];
        return [
          { alt: { M1: fill('SUMPRODUCT({pr},{x})'), [at.emv]: fill('M1-{c}') },
            names: { M1: 'Average income: each income times its chance, added up', [at.emv]: 'EMV of launching: average income minus the launch cost' },
            lib: [
              { id: 'inc-avg', step: 'M1', wrong: fill('AVERAGE({x})'), why: 'You took a plain average of the three incomes.', fix: 'They are not equally likely. Multiply each income by its chance, then add.' },
              { id: 'emv-pluspat', step: at.emv, wrong: fill('M1-{c}+{pat}'), why: 'You added the patent money to the EMV of launching. But the firm can only launch or sell the patent, not both.', fix: 'Leave the patent out here. The EMV of launching has only the income and the launch cost in it.' },
              { id: 'inc-cost-pat', step: at.emv, wrong: fill('M1-{c}-{pat}'), why: 'You took off the patent money too. It is not a cost of launching.', fix: 'Subtract only the launch cost.' } ] },
          { alt: { ...Object.fromEntries(rows.map((i) => ['M' + (y + i), fill(`{pr.${i + 1}}*{end.${i + 1}}`)])), [at.emv]: `=SUM(M${y}:M${y + 2})` },
            names: Object.fromEntries(rows.map((i) => ['M' + (y + i), `Chance times end value, row ${i + 1}`])),
            lib: [
              { id: 'cost-each-row', step: 'M' + y, over: Object.fromEntries(rows.map((i) => ['M' + (y + i), fill(`{pr.${i + 1}}*{x.${i + 1}}-{$c}`)])), why: 'You multiplied only the income by its chance, and then took off the full launch cost in every row. So the sum counts the launch cost three times.', fix: 'Take the launch cost off the income first, then multiply the result by the chance. Correct the other rows in the same way.' },
              { id: 'avg-products', step: at.emv, wrong: `=AVERAGE(M${y}:M${y + 2})`, why: 'You took the average of the three products. The chances already make the average.', fix: 'Add them.' },
              { id: 'best-product', step: at.emv, wrong: `=MAX(M${y}:M${y + 2})`, why: 'You took only the largest product.', fix: 'Add all three.' },
              ...[[0, 1, 'high and medium'], [0, 2, 'high and low'], [1, 2, 'medium and low']].map(([i, j, t]) => ({ id: `prod-swap${i}${j}`, step: 'M' + (y + j), over: { ['M' + (y + i)]: fill(`{pr.${j + 1}}*{end.${i + 1}}`), ['M' + (y + j)]: fill(`{pr.${i + 1}}*{end.${j + 1}}`) }, why: `You swapped the chances of ${t} sales.`, fix: 'Multiply each end by the chance in its own row.' })) ] },
          // round 11: income times chance in its own column, the launch cost once at the end
          { alt: { ...Object.fromEntries(rows.map((i) => ['M' + (y + i), fill(`{pr.${i + 1}}*{x.${i + 1}}`)])), [at.emv]: fill(`SUM(M${y}:M${y + 2})-{c}`) },
            names: { ...Object.fromEntries(rows.map((i) => ['M' + (y + i), `Chance times income, row ${i + 1}`])), [at.emv]: 'EMV of launching: the three parts added up, minus the launch cost' },
            lib: [
              { id: 'parts-nocost', step: at.emv, wrong: `=SUM(M${y}:M${y + 2})`, why: 'Your three parts are made from the income. The launch cost is not taken off anywhere, so this is the average income, not what launching earns.', fix: 'Subtract the launch cost once from the sum. It is paid whatever the sales are.' },
              { id: 'parts-cost3', step: at.emv, wrong: fill(`SUM(M${y}:M${y + 2})-3*{c}`), why: 'You took off the launch cost three times. But the firm launches only once.', fix: 'Subtract the launch cost once from the sum.' } ] },
          { alt: { ...Object.fromEntries(rows.map((i) => ['P' + (y + i), fill(`{pr.${i + 1}}`)])), [at.emv]: fill(`SUMPRODUCT(P${y}:P${y + 2},{end})`) },
            names: Object.fromEntries(rows.map((i) => ['P' + (y + i), `Chance of the branch in row ${i + 1}: from the table`])),
            lib: [
              { id: 'copy-swap12', step: 'P' + (y + 1), over: { ['P' + y]: fill('{pr.2}'), ['P' + (y + 1)]: fill('{pr.1}') }, why: 'You swapped the chances of high and medium sales.', fix: 'Copy each chance to the row of its own income.' },
              { id: 'copy-swap13', step: 'P' + (y + 2), over: { ['P' + y]: fill('{pr.3}'), ['P' + (y + 2)]: fill('{pr.1}') }, why: 'You swapped the chances of high and low sales.', fix: 'Copy each chance to the row of its own income.' },
              { id: 'copy-swap23', step: 'P' + (y + 2), over: { ['P' + (y + 1)]: fill('{pr.3}'), ['P' + (y + 2)]: fill('{pr.2}') }, why: 'You swapped the chances of medium and low sales.', fix: 'Copy each chance to the row of its own income.' } ] },
        ];
      },
      slips: [
        // round 7
        ...[[1, 'high'], [2, 'medium'], [3, 'low']].flatMap(([k, t]) => [1, 2, 3].filter((j) => j !== k).map((j) => ({ id: `emv-rest${k}${j}`, at: 'emv', wrong: [1, 2, 3].map((i) => `${i === k ? `(1-{pr.${j}})` : `{pr.${i}}`}*{end.${i}}`).join('+'), why: `The chance of ${t} sales is wrong in your sum. You took 1 minus the chance of one other branch. But there are three branches, and together their chances must be 100%.`, fix: 'Take the chance of each branch from the table.' }))),
        { id: 'best-q2', at: 'best', wrong: '{emv}+{pat}-{c}', why: 'You added the patent money to the EMV and took off the launch cost once more. But the firm can only launch or sell the patent, not both, and the launch cost is already in the EMV.', fix: 'Take the larger of the two: the EMV of launching and the patent money.' },
        { id: 'best-q3', at: 'best', wrong: '{pat}-{c}', why: 'You took the launch cost off the patent money. But the firm pays this cost only when it launches.', fix: 'Compare the EMV of launching with the full patent money, and keep the larger one.' },
        // round 7
        { id: 'end.1-r1', at: 'end.1', wrong: '{x.1}-{c}-{pat}', why: 'In the branch with high sales you took off the patent money too. But the patent is not a cost of launching. It is the other choice: the firm gets this money only when it does not launch.', fix: 'Subtract only the launch cost. Compare with the patent at the end.' },
        { id: 'end.2-r2', at: 'end.2', wrong: '{x.2}-{c}-{pat}', why: 'In the branch with medium sales you took off the patent money too. But the patent is not a cost of launching. It is the other choice: the firm gets this money only when it does not launch.', fix: 'Subtract only the launch cost. Compare with the patent at the end.' },
        { id: 'end.3-r3', at: 'end.3', wrong: '{x.3}-{c}-{pat}', why: 'In the branch with low sales you took off the patent money too. But the patent is not a cost of launching. It is the other choice: the firm gets this money only when it does not launch.', fix: 'Subtract only the launch cost. Compare with the patent at the end.' },
        { id: 'end.2-r4', at: 'end.2', wrong: '{x.2}+{c}', why: 'In the branch with medium sales you added the launch cost. But it is money that goes out.', fix: 'Subtract the launch cost, as in every launch branch.' },
        { id: 'end.3-r5', at: 'end.3', wrong: '{x.3}+{c}', why: 'In the branch with low sales you added the launch cost. But it is money that goes out.', fix: 'Subtract the launch cost, as in every launch branch.' },
        { id: 'end-floor', at: 'end.3', wrong: 'MAX({x.3}-{c},0)', why: 'You let the worst branch end at 0. But the launch cost is already paid, so the firm loses money here.', fix: 'Take the income minus the launch cost. The result may be negative.' },
        // round 6
        { id: 'emv-z1', at: 'emv', wrong: 'SUMPRODUCT({pr},{x})-3*{c}', why: 'You took the launch cost off three times, once for each branch. But the firm launches only once, and the chances of the three branches add up to 100%.', fix: 'Subtract the launch cost once from the average income.' },
        { id: 'best-z2', at: 'best', wrong: '{emv}-{c}', why: 'You took off the launch cost once more. It is already in the EMV of launching.', fix: 'Compare the EMV with the patent money and keep the larger one.' },
        // round 3 of the repairs
        { id: 'best-both', at: 'best', wrong: '{emv}+{pat}', why: 'You added the patent money to the EMV of launching. But the firm can only launch or sell the patent, not both.', fix: 'Take the larger of the two values.' },
        // more (round 8)
        { id: 'end-nodollar', at: 'end.2', wrong: '{x.2}-{pat}', why: 'In the medium branch you took off the patent money instead of the launch cost. This happens when you copy the formula of the first branch down without $ signs: the cell of the launch cost moves one row down.', fix: 'Subtract the launch cost in every branch. $ signs keep its cell in place when you copy.' },
        { id: 'end-abs', at: 'end.3', wrong: '{c}-{x.3}', why: 'You turned the subtraction round in the bad branch, so a loss looks like a gain.', fix: 'Take income minus launch cost in every branch, also when the result is negative.' },
        { id: 'end-ispat', at: 'end.3', wrong: '{pat}+0', why: 'You gave the patent money as the end of the worst launch branch. But the firm gets the patent money only when it does not launch, so it is no launch branch at all. The worst launch branch is the one with low sales.', fix: 'Take the income with low sales minus the launch cost. The result may be negative.' },
        { id: 'end-low', at: 'end.3', wrong: '{x.3}', why: 'In the branch with low sales the launch cost is not taken off. But it is paid there too.', fix: 'Subtract the launch cost in all three branches. Check the branch with medium sales too.' },
        { id: 'end-lowpat', at: 'end.3', wrong: '{x.3}-{c}+{pat}', why: 'You added the patent money to the bad branch. But after a launch you cannot sell the patent any more here.', fix: 'The patent is the other choice. Leave it out of the launch branches.' },
        { id: 'end-withpat', at: 'end', wrong: (i) => `{x.${i}}-{$c}+{$pat}`, why: 'You added the patent money to the launch branches. But the firm gets it only when it does not launch.', fix: 'Take only income minus launch cost. Compare with the patent at the end.' },
        ...[[ph, pm, 1, 2, 3, 'high and medium'], [ph, pl, 1, 3, 2, 'high and low'], [pm, pl, 2, 3, 1, 'medium and low']].flatMap(([u, w, i, j, k, t]) => (u === w ? [] : [
          { id: `emv-copy${i}${j}`, at: 'emv', wrong: `${w}*{end.${i}}+${u}*{end.${j}}+${[ph, pm, pl][k - 1]}*{end.${k}}`, why: `In your copy of the tree the chances of ${t} sales have changed places.`, fix: 'Give each branch its own chance from the table.' }])),
        { id: 'emv-n2', at: 'emv', wrong: 'SUMPRODUCT({pr},{x})-{pat}', why: 'You took off the patent money instead of the launch cost. The patent is the other choice.', fix: 'Subtract the launch cost.' },
        { id: 'emv-n3', at: 'emv', wrong: '({end.1}+{end.3})/2', why: 'You took the middle between the best and the worst end. This does not use the chances.', fix: 'Multiply each end by its chance and add the three parts.' },
        { id: 'emv-n5', at: 'emv', wrong: 'SUMPRODUCT({pr},{x})-{c}*{pr.1}', why: 'You took off the launch cost only when sales are high. But the firm pays it in every branch.', fix: 'Subtract the full launch cost once.' },
        { id: 'best-n1', at: 'best', wrong: '{emv}-{pat}', why: 'This is how much better the launch is than selling the patent. The question asks what the best decision is worth.', fix: 'Take the larger of the two values.' },
        { at: 'end', wrong: (i) => `{x.${i}}`, why: 'You forgot the launch cost.', fix: 'It is paid in every launch branch, so subtract it from each income.' },
        { at: 'emv', wrong: 'AVERAGE({end})', why: 'You took a plain average of the three ends.', fix: 'The three cases are not equally likely. Weight them with their chances.' },
        { at: 'emv', wrong: '{pr.1}*{end.1}+{pr.2}*{end.2}+{pr.3}*{x.3}', why: 'You forgot the launch cost in the branch with low sales.', fix: 'The cost is paid before the firm knows the sales. It counts in all three branches.' },
        { at: 'best', wrong: '{emv}+{pat}', why: 'You added the two branches.', fix: 'At a square you must choose. Keep only the better of the two.' },
        { at: 'best', wrong: 'MAX({end.1},{pat})', why: 'You used the best end of the tree.', fix: 'You cannot choose your luck. Use the EMV of the circle.' },
        // more (round 7)
        { id: 'end-m1', at: 'end', wrong: (i) => `{x.${i}}-{$c}-{$pat}`, why: 'You took off the patent money too. But it is not a cost of launching. It is the other choice.', fix: 'Subtract only the launch cost. Compare with the patent at the end.' },
        { id: 'end-m2', at: 'end', wrong: (i) => `{x.${i}}-{$c}*{pr.${i}}`, why: 'You took off only a part of the launch cost: the cost times the chance.', fix: 'The full launch cost is paid in every branch. The chances come later, in the EMV.' },
        { id: 'end-m3', at: 'end', wrong: (i) => `{x.${i}}+{$c}`, why: 'You added the launch cost.', fix: 'It is a cost, so subtract it.' },
        { id: 'end-m4', at: 'end', wrong: (i) => `{$c}-{x.${i}}`, why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the income minus the launch cost.' },
        { id: 'end-m5', at: 'end', wrong: (i) => `{x.${i}}-{$c}/3`, why: 'You shared the launch cost over the three branches.', fix: 'Only one of the branches happens, and the full cost is paid in it.' },
        { id: 'end-m6', at: 'end', wrong: (i) => `({x.${i}}-{$c})*{pr.${i}}`, why: 'You multiplied by the chance already.', fix: 'The end of a branch is the money you have if it happens: income minus the launch cost. The chances come in the EMV.' },
        { id: 'end-m7', at: 'end', wrong: (i) => `{x.${i}}*{pr.${i}}-{$c}`, why: 'You multiplied the income by its chance here.', fix: 'The end of a branch is the money you have if it happens: income minus the launch cost. The chances come in the EMV.' },
        { id: 'end-m8', at: 'end', wrong: (i) => `{x.${i}}-{$pat}`, why: 'You took off the patent money instead of the launch cost.', fix: 'Subtract the launch cost.' },
        { id: 'emv-m1', at: 'emv', wrong: 'SUMPRODUCT({pr},{end})-{c}', why: 'You took off the launch cost twice. It is already in the end values.', fix: 'Only multiply the ends by their chances and add them.' },
        { id: 'emv-m2', at: 'emv', wrong: 'SUMPRODUCT({pr},{x})', why: 'You forgot the launch cost.', fix: 'It is paid in all three branches, so take it off the income.' },
        { id: 'emv-m3', at: 'emv', wrong: 'SUMPRODUCT({pr},{end})/3', why: 'You divided by 3. The chances already make the average.', fix: 'Leave the division out.' },
        { id: 'emv-m4', at: 'emv', wrong: 'SUM({end})', why: 'You added the three ends. Only one of them will happen.', fix: 'Multiply each end by its chance first, then add.' },
        { id: 'emv-m5', at: 'emv', wrong: 'SUMPRODUCT({pr},{end})-{pat}', why: 'You took the patent money off the EMV. This shows how much better launching is than selling. It is not what launching is worth.', fix: 'Leave the patent out of the EMV. At the square you compare the two and keep the larger one.' },
        { id: 'emv-m6', at: 'emv', wrong: '{pr.1}*{end.1}+{pr.2}*{end.2}', why: 'You left out the branch with low sales.', fix: 'All three branches must be in the sum, also the bad one.' },
        { id: 'emv-m7', at: 'emv', wrong: '{pr.1}*{end.1}', why: 'You used only the best branch.', fix: 'Add the other two branches: each end times its chance.' },
        { id: 'emv-m8', at: 'emv', wrong: '{end.2}', why: 'You took the middle branch as the average.', fix: 'Multiply each of the three ends by its chance, then add.' },
        { id: 'emv-m9', at: 'emv', wrong: '{pr.2}*{end.1}+{pr.1}*{end.2}+{pr.3}*{end.3}', why: 'You swapped the chances of high and medium sales.', fix: 'Use the chance that stands in the same row as the income.' },
        { id: 'emv-m10', at: 'emv', wrong: '{pr.3}*{end.1}+{pr.2}*{end.2}+{pr.1}*{end.3}', why: 'You swapped the chances of high and low sales.', fix: 'Use the chance that stands in the same row as the income.' },
        { id: 'emv-m11', at: 'emv', wrong: '{pr.1}*{end.1}+{pr.2}*{end.2}-{pr.3}*{end.3}', why: 'The branch with low sales ends with a loss, but in your EMV it counts as a gain.', fix: 'Always add chance times end value, and keep the minus sign of the loss.' },
        { id: 'best-m1', at: 'best', wrong: 'AVERAGE({emv},{pat})', why: 'You took the average of the two branches. But this is your own choice, not luck.', fix: 'At a square, keep the larger of the two.' },
        { id: 'best-m2', at: 'best', wrong: 'MIN({emv},{pat})', why: 'You took the smaller of the two.', fix: 'At a square, keep the larger one.' },
        { id: 'best-m3', at: 'best', wrong: 'MAX({emv}-{c},{pat})', why: 'You took off the launch cost once more. It is already in the EMV.', fix: 'Compare the EMV of launching with the patent money as they are.' },
        { id: 'best-m4', at: 'best', wrong: '{pat}', why: 'This is the patent money.', fix: 'Compare it with the EMV of launching and keep the larger one.' },
        { id: 'best-m5', at: 'best', wrong: '{emv}', why: 'This is the EMV of launching.', fix: 'Compare it with the patent money and keep the larger one.' },
      ],
      meaning: (v) => `${v('emv') > v('pat') ? `Launch the hair dryer: ${s(v('emv'))} million on average is more than the ${s(sell)} million for the patent.` : `Sell the patent: ${s(sell)} million for sure is more than the average of ${s(v('emv'))} million from launching.`} With launching there is a chance of ${ps(pl)} to end at ${s(v('end.3'))} million. The EMV already has this bad case in it.`,
    };
  },
};

const tree2 = {
  id: 'tree-two-stage', title: 'Two decisions: start small, then grow', ch: 'Decision trees',
  gen(r) {
    const f = firm(r), ps1 = r.step(0.4, 0.65, 0.05), small = r.step(10, 25, 5), sHi = small + r.step(30, 50, 5), sLo = small - r.step(20, 30, 5), exp = r.step(20, 45, 5), eHi = sHi + r.step(5, 45, 5), eHi2 = sHi - r.step(15, 60, 5), pg = r.step(0.55, 0.8, 0.05), bHi = r.step(110, 150, 10), bLo = -r.step(60, 90, 5);
    return {
      text: `<p>${f} wants to run electric taxis. It can start <b>big</b> or start <b>small</b>. The first year shows if the market is strong (chance ${ps(ps1)}) or weak.</p>
<p><b>Start big:</b> the total profit is ${bHi} if the market is strong and ${n(bLo, 0)} if it is weak.<br><b>Start small:</b> if the market is weak, the total profit is ${n(sLo, 0)}. If it is strong, the firm has a new choice: stay small (total profit ${sHi}), or grow. Growing costs ${exp} extra. Before this cost is taken off, the total profit with growing is ${eHi + exp} with a chance of ${ps(pg)} and ${eHi2 + exp} otherwise. (These are totals too, so do not add the ${sHi} from staying small.)</p><p>All numbers are 1,000 DKK. Fold back the tree. What is the best plan?</p>`,
      how: 'There are two squares. Start with the <b>last</b> one: after “start small” and a strong market, is growing better than staying small? For growing, average its two results with their chances and subtract the extra cost once. Later you put the value of the better choice into the first part of the tree, as if it were an end.',
      vars: `Strong market ${ps(ps1)}, weak ${ps(+(1 - ps1).toFixed(2))} · growing works with ${ps(pg)} · growing costs ${exp}, paid whether it works or not`,
      data: [['Chance of a strong market', K('p', ps1)], ['Start big, strong', K('bh', bHi)], ['Start big, weak', K('bl', bLo)], ['Start small, weak', K('sl', sLo)], ['Small and strong, stay small', K('stay', sHi)], ['Growing: extra cost', K('c', exp)], ['Growing works: chance', K('g', pg)], ['Growing works: profit before cost', K('gh', eHi + exp)], ['Growing fails: profit before cost', K('gl', eHi2 + exp)]],
      steps: [
        S('grow', 'EMV of growing', '{g}*{gh}+(1-{g})*{gl}-{c}', 'the average of the two results, minus the extra cost. The cost is paid in both cases, so you can subtract it once at the end.', 'num'),
        S('late', 'Value of the later choice', 'MAX({grow},{stay})', 'grow or stay small, whichever is better', 'num'),
        S('small', 'EMV of starting small', '{p}*{late}+(1-{p})*{sl}', 'strong market: the value of the later choice. Weak market: the end value.', 'num'),
        S('big', 'EMV of starting big', '{p}*{bh}+(1-{p})*{bl}', 'chance times profit, added up', 'num'),
        S('best', 'Value of the best plan', 'MAX({small},{big})', 'the first square. Take the better one: small or big.', 'num'),
      ],
      check: (v) => Math.abs(v('grow') - v('stay')) > 1 && Math.abs(v('small') - v('big')) > 1,
      picture: (v) => { const g = v('grow') > v('stay'), sm = v('small') > v('big'), q = (x) => ps(+x.toFixed(2)); return tree({ d: s(v('best'), 2), kids: [['start small', { c: s(v('small'), 2), best: sm, kids: [[`strong ${q(ps1)}`, { d: s(v('late'), 2), kids: [['grow', { c: s(v('grow'), 2), best: g, kids: [[`works ${q(pg)}`, { e: s(eHi) }], [`fails ${q(1 - pg)}`, { e: s(eHi2) }]] }], ['stay small', { e: s(sHi), best: !g }]] }], [`weak ${q(1 - ps1)}`, { e: s(sLo) }]] }], ['start big', { c: s(v('big'), 2), best: !sm, kids: [[`strong ${q(ps1)}`, { e: s(bHi) }], [`weak ${q(1 - ps1)}`, { e: s(bLo) }]] }]] }, 600); },
      answers: [{ label: 'EMV of growing (after its cost)', of: 'grow' }, { label: 'EMV of starting small', of: 'small', how: 'In the strong market you will take the better of “grow” and “stay small”. Use that value with the chance of a strong market. Then add the weak market.' }, { label: 'EMV of starting big', of: 'big', how: 'This branch has no later choice. It is a normal EMV with two ends.' },
        { kind: 'choice', make: (v) => { const g = v('grow') > v('stay'), sm = v('small') > v('big'), i = sm ? (g ? 0 : 1) : 2; const w = ['Fold back once more: compare growing with staying small, then small with big.']; return choose('Best plan', [['Start small, and grow if the market is strong', i === 0 ? 'Growing beats staying small, and starting small beats starting big.' : w[0]], ['Start small, and stay small', i === 1 ? 'Growing is worth less than staying small, and starting small beats starting big.' : w[0]], ['Start big', i === 2 ? 'Its EMV is higher than the best small plan.' : 'Its EMV is lower than starting small.']], i, { how: 'Compare two pairs. First: is the EMV of growing above the profit of staying small? Then: is the EMV of starting small above the EMV of starting big?' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        const up = pg * (eHi + exp) + (1 - pg) * (eHi2 + exp) - exp > sHi; // growing is the better later choice
        return [
          // round 7
          { alt: { K1: fill('{g}*({gh}-{c})'), K2: fill('(1-{g})*({gl}-{c})'), [at.grow]: '=K1+K2' },
            names: { K1: 'Growing works: chance times profit after the extra cost', K2: 'Growing fails: chance times profit after the extra cost' },
            lib: [
              { id: 'k2-nocost', step: 'K2', wrong: fill('(1-{g})*{gl}'), why: 'You forgot the extra cost of growing in the case that growing fails. The firm pays it before it knows the result.', fix: 'Subtract the extra cost here too.' },
              { id: 'k1-nocost', step: 'K1', wrong: fill('{g}*{gh}'), why: 'You forgot the extra cost of growing in the case that growing works.', fix: 'Subtract the extra cost here too.' },
              { id: 'k2-chance', step: 'K2', wrong: fill('{g}*({gl}-{c})'), why: 'You used the chance that growing works for the case that it fails.', fix: 'Use 1 minus the chance that growing works.' },
              { id: 'k2-nochance', step: 'K2', wrong: fill('{gl}-{c}'), why: 'The chance is missing. Growing does not always fail.', fix: 'Multiply by 1 minus the chance that growing works.' },
              { id: 'k1-nochance', step: 'K1', wrong: fill('{gh}-{c}'), why: 'The chance is missing. Growing does not always work.', fix: 'Multiply by the chance that growing works.' },
              { id: 'k1-strong', step: 'K1', wrong: fill('{p}*({gh}-{c})'), why: 'You used the chance of a strong market. But the firm grows only after it has seen a strong market.', fix: 'Use the chance that growing works.' },
              { id: 'k-diff', step: at.grow, wrong: '=K1-K2', why: 'You subtracted the case that growing fails. Both parts already have their own sign.', fix: 'Add the two parts.' } ] },
          { alt: { K1: fill('{g}*{gh}'), K2: fill('(1-{g})*{gl}'), [at.grow]: fill('K1+K2-{c}') },
            names: { K1: 'Growing works: chance times profit before the extra cost', K2: 'Growing fails: chance times profit before the extra cost' },
            lib: [
              { id: 'q2-chance', step: 'K2', wrong: fill('{g}*{gl}'), why: 'You used the chance that growing works for the case that it fails.', fix: 'Use 1 minus the chance that growing works.' },
              { id: 'q2-nochance', step: 'K2', wrong: fill('{gl}+0'), why: 'The chance is missing. Growing does not always fail.', fix: 'Multiply by 1 minus the chance that growing works.' },
              { id: 'q1-strong', step: 'K1', wrong: fill('{p}*{gh}'), why: 'You used the chance of a strong market. But the firm grows only after it has seen a strong market.', fix: 'Use the chance that growing works.' },
              { id: 'q-cost2', step: at.grow, wrong: fill('K1+K2-2*{c}'), why: 'You took off the extra cost twice. The firm pays it only once.', fix: 'Subtract the extra cost once.' } ] },

          { alt: { M1: fill('{p}*{g}'), N1: fill(up ? '{gh}-{c}' : '{stay}'), M2: fill('{p}*(1-{g})'), N2: fill(up ? '{gl}-{c}' : '{stay}'), M3: fill('1-{p}'), N3: fill('{sl}'), [at.small]: '=SUMPRODUCT(M1:M3,N1:N3)' },
            names: { M1: 'Chance of the path strong market, growing works: the two chances multiplied', N1: 'Profit of the path strong market, growing works: after the extra cost', M2: 'Chance of the path strong market, growing fails: the two chances multiplied', N2: 'Profit of the path strong market, growing fails: after the extra cost', M3: 'Chance of a weak market: 1 minus the chance of a strong market', N3: 'Profit in the weak market when you start small', [at.small]: 'EMV of starting small: chance of each path times its profit, added up' },
            lib: [
              { id: 'grow-plusstay', step: at.grow, wrong: fill('{g}*{gh}+(1-{g})*{gl}-{c}+{stay}'), why: 'You added the profit of staying small. But the numbers of growing are totals already.', fix: 'Leave the profit of staying small out. Compare with it in the next step.' },
              { id: 'fail-rest', step: 'M2', wrong: '=1-M1', why: 'This is the chance of everything except “strong market and growing works”. So the weak market is in it too. But this branch is only “strong market and growing fails”.', fix: 'Multiply the chance of a strong market by the chance that growing fails.' },
              { id: 'fail-plain', step: 'M2', wrong: fill('1-{g}'), why: 'This is the chance that growing fails, once the firm has grown. But the firm gets there only when the market is strong.', fix: 'Multiply the chance of a strong market by the chance that growing fails.' },
              { id: 'works-plain', step: 'M1', wrong: fill('{g}'), why: 'This is the chance that growing works, once the firm has grown. But the firm gets there only when the market is strong.', fix: 'Multiply the chance of a strong market by the chance that growing works.' },
              { id: 'fail-nocost', step: 'N2', wrong: fill('{gl}'), why: 'You forgot the extra cost of growing in the case that growing fails. It is paid there too.', fix: 'Subtract the extra cost here as well.' },
              { id: 'works-nocost', step: 'N1', wrong: fill('{gh}'), why: 'You forgot the extra cost of growing in the case that growing works.', fix: 'Subtract the extra cost here.' },
              { id: 'path-only-g', step: 'M1', wrong: fill('{g}'), why: 'You used only the chance that growing works. This path also needs a strong market first.', fix: 'Multiply the two chances.' },
              { id: 'path-only-f', step: 'M2', wrong: fill('1-{g}'), why: 'You used only the chance that growing fails. This path also needs a strong market first.', fix: 'Multiply it by the chance of a strong market.' } ] },
          { alt: { M4: fill('1-{p}'), M5: fill('{p}*{late}'), M6: fill('M4*{sl}'), M7: fill('{p}*{bh}'), M8: fill('M4*{bl}'), [at.small]: '=M5+M6', [at.big]: '=M7+M8' },
            names: { M4: 'Chance of a weak market: 1 minus the chance of a strong market', M5: 'Start small, strong market: chance times value of the later choice', M6: 'Start small, weak market: chance times profit', M7: 'Start big, strong market: chance times profit', M8: 'Start big, weak market: chance times result' },
            lib: [
              { id: 'm6-big', step: 'M6', wrong: fill('M4*{bl}'), why: 'You used the weak market of starting big.', fix: 'Use the profit of starting small in a weak market.' },
              { id: 'm8-small', step: 'M8', wrong: fill('M4*{sl}'), why: 'You used the weak market of starting small.', fix: 'Use the result of starting big in a weak market.' },
              { id: 'm6-strong', step: 'M6', wrong: fill('{p}*{sl}'), why: 'You used the chance of a strong market for the weak market.', fix: 'Use 1 minus the chance of a strong market.' },
              { id: 'm8-strong', step: 'M8', wrong: fill('{p}*{bl}'), why: 'You used the chance of a strong market for the weak market.', fix: 'Use 1 minus the chance of a strong market.' },
              { id: 'm5-stay', step: 'M5', wrong: fill('{p}*MIN({grow},{stay})'), why: 'You used the worse of the two later choices.', fix: 'The firm chooses itself: take the larger of growing and staying small.' },
              { id: 'm5-g', step: 'M5', wrong: fill('{g}*{late}'), why: 'You used the chance that growing works. Here the question is if the market is strong.', fix: 'Use the chance of a strong market.' },
              { id: 'small-noweak', step: at.small, wrong: '=M5', why: 'You counted only the strong market. The weak market is left out.', fix: 'Add its chance (1 minus the chance of a strong market) times its profit.' },
              { id: 'weak-same', step: 'M4', wrong: fill('{p}'), why: 'This is the chance of a strong market.', fix: 'For the weak market use 1 minus this chance.' },
              { id: 'weak-g', step: 'M4', wrong: fill('1-{g}'), why: 'This is the chance that growing fails.', fix: 'For the weak market use 1 minus the chance of a strong market.' } ] },
        ];
      },
      slips: [
        { id: 'small-g', at: 'small', wrong: '{p}*{late}+(1-{g})*{sl}', why: 'For the weak market you used the chance that growing fails. But a weak market has nothing to do with growing. Its chance is what is left from the chance of a strong market.', fix: 'Use 1 minus the chance of a strong market.' },
        { id: 'big-g', at: 'big', wrong: '{p}*{bh}+(1-{g})*{bl}', why: 'For the weak market you used the chance that growing fails. But a weak market has nothing to do with growing. Its chance is what is left from the chance of a strong market.', fix: 'Use 1 minus the chance of a strong market.' },
        // round 5
        { id: 'late-stay', at: 'late', wrong: '{stay}+0', why: 'You kept the profit of staying small, but growing is worth more on average.', fix: 'Take the larger of the two values.' },
        { id: 'late-gl', at: 'late', wrong: '{gl}-{c}', why: 'You used only the case that growing fails.', fix: 'Use the EMV of growing and compare it with staying small.' },
        { id: 'best-small', at: 'best', wrong: '{small}+0', why: 'This is the EMV of starting small. Starting big has a higher one.', fix: 'Take the larger of the two EMVs.' },
        { id: 'best-big', at: 'best', wrong: '{big}+0', why: 'This is the EMV of starting big. Starting small has a higher one.', fix: 'Take the larger of the two EMVs.' },
        { id: 'best-min', at: 'best', wrong: 'MIN({small},{big})', why: 'You took the plan with the lower EMV.', fix: 'Take the larger of the two EMVs.' },
        // round 5
        { id: 'small-copylate', at: 'small', wrong: '{late}+0', why: 'This is only the value of the later choice in a strong market. You used it as if a strong market were sure. The chance of the market is missing.', fix: 'Multiply this value by the chance of a strong market. Then add the chance of a weak market times its end value.' },
        { id: 'small-nostrong', at: 'small', wrong: '{late}+(1-{p})*{sl}', why: 'You counted the strong market in full, as if it were sure. Only the weak market has its chance in your sum. The chance of a strong market is missing.', fix: 'Multiply the value of the later choice by the chance of a strong market. Then add the weak market.' },
        { id: 'small-growonly', at: 'small', wrong: '{grow}+0', why: 'This is the EMV of growing. Growing is only possible in a strong market, and nobody knows yet if the market will be strong.', fix: 'Multiply the better later choice by the chance of a strong market. Then add the weak market.' },
        { id: 'small-stayonly', at: 'small', wrong: '{stay}+0', why: 'This is the profit of staying small in a strong market. The weak market is not in it, and growing was not looked at.', fix: 'Take the better later choice times the chance of a strong market. Then add the weak market.' },
        { id: 'big-weakonly', at: 'big', wrong: '{bl}+0', why: 'This is the result in a weak market only.', fix: 'Multiply each result by the chance of its market, then add the two.' },
        { id: 'grow-works', at: 'grow', wrong: '{gh}+0', why: 'This is the profit when growing works. But growing can also fail, and the extra cost is not paid yet.', fix: 'Multiply each result by its chance, add the two, and subtract the extra cost once.' },
        { id: 'grow-diff', at: 'grow', wrong: '{g}*({gh}-{gl})-{c}', why: 'You multiplied the difference between the two results by the chance. The profit that you also have when growing fails is missing.', fix: 'Take the chance of each result times that result, add the two, and subtract the extra cost.' },
        // more (round 8)
        { id: 'grow-n1', at: 'grow', wrong: '{g}*{gh}+(1-{g})*({gl}-{c})', why: 'You took off the extra cost only when growing fails. But the firm pays it before it knows the result, so it is paid in both cases.', fix: 'Take the extra cost off once, after the average of the two results.' },
        { id: 'grow-n2', at: 'grow', wrong: '{p}*{g}*{gh}+{p}*(1-{g})*{gl}-{c}', why: 'You multiplied by the chance of a strong market here. But the firm only grows after it has seen that the market is strong, so at this point it is sure.', fix: 'Use only the chance that growing works and 1 minus this chance. The chance of a strong market comes in the next step.' },
        { id: 'grow-n3', at: 'grow', wrong: '{p}*({g}*{gh}+(1-{g})*{gl}-{c})', why: 'You multiplied by the chance of a strong market here. But the firm only grows after it has seen that the market is strong, so at this point it is sure.', fix: 'Leave this chance out here. It comes in the next step.' },
        { id: 'grow-n5', at: 'grow', wrong: '{g}*{gh}+(1-{g})*{gl}-{c}-{stay}', why: 'You took off the profit of staying small. This is what growing adds, not its EMV.', fix: 'Stop after the extra cost. Compare the two choices in the next step.' },
        { id: 'grow-n6', at: 'grow', wrong: '{gh}+{gl}-{c}', why: 'You added both results. But growing either works or fails.', fix: 'Multiply each result by its chance, then add.' },
        { id: 'small-growfail', at: 'small', wrong: '{p}*{late}+(1-{p})*({gl}-{c})', why: 'For the weak market you used the result when growing fails. But a small firm in a weak market does not grow at all.', fix: 'For the weak market, use the profit of starting small when the market is weak.' },
        { id: 'small-growfail2', at: 'small', wrong: '{p}*{late}+(1-{p})*{gl}', why: 'For the weak market you used the profit when growing fails. But a small firm in a weak market does not grow at all.', fix: 'For the weak market, use the profit of starting small when the market is weak.' },
        { id: 'small-weakstay', at: 'small', wrong: '{p}*{late}+(1-{p})*{stay}', why: 'For the weak market you used the profit of staying small in a strong market.', fix: 'For the weak market, use the profit of starting small when the market is weak.' },
        { id: 'small-1mg', at: 'small', wrong: '{p}*{late}+(1-{g})*{sl}', why: 'You used the chance that growing fails as the chance of a weak market.', fix: 'The chance of a weak market is 1 minus the chance of a strong market.' },
        { id: 'big-1mg', at: 'big', wrong: '{p}*{bh}+(1-{g})*{bl}', why: 'You used the chance that growing fails as the chance of a weak market.', fix: 'The chance of a weak market is 1 minus the chance of a strong market.' },
        { id: 'big-mid', at: 'big', wrong: '{p}*{bh}+(1-{p})*{gl}', why: 'For the weak market you used the result when growing fails. But that belongs to starting small.', fix: 'Use the profit of starting big when the market is weak.' },
        { id: 'small-n1', at: 'small', wrong: '{p}*{grow}-{c}+(1-{p})*{sl}', why: 'You took off the extra cost of growing once more. It is already in the EMV of growing.', fix: 'Use the value of the later choice as it is.' },
        { id: 'small-n3', at: 'small', wrong: '{p}*({late}+{stay})+(1-{p})*{sl}', why: 'You added the profit of staying small to the later choice. But the firm does only one of them, and the numbers are totals.', fix: 'In the strong market use only the better of the two choices.' },
        { id: 'small-n4', at: 'small', wrong: '{late}+{sl}', why: 'You added the two markets without their chances. Only one of them will happen.', fix: 'Multiply each value by the chance of its market, then add.' },
        { id: 'small-n5', at: 'small', wrong: '{p}*({grow}+{stay})/2+(1-{p})*{sl}', why: 'You took the middle of growing and staying small. But this is the firm’s own choice, not luck.', fix: 'Take the better of the two and multiply it by the chance of a strong market.' },
        { id: 'big-n1', at: 'big', wrong: `{p}*{bh}+(1-{p})*${-bLo}`, why: 'You counted the loss of the weak market as a gain. The minus sign got lost.', fix: 'Keep the minus sign of the loss.' },
        { id: 'big-n2', at: 'big', wrong: '{bh}', why: 'This is the profit in a strong market only. The market can also be weak.', fix: 'Weigh both results with their chances and add them.' },
        { id: 'big-n3', at: 'big', wrong: '{p}*({bh}+{bl})', why: 'You used the chance of a strong market for both results.', fix: 'The weak market has the chance 1 minus this number.' },
        { id: 'big-n4', at: 'big', wrong: '{p}*{late}+(1-{p})*{bl}', why: 'You used the value of growing in the strong market. But growing belongs to starting small.', fix: 'Use the profit of starting big in a strong market.' },
        { id: 'best-n1', at: 'best', wrong: '{small}+{big}', why: 'You added the two plans. The firm can start only one way.', fix: 'Take the larger of the two EMVs.' },
        { id: 'best-n2', at: 'best', wrong: 'AVERAGE({small},{big})', why: 'You took the average of the two plans. But the firm chooses itself.', fix: 'Take the larger of the two EMVs.' },
        { at: 'grow', wrong: '{g}*{gh}+(1-{g})*{gl}', why: 'You forgot the extra cost of growing.', fix: 'Subtract it once. It is paid whether growing works or not.' },
        { at: 'grow', wrong: '{g}*({gh}-{c})+(1-{g})*{gl}', why: 'You only paid the cost when growing works.', fix: 'The money is spent before you know the result. Subtract it in both branches.' },
        { at: 'small', wrong: '{p}*MIN({grow},{stay})+(1-{p})*{sl}', why: 'You used the worse of the two later choices.', fix: 'At a square you may choose, so take the better one: grow or stay small.' },
        { at: 'big', wrong: '{p}*{bh}-(1-{p})*{bl}', why: 'You subtracted a negative number, so the loss became a gain.', fix: 'The profit in the weak market already has a minus. Always <b>add</b> chance times profit.' },
        // more (round 7)
        { id: 'grow-m1', at: 'grow', wrong: '{g}*{gh}+(1-{g})*{stay}-{c}', why: 'You used the profit of staying small for the case that growing fails.', fix: 'Use the profit when growing fails.' },
        { id: 'grow-m2', at: 'grow', wrong: '{g}*{gh}-{c}', why: 'You left out the case that growing fails.', fix: 'Add its chance (1 minus the chance that growing works) times its profit.' },
        { id: 'grow-m3', at: 'grow', wrong: '({gh}+{gl})/2-{c}', why: 'You took the plain average of the two results.', fix: 'They are not equally likely. Use the chance that growing works, and 1 minus this chance.' },
        { id: 'grow-m4', at: 'grow', wrong: '{g}*{gh}+(1-{g})*{gl}+{c}', why: 'You added the extra cost.', fix: 'It is a cost, so subtract it.' },
        { id: 'grow-m5', at: 'grow', wrong: '{p}*{gh}+(1-{p})*{gl}-{c}', why: 'You used the chance of a strong market.', fix: 'Here you need the chance that growing works.' },
        { id: 'grow-m6', at: 'grow', wrong: '{g}*{gl}+(1-{g})*{gh}-{c}', why: 'You swapped the two chances.', fix: 'The chance that growing works belongs to the higher profit.' },
        { id: 'grow-m7', at: 'grow', wrong: '{g}*{gh}+(1-{g})*{gl}-2*{c}', why: 'You took off the extra cost twice.', fix: 'It is paid only once, whether growing works or not.' },
        { id: 'grow-m8', at: 'grow', wrong: '{gh}-{c}', why: 'You used only the case that growing works.', fix: 'It can also fail. Use both results with their chances.' },
        { id: 'grow-m9', at: 'grow', wrong: '{g}*{gh}-(1-{g})*{gl}-{c}', why: 'You subtracted the profit when growing fails.', fix: 'It is a smaller profit, but still a profit. Add chance times profit.' },
        { id: 'late-m1', at: 'late', wrong: 'AVERAGE({grow},{stay})', why: 'You took the average of growing and staying small, as if luck decides. The firm chooses itself.', fix: 'Take the larger of the two.' },
        { id: 'late-m2', at: 'late', wrong: '{grow}-{stay}', why: 'This is the difference between the two choices.', fix: 'Take the larger of the two values.' },
        { id: 'late-m3', at: 'late', wrong: '{grow}-{c}', why: 'You took off the extra cost again. It is already in the EMV of growing.', fix: 'Compare the EMV of growing with staying small as they are.' },
        { id: 'late-m4', at: 'late', wrong: '{grow}+{stay}', why: 'You added staying small and growing. But the firm can do only one of them, and both numbers are already the total profit.', fix: 'Do not add. Take the larger of the two values.' },
        { id: 'late-m5', at: 'late', wrong: 'MIN({grow},{stay})', why: 'You took the worse of the two later choices.', fix: 'The firm chooses itself, so take the larger one.' },
        { id: 'late-m6', at: 'late', wrong: '{gh}-{c}', why: 'You used the best result of growing. But it is not sure that growing works.', fix: 'Use the EMV of growing, and compare it with staying small.' },
        { id: 'small-noweak', at: 'small', wrong: '{p}*{late}', why: 'You counted only the strong market. The market can also be weak, and then the firm gets another result. This part is missing.', fix: 'Add the weak market: its chance (1 minus the chance of a strong market) times the profit of starting small in a weak market.' },
        { id: 'small-m1', at: 'small', wrong: '{p}*({late}-{c})+(1-{p})*{sl}', why: 'You took off the extra cost of growing once more. It is already in the EMV of growing.', fix: 'Use the value of the later choice as it is.' },
        { id: 'small-m2', at: 'small', wrong: '{p}*{late}-(1-{p})*{sl}', why: sLo < 0 ? 'The loss of the weak market counts as a gain in your formula. The minus sign got lost, or you subtracted a number that is already negative.' : 'You subtracted the weak market. But the firm still earns money there.', fix: 'Keep the number of the weak market with its own sign, and always add chance times profit.' },
        { id: 'small-m3', at: 'small', wrong: '{p}*{stay}+(1-{p})*{sl}', why: 'You stayed small in the strong market, without looking at growing.', fix: 'Use the better of the two later choices.' },
        { id: 'small-m4', at: 'small', wrong: '{p}*{late}+{sl}', why: 'You counted the weak market in full.', fix: 'Multiply it by its chance: 1 minus the chance of a strong market.' },
        { id: 'small-m5', at: 'small', wrong: 'AVERAGE({late},{sl})', why: 'You took the plain average of the two markets.', fix: 'They are not equally likely. Use the chance of a strong market, and 1 minus this chance.' },
        { id: 'small-m6', at: 'small', wrong: '{g}*{late}+(1-{g})*{sl}', why: 'You used the chance that growing works.', fix: 'Here you need the chance of a strong market.' },
        { id: 'small-m7', at: 'small', wrong: '{p}*{late}+(1-{p})*{bl}', why: 'You used the weak market of starting big.', fix: 'Use the weak market of starting small.' },
        { id: 'small-m8', at: 'small', wrong: '(1-{p})*{late}+{p}*{sl}', why: 'You swapped the two chances.', fix: 'The chance of a strong market belongs to the value of the later choice.' },
        { id: 'small-m9', at: 'small', wrong: '{late}', why: 'This is the value in the strong market only.', fix: 'The market can also be weak. Use both cases with their chances.' },
        { id: 'small-m10', at: 'small', wrong: '{p}*({g}*{gh}+(1-{g})*{gl})+(1-{p})*{sl}', why: 'You forgot the extra cost of growing.', fix: 'Subtract it from the result of growing before you use it here.' },
        { id: 'small-m11', at: 'small', wrong: '{p}*({g}*({gh}-{c})+(1-{g})*{gl})+(1-{p})*{sl}', why: 'You took off the extra cost only when growing works. It is also paid when growing fails.', fix: 'Subtract it in both cases.' },
        { id: 'big-m1', at: 'big', wrong: '{g}*{bh}+(1-{g})*{bl}', why: 'You used the chance that growing works.', fix: 'Here you need the chance of a strong market.' },
        { id: 'big-m2', at: 'big', wrong: '{p}*{bh}', why: 'You left out the weak market.', fix: 'Add its chance (1 minus the chance of a strong market) times its result.' },
        { id: 'big-m3', at: 'big', wrong: '{p}*{bh}+{bl}', why: 'You counted the weak market in full.', fix: 'Multiply it by its chance: 1 minus the chance of a strong market.' },
        { id: 'big-m4', at: 'big', wrong: 'AVERAGE({bh},{bl})', why: 'You took the plain average of the two markets.', fix: 'They are not equally likely. Use the chance of a strong market, and 1 minus this chance.' },
        { id: 'big-m5', at: 'big', wrong: '(1-{p})*{bh}+{p}*{bl}', why: 'You swapped the two chances.', fix: 'The chance of a strong market belongs to the good result.' },
        { id: 'big-m6', at: 'big', wrong: '{p}*{bh}+(1-{p})*{sl}', why: 'You used the weak market of starting small.', fix: 'Use the weak market of starting big.' },
        { id: 'big-m7', at: 'big', wrong: '{bh}+{bl}', why: 'You added the two results. Only one of them will happen.', fix: 'Multiply each result by its chance first.' },
        { id: 'big-m8', at: 'big', wrong: '{p}*{bh}+(1-{p})*{bl}-{c}', why: 'You took off the cost of growing.', fix: 'This cost belongs to starting small. Starting big does not have it.' },
      ],
      meaning: (v) => `${v('big') > v('small') ? `Start big. Its EMV is ${s(v('big'), 2)}, and starting small gives only ${s(v('small'), 2)}.` : `Start small. Its EMV is ${s(v('small'), 2)}, and starting big gives only ${s(v('big'), 2)}. If the market is strong, ${v('grow') > v('stay') ? 'grow' : 'stay small'}.`} Starting small has one advantage: the firm sees the market first and decides later. ${v('big') > v('small') ? 'Here this advantage is too small to beat starting big.' : v('grow') > v('stay') ? 'Its EMV already counts this later choice.' : 'Here the firm does not need it, because growing is worth less than staying small.'}`,
    };
  },
};

const flip = {
  id: 'breakeven-prob', title: 'When does the best choice flip?', ch: 'Sensitivity',
  gen(r) {
    const f = firm(r), win = r.step(200, 600, 20), lose = r.step(80, 300, 20), safe = r.step(20, 80, 10), line = (safe + lose) / (win + lose), guess = Math.round((line + r.pick([-0.05, 0.05, 0.1, 0.15, 0.25])) * 20) / 20, low = +(guess - r.pick([0.1, 0.15])).toFixed(2);
    return {
      text: `<p>${f} can make a new app. If it works, the firm earns ${n(win, 0)}. If it fails, it loses ${n(lose, 0)}. The team can also do a safe job for a customer and earn ${n(safe, 0)} for sure (all in 1,000 DKK). The boss guesses that the app works with a chance of ${ps(guess)}.</p><p>What is the EMV of the app with this guess? What if the chance is only ${ps(low)}? How big must the chance be, for the app to be just as good as the safe job?</p>`,
      how: 'The EMV of the app depends on the chance <b>p</b>: p × gain − (1 − p) × loss. Here 1 − p is the chance that the app fails. For the first box, put in the guess of the boss.',
      vars: `Gain = ${n(win, 0)} · loss = ${n(lose, 0)} · safe job = ${n(safe, 0)} · guess p = ${ps(guess)}, low guess = ${ps(low)}`,
      // a list of chances on the sheet, and the answer picks one row of it
      ways: ({ ai, val, text, mine, same }) => { if (ai !== 2) return null; const row = (d) => [d[0] + (+d.slice(1) - 1), d[0] + (+d.slice(1) + 1)].filter((c) => mine.includes(c) && Math.abs(val(c) - val(d)) < 0.21 && Math.abs(val(c) - val(d)) > 1e-9);
        const c = mine.find((k) => { const m = text(k).match(/^=([A-Z]\d+)$/); return m && mine.includes(m[1]) && row(m[1]).length && val(k) > 0 && val(k) < 1; }); if (!c) return null; const v = val(c), emv = v * win - (1 - v) * lose;
        return [{ cell: c, why: `You picked the chance ${ps(v)} from your list. But with ${ps(v)} the EMV of the app is ${s(emv, 2)}, and the safe job brings ${safe}. That is not the same. The list only moves in steps, and the point where both are equal lies between two rows. The list itself can stay as it is.`, fix: 'Work the chance out: (safe money + loss) ÷ (gain + loss).', f: '=(B3+B2)/(B1+B2)' }]; },
      data: [['Gain if it works', K('w', win)], ['Loss if it fails', K('l', lose)], ['Safe job', K('s', safe)], ['Chance, guess', K('p', guess)], ['Chance, low guess', K('q', low)]],
      steps: [
        S('e1', 'EMV with the guess', '{p}*{w}-(1-{p})*{l}', 'chance of success times gain, minus chance of failure times loss', 'num'),
        S('e2', 'EMV with the low guess', '{q}*{w}-(1-{q})*{l}', 'the same formula with the lower chance', 'num'),
        S('flip', 'Break-even chance', '({s}+{l})/({w}+{l})', '(safe money + loss) ÷ (gain + loss). With this chance the EMV of the app is exactly the safe money.', 'pct'),
      ],
      check: (v) => Math.abs(v('flip') - guess) > 0.02 && Math.abs(v('flip') - low) > 0.02 && v('flip') < 0.8 && guess < 0.95 && low > 0.05,
      answers: [{ label: `EMV of the app with p = ${ps(guess)}`, of: 'e1' }, { label: `EMV of the app with p = ${ps(low)}`, of: 'e2', how: 'Only the chance changes. Use the same formula again.' }, { label: 'Break-even chance', of: 'flip', kind: 'pct', how: 'At this chance the app is exactly as good as the safe job: p × gain − (1 − p) × loss = safe money. Now (1 − p) × loss is the same as loss − p × loss. So you get p × gain − loss + p × loss = safe money. Add the loss on both sides: p × (gain + loss) = safe money + loss. Then divide by (gain + loss). Goal Seek (Topic 1) finds the same number.' },
        { kind: 'choice', make: (v) => { const a = v('e1') > safe, b = v('e2') > safe, i = a && b ? 0 : a !== b ? 1 : 2; const no = 'Compare both guesses with the break-even chance.'; return choose('What do you tell the boss?', [['Make the app: it is better with both guesses', i === 0 ? 'Both guesses are above the break-even chance.' : no], ['It depends on the guess, so check that number well', i === 1 ? 'One guess is above the break-even chance and the other is below.' : no], ['Take the safe job: it is better with both guesses', i === 2 ? 'Both guesses are below the break-even chance.' : no]], i, { how: 'Is each guess above or below the break-even chance? Above: the app is better. Below: the safe job is better.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 11: the results of the app in cells of their own
          { alt: { K1: fill('{w}+0'), K2: fill('{l}+0'), [at.e1]: fill('{p}*K1-(1-{p})*K2'), [at.e2]: fill('{q}*K1-(1-{q})*K2') },
            names: { K1: 'What the app earns if it works: the gain from the question', K2: 'What the app loses if it fails: the loss from the question' },
            lib: [
              { id: 'gain-lesssafe', step: 'K1', wrong: fill('{w}-{s}'), why: 'You took the money of the safe job off the gain. But the EMV of the app asks only what the app itself earns on average. The safe job is the other choice.', fix: 'Use the full gain. Compare the EMV with the safe job after that.' },
              { id: 'gain-lessloss', step: 'K1', wrong: fill('{w}-{l}'), why: 'You took the loss off the gain. But only one of the two can happen: the app works, or it fails.', fix: 'Use the full gain for the case that the app works.' },
              { id: 'loss-plussafe', step: 'K2', wrong: fill('{l}+{s}'), why: 'You added the money of the safe job to the loss. But the EMV of the app asks only what the app itself earns on average. The safe job is the other choice.', fix: 'Use only the loss. Compare the EMV with the safe job after that.' },
              { id: 'loss-lesssafe', step: 'K2', wrong: fill('{l}-{s}'), why: 'You took the money of the safe job off the loss. But when the firm makes the app, it does not get this money.', fix: 'Use the full loss for the case that the app fails.' } ] },
          { alt: { M1: fill('{w}-{s}'), M2: fill('{l}+{s}'), M3: '=M1+M2', [at.flip]: '=M2/M3' },
            names: { M1: 'What the firm gains compared with the safe job if the app works: gain minus safe money', M2: 'What the firm misses compared with the safe job if the app fails: loss plus safe money', M3: 'Distance between working and failing: the two differences added', [at.flip]: 'Break-even chance: what you miss if it fails, divided by both differences added' },
            lib: [
              { id: 'miss-safe', step: 'M2', wrong: fill('{l}+0'), why: 'You counted only the loss for the case that the app fails. But compared with the safe job the firm then also misses the safe money.', fix: 'Add the money of the safe job to the loss.' },
              { id: 'miss-minus', step: 'M2', wrong: fill('{l}-{s}'), why: 'You took the safe money off the loss. But if the app fails, the firm has the loss and also misses the safe money.', fix: 'Add the two.' },
              { id: 'more-nosafe', step: 'M1', wrong: fill('{w}+0'), why: 'You counted the full gain for the case that the app works. But compared with the safe job only the money above the safe money is extra.', fix: 'Take the safe money off the gain.' },
              { id: 'more-plus', step: 'M1', wrong: fill('{w}+{s}'), why: 'You added the safe money to the gain. But the firm can do only one of the two jobs.', fix: 'Take the safe money off the gain.' },
              { id: 'miss-top', step: at.flip, wrong: '=M1/M3', why: 'You put the case that the app works on top. This gives the chance that the app may fail.', fix: 'Put what the firm misses if the app fails on top.' },
              { id: 'miss-ratio', step: at.flip, wrong: '=M2/M1', why: 'You divided one difference by the other. This is a ratio of money, not a chance.', fix: 'Divide by both differences added together.' } ] },
          { alt: { M1: fill('1-{p}'), M2: fill('{p}*{w}'), M3: fill('M1*{l}'), [at.e1]: '=M2-M3', N1: fill('1-{q}'), N2: fill('{q}*{w}'), N3: fill('N1*{l}'), [at.e2]: '=N2-N3', M5: fill('{s}+{l}'), N5: fill('{w}+{l}'), [at.flip]: '=M5/N5' },
            names: { M1: 'Chance that the app fails, first guess: 1 minus the guess', M2: 'Gain part, first guess: chance times gain', M3: 'Loss part, first guess: chance of failing times loss', N1: 'Chance that the app fails, low guess: 1 minus the low guess', N2: 'Gain part, low guess: chance times gain', N3: 'Loss part, low guess: chance of failing times loss', M5: 'What the app must make up for: safe money plus loss', N5: 'Distance between working and failing: gain plus loss' },
            lib: [
              { id: 'fail-copy1', step: 'M1', wrong: fill('{p}'), why: 'This cell should be the chance that the app fails, but it only repeats the chance that it works.', fix: 'Take 1 minus the guess.' },
              { id: 'fail-copy2', step: 'N1', wrong: fill('{q}'), why: 'This cell should be the chance that the app fails, but it only repeats the chance that it works.', fix: 'Take 1 minus the low guess.' },
              { id: 'loss-copy1', step: 'M3', wrong: fill('{l}'), why: 'This is the full loss. The loss comes only when the app fails, so its chance is missing.', fix: 'Multiply the loss by the chance that the app fails: 1 minus the guess.' },
              { id: 'loss-copy2', step: 'N3', wrong: fill('{l}'), why: 'This is the full loss. The loss comes only when the app fails, so its chance is missing.', fix: 'Multiply the loss by the chance that the app fails: 1 minus the low guess.' },
              { id: 'loss-works1', step: 'M3', wrong: fill('{p}*{l}'), why: 'You multiplied the loss by the chance that the app works. But the loss comes when it fails.', fix: 'Use 1 minus the guess.' },
              { id: 'loss-works2', step: 'N3', wrong: fill('{q}*{l}'), why: 'You multiplied the loss by the chance that the app works. But the loss comes when it fails.', fix: 'Use 1 minus the low guess.' },
              { id: 'fail-old', step: 'N3', wrong: fill('(1-{p})*{l}'), why: 'You still used the first guess for the chance of failing.', fix: 'Use 1 minus the low guess.' },
              { id: 'only-loss', step: 'M5', wrong: fill('{l}'), why: 'You left out the safe money. Then the app only reaches zero.', fix: 'Add the money of the safe job to the loss.' },
              { id: 'only-gain', step: 'N5', wrong: fill('{w}'), why: 'You used the gain only.', fix: 'Add the loss. From failing to working, the result moves by both together.' },
              { id: 'gain-minus', step: 'N5', wrong: fill('{w}-{l}'), why: 'You subtracted the loss from the gain.', fix: 'From failing to working, the result moves by both together, so add them.' } ] },
        ];
      },
      slips: [
        { id: 'flip-fromlow', at: 'flip', wrong: '({s}-{e2})/({w}+{l})', why: 'This is only how far the chance must rise above the low guess. The low guess itself is still missing.', fix: 'Add the low guess to it. You can also use the short way: safe money plus loss, divided by gain plus loss.' },
        { id: 'flip-fromguess', at: 'flip', wrong: '({s}-{e1})/({w}+{l})', why: 'This is only how far the break-even chance is away from the first guess.', fix: 'Add the first guess to it. You can also use the short way: safe money plus loss, divided by gain plus loss.' },
        { id: 'flip-part', at: 'flip', wrong: '({s}-{e2})/({e1}-{e2})', why: 'This says how far the safe money lies between your two EMVs. It is a share of that distance, not the chance that the app works.', fix: 'Take the safe money plus the loss, and divide it by the gain plus the loss.' },
        { id: 'e2-scale', at: 'e2', wrong: '{e1}*{q}/{p}', why: 'You made the first EMV smaller in step with the chance. But a lower chance also makes the loss more likely, so the EMV falls more than that.', fix: 'Work out the EMV again with the low guess: chance times gain, minus 1 minus this chance times loss.' },
        // round 6
        { id: 'flip-z1', at: 'flip', wrong: '{s}/{e1}', why: 'You divided the safe money by the EMV of the app. But this EMV already uses the guess of the boss, and you are looking for the chance itself.', fix: 'Divide what the firm misses if the app fails (safe money plus loss) by the whole distance between gain and loss.' },
        { id: 'flip-z2', at: 'flip', wrong: '({s}-{l})/({w}+{l})', why: 'You subtracted the loss from the safe money. But if the app fails, the firm misses the safe money and also pays the loss, so both count.', fix: 'Add the loss to the safe money. Then divide by gain plus loss.' },
        // round 5
        { id: 'e1-half', at: 'e1', wrong: '({w}-{l})/2', why: 'You gave gain and loss the same weight, as if the chance were 50%. The question gives another chance.', fix: 'Multiply the gain by the chance that the app works, and the loss by 1 minus this chance.' },
        { id: 'e1-vs', at: 'e1', wrong: '{p}*{w}-(1-{p})*({l}+{s})', why: 'You added the safe job to the loss. But the question asks only what the app earns on average.', fix: 'Use only the gain and the loss of the app. Compare with the safe job after that.' },
        { id: 'flip-lossdiff', at: 'flip', wrong: '({l}-{s})/({w}+{l})', why: 'You subtracted the safe job from the loss. But the app must earn back the loss and also bring as much as the safe job.', fix: 'Add the safe money to the loss on top.' },
        { id: 'flip-emvs', at: 'flip', wrong: '{e2}/{e1}', why: 'You divided the two EMVs. This compares two amounts of money. It is not a chance.', fix: 'Divide safe money plus loss by gain plus loss.' },
        { id: 'flip-half', at: 'flip', wrong: '({s}+{l})/(({w}+{l})/2)', why: 'You divided by the average of gain and loss. From failing to working, the result moves by both together.', fix: 'Divide by gain plus loss, without the 2.' },
        // round 3 of the repairs
        ...[0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8].filter((t) => Math.abs(t - line) > 0.004).map((t) => ({ id: 'flip-round' + Math.round(t * 100), at: 'flip', wrong: String(t), why: `You took the round number ${ps(t)} as the break-even chance. But with a chance of ${ps(t)} the EMV of the app is not the same as the money of the safe job. The point where both are equal lies between the round numbers.`, fix: 'Do not pick the chance from a list or by eye. Work it out: (safe money + loss) ÷ (gain + loss).' })),
        // more (round 8)
        { id: 'e1-n2', at: 'e1', wrong: '{p}*{w}-(1-{q})*{l}', why: 'You used the first guess for the gain, but the low guess for the loss. The two chances of one case must add up to 100%.', fix: 'Use the first guess in both parts: the chance for the gain, and 1 minus it for the loss.' },
        { id: 'flip-n1', at: 'flip', wrong: '{s}/({e1}/{p})', why: 'You scaled the chance in line with the EMV. But a smaller chance of success also makes the loss more likely, so the EMV does not move in proportion to the chance.', fix: 'Set the EMV of the app equal to the safe money and solve for the chance.' },
        { id: 'flip-n2', at: 'flip', wrong: '{s}/({w}-{l})', why: 'You divided by gain minus loss, as if every success brought the gain and also the loss. But the loss only comes when the app fails, and then the gain is gone too.', fix: 'Going from failing to working moves the result by gain plus loss. Divide safe money plus loss by this.' },
        { id: 'flip-n3', at: 'flip', wrong: '({s}-{l})/({w}-{l})', why: 'You subtracted the loss instead of adding it, above and below the line.', fix: 'The loss counts from the other side of zero. Add it in both places.' },
        { id: 'flip-n4', at: 'flip', wrong: '({w}+{l})/({s}+{l})', why: 'The fraction is upside down. A chance can never be above 1.', fix: 'Put safe money plus loss on top, and gain plus loss below.' },
        { id: 'flip-n5', at: 'flip', wrong: '({e1}+{l})/({w}+{l})', why: 'You put the EMV of the app into the formula. This only gives back the chance you started with.', fix: 'Use the money of the safe job there.' },
        { id: 'flip-n6', at: 'flip', wrong: '({e2}+{l})/({w}+{l})', why: 'You put the EMV of the app into the formula. This only gives back the chance you started with.', fix: 'Use the money of the safe job there.' },
        { id: 'flip-n7', at: 'flip', wrong: '({p}+{q})/2', why: 'You took the middle of the two guesses. But the break-even chance comes from the money, not from the guesses.', fix: 'Divide safe money plus loss by gain plus loss.' },
        { id: 'flip-n9', at: 'flip', wrong: '({s}+{l})/{l}', why: 'You divided by the loss only. The gain is missing below the line.', fix: 'Divide by gain plus loss.' },
        { id: 'e1-n1', at: 'e1', wrong: '{p}*({w}-{l})', why: 'You multiplied gain minus loss by the chance of success. But the loss comes when the app fails, so it needs the chance of failing.', fix: 'Take chance times gain, minus (1 minus the chance) times loss.' },
        { id: 'e2-n1', at: 'e2', wrong: '{q}*({w}-{l})', why: 'You multiplied gain minus loss by the chance of success. But the loss comes when the app fails, so it needs the chance of failing.', fix: 'Take chance times gain, minus (1 minus the chance) times loss.' },
        { id: 'e2-n2', at: 'e2', wrong: '{q}*{w}+(1-{q})*{s}', why: 'You used the safe job for the case that the app fails. But then the firm loses money.', fix: 'Use minus the loss for this case.' },
        { id: 'e2-n3', at: 'e2', wrong: '({w}-{l})/2', why: 'You gave gain and loss the same weight, a chance of 50%. But here the chance is the low guess.', fix: 'Use the low guess for the gain and 1 minus it for the loss.' },
        { id: 'e2-n5', at: 'e2', wrong: '{e1}*{q}', why: 'You multiplied the first EMV by the low guess. But this EMV has a chance in it already.', fix: 'Start again from the gain and the loss, with the low guess.' },
        { id: 'e2-n6', at: 'e2', wrong: '{e1}-({p}-{q})', why: 'You took the difference of the two chances off the EMV. But a chance is not money.', fix: 'Work out the EMV again with the low guess.' },
        { at: 'e1', wrong: '{p}*{w}-{l}', why: 'You subtracted the full loss every time.', fix: 'The loss only comes when the app fails. Multiply it by 1 − p.' },
        { at: 'e1', wrong: '{p}*{w}', why: 'You left out the case where the app fails.', fix: 'Subtract (1 − p) times the loss.' },
        { at: 'e1', wrong: '{p}*{w}+(1-{p})*{l}', why: 'You added the loss as if it were a gain.', fix: 'A loss makes the EMV smaller, so subtract it.' },
        { at: 'flip', wrong: '{l}/({w}+{l})', why: 'This is the chance where the app gives zero on average.', fix: 'The app must beat the safe job, not zero. Add the safe money to the loss on top.' },
        { at: 'flip', wrong: '{s}/{w}', why: 'You left out the possible loss.', fix: 'Use (safe money + loss) ÷ (gain + loss).' },
        // more (round 7)
        { id: 'e1-m1', at: 'e1', wrong: '{p}*{w}-(1-{p})*{l}-{s}', why: 'You took off the money of the safe job.', fix: 'The EMV of the app has only the gain and the loss of the app. Compare it with the safe job after that.' },
        { id: 'e1-m2', at: 'e1', wrong: '(1-{p})*{w}-{p}*{l}', why: 'You swapped the two chances.', fix: 'The chance p belongs to the gain, and 1 minus p to the loss.' },
        { id: 'e1-m3', at: 'e1', wrong: '{q}*{w}-(1-{q})*{l}', why: 'You used the low guess for the chance.', fix: 'Use the first guess of the boss here.' },
        { id: 'e1-m4', at: 'e1', wrong: '{p}*{w}+(1-{p})*{s}', why: 'You used the safe job for the case that the app fails.', fix: 'When the app fails, the firm loses money. Subtract (1 minus p) times the loss.' },
        { id: 'e1-m5', at: 'e1', wrong: '{w}-(1-{p})*{l}', why: 'You counted the full gain.', fix: 'The gain only comes when the app works. Multiply it by its chance.' },
        { id: 'e1-m6', at: 'e1', wrong: '({p}*{w}-(1-{p})*{l})/2', why: 'You divided by 2. The chances already make the average.', fix: 'Leave the division out.' },
        { id: 'e1-m7', at: 'e1', wrong: '{w}-{l}', why: 'You used no chances.', fix: 'Multiply the gain by its chance and the loss by 1 minus this chance.' },
        { id: 'e2-m1', at: 'e2', wrong: '{q}*{w}-(1-{p})*{l}', why: 'You changed the chance for the gain, but not for the loss. The chance that the app fails is still the one of the first guess. The first EMV needs that number, so give the low guess its own chance of failing.', fix: 'The first guess still needs its own chance of failing. So work out a second one with the low guess. Both parts must use the low guess: the chance itself for the gain, and 1 minus it for the loss.' },
        { id: 'e2-m2', at: 'e2', wrong: '{p}*{w}-(1-{q})*{l}', why: 'You changed the chance for the loss, but not for the gain.', fix: 'Both parts must use the low guess: the chance itself for the gain, and 1 minus it for the loss.' },
        { id: 'e2-m3', at: 'e2', wrong: '{q}*{w}-{l}', why: 'You subtracted the full loss every time.', fix: 'The loss only comes when the app fails. Multiply it by 1 minus the chance.' },
        { id: 'e2-m4', at: 'e2', wrong: '{q}*{w}', why: 'You left out the case where the app fails.', fix: 'Subtract (1 minus the chance) times the loss.' },
        { id: 'e2-m5', at: 'e2', wrong: '{q}*{w}+(1-{q})*{l}', why: 'You added the loss as if it were a gain.', fix: 'A loss makes the EMV smaller, so subtract it.' },
        { id: 'e2-m6', at: 'e2', wrong: '{q}*{w}-(1-{q})*{l}-{s}', why: 'You took off the money of the safe job.', fix: 'The EMV of the app has only the gain and the loss of the app.' },
        { id: 'e2-m7', at: 'e2', wrong: '(1-{q})*{w}-{q}*{l}', why: 'You swapped the two chances.', fix: 'The low guess belongs to the gain, and 1 minus this number to the loss.' },
        { id: 'e2-m8', at: 'e2', wrong: '{e1}*{q}/{p}', why: 'You scaled the first EMV with the chance. But when the chance falls, the loss also becomes more likely.', fix: 'Use the full formula again with the low guess.' },
        { id: 'e2-m9', at: 'e2', wrong: '{w}-(1-{q})*{l}', why: 'You counted the full gain.', fix: 'The gain only comes when the app works. Multiply it by its chance.' },
        { id: 'flip-m1', at: 'flip', wrong: '({s}+{l})/{w}', why: 'You divided by the gain only.', fix: 'From failing to working, the result moves by the gain and the loss together. Divide by gain plus loss.' },
        { id: 'flip-m2', at: 'flip', wrong: '({l}-{s})/({w}+{l})', why: 'You took the safe money off the loss.', fix: 'The app must cover the loss and also bring in the safe money, so add them.' },
        { id: 'flip-m3', at: 'flip', wrong: '{s}/({w}+{l})', why: 'You left the loss out on top.', fix: 'The app must cover the loss and also bring in the safe money. Add both on top.' },
        { id: 'flip-m4', at: 'flip', wrong: '({s}+{l})/({w}-{l})', why: 'You subtracted the loss from the gain below the line.', fix: 'From failing to working, the result moves by the gain and the loss together, so add them.' },
        { id: 'flip-m5', at: 'flip', wrong: '{w}/({w}+{l})', why: 'You put the gain on top.', fix: 'On top you need the safe money plus the loss.' },
        { id: 'flip-m6', at: 'flip', wrong: '({w}-{s})/({w}+{l})', why: 'This is the chance that the app fails at the point where both choices are equally good.', fix: 'The question asks for the chance that it works: 1 minus this number.' },
        { id: 'flip-m7', at: 'flip', wrong: '({s}+{l})/({w}+{l}+{s})', why: 'You added the safe money below the line too.', fix: 'Below the line only the gain and the loss belong.' },
        { id: 'flip-m8', at: 'flip', wrong: '{l}/{w}', why: 'You divided the loss by the gain and left out the safe job.', fix: 'Use (safe money + loss) ÷ (gain + loss).' },
      ],
      meaning: (v) => `The app is the better choice if its chance is above ${p(v('flip'), 1)}. ${guess < v('flip') ? `Both guesses are below that, so take the safe job.` : low > v('flip') ? `Both guesses are above that, so make the app.` : `The guess of ${ps(guess)} is above that, but ${ps(low)} is below. So check the chance well before you decide.`} You do not need the exact chance. You only need to know on which side of this line it is.`,
    };
  },
};

// the EMV for every chance from 0% to 100%: how sure is the decision?
const chanceTable = {
  id: 'chance-table', title: 'Table of chances: how sure is the choice?', ch: 'Sensitivity',
  gen(r) {
    const f = firm(r), win = r.step(200, 600, 20), lose = r.step(80, 300, 20), safe = r.step(20, 90, 10), line = (safe + lose) / (win + lose), guess = Math.round((line + r.pick([-0.15, -0.1, 0.1, 0.15, 0.2])) * 20) / 20, P = Array.from({ length: 11 }, (_, i) => i / 10), row = r.pick([3, 4, 6, 7]) + 1;
    return {
      text: `<p>${f} can bring a new game to the market. If the game is a hit, the firm earns ${n(win, 0)}. If not, it loses ${n(lose, 0)}. Instead, the team can work for another firm and earn ${n(safe, 0)} for sure. (All in 1,000 DKK.)</p><p>The team thinks the chance of a hit is ${ps(guess)}, but nobody knows this. So make a table with the chances 0%, 10%, 20%, … 100%. For each chance, work out the EMV of the game and write down which choice is better.</p>`,
      how: 'One row for each chance p. In each row: EMV = p × gain − (1 − p) × loss. Write the first row, with $ signs for the gain and the loss, and fill it down.',
      vars: `Gain = ${n(win, 0)} · loss = ${n(lose, 0)} · safe work = ${n(safe, 0)} · chances from 0 to 1 in steps of 0.1`,
      data: [['Gain if it is a hit', K('w', win)], ['Loss if not', K('l', lose)], ['Safe work', K('s', safe)], ['Chance the team believes', K('g', guess)], ['Chance of a hit', ''], ...P.map((x, i) => [K(`p.${i + 1}`, x), ''])],
      along: 'p',
      steps: [
        B('e', 11, 'EMV of the game', (i) => `{p.${i}}*{$w}-(1-{p.${i}})*{$l}`, 'chance times gain, minus the rest of the chance times loss', 'num'),
        B('b', 11, 'Better choice', (i) => `IF({e.${i}}>{$s},"game","safe")`, 'the game only when its EMV is above the safe money', 'text'),
        S('first', 'First chance where the game is better', 'INDEX({p},MATCH("game",{b},0))', 'MATCH finds the first row with the word game. INDEX reads the chance in that row.', 'pct'),
        S('flip', 'Break-even chance', '({s}+{l})/({w}+{l})', '(safe money + loss) ÷ (gain + loss). It lies between the last “safe” row and the first “game” row.', 'pct'),
        S('room', 'Room for a wrong guess', '{g}-{flip}', 'the chance the team believes minus the break-even chance', 'pct'),
      ],
      check: (v) => Math.abs(v('room')) > 0.03 && v('flip') < 0.85 && guess > 0.05 && guess < 0.95 && Math.abs(v('flip') * 10 - Math.round(v('flip') * 10)) > 0.05,
      answers: [
        { label: `EMV of the game with p = ${ps((row - 1) / 10)}`, of: `e.${row}` },
        { label: 'First chance in the table where the game is better', of: 'first', kind: 'pct', how: 'Go down the table. In which row is the EMV above the safe money for the first time?' },
        { label: 'Exact chance where both are equally good', of: 'flip', kind: 'pct', how: 'The table only moves in steps of 10%. The exact point lies between two rows: (safe money + loss) ÷ (gain + loss).' },
        { kind: 'talk', make: (v) => { const go = v('room') > 0, d = Math.abs(v('room')); return talk('Tell your manager in two or three sentences how sure this decision is', ['the advice with the chance that the team believes', `the break-even chance of ${p(v('flip'), 1)}`, 'how far the guess can be wrong before the advice changes', 'what the firm can do to know the chance better'], `${go ? 'Make the game' : 'Take the safe work'}. The team believes in a chance of ${ps(guess)}, and the two choices are equally good at ${p(v('flip'), 1)}. So the guess can be ${s(d * 100, 1)} percentage points too ${go ? 'high' : 'low'} before the advice changes. ${d < 0.1 ? 'That is not much, so' : 'That is some room. Still,'} I would test the game with a few players first to know the chance better.`); } },
      ],
      slips: [
        { id: 'e-plus', at: 'e', wrong: (i) => `{p.${i}}*{$w}+(1-{p.${i}})*{$l}`, why: 'You added the loss, so it counts as a gain.', fix: 'Subtract the part with the loss.' },
        { id: 'e-nofail', at: 'e', wrong: (i) => `{p.${i}}*{$w}`, why: 'You counted only the case that the game is a hit.', fix: 'Take off the other case too: (1 − chance) times the loss.' },
        { id: 'e-samep', at: 'e', wrong: (i) => `{p.${i}}*{$w}-{p.${i}}*{$l}`, why: 'You used the same chance for the loss. But the loss comes when the game is not a hit.', fix: 'The loss has the chance 1 − p.' },
        { id: 'e-full', at: 'e', wrong: (i) => `{p.${i}}*{$w}-{$l}`, why: 'You took off the full loss in every case.', fix: 'Multiply the loss by its own chance: 1 − p.' },
        { id: 'e-turn', at: 'e', wrong: (i) => `(1-{p.${i}})*{$w}-{p.${i}}*{$l}`, why: 'You swapped the two chances.', fix: 'The gain has the chance p, the loss has 1 − p.' },
        { id: 'e-safe', at: 'e', wrong: (i) => `{p.${i}}*{$w}-(1-{p.${i}})*{$l}-{$s}`, why: 'You took off the safe money too. The EMV of the game is only about the game.', fix: 'Leave the safe money out here. Compare with it in the next column.' },
        { id: 'b-zero', at: 'b', wrong: (i) => `IF({e.${i}}>0,"game","safe")`, why: 'You compared the EMV with 0. But the other choice is the safe money, not nothing.', fix: 'Compare the EMV with the safe money.' },
        { id: 'flip-nosafe', at: 'flip', wrong: '{l}/({w}+{l})', why: 'This is the break-even chance when the other choice gives 0. Here the other choice gives safe money.', fix: 'Add the safe money to the loss above the line.' },
        { id: 'flip-minus', at: 'flip', wrong: '({s}+{l})/({w}-{l})', why: 'You subtracted the loss below the line.', fix: 'Below the line stands gain plus loss: the distance between the two results.' },
        { id: 'flip-gain', at: 'flip', wrong: '({s}+{l})/{w}', why: 'You divided only by the gain.', fix: 'Divide by the distance between the two results: gain plus loss.' },
      ],
      meaning: (v, F) => `Below ${F.pct(v('flip'))} the safe work is better, above it the game. The team believes in ${ps(guess)}, so with this guess the ${v('room') > 0 ? 'game' : 'safe work'} is better. The table shows your manager at once how much depends on one guess.`,
    };
  },
};

const bank = [
  ['In a decision tree, what does a circle mean?', [['Luck decides the branch', 'So you work out an EMV there.'], ['You decide which branch you follow', 'That is a square.'], ['The end of the tree', 'Ends show the money.'], ['The best branch', 'Nothing in the drawing shows that before you have solved it.']]],
  ['How do you solve a decision tree?', [['From right to left', 'You need the value of the later parts before you can judge the first decision.'], ['From left to right', 'You read it that way, but you cannot solve it that way.'], ['Only along the best branch', 'You do not know which one is best until you have folded back.'], ['By adding up all the ends', 'The ends have different chances.']]],
  ['A lottery ticket costs 50 and has an EMV of −20. What does this mean?', [['You lose about 20 per ticket on average', 'EMV is a long-run average.'], ['You lose exactly 20 each time', 'Each ticket either wins or not. The average is −20.'], ['You will lose 20 on the first ticket that you buy', 'One ticket can win a lot or lose the 50.'], ['The ticket should cost 20', 'With an EMV of −20 the ticket is worth 30 on average.']]],
  ['Which number must the probabilities of all states add up to?', [['1', 'One of the states must happen.'], ['0', 'Then nothing could happen.'], ['The number of states', 'Each probability is a share of 1.'], ['It does not matter', 'If they do not add up to 1, the EMV is wrong.']]],
  ['What does a risk-neutral decision maker look at?', [['Only the average (EMV)', 'The spread of the results does not matter to them.'], ['Only the worst payoff', 'That is maximin, a very careful rule.'], ['Only the best payoff', 'That is maximax, a very hopeful rule.'], ['The spread of the payoffs', 'That matters to someone who dislikes risk.']]],
  ['You paid 100,000 for a study last year. Should it change today’s decision?', [['No, the money is gone', 'This is called a sunk cost. Only future money counts.'], ['Yes, subtract it from the best branch', 'It is the same in all branches, so it cannot change the choice.'], ['Yes, otherwise the money is wasted', 'It is spent in every case. Look forward only.'], ['Only if the study was bad', 'Good or bad, the money is already spent. What you learned may matter, not the cost.']]],
  ['Why do you test other probabilities in a decision tree?', [['To see if the best decision changes', 'If it does not change, you can feel safer.'], ['To make the EMV larger', 'You cannot choose the chance you like best.'], ['Because Excel needs several values', 'Excel is happy with one.'], ['To make all the chances add up to more than 1', 'They must always add up to 1.']]],
  ['A gives −30 or 90. B gives 10 or 40. What does the careful friend (maximin) take?', [['B', 'The worst cases are −30 and 10. The better one is 10.'], ['A', 'Its worst case is −30, and that is worse than 10.'], ['A, because 90 is the largest number', 'That is maximax, the hopeful rule.'], ['You need the chances first', 'Maximin does not use chances.']]],
  ['A launch cost of 5 is paid whether the product works or not. Where does it go in the tree?', [['In every branch after the launch', 'Or you take it off once from the EMV. Both give the same.'], ['Only in the branch where the product fails', 'It is paid when the product works too.'], ['Only in the branch where the product works', 'It is also paid when the product fails.'], ['In all branches, also when you do not launch', 'Without a launch there is no launch cost.']]],
  ['A project has a break-even chance of 40%. You believe the real chance is 60%. What now?', [['Do the project', 'The chance is above break-even, so the project has the higher EMV.'], ['Do not do the project', 'It would be the other way round below 40%.'], ['Both choices are equally good', 'Only at exactly 40%.'], ['You cannot say anything without the EMV', 'Above break-even the project has the higher EMV.']]],
  ['In a tree with two decisions, which square do you solve first?', [['The last one', 'Its value is needed for the decision before it.'], ['The first one', 'You do not know its value before the later square is solved.'], ['The one with the most branches', 'The number of branches does not matter.'], ['Any of them, the order does not matter', 'It does. Work from right to left.']]],
  ['You get 50 for sure, or a lottery with an EMV of 60. What does a risk-neutral person take?', [['The lottery', 'Only the average counts for this person: 60 is more than 50.'], ['The 50, because it is safe', 'That is what a careful person may do. A risk-neutral person looks only at the average.'], ['Both are equally good', 'Only if the averages are the same.'], ['It depends on the worst case', 'A risk-neutral person does not look at that.']]],
  ['The chances in a table are 20%, 50% and 40%. What is wrong?', [['Together they are more than 100%', 'All chances of the states must add up to exactly 1.'], ['The middle one must be the smallest', 'There is no such rule.'], ['There must be only two states', 'Any number of states is fine.'], ['Nothing', 'Add them: 110%.']]],
];

export default topic(2, 'Decisions under uncertainty: EMV and decision trees', 'Payoff tables · EMV · decision trees · sensitivity', recap, [emv, criteria, tree1, tree2, flip, chanceTable, quiz('quiz-trees', 'Quick quiz: decisions and trees', bank)]);
