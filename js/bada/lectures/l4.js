// Topic 4: risk and risk aversion.
import { n, s, p, ps } from '../../core.js';
import { person, table } from '../../lectures/h.js';
import { K, S, B, choose, quiz, topic, chart, firm } from '../kit.js';

const U = (x) => 1 - Math.exp(-x / 60);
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
${chart({ series: [{ pts: Array.from({ length: 41 }, (_, i) => [-40 + i * 5, U(-40 + i * 5)]), c: 'sage' }], marks: [[-40, U(-40), 'a loss hurts a lot', 18, -8], [100, U(100), 'more money, but the curve gets flat', 100, 38, 'end']], x: 'money', y: 'utility' })}
<div class="formulas">
  <div class="fx">Exponential utility: U(x) = 1 − e<sup>−x/R</sup> &nbsp; in Excel: =1-EXP(-x/R)</div>
  <div><b>x</b> is the payoff. <b>e</b> is a fixed number, about 2.718. For a loss, x is negative. Then −x/R is positive, and the utility comes out negative.</div>
  <div><b>R is the risk tolerance.</b> A small R means very careful. A large R means almost risk-neutral. R is in the same unit as the money.</div>
  <div><b>How to find your R:</b> think of a coin flip where you win X or lose half of X. The largest X that you still accept is about your R. Why? With x = R the utility is 1 − e<sup>−1</sup> = 0.63. With x = −R/2 it is 1 − e<sup>0.5</sup> = −0.65. The average is almost 0, the same as not playing. So this is the point between yes and no.</div>
</div>
<h3>From utility back to money</h3>
<div class="formulas">
  <div><b>EU</b> = expected utility: the average utility. <b>CE</b> = certainty equivalent.</div>
  <div class="fx">EU = Σ probability × U(payoff)</div>
  <div class="fx">Certainty equivalent: CE = −R × ln(1 − EU)</div>
  <div>This is the utility formula solved backwards. <b>ln</b> (the natural logarithm, LN in Excel) undoes “e to the power of”. So EU = 1 − e<sup>−CE/R</sup> gives e<sup>−CE/R</sup> = 1 − EU, then −CE/R = ln(1 − EU), and then CE = −R × ln(1 − EU).</div>
  <div class="fx">Risk premium = EMV − CE</div>
  <div>The <b>certainty equivalent</b> is the sure amount that feels just as good as the gamble. The <b>risk premium</b> is what you give up to get rid of the risk. Choose the option with the <b>highest CE</b>. Doing nothing has a CE of 0, so say no to a gamble with a CE below 0.</div>
  <div>Shortcut in one cell: <code>=-R*LN(SUMPRODUCT(probabilities, EXP(-payoffs/R)))</code>. Each utility is 1 minus e<sup>−x/R</sup>. So 1 − EU is just the average of e<sup>−x/R</sup>. You do not need this shortcut.</div>
</div>
<h3>Example</h3>
<div class="formulas"><div>50% chance of 100, 50% chance of 0, and R = 100. U(100) = 1 − e<sup>−1</sup> = 0.632 and U(0) = 0. EU = 0.316. CE = −100 × ln(1 − 0.316) = <b>38</b>. The EMV is 50, so the risk premium is 12.</div>
  <div><b>Insurance</b> works the same way. Without insurance you have a gamble: 0, or a big loss. Its CE is negative, for example −15. Then a sure cost of 15 feels just as bad as the gamble. So 15 is the most you should pay for the insurance.</div></div>
<p class="tip">Always check that the CE lies between the worst and the best payoff, and below the EMV. If not, look for a minus sign you forgot.</p>`;

const three = (r) => { const a = r.step(0.2, 0.4, 0.05), c = r.step(0.2, 0.4, 0.05); return [a, +(1 - a - c).toFixed(2), c]; };

const numbers = {
  id: 'risk-numbers', title: 'Two projects: average, spread and chance of a loss', ch: 'Measuring risk',
  gen(r) {
    const f = firm(r), P = three(r), A = [r.step(10, 40, 5), r.step(45, 70, 5), r.step(80, 110, 5)], C = [-r.step(40, 120, 10), r.step(40, 90, 10), r.step(180, 300, 10)];
    return {
      text: `<p>${f} can use its money for new software (safe) or for a new market (wild). The profits are in 1,000 DKK:</p>${table(['', 'Bad year', 'Normal year', 'Good year'], [['Probability', ...P.map(ps)], ['Software', ...A], ['New market', ...C]])}<p>Find the EMV and the standard deviation of both projects. Look also at the chance of a loss. Which project should the firm take?</p>`,
      how: 'The EMV is the average with the probabilities as weights. For the standard deviation: take each payoff minus the EMV, square it, average the squares with the same probabilities, and take the square root. Start with the EMV.',
      vars: `Probabilities ${P.map(ps).join(', ')} · software ${A.join(', ')} · new market ${C.join(', ')}`,
      data: [['', 'Bad', 'Normal', 'Good'], ['Probability', ...P.map((x, i) => K(`p.${i + 1}`, x))], ['Software', ...A.map((x, i) => K(`a.${i + 1}`, x))], ['New market', ...C.map((x, i) => K(`c.${i + 1}`, x))]],
      steps: [
        S('ea', 'EMV of the software', 'SUMPRODUCT({p},{a})', 'probabilities times payoffs', 'n2'),
        S('ec', 'EMV of the new market', 'SUMPRODUCT({p},{c})', 'the same for the other row', 'n2'),
        S('sa', 'Standard deviation, software', 'SQRT(SUMPRODUCT({p},({a}-{ea})^2))', 'distance from the EMV, squared, averaged, then the root. Excel subtracts the EMV from all three payoffs at once.', 'n2'),
        S('sc', 'Standard deviation, new market', 'SQRT(SUMPRODUCT({p},({c}-{ec})^2))', 'the same for the other row', 'n2'),
      ],
      check: (v) => v('ec') > v('ea') + 3,
      answers: [{ label: 'EMV of the software (1,000 DKK)', of: 'ea' }, { label: 'EMV of the new market (1,000 DKK)', of: 'ec', how: 'Do the same with the row of the new market. Keep the minus sign of the bad year.' }, { label: 'Standard deviation of the software', of: 'sa', how: 'For each year type: payoff minus EMV, squared, times the probability. Add the three numbers and take the square root.' }, { label: 'Standard deviation of the new market', of: 'sc', how: 'Exactly the same steps as for the software. Use the EMV of the new market this time.' },
        { kind: 'choice', make: (v) => choose('Which project should the firm take?', [['The new market, always', 'It has the higher average, but also a real chance of a loss.'], ['The software, always', 'It is safer, but it gives less on average.'], ['It depends on how much risk the firm can carry', `The new market gives ${s(v('ec') - v('ea'), 1)} more on average, but its results are far more spread out.`]], 2, { how: 'Compare three things: the average, the standard deviation, and the chance of a loss. The chance of a loss is the probability of the years with a payoff below 0.', hint: 'One project has the higher average. The other one has less risk. Can these numbers alone tell you what the owner prefers?' }) }],
      slips: [
        ...[['sa', 'a', 'ea'], ['sc', 'c', 'ec']].flatMap(([at, x, e]) => [
          { id: `${at}-var`, at, wrong: `SUMPRODUCT({p},({${x}}-{${e}})^2)`, why: 'This is the variance. You did not take the square root.', fix: 'Put SQRT( ) around it to get the standard deviation.' },
          { id: `${at}-equal`, at, wrong: `STDEV.P({${x}})`, why: 'STDEV treats the three years as equally likely.', fix: 'Use the probabilities as weights: SQRT(SUMPRODUCT(probabilities, (payoffs − EMV)^2)).' },
        ]),
        { at: 'ea', wrong: 'AVERAGE({a})', why: 'You took the plain average.', fix: 'Weigh the payoffs with their probabilities.' },
        { at: 'ec', wrong: 'AVERAGE({c})', why: 'You took the plain average.', fix: 'Weigh the payoffs with their probabilities.' },
      ],
      meaning: (v) => `The new market gives ${s(v('ec') - v('ea'), 1)} more on average. But its standard deviation is ${s(v('sc'), 1)}, against ${s(v('sa'), 1)} for the software, and it loses ${-C[0]} in a bad year (chance ${ps(P[0])}). The software never loses money here. So it depends on the firm: can it carry a loss of ${-C[0]} thousand DKK? If yes, take the new market. If no, take the software.`,
    };
  },
};

const ce = {
  id: 'certainty-equivalent', title: 'What is a risky deal worth to you? (CE)', ch: 'Risk aversion',
  gen(r) {
    const who = person(r), pw = r.step(0.4, 0.7, 0.05), w = r.step(80, 300, 10), l = r.step(10, 60, 5), R = r.step(80, 250, 10);
    return {
      text: `<p>${who} can put money into a food truck. With a chance of ${ps(pw)} it gives a profit of ${w}. Otherwise it gives a loss of ${l}. (All money in 1,000 DKK.) ${who} is risk-averse, with exponential utility and a risk tolerance of R = ${R}.</p><p>Find the EMV, the certainty equivalent and the risk premium of the food truck.</p>`,
      how: 'The EMV is the plain average: each payoff times its probability, added up. For the next boxes there are three steps. First turn each payoff into utility with U(x) = 1 − e^(−x/R). Then take the average utility, EU. Last, turn EU back into money: CE = −R × ln(1 − EU).',
      vars: `P(profit) = ${ps(pw)} · x = ${w} or x = −${l} · R = ${R}`,
      data: [['Chance of a profit', K('p', pw)], ['Profit', K('w', w)], ['Result if it fails', K('l', -l)], ['Risk tolerance R', K('R', R)]],
      steps: [
        S('emv', 'EMV', '{p}*{w}+(1-{p})*{l}', 'the plain average', 'n2'),
        S('u1', 'Utility of the profit', '1-EXP(-{w}/{R})', 'the utility formula with x = the profit', 'p4'),
        S('u2', 'Utility of the loss', '1-EXP(-{l}/{R})', 'the same formula. x is negative here, so the utility is negative too.', 'p4'),
        S('eu', 'Expected utility EU', '{p}*{u1}+(1-{p})*{u2}', 'the average of the two utilities', 'p4'),
        S('ce', 'Certainty equivalent', '-{R}*LN(1-{eu})', 'back from utility to money with CE = −R × ln(1 − EU)', 'n2'),
        S('rp', 'Risk premium', '{emv}-{ce}', 'EMV minus CE. This is what the risk costs this person.', 'n2'),
      ],
      check: (v) => Math.abs(v('ce')) > 3,
      answers: [{ label: 'EMV (1,000 DKK)', of: 'emv' }, { label: 'Expected utility EU', of: 'eu', dp: 4, how: 'Work out U for the profit and U for the loss. Then average them with the probabilities. Do not put the EMV into the formula.' }, { label: 'Certainty equivalent (1,000 DKK)', of: 'ce', how: 'EU is not money yet. Turn it back with CE = −R × ln(1 − EU). In Excel, ln is LN( ).' }, { label: 'Risk premium (1,000 DKK)', of: 'rp', how: 'How much lower is the certainty equivalent than the plain average? Risk premium = EMV − CE.' }],
      slips: [
        { at: 'emv', wrong: '{p}*{w}-(1-{p})*{l}', why: 'You turned the loss into a gain: minus times minus gives plus.', fix: 'The loss is already typed as a negative number, so add it.' },
        { at: 'u2', wrong: '1-EXP({l}/{R})', why: 'The sign inside EXP is wrong for the loss.', fix: 'Use −x/R with x = the negative number. That gives a plus inside EXP, and a negative utility.' },
        { at: 'eu', wrong: '1-EXP(-{emv}/{R})', why: 'You put the EMV into the utility formula. Then the risk is lost.', fix: 'Find the utility of each payoff first, and take the average after that.' },
        { at: 'ce', wrong: '{R}*LN(1-{eu})', why: 'You forgot the minus sign.', fix: 'CE = −R × ln(1 − EU).' },
        { at: 'ce', wrong: '-{R}*LOG(1-{eu})', why: 'You used LOG, which is the logarithm with base 10.', fix: 'Use LN, the natural logarithm. It is the opposite of EXP.' },
        { at: 'rp', wrong: '{ce}-{emv}', why: 'You subtracted the wrong way round.', fix: 'Risk premium = EMV − CE. It is positive for a risk-averse person.' },
      ],
      meaning: (v) => (v('ce') > 0 ? `${who} should say yes, because the CE is above 0. But ${who} would also sell the deal to somebody else for about ${s(v('ce'), 1)} thousand DKK or more. That is ${s(v('rp'), 1)} less than the average, because ${who} does not like the risk.` : v('emv') > 0 ? `The average is ${s(v('emv'), 1)}, but the CE is below 0. For ${who} the risk is too big, so the right answer is no.` : `The average is not above 0, and the CE is even lower. So ${who} should say no.`),
    };
  },
};

const choice = {
  id: 'risk-choice', title: 'The same choice for a careful and a bold owner', ch: 'Risk aversion',
  gen(r) {
    const f = firm(r), P = three(r), A = [r.step(20, 40, 5), r.step(50, 65, 5), r.step(70, 95, 5)], C = [-r.step(40, 100, 10), r.step(60, 110, 10), r.step(220, 340, 10)], R1 = r.step(60, 140, 10), R2 = r.step(800, 2000, 100);
    return {
      text: `<p>${f} must choose between two contracts. The profits are in 1,000 DKK:</p>${table(['', 'Weak demand', 'Normal', 'Strong demand'], [['Probability', ...P.map(ps)], ['Fixed-price contract', ...A], ['Contract with a bonus', ...C]])}<p>The firm uses exponential utility. The careful owner has a risk tolerance of R = ${R1}. Find the certainty equivalent of both contracts for this owner. A bold investor has R = ${n(R2, 0)}. What is the certainty equivalent of the bonus contract for the investor? Which contract does each of them choose?</p>`,
      how: 'Do the three steps for each contract: utilities, average utility (EU), and back to money (CE). A higher CE is better.',
      vars: `Probabilities ${P.map(ps).join(', ')} · fixed price ${A.join(', ')} · bonus ${C.join(', ')} · R = ${R1} for the owner, ${n(R2, 0)} for the investor`,
      data: [['', 'Weak', 'Normal', 'Strong'], ['Probability', ...P.map((x, i) => K(`p.${i + 1}`, x))], ['Fixed price', ...A.map((x, i) => K(`a.${i + 1}`, x))], ['Bonus', ...C.map((x, i) => K(`c.${i + 1}`, x))], ['R of the owner', K('R', R1)], ['R of the investor', K('Q', R2)]],
      steps: [
        S('ua', 'EU of the fixed price, owner', 'SUMPRODUCT({p},1-EXP(-{a}/{R}))', 'utility of each payoff, averaged. Excel works out all three utilities at once.', 'p4'),
        S('ca', 'CE of the fixed price, owner', '-{R}*LN(1-{ua})', 'back to money', 'n2'),
        S('uc', 'EU of the bonus contract, owner', 'SUMPRODUCT({p},1-EXP(-{c}/{R}))', 'the same for the other contract', 'p4'),
        S('cc', 'CE of the bonus contract, owner', '-{R}*LN(1-{uc})', 'back to money', 'n2'),
        S('uq', 'EU of the bonus contract, investor', 'SUMPRODUCT({p},1-EXP(-{c}/{Q}))', 'now with the R of the investor', 'p4'),
        S('cq', 'CE of the bonus contract, investor', '-{Q}*LN(1-{uq})', 'back to money, with the same R', 'n2'),
        S('ma', 'EMV of the fixed price', 'SUMPRODUCT({p},{a})', 'to compare. For anybody who is risk-averse, the CE of the fixed price is below this number.', 'n2'),
        S('mc', 'EMV of the bonus contract', 'SUMPRODUCT({p},{c})', 'to compare', 'n2'),
      ],
      check: (v) => v('mc') > v('ma') + 5 && v('ca') > v('cc') + 3 && v('cq') > v('ma') + 2 && v('cq') > 0,
      answers: [{ label: 'CE of the fixed-price contract, owner', of: 'ca' }, { label: 'CE of the bonus contract, owner', of: 'cc', how: 'Do the same three steps with the row of the bonus contract. The R of the owner stays the same. Keep the minus sign of the first payoff.' }, { label: 'CE of the bonus contract, investor', of: 'cq', how: 'Do the same steps again. Only R changes. Use the new R in both places: inside EXP and in front of LN.' },
        { kind: 'choice', make: () => choose('What do they choose?', [['Both take the bonus contract', 'For the careful owner, the CE of the bonus contract is lower.'], ['The owner takes the fixed price, the investor takes the bonus', 'The facts are the same. Only the risk tolerance is different.'], ['Both take the fixed price', 'For the investor, the CE of the bonus contract is above anything the fixed price is worth.']], 1, { how: 'Each person takes the contract with the higher CE. For the owner, compare the first two answers. For the investor, the CE of the fixed price cannot be above its EMV (probabilities × payoffs). Compare that EMV with the third answer.' }) }],
      slips: [
        { at: 'ca', wrong: '-{R}*LN({ua})', why: 'You took the logarithm of EU itself.', fix: 'The formula has 1 − EU inside: CE = −R × ln(1 − EU).' },
        { at: 'ca', wrong: '{ma}', why: 'This is the EMV. The EMV does not see the risk.', fix: 'Go through the utilities: EU first, then CE.' },
        { at: 'cc', wrong: '{mc}', why: 'This is the EMV. The EMV does not see the risk.', fix: 'Go through the utilities: EU first, then CE.' },
        { at: 'cq', wrong: '-{R}*LN(1-{uq})', why: 'You used the R of the owner in front of LN.', fix: 'Use the R of the investor in both places.' },
        { at: 'uq', wrong: 'SUMPRODUCT({p},1-EXP(-{c}/{R}))', why: 'You used the R of the owner inside EXP.', fix: 'Use the R of the investor in both places.' },
      ],
      meaning: (v) => `The owner takes the fixed price: a CE of ${s(v('ca'), 1)} is higher than ${s(v('cc'), 1)}. The investor takes the bonus: its CE is ${s(v('cq'), 1)}, and the fixed price can never be worth more than its EMV of ${s(v('ma'), 1)}. Neither of them is wrong. A good analysis shows the numbers and leaves the taste for risk to the person who carries it.`,
    };
  },
};

const insurance = {
  id: 'insurance', title: 'How much should you pay for insurance?', ch: 'Risk aversion',
  gen(r) {
    const f = firm(r), pl = r.step(0.01, 0.06, 0.005), L = r.step(300, 900, 50), R = Math.round(L / r.pick([0.8, 1, 1.25, 1.5, 2]) / 10) * 10, load = r.pick([1.2, 1.3, 1.5, 1.8, 2.2, 2.6]), pr = Math.round(pl * L * load * 2) / 2;
    return {
      text: `<p>${f} sends goods by ship. The chance that a load is lost at sea is ${ps(pl)}. Then the firm loses ${L}. Insurance for one trip costs ${pr}. (All money in 1,000 DKK.) The firm uses exponential utility with a risk tolerance of R = ${R}.</p><p>What is the expected loss without insurance? What is the most the firm should pay for the insurance? Should it buy at this price?</p>`,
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
      slips: [
        { at: 'u', wrong: '1-EXP(-{L}/{R})', why: 'You used the loss as if it were a gain.', fix: 'Use x = −loss, so the number inside EXP becomes positive.' },
        { at: 'mx', wrong: '{el}', why: 'This is the expected loss. A risk-neutral firm would pay no more than this.', fix: 'This firm is risk-averse. Use the certainty equivalent.' },
        { at: 'mx', wrong: '{ce}', why: 'This is the certainty equivalent with its minus sign.', fix: 'The question is how much to pay, so drop the minus.' },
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
      text: `<p>${who} does not know their own R. A quick test helps: imagine a coin flip where you <b>win X or lose half of X</b>. Raise X until you only just say yes. This X is a good estimate of R (the lesson shows why). For ${who} the largest X is ${X}. (All money in 1,000 DKK.)</p><p>Now a real deal: with a chance of ${ps(pw)} it gives ${w}, otherwise it loses ${l}. Somebody offers ${sell} for the deal today.</p><p>Find the EMV of the deal and its certainty equivalent for ${who}. Should ${who} keep the deal or sell it?</p>`,
      how: `The EMV is the plain average: chance of a gain times the gain, minus chance of a loss times the loss. You do not need R for it. In the next box you use R = ${X}.`,
      vars: `R = ${X} · P(gain) = ${ps(pw)} · gain = ${w} · loss = ${l} · offer = ${sell}`,
      data: [['Largest X in the test', K('R', X)], ['Chance of a gain', K('p', pw)], ['Gain', K('w', w)], ['Loss', K('l', l)], ['Offer today', K('o', sell)]],
      steps: [
        S('emv', 'EMV of the deal', '{p}*{w}-(1-{p})*{l}', 'the plain average', 'n2'),
        S('eu', 'Expected utility', '{p}*(1-EXP(-{w}/{R}))+(1-{p})*(1-EXP({l}/{R}))', 'the utility of each result times its chance, added up. For the loss, x is negative, so the sign inside EXP becomes plus.', 'p4'),
        S('ce', 'Certainty equivalent', '-{R}*LN(1-{eu})', 'back to money', 'n2'),
      ],
      check: (v) => Math.abs(v('ce') - sell) > 3 && v('ce') > 3 && sell > 0,
      answers: [{ label: 'EMV of the deal', of: 'emv' }, { label: 'Certainty equivalent', of: 'ce', how: 'Three steps. Turn both results into utility with U(x) = 1 − e^(−x/R). Average them with the chances: this is EU. Turn it back into money with CE = −R × ln(1 − EU). For the loss, x is negative.' },
        { kind: 'choice', make: (v) => { const k = v('ce') > sell; return choose('Keep the deal or sell it?', [['Keep it', k ? 'The deal is worth more to them than the offer.' : 'The offer is higher than what the deal is worth to them.'], [`Sell it for ${sell}`, k ? 'The offer is lower than the certainty equivalent.' : v('emv') > sell ? 'The average is higher than the offer, but the risk makes the deal worth less.' : 'The offer is even higher than the average.']], k ? 0 : 1, { how: 'The certainty equivalent is what the deal is worth to this person. Is the offer higher or lower?' }); } }],
      slips: [
        { at: 'eu', wrong: '{p}*(1-EXP(-{w}/{R}))+(1-{p})*(1-EXP(-{l}/{R}))', why: 'You used the loss as if it were a gain.', fix: 'For a loss x is negative. Then −x/R is positive inside EXP.' },
        { at: 'ce', wrong: '{emv}', why: 'This is the EMV. It does not see the risk.', fix: 'Go through utility: EU first, then −R × ln(1 − EU).' },
        { at: 'emv', wrong: '{p}*{w}+(1-{p})*{l}', why: 'You added the loss as a gain.', fix: 'Subtract the chance of a loss times the loss.' },
      ],
      meaning: (v) => `${v('ce') > sell ? `Keep the deal. For ${who} it is worth as much as ${s(v('ce'), 1)} for sure, and the offer is only ${sell}.` : `Sell the deal. For ${who} it is only worth as much as ${s(v('ce'), 1)} for sure, and the offer is ${sell}.`} The test gives only a rough number for R. So in a report, always show if the decision changes when R is a bit higher or lower.`,
    };
  },
};

const bank = [
  ['What does a certainty equivalent of 30 mean?', [['30 for sure feels just as good as the gamble', 'That is the definition.'], ['The gamble gives 30 on average', 'That is the EMV.'], ['The most you can lose is 30', 'The CE says nothing about the worst case.'], ['The chance of a gain is 30%', 'The CE is an amount of money, not a chance.']]],
  ['The risk tolerance R becomes very large. What happens?', [['The person acts almost like a risk-neutral one', 'The CE moves close to the EMV.'], ['The person becomes very careful', 'It is the other way round. A small R means careful.'], ['The risk premium becomes very large', 'It goes to almost zero.'], ['The payoffs become larger', 'R describes the person, not the deal.']]],
  ['Two projects have the same EMV. A risk-averse firm takes the one with', [['the smaller spread', 'Same average with less risk is better for a careful firm.'], ['the larger spread', 'That is what somebody who loves risk would do.'], ['the larger best payoff', 'With the same EMV, a larger best payoff often comes with a worse bad case.'], ['It does not matter', 'It only does not matter to a risk-neutral firm.']]],
  ['Why do people buy insurance, although it costs more than the expected loss?', [['They give up a little money to avoid a big loss', 'They are risk-averse, and the price is below what safety is worth to them.'], ['They cannot calculate', 'It can be the right choice, also with perfect maths.'], ['The insurance company loses money on it', 'On average it earns money.'], ['The expected loss is always wrong', 'It can be right. It just does not tell the whole story.']]],
  ['For a risk-averse person, the CE of a gamble is', [['below the EMV', 'The gap is the risk premium.'], ['above the EMV', 'That would be a person who loves risk.'], ['equal to the EMV', 'That is a risk-neutral person.'], ['always negative', 'It can be positive. Then the gamble is worth taking.']]],
  ['When is it fine for a firm to use only the EMV?', [['When the amounts are small compared with what the firm owns', 'Then good and bad luck even out, and no single loss hurts much.'], ['When the decision is made only once', 'That is when risk matters most.'], ['When the worst case would close the firm', 'Then the risk is very important.'], ['Never', 'Large firms use it for many everyday decisions.']]],
];

export default topic(4, 'Risk and careful decisions', 'Spread · utility · certainty equivalent · insurance', recap, [numbers, ce, choice, insurance, test, quiz('quiz-risk', 'Quick quiz: risk', bank)]);
