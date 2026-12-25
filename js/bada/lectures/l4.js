// Topic 4: risk and risk aversion.
import { n, s, p, ps } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, B, choose, talk, quiz, topic, chart, firm } from '../kit.js';

const U = (x) => 1 - Math.exp(-x / 60);
const CE2 = (R) => -R * Math.log(0.5 * Math.exp(-200 / R) + 0.5 * Math.exp(60 / R));
const recap = `
<h3>The average is not everything</h3>
<div class="formulas">
  <div>You can take 40,000 for sure, or flip a coin for 100,000 or nothing. The coin has the higher average: 50,000. Many people still take the 40,000. They are <b>risk-averse</b>: they give up some money to avoid bad luck. A <b>risk-neutral</b> person only looks at the average, so this person takes the coin.</div>
  <div>For a firm, the average alone is fine when the amounts are <b>small compared with what the firm owns</b>. Then no single loss hurts much, and good and bad luck even out over many decisions. When a loss could close the firm, risk matters a lot.</div>
</div>
<h3>Three numbers that describe a risky choice</h3>
<div class="formulas">
  <div><b>EMV</b> (expected monetary value) is the average payoff from Topic 2. The sign <b>Σ</b> means “add up for all cases”.</div>
  <div class="fx">EMV = Σ probability × payoff</div>
  <div class="fx">Standard deviation = √( Σ probability × (payoff − EMV)² )</div>
  <div class="fx">P(loss) = the probabilities of all payoffs below 0, added</div>
  <div>The standard deviation says how far the results typically are from the average. Large = wild. Zero = no risk. If two projects have the same EMV, a risk-averse firm takes the one with the smaller spread.</div>
  <div>Example: the coin gives 100 or 0, so the EMV is 50. Both results are 50 away from it. Standard deviation = √(0.5 × 50² + 0.5 × (−50)²) = √2,500 = <b>50</b>. You square the distances so that plus and minus do not cancel out. The root brings you back to normal money.</div>
</div>
<h3>Utility: how good does the money feel?</h3>
<div class="formulas">
  <div><b>Utility</b> is a number for how good an amount of money feels to you.</div>
  <div>For a risk-averse person, the next 10,000 feels a bit less good than the last 10,000. And a loss hurts more than a gain of the same size helps. This curve shows it:</div>
</div>
${chart({ series: [{ pts: Array.from({ length: 41 }, (_, i) => [-40 + i * 5, U(-40 + i * 5)]), c: 'sage' }], marks: [[-40, U(-40), 'losing 40: −0.95', 12, 4], [40, U(40), 'winning 40: +0.49', 10, 16], [100, U(100), 'the curve gets flat', 100, 26, 'end']], x: 'money', y: 'utility', zero: true })}
<div class="formulas">
  <div class="fx">Exponential utility: U(x) = 1 − e<sup>−x/R</sup> &nbsp; in Excel: =1-EXP(-x/R)</div>
  <div><b>x</b> is the payoff. <b>e</b> is a fixed number, about 2.718. For a loss, x is negative. Then −x/R is positive, and the utility comes out negative.</div>
  <div>Look at your data first. If a loss is written as −40, use <code>=1-EXP(-x/R)</code>. If it is written as 40, then x is −40, so type <code>=1-EXP(-(-40)/R)</code>. That is the same as <code>=1-EXP(40/R)</code>.</div>
  <div><b>R is the risk tolerance.</b> A small R means very careful. A large R means almost risk-neutral. R is in the same unit as the money.</div>
  <div><b>How to find your R:</b> think of a coin flip where you win X or lose half of X. The largest X that you still accept is about your R. Why? With x = R the utility is 1 − e<sup>−1</sup> = 0.63. With x = −R/2 it is 1 − e<sup>0.5</sup> = −0.65. The average is almost 0, the same as not playing. So this is the point between yes and no.</div>
</div>
<h3>From utility back to money</h3>
<div class="formulas">
  <div><b>EU</b> = expected utility: the average utility. <b>CE</b> = certainty equivalent.</div>
  <div class="fx">EU = Σ probability × U(payoff)</div>
  <div class="fx">Certainty equivalent: CE = −R × ln(1 − EU)</div>
  <div>This is the utility formula solved backwards. <b>ln</b> (the natural logarithm, LN in Excel) undoes “e to the power of”. So EU = 1 − e<sup>−CE/R</sup> gives e<sup>−CE/R</sup> = 1 − EU, then −CE/R = ln(1 − EU), and then CE = −R × ln(1 − EU).</div>
  <div><b>Do not round too early.</b> Utilities are small numbers. Keep at least 4 decimals, or use the full numbers in your sheet. With 2 decimals the certainty equivalent can be clearly wrong.</div>
  <div class="fx">Risk premium = EMV − CE</div>
  <div>The <b>certainty equivalent</b> is the sure amount that feels just as good as the gamble. The <b>risk premium</b> is what you give up to get rid of the risk. Choose the option with the <b>highest CE</b>. Doing nothing has a CE of 0, so say no to a gamble with a CE below 0.</div>
  <div>Shortcut in one cell: <code>=-R*LN(SUMPRODUCT(probabilities, EXP(-payoffs/R)))</code>. Each utility is 1 minus e<sup>−x/R</sup>. So 1 − EU is just the average of e<sup>−x/R</sup>. You do not need this shortcut.</div>
</div>
<h3>Test your R</h3>
<div class="formulas"><div>R is only a rough guess. So work out the CE of your options for several values of R, one row for each. Does the best option change? Then say so in your report: “Below R = 150 the safe option is better, above it the risky one.” Here the safe option gives 40, and the risky one 200 or −60 with equal chances.</div></div>
${chart({ x: 'risk tolerance R', y: 'CE', zero: true, series: [{ pts: Array.from({ length: 20 }, (_, i) => [60 + i * 40, CE2(60 + i * 40)]), c: 'clay', name: 'risky', at: 15, dy: -10 }, { pts: [[0, 40], [820, 40]], c: 'sage', name: 'safe', at: 1, dy: -8 }] })}
<h3>Example</h3>
<div class="formulas"><div>50% chance of 100, 50% chance of 0, and R = 100. U(100) = 1 − e<sup>−1</sup> = 0.632 and U(0) = 0. EU = 0.316. CE = −100 × ln(1 − 0.316) = <b>38</b>. The EMV is 50, so the risk premium is 12.</div>
  <div><b>Insurance</b> works the same way. Without insurance you have a gamble: 0, or a big loss. Its CE is negative, for example −15. Then a sure cost of 15 feels just as bad as the gamble. So 15 is the most you should pay for the insurance.</div></div>
<p class="tip">Always check that the CE lies between the worst and the best payoff, and below the EMV. If not, look for a minus sign you forgot. The utility of a loss must be below 0.</p>`;

const three = (r) => { const a = r.step(0.2, 0.4, 0.05), c = r.step(0.2, 0.4, 0.05); return [a, +(1 - a - c).toFixed(2), c]; };

const numbers = {
  id: 'risk-numbers', title: 'Two projects: average, spread and chance of a loss', ch: 'Measuring risk',
  gen(r) {
    const f = firm(r), P = three(r), A = [r.step(10, 40, 5), r.step(45, 70, 5), r.step(80, 110, 5)], C = [-r.step(40, 120, 10), r.pick([1, 1, -1]) < 0 ? -r.step(5, 20, 5) : r.step(40, 90, 10), r.step(180, 340, 10)], lim = r.pick([0.2, 0.25, 0.3, 0.35, 0.45, 0.55]), pLoss = +(P[0] + (C[1] < 0 ? P[1] : 0)).toFixed(2);
    return {
      text: `<p>${f} can use its money for new software (safe) or for a new market (wild). The profits are in 1,000 DKK:</p>${table(['', 'Bad year', 'Normal year', 'Good year'], [['Probability', ...P.map(ps)], ['Software', ...A], ['New market', ...C]])}<p>Find the EMV and the standard deviation of both projects, and the chance that the new market gives a loss.</p><p>The bank of the firm has a rule: a project may lose money with a chance of at most ${ps(lim)}. Which project should the firm take?</p>`,
      how: 'The EMV is the average with the probabilities as weights. For the standard deviation: take each payoff minus the EMV, square it, average the squares with the same probabilities, and take the square root. Start with the EMV.',
      vars: `Probabilities ${P.map(ps).join(', ')} · software ${A.join(', ')} · new market ${C.join(', ')}`,
      // the distances from the EMV stand in cells of their own, without a square: the average distance is not the standard deviation
      ways: ({ ai, V, val, text, mine, same, ref }) => { if (ai !== 2 && ai !== 3) return null; const X = ai === 2 ? A : C, mid = V(ai === 2 ? 'ea' : 'ec'), next = (c, k, down) => (down ? c[0] + (+c.slice(1) + k) : String.fromCharCode(c.charCodeAt(0) + k) + c.slice(1)), avg = P.reduce((t, p, i) => t + p * Math.abs(X[i] - mid), 0);
        const T = [false, true].flatMap((down) => mine.filter((c) => [0, 1, 2].every((k) => same(val(next(c, k, down)), Math.abs(X[k] - mid)))).map((c) => ({ L: [0, 1, 2].map((k) => next(c, k, down)), down })))[0], F = T && mine.find((c) => same(val(c), avg) && T.L.some((d) => text(c).includes(d))); if (!F) return null;
        return [{ cell: F, why: `Your cells ${T.L[0]} to ${T.L[2]} are fine: they hold the distance of each payoff from the EMV. But here you only take the average of these distances. The standard deviation squares each distance first, so that large distances count more, and takes the square root at the end.`, fix: 'Square each distance, multiply it by its probability, add the three parts, and take the square root of the sum.', f: `=SQRT(${T.L.map((d, i) => `${'BCD'[i]}2*${d}^2`).join('+')})` }]; },
      data: [['', 'Bad', 'Normal', 'Good'], ['Probability', ...P.map((x, i) => K(`p.${i + 1}`, x))], ['Software', ...A.map((x, i) => K(`a.${i + 1}`, x))], ['New market', ...C.map((x, i) => K(`c.${i + 1}`, x))]],
      steps: [
        S('ea', 'EMV of the software', 'SUMPRODUCT({p},{a})', 'probabilities times payoffs', 'n2'),
        S('ec', 'EMV of the new market', 'SUMPRODUCT({p},{c})', 'the same for the other row', 'n2'),
        S('sa', 'Standard deviation, software', 'SQRT(SUMPRODUCT({p},({a}-{ea})^2))', 'distance from the EMV, squared, averaged, then the root. Excel subtracts the EMV from all three payoffs at once.', 'n2'),
        S('sc', 'Standard deviation, new market', 'SQRT(SUMPRODUCT({p},({c}-{ec})^2))', 'the same for the other row', 'n2'),
        S('pl', 'Chance of a loss, new market', 'SUMIF({c},"<0",{p})', 'adds the probabilities of all years with a payoff below 0', 'pct'),
      ],
      check: (v) => v('ec') > v('ea') + 3 && Math.abs(pLoss - lim) > 0.001,
      answers: [{ label: 'EMV of the software (1,000 DKK)', of: 'ea' }, { label: 'EMV of the new market (1,000 DKK)', of: 'ec', how: 'Do the same with the row of the new market. Keep the minus sign of the bad year.' }, { label: 'Standard deviation of the software', of: 'sa', how: 'For each year type: payoff minus EMV, squared, times the probability. Add the three numbers and take the square root.' }, { label: 'Standard deviation of the new market', of: 'sc', how: 'Exactly the same steps as for the software. Use the EMV of the new market this time.' },
        { label: 'Chance of a loss, new market', of: 'pl', kind: 'pct', how: 'Look for the years in which the new market has a payoff below 0. Add their probabilities.' },
        { kind: 'choice', make: (v) => { const ok = v('pl') <= lim + 1e-9; return choose('Which project should the firm take?', [['The new market', ok ? 'The bank allows it, and it has the higher average.' : `It has the higher average, but it loses money with a chance of ${ps(pLoss)}. The bank allows at most ${ps(lim)}.`], ['The software', ok ? `The new market is allowed too: its chance of a loss is ${ps(pLoss)}. It has the higher average.` : 'The bank does not allow the new market. The software never loses money here.'], ['None of them', 'The software never loses money here, so the bank allows it.']], ok ? 0 : 1, { how: 'First check the rule of the bank: which projects are allowed? Then take the allowed project with the highest EMV.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        const T = (x, e, c, r) => ({ [`${c}1`]: fill(`{p.1}*({${x}.1}-{${e}})^2`), [`${c}2`]: fill(`{p.2}*({${x}.2}-{${e}})^2`), [`${c}3`]: fill(`{p.3}*({${x}.3}-{${e}})^2`), [`${c}4`]: `=SUM(${c}1:${c}3)`, [r]: `=SQRT(${c}4)` });
        const N = (c, w) => ({ [`${c}1`]: `${w}, bad year: probability times squared distance from the EMV`, [`${c}2`]: `${w}, normal year: probability times squared distance from the EMV`, [`${c}3`]: `${w}, good year: probability times squared distance from the EMV`, [`${c}4`]: `Variance of the ${w === 'Software' ? 'software' : 'new market'}` });
        const V = (c, x, e) => [['1', 'bad'], ['2', 'normal'], ['3', 'good']].flatMap(([i, y]) => [
          { id: `t-abs-${c}${i}`, step: `${c}${i}`, wrong: fill(`{p.${i}}*({${x}.${i}}-{${e}})`), why: `You did not square the distance of the ${y} year.`, fix: 'Square the distance before you multiply by the probability.' },
          { id: `t-raw-${c}${i}`, step: `${c}${i}`, wrong: fill(`{p.${i}}*{${x}.${i}}^2`), why: `In the ${y} year you squared the profit itself.`, fix: 'First subtract the EMV, then square.' },
          { id: `t-nop-${c}${i}`, step: `${c}${i}`, wrong: fill(`({${x}.${i}}-{${e}})^2`), why: `The probability of the ${y} year is missing.`, fix: 'Multiply the squared distance by its probability.' } ]);
        const O = (c, x, e, r, w) => { const o = e === 'ea' ? 'ec' : 'ea', t = r ? (i) => `{p.${i}}*` : () => ''; return [
          { id: `o-emv-${c}${r}`, step: `${c}2`, over: Object.fromEntries([1, 2, 3].map((i) => [`${c}${i}`, fill(`${t(i)}({${x}.${i}}-{${o}})^2`)])), why: `In the row of the ${w} you subtracted the EMV of the other project. This happens when you copy the first row and the EMV is locked with $ signs.`, fix: 'Subtract the EMV of the same project in all three cells.' },
          { id: `o-avg-${c}${r}`, step: `${c}2`, over: Object.fromEntries([1, 2, 3].map((i) => [`${c}${i}`, fill(`${t(i)}({${x}.${i}}-AVERAGE({${x}}))^2`)])), why: `In the row of the ${w} you subtracted the plain average of the three payoffs.`, fix: 'Subtract the EMV, which has the probabilities in it.' },
          { id: `o-raw-${c}${r}`, step: `${c}2`, over: Object.fromEntries([1, 2, 3].map((i) => [`${c}${i}`, fill(`${t(i)}{${x}.${i}}^2`)])), why: `In the row of the ${w} you squared the payoffs themselves, not their distance from the EMV.`, fix: 'First subtract the EMV of the project from each payoff, then square.' }]; };
        const D = (c, x, e) => ({ [`${c}1`]: fill(`({${x}.1}-{${e}})^2`), [`${c}2`]: fill(`({${x}.2}-{${e}})^2`), [`${c}3`]: fill(`({${x}.3}-{${e}})^2`) });
        const DN = (c, w) => ({ [`${c}1`]: `${w}, bad year: squared distance from the EMV`, [`${c}2`]: `${w}, normal year: squared distance from the EMV`, [`${c}3`]: `${w}, good year: squared distance from the EMV` });
        const W = (c, x, e, w) => ({ id: `v-raw-${c}`, step: c, wrong: fill(`SUMPRODUCT({p},{${x}}^2)`), why: `For the ${w} you squared the payoffs themselves. The EMV was not subtracted first, so this is not the spread around the EMV.`, fix: 'First subtract the EMV from each payoff, then square. After that, multiply by the probabilities and add.' });
        return [
          // round 6
          ...[['a', 'ea', 'M', at.sa, 'Software'], ['c', 'ec', 'N', at.sc, 'New market']].map(([x, e, c, r, w]) => ({ alt: { ...T(x, e, c, r), [r]: `=SQRT(ABS(${c}4))` }, names: N(c, w),
            lib: [{ id: `t-nosq-${c}`, step: `${c}1`, over: Object.fromEntries([1, 2, 3].map((i) => [`${c}${i}`, fill(`{p.${i}}*({${x}.${i}}-{${e}})`)])), why: 'You did not square the distances from the EMV. Then the distances below and above the EMV cancel out, and the sum is always about 0.', fix: 'Square each distance first, in all three years. Then multiply it by its probability.' }] })),

          { alt: { S5: fill('SUMPRODUCT({p},({a}-{ea})^2)'), S6: fill('SUMPRODUCT({p},({c}-{ec})^2)'), [at.sa]: '=SQRT(S5)', [at.sc]: '=SQRT(S6)' }, names: { S5: 'Variance of the software', S6: 'Variance of the new market' }, lib: [W('S5', 'a', 'ea', 'software'), W('S6', 'c', 'ec', 'new market')] },
          { alt: { ...T('a', 'ea', 'M', at.sa), ...T('c', 'ec', 'N', at.sc) }, names: { ...N('M', 'Software'), ...N('N', 'New market') }, lib: [...O('M', 'a', 'ea', 1, 'software'), ...O('N', 'c', 'ec', 1, 'new market'), ...V('M', 'a', 'ea'), ...V('N', 'c', 'ec')] },
          { alt: { ...D('M', 'a', 'ea'), ...D('N', 'c', 'ec'), [at.sa]: fill('SQRT({p.1}*M1+{p.2}*M2+{p.3}*M3)'), [at.sc]: fill('SQRT({p.1}*N1+{p.2}*N2+{p.3}*N3)') }, names: { ...DN('M', 'Software'), ...DN('N', 'New market') },
            lib: [...O('M', 'a', 'ea', 0, 'software'), ...O('N', 'c', 'ec', 0, 'new market'), ...[['M', 'a', 'ea'], ['N', 'c', 'ec']].flatMap(([c, x, e]) => [1, 2, 3].map((i) => ({ id: `d-abs-${c}${i}`, step: `${c}${i}`, wrong: fill(`{${x}.${i}}-{${e}}`), why: 'You did not square this distance.', fix: 'Square the distance of every year. Take the root at the end.' }))), ...[['sa', 'M'], ['sc', 'N']].flatMap(([k, c]) => [
              { id: `d-sum-${c}`, step: at[k], wrong: `=SQRT(SUM(${c}1:${c}3))`, why: 'You added the squared distances without their probabilities.', fix: 'Multiply each squared distance by its probability first.' },
              { id: `d-avg-${c}`, step: at[k], wrong: `=SQRT(SUM(${c}1:${c}3)/2)`, why: 'You divided by 2, as for a sample of measured numbers. Here you know the probabilities.', fix: 'Multiply each squared distance by its probability, then add.' } ])] },
        ];
      },
      slips: [
        { id: 'pl-count', at: 'pl', wrong: 'COUNTIF({c},"<0")/3', why: 'You counted the years with a loss and divided by 3. But the years are not equally likely.', fix: 'Add the probabilities of the years with a payoff below 0.' },
        { id: 'pl-not', at: 'pl', wrong: '1-SUMIF({c},"<0",{p})', why: 'This is the chance that the new market does not lose money.', fix: 'Add the probabilities of the years with a payoff below 0.' },
        // round 5
        // rounded or changed probabilities
        ...(() => { const t = P.map((x) => { const d = +(x * 10).toFixed(6); return Number.isInteger(d) ? [x] : [Math.floor(d) / 10, Math.ceil(d) / 10]; }), out = []; t[0].forEach((a) => t[1].forEach((b) => t[2].forEach((c) => { if (Math.abs(a + b + c - 1) < 1e-6 && [a, b, c].some((x, i) => Math.abs(x - P[i]) > 1e-6)) out.push([a, b, c]); }))); return out; })().flatMap((T, k) => [['ea', 'a'], ['ec', 'c']].map(([e, x]) => ({ id: `${e}-pround${k}`, at: e, wrong: `${T[0]}*{${x}.1}+${T[1]}*{${x}.2}+${T[2]}*{${x}.3}`, why: `The method is right, but the probabilities are not the ones of the question. You used ${T.join(', ')}. The table has ${P.join(', ')}.`, fix: 'Click the cells with the probabilities instead of typing them.' }))),
        ...[['ea', 'a', 'sa'], ['ec', 'c', 'sc']].flatMap(([e, x, sd]) => [
          { id: `${sd}-avgsq`, at: sd, wrong: `SQRT((({${x}.1}-{${e}})^2+({${x}.2}-{${e}})^2+({${x}.3}-{${e}})^2)/3)`, why: 'You took the plain average of the squared distances, as if the three years were equally likely.', fix: 'Multiply each squared distance by the probability of its year and add the three. Then take the square root.' },
          { id: `${sd}-n1sq`, at: sd, wrong: `SQRT((({${x}.1}-{${e}})^2+({${x}.2}-{${e}})^2+({${x}.3}-{${e}})^2)/2)`, why: 'You divided the squared distances by 2 (three years minus 1). That is for a sample without probabilities.', fix: 'Multiply each squared distance by the probability of its year and add the three. Then take the square root.' },
          { id: `${sd}-emv`, at: sd, wrong: `SQRT({${e}})`, why: 'You took the square root of the EMV. The root belongs to the variance, and the EMV says nothing about the spread.', fix: 'Work out the distance of each payoff from the EMV first. Square it, multiply by the probability, add, and then take the root.' },
          { id: `${sd}-spread3`, at: sd, wrong: `(ABS({${x}.1}-{${e}})+ABS({${x}.2}-{${e}})+ABS({${x}.3}-{${e}}))/3`, why: 'You took the plain average of the distances from the EMV. The probabilities are missing, and the distances are not squared.', fix: 'Square each distance, multiply it by its probability, add the three, and take the root.' }]),
        // more (round 8)
        ...[['a', 'ea', 'sa', 'software'], ['c', 'ec', 'sc', 'new market']].flatMap(([x, e, sd, nm]) => { const D = [1, 2, 3].map((i) => `({${x}.${i}}-{${e}})`); return [
          { id: `${sd}-abs`, at: sd, wrong: `{p.1}*ABS${D[0]}+{p.2}*ABS${D[1]}+{p.3}*ABS${D[2]}`, why: 'You took the average distance from the EMV, with the signs left out. The standard deviation squares the distances first and takes the square root at the end, so large distances count more.', fix: 'Square each distance, multiply it by its probability, add the three parts, and take the square root.' },
          { id: `${sd}-psq`, at: sd, wrong: `SQRT(({p.1}*${D[0]})^2+({p.2}*${D[1]})^2+({p.3}*${D[2]})^2)`, why: 'The probability stands inside the square, so it is squared too and counts far too little.', fix: 'Square only the distance. Multiply by the probability outside the square.' },
          { id: `${sd}-range4`, at: sd, wrong: `(MAX({${x}})-MIN({${x}}))/4`, why: 'You used a rule of thumb: the distance from the lowest to the highest payoff divided by 4. It uses neither the probabilities nor the EMV.', fix: 'Take each distance from the EMV, square it, multiply by the probability, add, and take the square root.' },
          { id: `${sd}-range6`, at: sd, wrong: `(MAX({${x}})-MIN({${x}}))/6`, why: 'You used a rule of thumb: the distance from the lowest to the highest payoff divided by 6. It uses neither the probabilities nor the EMV.', fix: 'Take each distance from the EMV, square it, multiply by the probability, add, and take the square root.' },
          { id: `${sd}-div3`, at: sd, wrong: `SQRT(SUMPRODUCT({p},({${x}}-{${e}})^2)/3)`, why: 'You divided by 3 before the root. But the probabilities already make the average, so this makes it too small.', fix: 'Leave the division by 3 out.' },
          { id: `${sd}-rootdiv3`, at: sd, wrong: `SQRT(SUMPRODUCT({p},({${x}}-{${e}})^2))/3`, why: 'You divided by 3. But the probabilities already make the average.', fix: 'Leave the division by 3 out.' },
          { id: `${sd}-div2`, at: sd, wrong: `SQRT(SUMPRODUCT({p},({${x}}-{${e}})^2)/2)`, why: 'You divided by 2, one less than the number of years, as for a sample of measured numbers. Here you know the probabilities.', fix: 'Leave the division out: the probabilities make the average.' },
          { id: `${sd}-half`, at: sd, wrong: `SUMPRODUCT({p},({${x}}-{${e}})^2)/{${e}}`, why: 'You divided the variance by the EMV. This is not a way to undo the square.', fix: 'Take the square root of the variance.' },
          { id: `${sd}-cv`, at: sd, wrong: `SQRT(SUMPRODUCT({p},({${x}}-{${e}})^2))/{${e}}`, why: 'You divided the standard deviation by the EMV. This is the risk per DKK of average profit, not the standard deviation.', fix: 'Stop after the square root.' },
          { id: `${sd}-sumroot`, at: sd, wrong: `SQRT({p.1})*ABS${D[0]}+SQRT({p.2})*ABS${D[1]}+SQRT({p.3})*ABS${D[2]}`, why: 'You took the root of each part and then added. The root must be taken once, of the whole sum.', fix: 'Add the three parts first. Then take one square root.' },
          { id: `${sd}-nomid`, at: sd, wrong: `SQRT({p.1}*${D[0]}^2+{p.3}*${D[2]}^2)`, why: 'You left out the normal year.', fix: 'All three years must be in the sum.' },
          { id: `${e}-midrange`, at: e, wrong: `(MAX({${x}})+MIN({${x}}))/2`, why: 'You took the middle between the lowest and the highest payoff. This does not use the probabilities.', fix: 'Multiply each payoff by its probability and add the three parts.' },
          { id: `${e}-nomid`, at: e, wrong: `{p.1}*{${x}.1}+{p.3}*{${x}.3}`, why: 'You left out the normal year.', fix: 'All three years must be in the sum.' },
          { id: `${e}-shift`, at: e, wrong: `{p.2}*{${x}.1}+{p.3}*{${x}.2}+{p.1}*{${x}.3}`, why: 'The probabilities are moved by one column, so each payoff gets the probability of another year.', fix: 'Use the probability that stands above the payoff.' }]; }),
        { id: 'ec-typed', at: 'ec', wrong: `{p.1}*${-C[0]}+{p.2}*${C[1]}+{p.3}*${C[2]}`, why: 'The new market loses money in a bad year, but your formula counts this loss as a gain. The minus sign got lost.', fix: 'Write the loss of the bad year with its minus sign.' },
        { id: 'sc-typed', at: 'sc', over: { sc: `SQRT({p.1}*(${-C[0]}-({p.1}*${-C[0]}+{p.2}*${C[1]}+{p.3}*${C[2]}))^2+{p.2}*(${C[1]}-({p.1}*${-C[0]}+{p.2}*${C[1]}+{p.3}*${C[2]}))^2+{p.3}*(${C[2]}-({p.1}*${-C[0]}+{p.2}*${C[1]}+{p.3}*${C[2]}))^2)` }, why: 'The new market loses money in a bad year, but in your work this loss is a gain. The minus sign got lost, in the EMV and in the distance.', fix: 'Write the loss of the bad year with its minus sign everywhere.' },
        { id: 'ec-swap', at: 'ec', wrong: 'SUMPRODUCT({a},{c})', why: 'You multiplied the payoffs of the two projects with each other. This happens when you copy the first formula down without $ signs.', fix: 'Multiply the payoffs of the new market by the probabilities. $ signs keep the row of the probabilities in place.' },
        ...[['sa', 'a', 'ea'], ['sc', 'c', 'ec']].flatMap(([at, x, e]) => [
          { id: `${at}-var`, at, wrong: `SUMPRODUCT({p},({${x}}-{${e}})^2)`, why: 'This is the variance. You did not take the square root.', fix: 'Put SQRT( ) around it to get the standard deviation.' },
          { id: `${at}-equal`, at, wrong: `STDEV.P({${x}})`, why: 'STDEV treats the three years as equally likely.', fix: 'Use the probabilities as weights: SQRT(SUMPRODUCT(probabilities, (payoffs − EMV)^2)).' },
        ]),
        { at: 'ea', wrong: 'AVERAGE({a})', why: 'You took the plain average.', fix: 'Weigh the payoffs with their probabilities.' },
        { at: 'ec', wrong: 'AVERAGE({c})', why: 'You took the plain average.', fix: 'Weigh the payoffs with their probabilities.' },
        // more (round 7)
        { id: 'ea-m1', at: 'ea', wrong: 'SUM({a})', why: 'You added the three profits. But only one of these years will happen.', fix: 'Multiply each profit by its probability first, then add.' },
        { id: 'ea-m2', at: 'ea', wrong: '{p.1}*{a.1}+{p.2}*{a.2}', why: 'You left out the good year.', fix: 'Add its probability times its profit too.' },
        { id: 'ea-m3', at: 'ea', wrong: '{p.2}*{a.2}+{p.3}*{a.3}', why: 'You left out the bad year.', fix: 'Add its probability times its profit too.' },
        { id: 'ea-m4', at: 'ea', wrong: '{p.1}*{a.3}+{p.2}*{a.2}+{p.3}*{a.1}', why: 'The probabilities are in the wrong order.', fix: 'Multiply the probability of each year by the profit of the same year.' },
        { id: 'ea-m5', at: 'ea', wrong: 'SUMPRODUCT({p},{a})/3', why: 'The probabilities already make this an average. You divided by 3 on top.', fix: 'Do not divide by the number of years.' },
        { id: 'ea-m6', at: 'ea', wrong: 'MEDIAN({a})', why: 'You took the normal year only.', fix: 'Use all three years, each with its probability.' },
        { id: 'sa-m1', at: 'sa', wrong: 'STDEV.S({a})', why: 'STDEV gives the three years the same weight.', fix: 'Use the probabilities as weights for the squared distances.' },
        { id: 'sa-m2', at: 'sa', wrong: 'SQRT(SUMPRODUCT({p},{a}^2))', why: 'You squared the profits themselves.', fix: 'First subtract the EMV from each profit, then square.' },
        { id: 'sa-m3', at: 'sa', wrong: 'SUMPRODUCT({p},{a}^2)', why: 'You squared the profits themselves, and you did not take the root.', fix: 'First subtract the EMV from each profit, then square, and take the root at the end.' },
        { id: 'sa-m4', at: 'sa', wrong: 'SQRT(SUMPRODUCT({p},{a}^2)-{ea})', why: 'You subtracted the EMV itself.', fix: 'This short way needs the EMV squared. Or use the distances from the EMV.' },
        { id: 'sa-m5', at: 'sa', wrong: 'STDEV.S({p.1}*{a.1},{p.2}*{a.2},{p.3}*{a.3})', why: 'You multiplied the profits by the probabilities first. Then you measured the spread of these new numbers.', fix: 'The probabilities belong to the squared distances from the EMV.' },
        { id: 'sa-m6', at: 'sa', wrong: 'STDEV.P({p.1}*{a.1},{p.2}*{a.2},{p.3}*{a.3})', why: 'You multiplied the profits by the probabilities first. Then you measured the spread of these new numbers.', fix: 'The probabilities belong to the squared distances from the EMV.' },
        { id: 'sa-m7', at: 'sa', wrong: 'SQRT(SUMPRODUCT({p},({a}-{ec})^2))', why: 'You measured the distance from the EMV of the other project.', fix: 'Use the EMV of the same project.' },
        { id: 'sa-m8', at: 'sa', wrong: 'SQRT(SUMPRODUCT({p},({a}-AVERAGE({a}))^2))', why: 'You measured the distance from the plain average.', fix: 'Use the EMV, which has the probabilities inside.' },
        { id: 'sa-m9', at: 'sa', wrong: 'SQRT(SUM(({a.1}-{ea})^2,({a.2}-{ea})^2,({a.3}-{ea})^2))', why: 'You left out the probabilities.', fix: 'Multiply each squared distance by its probability before you add.' },
        { id: 'sa-m10', at: 'sa', wrong: 'SQRT({p.1}*({a.1}-{ea})^2+{p.2}*({a.2}-{ea})^2)', why: 'You left out the good year.', fix: 'Add its probability times its squared distance too.' },
        { id: 'sa-m11', at: 'sa', wrong: 'SQRT({p.2}*({a.2}-{ea})^2+{p.3}*({a.3}-{ea})^2)', why: 'You left out the bad year.', fix: 'Add its probability times its squared distance too.' },
        { id: 'sa-m12', at: 'sa', wrong: 'SUMPRODUCT({p},{a}-{ea})', why: 'You did not square the distances. Then plus and minus cancel to 0.', fix: 'Square each distance first. Take the root at the end.' },
        { id: 'sa-m13', at: 'sa', wrong: 'SUMPRODUCT({p},({a}-{ea})^2)/2', why: 'You divided the variance by 2.', fix: 'Take the square root instead.' },
        { id: 'sa-m14', at: 'sa', wrong: '(MAX({a})-MIN({a}))/2', why: 'You used only the best and the worst year.', fix: 'Use the distances of all three years from the EMV, with their probabilities.' },
        { id: 'sa-m15', at: 'sa', wrong: 'MAX({a})-MIN({a})', why: 'This is the distance between the best and the worst year.', fix: 'Use the distances of all three years from the EMV, with their probabilities.' },
        { id: 'ec-m1', at: 'ec', wrong: 'SUM({c})', why: 'You added the three profits. But only one of these years will happen.', fix: 'Multiply each profit by its probability first, then add.' },
        { id: 'ec-m2', at: 'ec', wrong: '{p.1}*{c.1}+{p.2}*{c.2}', why: 'You left out the good year.', fix: 'Add its probability times its profit too.' },
        { id: 'ec-m3', at: 'ec', wrong: '{p.2}*{c.2}+{p.3}*{c.3}', why: 'You left out the bad year.', fix: 'Add its probability times its profit too.' },
        { id: 'ec-m4', at: 'ec', wrong: '{p.1}*{c.3}+{p.2}*{c.2}+{p.3}*{c.1}', why: 'The probabilities are in the wrong order.', fix: 'Multiply the probability of each year by the profit of the same year.' },
        { id: 'ec-m5', at: 'ec', wrong: 'SUMPRODUCT({p},{c})/3', why: 'The probabilities already make this an average. You divided by 3 on top.', fix: 'Do not divide by the number of years.' },
        { id: 'ec-m6', at: 'ec', wrong: 'MEDIAN({c})', why: 'You took the normal year only.', fix: 'Use all three years, each with its probability.' },
        { id: 'sc-m1', at: 'sc', wrong: 'STDEV.S({c})', why: 'STDEV gives the three years the same weight.', fix: 'Use the probabilities as weights for the squared distances.' },
        { id: 'sc-m2', at: 'sc', wrong: 'SQRT(SUMPRODUCT({p},{c}^2))', why: 'You squared the profits themselves.', fix: 'First subtract the EMV from each profit, then square.' },
        { id: 'sc-m3', at: 'sc', wrong: 'SUMPRODUCT({p},{c}^2)', why: 'You squared the profits themselves, and you did not take the root.', fix: 'First subtract the EMV from each profit, then square, and take the root at the end.' },
        { id: 'sc-m4', at: 'sc', wrong: 'SQRT(SUMPRODUCT({p},{c}^2)-{ec})', why: 'You subtracted the EMV itself.', fix: 'This short way needs the EMV squared. Or use the distances from the EMV.' },
        { id: 'sc-m5', at: 'sc', wrong: 'STDEV.S({p.1}*{c.1},{p.2}*{c.2},{p.3}*{c.3})', why: 'You multiplied the profits by the probabilities first. Then you measured the spread of these new numbers.', fix: 'The probabilities belong to the squared distances from the EMV.' },
        { id: 'sc-m6', at: 'sc', wrong: 'STDEV.P({p.1}*{c.1},{p.2}*{c.2},{p.3}*{c.3})', why: 'You multiplied the profits by the probabilities first. Then you measured the spread of these new numbers.', fix: 'The probabilities belong to the squared distances from the EMV.' },
        { id: 'sc-m7', at: 'sc', wrong: 'SQRT(SUMPRODUCT({p},({c}-{ea})^2))', why: 'You measured the distance from the EMV of the other project.', fix: 'Use the EMV of the same project.' },
        { id: 'sc-m8', at: 'sc', wrong: 'SQRT(SUMPRODUCT({p},({c}-AVERAGE({c}))^2))', why: 'You measured the distance from the plain average.', fix: 'Use the EMV, which has the probabilities inside.' },
        { id: 'sc-m9', at: 'sc', wrong: 'SQRT(SUM(({c.1}-{ec})^2,({c.2}-{ec})^2,({c.3}-{ec})^2))', why: 'You left out the probabilities.', fix: 'Multiply each squared distance by its probability before you add.' },
        { id: 'sc-m10', at: 'sc', wrong: 'SQRT({p.1}*({c.1}-{ec})^2+{p.2}*({c.2}-{ec})^2)', why: 'You left out the good year.', fix: 'Add its probability times its squared distance too.' },
        { id: 'sc-m11', at: 'sc', wrong: 'SQRT({p.2}*({c.2}-{ec})^2+{p.3}*({c.3}-{ec})^2)', why: 'You left out the bad year.', fix: 'Add its probability times its squared distance too.' },
        { id: 'sc-m12', at: 'sc', wrong: 'SUMPRODUCT({p},{c}-{ec})', why: 'You did not square the distances. Then plus and minus cancel to 0.', fix: 'Square each distance first. Take the root at the end.' },
        { id: 'sc-m13', at: 'sc', wrong: 'SUMPRODUCT({p},({c}-{ec})^2)/2', why: 'You divided the variance by 2.', fix: 'Take the square root instead.' },
        { id: 'sc-m14', at: 'sc', wrong: '(MAX({c})-MIN({c}))/2', why: 'You used only the best and the worst year.', fix: 'Use the distances of all three years from the EMV, with their probabilities.' },
        { id: 'sc-m15', at: 'sc', wrong: 'MAX({c})-MIN({c})', why: 'This is the distance between the best and the worst year.', fix: 'Use the distances of all three years from the EMV, with their probabilities.' },
        { id: 'ec-m7', at: 'ec', wrong: '{p.1}*-{c.1}+{p.2}*{c.2}+{p.3}*{c.3}', why: 'You counted the loss of the bad year as a gain.', fix: 'Keep the minus: a loss makes the average smaller.' },
        { id: 'ec-m8', at: 'ec', wrong: '{p.2}*{c.2}+{p.3}*{c.3}-{p.1}*{c.1}', why: 'You subtracted the loss, but it already has its minus. So it became a gain.', fix: 'Add all three parts.' },
      ],
      meaning: (v) => `The new market gives ${s(v('ec') - v('ea'), 1)} more on average. But its standard deviation is ${s(v('sc'), 1)}, against ${s(v('sa'), 1)} for the software, and it loses money with a chance of ${ps(pLoss)}. The software never loses money here. The bank allows ${ps(lim)}, so the firm ${pLoss <= lim ? 'may take the new market' : 'must take the software'}. Without this rule it depends on the owner: can the firm carry a loss of ${-C[0]} thousand DKK?`,
    };
  },
};

const ce = {
  id: 'certainty-equivalent', title: 'What is a risky deal worth to you? (CE)', ch: 'Risk aversion',
  gen(r) {
    const who = person(r), pw = r.step(0.4, 0.7, 0.05), w = r.step(80, 300, 10), l = r.step(20, 120, 10), R = r.step(50, 250, 10);
    return {
      text: `<p>${who} can put money into a food truck. With a chance of ${ps(pw)} it gives a profit of ${w}. Otherwise it gives a loss of ${l}. (All money in 1,000 DKK.) ${who} is risk-averse, with exponential utility and a risk tolerance of R = ${R}.</p><p>Find the EMV, the certainty equivalent and the risk premium of the food truck. Should ${who} put money into it?</p>`,
      how: 'The EMV is the average payoff, weighted with the chances: each payoff times its probability, added up. For the next boxes there are three steps. First turn each payoff into utility with U(x) = 1 − e^(−x/R). Then take the average utility, EU. Last, turn EU back into money: CE = −R × ln(1 − EU). Do not round the utilities too early. They are small numbers, so keep at least 4 decimals, or use the full numbers in your sheet.',
      vars: `P(profit) = ${ps(pw)} · x = ${w} or x = −${l} · R = ${R}`,
      data: [['Chance of a profit', K('p', pw)], ['Profit', K('w', w)], ['Result if it fails', K('l', -l)], ['Risk tolerance R', K('R', R)]],
      steps: [
        S('emv', 'EMV', '{p}*{w}+(1-{p})*{l}', 'each payoff times its chance, added up', 'n2'),
        S('u1', 'Utility of the profit', '1-EXP(-{w}/{R})', 'the utility formula with x = the profit', 'p4'),
        S('u2', 'Utility of the loss', '1-EXP(-{l}/{R})', 'the same formula. x is negative here, so the utility is negative too.', 'p4'),
        S('eu', 'Expected utility EU', '{p}*{u1}+(1-{p})*{u2}', 'the average of the two utilities', 'p4'),
        S('ce', 'Certainty equivalent', '-{R}*LN(1-{eu})', 'back from utility to money with CE = −R × ln(1 − EU)', 'n2'),
        S('rp', 'Risk premium', '{emv}-{ce}', 'EMV minus CE. This is what the risk costs this person.', 'n2'),
      ],
      check: (v) => Math.abs(v('ce')) > 3 && v('emv') > 3,
      answers: [{ label: 'EMV (1,000 DKK)', of: 'emv' }, { label: 'Expected utility EU', of: 'eu', dp: 4, how: 'Work out U for the profit and U for the loss. Then average them with the probabilities. Do not put the EMV into the formula.' }, { label: 'Certainty equivalent (1,000 DKK)', of: 'ce', how: 'EU is not money yet. Turn it back with CE = −R × ln(1 − EU). In Excel, ln is LN( ).' }, { label: 'Risk premium (1,000 DKK)', of: 'rp', how: 'How much lower is the certainty equivalent than the plain average? Risk premium = EMV − CE.' },
        { kind: 'choice', make: (v) => { const y = v('ce') > 0; return choose(`Should ${who} put money into the food truck?`, [['Yes', y ? 'The CE is above 0. Doing nothing gives 0.' : `The average is above 0, but the CE is ${s(v('ce'), 1)}. For ${who} the risk is too big.`], ['No', y ? 'The CE is above 0, so the deal is better than doing nothing.' : 'The CE is below 0. Doing nothing gives 0, and that is better.']], y ? 0 : 1, { how: 'Doing nothing has a CE of 0. Compare the CE of the food truck with it.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 6
          { alt: { Q1: fill('1-{eu}'), Q2: '=LN(Q1)', [at.ce]: fill('-{R}*Q2') }, names: { Q1: 'The number for LN: 1 minus the expected utility', Q2: 'LN of 1 minus the expected utility' },
            lib: [
              { id: 'q-ln-eu', step: 'Q2', wrong: fill('LN({eu})'), why: 'You took LN of EU itself. Utility was 1 minus EXP, so on the way back you need 1 minus EU first.', fix: 'Take LN of 1 minus EU.' },
              { id: 'q-ln-plus', step: 'Q2', wrong: fill('LN(1+{eu})'), why: 'You added EU to 1. On the way back to money it must be 1 minus EU.', fix: 'Take LN of 1 minus EU.' } ] },

          // round 5
          { alt: { Q1: fill('1-{eu}'), [at.ce]: fill('-{R}*LN(Q1)') }, names: { Q1: 'The number for LN: 1 minus the expected utility' },
            lib: [
              { id: 'ln-copy', step: 'Q1', wrong: fill('{eu}'), why: 'This cell only repeats the expected utility. The step “1 minus” is missing. The utility was 1 minus EXP, so on the way back you need 1 minus the utility first.', fix: 'Take 1 minus EU, and put this number into LN.' },
              { id: 'ln-plus', step: 'Q1', wrong: fill('1+{eu}'), why: 'You added EU to 1. On the way back to money it must be 1 minus EU.', fix: 'Subtract EU from 1.' },
              { id: 'ln-turn', step: 'Q1', wrong: fill('{eu}-1'), why: 'You subtracted the wrong way round. LN cannot work with a number below 0.', fix: 'Take 1 minus EU.' } ] },
          { alt: { M1: fill('{p}*{u1}'), M2: fill('(1-{p})*{u2}'), [at.eu]: '=M1+M2' }, names: { M1: 'Part of the profit: chance times utility', M2: 'Part of the loss: chance times utility' },
            lib: [{ id: 'part-p', step: 'M2', wrong: fill('{p}*{u2}'), why: 'You used the chance of a profit for the loss.', fix: 'The loss has a chance of 1 minus the chance of a profit.' }] },
          { alt: { M4: fill('-{w}/{R}'), M5: fill('-{l}/{R}'), [at.u1]: '=1-EXP(M4)', [at.u2]: '=1-EXP(M5)' }, names: { M4: 'The number inside EXP for the profit: minus the money, divided by R', M5: 'The number inside EXP for the loss: minus the money, divided by R' },
            lib: [
              { id: 'r-1000a', step: 'M4', wrong: fill('-{w}/({R}/1000)'), why: 'You changed the unit of R, but not the unit of the profit. Both are already in 1,000 DKK.', fix: 'Use R as it is given.' },
              { id: 'x-flip', step: 'M5', wrong: fill('{l}/{R}'), why: 'The sign is wrong. The result is already negative, and the formula has one more minus.', fix: 'Write minus the result, divided by R. This gives a plus.' } ] },
          { alt: { M7: fill('{R}/1'), [at.u1]: fill('1-EXP(-{w}/M7)'), [at.u2]: fill('1-EXP(-{l}/M7)'), [at.ce]: fill('-M7*LN(1-{eu})') }, names: { M7: 'Risk tolerance R, in the same unit as the money' },
            lib: [
              { id: 'r-unit', step: 'M7', wrong: fill('{R}/1000'), why: 'You changed the unit of R. But the profit and the loss are in 1,000 DKK too, just like R.', fix: 'Use R as it is given.' },
              { id: 'r-unit2', step: 'M7', wrong: fill('{R}*1000'), why: 'You changed the unit of R. But the profit and the loss are still in 1,000 DKK.', fix: 'Use R as it is given.' } ] },
        ];
      },
      slips: [
        // round 6
        { id: 'ce-z1', at: 'ce', wrong: 'LN({eu})*{R}', why: 'You took LN of EU itself, and the minus in front of R is missing.', fix: 'Take LN of 1 minus EU, and multiply it by minus R.' },
        { id: 'ce-z2', at: 'ce', wrong: '{emv}*(1-{eu})', why: 'You made the EMV smaller with the expected utility. But utility is not a percent, so this has no meaning.', fix: 'Turn EU back into money: minus R times LN of 1 minus EU.' },
        { id: 'ce-z3', at: 'ce', wrong: '{emv}*{eu}', why: 'You multiplied the EMV by the expected utility. But utility is not a percent, so this has no meaning.', fix: 'Turn EU back into money: minus R times LN of 1 minus EU.' },
        // round 5
        { id: 'u1-copylin', at: 'u1', wrong: '{w}/{R}', why: 'You only divided the money by R. The step with EXP is missing.', fix: 'Utility is 1 minus EXP of minus this number.' },
        { id: 'u1-copysign', at: 'u1', wrong: '1-EXP({w}/{R})', why: 'The minus inside EXP is missing.', fix: 'Write minus the money, divided by R, inside EXP.' },
        { id: 'u1-copyneg', at: 'u1', wrong: 'EXP(-{w}/{R})-1', why: 'You subtracted the wrong way round.', fix: 'Utility is 1 minus EXP( ), not EXP( ) minus 1.' },
        { id: 'u2-copylin', at: 'u2', wrong: '{l}/{R}', why: 'You only divided the money by R. The step with EXP is missing.', fix: 'Utility is 1 minus EXP of minus this number.' },
        { id: 'u2-copyneg', at: 'u2', wrong: 'EXP(-{l}/{R})-1', why: 'You subtracted the wrong way round.', fix: 'Utility is 1 minus EXP( ), not EXP( ) minus 1.' },
        // more (round 8)
        { id: 'eu-exp', at: 'eu', wrong: '{p}*EXP(-{w}/{R})+(1-{p})*EXP(-{l}/{R})', why: 'You used only the EXP parts for both results. The “1 minus” in front of EXP is missing, so these numbers are not utilities yet.', fix: 'Take 1 minus each EXP part before you average. The next step is then LN(1 − EU), not LN(EU).' },
        { id: 'eu-n1', at: 'eu', wrong: '1-EXP(-({w}+{l})/{R})', why: 'You added the two results and took one utility. But only one of the results happens, and each one has its own utility.', fix: 'Work out the utility of the profit and of the loss separately. Then average them with their chances.' },
        { id: 'eu-n2', at: 'eu', wrong: '{p}*{u1}+(1-{p})*(1-EXP({l}/{R}))', why: 'In the utility of the loss one minus sign is missing, so the loss counts as a gain. The formula 1 − EXP(−x/R) has its own minus, and x is a loss, so it is negative too.', fix: 'Keep the minus of the formula and the minus of the loss. Together they give a plus inside EXP.' },
        { id: 'eu-n3', at: 'eu', wrong: '{u1}*{u2}', why: 'You multiplied the two utilities. The average needs each utility times its chance, added up.', fix: 'Take chance times utility for both results and add them.' },
        { id: 'eu-n4', at: 'eu', wrong: '{p}*({u1}+{u2})', why: 'You used the chance of a profit for both utilities.', fix: 'The loss has the chance 1 minus this number.' },
        { id: 'ce-n1', at: 'ce', wrong: '{eu}*{w}', why: 'You took the utility as a share of the profit. But utility is not a percentage. It follows a curve, so only the inverse formula turns it back into money.', fix: 'Use minus R times LN of (1 minus EU).' },
        { id: 'ce-n2', at: 'ce', wrong: '-{R}*LN(-{eu})', why: 'You left out the 1 inside LN.', fix: 'Take LN of (1 minus EU).' },
        { id: 'ce-n3', at: 'ce', wrong: '{R}*EXP({eu})', why: 'You used EXP again. To go back from utility to money you need the opposite of EXP, and that is LN.', fix: 'Use minus R times LN of (1 minus EU).' },
        { id: 'ce-n4', at: 'ce', wrong: '-{R}*LN(1-{eu})+{emv}', why: 'You added the EMV. But the certainty equivalent is a full amount of money on its own.', fix: 'Leave the EMV out here. You compare with it in the next step.' },
        { id: 'ce-n5', at: 'ce', wrong: '{eu}/{R}', why: 'You divided the utility by R. This does not undo the formula with EXP.', fix: 'Use minus R times LN of (1 minus EU).' },
        { id: 'ce-n6', at: 'ce', wrong: '-{R}*LN({p}*EXP(-{w}/{R})+(1-{p})*EXP({l}/{R}))', why: 'In your work the loss has the wrong sign inside EXP, as if it were a gain.', fix: 'The result is negative, and the formula has one more minus. Together they give a plus inside EXP.' },
        { id: 'ce-n7', at: 'ce', wrong: '{p}*{w}', why: 'This is only the chance times the profit. It leaves out the loss, and it does not see the risk.', fix: 'Turn the expected utility back into money with LN.' },
        { id: 'rp-eu', at: 'rp', wrong: '{emv}-{eu}', why: 'You took the expected utility off the EMV. But utility is not money, so the two do not fit together.', fix: 'Subtract the certainty equivalent. It is an amount of money.' },
        { id: 'rp-n1', at: 'rp', wrong: '({emv}-{ce})/{emv}', why: 'This is the risk premium as a share of the EMV. The question asks for money.', fix: 'Stop after EMV minus certainty equivalent.' },
        { id: 'rp-n2', at: 'rp', wrong: '{emv}-{R}', why: 'You took the risk tolerance off the EMV. R only says how careful the person is.', fix: 'Subtract the certainty equivalent.' },
        { id: 'rp-n3', at: 'rp', wrong: '{emv}+{l}', why: 'You took the possible loss as the price of the risk. The risk premium compares two values of the whole deal.', fix: 'Take the EMV minus the certainty equivalent.' },
        { id: 'emv-n2', at: 'emv', wrong: '{p}*({w}-{l})+{l}+(1-{p})*{l}', why: 'You counted the loss twice.', fix: 'Take chance times profit, plus (1 minus the chance) times the negative result.' },
        { at: 'emv', wrong: '{p}*{w}-(1-{p})*{l}', why: 'The loss counts as a gain in your EMV. Its minus sign got lost.', fix: 'Add the chance of failing times the result if it fails. This result is a negative number.' },
        { at: 'u2', wrong: '1-EXP({l}/{R})', why: 'You used the loss as if it were a gain. The formula is 1 − e^(−x/R). It has a minus of its own, and x is the loss, which is a negative number too. In your formula one of these two minus signs is lost.', fix: 'Keep the minus of the formula in front of the cell with the loss, as you do for the profit. The cell brings its own minus. The utility of a loss must come out below 0.' },
        { id: 'eu-lin', at: 'eu', wrong: '{emv}/{R}', why: 'You divided the EMV by R. That is only a straight line: it does not use the utility formula, so the risk is not counted.', fix: 'Work out the utility of each payoff with 1 − EXP(−x/R) first. Then take the average of the two utilities with their chances.' },
        { at: 'eu', wrong: '1-EXP(-{emv}/{R})', why: 'You put the EMV into the utility formula. Then the risk is lost.', fix: 'Find the utility of each payoff first, and take the average after that.' },
        { at: 'ce', wrong: '{R}*LN(1-{eu})', why: 'You forgot the minus sign.', fix: 'CE = −R × ln(1 − EU).' },
        { at: 'ce', wrong: '-{R}*LOG(1-{eu})', why: 'You used LOG, which is the logarithm with base 10.', fix: 'Use LN, the natural logarithm. It is the opposite of EXP.' },
        { at: 'rp', wrong: '{ce}-{emv}', why: 'You subtracted the wrong way round.', fix: 'Risk premium = EMV − CE. It is positive for a risk-averse person.' },
        // more (round 7)
        { id: 'emv-m1', at: 'emv', wrong: '{p}*{w}', why: 'You left out the case that it fails.', fix: 'Add its chance times its result too.' },
        { id: 'emv-m2', at: 'emv', wrong: '({w}+{l})/2', why: 'You took the plain average of the two results.', fix: 'Use the chances as weights.' },
        { id: 'emv-m3', at: 'emv', wrong: '(1-{p})*{w}+{p}*{l}', why: 'You swapped the two chances.', fix: 'The profit goes with the chance of a profit. The loss goes with 1 minus that chance.' },
        { id: 'emv-m4', at: 'emv', wrong: '{p}*{w}+{l}', why: 'You counted the loss in full.', fix: 'Multiply it by its chance: 1 minus the chance of a profit.' },
        { id: 'emv-m5', at: 'emv', wrong: '{w}+{l}', why: 'You added the two results. But only one of them will happen.', fix: 'Multiply each result by its chance first.' },
        { id: 'emv-m6', at: 'emv', wrong: '{p}*({w}+{l})', why: 'You used the chance of a profit for both results.', fix: 'The loss goes with 1 minus that chance.' },
        { id: 'u1-m1', at: 'u1', wrong: '1-EXP({w}/{R})', why: 'The minus inside EXP is missing for the profit.', fix: 'Write minus the profit, divided by R.' },
        { id: 'u1-m2', at: 'u1', wrong: '1-EXP(-{R}/{w})', why: 'You turned the division round.', fix: 'Divide the money by R, not R by the money.' },
        { id: 'u1-m3', at: 'u1', wrong: '1-EXP(-{w}*{R})', why: 'You multiplied by R.', fix: 'Divide the money by R.' },
        { id: 'u1-m4', at: 'u1', wrong: '1-EXP(-{p}*{w}/{R})', why: 'You put the chance inside the utility.', fix: 'Utility needs the full profit. The chance comes in the next step.' },
        { id: 'u2-m1', at: 'u2', wrong: '1-EXP(-{R}/{l})', why: 'You turned the division round.', fix: 'Divide the money by R, not R by the money.' },
        { id: 'u2-m2', at: 'u2', wrong: 'EXP(-{l}/{R})-1', why: 'The sign is wrong. The utility of a loss is negative.', fix: 'Write 1 minus EXP( ), not the other way round.' },
        { id: 'u2-m3', at: 'u2', wrong: '1-EXP(-(1-{p})*{l}/{R})', why: 'You put the chance inside the utility.', fix: 'Utility needs the full loss. The chance comes in the next step.' },
        { id: 'eu-m1', at: 'eu', wrong: '({u1}+{u2})/2', why: 'You took the plain average of the two utilities.', fix: 'Use the chances as weights.' },
        { id: 'eu-m2', at: 'eu', wrong: '{u1}+{u2}', why: 'You added the two utilities without their chances.', fix: 'Multiply each utility by its chance first.' },
        { id: 'eu-m3', at: 'eu', wrong: '(1-{p})*{u1}+{p}*{u2}', why: 'You swapped the two chances.', fix: 'The utility of the profit goes with the chance of a profit.' },
        { id: 'eu-m4', at: 'eu', wrong: '{p}*{u1}-(1-{p})*{u2}', why: 'You subtracted the utility of the loss. It is already negative, so now it counts as good news.', fix: 'Add the two parts.' },
        { id: 'eu-m5', at: 'eu', wrong: '{p}*{u1}', why: 'You left out the case that it fails.', fix: 'Add its chance times its utility too.' },
        { id: 'eu-m6', at: 'eu', wrong: '{p}*{u1}+{u2}', why: 'You counted the utility of the loss in full.', fix: 'Multiply it by its chance: 1 minus the chance of a profit.' },
        { id: 'ce-m1', at: 'ce', wrong: '{R}*{eu}', why: 'You only multiplied EU by R. The LN step is missing.', fix: 'Go back with minus R times LN of 1 minus EU.' },
        { id: 'ce-m2', at: 'ce', wrong: '-LN(1-{eu})', why: 'You forgot to multiply by R.', fix: 'Put minus R in front of LN.' },
        { id: 'ce-m3', at: 'ce', wrong: '-LN(1-{eu})/{R}', why: 'You divided by R.', fix: 'Multiply by R: this is the opposite of dividing inside EXP.' },
        { id: 'ce-m4', at: 'ce', wrong: '-{R}*(1-{eu})', why: 'The LN is missing.', fix: 'Take LN of 1 minus EU, then multiply by minus R.' },
        { id: 'ce-m5', at: 'ce', wrong: '-{R}*LN({eu})', why: 'You took LN of EU itself.', fix: 'Take LN of 1 minus EU.' },
        { id: 'ce-m6', at: 'ce', wrong: '-{R}*LN(1+{eu})', why: 'You wrote 1 plus EU.', fix: 'It must be 1 minus EU.' },
        { id: 'ce-m7', at: 'ce', wrong: '1-EXP(-{eu}/{R})', why: 'You used the utility formula a second time.', fix: 'To go back to money you need the opposite: minus R times LN of 1 minus EU.' },
        { id: 'ce-uemv', at: 'ce', wrong: '1-EXP(-{emv}/{R})', why: 'This is the utility of the EMV. It is a utility and not an amount of money, and the risk is lost, because you put the average into the formula.', fix: 'Start from the expected utility EU and go back to money: minus R times LN of (1 minus EU).' },
        { id: 'ce-m8', at: 'ce', wrong: '{eu}*{emv}', why: 'You multiplied EU by the EMV.', fix: 'Go back to money with minus R times LN of 1 minus EU.' },
        { id: 'rp-m1', at: 'rp', wrong: '{emv}+{ce}', why: 'You added the two amounts.', fix: 'The risk premium is the gap between them, so subtract.' },
        { id: 'rp-m2', at: 'rp', wrong: '{w}-{ce}', why: 'You started from the best result.', fix: 'Start from the EMV.' },
        { id: 'rp-m3', at: 'rp', wrong: '{ce}/{emv}', why: 'You divided the two amounts.', fix: 'The risk premium is an amount of money: subtract.' },
        { id: 'rp-m4', at: 'rp', wrong: '{emv}/{ce}', why: 'You divided the two amounts.', fix: 'The risk premium is an amount of money: subtract.' },
      ],
      meaning: (v) => (v('ce') > 0 ? `${who} should say yes, because the CE is above 0. But ${who} would also sell the deal to somebody else for about ${s(v('ce'), 1)} thousand DKK or more. That is ${s(v('rp'), 1)} less than the average, because ${who} does not like the risk.` : v('emv') > 0 ? `The average is ${s(v('emv'), 1)}, but the CE is below 0. For ${who} the risk is too big, so the right answer is no.` : `The average is not above 0, and the CE is even lower. So ${who} should say no.`),
    };
  },
};

const choice = {
  id: 'risk-choice', title: 'The same choice for a careful and a bold owner', ch: 'Risk aversion',
  gen(r) {
    const f = firm(r), P = three(r), A = [r.step(20, 40, 5), r.step(50, 65, 5), r.step(70, 95, 5)], C = [-r.step(40, 140, 10), r.step(40, 110, 10), r.step(180, 340, 10)], R1 = r.step(60, 400, 10), R2 = r.step(500, 2000, 100);
    return {
      text: `<p>${f} must choose between two contracts. The profits are in 1,000 DKK:</p>${table(['', 'Weak demand', 'Normal', 'Strong demand'], [['Probability', ...P.map(ps)], ['Fixed-price contract', ...A], ['Contract with a bonus', ...C]])}<p>The firm uses exponential utility. The careful owner has a risk tolerance of R = ${R1}. Find the certainty equivalent of both contracts for this owner. A bold investor has R = ${n(R2, 0)}. What are the certainty equivalents for the investor? Which contract does each of them choose?</p>`,
      how: 'Do the three steps for each contract: utilities, average utility (EU), and back to money (CE). A higher CE is better. Do not round the utilities too early. They are small numbers, so keep at least 4 decimals, or use the full numbers in your sheet.',
      vars: `Probabilities ${P.map(ps).join(', ')} · fixed price ${A.join(', ')} · bonus ${C.join(', ')} · R = ${R1} for the owner, ${n(R2, 0)} for the investor`,
      near: (V, at) => [['ua', 'The expected utility of the fixed price for the owner'], ['uc', 'The expected utility of the bonus contract for the owner'], ['uq', 'The expected utility of the bonus contract for the investor']].filter(([k]) => at[k]).map(([k, name]) => ({ v: V(k), f: at[k], name, tol: 0.35, own: true, why: 'An expected utility is a small number. A small change in it moves the certainty equivalent a lot.', fix: 'Point to the cell with the exact expected utility and do not type it.' })),
      data: [['', 'Weak', 'Normal', 'Strong'], ['Probability', ...P.map((x, i) => K(`p.${i + 1}`, x))], ['Fixed price', ...A.map((x, i) => K(`a.${i + 1}`, x))], ['Bonus', ...C.map((x, i) => K(`c.${i + 1}`, x))], ['R of the owner', K('R', R1)], ['R of the investor', K('Q', R2)]],
      steps: [
        S('ua', 'EU of the fixed price, owner', 'SUMPRODUCT({p},1-EXP(-{a}/{R}))', 'utility of each payoff, averaged. Excel works out all three utilities at once.', 'p4'),
        S('ca', 'CE of the fixed price, owner', '-{R}*LN(1-{ua})', 'back to money', 'n2'),
        S('uc', 'EU of the bonus contract, owner', 'SUMPRODUCT({p},1-EXP(-{c}/{R}))', 'the same for the other contract', 'p4'),
        S('cc', 'CE of the bonus contract, owner', '-{R}*LN(1-{uc})', 'back to money', 'n2'),
        S('uq', 'EU of the bonus contract, investor', 'SUMPRODUCT({p},1-EXP(-{c}/{Q}))', 'now with the R of the investor', 'p4'),
        S('cq', 'CE of the bonus contract, investor', '-{Q}*LN(1-{uq})', 'back to money, with the same R', 'n2'),
        S('uf', 'EU of the fixed price, investor', 'SUMPRODUCT({p},1-EXP(-{a}/{Q}))', 'the fixed price with the R of the investor', 'p4'),
        S('cf', 'CE of the fixed price, investor', '-{Q}*LN(1-{uf})', 'back to money', 'n2'),
        S('ma', 'EMV of the fixed price', 'SUMPRODUCT({p},{a})', 'to compare. For anybody who is risk-averse, the CE is below this number.', 'n2'),
        S('mc', 'EMV of the bonus contract', 'SUMPRODUCT({p},{c})', 'to compare', 'n2'),
      ],
      check: (v) => v('mc') > v('ma') + 5 && Math.abs(v('ca') - v('cc')) > 3 && Math.abs(v('cq') - v('cf')) > 3 && !(v('cc') > v('ca') && v('cq') < v('cf')),
      answers: [{ label: 'CE of the fixed-price contract, owner', of: 'ca' }, { label: 'CE of the bonus contract, owner', of: 'cc', how: 'Do the same three steps with the row of the bonus contract. The R of the owner stays the same. Keep the minus sign of the first payoff.' }, { label: 'CE of the bonus contract, investor', of: 'cq', how: 'Do the same steps again. Only R changes. Use the new R in both places: inside EXP and in front of LN.' },
        { label: 'CE of the fixed-price contract, investor', of: 'cf', how: 'The same steps with the row of the fixed price and the R of the investor.' },
        { kind: 'choice', make: (v) => { const a = v('cc') > v('ca'), b = v('cq') > v('cf'), i = a && b ? 0 : b ? 1 : 2, no = 'Compare the two CEs of each person once more. The higher one wins.'; return choose('What do they choose?', [['Both take the bonus contract', i === 0 ? 'For both of them the bonus has the higher CE.' : no], ['The owner takes the fixed price, the investor takes the bonus', i === 1 ? 'The facts are the same. Only the risk tolerance is different.' : no], ['Both take the fixed price', i === 2 ? 'For both of them the fixed price has the higher CE.' : no]], i, { how: 'Each person takes the contract with the higher CE.' }); } },
        { kind: 'talk', make: (v) => talk('Tell the owner in two or three sentences what you advise', ['the advice for the owner', 'the CE of both contracts, not only the averages', 'what the risk costs in plain words', 'R is only a guess, so test other values'], `${v('ca') > v('cc') ? 'Take the fixed price' : 'Take the bonus contract'}. For you the fixed price is worth ${s(v('ca'), 1)} for sure, and the bonus contract ${s(v('cc'), 1)}. On average the bonus gives ${s(v('mc'), 1)}, but it can lose ${-C[0]}, and this risk costs you ${s(v('mc') - v('cc'), 1)}. Your risk tolerance is only a guess, so I would also test a higher and a lower number.`) }],
      more: (at, fill) => { // other layouts (round 7)
        const G = (c, x, R) => ({ [`${c}1`]: fill(`1-EXP(-{${x}.1}/{${R}})`), [`${c}2`]: fill(`1-EXP(-{${x}.2}/{${R}})`), [`${c}3`]: fill(`1-EXP(-{${x}.3}/{${R}})`) });
        const GN = (c, w) => ({ [`${c}1`]: `Utility of weak demand, ${w}`, [`${c}2`]: `Utility of normal demand, ${w}`, [`${c}3`]: `Utility of strong demand, ${w}` });
        const avg = (c) => fill(`{p.1}*${c}1+{p.2}*${c}2+{p.3}*${c}3`);
        const E = (x, R) => fill(`SUMPRODUCT({p},EXP(-{${x}}/{${R}}))`);
        return [
          // round 6

          // round 5
          { alt: { Q1: fill('1-{ua}'), Q2: fill('1-{uc}'), Q3: fill('1-{uq}'), [at.ca]: fill('-{R}*LN(Q1)'), [at.cc]: fill('-{R}*LN(Q2)'), [at.cq]: fill('-{Q}*LN(Q3)') }, names: { Q1: 'The number for LN, fixed price, owner: 1 minus EU', Q2: 'The number for LN, bonus contract, owner: 1 minus EU', Q3: 'The number for LN, bonus contract, investor: 1 minus EU' },
            lib: [['Q1', 'ua'], ['Q2', 'uc'], ['Q3', 'uq']].flatMap(([c, k]) => [
              { id: 'ln-copy-' + k, step: c, wrong: fill(`{${k}}`), why: 'This cell only repeats the expected utility. The step “1 minus” is missing. The utility was 1 minus EXP, so on the way back you need 1 minus the utility first.', fix: 'Take 1 minus EU, and put this number into LN.' },
              { id: 'ln-plus-' + k, step: c, wrong: fill(`1+{${k}}`), why: 'You added EU to 1. On the way back to money it must be 1 minus EU.', fix: 'Subtract EU from 1.' } ]) },
          // one layout for each row of utilities: the R of the wrong person gives the right number of another row
          ...[['M', 'a', 'R', 'ua', 'fixed price, owner'], ['N', 'c', 'R', 'uc', 'bonus contract, owner'], ['O', 'c', 'Q', 'uq', 'bonus contract, investor']].map(([col, pay, tol, eu, w]) => ({ alt: { ...G(col, pay, tol), [at[eu]]: avg(col) }, names: GN(col, w),
            lib: [['ua', 'M', 'a', 'R', 'Q', 'owner', 'investor'], ['uc', 'N', 'c', 'R', 'Q', 'owner', 'investor'], ['uq', 'O', 'c', 'Q', 'R', 'investor', 'owner']].filter((q) => q[1] === col).flatMap(([k, c, x, R, R0, who, not]) => [
              ...[[1, 'weak'], [2, 'normal'], [3, 'strong']].flatMap(([i, w]) => [
                { id: `u-r-${c}${i}`, step: `${c}${i}`, wrong: fill(`1-EXP(-{${x}.${i}}/{${R0}})`), why: `In the utility for ${w} demand you used the R of the ${not}. But this row is about the ${who}.`, fix: `Use the R of the ${who} in all three cells of the row.` },
                { id: `u-sign-${c}${i}`, step: `${c}${i}`, wrong: fill(`1-EXP({${x}.${i}}/{${R}})`), why: `In the utility for ${w} demand the minus inside EXP is missing. So a gain counts as a loss, and a loss as a gain.`, fix: 'Write minus the payoff, divided by R.' },
                { id: `u-no1-${c}${i}`, step: `${c}${i}`, wrong: fill(`EXP(-{${x}.${i}}/{${R}})`), why: `In the utility for ${w} demand the “1 minus” is missing.`, fix: 'Utility is 1 minus EXP( ).' },
                { id: `u-other-${c}${i}`, step: `${c}${i}`, wrong: fill(`1-EXP(-{${x === 'a' ? 'c' : 'a'}.${i}}/{${R}})`), why: `For ${w} demand you used the payoff of the other contract.`, fix: 'Use the payoff in the row of this contract.' }]),
              { id: `u-sign-${c}`, step: `${c}2`, over: Object.fromEntries([1, 2, 3].map((i) => [`${c}${i}`, fill(`1-EXP({${x}.${i}}/{${R}})`)])), why: 'The minus inside EXP is missing in all three utilities. So every gain counts as a loss, and a loss as a gain.', fix: 'Write minus the payoff, divided by R, inside EXP.' },
              { id: `u-sign1-${c}`, step: at['c' + k[1]], wrong: fill(`-{${R}}*LN({p.1}*EXP({${x}.1}/{${R}})+{p.2}*EXP(-{${x}.2}/{${R}})+{p.3}*EXP(-{${x}.3}/{${R}}))`), why: 'In the part for weak demand the minus inside EXP is missing. So this payoff counts with the opposite sign.', fix: 'Write the minus in front of all three payoffs, also when a payoff is negative itself.' },
              { id: `u-avg-${c}`, step: at[k], wrong: `=AVERAGE(${c}1:${c}3)`, why: 'You took the plain average of the three utilities, as if the three kinds of demand were equally likely.', fix: 'Multiply each utility by its probability, then add.' },
              { id: `u-sum-${c}`, step: at[k], wrong: `=SUM(${c}1:${c}3)`, why: 'You added the utilities without their probabilities.', fix: 'Multiply each utility by its probability first.' } ]) })),
          { alt: { M4: E('a', 'R'), M5: E('c', 'R'), M6: E('c', 'Q'), [at.ca]: fill('-{R}*LN(M4)'), [at.cc]: fill('-{R}*LN(M5)'), [at.cq]: fill('-{Q}*LN(M6)') }, names: { M4: 'Average of EXP(−x/R) for the fixed price, owner', M5: 'Average of EXP(−x/R) for the bonus contract, owner', M6: 'Average of EXP(−x/R) for the bonus contract, investor' },
            lib: [['ca', 'M4', 'R'], ['cc', 'M5', 'R'], ['cq', 'M6', 'Q']].map(([k, c, R]) => (
              { id: `e-1m-${c}`, step: at[k], wrong: fill(`-{${R}}*LN(1-${c})`), why: 'This cell is already 1 minus EU. You took 1 minus it a second time.', fix: 'Take LN of this cell directly.' })) },
        ];
      },
      slips: [
        { id: 'ca-iseu', at: 'ca', wrong: '{ua}+0', why: 'This is the expected utility. It is not money yet. The last step is missing.', fix: 'Turn it back into money: CE = −R × ln(1 − EU).' },
        { id: 'ca-uemv', at: 'ca', wrong: '1-EXP(-{ma}/{R})', why: 'You put the EMV into the utility formula. Then the risk is lost, and the result is a utility, not money.', fix: 'Work out the utility of each payoff first and average them with the probabilities. Then turn this EU back into money with LN.' },
        { id: 'ca-var1', at: 'ca', wrong: '{ma}-SUMPRODUCT({p},({a}-{ma})^2)/{R}', why: 'You used the short cut with the variance, and you left out the 2: it divides by 2 × R. The short cut is also only close to the CE when the risk is small compared with R.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        { id: 'cc-iseu', at: 'cc', wrong: '{uc}+0', why: 'This is the expected utility. It is not money yet. The last step is missing.', fix: 'Turn it back into money: CE = −R × ln(1 − EU).' },
        { id: 'cc-uemv', at: 'cc', wrong: '1-EXP(-{mc}/{R})', why: 'You put the EMV into the utility formula. Then the risk is lost, and the result is a utility, not money.', fix: 'Work out the utility of each payoff first and average them with the probabilities. Then turn this EU back into money with LN.' },
        { id: 'cc-var1', at: 'cc', wrong: '{mc}-SUMPRODUCT({p},({c}-{mc})^2)/{R}', why: 'You used the short cut with the variance, and you left out the 2: it divides by 2 × R. The short cut is also only close to the CE when the risk is small compared with R.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        { id: 'cc-lessR', at: 'cc', wrong: '{mc}-{R}', why: 'You took R off the EMV. But R is not a price for the risk. It only says how careful somebody is.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        { id: 'cq-iseu', at: 'cq', wrong: '{uq}+0', why: 'This is the expected utility. It is not money yet. The last step is missing.', fix: 'Turn it back into money: CE = −R × ln(1 − EU).' },
        { id: 'cq-uemv', at: 'cq', wrong: '1-EXP(-{mc}/{Q})', why: 'You put the EMV into the utility formula. Then the risk is lost, and the result is a utility, not money.', fix: 'Work out the utility of each payoff first and average them with the probabilities. Then turn this EU back into money with LN.' },
        { id: 'cq-var1', at: 'cq', wrong: '{mc}-SUMPRODUCT({p},({c}-{mc})^2)/{Q}', why: 'You used the short cut with the variance, and you left out the 2: it divides by 2 × R. The short cut is also only close to the CE when the risk is small compared with R.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        { id: 'cq-lessR', at: 'cq', wrong: '{mc}-{Q}', why: 'You took R off the EMV. But R is not a price for the risk. It only says how careful somebody is.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        // round 6
        { id: 'uq-z1', at: 'uq', wrong: 'SUMPRODUCT({p},1-EXP(-{a}/{Q}))', why: 'You used the payoffs of the fixed price. But the question asks what the bonus contract is worth to the investor.', fix: 'Use the row of the bonus contract, with the R of the investor.' },
        { id: 'ca-z2', at: 'ca', wrong: '{ma}-{R}', why: 'You took R off the EMV. But R is not a price for the risk. It only says how careful somebody is.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        // more (round 8)
        ...[['ca', 'a', 'R', 'ma', 'ua', 'the fixed price'], ['cc', 'c', 'R', 'mc', 'uc', 'the bonus contract'], ['cq', 'c', 'Q', 'mc', 'uq', 'the bonus contract']].flatMap(([k, x, R, m, u, nm]) => { const E = (i, sg = '-') => `{p.${i}}*EXP(${sg}{${x}.${i}}/{${R}})`; return [
          { id: k + '-signs', at: k, wrong: `-{${R}}*LN(${E(1, '')}+${E(2, '')}+${E(3, '')})`, why: 'The minus inside EXP is missing in all three parts. So gains count as losses and losses as gains.', fix: 'Write the minus in front of the payoff in all three parts.' },
          { id: k + '-prem', at: k, wrong: `{${m}}+{${R}}*LN(1-{${u}})`, why: 'This is the EMV minus the certainty equivalent. That is the risk premium: what the risk costs, not what the contract is worth.', fix: 'Stop at the certainty equivalent. Do not subtract it from the EMV.' },
          { id: k + '-emvu', at: k, wrong: `{${m}}*{${u}}`, why: 'You multiplied the EMV by the utility. But utility is not a share of the money.', fix: 'Turn the expected utility back into money with minus R times LN of (1 minus EU).' },
          { id: k + '-max', at: k, wrong: `{${u}}*MAX({${x}})`, why: 'You took the utility as a share of the best payoff. But utility follows a curve, so only the inverse formula turns it back into money.', fix: 'Use minus R times LN of (1 minus EU).' },
          { id: k + '-avgm', at: k, wrong: `AVERAGE({${x}})`, why: 'This is the plain average of the three payoffs. It uses neither the probabilities nor the risk tolerance.', fix: 'Take the expected utility and turn it back into money with LN.' },
          { id: k + '-worst', at: k, wrong: `MIN({${x}})`, why: 'You took the worst payoff. A careful owner looks at the risk, but not only at the worst case.', fix: 'Take the expected utility and turn it back into money with LN.' }]; }),
        { id: 'cq-scale', at: 'cq', wrong: '{cc}*{Q}/{R}', why: 'Your number is still built on the utilities of the owner. Only the R in front of LN is the one of the investor. But R also stands inside every utility.', fix: 'Start again with the R of the investor: the three utilities, their average, and then back to money.' },
        { id: 'cq-scale2', at: 'cq', wrong: '{cc}*{R}/{Q}', why: 'You scaled the result of the owner with the two risk tolerances. But the certainty equivalent does not move in proportion to R.', fix: 'Start again with the R of the investor: the three utilities, their average, and then back to money.' },
        { id: 'cq-fixed', at: 'cq', wrong: '-{Q}*LN(SUMPRODUCT({p},EXP(-{a}/{Q})))', why: 'You worked out the fixed-price contract for the investor. The question asks for the bonus contract.', fix: 'Use the payoffs of the bonus contract.' },
        ...[['ua', 'a', 'R'], ['uc', 'c', 'R'], ['uq', 'c', 'Q']].map(([u, x, R]) => ({ id: u + '-plain', at: u, wrong: `((1-EXP(-{${x}.1}/{${R}}))+(1-EXP(-{${x}.2}/{${R}}))+(1-EXP(-{${x}.3}/{${R}})))/3`, why: 'You took the plain average of the three utilities, as if the three demands were equally likely.', fix: 'Multiply each utility by its probability, then add.' })),
        ...[['cc', 'c', 'uc'], ['cq', 'c', 'uq']].map(([k, x, u]) => ({ id: k + '-unit', at: k, wrong: k === 'cq' ? `-${R2 / 1000}*LN(SUMPRODUCT({p},EXP(-{c}/${R2 / 1000})))` : `-${R1 / 1000}*LN(SUMPRODUCT({p},EXP(-{c}/${R1 / 1000})))`, why: 'You read R in another unit than the profits. Both are in 1,000 DKK already.', fix: 'Use R as it stands in the question.' })),
        { at: 'ca', wrong: '-{R}*LN({ua})', why: 'You took the logarithm of EU itself.', fix: 'The formula has 1 − EU inside: CE = −R × ln(1 − EU).' },
        { at: 'ca', wrong: '{ma}', why: 'This is the EMV. The EMV does not see the risk.', fix: 'Go through the utilities: EU first, then CE.' },
        { at: 'cc', wrong: '{mc}', why: 'This is the EMV. The EMV does not see the risk.', fix: 'Go through the utilities: EU first, then CE.' },
        { at: 'cq', wrong: '-{R}*LN(1-{uq})', why: 'You used the R of the owner in front of LN.', fix: 'Use the R of the investor in both places.' },
        { at: 'uq', wrong: 'SUMPRODUCT({p},1-EXP(-{c}/{R}))', why: 'You used the R of the owner inside EXP.', fix: 'Use the R of the investor in both places.' },
        // more (round 7)
        { id: 'ua-m1', at: 'ua', wrong: 'SUMPRODUCT({p},1-EXP(-{a}/{Q}))', why: 'You used the R of the wrong person inside EXP.', fix: 'The question asks for the owner. Use the R of the owner in both steps.' },
        { id: 'ua-m2', at: 'ua', wrong: 'SUMPRODUCT({p},EXP(-{a}/{R}))', why: 'The 1 minus is missing, so this is not the utility yet.', fix: 'Utility is 1 minus EXP( ).' },
        { id: 'ua-m3', at: 'ua', wrong: '1-EXP(-{ma}/{R})', why: 'You put the average money into the utility formula. Then the risk is lost.', fix: 'Take the utility of each payoff first, and average after that.' },
        { id: 'ua-m4', at: 'ua', wrong: '{p.2}*(1-EXP(-{a.2}/{R}))+{p.3}*(1-EXP(-{a.3}/{R}))', why: 'You left out weak demand.', fix: 'Add its probability times its utility too.' },
        { id: 'ua-m5', at: 'ua', wrong: '{p.1}*(1-EXP(-{a.1}/{R}))+{p.2}*(1-EXP(-{a.2}/{R}))', why: 'You left out strong demand.', fix: 'Add its probability times its utility too.' },
        { id: 'ua-m6', at: 'ua', wrong: 'SUMPRODUCT({p},1-EXP({a}/{R}))', why: 'The minus inside EXP is missing.', fix: 'Write minus the payoff, divided by R.' },
        { id: 'ua-m7', at: 'ua', wrong: 'SUM(1-EXP(-{a.1}/{R}),1-EXP(-{a.2}/{R}),1-EXP(-{a.3}/{R}))', why: 'You added the utilities without their probabilities.', fix: 'Multiply each utility by its probability first.' },
        { id: 'ca-m1', at: 'ca', wrong: '{R}*{ua}', why: 'You only multiplied EU by R. The LN step is missing.', fix: 'Take LN of 1 minus EU, and multiply it by minus R.' },
        { id: 'ca-m2', at: 'ca', wrong: '{R}*LN(1-{ua})', why: 'You forgot the minus sign in front of R.', fix: 'Start the formula with minus R.' },
        { id: 'ca-m3', at: 'ca', wrong: '-{R}*LOG(1-{ua})', why: 'You used LOG, which is the logarithm with base 10.', fix: 'Use LN. It is the opposite of EXP.' },
        { id: 'ca-m4', at: 'ca', wrong: '-LN(1-{ua})', why: 'You forgot to multiply by R.', fix: 'Put minus R in front of LN.' },
        { id: 'ca-m5', at: 'ca', wrong: '-{Q}*LN(1-{ua})', why: 'You used the R of the wrong person in front of LN.', fix: 'Use the same R as inside EXP.' },
        { id: 'ca-m6', at: 'ca', wrong: '-{R}*(1-{ua})', why: 'The LN is missing.', fix: 'Take LN of 1 minus EU, then multiply by minus R.' },
        { id: 'uc-loss', at: 'uc', wrong: '{p.1}*(1-EXP({c.1}/{R}))+{p.2}*(1-EXP(-{c.2}/{R}))+{p.3}*(1-EXP(-{c.3}/{R}))', why: 'In weak demand the bonus contract makes a loss, but your formula counts this loss as a gain. There must be two minus signs: one belongs to the formula, 1 − EXP(−x/R), and one belongs to the loss itself. You wrote only one of them.', fix: 'Minus times minus gives plus. So inside EXP the loss stands with a plus, and its utility comes out below 0.' },
        { id: 'uq-loss', at: 'uq', wrong: '{p.1}*(1-EXP({c.1}/{Q}))+{p.2}*(1-EXP(-{c.2}/{Q}))+{p.3}*(1-EXP(-{c.3}/{Q}))', why: 'In weak demand the bonus contract makes a loss, but your formula counts this loss as a gain. There must be two minus signs: one belongs to the formula, 1 − EXP(−x/R), and one belongs to the loss itself. You wrote only one of them.', fix: 'Minus times minus gives plus. So inside EXP the loss stands with a plus, and its utility comes out below 0.' },
        { id: 'cc-isfixed', at: 'cc', wrong: '-{R}*LN(1-{ua})', why: 'This is the certainty equivalent of the fixed-price contract once more. Somewhere on the way to this cell the profits of the fixed-price row are used, and not those of the bonus row.', fix: 'Check the range in the step with EXP: for this answer it must be the row of the contract with a bonus.' },
        { id: 'cq-isfixed', at: 'cq', wrong: '-{Q}*LN(1-SUMPRODUCT({p},1-EXP(-{a}/{Q})))', why: 'You worked with the profits of the fixed-price row. But this answer is about the contract with a bonus.', fix: 'Use the row of the contract with a bonus, with the R of the investor.' },
        { id: 'uc-m1', at: 'uc', wrong: 'SUMPRODUCT({p},1-EXP(-{c}/{Q}))', why: 'You used the R of the wrong person inside EXP.', fix: 'The question asks for the owner. Use the R of the owner in both steps.' },
        { id: 'uc-m2', at: 'uc', wrong: 'SUMPRODUCT({p},EXP(-{c}/{R}))', why: 'The 1 minus is missing, so this is not the utility yet.', fix: 'Utility is 1 minus EXP( ).' },
        { id: 'uc-m3', at: 'uc', wrong: '1-EXP(-{mc}/{R})', why: 'You put the average money into the utility formula. Then the risk is lost.', fix: 'Take the utility of each payoff first, and average after that.' },
        { id: 'uc-m4', at: 'uc', wrong: '{p.2}*(1-EXP(-{c.2}/{R}))+{p.3}*(1-EXP(-{c.3}/{R}))', why: 'You left out weak demand.', fix: 'Add its probability times its utility too.' },
        { id: 'uc-m5', at: 'uc', wrong: '{p.1}*(1-EXP(-{c.1}/{R}))+{p.2}*(1-EXP(-{c.2}/{R}))', why: 'You left out strong demand.', fix: 'Add its probability times its utility too.' },
        { id: 'uc-m6', at: 'uc', wrong: 'SUMPRODUCT({p},1-EXP({c}/{R}))', why: 'The minus inside EXP is missing.', fix: 'Write minus the payoff, divided by R.' },
        { id: 'uc-m7', at: 'uc', wrong: 'SUM(1-EXP(-{c.1}/{R}),1-EXP(-{c.2}/{R}),1-EXP(-{c.3}/{R}))', why: 'You added the utilities without their probabilities.', fix: 'Multiply each utility by its probability first.' },
        { id: 'cc-m1', at: 'cc', wrong: '{R}*{uc}', why: 'You only multiplied EU by R. The LN step is missing.', fix: 'Take LN of 1 minus EU, and multiply it by minus R.' },
        { id: 'cc-m2', at: 'cc', wrong: '{R}*LN(1-{uc})', why: 'You forgot the minus sign in front of R.', fix: 'Start the formula with minus R.' },
        { id: 'cc-m3', at: 'cc', wrong: '-{R}*LOG(1-{uc})', why: 'You used LOG, which is the logarithm with base 10.', fix: 'Use LN. It is the opposite of EXP.' },
        { id: 'cc-m4', at: 'cc', wrong: '-LN(1-{uc})', why: 'You forgot to multiply by R.', fix: 'Put minus R in front of LN.' },
        { id: 'cc-m5', at: 'cc', wrong: '-{Q}*LN(1-{uc})', why: 'You used the R of the wrong person in front of LN.', fix: 'Use the same R as inside EXP.' },
        { id: 'cc-m6', at: 'cc', wrong: '-{R}*(1-{uc})', why: 'The LN is missing.', fix: 'Take LN of 1 minus EU, then multiply by minus R.' },
        { id: 'uq-m1', at: 'uq', wrong: 'SUMPRODUCT({p},EXP(-{c}/{Q}))', why: 'The 1 minus is missing, so this is not the utility yet.', fix: 'Utility is 1 minus EXP( ).' },
        { id: 'uq-m2', at: 'uq', wrong: '1-EXP(-{mc}/{Q})', why: 'You put the average money into the utility formula. Then the risk is lost.', fix: 'Take the utility of each payoff first, and average after that.' },
        { id: 'uq-m3', at: 'uq', wrong: '{p.2}*(1-EXP(-{c.2}/{Q}))+{p.3}*(1-EXP(-{c.3}/{Q}))', why: 'You left out weak demand.', fix: 'Add its probability times its utility too.' },
        { id: 'uq-m4', at: 'uq', wrong: '{p.1}*(1-EXP(-{c.1}/{Q}))+{p.2}*(1-EXP(-{c.2}/{Q}))', why: 'You left out strong demand.', fix: 'Add its probability times its utility too.' },
        { id: 'uq-m5', at: 'uq', wrong: 'SUMPRODUCT({p},1-EXP({c}/{Q}))', why: 'The minus inside EXP is missing.', fix: 'Write minus the payoff, divided by R.' },
        { id: 'uq-m6', at: 'uq', wrong: 'SUM(1-EXP(-{c.1}/{Q}),1-EXP(-{c.2}/{Q}),1-EXP(-{c.3}/{Q}))', why: 'You added the utilities without their probabilities.', fix: 'Multiply each utility by its probability first.' },
        { id: 'cq-m1', at: 'cq', wrong: '{Q}*{uq}', why: 'You only multiplied EU by R. The LN step is missing.', fix: 'Take LN of 1 minus EU, and multiply it by minus R.' },
        { id: 'cq-m2', at: 'cq', wrong: '{Q}*LN(1-{uq})', why: 'You forgot the minus sign in front of R.', fix: 'Start the formula with minus R.' },
        { id: 'cq-m3', at: 'cq', wrong: '-{Q}*LOG(1-{uq})', why: 'You used LOG, which is the logarithm with base 10.', fix: 'Use LN. It is the opposite of EXP.' },
        { id: 'cq-m4', at: 'cq', wrong: '-LN(1-{uq})', why: 'You forgot to multiply by R.', fix: 'Put minus R in front of LN.' },
        { id: 'cq-m5', at: 'cq', wrong: '-{Q}*(1-{uq})', why: 'The LN is missing.', fix: 'Take LN of 1 minus EU, then multiply by minus R.' },
        { id: 'ca-m7', at: 'ca', wrong: '{ma}-SUMPRODUCT({p},({a}-{ma})^2)/(2*{R})', why: 'You used the short cut with the variance. It is only close to the CE when the risk is small compared with R.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        { id: 'cc-m7', at: 'cc', wrong: '{mc}-SUMPRODUCT({p},({c}-{mc})^2)/(2*{R})', why: 'You used the short cut with the variance. It is only close to the CE when the risk is small compared with R.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        { id: 'cq-m6', at: 'cq', wrong: '{mc}-SUMPRODUCT({p},({c}-{mc})^2)/(2*{Q})', why: 'You used the short cut with the variance. It is only close to the CE, not exact.', fix: 'Go through the utilities: EU first, then back to money with LN.' },
        { id: 'cc-m8', at: 'cc', wrong: '-{R}*LN({uc})', why: 'You took LN of EU itself.', fix: 'Take LN of 1 minus EU.' },
        { id: 'cq-m7', at: 'cq', wrong: '-{Q}*LN({uq})', why: 'You took LN of EU itself.', fix: 'Take LN of 1 minus EU.' },
        { id: 'cq-m8', at: 'cq', wrong: '{mc}', why: 'This is the EMV. Even a bold investor gives up a little for the risk.', fix: 'Go through the utilities with the R of the investor.' },
        { id: 'cq-m9', at: 'cq', wrong: '{cc}', why: 'This is the CE of the owner.', fix: 'Do the steps again with the R of the investor.' },
        { id: 'cq-m10', at: 'cq', wrong: '{ca}', why: 'This is the CE of the fixed-price contract.', fix: 'The question asks for the bonus contract, with the R of the investor.' },
      ],
      meaning: (v) => `The owner takes the ${v('ca') > v('cc') ? 'fixed price' : 'bonus'}: the CE of the fixed price is ${s(v('ca'), 1)}, and the CE of the bonus is ${s(v('cc'), 1)}. The investor takes the ${v('cf') > v('cq') ? 'fixed price' : 'bonus'}: here the two numbers are ${s(v('cf'), 1)} and ${s(v('cq'), 1)}. ${(v('ca') > v('cc')) !== (v('cf') > v('cq')) ? 'Neither of them is wrong.' : 'This time both choose the same.'} A good analysis shows the numbers and leaves the taste for risk to the person who carries it.`,
    };
  },
};

const insurance = {
  id: 'insurance', title: 'How much should you pay for insurance?', ch: 'Risk aversion',
  gen(r) {
    const f = firm(r), pl = r.step(0.01, 0.06, 0.005), L = r.step(300, 900, 50), R = Math.round(L / r.pick([0.8, 1, 1.25, 1.5, 2]) / 10) * 10, load = r.pick([1.2, 1.3, 1.5, 1.8, 2.2, 2.6]), pr = Math.round(pl * L * load * 2) / 2;
    return {
      text: `<p>${f} sends goods by ship. The chance that a load is lost at sea is ${ps(pl)}. Then the firm loses ${L}. Insurance for one trip costs ${pr}. (All money in 1,000 DKK.) The firm uses exponential utility with a risk tolerance of R = ${R}. (Keep at least 4 decimals of every utility.)</p><p>What is the expected loss without insurance? What is the most the firm should pay for the insurance? Should it buy at this price?</p>`,
      how: 'Without insurance there are two outcomes: 0 and minus the loss. The expected loss is the average: chance × loss. In the next boxes you find the certainty equivalent of this gamble, to see what safety is worth to the firm.',
      vars: `P(lost) = ${ps(pl)} · x = −${L} or x = 0 · R = ${R} · price = ${pr}`,
      data: [['Chance the load is lost', K('p', pl)], ['Loss', K('L', L)], ['Risk tolerance R', K('R', R)], ['Price of the insurance', K('pr', pr)]],
      steps: [
        S('el', 'Expected loss', '{p}*{L}', 'chance times loss', 'n2'),
        S('u', 'Utility of losing the load', '1-EXP(-(-{L})/{R})', 'x is minus the loss. Two minus signs give a plus inside EXP.', 'p4'),
        S('eu', 'Expected utility without insurance', '{p}*{u}+(1-{p})*0', 'chance of a lost load times its utility. In all other cases x is 0, and the utility of 0 is 0.', 'p4'),
        S('ce', 'Certainty equivalent', '-{R}*LN(1-{eu})', 'back to money. It is negative: a sure loss that feels just as bad as the gamble.', 'n2'),
        S('mx', 'Most to pay', '-{ce}', 'the same amount without the minus', 'n2'),
      ],
      check: (v) => Math.abs(v('mx') - pr) > 0.06 * pr && pr > 1,
      answers: [{ label: 'Expected loss without insurance', of: 'el' }, { label: 'Expected utility without insurance', of: 'eu', dp: 4, how: 'The loss is a negative x: x = −loss. Then −x/R becomes positive inside EXP. The utility of 0 is 0.' }, { label: 'Most the firm should pay', of: 'mx', how: 'Turn EU back into money: CE = −R × ln(1 − EU). It is a negative number: a sure loss that feels just as bad as the gamble. The most to pay is this number without the minus.' },
        { kind: 'choice', make: (v) => { const y = v('mx') > pr; return choose(`Should the firm buy the insurance for ${pr}?`, [['Yes', y ? 'The price is below the most it should pay.' : 'The price is above the most it should pay.'], ['No', y ? 'The price is higher than the expected loss, but being safe is worth more than that to this firm.' : 'The firm would pay something extra for safety, but not this much.']], y ? 0 : 1, { how: 'Compare the price with the most the firm should pay. Buy only if the price is lower.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 5
          { alt: { Q1: fill('1-{eu}'), [at.ce]: fill('-{R}*LN(Q1)') }, names: { Q1: 'The number for LN: 1 minus the expected utility' },
            lib: [
              { id: 'ln-copy', step: 'Q1', wrong: fill('{eu}'), why: 'This cell only repeats the expected utility. The step “1 minus” is missing. The utility was 1 minus EXP, so on the way back you need 1 minus the utility first.', fix: 'Take 1 minus EU, and put this number into LN.' },
              { id: 'ln-plus', step: 'Q1', wrong: fill('1+{eu}'), why: 'You added EU to 1. On the way back to money it must be 1 minus EU.', fix: 'Subtract EU from 1.' },
              { id: 'ln-turn', step: 'Q1', wrong: fill('{eu}-1'), why: 'You subtracted the wrong way round. LN cannot work with a number below 0.', fix: 'Take 1 minus EU.' } ] },
          // round 5
          { alt: { P1: '=0', [at.eu]: fill('{p}*{u}+(1-{p})*P1') }, names: { P1: 'Utility of a good trip: nothing is lost, so x is 0 and the utility is 0' },
            lib: [
              { id: 'good-price', step: 'P1', wrong: fill('1-EXP({pr}/{R})'), why: 'You used the price of the insurance for the trips that go well. But this step is about the firm without insurance. A good trip costs nothing extra then, so x is 0.', fix: 'Put 0 in the place of the price. The utility of 0 is 0.' },
              { id: 'good-price-plus', step: 'P1', wrong: fill('1-EXP(-{pr}/{R})'), why: 'You used the price of the insurance as if it were a gain on a good trip. But without insurance a good trip changes nothing, so x is 0.', fix: 'Put 0 in the place of the price. The utility of 0 is 0.' },
              { id: 'good-one', step: 'P1', wrong: fill('EXP(0*{R})'), why: 'You gave a good trip a utility of 1. EXP(0) is 1, but the utility is 1 minus that.', fix: 'The utility of 0 is 0.' },
              { id: 'good-loss', step: 'P1', wrong: fill('1-EXP(-{L}/{R})'), why: 'You counted a good trip as if the firm won the value of the load. But nothing is won. The firm just does not lose it.', fix: 'For a good trip x is 0, and the utility of 0 is 0.' } ] },
          { alt: { M1: fill('{L}/{R}'), [at.u]: '=1-EXP(M1)' }, names: { M1: 'The number inside EXP: loss divided by R (plus, because x is minus the loss)' },
            lib: [
              { id: 'in-turn', step: 'M1', wrong: fill('{R}/{L}'), why: 'You turned the division round.', fix: 'Divide the loss by R, not R by the loss.' },
              { id: 'in-diff', step: 'M1', wrong: fill('({L}-{pr})/{R}'), why: 'You took the price of the insurance off the loss. But this is the case without insurance, so the firm loses the full amount and pays no price.', fix: 'Use only the loss, divided by R.' },
              { id: 'in-price', step: 'M1', wrong: fill('({L}+{pr})/{R}'), why: 'You added the price of the insurance to the loss. Without insurance the firm does not pay it.', fix: 'Use only the loss, divided by R.' },
              { id: 'in-neg', step: 'M1', wrong: fill('-{L}/{R}'), why: 'You used the loss as if it were a gain.', fix: 'x is minus the loss, and the formula has one more minus. This gives a plus.' } ] },
          { alt: { M2: fill('{L}+0'), [at.u]: fill('1-EXP(M2/{R})') }, names: { M2: 'What the firm loses without insurance when the load is lost' },
            lib: [
              { id: 'loss-price', step: 'M2', wrong: fill('{L}+{pr}'), why: 'You added the price of the insurance to the loss. Without insurance the firm does not pay it.', fix: 'Use only the loss.' },
              { id: 'loss-less', step: 'M2', wrong: fill('{L}-{pr}'), why: 'You took the price of the insurance off the loss. Without insurance the firm does not pay it.', fix: 'Use only the loss.' } ] },
          { alt: { M3: fill('{p}*EXP({L}/{R})+(1-{p})'), [at.mx]: fill('{R}*LN(M3)') }, names: { M3: 'Average of EXP(−x/R): the lost load and the good trip, with their chances' },
            lib: [{ id: 'avg-good', step: 'M3', wrong: fill('{p}*EXP({L}/{R})'), why: 'You left out the good trips. EXP(0) is 1, not 0.', fix: 'Add 1 minus the chance of a loss.' }] },
        ];
      },
      slips: [
        { id: 'eu-turn', at: 'eu', wrong: '{p}*(EXP({L}/{R})-1)', why: 'You turned the utility formula round, so the utility of a loss came out above 0. A loss must have a utility below 0.', fix: 'The utility is 1 minus EXP, not EXP minus 1.' },
        { id: 'u-turn', at: 'u', wrong: 'EXP({L}/{R})-1', why: 'You turned the utility formula round, so the utility of a loss came out above 0. A loss must have a utility below 0.', fix: 'The utility is 1 minus EXP, not EXP minus 1.' },
        { id: 'eu-price', at: 'eu', wrong: '1-EXP({pr}/{R})', why: 'You worked out the utility of paying the price of the insurance. But this question is about the firm without insurance: it pays no price, and it can lose the whole load.', fix: 'Use the loss in the utility formula, and multiply by the chance that the load is lost.' },
        { id: 'eu-price2', at: 'eu', wrong: '1-EXP(-{pr}/{R})', why: 'You put the price of the insurance into the utility formula. But this question is about the firm without insurance: it pays no price, and it can lose the whole load.', fix: 'Use the loss in the utility formula, and multiply by the chance that the load is lost.' },
        // round 6
        { id: 'u-z1', at: 'u', wrong: '1-EXP(({L}-{pr})/{R})', why: 'You took the price of the insurance off the loss. But this is the case without insurance, so the firm loses the full amount and pays no price.', fix: 'Use the full loss, divided by R.' },
        { id: 'mx-z2', at: 'mx', wrong: 'LN(1-{eu})', why: 'You forgot to multiply by R. LN alone is not an amount of money.', fix: 'Multiply LN of 1 minus EU by R.' },
        // round 5
        { id: 'ce-copy', at: 'ce', wrong: '{eu}+0', why: 'This is still a utility, not money.', fix: 'Turn it back into money with minus R times LN of 1 minus EU.' },
        { id: 'ce-loss', at: 'ce', wrong: '-{L}*LN(1-{eu})', why: 'You multiplied by the loss. The way back to money needs the same R as the utility.', fix: 'Put minus R in front of LN.' },
        { id: 'ce-price', at: 'ce', wrong: '-{pr}*LN(1-{eu})', why: 'You multiplied by the price of the insurance. The way back to money needs R.', fix: 'Put minus R in front of LN.' },
        // more (round 8)
        ...[10, 0.1].flatMap((z) => { const v = +(pl * z).toFixed(6), t = z > 1 ? 'large' : 'small'; return [
          { id: 'el-copied' + z, at: 'el', wrong: `${v}*${L}`, why: `The formula is right, but it works with a chance that is ten times too ${t}. The decimal point of the percent slipped in your copy.`, fix: 'Write the chance of the question again: one percent is 0.01.' },
          { id: 'eu-copied' + z, at: 'eu', wrong: `${v}*(1-EXP(${L}/${R}))`, why: `The formula is right, but it works with a chance that is ten times too ${t}. The decimal point of the percent slipped in your copy.`, fix: 'Write the chance of the question again: one percent is 0.01.' },
          { id: 'mx-copied' + z, at: 'mx', wrong: `${R}*LN(1-${v}*(1-EXP(${L}/${R})))`, why: `The formulas are right, but they work with a chance that is ten times too ${t}. The decimal point of the percent slipped in your copy.`, fix: 'Write the chance of the question again: one percent is 0.01.' }]; }),
        { id: 'eu-lin', at: 'eu', wrong: '-{el}/{R}', why: 'You divided the expected loss by R. That is not a utility. The utility formula 1 − EXP(−x/R) is missing, so your number does not show how much a very large loss hurts.', fix: 'Take the utility of the full loss with 1 − EXP(loss ÷ R). Then multiply it by the chance of losing the load.' },
        { id: 'eu-lin2', at: 'eu', wrong: '{el}/{R}', why: 'You divided the expected loss by R. That is not a utility. The utility formula 1 − EXP(−x/R) is missing. And a loss must give a utility below 0.', fix: 'Take the utility of the full loss with 1 − EXP(loss ÷ R). Then multiply it by the chance of losing the load.' },
        { id: 'eu-lin3', at: 'eu', wrong: '-{el}', why: 'This is the expected loss with a minus, so it is money and not a utility. The utility formula is not used.', fix: 'Take the utility of the full loss with 1 − EXP(loss ÷ R). Then multiply it by the chance of losing the load.' },
        { id: 'eu-avgloss', at: 'eu', wrong: '1-EXP({el}/{R})', why: 'You took the utility of the average loss. But the average loss never happens: the firm loses the whole load or nothing. This way the risk disappears.', fix: 'Take the utility of the full loss first. Then multiply it by the chance of losing the load.' },
        { id: 'mx-n1', at: 'mx', wrong: '-{ce}-{pr}', why: 'You took off the price of the insurance. This is what the firm gains when it buys, not the highest price it should pay.', fix: 'Leave the price out. Compare it with your answer after that.' },
        { id: 'mx-n2', at: 'mx', wrong: '-{ce}+{pr}', why: 'You added the price of the insurance. But the most the firm should pay does not depend on the price that is asked.', fix: 'Leave the price out: the answer is the certainty equivalent without its minus.' },
        { id: 'mx-n3', at: 'mx', wrong: '{L}', why: 'This is the full loss. The firm would pay so much only if the load were lost for sure.', fix: 'Take the certainty equivalent without its minus.' },
        { id: 'mx-n4', at: 'mx', wrong: '{R}*LN(1+{p}*(1-EXP(-{L}/{R})))', why: 'You worked with the loss as if it were a gain.', fix: 'x is minus the loss. In the utility formula two minus signs give a plus inside EXP.' },
        { id: 'mx-n5', at: 'mx', wrong: '{el}+{pr}', why: 'You added the expected loss and the price. Neither of them shows how careful the firm is.', fix: 'Work with the utilities: the most to pay is the certainty equivalent without its minus.' },
        { id: 'mx-n6', at: 'mx', wrong: '{p}*{L}*(1+{L}/{R})', why: 'You used a home-made extra for the risk on top of the expected loss.', fix: 'Take the expected utility and turn it back into money with LN.' },
        { id: 'el-goodtrips', at: 'el', wrong: '{p}*{L}+(1-{p})*{pr}', why: 'You added the price of the insurance for the trips that go well. But this question is about no insurance, so a good trip costs nothing.', fix: 'Take only chance times loss.' },
        { id: 'el-n1', at: 'el', wrong: '-{p}*{L}', why: 'The size is right. But the question asks how large the loss is on average, so write it without a minus.', fix: 'Take chance times loss.' },
        { id: 'el-n2', at: 'el', wrong: '{L}/2', why: 'You took half of the loss, as if the chance were 50%. The question gives the real chance.', fix: 'Multiply the loss by the chance that the load is lost.' },
        { id: 'el-n3', at: 'el', wrong: '{p}*{L}-(1-{p})*{pr}', why: 'You mixed the price of the insurance into the loss. Without insurance the firm does not pay it.', fix: 'Take only chance times loss.' },
        { id: 'eu-n1', at: 'eu', wrong: '{p}*{u}+(1-{p})*(1-EXP({pr}/{R}))', why: 'You used the price of the insurance for the trips that go well. Without insurance a good trip costs nothing extra, so its utility is 0.', fix: 'Use 0 for the good trips.' },
        { id: 'eu-n2', at: 'eu', wrong: '{p}*(1-EXP(-{L}/{R}))', why: 'You used the loss as if it were a gain, so the utility came out above 0.', fix: 'x is minus the loss. Together with the minus of the formula this gives a plus inside EXP.' },
        { at: 'u', wrong: '1-EXP(-{L}/{R})', why: 'You used the loss as if it were a gain.', fix: 'Use x = −loss, so the number inside EXP becomes positive.' },
        { at: 'mx', wrong: '{el}', why: 'This is the expected loss. A risk-neutral firm would pay no more than this.', fix: 'This firm is risk-averse. Use the certainty equivalent.' },
        { at: 'mx', wrong: '{ce}', why: 'This is the certainty equivalent with its minus sign.', fix: 'The question is how much to pay, so drop the minus.' },
        // more (round 7)
        { id: 'el-m1', at: 'el', wrong: '{L}', why: 'This is the full loss. It only happens when the load is lost.', fix: 'Multiply it by the chance.' },
        { id: 'el-m2', at: 'el', wrong: '(1-{p})*{L}', why: 'You used the chance that the load arrives.', fix: 'Use the chance that it is lost.' },
        { id: 'el-m3', at: 'el', wrong: '{p}*({L}+{pr})', why: 'You added the price of the insurance to the loss. Without insurance the firm does not pay it.', fix: 'Use only the loss.' },
        { id: 'el-m4', at: 'el', wrong: '{p}*{L}+{pr}', why: 'You added the price of the insurance. Without insurance the firm does not pay it.', fix: 'Use only the chance times the loss.' },
        { id: 'el-m5', at: 'el', wrong: '{p}*{L}-{pr}', why: 'You subtracted the price of the insurance. Without insurance the firm does not pay it.', fix: 'Use only the chance times the loss.' },
        { id: 'el-m6', at: 'el', wrong: '{p}*10*{L}', why: 'The chance is ten times too large.', fix: 'Check the decimal point when you copy the percent.' },
        { id: 'el-m7', at: 'el', wrong: '{p}/10*{L}', why: 'The chance is ten times too small.', fix: 'Check the decimal point when you copy the percent.' },
        { id: 'u-m1', at: 'u', wrong: '-EXP({L}/{R})', why: 'You left out the 1 in the utility formula.', fix: 'Utility is 1 minus EXP( ).' },
        { id: 'u-m2', at: 'u', wrong: 'EXP({L}/{R})', why: 'The “1 minus” in front of EXP is missing.', fix: 'Utility is 1 minus EXP( ).' },
        { id: 'u-m3', at: 'u', wrong: 'EXP({L}/{R})-1', why: 'The sign is wrong. The utility of a loss is negative.', fix: 'Write 1 minus EXP( ), not the other way round.' },
        { id: 'u-m4', at: 'u', wrong: '1-EXP({R}/{L})', why: 'You turned the division round.', fix: 'Divide the loss by R, not R by the loss.' },
        { id: 'u-m5', at: 'u', wrong: '1-EXP(({L}+{pr})/{R})', why: 'You added the price of the insurance to the loss. Without insurance the firm does not pay it.', fix: 'Use only the loss.' },
        { id: 'u-m6', at: 'u', wrong: '1-EXP({p}*{L}/{R})', why: 'You put the chance inside the utility. Then the risk is lost.', fix: 'Use the full loss here. The chance comes in the next step.' },
        { id: 'u-m7', at: 'u', wrong: '-{L}/{R}', why: 'You did not use EXP.', fix: 'Utility is 1 minus EXP of the loss divided by R.' },
        { id: 'eu-m1', at: 'eu', wrong: '{u}', why: 'This is the utility of losing the load. But most trips go well.', fix: 'Multiply it by the chance that the load is lost.' },
        { id: 'eu-m2', at: 'eu', wrong: '(1-{p})*{u}', why: 'You used the chance that the load arrives.', fix: 'Use the chance that it is lost.' },
        { id: 'eu-m3', at: 'eu', wrong: '{p}*{u}+(1-{p})*1', why: 'You gave a good trip a utility of 1.', fix: 'A result of 0 has a utility of 0.' },
        { id: 'eu-m4', at: 'eu', wrong: '{p}*{u}+(1-{p})*(1-EXP(-{pr}/{R}))', why: 'You used the price of the insurance for a good trip. Without insurance a good trip gives 0.', fix: 'The utility of 0 is 0.' },
        { id: 'ce-m1', at: 'ce', wrong: '{R}*LN(1-{eu})', why: 'You forgot the minus sign in front of R.', fix: 'Start with minus R. The certainty equivalent is negative here.' },
        { id: 'ce-m2', at: 'ce', wrong: '-{R}*LOG(1-{eu})', why: 'You used LOG, which is the logarithm with base 10.', fix: 'Use LN. It is the opposite of EXP.' },
        { id: 'ce-m3', at: 'ce', wrong: '-LN(1-{eu})', why: 'You forgot to multiply by R.', fix: 'Put minus R in front of LN.' },
        { id: 'ce-m4', at: 'ce', wrong: '{R}*{eu}', why: 'You only multiplied EU by R. The LN step is missing.', fix: 'Take LN of 1 minus EU, and multiply it by minus R.' },
        { id: 'ce-m5', at: 'ce', wrong: '-{R}*LN(1+{eu})', why: 'You wrote 1 plus EU.', fix: 'It must be 1 minus EU.' },
        { id: 'mx-m1', at: 'mx', wrong: '{eu}*{L}', why: 'You multiplied EU by the loss. This does not turn it back into money.', fix: 'Take LN of 1 minus EU, times R.' },
        { id: 'mx-m2', at: 'mx', wrong: '-{eu}*{L}', why: 'You multiplied EU by the loss. This does not turn it back into money.', fix: 'Take LN of 1 minus EU, times R.' },
        { id: 'mx-m3', at: 'mx', wrong: '-{R}*{eu}', why: 'You only multiplied EU by R. The LN step is missing.', fix: 'Take LN of 1 minus EU, times R.' },
        { id: 'mx-m4', at: 'mx', wrong: '-{eu}', why: 'This is the utility without its minus. It is not money yet.', fix: 'Turn it back into money with LN and R first.' },
        { id: 'mx-m5', at: 'mx', wrong: '-{ce}-{el}', why: 'This is only the extra above the expected loss.', fix: 'The most to pay is the full amount: the certainty equivalent without the minus.' },
        { id: 'mx-m6', at: 'mx', wrong: '-{ce}+{el}', why: 'You added the expected loss. It is already inside the certainty equivalent.', fix: 'Use the certainty equivalent without the minus.' },
        { id: 'mx-m7', at: 'mx', wrong: '{pr}', why: 'This is the price they ask, not what the insurance is worth to the firm.', fix: 'Use the certainty equivalent without the minus.' },
      ],
      meaning: (v) => `${v('mx') > pr ? `Yes, buy it: the price of ${pr} is below ${s(v('mx'), 2)}, the most the firm should pay.` : `No, do not buy it: the price of ${pr} is above ${s(v('mx'), 2)}, the most the firm should pay.`} The expected loss is only ${s(v('el'), 2)}. A risk-averse firm pays more than that to be safe, but not more than ${s(v('mx'), 2)}. The insurance company earns the difference between the price and the expected loss, on average.`,
    };
  },
};

const test = {
  id: 'find-r', title: 'Find your own risk tolerance', ch: 'Risk aversion',
  gen(r) {
    const who = person(r), X = r.step(100, 400, 20), pw = r.step(0.5, 0.7, 0.05), w = Math.round(X * r.step(0.8, 1.6, 0.1) / 5) * 5, l = Math.round(X * r.step(0.2, 0.6, 0.1) / 5) * 5, sell = Math.round(w * r.step(0.05, 0.45, 0.05) / 5) * 5;
    return {
      text: `<p>${who} does not know their own R. A quick test helps: imagine a coin flip where you <b>win X or lose half of X</b>. Raise X until you only just say yes. This X is a good estimate of R (the lesson shows why). For ${who} the largest X is ${X}. (All money in 1,000 DKK.)</p><p>Now a real deal: with a chance of ${ps(pw)} it gives ${w}, otherwise it loses ${l}. Somebody offers ${sell} for the deal today.</p><p>Find the EMV of the deal and its certainty equivalent for ${who}. (Keep at least 4 decimals of every utility.) Should ${who} keep the deal or sell it?</p>`,
      how: `The EMV is the average payoff, weighted with the chances: chance of a gain times the gain, minus chance of a loss times the loss. You do not need R for it. In the next box you use R = ${X}.`,
      vars: `R = ${X} · P(gain) = ${ps(pw)} · gain = ${w} · loss = ${l} · offer = ${sell}`,
      data: [['Largest X in the test', K('R', X)], ['Chance of a gain', K('p', pw)], ['Gain', K('w', w)], ['Loss', K('l', l)], ['Offer today', K('o', sell)]],
      steps: [
        S('emv', 'EMV of the deal', '{p}*{w}-(1-{p})*{l}', 'each payoff times its chance, added up', 'n2'),
        S('eu', 'Expected utility', '{p}*(1-EXP(-{w}/{R}))+(1-{p})*(1-EXP({l}/{R}))', 'the utility of each result times its chance, added up. For the loss, x is negative, so the sign inside EXP becomes plus.', 'p4'),
        S('ce', 'Certainty equivalent', '-{R}*LN(1-{eu})', 'back to money', 'n2'),
      ],
      check: (v) => Math.abs(v('ce') - sell) > 3 && v('ce') > 3 && sell > 0,
      answers: [{ label: 'EMV of the deal', of: 'emv' }, { label: 'Certainty equivalent', of: 'ce', how: 'Three steps. Turn both results into utility with U(x) = 1 − e^(−x/R). Average them with the chances: this is EU. Turn it back into money with CE = −R × ln(1 − EU). For the loss, x is negative.' },
        { kind: 'choice', make: (v) => { const k = v('ce') > sell; return choose('Keep the deal or sell it?', [['Keep it', k ? 'The deal is worth more to them than the offer.' : 'The offer is higher than what the deal is worth to them.'], [`Sell it for ${sell}`, k ? 'The offer is lower than the certainty equivalent.' : v('emv') > sell ? 'The average is higher than the offer, but the risk makes the deal worth less.' : Math.abs(v('emv') - sell) < 1e-9 ? 'The offer is as high as the average, and it has no risk.' : 'The offer is even higher than the average.']], k ? 0 : 1, { how: 'The certainty equivalent is what the deal is worth to this person. Is the offer higher or lower?' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 6
          // a chance of 50%: many add the two results and divide by 2
          ...[{ alt: { ...(pw === 0.5 ? { [at.emv]: fill('({w}-{l})/2') } : {}), M2: fill('1-EXP(-{w}/{R})'), M3: fill('1-EXP({l}/{R})'), [at.eu]: pw === 0.5 ? '=(M2+M3)/2' : fill('{p}*M2+(1-{p})*M3'), Q1: fill('1-{eu}'), Q2: '=LN(Q1)', [at.ce]: fill('-{R}*Q2') },
            names: { M2: 'Utility of the gain', M3: 'Utility of the loss (negative)', Q1: 'The number for LN: 1 minus the expected utility', Q2: 'LN of 1 minus the expected utility' },
            lib: [
              { id: 'q-copy', step: 'Q1', wrong: fill('{eu}'), why: 'This cell only repeats the expected utility. The step “1 minus” is missing.', fix: 'Take 1 minus EU, and put this number into LN.' },
              { id: 'q-lneu', step: 'Q2', wrong: fill('LN({eu})'), why: 'You took LN of EU itself. Utility was 1 minus EXP, so on the way back you need 1 minus EU first.', fix: 'Take LN of 1 minus EU.' },
              { id: 'q-halfr', step: 'M3', wrong: fill('1-EXP({l}/({R}/2))'), why: 'For the loss you divided by half of R. In the test you can lose half of X, but R is X itself.', fix: 'Use the full X as R for both results.' },
              { id: 'q-sum', step: at.eu, wrong: '=M2+M3', why: 'You added the two utilities. But only one of the two results will happen, each with its own chance.', fix: 'Multiply each utility by its chance first, then add. With a chance of 50% you can also divide the sum by 2.' },
              { id: 'q-emv', step: at.emv, wrong: fill('({w}+{l})/2'), why: 'You counted the loss as a gain.', fix: 'Subtract the loss from the gain before you divide by 2.' } ] }],

          // round 5
          { alt: { Q1: fill('1-{eu}'), [at.ce]: fill('-{R}*LN(Q1)') }, names: { Q1: 'The number for LN: 1 minus the expected utility' },
            lib: [
              { id: 'ln-copy', step: 'Q1', wrong: fill('{eu}'), why: 'This cell only repeats the expected utility. The step “1 minus” is missing. The utility was 1 minus EXP, so on the way back you need 1 minus the utility first.', fix: 'Take 1 minus EU, and put this number into LN.' },
              { id: 'ln-plus', step: 'Q1', wrong: fill('1+{eu}'), why: 'You added EU to 1. On the way back to money it must be 1 minus EU.', fix: 'Subtract EU from 1.' },
              { id: 'ln-turn', step: 'Q1', wrong: fill('{eu}-1'), why: 'You subtracted the wrong way round. LN cannot work with a number below 0.', fix: 'Take 1 minus EU.' } ] },
          // round 5
          { alt: { P1: fill('{p}*({w}-{emv})^2+(1-{p})*(-{l}-{emv})^2'), P2: fill('{p}*EXP(-{w}/{R})+(1-{p})*EXP({l}/{R})'), [at.ce]: fill('-{R}*LN(P2)') }, names: { P1: 'Variance of the deal: squared distances from the EMV times their chances', P2: 'Average of EXP(−x/R): this is 1 minus the expected utility', [at.ce]: 'Certainty equivalent: back to money with minus R times LN' },
            lib: [
              { id: 'rule-1r', step: at.ce, wrong: fill('{emv}-P1/{R}'), why: 'You used the short cut EMV minus variance divided by R. The short cut needs 2 times R below the line, so your risk part is twice too large. And the short cut is only close, not exact.', fix: 'Use the exact way: utility of both results, the average with the chances, and then back to money.' },
              { id: 'rule-2r', step: at.ce, wrong: fill('{emv}-P1/(2*{R})'), why: 'You used the short cut with the variance. It is close to the right number, but not exact when the amounts are large compared with R.', fix: 'Use the exact way: utility of both results, the average with the chances, and then back to money.' },
              { id: 'rule-half', step: at.ce, wrong: fill('{emv}-P1/2/{R}^2'), why: 'You used the short cut with the variance, but you squared R.', fix: 'Use the exact way: utility of both results, the average with the chances, and then back to money.' },
              { id: 'rule-sd', step: at.ce, wrong: fill('{emv}-SQRT(P1)'), why: 'You took the whole standard deviation off the EMV. This does not use how much risk this person can carry, the R.', fix: 'Turn both results into utility with R, take the average, and go back to money.' },
              { id: 'rule-sdr', step: at.ce, wrong: fill('{emv}-SQRT(P1)/{R}'), why: 'You divided the standard deviation by R and took this off the EMV. This is a home-made rule.', fix: 'Turn both results into utility with R, take the average, and go back to money.' } ] },
          { alt: { M1: fill('{R}/1'), [at.eu]: fill('{p}*(1-EXP(-{w}/M1))+(1-{p})*(1-EXP({l}/M1))'), [at.ce]: fill('-M1*LN(1-{eu})') }, names: { M1: 'Risk tolerance R: the largest X in the test' },
            lib: [
              { id: 'r-half', step: 'M1', wrong: fill('{R}/2'), why: 'You used half of X as R. In the test you can lose half of X, but R is X itself.', fix: 'Use the full X.' },
              { id: 'r-emv', step: 'M1', wrong: fill('0.5*{R}-0.5*{R}/2'), why: 'You used the average of the coin flip as R.', fix: 'R is X itself.' } ] },
          { alt: { M2: fill('1-EXP(-{w}/{R})'), M3: fill('1-EXP({l}/{R})'), [at.eu]: fill('{p}*M2+(1-{p})*M3') }, names: { M2: 'Utility of the gain', M3: 'Utility of the loss (negative)' },
            lib: [
              { id: 'uu-loss', step: 'M3', wrong: fill('1-EXP(-{l}/{R})'), why: 'You used the loss as if it were a gain.', fix: 'For a loss x is negative, so the number inside EXP becomes positive.' },
              { id: 'uu-gain', step: 'M2', wrong: fill('1-EXP({w}/{R})'), why: 'The minus inside EXP is missing for the gain.', fix: 'Write minus the gain, divided by R.' },
              { id: 'uu-avg', step: at.eu, wrong: '=(M2+M3)/2', why: 'You used 50% for both results. That is the coin flip in the test.', fix: 'Use the chance of the real deal.' } ] },
          { alt: { M4: fill('{w}+0'), M5: fill('-{l}'), [at.emv]: fill('{p}*M4+(1-{p})*M5'), [at.eu]: fill('{p}*(1-EXP(-M4/{R}))+(1-{p})*(1-EXP(-M5/{R}))') }, names: { M4: 'Result of the deal when it goes well', M5: 'Result of the deal when it goes badly: minus the loss' },
            lib: [
              { id: 'o-both', step: at.emv, over: { M4: fill('{w}-{o}'), M5: fill('-{l}-{o}') }, why: 'You took the offer off both results of the deal.', fix: 'Use the results as they are. Compare with the offer at the end.' },
              { id: 'x-sign', step: 'M5', wrong: fill('{l}+0'), why: 'You wrote the loss as a gain.', fix: 'Put a minus in front of it.' } ] },
        ];
      },
      slips: [
        { id: 'eu-lin', at: 'eu', wrong: '{emv}/{R}', why: 'You divided the EMV by R. That is not a utility. The formula 1 − EXP(−x/R) is missing, so the risk is not counted.', fix: 'Work out the utility of the gain and of the loss with 1 − EXP(−x/R). Then average the two with their chances.' },
        // round 6
        { id: 'ce-z1', at: 'ce', wrong: '{eu}', why: 'This is the expected utility. It is a score for how good the deal feels, not an amount of money.', fix: 'Turn it back into money: minus R times LN of 1 minus this number.' },
        { id: 'ce-z2', at: 'ce', wrong: '{emv}-({w}-{l})^2/(2*{R})', why: 'You used the short cut with the variance, but with the gain minus the loss in the place of the variance.', fix: 'Use the exact way: utility of both results, the average with the chances, then minus R times LN of 1 minus it.' },
        // round 5
        ...[['o', 'the offer of today', 'offer'], ['w', 'the gain of the deal', 'gain'], ['l', 'the loss of the deal', 'loss']].flatMap(([k, t, id]) => [
          { id: 'ce-r' + id, at: 'ce', wrong: `-{${k}}*LN({p}*EXP(-{w}/{${k}})+(1-{p})*EXP({l}/{${k}}))`, why: `You used ${t} as R. But R comes from the test with the coin: it is the largest X this person would still accept.`, fix: 'Put the largest X of the test in the place of R, in the utilities and also in front of LN.' },
          { id: 'ce-r2' + id, at: 'ce', wrong: `-{${k}}*LN(1-{eu})`, why: `In front of LN you used ${t}. The way back to money needs the same R as the utilities.`, fix: 'Use the largest X of the test here too.' },
          { id: 'eu-r' + id, at: 'eu', wrong: `{p}*(1-EXP(-{w}/{${k}}))+(1-{p})*(1-EXP({l}/{${k}}))`, why: `You divided by ${t} inside EXP, as if this were R. But R comes from the test with the coin.`, fix: 'Divide by the largest X of the test.' }]),
        { id: 'ce-r2x', at: 'ce', wrong: '-2*{R}*LN({p}*EXP(-{w}/(2*{R}))+(1-{p})*EXP({l}/(2*{R})))', why: 'You used twice the X of the test as R. But R is X itself.', fix: 'Use the largest X of the test as R, without the 2.' },
        { id: 'ce-minoffer', at: 'ce', wrong: '-{R}*LN(1-{eu})-{o}', why: 'You took the offer off. This is how much better keeping is than selling, not what the deal is worth.', fix: 'Stop at the certainty equivalent. Compare it with the offer in the last question.' },
        // round 3 of the repairs
        { id: 'ce-home1', at: 'ce', wrong: '{emv}*(1-{emv}/{R}/2)', why: 'You made your own formula from the EMV and R. But the EMV is only the average. It does not show how far the gain and the loss lie apart, and that is the risk.', fix: 'Go through utility. Work out the utility of the gain and of the loss, average them with the chances, and turn the result back into money with minus R times LN(1 minus this average).' },
        { id: 'ce-home2', at: 'ce', wrong: '{emv}*(1-{emv}/{R})', why: 'You made your own formula from the EMV and R. But the EMV is only the average. It does not show how far the gain and the loss lie apart, and that is the risk.', fix: 'Go through utility. Work out the utility of the gain and of the loss, average them with the chances, and turn the result back into money with minus R times LN(1 minus this average).' },
        { id: 'ce-home3', at: 'ce', wrong: '{R}*(1-EXP(-{emv}/{R}))', why: 'You put the EMV into the utility formula and multiplied by R. But after the average is taken, the risk is already lost.', fix: 'Take the utility of the gain and of the loss first, and average after that. Then use LN to go back to money.' },
        // round 11: home-made rules
        { id: 'ce-own-halfloss', at: 'ce', wrong: '{emv}-{l}/2', why: 'You made your own rule: the EMV minus half of the loss. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-halfgain', at: 'ce', wrong: '{emv}-{w}/2', why: 'You made your own rule: the EMV minus half of the gain. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-midoffer', at: 'ce', wrong: '({emv}+{o})/2', why: 'You took the middle between the EMV and the offer. But the offer does not say what the deal is worth to this person. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-timesp', at: 'ce', wrong: '{emv}*{p}', why: 'You multiplied the EMV by the chance of a gain. But the chances are in the EMV already, so they count twice. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-timesq', at: 'ce', wrong: '{emv}*(1-{p})', why: 'You multiplied the EMV by the chance of a loss. But the chances are in the EMV already, so they count twice. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-half', at: 'ce', wrong: '{emv}/2', why: 'You took half of the EMV to be careful. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-losshare', at: 'ce', wrong: '{emv}*(1-{l}/{w})', why: 'You made the EMV smaller with the loss as a share of the gain. This is a home-made rule. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-mid', at: 'ce', wrong: '({w}-{l})/2', why: 'You took the middle between the gain and the loss. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-losses', at: 'ce', wrong: '{p}*{w}-2*(1-{p})*{l}', why: 'You counted the loss twice as much as the gain, to be careful. This is a home-made rule. Your rule does not use R, the largest X of the test. So it cannot show how much this person dislikes the risk.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-lr', at: 'ce', wrong: '{emv}-{l}/{R}', why: 'You divided the loss by R and took this off the EMV. This is a home-made rule. The result is not an amount of money that you can take off.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-sr', at: 'ce', wrong: '{emv}-({w}+{l})/{R}', why: 'You divided the distance between gain and loss by R and took this off the EMV. This is a home-made rule.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-rshare', at: 'ce', wrong: '{emv}*{R}/({R}+{l})', why: 'You made the EMV smaller with a share of R and the loss. This is a home-made rule.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-own-halfr', at: 'ce', wrong: '{emv}-{R}/2', why: 'You took half of X off the EMV. Half of X is what you can lose in the test, not in this deal.', fix: 'Go through utility with R. Work out the utility of the gain and of the loss, average them with the chances, and use minus R times LN to go back to money.' },
        { id: 'ce-loss', at: 'ce', wrong: '{emv}-{l}', why: 'You took the loss off the EMV. But the loss is already in the EMV, so you count it twice.', fix: 'Go through utility: average the utilities of the gain and the loss, then use LN to go back to money.' },
        { id: 'ce-lossp', at: 'ce', wrong: '{emv}-(1-{p})*{l}', why: 'You took the chance of a loss times the loss off the EMV. But this part is already in the EMV, so you count it twice.', fix: 'Go through utility: average the utilities of the gain and the loss, then use LN to go back to money.' },
        // more (round 8)
        { id: 'ce-losssign', at: 'ce', wrong: '-{R}*LN({p}*EXP(-{w}/{R})+(1-{p})*EXP(-{l}/{R}))', why: 'In the part of the loss you wrote a minus inside EXP, as for the gain. But a loss is a negative result, and with the minus of the formula it becomes a plus. So your formula counts the loss as a gain.', fix: 'Use a plus inside EXP for the loss. Keep the minus for the gain.' },
        { id: 'ce-bothsign', at: 'ce', wrong: '-{R}*LN({p}*EXP({w}/{R})+(1-{p})*EXP(-{l}/{R}))', why: 'Both signs inside EXP are the wrong way round.', fix: 'The gain gets a minus inside EXP, and the loss gets a plus.' },
        { id: 'ce-gainsign', at: 'ce', wrong: '-{R}*LN({p}*EXP({w}/{R})+(1-{p})*EXP({l}/{R}))', why: 'The minus inside EXP is missing for the gain. So your formula counts the gain as a loss.', fix: 'Use a minus inside EXP for the gain. Keep the plus for the loss.' },
        { id: 'ce-swap', at: 'ce', wrong: '-{R}*LN((1-{p})*EXP(-{w}/{R})+{p}*EXP({l}/{R}))', why: 'You swapped the chances of the gain and the loss.', fix: 'The gain has the chance of the question, the loss has 1 minus it.' },
        { id: 'ce-coin', at: 'ce', wrong: '-{R}*LN(0.5*EXP(-{w}/{R})+0.5*EXP({l}/{R}))', why: 'You used the 50% of the coin flip. That was only the test to find R.', fix: 'Use the chances of the real deal.' },
        { id: 'ce-halfr', at: 'ce', wrong: '-{R}/2*LN({p}*EXP(-{w}/({R}/2))+(1-{p})*EXP({l}/({R}/2)))', why: 'You used half of X as R. In the test you can lose half of X, but R is X itself.', fix: 'Use the full X as R.' },
        { id: 'ce-emvutil', at: 'ce', wrong: '{eu}*{w}', why: 'You took the utility as a share of the gain. But utility follows a curve, so only the inverse formula turns it back into money.', fix: 'Use minus R times LN of (1 minus EU).' },
        { id: 'ce-diffm', at: 'ce', wrong: '{emv}-{R}', why: 'You took R off the EMV. But R is not a price for the risk. It only says how careful the person is.', fix: 'Take the expected utility and turn it back into money with LN.' },
        { id: 'ce-short', at: 'ce', wrong: '{emv}-({p}*({w}-{emv})^2+(1-{p})*(-{l}-{emv})^2)/(2*{R})', why: 'You used the short cut with the variance. It is close to the certainty equivalent only when the risk is small compared with R.', fix: 'Use the utility formula: average the utilities, then go back to money with LN.' },
        { id: 'emv-testloss', at: 'emv', wrong: '{p}*{w}-(1-{p})*{R}/2', why: 'You used the loss of the test (half of X) as the loss of the deal. The test only gives R.', fix: 'Use the loss of the real deal.' },
        { id: 'emv-testgain', at: 'emv', wrong: '{p}*{R}-(1-{p})*{l}', why: 'You used the X of the test as the gain of the deal. The test only gives R.', fix: 'Use the gain of the real deal.' },
        { id: 'emv-n1', at: 'emv', wrong: '{w}-{l}', why: 'You took the loss off the gain without the chances. But only one of the two will happen.', fix: 'Multiply each by its own chance first.' },
        { id: 'emv-n2', at: 'emv', wrong: '{p}*{w}-(1-{p})*{l}+{o}', why: 'You added the offer. But this is the money for selling the deal, so you get the one or the other.', fix: 'Leave the offer out of the EMV.' },
        { id: 'emv-n3', at: 'emv', wrong: '{p}*{w}+(1-{p})*{o}', why: 'You used the offer as the result when the deal goes badly. But then the deal loses money.', fix: 'Use minus the loss for this case.' },
        { id: 'eu-n1', at: 'eu', wrong: '{p}*(1-EXP(-{w}/{R}))+(1-{p})*(1-EXP(({R}/2)/{R}))', why: 'You used the loss of the test (half of X) as the loss of the deal. The test only gives R.', fix: 'Use the loss of the real deal.' },
        { id: 'eu-n2', at: 'eu', wrong: '(1-EXP(-{w}/{R}))+(1-EXP({l}/{R}))', why: 'You added the two utilities without their chances.', fix: 'Multiply each utility by its own chance first.' },
        { at: 'eu', wrong: '{p}*(1-EXP(-{w}/{R}))+(1-{p})*(1-EXP(-{l}/{R}))', why: 'You used the loss as if it were a gain.', fix: 'For a loss x is negative. Then −x/R is positive inside EXP.' },
        { at: 'ce', wrong: '{emv}', why: 'This is the EMV. It does not see the risk.', fix: 'Go through utility: EU first, then −R × ln(1 − EU).' },
        { at: 'emv', wrong: '{p}*{w}+(1-{p})*{l}', why: 'You added the loss as a gain.', fix: 'Subtract the chance of a loss times the loss.' },
        // more (round 7)
        { id: 'emv-m1', at: 'emv', wrong: '{p}*{w}', why: 'You left out the loss.', fix: 'Subtract the chance of a loss times the loss.' },
        { id: 'emv-m2', at: 'emv', wrong: '{p}*{w}-{l}', why: 'You counted the loss in full.', fix: 'Multiply it by its chance: 1 minus the chance of a gain.' },
        { id: 'emv-m3', at: 'emv', wrong: '({w}-{l})/2', why: 'You used the 50% of the coin flip in the test.', fix: 'Use the chance of the real deal.' },
        { id: 'emv-m4', at: 'emv', wrong: '(1-{p})*{w}-{p}*{l}', why: 'You swapped the two chances.', fix: 'The gain goes with the chance of a gain, the loss with 1 minus that chance.' },
        { id: 'emv-m5', at: 'emv', wrong: '{p}*({w}-{l})', why: 'You used the chance of a gain for the loss too.', fix: 'The loss goes with 1 minus that chance.' },
        { id: 'emv-m6', at: 'emv', wrong: '{p}*{w}-(1-{p})*{l}-{o}', why: 'You took the offer off. This is the extra compared with selling, not the EMV of the deal.', fix: 'Use only the two results and their chances. Compare with the offer at the end.' },
        { id: 'emv-m7', at: 'emv', wrong: '{p}*{R}-(1-{p})*{R}/2', why: 'You used the coin flip of the test.', fix: 'Use the gain and the loss of the real deal.' },
        { id: 'eu-m1', at: 'eu', wrong: '0.5*(1-EXP(-{w}/{R}))+0.5*(1-EXP({l}/{R}))', why: 'You used the 50% of the coin flip in the test.', fix: 'Use the chance of the real deal.' },
        { id: 'eu-m2', at: 'eu', wrong: '1-EXP(-{emv}/{R})', why: 'You put the EMV into the utility formula. Then the risk is lost.', fix: 'Find the utility of each result first, and average after that.' },
        { id: 'eu-m3', at: 'eu', wrong: '{p}*(1-EXP({w}/{R}))+(1-{p})*(1-EXP(-{l}/{R}))', why: 'Both signs inside EXP are the wrong way round.', fix: 'The gain needs a minus inside EXP, the loss a plus.' },
        { id: 'eu-m4', at: 'eu', wrong: '{p}*(1-EXP(-{w}/({R}/2)))+(1-{p})*(1-EXP({l}/({R}/2)))', why: 'You used half of X as R.', fix: 'R is X itself, not the half that you can lose in the test.' },
        { id: 'eu-m5', at: 'eu', wrong: '{p}*(1-EXP(-{w}/{R}))', why: 'You left out the loss.', fix: 'Add its chance times its utility too.' },
        { id: 'eu-m6', at: 'eu', wrong: '{p}*(1-EXP(-{w}/{R}))-(1-{p})*(1-EXP({l}/{R}))', why: 'You subtracted the utility of the loss. It is already negative, so now it counts as good news.', fix: 'Add the two parts.' },
        { id: 'eu-m7', at: 'eu', wrong: '(1-{p})*(1-EXP(-{w}/{R}))+{p}*(1-EXP({l}/{R}))', why: 'You swapped the two chances.', fix: 'The gain goes with the chance of a gain, the loss with 1 minus that chance.' },
        { id: 'eu-m8', at: 'eu', wrong: '{p}*EXP(-{w}/{R})+(1-{p})*EXP({l}/{R})', why: 'The “1 minus” is missing in both utilities.', fix: 'Utility is 1 minus EXP( ).' },
        { id: 'eu-m9', at: 'eu', wrong: '{p}*(1-EXP(-({w}-{o})/{R}))+(1-{p})*(1-EXP(({l}+{o})/{R}))', why: 'You took the offer off both results.', fix: 'The deal itself gives the gain or the loss. Compare with the offer at the end.' },
        { id: 'ce-m1', at: 'ce', wrong: '{emv}-{o}', why: 'This is the EMV minus the offer. It does not see the risk, and R is not used.', fix: 'Go through the utilities with R. Compare with the offer after that.' },
        { id: 'ce-m2', at: 'ce', wrong: '{o}', why: 'This is the offer, not what the deal is worth.', fix: 'Turn EU back into money with LN and R.' },
        { id: 'ce-m3', at: 'ce', wrong: '{R}*LN(1-{eu})', why: 'You forgot the minus sign in front of R.', fix: 'Start the formula with minus R.' },
        { id: 'ce-m4', at: 'ce', wrong: '-{R}*LOG(1-{eu})', why: 'You used LOG, which is the logarithm with base 10.', fix: 'Use LN. It is the opposite of EXP.' },
        { id: 'ce-m5', at: 'ce', wrong: '-LN(1-{eu})', why: 'You forgot to multiply by R.', fix: 'Put minus R in front of LN.' },
        { id: 'ce-m6', at: 'ce', wrong: '{R}*{eu}', why: 'You only multiplied EU by R. The LN step is missing.', fix: 'Take LN of 1 minus EU, and multiply it by minus R.' },
        { id: 'ce-m7', at: 'ce', wrong: '-{R}/2*LN(1-{eu})', why: 'You used half of X as R.', fix: 'R is X itself. Use it in both places.' },
        { id: 'ce-m8', at: 'ce', wrong: '-{R}*LN({eu})', why: 'You took LN of EU itself.', fix: 'Take LN of 1 minus EU.' },
        { id: 'ce-m9', at: 'ce', wrong: '-{R}*LN(1-{eu})-{o}', why: 'You took the offer off.', fix: 'The certainty equivalent is what the deal is worth. Compare it with the offer after that.' },
        { id: 'ce-m10', at: 'ce', wrong: '{emv}+{R}*LN(1-{eu})', why: 'This is the risk premium: the EMV minus the certainty equivalent.', fix: 'The question asks for the certainty equivalent itself.' },
      ],
      meaning: (v) => `${v('ce') > sell ? `Keep the deal. For ${who} it is worth as much as ${s(v('ce'), 1)} for sure, and the offer is only ${sell}.` : `Sell the deal. For ${who} it is only worth as much as ${s(v('ce'), 1)} for sure, and the offer is ${sell}.`} The test gives only a rough number for R. So in a report, always show if the decision changes when R is a bit higher or lower.`,
    };
  },
};

// does the answer change with R?
const sens = {
  id: 'risk-sensitivity', title: 'Does the answer change with R?', ch: 'Risk aversion',
  gen(r) {
    const f = firm(r), P = three(r), A = [r.step(20, 40, 5), r.step(45, 60, 5), r.step(65, 90, 5)], C = [-r.step(40, 120, 10), r.step(50, 100, 10), r.step(180, 320, 10)], RR = [50, 100, 200, 400, 800], ask = r.pick([1, 2, 3]), g = r.pick([1, 2, 3]);
    return {
      text: `<p>${f} must choose a machine. The old type is safe, the new type is risky. The profits are in 1,000 DKK:</p>${table(['', 'Weak demand', 'Normal', 'Strong demand'], [['Probability', ...P.map(ps)], ['Old type', ...A], ['New type', ...C]])}<p>The firm uses exponential utility, but nobody knows its risk tolerance R for sure. So test five values of R: ${RR.join(', ')}. For each R, find the certainty equivalent (CE) of both machines. From which R on is the new type better?</p>`,
      how: 'One row for each R, and one column for each machine. You can do the three steps in one cell: CE = −R × ln(average of e^(−x/R)). In Excel: =-R*LN(SUMPRODUCT(probabilities, EXP(-payoffs/R))). Put $ signs on the probabilities and the payoffs and fill it down.',
      vars: `Probabilities ${P.map(ps).join(', ')} · old type ${A.join(', ')} · new type ${C.join(', ')} · R = ${RR.join(', ')}`,
      data: [['', 'Weak', 'Normal', 'Strong'], ['Probability', ...P.map((x, i) => K(`p.${i + 1}`, x))], ['Old type', ...A.map((x, i) => K(`a.${i + 1}`, x))], ['New type', ...C.map((x, i) => K(`c.${i + 1}`, x))], ['R', ''], ...RR.map((x, i) => [K(`R.${i + 1}`, x), ''])],
      along: 'R',
      steps: [
        B('ca', 5, 'CE of the old type', (i) => `-{R.${i}}*LN(SUMPRODUCT({$p},EXP(-{$a}/{R.${i}})))`, 'average of e^(−x/R), then back to money with −R × ln', 'n2'),
        B('cc', 5, 'CE of the new type', (i) => `-{R.${i}}*LN(SUMPRODUCT({$p},EXP(-{$c}/{R.${i}})))`, 'the same with the payoffs of the new type', 'n2'),
        B('b', 5, 'Better machine', (i) => `IF({cc.${i}}>{ca.${i}},"new","old")`, 'the higher CE wins', 'text'),
        S('from', 'First R where the new type is better', 'INDEX({R},MATCH("new",{b},0))', 'the first row with the word new', 'num'),
      ],
      check: (v) => [1, 2, 3, 4, 5].every((i) => Math.abs(v(`ca.${i}`) - v(`cc.${i}`)) > 1.5) && v('b.1') === 'old' && v('b.5') === 'new',
      answers: [{ label: `CE of the old type with R = ${RR[ask]}`, of: `ca.${ask + 1}` }, { label: `CE of the new type with R = ${RR[ask]}`, of: `cc.${ask + 1}`, how: 'The same formula with the row of the new type. Keep the minus sign of the first payoff.' }, { label: 'First R in the table where the new type is better', of: 'from', how: 'Go down the rows and compare the two CEs. Where is the new type higher for the first time?' },
        { kind: 'choice', make: (v) => { const k = RR.indexOf(v('from')), y = k < g ? 0 : k <= g + 1 ? 1 : 2, look = `Look at the row with R = ${RR[g]} and at the rows next to it.`; return choose(`The owner thinks that R is about ${RR[g]}. What do you say?`, [['Take the new type, and the answer is quite safe', y === 0 ? `The new type is already better from R = ${RR[k]} on. So R may be clearly lower than ${RR[g]}.` : look], ['It is close: check R better before you decide', y === 1 ? (k === g ? `At ${RR[g]} the new type wins, but at ${RR[g - 1]} the old type does. A small mistake in R can change the answer.` : `At ${RR[g]} the old type wins, but at ${RR[g + 1]} the new type does. So find out more about R.`) : look], ['Take the old type, and the answer is quite safe', y === 2 ? `The new type wins only from R = ${RR[k]} on. That is far away.` : look]], y, { how: `Find the row with R = ${RR[g]}. Does the best machine change in a row next to it?` }); } }],
      slips: [
        { id: 'cc-turn', at: 'cc', wrong: (i) => `-{R.${i}}*LN(SUMPRODUCT({$p},EXP({$c}/{R.${i}})))`, why: 'The minus sign inside EXP is missing.', fix: 'Write EXP(−payoff ÷ R).' },
        { id: 'ca-turn', at: 'ca', wrong: (i) => `-{R.${i}}*LN(SUMPRODUCT({$p},EXP({$a}/{R.${i}})))`, why: 'The minus sign inside EXP is missing.', fix: 'Write EXP(−payoff ÷ R).' },
        { id: 'ca-sign', at: 'ca', wrong: (i) => `{R.${i}}*LN(SUMPRODUCT({$p},EXP(-{$a}/{R.${i}})))`, why: 'The minus sign in front of R is missing.', fix: 'CE = −R × ln(…).' },
        { id: 'cc-sign', at: 'cc', wrong: (i) => `{R.${i}}*LN(SUMPRODUCT({$p},EXP(-{$c}/{R.${i}})))`, why: 'The minus sign in front of R is missing.', fix: 'CE = −R × ln(…).' },
        { id: 'ca-emv', at: 'ca', wrong: () => 'SUMPRODUCT({$p},{$a})', why: 'This is the EMV. It does not use R at all.', fix: 'Turn each payoff into e^(−x/R) first, average, and go back to money.' },
        { id: 'cc-emv', at: 'cc', wrong: () => 'SUMPRODUCT({$p},{$c})', why: 'This is the EMV. It does not use R at all.', fix: 'Turn each payoff into e^(−x/R) first, average, and go back to money.' },
        { id: 'ca-eu', at: 'ca', wrong: (i) => `SUMPRODUCT({$p},1-EXP(-{$a}/{R.${i}}))`, why: 'This is the expected utility. It is not money yet.', fix: 'Turn it back into money: −R × ln(1 − EU).' },
        { id: 'cc-eu', at: 'cc', wrong: (i) => `SUMPRODUCT({$p},1-EXP(-{$c}/{R.${i}}))`, why: 'This is the expected utility. It is not money yet.', fix: 'Turn it back into money: −R × ln(1 − EU).' },
      ],
      meaning: (v) => `With a small R the firm is very careful and takes the old type. From R = ${v('from')} on, the new type is better. In a report, write this in one sentence. Then the reader sees at once how much depends on the guess for R.`,
    };
  },
};

const bank = [
  ['What does a certainty equivalent of 30 mean?', [['30 for sure feels just as good', 'That is the definition.'], ['The gamble gives 30 on average over many tries', 'That is the EMV.'], ['The most you can lose is 30', 'The CE says nothing about the worst case.'], ['The chance of a gain is 30%', 'The CE is an amount of money, not a chance.']]],
  ['The risk tolerance R becomes very large. What happens?', [['The person acts almost risk-neutral', 'The CE moves close to the EMV.'], ['The person becomes very careful and says no more often', 'It is the other way round. A small R means careful.'], ['The risk premium becomes very large', 'It goes to almost zero.'], ['The payoffs become larger', 'R describes the person, not the deal.']]],
  ['Two projects have the same EMV. A risk-averse firm takes the one with', [['the smaller spread', 'Same average with less risk is better for a careful firm.'], ['the larger spread', 'That is what somebody who loves risk would do.'], ['the larger best payoff', 'With the same EMV, a larger best payoff often comes with a worse bad case.'], ['It does not matter', 'It only does not matter to a risk-neutral firm.']]],
  ['Why do people buy insurance, although it costs more than the expected loss?', [['To avoid a big loss', 'They are risk-averse, and the price is below what safety is worth to them.'], ['Because they believe the loss is more likely than it is', 'It can be the right choice, also with perfect maths.'], ['Because the insurance company loses money on it', 'On average it earns money.'], ['Because the expected loss is always wrong', 'It can be right. It just does not tell the whole story.']]],
  ['For a risk-averse person, the CE of a gamble is', [['below the EMV', 'The gap is the risk premium.'], ['above the EMV', 'That would be a person who loves risk.'], ['equal to the EMV', 'That is a risk-neutral person.'], ['always negative', 'It can be positive. Then the gamble is worth taking.']]],
  ['When is it fine for a firm to use only the EMV?', [['When the amounts are small for the firm', 'Then good and bad luck even out, and no single loss hurts much.'], ['When the decision is made only once and the loss is large', 'That is when risk matters most.'], ['When the worst case would close the firm', 'Then the risk is very important.'], ['Never', 'Large firms use it for many everyday decisions.']]],
  ['The CE of a gamble is −5. What does the person do?', [['Say no', 'Doing nothing has a CE of 0, and that is better.'], ['Say yes, if the EMV is above 0', 'This person looks at the CE, and it is below 0.'], ['Say yes, because the loss is only 5', 'The CE is not the loss. It is what the whole gamble feels like.'], ['Ask for the chances first', 'They are already in the CE.']]],
  ['Without insurance the CE is −15. What is the most this person should pay for full insurance?', [['15', 'A sure loss of 15 feels just as bad as the gamble.'], ['The expected loss', 'A risk-averse person pays a bit more than that.'], ['0', 'Safety has a value for this person.'], ['The full size of the possible loss', 'Then the insurance would cost as much as the worst case.']]],
  ['Which of these is an amount of money (in DKK)?', [['The certainty equivalent', 'It is a sure amount.'], ['The expected utility', 'Utility is a feeling in numbers. It has no unit.'], ['The chance of a loss', 'This is a percent.'], ['The utility of the best payoff', 'Utility has no unit.']]],
  ['Two projects have the same EMV. A has a standard deviation of 10, B of 60. What is true?', [['The results of B are more spread out', 'The standard deviation is the typical distance from the average.'], ['B earns 50 more on average', 'The averages are the same.'], ['A loses money more often', 'You cannot see this from the standard deviation. B has the wilder results.'], ['B has a 60% chance of a loss', 'The standard deviation is money, not a chance.']]],
  ['For a safe and a risky plan the best choice changes at R = 150. You think that R is about 160. What do you write?', [['The answer depends on R, so check R first', '160 is very close to the point where the choice changes.'], ['Take the risky plan, there is no doubt', 'If R is really 140, the safe plan is better.'], ['Take the safe plan, there is no doubt', 'At R = 160 the risky plan is a bit better.'], ['R does not matter here', 'It decides which plan wins.']]],
];

export default topic(4, 'Risk and careful decisions', 'Spread · utility · certainty equivalent · insurance', recap, [numbers, ce, choice, insurance, test, sens, quiz('quiz-risk', 'Quick quiz: risk', bank)]);
