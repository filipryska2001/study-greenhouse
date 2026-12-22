// Topic 2: decisions under uncertainty: payoff tables, EMV and decision trees.
import { n, s, p, ps } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, B, choose, pick, quiz, topic, tree, firm } from '../kit.js';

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
${tree({ d: '56', kids: [['launch', { c: 'EMV 56', best: 1, kids: [['success 60%', { e: '120' }], ['failure 40%', { e: '−40' }]] }], ['do not launch', { e: '0' }]] })}
<div class="formulas">
  <div>You read a tree from left to right, but you <b>solve it from right to left</b>. This is called <b>folding back</b>:</div>
  <div>1. At a <b>circle</b>, work out the EMV of its branches. 2. At a <b>square</b>, keep only the best branch. 3. Move one step to the left and repeat.</div>
  <div>In the picture: 0.6 × 120 + 0.4 × (−40) = <b>56</b>. That is better than 0, so launch.</div>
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
        { at, wrong: `AVERAGE({${k}})`, why: 'You took the plain average, as if all three demands were equally likely.', fix: 'Multiply each payoff by its own probability, then add.' },
        { at, wrong: `{pr.2}*{${k}.2}+{pr.3}*{${k}.3}`, why: 'You left out the case with low demand.', fix: 'All three cases must be in the sum, also the bad one.' },
        i < 2 && { at, wrong: `{pr.1}*ABS({${k}.1})+{pr.2}*{${k}.2}+{pr.3}*{${k}.3}`, why: 'You counted the loss as a gain.', fix: 'The payoff for low demand is negative. Keep the minus sign.' },
        { at, wrong: `MAX({${k}})`, why: 'This is the best case only.', fix: 'EMV uses all cases, weighted by how likely they are.' }].filter(Boolean); }),
      meaning: (v) => `A risk-neutral firm takes “${nm[[v('e1'), v('e2'), v('e3')].indexOf(v('best'))].toLowerCase()}”, because it has the highest EMV. If the firm could open in very many such cities, this choice would earn about ${s(v('best'), 1)} thousand DKK per city on average. In one single city the result will be one of the numbers in the table.`,
    };
  },
};

const criteria = {
  id: 'criteria', title: 'Careful, hopeful or average?', ch: 'EMV',
  gen(r) {
    const who = person(r), pg = r.step(0.35, 0.65, 0.05), a = [-r.step(30, 60, 5), r.step(120, 180, 10)], b = [-r.step(5, 20, 5), r.step(60, 95, 5)], c = [r.step(8, 14, 1), r.step(18, 30, 2)], nm = ['Festival', 'Garden café', 'Food truck at work places'];
    return {
      text: `<p>${who} plans the summer. The money earned depends on the weather (1,000 DKK). The chance of good weather is ${ps(pg)}.</p>${table(['', 'Bad weather', 'Good weather'], [a, b, c].map((x, i) => [nm[i], ...x]))}<p>Three friends give advice. The careful friend uses <b>maximin</b>. The hopeful friend uses <b>maximax</b>. The third friend uses <b>EMV</b>. What does each one find?</p>`,
      how: '<b>Maximin</b>: write down the worst payoff of every row, then take the best of these. <b>Maximax</b>: write down the best payoff of every row, then take the largest. <b>EMV</b>: use the probabilities.',
      vars: `Good weather ${ps(pg)}, so bad weather is 1 − ${pg} = ${ps(+(1 - pg).toFixed(2))}. Maximin and maximax do not use these numbers at all.`,
      data: [['', 'Bad', 'Good'], ['Probability', K('pr.1', +(1 - pg).toFixed(2)), K('pr.2', pg)], ...[a, b, c].map((x, i) => [nm[i], K(`x${i + 1}.1`, x[0]), K(`x${i + 1}.2`, x[1])])],
      along: 'row',
      steps: [
        S('m1', 'Worst case, festival', 'MIN({x1})', 'the smallest payoff in the row'), S('m2', 'Worst case, garden café', 'MIN({x2})', 'the smallest payoff in the row'), S('m3', 'Worst case, food truck', 'MIN({x3})', 'the smallest payoff in the row'),
        S('maximin', 'Maximin value', 'MAX({m1}:{m3})', 'the best of the worst cases'),
        S('maximax', 'Maximax value', 'MAX({x1.1}:{x3.2})', 'the best of the best cases is the largest number in the table'),
        S('e1', 'EMV festival', 'SUMPRODUCT({pr},{x1})', 'probability times payoff, added up'), S('e2', 'EMV garden café', 'SUMPRODUCT({pr},{x2})', 'probability times payoff, added up'), S('e3', 'EMV food truck', 'SUMPRODUCT({pr},{x3})', 'probability times payoff, added up'),
        S('best', 'Highest EMV', 'MAX({e1}:{e3})', 'the best average'),
      ],
      check: (v) => Math.abs(v('e1') - v('e2')) > 1,
      answers: [{ label: 'Maximin value (1,000 DKK)', of: 'maximin' }, { label: 'Maximax value (1,000 DKK)', of: 'maximax', how: 'Now be hopeful: look at the best payoff of each row and take the largest.' }, { label: 'Highest EMV (1,000 DKK)', of: 'best', how: 'Now use the probabilities. Work out the EMV of all three rows and take the largest.' },
        { ...pick(r, 'What is the weak point of maximin and maximax?', [['They ignore how likely each case is', 'A loss with 1% chance counts just as much as one with 60% chance.'], ['They can only be used with two states', 'They work with any number of states.'], ['They always give the same answer', 'They often point to different decisions, as here.'], ['They need the exact probabilities', 'It is the other way round. They do not use them.']]) }],
      slips: [
        { at: 'maximin', wrong: 'MIN({x1.1}:{x3.2})', why: 'You took the worst number in the whole table.', fix: 'Take the worst number of each row first. Then take the <b>best</b> of those three.' },
        { at: 'maximax', wrong: 'MIN(MAX({x1}),MAX({x2}),MAX({x3}))', why: 'You took the smallest of the best cases.', fix: 'Maximax takes the largest of the best cases.' },
        { at: 'best', wrong: 'MAX(AVERAGE({x1}),AVERAGE({x2}),AVERAGE({x3}))', why: 'You gave good and bad weather the same weight.', fix: 'Use the probabilities as weights.' },
        { at: 'best', wrong: 'MAX({pr.2}*{x1.2},{pr.2}*{x2.2},{pr.2}*{x3.2})', why: 'You only counted the good weather.', fix: 'Add bad weather too: its probability times its payoff.' },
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
      answers: [{ label: 'End of the best branch (million DKK)', of: 'end.1' }, { label: 'End of the worst launch branch (million DKK)', of: 'end.3', how: 'Low sales, and the launch cost is still paid. The result can be negative.' }, { label: 'EMV of launching (million DKK)', of: 'emv', how: 'This is the circle. Each end value times its chance, added up.' }, { label: 'Value of the best decision (million DKK)', of: 'best', how: 'This is the square. Compare the EMV of launching with the patent money and keep the larger one.' },
        { kind: 'choice', make: (v) => choose('What should a risk-neutral firm do?', [['Launch the hair dryer', v('emv') > v('pat') ? 'The EMV of launching is higher than the patent money.' : 'The patent money is higher than the EMV of launching.'], ['Sell the patent', v('emv') > v('pat') ? 'Launching has a higher value on average.' : 'The sure money is higher than the average of launching.']], v('emv') > v('pat') ? 0 : 1) }],
      slips: [
        { at: 'end', wrong: (i) => `{x.${i}}`, why: 'You forgot the launch cost.', fix: 'It is paid in every launch branch, so subtract it from each income.' },
        { at: 'emv', wrong: 'AVERAGE({end})', why: 'You took a plain average of the three ends.', fix: 'The three cases are not equally likely. Weight them with their chances.' },
        { at: 'emv', wrong: '{pr.1}*{end.1}+{pr.2}*{end.2}+{pr.3}*{x.3}', why: 'You forgot the launch cost in the branch with low sales.', fix: 'The cost is paid before the firm knows the sales. It counts in all three branches.' },
        { at: 'best', wrong: '{emv}+{pat}', why: 'You added the two branches.', fix: 'At a square you must choose. Keep only the better of the two.' },
        { at: 'best', wrong: 'MAX({end.1},{pat})', why: 'You used the best end of the tree.', fix: 'You cannot choose your luck. Use the EMV of the circle.' },
      ],
      meaning: (v) => `${v('emv') > v('pat') ? `Launch the hair dryer: ${s(v('emv'))} million on average is more than the ${s(sell)} million for the patent.` : `Sell the patent: ${s(sell)} million for sure is more than the average of ${s(v('emv'))} million from launching.`} With launching there is a chance of ${ps(pl)} to end at ${s(v('end.3'))} million. The EMV already has this bad case in it.`,
    };
  },
};

const tree2 = {
  id: 'tree-two-stage', title: 'Two decisions: start small, then grow', ch: 'Decision trees',
  gen(r) {
    const f = firm(r), ps1 = r.step(0.4, 0.65, 0.05), small = r.step(10, 25, 5), sHi = small + r.step(30, 50, 5), sLo = small - r.step(20, 30, 5), exp = r.step(20, 45, 5), eHi = sHi + r.step(15, 70, 5), eHi2 = sHi - r.step(-5, 45, 5), pg = r.step(0.55, 0.8, 0.05), bHi = r.step(110, 150, 10), bLo = -r.step(60, 90, 5);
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
      answers: [{ label: 'EMV of growing (after its cost)', of: 'grow' }, { label: 'EMV of starting small', of: 'small', how: 'In the strong market you will take the better of “grow” and “stay small”. Use that value with the chance of a strong market. Then add the weak market.' }, { label: 'EMV of starting big', of: 'big', how: 'This branch has no later choice. It is a normal EMV with two ends.' },
        { kind: 'choice', make: (v) => { const g = v('grow') > v('stay'), sm = v('small') > v('big'), i = sm ? (g ? 0 : 1) : 2; const w = ['Fold back once more: compare growing with staying small, then small with big.']; return choose('Best plan', [['Start small, and grow if the market is strong', i === 0 ? 'Growing beats staying small, and starting small beats starting big.' : w[0]], ['Start small, and stay small', i === 1 ? 'Growing is worth less than staying small, and starting small beats starting big.' : w[0]], ['Start big', i === 2 ? 'Its EMV is higher than the best small plan.' : 'Its EMV is lower than starting small.']], i, { how: 'Compare two pairs. First: is the EMV of growing above the profit of staying small? Then: is the EMV of starting small above the EMV of starting big?' }); } }],
      slips: [
        { at: 'grow', wrong: '{g}*{gh}+(1-{g})*{gl}', why: 'You forgot the extra cost of growing.', fix: 'Subtract it once. It is paid whether growing works or not.' },
        { at: 'grow', wrong: '{g}*({gh}-{c})+(1-{g})*{gl}', why: 'You only paid the cost when growing works.', fix: 'The money is spent before you know the result. Subtract it in both branches.' },
        { at: 'small', wrong: '{p}*{late}', why: 'You left out the weak market.', fix: 'Add its chance (1 − the chance of a strong market) times its profit.' },
        { at: 'small', wrong: '{p}*MIN({grow},{stay})+(1-{p})*{sl}', why: 'You used the worse of the two later choices.', fix: 'At a square you may choose, so take the better one: grow or stay small.' },
        { at: 'big', wrong: '{p}*{bh}-(1-{p})*{bl}', why: 'You subtracted a negative number, so the loss became a gain.', fix: 'The profit in the weak market already has a minus. Always <b>add</b> chance times profit.' },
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
      data: [['Gain if it works', K('w', win)], ['Loss if it fails', K('l', lose)], ['Safe job', K('s', safe)], ['Chance, guess', K('p', guess)], ['Chance, low guess', K('q', low)]],
      steps: [
        S('e1', 'EMV with the guess', '{p}*{w}-(1-{p})*{l}', 'chance of success times gain, minus chance of failure times loss', 'num'),
        S('e2', 'EMV with the low guess', '{q}*{w}-(1-{q})*{l}', 'the same formula with the lower chance', 'num'),
        S('flip', 'Break-even chance', '({s}+{l})/({w}+{l})', '(safe money + loss) ÷ (gain + loss). With this chance the EMV of the app is exactly the safe money.', 'pct'),
      ],
      check: (v) => Math.abs(v('flip') - guess) > 0.02 && Math.abs(v('flip') - low) > 0.02 && v('flip') < 0.8 && guess < 0.95 && low > 0.05,
      answers: [{ label: `EMV of the app with p = ${ps(guess)}`, of: 'e1' }, { label: `EMV of the app with p = ${ps(low)}`, of: 'e2', how: 'Only the chance changes. Use the same formula again.' }, { label: 'Break-even chance', of: 'flip', kind: 'pct', how: 'At this chance the app is exactly as good as the safe job: p × gain − (1 − p) × loss = safe money. Now (1 − p) × loss is the same as loss − p × loss. So you get p × gain − loss + p × loss = safe money. Add the loss on both sides: p × (gain + loss) = safe money + loss. Then divide by (gain + loss). Goal Seek (Topic 1) finds the same number.' },
        { kind: 'choice', make: (v) => { const a = v('e1') > safe, b = v('e2') > safe, i = a && b ? 0 : a !== b ? 1 : 2; const no = 'Compare both guesses with the break-even chance.'; return choose('What do you tell the boss?', [['Make the app: it is better with both guesses', i === 0 ? 'Both guesses are above the break-even chance.' : no], ['It depends on the guess, so check that number well', i === 1 ? 'One guess is above the break-even chance and the other is below.' : no], ['Take the safe job: it is better with both guesses', i === 2 ? 'Both guesses are below the break-even chance.' : no]], i, { how: 'Is each guess above or below the break-even chance? Above: the app is better. Below: the safe job is better.' }); } }],
      slips: [
        { at: 'e1', wrong: '{p}*{w}-{l}', why: 'You subtracted the full loss every time.', fix: 'The loss only comes when the app fails. Multiply it by 1 − p.' },
        { at: 'e1', wrong: '{p}*{w}', why: 'You left out the case where the app fails.', fix: 'Subtract (1 − p) times the loss.' },
        { at: 'e1', wrong: '{p}*{w}+(1-{p})*{l}', why: 'You added the loss as if it were a gain.', fix: 'A loss makes the EMV smaller, so subtract it.' },
        { at: 'flip', wrong: '{l}/({w}+{l})', why: 'This is the chance where the app gives zero on average.', fix: 'The app must beat the safe job, not zero. Add the safe money to the loss on top.' },
        { at: 'flip', wrong: '{s}/{w}', why: 'You left out the possible loss.', fix: 'Use (safe money + loss) ÷ (gain + loss).' },
      ],
      meaning: (v) => `The app is the better choice if its chance is above ${p(v('flip'), 1)}. ${guess < v('flip') ? `Both guesses are below that, so take the safe job.` : low > v('flip') ? `Both guesses are above that, so make the app.` : `The guess of ${ps(guess)} is above that, but ${ps(low)} is below. So check the chance well before you decide.`} You do not need the exact chance. You only need to know on which side of this line it is.`,
    };
  },
};

const bank = [
  ['In a decision tree, what does a circle mean?', [['Luck decides which branch you follow', 'So you work out an EMV there.'], ['You decide which branch you follow', 'That is a square.'], ['The end of the tree', 'Ends show the money.'], ['The best branch', 'Nothing in the drawing shows that before you have solved it.']]],
  ['How do you solve a decision tree?', [['From right to left', 'You need the value of the later parts before you can judge the first decision.'], ['From left to right', 'You read it that way, but you cannot solve it that way.'], ['Only along the best branch', 'You do not know which one is best until you have folded back.'], ['By adding up all the ends', 'The ends have different chances.']]],
  ['A lottery ticket costs 50 and has an EMV of −20. What does this mean?', [['If you buy many tickets, you lose about 20 per ticket on average', 'EMV is a long-run average.'], ['You lose exactly 20 each time', 'Each ticket either wins or not. The average is −20.'], ['You will lose 20 on the first ticket', 'One ticket can win a lot or lose the 50.'], ['The ticket should cost 20', 'With an EMV of −20 the ticket is worth 30 on average.']]],
  ['Which number must the probabilities of all states add up to?', [['1', 'One of the states must happen.'], ['0', 'Then nothing could happen.'], ['The number of states', 'Each probability is a share of 1.'], ['It does not matter', 'If they do not add up to 1, the EMV is wrong.']]],
  ['What does a risk-neutral decision maker look at?', [['Only the average payoff (EMV)', 'The spread of the results does not matter to them.'], ['Only the worst payoff', 'That is maximin, a very careful rule.'], ['Only the best payoff', 'That is maximax, a very hopeful rule.'], ['The spread of the payoffs', 'That matters to someone who dislikes risk.']]],
  ['You paid 100,000 for a study last year. Should it change today’s decision?', [['No, the money is gone whatever you do now', 'This is called a sunk cost. Only future money counts.'], ['Yes, subtract it from the best branch', 'It is the same in all branches, so it cannot change the choice.'], ['Yes, otherwise the money is wasted', 'It is spent in every case. Look forward only.'], ['Only if the study was bad', 'Good or bad, the money is already spent. What you learned may matter, not the cost.']]],
  ['Why do you test other probabilities in a decision tree?', [['To see if the best decision changes when the guess is a bit wrong', 'If it does not change, you can feel safer.'], ['To make the EMV larger', 'You cannot choose the chance you like best.'], ['Because Excel needs several values', 'Excel is happy with one.'], ['To make them add up to more than 1', 'They must always add up to 1.']]],
];

export default topic(2, 'Decisions under uncertainty: EMV and decision trees', 'Payoff tables · EMV · decision trees · sensitivity', recap, [emv, criteria, tree1, tree2, flip, quiz('quiz-trees', 'Quick quiz: decisions and trees', bank)]);
