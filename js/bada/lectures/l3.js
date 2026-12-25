// Topic 3: the value of information.
import { n, s, p, ps } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, B, choose, pick, quiz, topic, tree, firm } from '../kit.js';

const recap = `
<h3>What is it worth to know more?</h3>
<div class="formulas">
  <div>Before a big decision you can often buy information: a market study, a test, an expert. The question is always the same: <b>how much is it worth paying?</b></div>
  <div>Information only has value if it can <b>change what you do</b>. If you would launch the product anyway, a study is a waste of money.</div>
</div>
<h3>EVPI: the value of a crystal ball</h3>
<div class="formulas">
  <div><b>Perfect information</b> tells you for sure what will happen, <b>before</b> you decide. Then you always pick the best decision for that case.</div>
  <div><b>EMV</b> (expected monetary value) is the average payoff from Topic 2: probability × payoff, added up. <b>EV</b> (expected value) also means an average. <b>EVPI</b> = expected value of perfect information. A <b>state</b> is something that can happen, such as rain or sun. The sign <b>Σ</b> means “add up for all states”.</div>
  <div class="fx">EV with perfect information = Σ probability × best payoff in that state</div>
  <div class="fx">EVPI = EV with perfect information − best EMV without information</div>
  <div>EVPI is the <b>most</b> any information can be worth. Never pay more than this for a study.</div>
</div>
<h3>Small example</h3>
${table(['', 'Rain 40%', 'Sun 60%', 'EMV'], [['Umbrellas', 50, 10, 26], ['Ice cream', '−20', 60, 28], ['Best in this state', 50, 60, '']])}
<div class="formulas">
  <div>The profit depends on the weather. EMV of umbrellas: 0.4 × 50 + 0.6 × 10 = 26. EMV of ice cream: 0.4 × (−20) + 0.6 × 60 = 28.</div>
  <div>Without information you take ice cream, EMV 28. With a crystal ball you sell umbrellas when it rains (50) and ice cream when it is sunny (60): 0.4 × 50 + 0.6 × 60 = 56. EVPI = 56 − 28 = <b>28</b>.</div>
</div>
<h3>Real tests make mistakes: Bayes</h3>
<div class="formulas">
  <div>A real study only gives a <b>signal</b>, and it is sometimes wrong. <b>Prior</b> = the chance before the test. <b>Posterior</b> = the chance after you have seen the signal.</div>
  <div><b>P( )</b> means “the chance of”. <b>P(A if B)</b> means “the chance of A when you already know B”.</div>
  <div class="fx">P(signal) = Σ P(signal if state) × P(state)</div>
  <div class="fx">P(state if signal) = P(signal if state) × P(state) ÷ P(signal)</div>
  <div>Easy way: think of 1,000 cases. Say 300 markets are good, and the test says “good” for 80% of them: 240. Of the 700 bad markets it says “good” by mistake for 10%: 70. So “good” is said 310 times, and it is true 240 times: 240 ÷ 310 = <b>77%</b>.</div>
  <div>Is a state very <b>rare</b>, such as a rare disease? Then most “yes” signals can be mistakes, even with a good test. A small error in a very large group is still many cases.</div>
</div>
<h3>EVSI: the value of a real test</h3>
<div class="formulas">
  <div><b>1.</b> For each signal, use the posterior chances to work out the EMV of each decision. Keep the best one.<br><b>2.</b> Average these over the signals, with the chance of each signal. This is the EV with the test.</div>
  <div><b>EVSI</b> = expected value of sample information. A “sample” is a small look at the world, such as a test or a survey.</div>
  <div class="fx">EVSI = EV with the test (if it were free) − best EMV without it</div>
  <div>Pay for the test only if its price is below EVSI. <b>Efficiency</b> = EVSI ÷ EVPI: how close the test is to a crystal ball. EVSI is never larger than EVPI, so efficiency is never above 100%.</div>
  <div><b>Example</b> with the 1,000 markets above. A launch earns 100 in a good market and loses 50 in a bad one. Not launching gives 0.</div>
  <div>Without the test: 0.3 × 100 − 0.7 × 50 = −5. That is below 0, so do not launch. The best EMV is 0.</div>
  <div>The test says “good” (chance 31%): the EMV of launching is 240 ÷ 310 × 100 − 70 ÷ 310 × 50 = 66.1. That is above 0, so launch. The test says “bad” (chance 69%): only 60 of these 690 markets are good, so the EMV is below 0. Do not launch, and get 0.</div>
  <div>EV with the test = 0.31 × 66.1 + 0.69 × 0 = 20.5. EVSI = 20.5 − 0 = <b>20.5</b>. EVPI = 0.3 × 100 − 0 = 30. Efficiency = 20.5 ÷ 30 = <b>68%</b>.</div>
  <div>Shortcut: you win 100 in 24% of all cases (good, and “good”) and lose 50 in 7% (bad, but “good”). 0.24 × 100 − 0.07 × 50 = 20.5. It is the same number, because P(signal) is first divided away and then multiplied back.</div>
</div>
<div class="formulas"><div>The same example as a tree. The ends of the launch branches are the EMV after the signal. After “bad” it is 60 ÷ 690 × 100 − 630 ÷ 690 × 50 = −37.0.</div></div>
${tree({ d: '20.5', kids: [['buy the test', { c: '20.5', best: 1, kids: [['says good 31%', { d: '66.1', kids: [['launch', { e: 'EMV 66.1', best: 1 }], ['stop', { e: '0' }]] }], ['says bad 69%', { d: '0', kids: [['launch', { e: 'EMV −37.0' }], ['stop', { e: '0', best: 1 }]] }]] }], ['no test', { e: 'best EMV 0' }]] }, 560)}
<p class="tip">EVPI and EVSI can never be negative. If you get a minus, you probably compared with the wrong EMV. Always subtract the <b>best</b> EMV without information.</p>`;

const evpi = {
  id: 'evpi', title: 'EVPI: the value of knowing for sure', ch: 'Perfect information',
  gen(r) {
    const f = firm(r), p1 = r.step(0.2, 0.4, 0.05), p3 = r.step(0.2, 0.4, 0.05), p2 = +(1 - p1 - p3).toFixed(2);
    const A = [r.step(10, 25, 5), r.step(30, 40, 5), r.step(42, 50, 4)], Bb = [-r.step(5, 25, 5), r.step(45, 60, 5), r.step(65, 85, 5)], C = [-r.step(40, 70, 5), r.step(20, 40, 5), r.step(110, 160, 10)], nm = ['Rent 1 boat', 'Rent 2 boats', 'Rent 4 boats'], pay = [A, Bb, C], mix = r.shuffle([0, 1, 2]), T = mix[0], Z = mix[2], above = (i) => 'abc'[mix[mix.indexOf(i) - 1]];
    const boats = (k) => [A, Bb, C].map((x, i) => [p1 * x[0] + p2 * x[1] + p3 * x[2], ['1 boat', '2 boats', '4 boats'][i]]).sort((x, y) => y[0] - x[0])[k][1]; // the choices from the best EMV to the worst
    return {
      text: `<p>${f} wants to offer boat trips. The boats must be rented before the summer, when nobody knows how many tourists will come. The profits are (1,000 DKK):</p>${table(['', 'Few tourists', 'Normal', 'Many tourists'], [['Probability', ps(p1), ps(p2), ps(p3)], ...mix.map((i) => [nm[i], ...pay[i]])])}<p>What is the best EMV without more information? What would the firm earn on average if it always knew the summer in advance? What is the EVPI?</p>`,
      how: 'First do the normal EMV of each row and keep the best. Then imagine a crystal ball: in <b>each column</b> you would pick the best payoff. Average these best payoffs with the same probabilities.',
      vars: `Probabilities ${ps(p1)}, ${ps(p2)}, ${ps(p3)}. Without information you must choose <b>one row</b> for all summers. With perfect information you may choose <b>a new row for each column</b>.`,
      data: [['', 'Few', 'Normal', 'Many'], ['Probability', K('pr.1', p1), K('pr.2', p2), K('pr.3', p3)], ...mix.map((i) => [nm[i], ...pay[i].map((v, j) => K(`${'abc'[i]}.${j + 1}`, v))])],
      // the rows stand in a mixed order: top and end are the first and the last row
      alias: Object.fromEntries([1, 2, 3].flatMap((j) => [[`top.${j}`, `${'abc'[T]}.${j}`], [`end.${j}`, `${'abc'[Z]}.${j}`]])),
      steps: [
        ...mix.map((i, j) => ({ ...S(`e${i + 1}`, `EMV: ${nm[i].toLowerCase()}`, `SUMPRODUCT({pr},{${'abc'[i]}})`, 'payoffs times probabilities', 'n2'), also: j === 0 ? ['et'] : j === 2 ? ['ez'] : [] })),
        S('best', 'Best EMV without information', 'MAX({et}:{ez})', 'you must pick one row for all summers, so take the largest EMV', 'n2'),
        ...['few', 'normal', 'many'].map((x, j) => S(`m${j + 1}`, `Best payoff with ${x} tourists`, `MAX({top.${j + 1}}:{end.${j + 1}})`, 'the largest number in this column')),
        S('ev', 'EV with perfect information', '{pr.1}*{m1}+{pr.2}*{m2}+{pr.3}*{m3}', 'the best payoff of each column times its probability, added up', 'n2'),
        S('evpi', 'EVPI', '{ev}-{best}', 'what knowing for sure adds', 'n2'),
      ],
      answers: [{ label: 'Best EMV without information (1,000 DKK)', of: 'best' }, { label: 'EV with perfect information (1,000 DKK)', of: 'ev', how: 'Go down each column and find its best payoff. Then take the average of those three with the probabilities.' }, { label: 'EVPI (1,000 DKK)', of: 'evpi', how: 'What does the crystal ball add to the best you can do alone?' }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 6
          { alt: { M1: fill('{pr.1}*{m1}'), M2: fill('{pr.2}*{m2}'), M3: fill('{pr.3}*{m3}'), [at.ev]: '=M1+M2+M3' },
            names: { M1: 'Few tourists: best payoff times probability', M2: 'Normal: best payoff times probability', M3: 'Many tourists: best payoff times probability' },
            lib: ['few tourists', 'normal tourists', 'many tourists'].map((x, i) => ({ id: 'ev-noprob' + i, step: at.ev, wrong: '=' + [1, 2, 3].map((j) => (j === i + 1 ? fill(`{m${j}}`).slice(1) : 'M' + j)).join('+'), why: `The best payoff with ${x} is counted in full. But such a summer comes only with its own probability.`, fix: 'Multiply this payoff by its probability too, like the other two.' })) },

          { alt: { ...Object.fromEntries([1, 2, 3].map((i) => ['R' + i, fill(`{ev}-{e${i}}`)])), [at.evpi]: fill('MIN({ev}-{e1},{ev}-{e2},{ev}-{e3})') },
            names: { R1: 'Average regret of 1 boat: what this row misses on average', R2: 'Average regret of 2 boats: what this row misses on average', R3: 'Average regret of 4 boats: what this row misses on average', [at.evpi]: 'EVPI: the smallest average regret, which is the EV with perfect information minus the best EMV' },
            lib: [
              { id: 'reg-max', step: at.evpi, wrong: '=MAX(R1:R3)', why: 'This is what the worst row misses on average. But without a forecast the firm takes the best row, and this row misses the least.', fix: 'Compare with the best row: take the smallest average regret. It is the same as the EV with perfect information minus the largest EMV.' },
              { id: 'reg-mid', step: at.evpi, wrong: '=MEDIAN(R1:R3)', why: 'You compared with a row that is not the best one. Without a forecast the firm takes the row with the largest EMV.', fix: 'Subtract the largest of the three EMVs from the EV with perfect information.' },
              { id: 'reg-avg', step: at.evpi, wrong: '=AVERAGE(R1:R3)', why: 'This is the average of what the three rows miss. But without a forecast the firm takes only the best row.', fix: 'Compare with the best row: take the smallest average regret. It is the same as the EV with perfect information minus the largest EMV.' },
              { id: 'reg-sum', step: at.evpi, wrong: '=SUM(R1:R3)', why: 'You added what the three rows miss. But the firm takes only one row.', fix: 'Take the smallest of the three average regrets.' } ] },

          { alt: { M1: fill('{pr.1}*{m1}'), M2: fill('{pr.2}*{m2}'), M3: fill('{pr.3}*{m3}'), [at.ev]: '=SUM(M1:M3)' },
            names: { M1: 'Few tourists: probability times best payoff', M2: 'Normal summer: probability times best payoff', M3: 'Many tourists: probability times best payoff' },
            lib: [
              { id: 'avg-prod', step: at.ev, wrong: '=AVERAGE(M1:M3)', why: 'You took the average of the three products. The probabilities already make the average.', fix: 'Add the three products.' },
              { id: 'max-prod', step: at.ev, wrong: '=MAX(M1:M3)', why: 'You took only the largest product.', fix: 'Add all three products.' } ] },
          { alt: { N1: fill('{m1}-INDEX({top.1}:{end.1},MATCH({best},{et}:{ez},0))'), N2: fill('{m2}-INDEX({top.2}:{end.2},MATCH({best},{et}:{ez},0))'), N3: fill('{m3}-INDEX({top.3}:{end.3},MATCH({best},{et}:{ez},0))'), [at.evpi]: fill('{pr.1}*N1+{pr.2}*N2+{pr.3}*N3') },
            names: { N1: 'Few tourists: extra money from knowing the summer (best payoff minus the payoff of the row you would take)', N2: 'Normal summer: extra money from knowing the summer (best payoff minus the payoff of the row you would take)', N3: 'Many tourists: extra money from knowing the summer (best payoff minus the payoff of the row you would take)', [at.evpi]: 'EVPI: extra money in each summer times its probability, added up' },
            lib: [
              { id: 'extra-avg', step: at.evpi, wrong: '=AVERAGE(N1:N3)', why: 'You gave the three summers the same weight.', fix: 'Multiply the extra money of each summer by its probability, then add.' },
              { id: 'extra-sum', step: at.evpi, wrong: '=SUM(N1:N3)', why: 'You added the extra money of the three summers. Only one of them will happen.', fix: 'Multiply the extra money of each summer by its probability first.' },
              { id: 'extra-max', step: at.evpi, wrong: '=MAX(N1:N3)', why: 'You took the summer where knowing helps most.', fix: 'Multiply the extra money of each summer by its probability, then add.' } ] },
        ];
      },
      slips: [
        { id: 'evpi-plus1', at: 'evpi', wrong: '{ev}+{e1}', why: 'You added the EMV of 1 boat to the EV with perfect information. But the value of knowing is only what comes on top of the best EMV.', fix: 'Subtract the best EMV from the EV with perfect information.' },
        { id: 'evpi-plus2', at: 'evpi', wrong: '{ev}+{e2}', why: 'You added the EMV of 2 boats to the EV with perfect information. But the value of knowing is only what comes on top of the best EMV.', fix: 'Subtract the best EMV from the EV with perfect information.' },
        // round 7
        ...[1, 2, 3].flatMap((j) => [1, 2, 3].filter((q) => q !== j).map((q) => ({ id: `ev-r${j}${q}`, at: 'ev', wrong: [1, 2, 3].map((t) => `{pr.${t === j ? q : t}}*{m${t}}`).join('+'), why: `One best payoff has a wrong probability: ${['few tourists', 'a normal summer', 'many tourists'][j - 1]} got the probability of another summer.`, fix: `Use ${ps([p1, p2, p3][j - 1])} for ${['few tourists', 'a normal summer', 'many tourists'][j - 1]}: the probability that stands above this column.` }))),
        ...[1, 2, 3].flatMap((j) => ['a', 'b', 'c'].map((k, q) => [k, q]).filter(([, q]) => [A, Bb, C][q][j - 1] !== Math.max(A[j - 1], Bb[j - 1], C[j - 1])).map(([k, q]) => ({ id: `ev-w${j}${k}`, at: 'ev', wrong: [1, 2, 3].map((t) => `{pr.${t}}*${t === j ? `{${k}.${t}}` : `{m${t}}`}`).join('+'), why: `For ${['few tourists', 'a normal summer', 'many tourists'][j - 1]} you took the payoff of ${nm[q].toLowerCase().replace('rent ', '')}. But when you know that such a summer comes, another number of boats earns more.`, fix: 'Take the largest payoff in each column.' }))),
        // round 7
        ...['a', 'b', 'c'].flatMap((k, n) => [1, 2, 3].flatMap((j) => [1, 2, 3].filter((q) => q !== j).map((q) => ({ id: `e${n + 1}-r${j}${q}`, at: `e${n + 1}`, wrong: [1, 2, 3].map((t) => `{pr.${t === j ? q : t}}*{${k}.${t}}`).join('+'), why: `In the EMV of ${nm[n].toLowerCase().replace('rent ', '')}, one payoff has a wrong probability: ${['few tourists', 'a normal summer', 'many tourists'][j - 1]} got the probability of another summer.`, fix: `Use ${ps([p1, p2, p3][j - 1])} for ${['few tourists', 'a normal summer', 'many tourists'][j - 1]}: the probability that stands above this payoff in the table.` })))),
        // round 6
        { id: 'evpi-z1', at: 'evpi', wrong: '{ev}-SUM({et}:{ez})', why: 'You subtracted all three EMVs. But the firm rents only one number of boats, so without information it earns only the best of them.', fix: 'Subtract only the largest EMV.' },
        { id: 'evpi-z2', at: 'evpi', wrong: '{ev}-AVERAGE({et}:{ez})', why: 'You subtracted the average of the three EMVs. But without information the firm still chooses the best row.', fix: 'Subtract the largest EMV.' },
        { id: 'best-z3', at: 'best', wrong: 'SUM({et}:{ez})', why: 'You added the three EMVs. But the firm rents only one number of boats.', fix: 'Take the largest of the three EMVs.' },
        // round 5
        { id: 'm1-avg', at: 'm1', wrong: 'AVERAGE({top.1}:{end.1})', why: 'You took the average of the column. But the number of boats is your own choice, not luck.', fix: 'Take the largest number in the column.' },
        { id: 'm2-avg', at: 'm2', wrong: 'AVERAGE({top.2}:{end.2})', why: 'You took the average of the column. But the number of boats is your own choice, not luck.', fix: 'Take the largest number in the column.' },
        { id: 'm3-avg', at: 'm3', wrong: 'AVERAGE({top.3}:{end.3})', why: 'You took the average of the column. But the number of boats is your own choice, not luck.', fix: 'Take the largest number in the column.' },
        { id: 'm1-prob', at: 'm1', wrong: '{pr.1}*MAX({top.1}:{end.1})', why: 'You multiplied by the probability here already. If the next step does it too, it counts twice.', fix: 'Keep the payoff as it is. Multiply by the probability in the next step only.' },
        { id: 'm2-prob', at: 'm2', wrong: '{pr.2}*MAX({top.2}:{end.2})', why: 'You multiplied by the probability here already. If the next step does it too, it counts twice.', fix: 'Keep the payoff as it is. Multiply by the probability in the next step only.' },
        { id: 'm3-prob', at: 'm3', wrong: '{pr.3}*MAX({top.3}:{end.3})', why: 'You multiplied by the probability here already. If the next step does it too, it counts twice.', fix: 'Keep the payoff as it is. Multiply by the probability in the next step only.' },
        { id: 'ev-p2', at: 'ev', wrong: '{pr.1}^2*{m1}+{pr.2}^2*{m2}+{pr.3}^2*{m3}', why: 'You multiplied by the probabilities twice.', fix: 'Multiply each best payoff by its probability only once, then add.' },
        { id: 'e1-div3', at: 'e1', wrong: 'SUMPRODUCT({pr},{a})/3', why: 'You divided by 3. The probabilities already make the average.', fix: 'Leave the division out.' },
        { id: 'e1-swap', at: 'e1', wrong: '{pr.3}*{a.1}+{pr.2}*{a.2}+{pr.1}*{a.3}', why: 'You swapped the probabilities of few and many tourists.', fix: 'Use the probability that stands above each payoff.' },
        { id: 'e1-nofew', at: 'e1', wrong: '{pr.2}*{a.2}+{pr.3}*{a.3}', why: 'You left out the summer with few tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'e1-nomany', at: 'e1', wrong: '{pr.1}*{a.1}+{pr.2}*{a.2}', why: 'You left out the summer with many tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'e2-div3', at: 'e2', wrong: 'SUMPRODUCT({pr},{b})/3', why: 'You divided by 3. The probabilities already make the average.', fix: 'Leave the division out.' },
        { id: 'e2-swap', at: 'e2', wrong: '{pr.3}*{b.1}+{pr.2}*{b.2}+{pr.1}*{b.3}', why: 'You swapped the probabilities of few and many tourists.', fix: 'Use the probability that stands above each payoff.' },
        { id: 'e2-nofew', at: 'e2', wrong: '{pr.2}*{b.2}+{pr.3}*{b.3}', why: 'You left out the summer with few tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'e2-nomany', at: 'e2', wrong: '{pr.1}*{b.1}+{pr.2}*{b.2}', why: 'You left out the summer with many tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'e3-div3', at: 'e3', wrong: 'SUMPRODUCT({pr},{c})/3', why: 'You divided by 3. The probabilities already make the average.', fix: 'Leave the division out.' },
        { id: 'e3-swap', at: 'e3', wrong: '{pr.3}*{c.1}+{pr.2}*{c.2}+{pr.1}*{c.3}', why: 'You swapped the probabilities of few and many tourists.', fix: 'Use the probability that stands above each payoff.' },
        { id: 'e3-nofew', at: 'e3', wrong: '{pr.2}*{c.2}+{pr.3}*{c.3}', why: 'You left out the summer with few tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'e3-nomany', at: 'e3', wrong: '{pr.1}*{c.1}+{pr.2}*{c.2}', why: 'You left out the summer with many tourists.', fix: 'All three summers must be in the sum.' },
        // round 5
        { id: 'm1-zero', at: 'm1', wrong: '0*{a.1}', why: 'You wrote 0 for the summer with few tourists, as if the firm would rent no boat. But the table has no row with 0 boats, and 1 boat still earns money in such a summer.', fix: 'Take the largest payoff in the column of few tourists.' },
        { id: 'm1-worst', at: 'm1', wrong: '{c.1}+0', why: 'You took the payoff of 4 boats for few tourists. But when you know that few tourists come, you rent 1 boat.', fix: 'Take the largest payoff in this column.' },
        { id: 'm1-mid', at: 'm1', wrong: '{b.1}+0', why: 'You took the payoff of 2 boats for few tourists. But when you know that few tourists come, you rent 1 boat.', fix: 'Take the largest payoff in this column.' },
        { id: 'm2-one', at: 'm2', wrong: '{a.2}+0', why: 'You took the payoff of 1 boat for a normal summer. 2 boats earn more then.', fix: 'Take the largest payoff in this column.' },
        { id: 'm2-four', at: 'm2', wrong: '{c.2}+0', why: 'You took the payoff of 4 boats for a normal summer. 2 boats earn more then.', fix: 'Take the largest payoff in this column.' },
        { id: 'm3-one', at: 'm3', wrong: '{a.3}+0', why: 'You took the payoff of 1 boat for many tourists. 4 boats earn more then.', fix: 'Take the largest payoff in this column.' },
        { id: 'm3-two', at: 'm3', wrong: '{b.3}+0', why: 'You took the payoff of 2 boats for many tourists. 4 boats earn more then. It must be in your range too.', fix: 'Take the largest payoff in this column, with all three rows.' },
        { id: 'best-2rows', at: 'best', wrong: 'MAX({e1},{e2})', why: `This is the EMV of ${(k => (k(A) > k(Bb) ? '1 boat' : '2 boats'))((x) => p1 * x[0] + p2 * x[1] + p3 * x[2])}. You left out 4 boats, and this choice has a higher EMV.`, fix: 'Work out the EMV of 1, 2 and 4 boats, then take the largest of the three.' },
        { id: 'best-nofirst', at: 'best', wrong: 'MAX({e2},{e3})', why: 'You left out 1 boat. This choice has a higher EMV.', fix: 'The range must have all three EMVs in it.' },
        { id: 'ev-nomany', at: 'ev', wrong: '{pr.1}*{m1}+{pr.2}*{m2}', why: 'You left out the summer with many tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'ev-nonormal', at: 'ev', wrong: '{pr.1}*{m1}+{pr.3}*{m3}', why: 'You left out the normal summer.', fix: 'All three summers must be in the sum.' },
        { id: 'evpi-plus', at: 'evpi', wrong: '{ev}+{best}', why: 'You added the two values. But the question is what the forecast adds to the money you can earn without it.', fix: 'Subtract the best EMV without information.' },
        // round 3 of the repairs
        { id: 'e-plain', at: 'e3', over: { e1: 'AVERAGE({a})', e2: 'AVERAGE({b})', e3: 'AVERAGE({c})' }, why: 'You took the plain average of each row, as if few, normal and many tourists were equally likely. The probabilities in the table are not used.', fix: 'In all three rows, multiply each payoff by the probability above it and add the parts.' },
        { id: 'e-noprob', at: 'e3', over: { e1: 'SUM({a})', e2: 'SUM({b})', e3: 'SUM({c})' }, why: 'In each row you added the three payoffs without their probabilities. But only one of the three summers will come.', fix: 'In all three rows, multiply each payoff by the probability above it and add the parts.' },
        ...[['m1', 'a', 'few tourists', '1 boat'], ['m2', 'b', 'a normal summer', '2 boats']].map(([k, x, w, b]) => ({ id: `${k}-row`, at: k, wrong: `MAX({${x}})`, why: `You took the largest payoff of the row of ${b}. But this cell is about ${w}, and that is a column of the table, not a row.`, fix: 'Go down the column of this summer and take the largest payoff in it.' })),
        { id: 'm-rows', at: 'm2', over: { m1: `MAX({${'abc'[mix[0]]}})`, m2: `MAX({${'abc'[mix[1]]}})`, m3: `MAX({${'abc'[mix[2]]}})` }, why: 'You took the best payoff of each row, that is, of each number of boats. But with perfect information you know the summer, and each summer is a column.', fix: 'Take the largest number of each column, for all three summers.' },
        { id: 'm-worst', at: 'm2', over: { m1: 'MIN({top.1}:{end.1})', m2: 'MIN({top.2}:{end.2})', m3: 'MIN({top.3}:{end.3})' }, why: 'You took the smallest payoff of each column. But when you know the summer, you choose the best number of boats for it.', fix: 'Take the largest number of each column.' },
        { id: 'm-avg', at: 'm2', over: { m1: 'AVERAGE({top.1}:{end.1})', m2: 'AVERAGE({top.2}:{end.2})', m3: 'AVERAGE({top.3}:{end.3})' }, why: 'You took the average of each column. But the number of boats is your own choice, not luck.', fix: 'You know the summer, so take the largest number of each column.' },
        // more (round 8)
        { id: 'evpi-second', at: 'evpi', wrong: 'LARGE({et}:{ez},1)-LARGE({et}:{ez},2)', why: 'You compared the best row with the second best row. Both are choices without a forecast, so this does not say what knowing the summer is worth.', fix: 'Take the EV with perfect information minus the best EMV.' },
        { id: 'evpi-n1', at: 'evpi', wrong: '{best}', why: 'This is what you earn without a forecast. The EVPI is what the forecast adds to it.', fix: 'Take the EV with perfect information minus this number.' },
        { id: 'evpi-n2', at: 'evpi', wrong: 'MAX({et}:{ez})-MIN({et}:{ez})', why: 'You compared the best and the worst row. Both are choices without a forecast.', fix: 'Take the EV with perfect information minus the best EMV.' },
        { id: 'evpi-n3', at: 'evpi', wrong: '({ev}-{best})/{ev}', why: 'This is the extra money as a share of the EV with perfect information. The question asks for money.', fix: 'Stop after EV with perfect information minus the best EMV.' },
        { id: 'evpi-mid', at: 'evpi', wrong: '{ev}-MEDIAN({et}:{ez})', why: `You subtracted the EMV of ${boats(1)}. But this is not the best choice: ${boats(0)} has a larger EMV. Without a forecast the firm takes the best choice, so you must compare with that one.`, fix: `Take the EV with perfect information minus the largest EMV, the one of ${boats(0)}.` },
        { id: 'evpi-low', at: 'evpi', wrong: '{ev}-MIN({et}:{ez})', why: `You subtracted the EMV of ${boats(2)}. But this is the worst choice: ${boats(0)} has the largest EMV. Without a forecast the firm takes the best choice, so you must compare with that one.`, fix: `Take the EV with perfect information minus the largest EMV, the one of ${boats(0)}.` },
        { id: 'evpi-n4', at: 'evpi', wrong: '({ev}-{best})/3', why: 'You divided by the three summers. The probabilities already made an average, so nothing is left to divide.', fix: 'Leave the division out.' },
        { id: 'evpi-n5', at: 'evpi', wrong: 'AVERAGE({m1}:{m3})-{best}', why: 'You gave the three summers the same weight for the value with perfect information.', fix: 'Multiply the best payoff of each summer by its probability before you subtract.' },
        { id: 'ev-n1', at: 'ev', wrong: '{pr.1}*{c.1}+{pr.2}*{c.2}+{pr.3}*{m3}', why: 'You stayed with 4 boats in every summer. But when you know the summer, you can take another number of boats each time.', fix: 'Take the largest payoff of each column, then multiply it by its probability.' },
        { id: 'ev-n2', at: 'ev', wrong: '{pr.1}*{m1}+{pr.2}*{m2}+{pr.3}*{m3}-{best}', why: 'You took the best EMV off already. This is the EVPI, the next answer.', fix: 'Stop after adding the best payoffs times their probabilities.' },
        { id: 'ev-n3', at: 'ev', wrong: '{pr.2}*{m1}+{pr.3}*{m2}+{pr.1}*{m3}', why: 'The probabilities are moved by one column, so each summer gets the probability of another summer.', fix: 'Use the probability that stands above each column.' },
        { id: 'ev-n4', at: 'ev', wrong: 'MAX({pr})*MAX({m1}:{m3})', why: 'You used only one summer. The firm also earns money in the other summers.', fix: 'Take the best payoff of each summer times its probability, and add the three parts.' },
        { id: 'ev-n5', at: 'ev', wrong: 'SUM({et}:{ez})', why: 'You added the EMVs of the three rows. But you can rent only one number of boats in a summer.', fix: 'Go column by column: best payoff times probability, then add.' },
        { id: 'best-n1', at: 'best', wrong: 'MAX(SUM({a}),SUM({b}),SUM({c}))', why: 'You added the payoffs of each row without the probabilities.', fix: 'Weigh the payoffs of each row with the probabilities. Then take the largest EMV.' },
        { id: 'best-n2', at: 'best', wrong: 'MEDIAN({et}:{ez})', why: 'You took the middle one of the three EMVs. But the firm can choose the best row.', fix: 'Take the largest of the three EMVs.' },
        { id: 'best-n3', at: 'best', wrong: 'MAX(ABS({pr.1}*{a.1})+{pr.2}*{a.2}+{pr.3}*{a.3},ABS({pr.1}*{b.1})+{pr.2}*{b.2}+{pr.3}*{b.3},ABS({pr.1}*{c.1})+{pr.2}*{c.2}+{pr.3}*{c.3})', why: 'You counted the losses with few tourists as gains.', fix: 'Keep the minus signs of the losses in the EMVs.' },
        { at: 'best', wrong: 'AVERAGE({et}:{ez})', why: 'You took the average of the three EMVs.', fix: 'You choose the best row, so take the largest EMV.' },
        { at: 'ev', wrong: 'MAX({m1}:{m3})', why: 'You took the best number in the whole table.', fix: 'You cannot choose the summer, you only know it. Average the three column winners with their probabilities.' },
        { at: 'ev', wrong: 'AVERAGE({m1}:{m3})', why: 'You gave the three summers the same weight.', fix: 'Use the probabilities as weights.' },
        { at: 'evpi', wrong: '{ev}', why: 'This is what you earn with the crystal ball, not what the ball is worth.', fix: 'Subtract the best EMV you can get without it.' },
        // more (round 7)
        above(1) && { id: 'e2-m1', at: 'e2', wrong: `SUMPRODUCT({${above(1)}},{b})`, why: 'You filled the formula down without $ signs. So it multiplies by the row above, not by the probabilities.', fix: 'Lock the probabilities with $ signs. Every row uses the same ones.' },
        above(2) && { id: 'e3-m1', at: 'e3', wrong: `SUMPRODUCT({${above(2)}},{c})`, why: 'You filled the formula down without $ signs. So it multiplies by the row above, not by the probabilities.', fix: 'Lock the probabilities with $ signs. Every row uses the same ones.' },
        ...[['few', 'a summer with few tourists'], ['normal', 'a normal summer'], ['many', 'a summer with many tourists']].map(([k, w], j) => ({ id: `best-only-${k}`, at: 'best', wrong: `{m${j + 1}}`, why: `This is the best payoff in ${w}. It looks at only one kind of summer. But without information you do not know which summer will come.`, fix: 'Work out the EMV of each row with all three summers. Then take the largest of the three EMVs.' })),
        { id: 'best-m1', at: 'best', wrong: '{ev}', why: 'This is what you earn when you know the summer before you choose.', fix: 'Without information you must pick one row. Take the largest EMV of the three rows.' },
        { id: 'best-m2', at: 'best', wrong: 'SUM({et}:{ez})', why: 'You added the three EMVs. But you can choose only one row.', fix: 'Take the largest EMV.' },
        { id: 'best-m3', at: 'best', wrong: 'MIN({et}:{ez})', why: 'You took the smallest EMV.', fix: 'You choose the best row, so take the largest EMV.' },
        { id: 'best-m4', at: 'best', wrong: '{e1}', why: 'This is the EMV of renting 1 boat.', fix: 'Work out all three EMVs and take the largest.' },
        { id: 'best-m5', at: 'best', wrong: '{e2}', why: 'This is the EMV of renting 2 boats.', fix: 'Work out all three EMVs and take the largest.' },
        { id: 'best-m6', at: 'best', wrong: '{e3}', why: 'This is the EMV of renting 4 boats.', fix: 'Work out all three EMVs and take the largest.' },
        { id: 'best-m7', at: 'best', wrong: 'MAX(AVERAGE({a}),AVERAGE({b}),AVERAGE({c}))', why: 'You took the plain average of each row, as if few, normal and many tourists were equally likely. The probabilities in the table are not used.', fix: 'In each row, multiply each payoff by the probability above it and add the parts. Then take the largest of the three EMVs.' },
        { id: 'best-m8', at: 'best', wrong: 'MAX({top.1}:{end.3})', why: 'You took the largest number in the whole table. It is only one possible result.', fix: 'Work out the EMV of each row first, then take the largest EMV.' },
        { id: 'best-m9', at: 'best', wrong: 'MAX({et}:{ez})/3', why: 'You divided by 3. The probabilities already make the average.', fix: 'Leave the division out.' },
        { id: 'best-m10', at: 'best', wrong: 'MAX(MIN({a}),MIN({b}),MIN({c}))', why: 'You took the best of the worst cases. That is maximin, without probabilities.', fix: 'Work out the EMV of each row, then take the largest.' },
        { id: 'ev-m1', at: 'ev', wrong: '{m1}+{m2}+{m3}', why: 'You added the three best payoffs. Only one of the summers will happen.', fix: 'Multiply each one by its probability first, then add.' },
        { id: 'ev-m2', at: 'ev', wrong: '{pr.1}*{m1}+{pr.2}*{m2}', why: 'You left out the summer with many tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'ev-m3', at: 'ev', wrong: '{pr.2}*{m2}+{pr.3}*{m3}', why: 'You left out the summer with few tourists.', fix: 'All three summers must be in the sum.' },
        { id: 'ev-m4', at: 'ev', wrong: '{pr.1}*{m1}+{pr.3}*{m3}', why: 'You left out the normal summer.', fix: 'All three summers must be in the sum.' },
        { id: 'ev-m5', at: 'ev', wrong: '({pr.1}*{m1}+{pr.2}*{m2}+{pr.3}*{m3})/3', why: 'You divided by 3. The probabilities already make the average.', fix: 'Leave the division out.' },
        { id: 'ev-m6', at: 'ev', wrong: '{pr.3}*{m1}+{pr.2}*{m2}+{pr.1}*{m3}', why: 'You swapped the probabilities of few and many tourists.', fix: 'Use the probability that stands above each column.' },
        { id: 'ev-m7', at: 'ev', wrong: '{pr.1}*MAX({a})+{pr.2}*MAX({b})+{pr.3}*MAX({c})', why: 'You took the best payoff of each row, so of each number of boats. But with perfect information you know the summer, and each summer is a column.', fix: 'With perfect information you know the summer. So take the best payoff of each column, one for each summer.' },
        { id: 'ev-m8', at: 'ev', wrong: '{pr.3}*{m3}', why: 'You used only the best summer.', fix: 'Add the other two summers: best payoff times probability.' },
        { id: 'ev-m9', at: 'ev', wrong: '{pr.1}*MIN({top.1}:{end.1})+{pr.2}*MIN({top.2}:{end.2})+{pr.3}*MIN({top.3}:{end.3})', why: 'You took the worst payoff in each column.', fix: 'You know the summer, so you pick the best payoff in each column.' },
        { id: 'evpi-m1', at: 'evpi', wrong: '{best}-{ev}', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the value with information minus the value without it.' },
        { id: 'evpi-m2', at: 'evpi', wrong: '{ev}/{best}', why: 'You divided the two numbers.', fix: 'The value of knowing is a difference in money: subtract.' },
        { id: 'evpi-m3', at: 'evpi', wrong: '{ev}/{best}-1', why: 'This is the gain as a percentage.', fix: 'The question asks for money: value with information minus the best EMV without it.' },
        { id: 'evpi-m4', at: 'evpi', wrong: '{ev}-AVERAGE({et}:{ez})', why: 'You compared with the average of the three EMVs.', fix: 'Without information you would take the best row, so subtract the largest EMV.' },
        { id: 'evpi-m5', at: 'evpi', wrong: '{pr.1}*({m1}-{c.1})+{pr.2}*({m2}-{c.2})+{pr.3}*{m3}', why: 'You added up what knowing gains in each summer. But in the summer with many tourists you counted the whole payoff of 4 boats, and the firm also gets this money without a forecast.', fix: 'Take it off in every summer. Then only the extra money from knowing is left.' },
        { id: 'evpi-m6', at: 'evpi', wrong: '{ev}+{best}', why: 'You added the two values.', fix: 'The value of knowing is the difference: subtract.' },
        { id: 'evpi-m7', at: 'evpi', wrong: 'MAX({m1}:{m3})-{best}', why: 'You compared with the best number in the whole table.', fix: 'You cannot choose the summer. Use the average of the best payoffs with their probabilities.' },
      ],
      check: (v) => new Set([v('e1'), v('e2'), v('e3')].map((x) => x.toFixed(1))).size === 3,
      meaning: (v) => `Without a forecast, the firm should ${nm[[v('e1'), v('e2'), v('e3')].indexOf(v('best'))].toLowerCase()}, because that has the best EMV. Even a perfect forecast is only worth ${s(v('evpi'), 2)} thousand DKK. If somebody asks more for a study, the firm should say no at once.`,
    };
  },
};

const bayes = {
  id: 'bayes', title: 'Can you trust the test? (Bayes)', ch: 'Imperfect information',
  gen(r) {
    const f = firm(r), pg = r.step(0.2, 0.5, 0.05), tp = r.step(0.7, 0.9, 0.05), fp = r.step(0.1, 0.3, 0.05);
    return {
      text: `<p>From experience, ${f} knows that ${ps(pg)} of its new snacks become a success. A taste panel gives each snack a thumbs up or a thumbs down before the launch. When a snack is a future success, the panel says thumbs up in ${ps(tp)} of the cases. When a snack is a future flop, the panel still says thumbs up in ${ps(fp)} of the cases.</p><p>How often does the panel say thumbs up? When it does, what is the chance of a success? And what is the chance of a success after a thumbs down?</p>`,
      how: 'Thumbs up can happen in two ways: the snack is good and the panel is right, or the snack is bad and the panel is wrong. Work out both, and add them. Then ask: which share of all thumbs up comes from good snacks?',
      vars: `P(success) = ${ps(pg)} (the prior) · P(flop) = ${ps(+(1 - pg).toFixed(2))} · P(up if success) = ${ps(tp)} · P(up if flop) = ${ps(fp)}`,
      data: [['Success, before the test', K('g', pg)], ['Thumbs up if success', K('t', tp)], ['Thumbs up if flop', K('u', fp)]],
      steps: [
        S('a', 'Success and thumbs up', '{g}*{t}', 'a good snack, and the panel sees it', 'p4'),
        S('b', 'Flop and thumbs up', '(1-{g})*{u}', 'a bad snack, but the panel is fooled', 'p4'),
        S('up', 'P(thumbs up)', '{a}+{b}', 'the two ways added', 'pct'),
        S('post', 'P(success if thumbs up)', '{a}/{up}', 'the share of the thumbs up that is right', 'pct'),
        S('post2', 'P(success if thumbs down)', '{g}*(1-{t})/(1-{up})', 'good snacks the panel missed, as a share of all thumbs down', 'pct'),
      ],
      answers: [{ label: 'P(thumbs up)', of: 'up', kind: 'pct' }, { label: 'P(success if thumbs up)', of: 'post', kind: 'pct', how: 'Take only the snacks with thumbs up. Which part of them are real successes?' }, { label: 'P(success if thumbs down)', of: 'post2', kind: 'pct', how: 'Now look at the thumbs down. A success gets it with chance 1 − P(up if success). Divide by the chance of a thumbs down.' }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 6
          { alt: { M1: fill('1-{g}'), M5: fill('1-{t}'), M6: fill('1-{u}'), M2: fill('{g}*M5'), M3: '=M1*M6', M4: '=M2+M3', [at.b]: fill('M1*{u}'), [at.post2]: '=M2/M4' },
            names: { M1: 'Chance of a flop: 1 minus the chance of a success', M5: 'Thumbs down if success: 1 minus thumbs up if success', M6: 'Thumbs down if flop: 1 minus thumbs up if flop', M2: 'Success and thumbs down: chance of a success times thumbs down if success', M3: 'Flop and thumbs down: chance of a flop times thumbs down if flop', M4: 'P(thumbs down): the two ways added' },
            lib: [
              { id: 'down-mix', step: 'M4', wrong: fill('{a}+M2'), why: 'You added the good snacks with a thumbs up and the good snacks with a thumbs down. Together these are just all successes.', fix: 'For all thumbs down, add the good snacks and the flops that get a thumbs down.' },
              { id: 'down-mixb', step: 'M4', wrong: fill('{b}+M3'), why: 'You added the flops with a thumbs up and the flops with a thumbs down. Together these are just all flops.', fix: 'For all thumbs down, add the good snacks and the flops that get a thumbs down.' },
              { id: 'down-up', step: 'M3', wrong: fill('M1*{u}'), why: 'These are the flops with a thumbs up. But here you look at the thumbs down.', fix: 'Multiply the chance of a flop by 1 minus “thumbs up if flop”.' },
              { id: 'down-hit', step: 'M2', wrong: fill('{g}*{t}'), why: 'These are the good snacks with a thumbs up. But here you look at the thumbs down.', fix: 'Multiply the chance of a success by 1 minus “thumbs up if success”.' },
              { id: 'post2-m2', step: at.post2, wrong: fill('1-{t}'), why: 'This is the chance of a thumbs down if it is a success. The question is the other way round.', fix: 'Multiply it by the chance of a success and divide by P(thumbs down).' } ] },

          // round 5
          { alt: { Q1: fill('1-{up}'), Q2: fill('1-{g}'), [at.b]: fill('Q2*{u}'), [at.post2]: fill('{g}*(1-{t})/Q1') }, names: { Q1: 'P(thumbs down): 1 minus P(thumbs up)', Q2: 'Chance of a flop: 1 minus the chance of a success' },
            lib: [
              { id: 'down-copy', step: 'Q1', wrong: fill('{up}'), why: 'This cell should be the chance of a thumbs down, but it only repeats the chance of a thumbs up. The step “1 minus” is missing.', fix: 'Take 1 minus P(thumbs up).' },
              { id: 'down-t', step: 'Q1', wrong: fill('1-{t}'), why: 'This is the chance of a thumbs down only for a success. Flops get a thumbs down too.', fix: 'Take 1 minus P(thumbs up). It has both kinds of snacks in it.' },
              { id: 'down-u', step: 'Q1', wrong: fill('1-{u}'), why: 'This is the chance of a thumbs down only for a flop. A success can get a thumbs down too.', fix: 'Take 1 minus P(thumbs up). It has both kinds of snacks in it.' },
              { id: 'flop-copy', step: 'Q2', wrong: fill('{g}'), why: 'This cell should be the chance of a flop, but it only repeats the chance of a success.', fix: 'Take 1 minus the chance of a success.' },
              { id: 'flop-t', step: 'Q2', wrong: fill('1-{t}'), why: 'This is how often a success gets a thumbs down. It is not the chance of a flop.', fix: 'Take 1 minus the chance of a success.' } ] },
          // round 5
          // counting with 100 snacks (or 10, or 1,000)
          ...[100, 10, 1000].map((N) => ({ alt: { P1: fill(`${N}*{g}`), P2: `=${N}-P1`, P3: fill('P1*{t}'), P4: fill('P2*{u}'), P5: '=P3+P4', [at.up]: `=P5/${N}`, [at.post]: '=P3/P5', [at.post2]: `=(P1-P3)/(${N}-P5)` },
            names: { P1: `Successes out of ${N} snacks`, P2: `Flops out of ${N} snacks`, P3: 'Successes with a thumbs up', P4: 'Flops with a thumbs up', P5: 'All snacks with a thumbs up', [at.up]: `P(thumbs up): all thumbs up divided by the ${N} snacks`, [at.post]: 'P(success if thumbs up): successes with a thumbs up, as a share of all thumbs up', [at.post2]: 'P(success if thumbs down): successes with a thumbs down, as a share of all thumbs down' },
            lib: [
              { id: 'n-count' + N, step: at.up, wrong: '=P5', why: 'This is a number of snacks, not a chance. The last step is missing.', fix: `Divide it by all ${N} snacks.` },
              // the same slips with every number typed by hand
              ...[['P4', fp * N, 'flopall', 'You started from all snacks. But the wrong thumbs up come only from the flops.', 'Start from the number of flops.'], ['P4', N * pg * fp, 'flopgood', 'You multiplied the number of successes. But the wrong thumbs up come from the flops.', 'Start from the number of flops.'], ['P4', N * (1 - pg) * (1 - fp), 'flopdown', 'You counted the flops with a thumbs down. This cell needs the flops that fooled the panel.', 'Multiply the flops by “thumbs up if flop” itself, not by 1 minus it.'], ['P4', N * (1 - pg) * tp, 'flopt', 'You used the test number of the successes for the flops.', 'Multiply the flops by “thumbs up if flop”.'], ['P3', N * tp, 'goodall', 'You started from all snacks. But this cell is about the successes only.', 'Start from the number of successes.']].flatMap(([c, x0, id, why, fix]) => { const z = (y) => +y.toPrecision(12), o = { P1: z(N * pg), P2: z(N * (1 - pg)), P3: z(N * pg * tp), P4: z(N * (1 - pg) * fp), [c]: z(x0) }; return [[at.up, `=(${o.P3}+${o.P4})/${N}`], [at.post, `=${o.P3}/(${o.P3}+${o.P4})`], [at.post2, `=(${o.P1}-${o.P3})/(${N}-${o.P3}-${o.P4})`]].map(([q, w], i) => ({ id: `n-${id}${N}-typed${i}`, step: c, over: { ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, '=' + v])), [q]: w }, why, fix })); }),
              ...[at.up, at.post, at.post2].map((c, i) => ({ id: `n-round${N}-${i}`, step: c, over: { P3: fill(`ROUND(P1*{t},0)`), P4: fill('ROUND(P2*{u},0)'), P5: '=P3+P4', [c]: [`=P5/${N}`, '=P3/P5', `=(P1-P3)/(${N}-P5)`][i] }, why: `You counted with ${N} snacks and rounded the numbers of thumbs up to whole snacks. This rounding changes the result.`, fix: 'Do not round in between. The average number of snacks can have decimals, or you can work with the chances directly.' })),
              { id: 'n-flopdown' + N, step: 'P4', wrong: fill('P2*(1-{u})'), why: 'You counted the flops with a thumbs down. This cell needs the flops that fooled the panel.', fix: 'Multiply the flops by “thumbs up if flop” itself, not by 1 minus it.' },
              { id: 'n-flopt' + N, step: 'P4', wrong: fill('P2*{t}'), why: 'You used the test number of the successes for the flops.', fix: 'Multiply the flops by “thumbs up if flop”.' },
              { id: 'n-flopmiss' + N, step: 'P4', wrong: fill('P2*(1-{t})'), why: 'You used 1 minus the number of the successes. But the flops have their own number in the question.', fix: 'Multiply the flops by “thumbs up if flop”.' },
              { id: 'n-flopall' + N, step: 'P4', wrong: fill(`${N}*{u}`), why: 'You started from all snacks. But the wrong thumbs up come only from the flops.', fix: 'Start from the number of flops.' },
              { id: 'n-flopgood' + N, step: 'P4', wrong: fill('P1*{u}'), why: 'You multiplied the number of successes. But the wrong thumbs up come from the flops.', fix: 'Start from the number of flops.' },
              { id: 'n-goodall' + N, step: 'P3', wrong: fill(`${N}*{t}`), why: 'You started from all snacks. But this cell is about the successes only.', fix: 'Start from the number of successes.' },
              { id: 'n-post-good' + N, step: at.post, wrong: '=P3/P1', why: 'You divided by all successes. This only gives back how often a success gets a thumbs up.', fix: 'Divide by all snacks with a thumbs up, good and bad ones.' },
              { id: 'n-post-all' + N, step: at.post, wrong: `=P3/${N}`, why: 'You divided by all snacks. But you know already that this snack has a thumbs up.', fix: 'Divide only by the snacks with a thumbs up.' },
              { id: 'n-post2-all' + N, step: at.post2, wrong: `=(P1-P3)/${N}`, why: 'You divided by all snacks. But you know already that this snack has a thumbs down.', fix: 'Divide only by the snacks with a thumbs down.' } ] })),
          { alt: { M1: fill('1-{g}'), M2: fill('{g}*(1-{t})'), M3: fill('M1*(1-{u})'), M4: '=M2+M3', [at.b]: fill('M1*{u}'), [at.post2]: '=M2/M4' },
            names: { M1: 'Chance of a flop: 1 minus the chance of a success', M2: 'Success and thumbs down: a good snack the panel missed', M3: 'Flop and thumbs down: a bad snack, and the panel sees it', M4: 'P(thumbs down): the two ways added' },
            lib: [
              { id: 'miss-t', step: 'M2', wrong: fill('1-{t}'), why: 'You did not multiply by the chance of a success.', fix: 'Multiply it by the chance of a success.' },
              { id: 'miss-u', step: 'M3', wrong: fill('M1*{u}'), why: 'You used the thumbs up of the flops. Here you need the thumbs down.', fix: 'Use 1 minus thumbs up if flop.' },
              { id: 'miss-one', step: 'M4', wrong: '=M3', why: 'You only counted the flops.', fix: 'Add the good snacks that got a thumbs down.' },
              { id: 'miss-flip', step: at.post2, wrong: '=M3/M4', why: 'This is the chance of a flop after a thumbs down.', fix: 'Put the good snacks with a thumbs down on top.' } ] },
        ];
      },
      slips: [
        { id: 'post2-joint', at: 'post2', wrong: '1-{a}', why: 'This is the chance of everything except “success and thumbs up”. It has nothing to do with a thumbs down yet.', fix: 'Take the good snacks with a thumbs down, and divide them by all snacks with a thumbs down.' },
        // round 5
        { id: 'a-copy', at: 'a', wrong: '{t}', why: 'This is only how often a success gets a thumbs up. The chance of a success is missing.', fix: 'Multiply it by the chance of a success.' },
        { id: 'a-div', at: 'a', wrong: '{t}/{g}', why: 'You divided by the chance of a success.', fix: 'Both things must happen, so multiply the two chances.' },
        { id: 'a-prior', at: 'a', wrong: '{g}', why: 'This is only the chance of a success. Not every success gets a thumbs up.', fix: 'Multiply it by “thumbs up if success”.' },
        { id: 'b-only', at: 'b', wrong: '1-{g}', why: 'This is only the chance of a flop. Most flops do not get a thumbs up.', fix: 'Multiply it by “thumbs up if flop”.' },
        { id: 'b-t', at: 'b', wrong: '(1-{g})*{t}', why: 'You used the test number of the successes for the flops.', fix: 'Multiply the chance of a flop by “thumbs up if flop”.' },
        // more (round 8)
        { id: 'up-n1~', at: 'up', wrong: '({t}+{u})/2', why: 'You took the plain average of the two test numbers, as if successes and flops were equally common.', fix: 'Weigh them: the first number with the share of successes, the second one with the share of flops.' },
        { id: 'up-n2', at: 'up', wrong: '{a}-{b}', why: 'You took the wrong thumbs up of the flops off. But a thumbs up for a flop is also a thumbs up.', fix: 'Add the two ways to get a thumbs up.' },
        { id: 'up-n3', at: 'up', wrong: '{g}+{t}+{u}', why: 'You added all numbers of the question. But one thumbs up needs two things at once: the kind of snack and the opinion of the panel.', fix: 'Multiply along each way first, then add the two ways.' },
        { id: 'up-n4', at: 'up', wrong: '{t}*{u}', why: 'You multiplied the two test numbers. One snack is a success or a flop, never both.', fix: 'Multiply each test number by the share of its own kind of snack, then add.' },
        { id: 'up-n5', at: 'up', wrong: '{t}-{u}', why: 'You subtracted the two test numbers. This does not use how common good snacks are.', fix: 'Multiply each test number by the share of its own kind of snack, then add.' },
        { id: 'post-n2', at: 'post', wrong: '1-{u}', why: 'This is how often a flop gets a thumbs down. The question starts from a thumbs up.', fix: 'Divide the successes with a thumbs up by all thumbs up.' },
        { id: 'post-n3', at: 'post', wrong: '{g}*{t}+{g}', why: 'You added the chance before the test. The test does not add to it, it replaces it by a better number.', fix: 'Divide the successes with a thumbs up by all thumbs up.' },
        { id: 'post-n4', at: 'post', wrong: '{a}/({a}-{b})', why: 'Below the line you took the flops with a thumbs up off. But all thumbs up together are the whole.', fix: 'Add the two ways below the line.' },
        { id: 'post-n5', at: 'post', wrong: '{t}*{up}', why: 'You multiplied the test number by the share of all thumbs up. The share of good snacks is missing.', fix: 'Divide the successes with a thumbs up by all thumbs up.' },
        { id: 'post2-n1', at: 'post2', wrong: '(1-{t})/((1-{t})+(1-{u}))', why: 'You compared only how often each kind of snack gets a thumbs down. This would be right if successes and flops were equally common.', fix: 'Multiply each thumbs down number by the share of its kind of snack first.' },
        { id: 'post2-n2', at: 'post2', wrong: '{g}*(1-{t})/(1-{post})', why: 'You divided by 1 minus the chance of a success after a thumbs up. But the whole is here all snacks with a thumbs down.', fix: 'Divide by 1 minus P(thumbs up).' },
        { id: 'post2-n3', at: 'post2', wrong: '1-{up}', why: 'This is the chance of a thumbs down for any snack. The question asks which part of these is a success.', fix: 'Divide the successes with a thumbs down by this number.' },
        { id: 'post2-n4', at: 'post2', wrong: '{g}*(1-{t})/({g}*(1-{t})+(1-{g})*{u})', why: 'Below the line you added the flops with a thumbs up. But only the snacks with a thumbs down count here.', fix: 'Use the flops with a thumbs down: 1 minus their thumbs up number.' },
        { id: 'post2-n6', at: 'post2', wrong: '{g}/(1-{up})', why: 'You counted all successes on top. But most of them get a thumbs up.', fix: 'Multiply on top by the chance that a success gets a thumbs down.' },
        { at: 'up', wrong: '{t}+{u}', why: 'You added the two test numbers without looking at how common good and bad snacks are.', fix: 'Multiply each one by the chance of its state first: success or flop.' },
        { at: 'up', wrong: '{a}', why: 'You only counted the good snacks.', fix: 'The panel also gives thumbs up to some flops. Add (1 − P(success)) × P(up if flop).' },
        { at: 'post', wrong: '{t}', why: 'This is the chance of thumbs up <b>if</b> it is a success. The question is the other way round.', fix: 'Divide “success and thumbs up” by all thumbs up.' },
        { at: 'post', wrong: '{a}', why: 'This is the chance that both happen: success and thumbs up.', fix: 'You already know the thumb is up, so divide by P(thumbs up).' },
        { at: 'post2', wrong: '1-{post}', why: 'This is the chance of a <b>flop after thumbs up</b>.', fix: 'Start again with the thumbs down: P(success) × (1 − P(up if success)), divided by P(thumbs down).' },
        { at: 'post2', wrong: '{g}*(1-{t})', why: 'This is the chance that both happen: success and thumbs down.', fix: 'Divide it by P(thumbs down) = 1 − P(thumbs up).' },
        // more (round 7)
        { id: 'a-m1', at: 'a', wrong: '{g}+{t}', why: 'You added the two chances.', fix: 'Both must happen, so multiply them.' },
        { id: 'a-m2', at: 'a', wrong: '(1-{g})*{t}', why: 'You used the chance of a flop.', fix: 'This number belongs to the good snacks: multiply by the chance of a success.' },
        { id: 'b-m1', at: 'b', wrong: '(1-{g})*(1-{u})', why: 'You used 1 minus the test number of the flops. That is how often the panel is right about a flop.', fix: 'For a wrong thumbs up, use the number itself: thumbs up if flop.' },
        { id: 'b-m2', at: 'b', wrong: '{g}*{u}', why: 'You multiplied by the chance of a success.', fix: 'This number belongs to the flops: multiply by 1 minus the chance of a success.' },
        { id: 'b-m3', at: 'b', wrong: '{u}', why: 'You did not multiply by the share of flops.', fix: 'Only the flops can give this wrong thumbs up. Multiply by 1 minus the chance of a success.' },
        { id: 'b-m5', at: 'b', wrong: '(1-{g})+{u}', why: 'You added the two chances.', fix: 'Both must happen, so multiply them.' },
        { id: 'b-m6', at: 'b', wrong: '1-{a}', why: 'This is everything except a success with a thumbs up. It also counts the snacks with a thumbs down.', fix: 'Multiply the chance of a flop by the chance of a thumbs up if flop.' },
        { id: 'a-m3', at: 'a', wrong: '{g}*(1-{t})', why: 'You used 1 minus the test number. That is the chance of a thumbs down for a good snack.', fix: 'Use the number for thumbs up if success as it is.' },
        { id: 'a-m4', at: 'a', wrong: '{g}*{u}', why: 'You used the test number of the flops.', fix: 'Take the number for thumbs up if success.' },
        { id: 'b-m4', at: 'b', wrong: '(1-{t})*(1-{g})', why: 'You used 1 minus the test number of the good snacks.', fix: 'The flops have their own number: thumbs up if flop.' },
        { id: 'up-m1', at: 'up', wrong: '{b}', why: 'You only counted the flops.', fix: 'Add the good snacks with a thumbs up too.' },
        { id: 'up-m2', at: 'up', wrong: '{a}*{b}', why: 'You multiplied the two ways.', fix: 'They are two different ways to get a thumbs up, so add them.' },
        { id: 'up-m3', at: 'up', wrong: '{t}', why: 'This is only the chance of a thumbs up for a good snack.', fix: 'Count the good snacks and the flops, each with its own share.' },
        { id: 'up-m4', at: 'up', wrong: '{g}*{t}+{u}', why: 'You used the thumbs-up chance of the flops for all snacks. But it only counts for the snacks that are flops.', fix: 'Multiply it by the share of flops: 1 minus the chance of a success.' },
        { id: 'up-m5', at: 'up', wrong: '{g}*{t}+{g}*{u}', why: 'You used the chance of a success for the flops too.', fix: 'For the flops use 1 minus this chance.' },
        { id: 'up-m6', at: 'up', wrong: '{g}*{t}+(1-{g})*(1-{u})', why: 'You used 1 minus the test number of the flops. That is how often the panel is right about a flop.', fix: 'For a wrong thumbs up, use the number itself: thumbs up if flop.' },
        { id: 'up-m7', at: 'up', wrong: '{g}*{t}+(1-{g})*(1-{t})', why: 'You used 1 minus the number of the good snacks for the flops.', fix: 'The flops have their own number: thumbs up if flop.' },
        { id: 'up-m8', at: 'up', wrong: '1-({a}+{b})', why: 'This is the chance of a thumbs down.', fix: 'The question asks for a thumbs up.' },
        { id: 'up-m9', at: 'up', wrong: '(1-{g})*{t}+{g}*{u}', why: 'You swapped success and flop.', fix: 'The chance of a success belongs to thumbs up if success.' },
        { id: 'post-m1', at: 'post', wrong: '{a}/({g}*{t}+{u})', why: 'Below the line, the thumbs up of the flops is not multiplied by the share of flops.', fix: 'Divide by P(thumbs up), where each test number is multiplied by the chance of its own state.' },
        { id: 'post-m2', at: 'post', wrong: '{t}/({t}+{u})', why: 'You did not use how common good snacks are.', fix: 'Multiply each test number by the chance of its state first.' },
        { id: 'post-m3', at: 'post', wrong: '{b}/{up}', why: 'This is the chance of a flop after a thumbs up.', fix: 'Put success and thumbs up on top.' },
        { id: 'post-m4', at: 'post', wrong: '{up}/{a}', why: 'The division is the wrong way round.', fix: 'Divide success and thumbs up by all thumbs up.' },
        { id: 'post-m5', at: 'post', wrong: '{g}/{up}', why: 'You forgot that not every good snack gets a thumbs up.', fix: 'On top use success and thumbs up: chance of success times thumbs up if success.' },
        { id: 'post-m6', at: 'post', wrong: '{t}/{up}', why: 'You forgot the chance of a success on top.', fix: 'On top use chance of success times thumbs up if success.' },
        { id: 'post-m7', at: 'post', wrong: '{a}/{b}', why: 'You divided by the flops with a thumbs up only.', fix: 'Divide by all thumbs up: the good snacks and the flops together.' },
        { id: 'post-m8', at: 'post', wrong: '{g}', why: 'This is the chance before the test.', fix: 'A thumbs up is news. Use it: success and thumbs up, divided by all thumbs up.' },
        { id: 'post-m9', at: 'post', wrong: '{a}*{up}', why: 'You multiplied by P(thumbs up).', fix: 'You already know the thumb is up, so divide by it.' },
        { id: 'post-m10', at: 'post', wrong: '{g}*{t}/({g}*{t}+(1-{g})*(1-{t}))', why: 'Below the line you used 1 minus the number of the good snacks for the flops.', fix: 'The flops have their own number: thumbs up if flop.' },
        { id: 'post2-m1', at: 'post2', wrong: '{g}*(1-{t})/{up}', why: 'You divided by the chance of a thumbs up. But the question is about the snacks with a thumbs down, so these are the whole here.', fix: 'Divide by the chance of a thumbs down: 1 minus P(thumbs up).' },
        { id: 'post2-m3', at: 'post2', wrong: '{g}*{t}/(1-{up})', why: 'On top you used the good snacks with a thumbs up.', fix: 'Use the good snacks with a thumbs down: chance of success times (1 minus thumbs up if success).' },
        { id: 'post2-m4', at: 'post2', wrong: '(1-{g})*(1-{u})/(1-{up})', why: 'This is the chance of a flop after a thumbs down.', fix: 'The question asks for a success. Put the good snacks the panel missed on top.' },
        { id: 'post2-m5', at: 'post2', wrong: '{u}', why: 'This is the chance of a thumbs up if it is a flop.', fix: 'You need the chance of a success after a thumbs down.' },
        { id: 'post2-m6', at: 'post2', wrong: '(1-{g})*(1-{t})/(1-{up})', why: 'You used the chance of a flop on top.', fix: 'On top you need the good snacks the panel missed: chance of success times (1 minus thumbs up if success).' },
        { id: 'post2-m7', at: 'post2', wrong: '{g}-{post}', why: 'You subtracted the chance after a thumbs up.', fix: 'A thumbs down has its own calculation: good snacks the panel missed, divided by all thumbs down.' },
        { id: 'post2-m8', at: 'post2', wrong: '(1-{t})/(1-{up})', why: 'You forgot the chance of a success on top.', fix: 'Multiply 1 minus thumbs up if success by the chance of a success.' },
      ],
      meaning: (v) => `Before the test the chance was ${ps(pg)}. A thumbs up moves it to ${p(v('post'), 1)}, and a thumbs down to ${p(v('post2'), 1)}. The further these two are apart, the more the test tells you.`,
    };
  },
};

const evsi = {
  id: 'evsi', title: 'EVSI: is the market study worth its price?', ch: 'Imperfect information',
  gen(r) {
    const f = firm(r), pg = r.step(0.35, 0.6, 0.05), tp = r.step(0.75, 0.95, 0.05), fp = r.step(0.1, 0.3, 0.05), win = r.step(200, 600, 20), lose = r.step(150, 500, 10), fee = r.step(10, 100, 5);
    return {
      text: `<p>${f} can launch a new cooler bag or not. In a good market it earns ${n(win, 0)}. In a bad market it loses ${n(lose, 0)}. Not launching gives 0. The chance of a good market is ${ps(pg)}.</p><p>A market study costs ${fee}. In a good market it says “go” in ${ps(tp)} of the cases. In a bad market it says “go” in ${ps(fp)} of the cases. If it says “stop”, the firm will not launch. All money is in 1,000 DKK.</p><p>What is the best EMV without the study? If the study says “go”, what is the chance of a good market? What is the EV with the study, before you pay for it? What is the EVSI? Should the firm buy the study?</p>`,
      how: 'Without the study: launch if the EMV is above 0. With the study: you launch only when it says “go”. So you win when the market is good and it says “go”, and you lose when the market is bad and it still says “go”.',
      vars: `P(good) = ${ps(pg)} · “go” if good = ${ps(tp)} · “go” if bad = ${ps(fp)} · gain = ${n(win, 0)} · loss = ${n(lose, 0)} · price of the study = ${fee}`,
      data: [['Chance of a good market', K('g', pg)], ['Gain in a good market', K('w', win)], ['Loss in a bad market', K('l', lose)], ['Study says go, if good', K('t', tp)], ['Study says go, if bad', K('u', fp)], ['Price of the study', K('fee', fee)]],
      steps: [
        S('go0', 'EMV of launching now', '{g}*{w}-(1-{g})*{l}', 'chance of a good market times the gain, minus chance of a bad market times the loss. The chance of a bad market is 1 − the chance of a good one. The loss is typed without a minus, so you subtract it.', 'n2'),
        S('best', 'Best EMV without the study', 'MAX({go0},0)', 'you can always choose not to launch, which gives 0', 'n2'),
        S('pgo', 'P(study says go)', '{g}*{t}+(1-{g})*{u}', 'right “go” plus wrong “go”', 'pct'),
        S('post', 'P(good if go)', '{g}*{t}/{pgo}', 'Bayes: the share of “go” that is right', 'pct'),
        S('ego', 'EMV of launching after “go”', '{post}*{w}-(1-{post})*{l}', 'the same formula as in the first step, but with the new chance of a good market', 'n2'),
        S('ev', 'EV with the study', '{pgo}*MAX({ego},0)+(1-{pgo})*0', 'average over the two signals. “Go”: launch. “Stop”: do nothing and get 0. The chance of “stop” is 1 − P(go).', 'n2'),
        S('evsi', 'EVSI', '{ev}-{best}', 'what the study adds, before its price', 'n2'),
      ],
      // the study must be able to change the decision, and after "stop" it must really be right not to launch
      check: (v) => { const q = v('pgo'), bad = pg * (1 - tp) / (1 - q); return v('ego') > 5 && bad * win - (1 - bad) * lose < -5 && v('evsi') > 2 && Math.abs(v('evsi') - fee) > 1.5; },
      answers: [{ label: 'Best EMV without the study', of: 'best' }, { label: 'P(good if the study says “go”)', of: 'post', kind: 'pct', how: 'This is Bayes again. All “go” answers: right ones plus wrong ones. Which share is right?' }, { label: 'EV with the study (before its price)', of: 'ev', how: 'Work out the EMV of launching with the new chance. You only launch when the study says “go”, so multiply by P(go). After “stop” you get 0.' }, { label: 'EVSI', of: 'evsi', how: 'Compare the EV with the study with the best you can do without it.' },
        { kind: 'choice', make: (v) => { const y = v('evsi') > fee; return choose(`Should the firm buy the study for ${fee}?`, [['Yes, buy it', y ? 'It is worth more than it costs.' : 'It costs more than the EVSI.'], ['No, decide without it', y ? 'The EVSI is higher than the price, so the study pays for itself.' : 'The EVSI is lower than the price.']], y ? 0 : 1, { how: 'Compare the EVSI with the price of the study. Buy it only if the EVSI is higher.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        return [

          // round 5
          { alt: { Q1: fill('1-{g}'), Q2: fill('1-{post}'), [at.go0]: fill('{g}*{w}-Q1*{l}'), [at.pgo]: fill('{g}*{t}+Q1*{u}'), [at.ego]: fill('{post}*{w}-Q2*{l}') }, names: { Q1: 'Chance of a bad market: 1 minus the chance of a good one', Q2: 'Chance of a bad market after a “go”: 1 minus the new chance of a good one' },
            lib: [
              { id: 'bad-copy', step: 'Q1', wrong: fill('{g}'), why: 'This cell should be the chance of a bad market, but it only repeats the chance of a good one.', fix: 'Take 1 minus the chance of a good market.' },
              { id: 'bad-copy2', step: 'Q2', wrong: fill('{post}'), why: 'This cell should be the chance of a bad market after a “go”, but it only repeats the chance of a good one.', fix: 'Take 1 minus P(good if go).' },
              { id: 'bad-old', step: 'Q2', wrong: fill('1-{g}'), why: 'This is the chance of a bad market from before the study. After a “go” a bad market is less likely.', fix: 'Take 1 minus the new chance, P(good if go).' },
              { id: 'bad-t', step: 'Q2', wrong: fill('1-{t}'), why: 'This is how often the study says “stop” in a good market. It is not the chance of a bad market.', fix: 'Take 1 minus P(good if go).' } ] },
          { alt: { M1: fill('100*{g}'), M2: '=100-M1', M3: fill('M1*{t}'), M4: fill('M2*{u}'), M5: '=M3+M4', [at.pgo]: '=M5/100', [at.post]: '=M3/M5', [at.ev]: fill('(M3*{w}-M4*{l})/100') },
            names: { M1: 'Good markets out of 100', M2: 'Bad markets out of 100', M3: 'Good markets where the study says “go”', M4: 'Bad markets where the study says “go” by mistake', M5: 'All “go” answers out of 100 markets', [at.post]: 'P(good if go): right “go” answers divided by all “go” answers', [at.ev]: 'EV with the study: gains from the right “go” answers minus losses from the wrong ones, for one market' },
            lib: [
              { id: 'h-stop', step: 'M4', wrong: fill('M2*(1-{u})'), why: 'You counted the bad markets where the study says “stop”. But this cell needs the wrong “go” answers.', fix: 'Multiply the bad markets by “go, if bad” itself, not by 1 minus it.' },
              { id: 'h-tmiss', step: 'M4', wrong: fill('M2*(1-{t})'), why: 'You used 1 minus the number for a good market. But the bad market has its own number in the question.', fix: 'Multiply the bad markets by “go, if bad”.' },
              { id: 'h-tbad', step: 'M4', wrong: fill('M2*{t}'), why: 'You used “go, if good” for the bad markets.', fix: 'Multiply the bad markets by “go, if bad”.' },
              { id: 'h-goodu', step: 'M4', wrong: fill('M1*{u}'), why: 'You multiplied the good markets. But the wrong “go” answers come from the bad markets.', fix: 'Start from the bad markets.' },
              { id: 'h-allu', step: 'M4', wrong: fill('100*{u}'), why: 'You started from all 100 markets. But the wrong “go” answers come only from the bad ones.', fix: 'Start from the bad markets.' },
              { id: 'h-allt', step: 'M3', wrong: fill('100*{t}'), why: 'You started from all 100 markets. But the right “go” answers come only from the good ones.', fix: 'Start from the good markets.' },
              { id: 'h-goodstop', step: 'M3', wrong: fill('M1*(1-{t})'), why: 'You counted the good markets where the study says “stop”.', fix: 'Multiply the good markets by “go, if good” itself, not by 1 minus it.' },
              { id: 'h-share', step: at.post, wrong: '=M3/M1', why: 'You divided by the good markets. This only gives back how often the study says “go” in a good market.', fix: 'Divide by all “go” answers, the right ones and the wrong ones.' },
              { id: 'h-share100', step: at.post, wrong: '=M3/100', why: 'You divided by all 100 markets. But you already know that the study says “go”.', fix: 'Divide by the “go” answers only.' },
              { id: 'h-odds', step: at.post, wrong: '=M3/M4', why: 'You divided the right “go” answers by the wrong ones. This is not a share.', fix: 'Divide by both together.' },
              { id: 'h-ev100', step: at.ev, wrong: fill('M3*{w}-M4*{l}'), why: 'This is the money from all 100 markets together. The question is about one market.', fix: 'Divide by 100.' },
              { id: 'h-evgo', step: at.ev, wrong: fill('(M3*{w}-M4*{l})/M5'), why: 'You divided by the “go” answers only. This is what a launch earns after a “go”. But after a “stop” the firm earns 0, and these markets count too.', fix: 'Divide by all 100 markets.' },
              { id: 'h-evall', step: at.ev, wrong: fill('(M3*{w}-M2*{l})/100'), why: 'You counted the loss for all bad markets. But the firm does not launch when the study says “stop”.', fix: 'Use only the bad markets where the study says “go”.' } ] },
          { alt: { M1: fill('{g}*{t}'), M2: fill('(1-{g})*{u}'), [at.pgo]: '=M1+M2', [at.post]: fill('M1/{pgo}'), M3: fill('1-{post}'), [at.ego]: fill('{post}*{w}-M3*{l}') },
            names: { M1: 'Good market and “go”: a right “go”', M2: 'Bad market and “go”: a wrong “go”', M3: 'Chance of a bad market after a “go”: 1 minus the chance of a good one' },
            lib: [
              { id: 'wrong-go-full', step: 'M2', wrong: fill('{u}'), why: 'You took the wrong “go” in full. It can only happen in a bad market.', fix: 'Multiply it by the chance of a bad market: 1 minus the chance of a good market.' },
              { id: 'wrong-go-good', step: 'M2', wrong: fill('{g}*{u}'), why: 'You multiplied by the chance of a good market.', fix: 'The wrong “go” belongs to a bad market: use 1 minus this chance.' },
              { id: 'wrong-go-stop', step: 'M2', wrong: fill('(1-{g})*(1-{u})'), why: 'This is a bad market where the study says “stop”.', fix: 'Use the number itself, not 1 minus it.' },
              { id: 'bad-u', step: 'M3', wrong: fill('{u}'), why: 'This is how often the study says “go” in a bad market.', fix: 'After a “go” the chance of a bad market is 1 minus the chance of a good one.' } ] },
          { alt: { M1: fill('{g}*{t}'), M2: fill('(1-{g})*{u}'), [at.pgo]: '=M1+M2', [at.post]: fill('M1/{pgo}'), M4: fill('M1*{w}'), M5: fill('M2*{l}'), [at.ev]: '=M4-M5' },
            names: { M1: 'Good market and “go”: a right “go”', M2: 'Bad market and “go”: a wrong “go”', M4: 'Money from the right “go”: chance times gain', M5: 'Money lost with the wrong “go”: chance times loss', [at.ev]: 'EV with the study: money from the right “go” minus the money lost with the wrong “go”' },
            lib: [
              { id: 'wrong-go-full', step: 'M2', wrong: fill('{u}'), why: 'You took the wrong “go” in full. It can only happen in a bad market.', fix: 'Multiply it by the chance of a bad market: 1 minus the chance of a good market.' },
              { id: 'plus-loss', step: at.ev, wrong: '=M4+M5', why: 'You added the loss as if it were a gain.', fix: 'Subtract the money you lose with a wrong “go”.' },
              { id: 'only-good', step: at.ev, wrong: '=M4', why: 'You left out the wrong “go”.', fix: 'Subtract the chance of a wrong “go” times the loss.' } ] },
        ];
      },
      slips: [
        { id: 'ev-tpost', at: 'ev', wrong: '{t}*{w}-(1-{t})*{l}', why: 'You used how often the study says “go” in a good market as the chance of a good market. And you did not count that the study does not always say “go”.', fix: 'Take the chance of a right “go” times the gain, minus the chance of a wrong “go” times the loss.' },
        { id: 'ev-rest', at: 'ev', wrong: '{g}*{t}*{w}-(1-{g}*{t})*{l}', why: 'You counted a loss in every case that is not a right “go”. But after a “stop” the firm does not launch, so it loses nothing.', fix: 'Subtract only the chance of a wrong “go” times the loss.' },
        { id: 'post-rest', at: 'post', wrong: '{g}*{t}/({g}*{t}+(1-{g})*(1-{u}))', why: 'Below the line you used 1 minus the test number of the bad market. That is how often the study rightly says “stop”.', fix: 'All “go” answers together are: right “go” plus wrong “go”.' },
        // round 7
        { id: 'best-r2', at: 'best', wrong: 'MAX({g}*{w}-{g}*{l},0)', why: 'You multiplied the loss by the chance of a good market. But the loss comes in a bad market.', fix: 'Multiply the loss by 1 minus the chance of a good market.' },
        { id: 'best-r3', at: 'best', wrong: 'MAX((1-{g})*{w}-{g}*{l},0)', why: 'You swapped the two chances.', fix: 'The gain belongs to the chance of a good market, the loss to 1 minus it.' },
        // round 6
        { id: 'best-z1', at: 'best', wrong: '0*{go0}', why: 'Your number is 0, as if launching earned nothing on average. But the EMV of launching is above 0, so launching is better than doing nothing. The loss comes only in a bad market, so it counts only with the chance of a bad market.', fix: 'Take the larger of the two: the EMV of launching and 0.' },
        { id: 'best-r1', at: 'best', wrong: 'IF({g}*{w}>{l},{g}*{w}-{l},0)', why: 'You took off the loss in full, as if a bad market were sure to come. Then launching looks bad, as if it were better to stay out of the market. But the loss comes only in a bad market.', fix: 'Multiply the loss by the chance of a bad market: 1 minus the chance of a good market.' },
        ...(pg * win - (1 - pg) * lose < 0 ? [{ id: 'best-z2', at: 'best', wrong: '{go0}', why: 'Your number is below 0. This is the EMV of launching, as if the firm had to launch. But it can also choose not to launch, and that gives 0. Here 0 is better than losing money on average.', fix: 'Take the larger of the two: the EMV of launching and 0, with MAX.' }] : []),
        { id: 'post-z3', at: 'post', wrong: '{pgo}', why: 'This is how often the study says “go”. The question asks how often a “go” is right.', fix: 'Divide the right “go” (P(good) × P(go if good)) by this number.' },
        { id: 'post-z4', at: 'post', wrong: '{g}*{t}/((1-{g})*{u})', why: 'You divided the right “go” by the wrong “go”. This compares the two, but it is not a share of all “go”.', fix: 'Divide by all “go” answers: the right ones and the wrong ones together.' },
        { id: 'ev-z5', at: 'ev', wrong: '{g}*{t}*{w}', why: 'You counted only the money from the right “go”. But the study also says “go” in some bad markets, and then the firm loses money.', fix: 'Subtract the chance of a wrong “go” times the loss.' },
        { id: 'ev-z6', at: 'ev', wrong: '{g}*{t}*{w}-{u}*{l}', why: 'You counted the wrong “go” in full. But it can only happen in a bad market.', fix: 'Multiply the wrong “go” by the chance of a bad market too: 1 minus the chance of a good market.' },
        // round 5
        { id: 'go0-nochance', at: 'go0', wrong: '{w}-{l}', why: 'You used no chances. Only one of the two markets will come.', fix: 'Multiply the gain by the chance of a good market, and the loss by 1 minus this chance.' },
        { id: 'go0-plus', at: 'go0', wrong: '{g}*{w}+(1-{g})*{l}', why: 'You added the loss as if it were a gain.', fix: 'Subtract the chance of a bad market times the loss.' },
        { id: 'go0-fee', at: 'go0', wrong: '{g}*{w}-(1-{g})*{l}-{fee}', why: 'You took off the price of the study. But without the study nobody pays for it.', fix: 'Use only the gain, the loss and their chances.' },
        { id: 'pgo-stop', at: 'pgo', wrong: '1-({g}*{t}+(1-{g})*{u})', why: 'This is the chance that the study says “stop”.', fix: 'Add the right “go” and the wrong “go”, and do not take 1 minus it.' },
        { id: 'pgo-swap', at: 'pgo', wrong: '(1-{g})*{t}+{g}*{u}', why: 'You swapped the chances of a good and a bad market.', fix: '“Go, if good” belongs to the chance of a good market.' },
        { id: 'ego-swap', at: 'ego', wrong: '(1-{post})*{w}-{post}*{l}', why: 'You swapped the two chances after the “go”.', fix: 'The gain belongs to P(good if go), the loss to 1 minus it.' },
        { id: 'ego-same', at: 'ego', wrong: '{post}*({w}-{l})', why: 'You used the chance of a good market for the loss too.', fix: 'The loss belongs to a bad market: 1 minus P(good if go).' },
        // round 5
        { id: 'ev-stoplaunch', at: 'ev', wrong: '{pgo}*MAX({ego},0)+(1-{pgo})*{go0}', why: 'You added the EMV of launching for the case that the study says “stop”. But after a “stop” the firm does not launch, so it earns 0 then.', fix: 'Count only the “go” case: chance of a “go” times the EMV after a “go”. The “stop” case adds 0.' },
        { id: 'ev-stoploss', at: 'ev', wrong: '{pgo}*MAX({ego},0)-(1-{pgo})*(1-{g})*{l}', why: 'You also took off a loss for the case that the study says “stop”. But then the firm does not launch, so it cannot lose money.', fix: 'The “stop” case adds 0. Count only the “go” case.' },
        { id: 'ego-oldchance', at: 'ego', wrong: '{g}*{w}-(1-{g})*{l}', why: 'You used the chance of a good market from before the study. But a “go” is news: after it, a good market is more likely.', fix: 'Use the new chance, P(good if go), for the gain. Use 1 minus it for the loss.' },
        { id: 'best-abs', at: 'best', wrong: 'ABS({go0})', why: 'You took the size of the EMV without its minus. But a minus means that launching loses money on average.', fix: 'Take the larger of the EMV and 0. You can always choose not to launch.' },
        ...(pg * win - (1 - pg) * lose < 0 ? [{ id: 'evsi-abs', at: 'evsi', wrong: '{ev}+ABS({go0})', why: 'You compared with launching without the study, which loses money. But without the study the firm would just not launch and get 0.', fix: 'Subtract the best EMV without the study. It is never below 0.' }] : []),
        { id: 'evsi-share', at: 'evsi', wrong: '({ev}-{best})/{ev}', why: 'You turned the value into a share. The question asks for an amount of money.', fix: 'Only subtract: EV with the study minus the best EMV without it.' },
        // more (round 8)
        { id: 'best-avg', at: 'best', wrong: 'AVERAGE({go0},0)', why: 'You took the average of launching and not launching, as if a coin decides. But the firm chooses itself.', fix: 'Take the better of the two: the larger number of the EMV of launching and 0.' },
        { id: 'best-n1', at: 'best', wrong: '{g}*{w}-(1-{g})*{l}-{fee}', why: 'You took off the price of the study. But without the study nobody pays for it.', fix: 'Leave the price of the study out.' },
        { id: 'best-n2', at: 'best', wrong: '({w}-{l})/2', why: 'You gave both markets the same weight.', fix: 'Use the chance of a good market for the gain, and 1 minus it for the loss.' },
        { id: 'go0-n1', at: 'go0', wrong: '(1-{g})*{w}-{g}*{l}', why: 'You swapped the two chances.', fix: 'The gain belongs to the chance of a good market, the loss to 1 minus it.' },
        { id: 'go0-n2', at: 'go0', wrong: '{g}*({w}-{l})', why: 'You used the chance of a good market for the loss too. But the loss comes in a bad market.', fix: 'Multiply the loss by 1 minus the chance of a good market.' },
        { id: 'ev-stopold', at: 'ev', wrong: '{pgo}*{ego}+(1-{pgo})*{best}', why: 'After a “stop” you used the EMV without the study. But after a “stop” the firm does not launch, so it earns 0.', fix: 'Use 0 for the “stop” part. Only the “go” part is left.' },
        { id: 'ev-stoplaunch', at: 'ev', wrong: '{pgo}*{ego}+(1-{pgo})*({g}*(1-{t})/(1-{pgo})*{w}-(1-{g})*(1-{u})/(1-{pgo})*{l})', why: 'You let the firm launch after a “stop” too. Then the study changes nothing, and it cannot be worth anything.', fix: 'After a “stop” the firm does not launch and earns 0. Keep only the “go” part.' },
        { id: 'ev-feein', at: 'ev', wrong: '{pgo}*({ego}-{fee})', why: 'You took the price of the study off in the “go” case. The question asks for the value before you pay for the study.', fix: 'Leave the price of the study out here.' },
        { id: 'ev-n1', at: 'ev', wrong: '{pgo}*{go0}', why: 'The EMV after a “go” in your sheet is worked out with the old chance of a good market. It is the same number as the EMV before the study. But after a “go” a good market is more likely, so the launch is worth more.', fix: 'Work out the EMV of launching again, now with the new chance: the chance of a good market if the study says “go”. If you have this EMV in its own cell, change the chance there. The formula below does it all in one cell.' },
        { id: 'ev-n2', at: 'ev', wrong: '(1-{pgo})*{ego}', why: 'You multiplied by the chance of a “stop”. But the firm launches after a “go”.', fix: 'Multiply by the chance that the study says “go”.' },
        { id: 'ev-n3', at: 'ev', wrong: '{pgo}*{w}-(1-{pgo})*{l}', why: 'You treated “go” as a good market and “stop” as a bad one. But the study can be wrong, and after a “stop” nothing is lost.', fix: 'Multiply the chance of a “go” by the EMV after a “go”.' },
        { id: 'evsi-n1', at: 'evsi', wrong: '{ev}-{go0}-{best}', why: 'You took the EMV without the study off twice.', fix: 'Subtract the best EMV without the study once.' },
        { id: 'evsi-n2', at: 'evsi', wrong: '{fee}', why: 'This is what the study costs, not what it is worth.', fix: 'Take the EV with the study minus the best EMV without it.' },
        { id: 'evsi-n3', at: 'evsi', wrong: '{g}*{w}-{ev}', why: 'You compared the study with perfect information. This is what the study still misses.', fix: 'Compare with the best EMV without the study.' },
        { id: 'evsi-n4', at: 'evsi', wrong: '{ev}-{best}+{fee}', why: 'You added the price of the study. The EVSI does not contain this price at all.', fix: 'Stop after EV with the study minus the best EMV without it.' },
        { at: 'best', wrong: '{g}*{w}+(1-{g})*{l}', why: 'You added the loss as if it were a gain.', fix: 'Subtract the chance of a bad market times the loss.' },
        { at: 'post', wrong: '{t}', why: 'This is how often the study says “go” in a good market. You need it the other way round.', fix: 'Divide P(good) × P(go if good) by P(go).' },
        { at: 'ev', wrong: '{ego}', why: 'You forgot that the study does not always say “go”.', fix: 'Multiply by P(go). In the other cases you do not launch and get 0.' },
        { at: 'evsi', wrong: '{ev}', why: 'This is what you earn with the study. It is not what the study adds.', fix: 'Subtract the best EMV without the study.' },
        { at: 'evsi', wrong: '{ev}-{best}-{fee}', why: 'You already took away the price of the study.', fix: 'EVSI is the value before the price. Compare it with the price afterwards.' },
        // more (round 7)
        { id: 'go0-m1', at: 'go0', wrong: '({w}-{l})/2', why: 'You gave both markets the same weight.', fix: 'Multiply the gain by its chance, and the loss by 1 minus this chance.' },
        { id: 'go0-m2', at: 'go0', wrong: '{g}*{w}-{l}', why: 'You counted the full loss every time.', fix: 'The loss only comes in a bad market. Multiply it by 1 minus the chance of a good market.' },
        { id: 'go0-m3', at: 'go0', wrong: '{g}*{w}', why: 'You left out the bad market.', fix: 'Subtract its chance times the loss.' },
        { id: 'go0-m4', at: 'go0', wrong: '{t}*{w}-(1-{t})*{l}', why: 'You used a number of the study.', fix: 'Without the study you only know the chance of a good market.' },
        { id: 'best-m1', at: 'best', wrong: 'MAX({go0},0)-{fee}', why: 'You took off the price of the study.', fix: 'Without the study there is nothing to pay for it.' },
        { id: 'best-m2', at: 'best', wrong: '{g}*{w}', why: 'You left out the bad market. This is the EV when you know the market for sure.', fix: 'Subtract the chance of a bad market times the loss.' },
        { id: 'best-m3', at: 'best', wrong: '{g}*{w}-{l}', why: 'You counted the full loss every time.', fix: 'The loss only comes in a bad market. Multiply it by 1 minus the chance of a good market.' },
        { id: 'pgo-m1', at: 'pgo', wrong: '{t}+{u}', why: 'You added the two numbers of the study without the chances of the market.', fix: 'Multiply each one by the chance of its market first.' },
        { id: 'pgo-m2', at: 'pgo', wrong: '{g}*{t}', why: 'You only counted the right “go”.', fix: 'The study also says “go” in some bad markets. Add that part.' },
        { id: 'pgo-m3', at: 'pgo', wrong: '{g}*{t}+{u}', why: 'You counted the wrong “go” in full. It only comes in a bad market.', fix: 'Multiply it by 1 minus the chance of a good market.' },
        { id: 'pgo-m4', at: 'pgo', wrong: '({t}+{u})/2', why: 'You took the plain average of the two numbers of the study.', fix: 'Weight them with the chances of a good and a bad market.' },
        { id: 'pgo-m5', at: 'pgo', wrong: '{g}*{t}+{g}*{u}', why: 'You used the chance of a good market in both parts.', fix: 'The wrong “go” belongs to a bad market: use 1 minus this chance.' },
        { id: 'pgo-m6', at: 'pgo', wrong: '{g}*{t}+(1-{g})*(1-{u})', why: 'You used 1 minus the number for a bad market.', fix: 'That is how often the study says “stop”. Use the number itself.' },
        { id: 'pgo-m7', at: 'pgo', wrong: '{g}*{t}+(1-{g})*(1-{t})', why: 'You used 1 minus the number of the good market for the bad market.', fix: 'The bad market has its own number.' },
        { id: 'post-m1', at: 'post', wrong: '{g}*{t}', why: 'This is the chance that both happen: a good market and “go”.', fix: 'You already know that the study says “go”, so divide by P(go).' },
        { id: 'post-m2', at: 'post', wrong: '{g}*{t}/({g}*{t}+{u})', why: 'Below the line, the wrong “go” is not multiplied by the chance of a bad market.', fix: 'Multiply it by 1 minus the chance of a good market.' },
        { id: 'post-m3', at: 'post', wrong: '{t}/({t}+{u})', why: 'You did not use the chance of a good market.', fix: 'Multiply each number of the study by the chance of its market first.' },
        { id: 'post-m4', at: 'post', wrong: '{g}', why: 'This is the chance before the study.', fix: 'A “go” is news. Use it: good market and “go”, divided by P(go).' },
        { id: 'post-m5', at: 'post', wrong: '{t}/{pgo}', why: 'You forgot the chance of a good market on top.', fix: 'On top use chance of a good market times “go” if good.' },
        { id: 'post-m6', at: 'post', wrong: '{g}/{pgo}', why: 'You forgot on top that the study does not always see a good market.', fix: 'On top use chance of a good market times “go” if good.' },
        { id: 'post-m7', at: 'post', wrong: '(1-{g})*{u}/{pgo}', why: 'This is the chance of a bad market after a “go”.', fix: 'Put the good market and “go” on top.' },
        { id: 'ego-m1', at: 'ego', wrong: '{post}*{w}-{u}*{l}', why: 'You multiplied the loss by the chance of a wrong “go” in a bad market.', fix: 'After a “go” the chance of a bad market is 1 minus the chance of a good market after a “go”.' },
        { id: 'ego-m2', at: 'ego', wrong: '{post}*{w}-(1-{g})*{l}', why: 'You used the old chance of a bad market.', fix: 'After a “go” use the new one: 1 minus the chance of a good market after a “go”.' },
        { id: 'ego-m3', at: 'ego', wrong: '{post}*{w}-{l}', why: 'You counted the full loss every time.', fix: 'Multiply it by 1 minus the chance of a good market after a “go”.' },
        { id: 'ego-m4', at: 'ego', wrong: '{post}*{w}', why: 'You left out the bad market.', fix: 'Subtract its chance after a “go” times the loss.' },
        { id: 'ego-m5', at: 'ego', wrong: '{post}*{w}+(1-{post})*{l}', why: 'You added the loss as if it were a gain.', fix: 'Subtract it.' },
        { id: 'ego-m6', at: 'ego', wrong: '{t}*{w}-(1-{t})*{l}', why: 'You used how often the study says “go” in a good market.', fix: 'Use the chance of a good market after a “go”.' },
        { id: 'ev-m1', at: 'ev', wrong: '{pgo}*MAX({ego},0)-{fee}', why: 'You already took off the price of the study.', fix: 'This step asks for the value before the price. Compare it with the price at the end.' },
        { id: 'ev-m2', at: 'ev', wrong: '{pgo}*{ego}-(1-{pgo})*{l}', why: 'You counted the loss after a “stop”.', fix: 'After a “stop” the firm does not launch, so it loses nothing.' },
        { id: 'ev-m3', at: 'ev', wrong: '{g}*{ego}', why: 'You multiplied by the chance of a good market.', fix: 'Multiply by the chance that the study says “go”.' },
        { id: 'ev-m4', at: 'ev', wrong: '{g}*{t}*{w}', why: 'You only counted the gain in the good markets with a “go”. The loss after a wrong “go” is missing.', fix: 'The study also says “go” in some bad markets. Subtract that chance times the loss.' },
        { id: 'ev-m5', at: 'ev', wrong: '{g}*{t}*{w}-{u}*{l}', why: 'The wrong “go” is not multiplied by the chance of a bad market.', fix: 'Multiply it by 1 minus the chance of a good market.' },
        { id: 'ev-m6', at: 'ev', wrong: '{g}*{w}', why: 'This is the value with perfect information. The study is not perfect.', fix: 'Multiply the EMV after a “go” by the chance of a “go”.' },
        { id: 'ev-m7', at: 'ev', wrong: '{t}*{ego}', why: 'You multiplied by how often the study says “go” in a good market.', fix: 'Multiply by the chance of a “go” over all markets.' },
        { id: 'evsi-m1', at: 'evsi', wrong: '{best}-{ev}', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the value with the study minus the value without it.' },
        { id: 'evsi-m2', at: 'evsi', wrong: '{ev}-{fee}', why: 'You took off the price of the study, not the EMV without the study.', fix: 'Subtract the best EMV without the study. The price is compared afterwards.' },
        { id: 'evsi-m3', at: 'evsi', wrong: '{ego}-{best}', why: 'You used the EMV after a “go”. But the study does not always say “go”.', fix: 'Use the EV with the study: the chance of a “go” times this EMV.' },
        { id: 'evsi-m4', at: 'evsi', wrong: '{g}*{w}-{best}', why: 'This is the value of perfect information (EVPI).', fix: 'The study can be wrong. Use the EV with the study.' },
        { id: 'evsi-m5', at: 'evsi', wrong: '{ev}+{best}', why: 'You added the two values.', fix: 'EVSI is what the study adds: subtract.' },
        { id: 'evsi-m6', at: 'evsi', wrong: '{ev}/{best}', why: 'You divided the two values.', fix: 'EVSI is a difference in money: subtract.' },
      ],
      meaning: (v) => (v('evsi') > fee ? `The study adds ${s(v('evsi'), 1)} thousand DKK on average and costs only ${fee} thousand. So buy it, and launch only if it says “go”. Never pay more than the EVSI.` : `The study adds only ${s(v('evsi'), 1)} thousand DKK on average, but it costs ${fee} thousand. So do not buy it. Without the study, ${v('go0') > 0 ? 'launch, because the EMV of launching is above 0' : 'do not launch, because the EMV of launching is not above 0'}.`),
    };
  },
};

const efficiency = {
  id: 'efficiency', title: 'Two experts: which one is worth more?', ch: 'Imperfect information',
  gen(r) {
    const who = person(r), pg = r.step(0.4, 0.6, 0.05), win = r.step(80, 200, 10), lose = r.step(80, 200, 10), t1 = r.step(0.85, 0.95, 0.05), u1 = r.step(0.15, 0.3, 0.05), t2 = r.step(0.65, 0.8, 0.05), u2 = r.step(0.05, 0.1, 0.05);
    const ev = (t, u) => pg * t * win - (1 - pg) * u * lose, base = Math.max(0, pg * win - (1 - pg) * lose);
    return {
      text: `<p>${who} can buy an old house, repair it and sell it. If the house is sound, this gives ${win}. If it has hidden damage, it costs ${lose}. Not buying gives 0. ${ps(pg)} of such houses are sound. (All money in 1,000 DKK.)</p><p>Two experts can look at the house first. <b>Anna</b> says “buy” for ${ps(t1)} of the sound houses, and by mistake for ${ps(u1)} of the damaged ones. <b>Bo</b> says “buy” for ${ps(t2)} of the sound houses, and by mistake for ${ps(u2)} of the damaged ones. ${who} always does what the expert says.</p><p>Find the EVPI, the EVSI of each expert, and the efficiency of the better one.</p>`,
      how: 'A perfect expert would say “buy” for all sound houses and never for a damaged one. So the EV with perfect information is P(sound) × gain. Then subtract the best you can do without an expert: buy without help, or do nothing and get 0.',
      vars: `P(sound) = ${ps(pg)} · gain = ${win} · loss = ${lose} · Anna says “buy” for ${ps(t1)} of the sound houses and ${ps(u1)} of the damaged ones · Bo says “buy” for ${ps(t2)} of the sound houses and ${ps(u2)} of the damaged ones`,
      data: [['Chance the house is sound', K('g', pg)], ['Gain if sound', K('w', win)], ['Loss if damaged', K('l', lose)], ['', 'Anna', 'Bo'], ['Says buy, if sound', K('t1', t1), K('t2', t2)], ['Says buy, if damaged', K('u1', u1), K('u2', u2)]],
      steps: [
        S('base', 'Best EMV without an expert', 'MAX({g}*{w}-(1-{g})*{l},0)', 'buy without help, or do nothing and get 0. Take the better one.', 'n2'),
        S('per', 'EV with perfect information', '{g}*{w}', 'buy only the sound houses, and never lose', 'n2'),
        S('evpi', 'EVPI', '{per}-{base}', 'the most any expert can be worth', 'n2'),
        S('v1', 'EVSI of Anna', '{g}*{t1}*{w}-(1-{g})*{u1}*{l}-{base}', 'chance of “sound and buy” times the gain, minus chance of “damaged but buy” times the loss, minus the best EMV without an expert. This is the shortcut from the lesson. You do not need P(buy) first.', 'n2'),
        S('v2', 'EVSI of Bo', '{g}*{t2}*{w}-(1-{g})*{u2}*{l}-{base}', 'the same with the two numbers of Bo', 'n2'),
        S('eff', 'Efficiency of the better expert', 'MAX({v1},{v2})/{evpi}', 'EVSI as a share of EVPI', 'pct'),
      ],
      check: () => ev(t1, u1) - base > 1 && ev(t2, u2) - base > 1 && Math.abs(ev(t1, u1) - ev(t2, u2)) > 1 && [[t1, u1], [t2, u2]].every(([t, u]) => pg * (1 - t) * win < (1 - pg) * (1 - u) * lose),
      answers: [{ label: 'EVPI', of: 'evpi' }, { label: 'EVSI of Anna', of: 'v1', how: 'You win when the house is sound <b>and</b> Anna says “buy”. You lose when it is damaged <b>and</b> she still says “buy”. Gain part: P(sound) × P(buy if sound) × gain. Loss part: P(damaged) × P(buy if damaged) × loss. Then subtract the best EMV without an expert.' }, { label: 'EVSI of Bo', of: 'v2', how: 'Same formula, with Bo’s two numbers.' }, { label: 'Efficiency of the better expert', of: 'eff', kind: 'pct', how: 'How large is the better EVSI, compared with the EVPI?' },
        { ...pick(r, 'What does an efficiency of 60% mean?', [['The expert is worth 60% of what a perfect forecast is worth', 'EVSI ÷ EVPI = 0.6.'], ['The expert is right in 60% of the cases', 'That is not what efficiency measures.'], ['You should pay 60% of the gain', 'The most you should pay is the EVSI.'], ['The house is sound with a chance of 60%', 'That is a probability of a state, not the value of a test.']], { how: 'Look at the formula: efficiency = EVSI ÷ EVPI. What stands on top, and what stands below?' }) }],
      more: (at, fill) => { // other layouts (round 7)
        return [

          // round 11: buying without an expert loses money here, so the best EMV without one is 0 and many leave it out
          ...[pg * win < 0.85 * (1 - pg) * lose ? ['', ' Without an expert the best is not to buy, and that gives 0, so there is nothing to subtract'] : ['-{base}', ' Then subtract the best EMV without an expert']].flatMap(([mb, tx]) => [
            { alt: { [at.evpi]: fill(`{g}*{w}${mb}`), ...Object.fromEntries([1, 2].flatMap((k) => { const c = 'PQ'[k - 1]; return [[c + 1, fill(`{g}*{t${k}}+(1-{g})*{u${k}}`)], [c + 2, fill(`{g}*{t${k}}/${c}1`)], [c + 3, fill(`${c}2*{w}-(1-${c}2)*{l}`)], [at['v' + k], fill(`${c}1*${c}3${mb}`)]]; })) },
              names: { [at.evpi]: `EVPI: chance of a sound house times the gain.${tx}`, ...Object.fromEntries([1, 2].flatMap((k) => { const c = 'PQ'[k - 1], who = k === 1 ? 'Anna' : 'Bo'; return [[c + 1, `P(${who} says buy): sound and buy, plus damaged but buy`], [c + 2, `P(sound if ${who} says buy): sound and buy, divided by all buy`], [c + 3, `EMV of buying after ${who} says buy`], [at['v' + k], `EVSI of ${who}: P(${who} says buy) times the EMV after a “buy”.${tx}`]]; })) },
              lib: [1, 2].flatMap((k) => { const c = 'PQ'[k - 1], who = k === 1 ? 'Anna' : 'Bo'; return [
                { id: 'once-always' + k, step: at['v' + k], wrong: fill(`${c}3${mb}`), why: `You used the EMV after ${who} says “buy” as if this happened every time. But often the advice is not to buy, and then the buyer earns 0.`, fix: `Multiply it by the chance that ${who} says “buy”.` },
                { id: 'once-joint' + k, step: c + 2, wrong: fill(`{g}*{t${k}}`), why: `This is the chance that the house is sound and ${who} says “buy”. But this cell looks only at the houses with a “buy”. One step is missing.`, fix: `Divide it by the chance that ${who} says “buy”.` },
                { id: 'once-t' + k, step: c + 2, wrong: fill(`{t${k}}+0`), why: `This is how often ${who} says “buy” when the house is sound. You need it the other way round: how often the house is sound when ${who} says “buy”.`, fix: 'Divide the chance of “sound and buy” by the chance of “buy”.' }]; }) },
            { alt: { [at.evpi]: fill(`{g}*{w}${mb}`), [at.v1]: fill(`{g}*{t1}*{w}-(1-{g})*{u1}*{l}${mb}`), [at.v2]: fill(`{g}*{t2}*{w}-(1-{g})*{u2}*{l}${mb}`) },
              names: { [at.evpi]: `EVPI: chance of a sound house times the gain.${tx}`, [at.v1]: `EVSI of Anna: gain on the sound houses minus loss on the damaged ones.${tx}`, [at.v2]: `EVSI of Bo: gain on the sound houses minus loss on the damaged ones.${tx}` },
              lib: [] }]),
          { alt: { ...Object.fromEntries([1, 2].flatMap((k) => { const c = 'PQ'[k - 1]; return [[c + 1, fill(`{g}*{t${k}}+(1-{g})*{u${k}}`)], [c + 2, fill(`{g}*{t${k}}/${c}1`)], [c + 3, fill(`${c}2*{w}-(1-${c}2)*{l}`)], [at['v' + k], fill(`${c}1*${c}3-{base}`)]]; })) },
            names: { P1: 'P(Anna says buy): sound and buy, plus damaged but buy', P2: 'P(sound if Anna says buy)', P3: 'EMV of buying after Anna says buy', Q1: 'P(Bo says buy): sound and buy, plus damaged but buy', Q2: 'P(sound if Bo says buy)', Q3: 'EMV of buying after Bo says buy' },
            lib: [1, 2].flatMap((k) => { const c = 'PQ'[k - 1], who = k === 1 ? 'Anna' : 'Bo'; return [
              { id: 'buy-always' + k, step: at['v' + k], wrong: fill(`${c}3-{base}`), why: `You used the EMV after ${who} says “buy” as if this happened every time. But often the advice is not to buy, and then the buyer earns 0.`, fix: `Multiply it by the chance that ${who} says “buy”. Then subtract the best EMV without an expert.` },
              { id: 'buy-nobase' + k, step: at['v' + k], wrong: `=${c}1*${c}3`, why: `This is what the buyer earns with the advice of ${who}. A part of it the buyer also earns without an expert.`, fix: 'Subtract the best EMV without an expert.' },
              { id: 'buy-joint' + k, step: c + 2, wrong: fill(`{g}*{t${k}}`), why: `This is the chance that the house is sound and ${who} says “buy”. But this cell looks only at the houses with a “buy”. One step is missing.`, fix: `Divide it by the chance that ${who} says “buy”.` },
              { id: 'buy-g' + k, step: c + 2, wrong: fill('{g}+0'), why: `This is the chance of a sound house before you ask ${who}. After a “buy” the chance is higher.`, fix: 'Divide the chance of “sound and buy” by the chance of “buy”.' },
              { id: 'buy-plus' + k, step: c + 3, wrong: fill(`${c}2*{w}+(1-${c}2)*{l}`), why: 'You added the loss as if it were a gain.', fix: 'Subtract the chance of a damaged house times the loss.' },
              { id: 'buy-fullloss' + k, step: c + 3, wrong: fill(`${c}2*{w}-{l}`), why: 'You took off the full loss every time. But only a part of the houses with a “buy” is damaged.', fix: 'Multiply the loss by the chance that the house is damaged after a “buy”: 1 minus the chance that it is sound.' },
              { id: 'buy-gloss' + k, step: c + 3, wrong: fill(`${c}2*{w}-(1-{g})*{l}`), why: `For the loss you used the chance of a damaged house before you ask ${who}. After a “buy” it is smaller.`, fix: 'Use 1 minus the chance that the house is sound after a “buy”.' },
              { id: 'buy-t' + k, step: c + 2, wrong: fill(`{t${k}}+0`), why: `This is how often ${who} says “buy” when the house is sound. You need it the other way round: how often the house is sound when ${who} says “buy”.`, fix: 'Divide the chance of “sound and buy” by the chance of “buy”.' },
              { id: 'buy-sum' + k, step: c + 1, wrong: fill(`{t${k}}+{u${k}}`), why: 'You added the two numbers of the expert without the chances of a sound and a damaged house.', fix: 'Multiply each number by the chance of its kind of house first.' }]; }) },

          { alt: { M1: fill('{g}*{t1}*{w}-(1-{g})*{u1}*{l}'), M2: fill('{g}*{t2}*{w}-(1-{g})*{u2}*{l}'), [at.v1]: fill('M1-{base}'), [at.v2]: fill('M2-{base}') },
            names: { M1: 'EV with the advice of Anna: gain on the sound houses minus loss on the damaged ones', M2: 'EV with the advice of Bo: gain on the sound houses minus loss on the damaged ones' },
            lib: [
              { id: 'eff-ev', step: at.eff, wrong: fill('MAX(M1,M2)/{evpi}'), why: 'You divided the EV with the advice by the EVPI. The money you can earn without an expert is still inside.', fix: 'Use the EVSI: EV with the advice minus the best EMV without an expert.' } ] },
          { alt: { M3: fill('1-{g}'), M4: fill('{g}*{t1}*{w}'), M5: fill('M3*{u1}*{l}'), M6: fill('{g}*{t2}*{w}'), M7: fill('M3*{u2}*{l}'), [at.v1]: fill('M4-M5-{base}'), [at.v2]: fill('M6-M7-{base}') },
            names: { M3: 'Chance that the house is damaged: 1 minus the chance that it is sound', M4: 'Anna, sound houses: chance times “buy” times gain', M5: 'Anna, damaged houses: chance times “buy” times loss', M6: 'Bo, sound houses: chance times “buy” times gain', M7: 'Bo, damaged houses: chance times “buy” times loss' },
            lib: [
              { id: 'dam-copy', step: 'M3', wrong: fill('{g}'), why: 'This cell should be the chance of a damaged house, but it has the chance of a sound one.', fix: 'Take 1 minus the chance that the house is sound.' },
              ...[[1, 'M4', 'M5', 'Anna'], [2, 'M6', 'M7', 'Bo']].flatMap(([k, s, d, who]) => [
                { id: 'dam-nochance' + k, step: d, wrong: fill(`{u${k}}*{l}`), why: 'You did not multiply by the chance that a house is damaged. So you count the wrong advice as if every house were damaged.', fix: 'Multiply by 1 minus the chance of a sound house too.' },
                { id: 'dam-sound' + k, step: d, wrong: fill(`{g}*{u${k}}*{l}`), why: 'You used the chance of a sound house for the damaged houses.', fix: 'Use 1 minus this chance.' },
                { id: 'dam-t' + k, step: d, wrong: fill(`M3*{t${k}}*{l}`), why: `You used how often ${who} says “buy” for a sound house. But this cell is about the damaged houses.`, fix: `Use how often ${who} says “buy” for a damaged house.` },
                { id: 'dam-w' + k, step: d, wrong: fill(`M3*{u${k}}*{w}`), why: 'You used the gain. But a damaged house brings a loss.', fix: 'Use the loss in this cell.' },
                { id: 'dam-noadv' + k, step: d, wrong: fill('M3*{l}'), why: `You counted all damaged houses. But the buyer only loses money when ${who} says “buy” by mistake.`, fix: `Multiply by how often ${who} says “buy” for a damaged house too.` },
                { id: 'snd-nochance' + k, step: s, wrong: fill(`{t${k}}*{w}`), why: 'You did not multiply by the chance that a house is sound. So you count the good advice as if every house were sound.', fix: 'Multiply by the chance of a sound house too.' },
                { id: 'snd-noadv' + k, step: s, wrong: fill('{g}*{w}'), why: `You counted all sound houses. But ${who} does not say “buy” for every sound house.`, fix: `Multiply by how often ${who} says “buy” for a sound house too.` },
                { id: 'snd-miss' + k, step: s, wrong: fill(`{g}*(1-{t${k}})*{w}`), why: `You used the sound houses that ${who} says no to. The buyer earns nothing on them.`, fix: 'Use the number for “says buy” itself, not 1 minus it.' }]),
              { id: 'dam-no1', step: 'M5', wrong: fill('M3*(1-{u1})*{l}'), why: 'You used the damaged houses that Anna says no to.', fix: 'The loss comes when Anna says “buy”. Use the number itself.' },
              { id: 'dam-no2', step: 'M7', wrong: fill('M3*(1-{u2})*{l}'), why: 'You used the damaged houses that Bo says no to.', fix: 'The loss comes when Bo says “buy”. Use the number itself.' } ] },
        ];
      },
      slips: [
        { id: 'evpi-gl', at: 'evpi', wrong: '{g}*{w}+(1-{g})*{l}', why: 'You added the loss of the damaged houses to the gain. But a perfect expert never lets the buyer take a damaged house, so there is no loss, and an avoided loss is not income.', fix: 'Take only the chance of a sound house times the gain. Then subtract the best EMV without an expert.' },
        { id: 'v1-old', at: 'v1', wrong: '({g}*{t1}+(1-{g})*{u1})*({g}*{w}-(1-{g})*{l})-{base}', why: 'You multiplied how often Anna says “buy” by the EMV of a house without any advice. But after her “buy” a sound house is more likely than before.', fix: 'Use her two cases one by one: sound and “buy” times the gain, minus damaged but “buy” times the loss. Then subtract the best EMV without an expert.' },
        { id: 'v2-old', at: 'v2', wrong: '({g}*{t2}+(1-{g})*{u2})*({g}*{w}-(1-{g})*{l})-{base}', why: 'You multiplied how often Bo says “buy” by the EMV of a house without any advice. But after this “buy” a sound house is more likely than before.', fix: 'Use the two cases of Bo one by one: sound and “buy” times the gain, minus damaged but “buy” times the loss. Then subtract the best EMV without an expert.' },
        { id: 'eff-youden', at: 'eff', wrong: 'MAX({t1}-{u1},{t2}-{u2})', why: 'You compared how often the experts say “buy” for sound and for damaged houses. That shows how well they see the difference, but there is no money in it.', fix: 'Divide the larger EVSI by the EVPI.' },
        { id: 'eff-hit', at: 'eff', wrong: 'MAX({t1},{t2})', why: 'This is only how often the best of them says “buy” for a sound house. The mistakes and the money are missing.', fix: 'Divide the larger EVSI by the EVPI.' },
        // round 6
        { id: 'evpi-z1', at: 'evpi', wrong: '(1-{g})*{l}', why: 'You worked out the loss that a perfect expert avoids. But without an expert nobody must buy, so this loss is not what the buyer has now.', fix: 'Take the value with perfect information (chance of a sound house times the gain) minus the best EMV without an expert.' },
        { id: 'v1-z2', at: 'v1', wrong: '{g}*{t1}*{w}-(1-{g})*{l}', why: 'You counted the loss for every damaged house. But the buyer only buys the damaged houses for which Anna says “buy” by mistake.', fix: 'Multiply the loss also by how often Anna says “buy” for a damaged house.' },
        { id: 'v2-z3', at: 'v2', wrong: '{g}*{t2}*{w}-(1-{g})*{l}', why: 'You counted the loss for every damaged house. But the buyer only buys the damaged houses for which Bo says “buy” by mistake.', fix: 'Multiply the loss also by how often Bo says “buy” for a damaged house.' },
        { id: 'v2-z4', at: 'v2', wrong: '{g}*{t2}*{w}-(1-{g})*{u2}*{w}', why: 'You used the gain for the damaged houses too. But a damaged house costs money.', fix: 'Use the loss in the part with the damaged houses.' },
        { id: 'v1-z5', at: 'v1', wrong: '{g}*{t1}*{w}-(1-{g})*{u1}*{w}', why: 'You used the gain for the damaged houses too. But a damaged house costs money.', fix: 'Use the loss in the part with the damaged houses.' },
        // round 5
        { id: 'evpi-same', at: 'evpi', wrong: '{g}*{w}-(1-{g})*{l}-{base}', why: 'You took the EMV of buying without help also as the value with perfect information, so the difference is 0 or less. In this EMV the loss of the damaged houses is still inside. But a perfect expert says no to every damaged house, so the buyer never has this loss.', fix: 'The EV with perfect information is only the chance of a sound house times the gain, without the part for the loss. Subtract the best EMV without an expert from it.' },
        { id: 'per-emv', at: 'per', wrong: '{g}*{w}-(1-{g})*{l}', why: 'You also took off the loss of damaged houses. But with perfect information nobody buys a damaged house.', fix: 'Count only the sound houses: chance times gain.' },
        { id: 'per-swap', at: 'per', wrong: '(1-{g})*{w}', why: 'You used the chance of a damaged house.', fix: 'The gain comes only with a sound house.' },
        { id: 'per-loss', at: 'per', wrong: '{g}*{l}', why: 'You used the loss instead of the gain.', fix: 'Multiply the chance of a sound house by the gain.' },
        { id: 'base-gain', at: 'base', wrong: '{g}*{w}', why: 'You left out the damaged houses. Without an expert the buyer cannot see which houses are damaged.', fix: 'Subtract the chance of a damaged house times the loss. If the result is below 0, take 0.' },
        { id: 'base-abs', at: 'base', wrong: 'ABS({g}*{w}-(1-{g})*{l})', why: 'You used the size of the EMV without looking at its sign. Below 0 means that buying loses money.', fix: 'Take the larger of the EMV and 0.' },
        { id: 'base-full', at: 'base', wrong: 'IF({g}*{w}>{l},{g}*{w}-{l},0)', why: 'You took off the full loss, as if every house had hidden damage. But the loss comes only with a damaged house.', fix: 'Multiply the loss by the chance of a damaged house: 1 minus the chance of a sound house.' },
        { id: 'evpi-turn', at: 'evpi', wrong: '{base}-{per}', why: 'You subtracted the wrong way round.', fix: 'Take the EV with perfect information minus the best EMV without an expert.' },
        { id: 'evpi-per', at: 'evpi', wrong: '{per}+{base}', why: 'You added the two values. The EVPI is only what the information adds.', fix: 'Subtract the best EMV without an expert.' },
        { id: 'evpi-copy', at: 'evpi', wrong: '{per}+0', why: 'This is what you earn with perfect information. A part of it you also earn without any expert.', fix: 'Subtract the best EMV without an expert.' },
        { id: 'evpi-gain', at: 'evpi', wrong: '{w}-{base}', why: 'You used the full gain. But the house is not always sound.', fix: 'Use the chance of a sound house times the gain.' },
        // round 5
        ...[[1, 'Anna'], [2, 'Bo']].map(([k, who]) => ({ id: 'eff-right' + k, at: 'eff', wrong: `{g}*{t${k}}+(1-{g})*(1-{u${k}})`, why: `This is how often the advice of ${who} is right. But efficiency is not about being right. It says how much of the money of a perfect forecast this expert brings.`, fix: 'Divide the EVSI of the better expert by the EVPI.' })),
        { id: 'eff-rightmax', at: 'eff', wrong: 'MAX({g}*{t1}+(1-{g})*(1-{u1}),{g}*{t2}+(1-{g})*(1-{u2}))', why: 'This is how often the more careful expert is right. But efficiency is not about being right. It compares money.', fix: 'Divide the EVSI of the better expert by the EVPI.' },
        ...[[1, 'Anna'], [2, 'Bo']].flatMap(([k, who]) => [
          { id: 'eff-buy' + k, at: 'eff', wrong: `{g}*{t${k}}+(1-{g})*{u${k}}`, why: `This is how often ${who} says “buy”. It says nothing about what the advice is worth.`, fix: 'Divide the EVSI of the better expert by the EVPI.' },
          { id: 'eff-post' + k, at: 'eff', wrong: `{g}*{t${k}}/({g}*{t${k}}+(1-{g})*{u${k}})`, why: `This is the chance that the house is sound when ${who} says “buy”. It is not a value in money.`, fix: 'Divide the EVSI of the better expert by the EVPI.' },
          { id: `v${k}-new`, at: 'v' + k, wrong: `{g}*{t${k}}*{w}-(1-{g})*(1-{u${k}})*{l}-{base}`, why: `You took a loss for the damaged houses that ${who} warns about. But then the buyer does not buy, so there is no loss.`, fix: `Use how often ${who} says “buy” for a damaged house, not 1 minus it.` },
          { id: `v${k}-evpi`, at: 'v' + k, wrong: `{evpi}*({g}*{t${k}}+(1-{g})*(1-{u${k}}))`, why: `You multiplied the EVPI by how often ${who} is right. But a missed sound house and a bought damaged house do not cost the same.`, fix: 'Take the gain part minus the loss part, minus the best EMV without an expert.' }]),
        // more (round 8)
        ...['1', '2'].flatMap((k) => { const who = k === '1' ? 'Anna' : 'Bo', ev = `({g}*{t${k}}*{w}-(1-{g})*{u${k}}*{l})`; return [
          { id: `v${k}-miss`, at: 'v' + k, wrong: `{per}-${ev}`, why: `You compared ${who} with perfect information. This shows what ${who} misses, not what the advice is worth.`, fix: 'Take the EV with the advice and subtract the best EMV without an expert.' },
          { id: `v${k}-nochance`, at: 'v' + k, wrong: `{g}*{t${k}}*{w}-{u${k}}*{l}-{base}`, why: 'You did not multiply the loss by the chance of a damaged house. So you count wrong advice as if every house were damaged.', fix: 'Multiply the loss part by 1 minus the chance of a sound house.' },
          { id: `v${k}-nochance2`, at: 'v' + k, wrong: `{t${k}}*{w}-(1-{g})*{u${k}}*{l}-{base}`, why: 'You did not multiply the gain by the chance of a sound house. So you count the good advice as if every house were sound.', fix: 'Multiply the gain part by the chance of a sound house.' },
          { id: `v${k}-sameg`, at: 'v' + k, wrong: `{g}*{t${k}}*{w}-{g}*{u${k}}*{l}-{base}`, why: 'You used the chance of a sound house for the damaged houses too.', fix: 'Use 1 minus the chance of a sound house in the loss part.' },
          { id: `v${k}-plusbase`, at: 'v' + k, wrong: `${ev}+{base}`, why: 'You added the EMV without an expert. But this money is there without the advice, so it is not what the expert adds.', fix: 'Subtract it.' },
          { id: `v${k}-evpi`, at: 'v' + k, wrong: `${ev}-{evpi}`, why: 'You took the EVPI off. This compares the advice with perfect information, not with having no expert.', fix: 'Subtract the best EMV without an expert.' },
          { id: `v${k}-t-u`, at: 'v' + k, wrong: `{evpi}*({t${k}}-{u${k}})`, why: 'You multiplied the EVPI by the difference of the two test numbers. This short cut does not weigh the gain and the loss.', fix: 'Work out the gain on the sound houses minus the loss on the damaged ones. Then subtract the best EMV without an expert.' }]; }),
        { id: 'v2-empty', at: 'v2', wrong: '0*{g}', why: 'Your formula for Bo points to empty cells, so it gives 0. This happens when you copy the formula of Anna one column to the right without $ signs: then all cells in it move too.', fix: 'Use the same cells as for Anna for the chance, the gain, the loss and the EMV without an expert. Only the two numbers of the expert change to the ones of Bo.' },
        { id: 'eff-per', at: 'eff', wrong: 'MAX({v1},{v2})/{per}', why: 'You divided by the EV with perfect information. A part of this money the buyer also earns without any expert.', fix: 'Divide by the EVPI: the most any expert can add.' },
        { id: 'eff-base', at: 'eff', wrong: 'MAX({v1},{v2})/{base}', why: 'You divided by the EMV without an expert. Efficiency compares the expert with a perfect one.', fix: 'Divide by the EVPI.' },
        { id: 'per-n1', at: 'per', wrong: '({w}+0)/2', why: 'You took half of the gain. But the chance of a sound house is given in the question.', fix: 'Multiply the gain by the chance of a sound house.' },
        { at: 'evpi', wrong: '{per}', why: 'Your EVPI counts as if the buyer earns nothing without an expert. But buying without help is worth something here: its EMV is above 0.', fix: 'Work out the EMV of buying without help. If it is above 0, take it as the best EMV without an expert and subtract it.' },
        { at: 'v1', wrong: '{g}*{t1}*{w}-(1-{g})*{u1}*{l}', why: 'This is what you earn with Anna’s advice.', fix: 'EVSI is what she adds, so subtract the best EMV without an expert.' },
        { at: 'v2', wrong: '{g}*{t2}*{w}-(1-{g})*{u2}*{l}', why: 'This is what you earn with Bo’s advice.', fix: 'EVSI is what he adds, so subtract the best EMV without an expert.' },
        { at: 'v1', wrong: '{g}*{t1}*{w}-{base}', why: 'You forgot Anna’s mistakes.', fix: 'She says “buy” for some damaged houses. Subtract that chance times the loss.' },
        { at: 'v2', wrong: '{g}*{t2}*{w}-{base}', why: 'You forgot Bo’s mistakes.', fix: 'He says “buy” for some damaged houses. Subtract that chance times the loss.' },
        { at: 'eff', wrong: '{evpi}/MAX({v1},{v2})', why: 'You turned the fraction upside down.', fix: 'Efficiency is EVSI ÷ EVPI. It can never be above 100%.' },
        // more (round 7)
        base === 0 && { id: 'base-minus', at: 'base', wrong: '{g}*{w}-(1-{g})*{l}', why: 'You took the EMV of buying without help. It is below 0 here. But nobody must buy: doing nothing gives 0, and 0 is better than a loss on average.', fix: 'Take the better of the two choices: MAX(EMV of buying, 0). Then the steps after it come out right too.' },
        { id: 'base-m1', at: 'base', wrong: '0*{g}', why: 'You set the value without an expert to 0. But buying without help is a choice too, and its EMV is above 0 here.', fix: 'Work it out: chance of a sound house times the gain, minus the chance of a damaged house times the loss.' },
        { id: 'base-m2', at: 'base', wrong: '{g}*{w}-{l}', why: 'You counted the full loss every time.', fix: 'Multiply the loss by the chance of a damaged house: 1 minus the chance that it is sound.' },
        { id: 'base-m3', at: 'base', wrong: '{g}*{w}+(1-{g})*{l}', why: 'You added the loss as if it were a gain.', fix: 'Subtract it.' },
        { id: 'per-m1', at: 'per', wrong: '{g}*{w}-(1-{g})*{l}', why: 'You counted a loss. But a perfect expert never lets you buy a damaged house.', fix: 'Count only the sound houses: chance times gain.' },
        { id: 'per-m2', at: 'per', wrong: '{w}', why: 'You counted the gain as if every house were sound.', fix: 'Multiply the gain by the chance that the house is sound.' },
        { id: 'evpi-m1', at: 'evpi', wrong: '{base}-{per}', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the EV with perfect information minus the best EMV without an expert.' },
        { id: 'evpi-m4', at: 'evpi', wrong: '{per}/{base}', why: 'You divided the two values. EVPI is an amount of money, not a ratio.', fix: 'Subtract the best EMV without an expert.' },
        { id: 'per-m3', at: 'per', wrong: '(1-{g})*{w}', why: 'You used the chance of a damaged house for the gain.', fix: 'Multiply the gain by the chance that the house is sound.' },
        { id: 'per-m4', at: 'per', wrong: '{g}*{w}+(1-{g})*{l}', why: 'You also counted the loss as money the buyer gets. With perfect information the buyer simply leaves the damaged houses, and that brings 0.', fix: 'Count only the sound houses: chance times gain.' },
        { id: 'evpi-m2', at: 'evpi', wrong: '{w}-{base}', why: 'You used the full gain. But not every house is sound.', fix: 'Multiply the gain by the chance that the house is sound first.' },
        { id: 'evpi-m3', at: 'evpi', wrong: '{per}+{base}', why: 'You added the two values.', fix: 'EVPI is what perfect information adds: subtract.' },
        { id: 'v1-m1', at: 'v1', wrong: '{g}*{t1}*{w}+(1-{g})*{u1}*{l}-{base}', why: 'You added the loss from the damaged houses.', fix: 'It is money the buyer loses, so subtract it.' },
        { id: 'v2-m1', at: 'v2', wrong: '{g}*{t2}*{w}+(1-{g})*{u2}*{l}-{base}', why: 'You added the loss from the damaged houses.', fix: 'It is money the buyer loses, so subtract it.' },
        { id: 'v1-m2', at: 'v1', wrong: '{g}*{t1}*{w}-(1-{g})*{u2}*{l}-{base}', why: 'You used the number of Bo for the damaged houses.', fix: 'Use the number of Anna in both parts.' },
        { id: 'v2-m2', at: 'v2', wrong: '{g}*{t2}*{w}-(1-{g})*{u1}*{l}-{base}', why: 'You used the number of Anna for the damaged houses.', fix: 'Use the number of Bo in both parts.' },
        { id: 'v1-m3', at: 'v1', wrong: '{g}*{t2}*{w}-(1-{g})*{u1}*{l}-{base}', why: 'You used the number of Bo for the sound houses.', fix: 'Use the number of Anna in both parts.' },
        { id: 'v2-m3', at: 'v2', wrong: '{g}*{t1}*{w}-(1-{g})*{u2}*{l}-{base}', why: 'You used the number of Anna for the sound houses.', fix: 'Use the number of Bo in both parts.' },
        { id: 'v1-m4', at: 'v1', wrong: '{g}*{t1}*{w}-(1-{g})*(1-{u1})*{l}-{base}', why: 'You used 1 minus the number for the damaged houses. Those are the houses that Anna says no to.', fix: 'The loss comes when Anna says “buy” for a damaged house. Use the number itself.' },
        { id: 'v2-m4', at: 'v2', wrong: '{g}*{t2}*{w}-(1-{g})*(1-{u2})*{l}-{base}', why: 'You used 1 minus the number for the damaged houses. Those are the houses that Bo says no to.', fix: 'The loss comes when Bo says “buy” for a damaged house. Use the number itself.' },
        { id: 'v1-m5', at: 'v1', wrong: '{g}*{t1}*{w}-(1-{g})*(1-{t1})*{l}-{base}', why: 'You used 1 minus the number of the sound houses for the damaged ones.', fix: 'The damaged houses have their own number.' },
        { id: 'v2-m5', at: 'v2', wrong: '{g}*{t2}*{w}-(1-{g})*(1-{t2})*{l}-{base}', why: 'You used 1 minus the number of the sound houses for the damaged ones.', fix: 'The damaged houses have their own number.' },
        { id: 'v1-m6', at: 'v1', wrong: '{t1}*{w}-{u1}*{l}-{base}', why: 'You left out the chances of a sound and a damaged house.', fix: 'Multiply the first part by the chance of a sound house, and the second by 1 minus this chance.' },
        { id: 'v2-m6', at: 'v2', wrong: '{t2}*{w}-{u2}*{l}-{base}', why: 'You left out the chances of a sound and a damaged house.', fix: 'Multiply the first part by the chance of a sound house, and the second by 1 minus this chance.' },
        { id: 'v1-m7', at: 'v1', wrong: '{evpi}*{t1}', why: 'You multiplied the EVPI by how often Anna says “buy” for a sound house.', fix: 'Work out what the buyer earns with this advice, and subtract the best EMV without an expert.' },
        { id: 'v2-m7', at: 'v2', wrong: '{evpi}*{t2}', why: 'You multiplied the EVPI by how often Bo says “buy” for a sound house.', fix: 'Work out what the buyer earns with this advice, and subtract the best EMV without an expert.' },
        { id: 'v1-m8', at: 'v1', wrong: '{base}-({g}*{t1}*{w}-(1-{g})*{u1}*{l})', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the EV with the advice minus the best EMV without an expert.' },
        { id: 'v2-m8', at: 'v2', wrong: '{base}-({g}*{t2}*{w}-(1-{g})*{u2}*{l})', why: 'The size is right, but the sign is the wrong way round.', fix: 'Take the EV with the advice minus the best EMV without an expert.' },
        { id: 'eff-m1', at: 'eff', wrong: '({t1}+(1-{u1}))/2', why: 'This is how often Anna is right. It is not what the advice is worth.', fix: 'Divide the better EVSI by the EVPI.' },
        { id: 'eff-m2', at: 'eff', wrong: '({t2}+(1-{u2}))/2', why: 'This is how often Bo is right. It is not what the advice is worth.', fix: 'Divide the better EVSI by the EVPI.' },
        { id: 'eff-m3', at: 'eff', wrong: '{v2}/{v1}', why: 'You compared the two experts with each other.', fix: 'Compare the better one with a perfect expert: divide by the EVPI.' },
        { id: 'eff-m4', at: 'eff', wrong: '{v1}/{v2}', why: 'You compared the two experts with each other.', fix: 'Compare the better one with a perfect expert: divide by the EVPI.' },
        { id: 'eff-m5', at: 'eff', wrong: '{v1}/{evpi}', why: 'This is the efficiency of Anna.', fix: 'The question asks for the better expert. Take the larger of the two EVSIs.' },
        { id: 'eff-m6', at: 'eff', wrong: '{v2}/{evpi}', why: 'This is the efficiency of Bo.', fix: 'The question asks for the better expert. Take the larger of the two EVSIs.' },
        { id: 'eff-m7', at: 'eff', wrong: 'MIN({v1},{v2})/{evpi}', why: 'You used the expert with the lower EVSI.', fix: 'The question asks for the better expert. Take the larger of the two EVSIs.' },
        { id: 'eff-m8', at: 'eff', wrong: '({v1}+{v2})/{evpi}', why: 'You added the two experts.', fix: 'Take only the better one: the larger EVSI divided by the EVPI.' },
        { id: 'eff-m9', at: 'eff', wrong: 'AVERAGE({v1},{v2})/{evpi}', why: 'You took the average of the two experts.', fix: 'Take only the better one: the larger EVSI divided by the EVPI.' },
        { id: 'eff-m10', at: 'eff', wrong: '{evpi}-MAX({v1},{v2})', why: 'This is what the better expert misses, in money.', fix: 'Efficiency is a share: divide the better EVSI by the EVPI.' },
        { id: 'eff-m11', at: 'eff', wrong: '1-MAX({v1},{v2})/{evpi}', why: 'This is the share that the better expert misses.', fix: 'Efficiency is the share that is reached: EVSI divided by EVPI.' },
        { id: 'eff-m12', at: 'eff', wrong: 'MAX({v1},{v2})/{w}', why: 'You divided by the gain.', fix: 'Divide by the EVPI, the most any expert can be worth.' },
        { id: 'eff-m13', at: 'eff', wrong: '(MAX({v1},{v2})+{base})/{per}', why: 'You compared the full EVs, with the money you can earn without an expert still inside.', fix: 'Compare only what the information adds: EVSI divided by EVPI.' },
      ].filter(Boolean).filter((x) => base > 0 || !/^(\{per\}|\{g\}\*\{t\d\}\*\{w\}-\(1-\{g\}\)\*\{u\d\}\*\{l\})$/.test(x.wrong)),
      meaning: (v) => { const a = v('v1') > v('v2'); return `${a ? 'Anna' : 'Bo'} is the better expert, if both cost the same. Never pay more than ${s(v(a ? 'v1' : 'v2'), 1)} thousand DKK for this advice. The efficiency of ${p(v('eff'), 1)} means: the advice is worth ${p(v('eff'), 1)} of what a perfect forecast is worth. It does not say how often the expert is right.`; },
    };
  },
};

// a state that is rare: most alarms are false, although the test is good
const rare = {
  id: 'bayes-rare', title: 'A rare case: can you trust the alarm?', ch: 'Imperfect information',
  gen(r) {
    const f = firm(r), g = r.step(0.01, 0.03, 0.005), t = r.step(0.9, 0.98, 0.01), u = r.step(0.03, 0.08, 0.01), pct = (x) => `${s(x * 100, 1)}%`;
    return {
      text: `<p>${f} runs a web shop. From experience it knows that ${pct(g)} of all card payments are fraud. A computer program checks every payment. It gives an alarm for ${pct(t)} of the fraud payments. But it also gives an alarm for ${pct(u)} of the honest payments.</p><p>How many of 10,000 payments get an alarm? When there is an alarm, what is the chance that it really is fraud? And when there is no alarm, what is the chance of fraud?</p>`,
      how: 'Think of 10,000 payments. First count the fraud and the honest payments. Then count the alarms in each group.',
      vars: `Fraud: ${pct(g)} of the payments · alarm if fraud: ${pct(t)} · alarm if honest: ${pct(u)} · payments: 10,000`,
      data: [['Payments', K('n', 10000)], ['Share of fraud', K('g', +g.toFixed(3))], ['Alarm if fraud', K('t', +t.toFixed(2))], ['Alarm if honest', K('u', +u.toFixed(2))]],
      steps: [
        S('f', 'Fraud payments', '{n}*{g}', 'the small group', 'num'),
        S('h', 'Honest payments', '{n}-{f}', 'the very large group', 'num'),
        S('af', 'Right alarms', '{f}*{t}', 'fraud, and the program sees it', 'num'),
        S('ah', 'False alarms', '{h}*{u}', 'honest, but the program is fooled. A small share of a very large group is still many.', 'num'),
        S('al', 'All alarms', '{af}+{ah}', 'the two groups added', 'num'),
        S('post', 'Chance of fraud if alarm', '{af}/{al}', 'the share of the alarms that is right', 'pct'),
        S('post2', 'Chance of fraud if no alarm', '({f}-{af})/({n}-{al})', 'fraud that the program missed, as a share of all payments without an alarm', 'pct'),
      ],
      answers: [{ label: 'Alarms in 10,000 payments', of: 'al' }, { label: 'Chance of fraud if there is an alarm', of: 'post', kind: 'pct', how: 'Look only at the alarms. Which part of them is really fraud?' }, { label: 'Chance of fraud if there is no alarm', of: 'post2', kind: 'pct', dp: 4, how: 'Look only at the payments without an alarm. How many of them are fraud that the program missed?' },
        pick(r, 'Why is the chance after an alarm so low, although the program is good?', [['Honest payments are so many', 'A small share of a very large group is more than a large share of a very small group.'], ['The program finds too little of the fraud', `It finds ${pct(t)} of it. That is a lot.`], ['The two test numbers do not add up to 100%', 'They do not have to. They are about two different groups.'], ['10,000 payments are too few to say anything', 'With more payments all the numbers grow, but the chance stays the same.']], { how: 'Compare the number of right alarms with the number of false alarms.' })],
      slips: [
        { id: 'ah-all', at: 'ah', wrong: '{n}*{u}', why: 'You counted the false alarms from all payments. But they come only from the honest ones.', fix: 'Multiply the honest payments by “alarm if honest”.' },
        { id: 'ah-right', at: 'ah', wrong: '{h}*(1-{u})', why: 'These are the honest payments without an alarm.', fix: 'For the false alarms, use “alarm if honest” as it is.' },
        { id: 'ah-t', at: 'ah', wrong: '{h}*{t}', why: 'You used the number for fraud on the honest payments.', fix: 'The honest payments have their own number: alarm if honest.' },
        { id: 'af-all', at: 'af', wrong: '{n}*{t}', why: 'You used all payments. But only the fraud payments belong here.', fix: 'Multiply the fraud payments by “alarm if fraud”.' },
        { id: 'al-onlyf', at: 'al', wrong: '{af}', why: 'You counted only the right alarms. The false alarms ring too.', fix: 'Add the alarms from the honest payments.' },
        { id: 'post-t', at: 'post', wrong: '{t}', why: 'This is the chance of an alarm when it is fraud. The question is the other way round.', fix: 'Divide the right alarms by all alarms.' },
        { id: 'post-all', at: 'post', wrong: '{af}/{n}', why: 'You divided by all payments. But you already know that there is an alarm.', fix: 'Divide by the number of alarms.' },
        { id: 'post-f', at: 'post', wrong: '{af}/{f}', why: 'You divided by the fraud payments. This only gives back “alarm if fraud”.', fix: 'Divide by the number of alarms.' },
        { id: 'post-ratio', at: 'post', wrong: '{af}/{ah}', why: 'You compared the right alarms with the false ones. A chance is a part of all alarms.', fix: 'Divide by the right and the false alarms together.' },
        { id: 'post2-1m', at: 'post2', wrong: '1-{post}', why: 'This is the chance of an honest payment when there is an alarm.', fix: 'Look at the payments without an alarm: missed fraud divided by all of them.' },
        { id: 'post2-t', at: 'post2', wrong: '1-{t}', why: 'This is the share of the fraud that the program misses. The question is about all payments without an alarm.', fix: 'Divide the missed fraud by all payments without an alarm.' },
        { id: 'post2-n', at: 'post2', wrong: '({f}-{af})/{n}', why: 'You divided by all payments.', fix: 'Divide by the payments without an alarm: all payments minus the alarms.' },
      ],
      meaning: (v, F) => `Of ${n(v('al'), 0)} alarms only ${n(v('af'), 0)} are fraud, so an alarm is right in ${F.pct(v('post'))} of the cases. That is still much more than the ${pct(g)} from before. A good next step: a person looks at the payments with an alarm. No alarm means that the payment is almost always fine.`,
    };
  },
};

// the whole method: the best choice after each signal
const evsiTable = {
  id: 'evsi-table', title: 'EVSI from start to end: three choices, two signals', ch: 'Imperfect information',
  gen(r) {
    const f = firm(r), g = r.step(0.35, 0.65, 0.05), t = r.step(0.65, 0.9, 0.05), u = r.step(0.15, 0.4, 0.05), bw = r.step(300, 600, 20), bl = -r.step(150, 350, 10), sw = r.step(100, 200, 10), sl = -r.step(10, 60, 5), fee = r.step(5, 60, 5), nm = ['Big launch', 'Small launch', 'Stop'];
    return {
      text: `<p>${f} has a new kind of bike lock. It can launch it big, launch it small, or stop. The profits are (1,000 DKK):</p>${table(['', 'Good market', 'Bad market'], [[nm[0], bw, n(bl, 0)], [nm[1], sw, n(sl, 0)], [nm[2], 0, 0]])}<p>The chance of a good market is ${ps(g)}. A test in one city costs ${fee}. If the market is good, the test goes well in ${ps(t)} of the cases. If the market is bad, it still goes well in ${ps(u)} of the cases.</p><p>What is the chance that the test goes well? What are the chances of a good market after each result? What should the firm do after each result? What is the EV with the test, what is the EVSI, and is the test worth its price?</p>`,
      how: 'Go signal by signal. First the chance of the signal. Then the new chance of a good market. With this new chance, work out the EMV of all three choices and keep the best. At the end, average the two best values with the chances of the signals.',
      vars: `P(good) = ${ps(g)} · test goes well if good = ${ps(t)} · test goes well if bad = ${ps(u)} · price of the test = ${fee}`,
      data: [['', 'Good market', 'Bad market'], ...[[bw, bl], [sw, sl], [0, 0]].map((x, i) => [nm[i], K(`w.${i + 1}`, x[0]), K(`l.${i + 1}`, x[1])]), ['Chance of a good market', K('g', g)], ['Test goes well, if good', K('t', t)], ['Test goes well, if bad', K('u', u)], ['Price of the test', K('fee', fee)]],
      along: 'w',
      steps: [
        S('pw', 'P(test goes well)', '{g}*{t}+(1-{g})*{u}', 'a good market and a right test, plus a bad market and a wrong test', 'pct'),
        S('q1', 'P(good if it goes well)', '{g}*{t}/{pw}', 'the share of the good tests that come from a good market', 'pct'),
        S('q2', 'P(good if it goes badly)', '{g}*(1-{t})/(1-{pw})', 'good markets that the test missed, as a share of all bad tests', 'pct'),
        B('e0', 3, 'EMV without the test', (i) => `{$g}*{w.${i}}+(1-{$g})*{l.${i}}`, 'the chance of today times the two payoffs. The losses have their minus already, so you add.', 'n2'),
        B('e1', 3, 'EMV after a good test', (i) => `{$q1}*{w.${i}}+(1-{$q1})*{l.${i}}`, 'the same formula with the new chance', 'n2'),
        B('e2', 3, 'EMV after a bad test', (i) => `{$q2}*{w.${i}}+(1-{$q2})*{l.${i}}`, 'the same formula with the other new chance', 'n2'),
        S('best', 'Best EMV without the test', 'MAX({e0})', 'the best of the three choices', 'n2'),
        S('ev', 'EV with the test', '{pw}*MAX({e1})+(1-{pw})*MAX({e2})', 'after each result you take the best choice. Average the two best values with the chances of the results.', 'n2'),
        S('evsi', 'EVSI', '{ev}-{best}', 'what the test adds, before its price', 'n2'),
        S('net', 'EVSI minus the price', '{evsi}-{fee}', 'above 0: buy the test', 'n2'),
      ],
      check: (v) => { const top = (k) => [1, 2, 3].map((i) => v(`${k}.${i}`)).sort((x, y) => y - x); return ['e0', 'e1', 'e2'].every((k) => top(k)[0] - top(k)[1] > 2) && Math.abs(v('net')) > 1.5 && v('evsi') > -1e-9; },
      answers: [{ label: 'P(test goes well)', of: 'pw', kind: 'pct' }, { label: 'P(good market if the test goes well)', of: 'q1', kind: 'pct', how: 'Bayes: right good tests divided by all good tests.' }, { label: 'P(good market if the test goes badly)', of: 'q2', kind: 'pct', how: 'Now look only at the bad tests. Some of them come from good markets that the test missed.' },
        ...[['e1', 'goes well'], ['e2', 'goes badly']].map(([k, w]) => ({ kind: 'choice', make: (v) => { const E = [1, 2, 3].map((i) => v(`${k}.${i}`)), b = E.indexOf(Math.max(...E)); return choose(`Best choice when the test ${w}`, nm.map((x, i) => [x, i === b ? `It has the highest EMV after this result: ${s(E[i], 1)}.` : `Its EMV after this result is ${s(E[i], 1)}. Another choice has more.`]), b, { how: 'Work out the EMV of all three choices with the new chance. Take the highest.' }); } })),
        { label: 'EV with the test (before its price)', of: 'ev', how: 'Take the best EMV after each result. Multiply each by the chance of that result and add.' }, { label: 'EVSI', of: 'evsi', how: 'EV with the test minus the best EMV without it.' }, { label: 'EVSI minus the price of the test', of: 'net', how: 'Above 0 the test pays for itself. Below 0 it does not.' }],
      slips: [
        { id: 'pw-avg', at: 'pw', wrong: '({t}+{u})/2', why: 'You took the plain average of the two test numbers, as if good and bad markets were equally likely.', fix: 'Multiply each test number by the chance of its own market first.' },
        { id: 'pw-good', at: 'pw', wrong: '{g}*{t}', why: 'You counted only the good markets. The test can also go well in a bad market.', fix: 'Add the chance of a bad market times its test number.' },
        { id: 'pw-turn', at: 'pw', wrong: '{g}*{u}+(1-{g})*{t}', why: 'You swapped the two test numbers.', fix: 'The good market has “goes well if good”.' },
        { id: 'q1-t', at: 'q1', wrong: '{t}', why: 'This is the chance that the test goes well when the market is good. The question is the other way round.', fix: 'Divide the right good tests by all good tests.' },
        { id: 'q1-nodiv', at: 'q1', wrong: '{g}*{t}', why: 'This is the share of all cases that are good with a good test. You already know the test went well.', fix: 'Divide by P(test goes well).' },
        { id: 'q2-1m', at: 'q2', wrong: '1-{q1}', why: 'This is the chance of a bad market after a good test.', fix: 'After a bad test, use the good markets that the test missed, divided by all bad tests.' },
        { id: 'q2-pw', at: 'q2', wrong: '{g}*(1-{t})/{pw}', why: 'You divided by the chance of a good test. But here the test went badly.', fix: 'Divide by 1 minus P(test goes well).' },
        { id: 'e0-minus', at: 'e0', wrong: (i) => `{$g}*{w.${i}}-(1-{$g})*{l.${i}}`, why: 'You subtracted the losses. They have their minus already, so they became gains.', fix: 'Add the two parts. The minus in the table does the rest.' },
        { id: 'ev-half', at: 'ev', wrong: '(MAX({e1})+MAX({e2}))/2', why: 'You took the plain average of the two results, as if they were equally likely.', fix: 'Use P(test goes well) and 1 minus this chance.' },
        { id: 'ev-one', at: 'ev', wrong: '{pw}*MAX({e1})', why: 'You counted only the case that the test goes well. After a bad test you also take the best choice, and it has a value too.', fix: 'Add the chance of a bad test times the best EMV after it.' },
        { id: 'ev-add', at: 'ev', wrong: 'MAX({e1})+MAX({e2})', why: 'You added the two best values. But only one result will come.', fix: 'Multiply each by the chance of its result first.' },
        { id: 'evsi-zero', at: 'evsi', wrong: '{ev}', why: 'You did not compare with the choice without the test.', fix: 'Subtract the best EMV without the test.' },
        { id: 'evsi-first', at: 'evsi', wrong: '{ev}-{e0.1}', why: 'You compared with the big launch. Without the test the firm takes the best of the three choices.', fix: 'Subtract the largest EMV without the test.' },
        { id: 'net-turn', at: 'net', wrong: '{fee}-{evsi}', why: 'You subtracted the wrong way round.', fix: 'Take the EVSI minus the price.' },
      ],
      meaning: (v) => { const b = (k) => { const E = [1, 2, 3].map((i) => v(`${k}.${i}`)); return nm[E.indexOf(Math.max(...E))].toLowerCase(); }; return b('e1') === b('e2') ? `The firm does the same after both results (${b('e1')}). So the test cannot change the decision, and the EVSI is 0. Information that changes nothing is worth nothing.` : `After a good test: ${b('e1')}. After a bad test: ${b('e2')}. The test changes the decision, so it has a value: ${s(v('evsi'), 1)}. It costs ${fee}, so ${v('net') > 0 ? 'buy it' : 'do not buy it'}.`; },
    };
  },
};

const bank = [
  ['When does information have a value of zero?', [['When you would make the same decision whatever it says', 'Information only helps if it can change what you do.'], ['When the study is sometimes wrong about the market', 'Imperfect information can still be worth a lot.'], ['When it is free', 'Price and value are two different things.'], ['When the EMV is negative', 'Then information can be very useful.']]],
  ['A study costs 80. The EVPI is 60. What do you do?', [['Do not buy it', 'Even a perfect forecast would only be worth 60.'], ['Buy it if it is accurate enough', 'No accuracy can make it worth more than the EVPI.'], ['First calculate the EVSI', 'Not needed. EVSI is never larger than EVPI.'], ['Buy it and launch in any case', 'Then the study could not even change the decision.']]],
  ['What is a posterior probability?', [['The chance after you have seen the test result', 'Bayes turns the prior into the posterior.'], ['The chance before the test', 'That is the prior.'], ['The chance that the test gives a wrong result', 'That is part of the input for Bayes.'], ['The chance of the last state in the table', 'The order in the table has no meaning here.']]],
  ['Which statement is always true?', [['EVSI is never larger than EVPI', 'A real test cannot beat a crystal ball.'], ['EVSI is never smaller than EVPI', 'It is the other way round.'], ['EVPI is the same as the best EMV', 'EVPI is what you gain on top of the best EMV.'], ['EVPI is sometimes negative', 'Extra knowledge can be ignored, so it can never hurt.']]],
  ['A disease is very rare. A good test says you have it. Why can the chance still be low?', [['Most of these results come from healthy people', 'A small error rate of a very large group is still many people.'], ['Because a good test still gives the wrong result for most people', 'The test can be good. The disease is just rare.'], ['Because probabilities cannot be calculated', 'Bayes calculates exactly this.'], ['Because the test must be done twice', 'A second test helps, but it is not the reason.']]],
  ['EV with perfect information uses which payoffs?', [['The best payoff in each state', 'You know the state, so you pick the best decision for it.'], ['The best payoff of each decision', 'That is maximax thinking: rows instead of columns.'], ['The payoffs of the decision with the best EMV', 'That is what you do without information.'], ['Only the payoffs in the most likely state', 'All states can happen and all must be counted.']]],
  ['A test says “go”, but you would launch after “stop” too. What is the EVSI?', [['0', 'The test does not change what you do.'], ['The same as the EVPI', 'Only a perfect test is worth the EVPI.'], ['The price of the test', 'The price says what it costs, not what it is worth.'], ['Below 0', 'EVSI is never negative. You can just ignore the test.']]],
  ['The EVSI is 45 and the study costs 30. What do you do?', [['Buy it', 'It is worth 15 more than it costs.'], ['Do not buy it', 'It is worth more than its price.'], ['Buy it only when the EVPI is below 45', 'EVPI is never below EVSI.'], ['First launch, then buy it', 'Then it cannot change the decision any more.']]],
  ['Efficiency = EVSI ÷ EVPI is 80%. What does it tell you?', [['The test gives 80% of what a crystal ball would give', 'It says how close the test is to perfect information.'], ['The test is right in 80% of the cases', 'That is something else. A test that is often right can still have a low value.'], ['You should pay 80% of your profit for it', 'The price has nothing to do with it.'], ['The chance of a good market is 80% after the test', 'That is a posterior chance.']]],
  ['A test never makes a mistake. What is its EVSI?', [['The same as the EVPI', 'A test without mistakes is a crystal ball.'], ['0, because nothing is left to learn', 'It is the other way round: it teaches you the most.'], ['Larger than the EVPI', 'No information can be worth more than the EVPI.'], ['It cannot be calculated', 'It can: every signal tells you the state.']]],
];

export default topic(3, 'What is information worth?', 'EVPI · Bayes · EVSI · efficiency', recap, [evpi, bayes, rare, evsi, evsiTable, efficiency, quiz('quiz-information', 'Quick quiz: information', bank)]);
