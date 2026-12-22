// Topic 12: whole cases and the oral exam.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { lp } from '../../solver.js';
import { K, S, B, choose, talk, quiz, oral, topic, firm } from '../kit.js';

const recap = `
<h3>What the exam looks like</h3>
<div class="formulas">
  <div>You get an assignment to solve at home, with Excel models and a written report. After that there is a 20-minute oral exam about your own work. All aids are allowed. So what counts is: <b>choose the right model, build it cleanly, and explain it in plain words.</b></div>
</div>
<h3>Which model fits which question?</h3>
${table(['The question sounds like', 'Use', 'What it does'], [['“Should we launch, wait or stop?”', 'Decision tree, EMV', 'Draws every choice and every possible result. Then it compares the average payoffs.'], ['“Is the market study worth 50,000?”', 'EVSI, and EVPI as the upper limit', 'EVSI = the most to pay for a real test, which can be wrong. EVPI = the most to pay to know the future for sure. <b>Bayes</b> is the rule that turns a test result into new chances. You need it for EVSI.'], ['“The owner is afraid of a loss”', 'Utility and certainty equivalent', 'Utility is a score for how good a result feels: a loss counts extra. The certainty equivalent is the sure amount that feels as good as the risky choice.'], ['“What can go wrong, and how often?”', 'Monte Carlo simulation', 'Draws the uncertain numbers many times and counts how often you lose money.'], ['“We can order only once”', 'Newsvendor', 'Finds the order size that balances too few and too many, when you do not know the demand.'], ['“We order the same goods all year”', 'EOQ', 'Finds the order size with the lowest cost for deliveries and storage together.'], ['“We have limited hours or money”', 'Linear program with Solver', 'Finds the plan with the highest profit that keeps all the limits.'], ['“What is one more hour worth?”', 'Shadow price', 'Tells how much the best profit rises with one more unit of a limited resource.'], ['“Yes or no”, “at most two of them”', 'Whole numbers, 0/1 cells', 'Solver chooses 1 (do it) or 0 (do not do it) for every project.'], ['“Which price?”', 'Demand curve, best price (GRG)', 'Shows how many units you sell at each price, and finds the price with the highest profit.'], ['“Start with a high price, lower it later?”', 'Price skimming', 'First sells to people who pay a lot, later to the others.'], ['“Sell them together?”', 'Bundling', 'Puts two products in one package with one price.'], ['“How will a new product grow?”', 'Bass model', 'Forecasts the new buyers of each year: a slow start, a peak, then a fall.'], ['“Which input do I need to reach this profit?”', 'Goal Seek', 'Changes one input until one result has the value you want.']])}
<h3>Which Solver method?</h3>
<div class="formulas">
  <div><b>Simplex LP:</b> for straight-line formulas. It always finds the best plan.<br><b>GRG Nonlinear:</b> for smooth curves, such as price × units. It climbs up until every small step goes down. It can stop on a small hill (a <b>local top</b>), while a higher hill stands somewhere else. So start it from different numbers and compare.<br><b>Evolutionary:</b> for formulas with jumps, such as IF. It tries many plans and keeps good ones. The plan is good, but nobody can promise that it is the best.</div>
</div>
<h3>The formulas you need for the three cases</h3>
<div class="formulas">
  <div class="fx">EVPI = average with perfect information − best EMV without information</div>
  <div>With perfect information you know the demand before you choose. So you take the better choice in every case, and then the average.</div>
  <div class="fx">Utility = 1 − e<sup>−(x ÷ R)</sup> &nbsp;·&nbsp; Certainty equivalent = −R × ln(1 − EU)</div>
  <div>x = the money you get. A <b>risk-averse</b> person gives up some money to avoid a loss. R says how much risk this person can take: a small R means very careful. EU = the average of the utilities. The second formula is the first one turned around: it finds the sure x that has exactly the utility EU.</div>
  <div>Example: 50% chance of 100, 50% chance of 0, R = 100. The utilities are 0.632 and 0, so EU = 0.316. Certainty equivalent = −100 × ln(0.684) = <b>38</b>. The average is 50, but for this person the game is worth only 38 for sure.</div>
  <div class="fx">Best price = (a ÷ b + unit cost) ÷ 2</div>
  <div>a = units at price 0. b = units you lose per 1 DKK. a ÷ b is the price where nobody buys. The best price is the middle between this price and the unit cost.</div>
  <div class="fx">Simulated demand = demand from the line + NORM.INV(random number, 0, sd)</div>
  <div>A random number above 0.5 gives a good week, and one below 0.5 gives a bad week.</div>
  <div class="fx">Change of the profit = (shadow price − extra price per hour) × extra hours</div>
  <div>This is only right up to the <b>allowable increase</b> in the sensitivity report. After that, one more hour is worth less.</div>
</div>
<h3>A report that managers like</h3>
<div class="formulas">
  <div><b>1. Advice first:</b> what should the firm do, in one or two sentences.<br><b>2. The problem:</b> decisions, goal, limits.<br><b>3. The model:</b> a short description and the most important formula.<br><b>4. Assumptions:</b> what you guessed, and why.<br><b>5. Results:</b> one table or one chart, with the unit.<br><b>6. What if:</b> which input could change the advice? Change one input after the other and look. This is called a <b>sensitivity analysis</b>.<br><b>7. Limits:</b> what the model does not see.</div>
</div>
<h3>A clean Excel file</h3>
<div class="formulas">
  <div>Inputs in one place, each with a name and a unit. Decisions in a colour. No typed numbers inside formulas. A small check cell, such as “sum of probabilities = 1”. Write the Solver settings next to the model.</div>
</div>
<h3>The oral exam</h3>
<div class="formulas">
  <div>Good questions to practise: Why this model and not another? What is your weakest assumption? What happens if it is wrong? How do you explain this number to somebody who hates maths?</div>
  <div>Did you find a mistake in your own report? Say it yourself. Explain what it changes and how you would fix it. This shows that you understand your model.</div>
</div>
<p class="tip">“I do not know, but I would test it like this” is a much better answer than a guess.</p>`;

const launch = {
  id: 'case-launch', title: 'Case: launch the new line?', ch: 'Cases',
  gen(r) {
    const f = firm(r), g = r.pick(['a line of vegan snacks', 'an online yoga course', 'a delivery service', 'a repair service for bikes']), P = r.pick([[0.3, 0.4, 0.3], [0.25, 0.45, 0.3], [0.35, 0.4, 0.25], [0.3, 0.45, 0.25]]), A = [-r.step(200, 480, 20), r.step(60, 200, 20), r.step(500, 1000, 50)], lic = r.step(40, 110, 10), R = r.step(300, 900, 50), study = r.step(30, 160, 10);
    return {
      text: `<p>${f} has developed ${g}. It can <b>launch</b> it, or <b>sell the idea</b> to a competitor for ${lic} for sure. The profit of a launch depends on the demand (1,000 DKK):</p>${table(['Demand', 'Low', 'Medium', 'High'], [['Probability', ...P.map(ps)], ['Profit of a launch', ...A]])}<p>A research firm offers a market study for ${study}. The owner is risk-averse: they are afraid of a loss and give up some money to avoid it. Their risk tolerance is R = ${R} (1,000 DKK). Use the utility 1 − e<sup>−(profit ÷ R)</sup>.</p><p>Find the EMV of the launch, the EVPI, and the owner’s certainty equivalent of the launch (the sure amount that feels as good as the launch). Should the owner launch or sell? Is the study worth its price?</p>`,
      how: 'One case, three small models. The EMV is the average profit: probability × profit, added up. The EVPI is the most a study can be worth: if you knew the demand before, you would launch only when it beats selling the idea. The certainty equivalent also counts the fear of a loss.',
      vars: `Probabilities ${P.map(ps).join(', ')} · profits ${A.join(', ')} · sell for ${lic} · study costs ${study} · R = ${R}`,
      data: [['', 'Low', 'Medium', 'High'], ['Probability', ...P.map((x, i) => K(`p.${i + 1}`, x))], ['Profit of a launch', ...A.map((x, i) => K(`a.${i + 1}`, x))], ['Sell the idea', K('l', lic)], ['Price of the study', K('c', study)], ['Risk tolerance R', K('R', R)]],
      steps: [
        S('e', 'EMV of the launch', 'SUMPRODUCT({p},{a})', 'probabilities times profits', 'n2'), S('b', 'Best EMV without information', 'MAX({e},{l})', 'launch or sell', 'n2'),
        S('w', 'EV with perfect information', '{p.1}*MAX({a.1},{l})+{p.2}*MAX({a.2},{l})+{p.3}*MAX({a.3},{l})', 'in every case the better choice (launch or sell), times its probability', 'n2'), S('v', 'EVPI', '{w}-{b}', 'how much the average rises if you know the demand before you choose. No study can be worth more', 'n2'),
        S('u', 'Expected utility of the launch', 'SUMPRODUCT({p},1-EXP(-{a}/{R}))', 'turn each profit into a utility with 1 − e to the power of −(profit ÷ R). Then multiply by the probabilities and add', 'p4'), S('ce', 'Certainty equivalent of the launch', '-{R}*LN(1-{u})', 'turn the utility back into money. This sure amount has the same utility as the launch', 'n2'),
      ],
      check: (v) => v('e') > lic + 15 && Math.abs(v('ce') - lic) > 15 && Math.abs(v('ce')) > 3 && Math.abs(v('v') - study) > 10,
      more: (at, fill) => { // another layout: utility and best choice of each case in their own cells
        const ks = [1, 2, 3], nm = ['low', 'medium', 'high'], col = (C, f) => Object.fromEntries(ks.map((i) => [`${C}${i}`, fill(f(i))]));
        return [{ alt: { ...col('H', (i) => `1-EXP(-{a.${i}}/{R})`), [at.u]: fill('{p.1}*H1+{p.2}*H2+{p.3}*H3'), ...col('I', (i) => `MAX({a.${i}},{l})`), [at.w]: fill('{p.1}*I1+{p.2}*I2+{p.3}*I3') },
          names: Object.fromEntries(ks.flatMap((i) => [[`H${i}`, `Utility at ${nm[i - 1]} demand: 1 minus EXP(minus profit divided by R)`], [`I${i}`, `Better choice at ${nm[i - 1]} demand: launch or sell`]])),
          lib: [
            { id: 'H-sign', step: 'H1', over: col('H', (i) => `1-EXP({a.${i}}/{R})`), why: 'You left out the minus sign in EXP. Then a larger profit gets a lower utility.', fix: 'Utility = 1 − EXP(−profit ÷ R).' },
            { id: 'H-one', step: 'H1', over: col('H', (i) => `EXP(-{a.${i}}/{R})`), why: 'You left out the “1 −”.', fix: 'Utility = 1 − EXP(−profit ÷ R).' },
            { id: 'H-abs', step: 'H1', wrong: fill('1-EXP({a.1}/{R})'), why: 'At low demand the profit is a loss. You dropped its minus sign, so the loss gets a positive utility.', fix: 'Keep the sign: 1 − EXP(−profit ÷ R) with the negative profit.' },
            { id: 'I-zero', step: 'I1', wrong: fill('MAX({a.1},0)'), why: 'You used 0 for the case where the firm does not launch. But it can still sell the idea.', fix: 'Take the larger one: launch or sell the idea.' },
            { id: 'I-loss', step: 'I1', wrong: fill('{a.1}'), why: 'You launched although the demand is low. With perfect information the firm would know this and sell the idea.', fix: 'Take the larger one: launch or sell the idea.' },
          ] }];
      },
      answers: [{ label: 'EMV of the launch', of: 'e' }, { label: 'EVPI', of: 'v', how: 'In each case, take the larger number: launch or sell. Average these. Then subtract the best EMV without information.' }, { label: 'Certainty equivalent of the launch', of: 'ce', how: 'Three steps. 1. Turn each profit into a utility: 1 − e^(−(profit ÷ R)). 2. Take the average with the probabilities. This is EU. 3. Turn it back into money: −R × ln(1 − EU).' },
        { kind: 'choice', make: (v) => { const y = v('ce') > lic; return choose('What should this owner do?', [['Launch', y ? 'Even after the risk is counted, the launch is worth more than the sale.' : 'The average is higher, but for this owner the risk makes it worth less than the sale.'], [`Sell the idea for ${lic}`, y ? 'The launch is worth more, also for a careful owner.' : 'The certainty equivalent of the launch is lower than the sure money.']], y ? 0 : 1, { how: 'The owner can get two things: the launch with its risk, or the sure money for the idea. Which one is worth more for a person who is afraid of a loss?', hint: 'The owner is risk-averse. So compare the certainty equivalent with the sure money, not the EMV.' }); } },
        { kind: 'talk', make: (v) => { const y = v('ce') > lic, st = v('v') > study; return talk('Explain your advice to the owner in three or four sentences.', [`The advice in the first sentence: ${y ? 'launch' : 'sell the idea'}`, `The average profit of ${s(v('e'), 0)}, and the chance of ${ps(P[0])} to lose ${-A[0]}`, `What this risk means for this owner: the launch feels like ${s(v('ce'), 0)} for sure, against ${lic}`, st ? `The study could be worth it, because the EVPI (${s(v('v'), 0)}) is above its price. But first ask how accurate it is.` : `The study is too expensive: even a perfect one is worth only ${s(v('v'), 0)}.`],
          `I advise you to ${y ? 'launch' : 'sell the idea'}. On average a launch earns ${s(v('e'), 0)} thousand, but there is a chance of ${ps(P[0])} that you lose ${-A[0]} thousand. With your view of risk, the launch is worth about ${s(v('ce'), 0)} thousand, compared with ${lic} thousand for sure. ${st ? `Before you decide, the study may help: perfect information would be worth ${s(v('v'), 0)} thousand, more than the price of ${study}. Ask the research firm how often its forecasts were right.` : `Do not buy the study: even perfect information is only worth ${s(v('v'), 0)} thousand, and it costs ${study}.`}`); } }],
      meaning: (v) => { const y = v('ce') > lic, st = v('v') > study; return `On average the launch earns ${s(v('e'), 0)} thousand. But this owner is afraid of a loss, so for them it is only as good as ${s(v('ce'), 0)} thousand for sure${v('ce') < 0 ? ' (they would even pay to avoid this risk)' : ''}. Selling the idea gives ${lic}. ${y ? `${s(v('ce'), 0)} is more than ${lic}, so launch.` : `${s(v('ce'), 0)} is less than ${lic}, so sell the idea.`} The study costs ${study}. Perfect information would be worth ${s(v('v'), 0)}, and a real study is worth less. ${st ? 'The price is below this limit, so the study could be worth it. First ask how often it is right.' : 'The price is above this limit, so do not buy the study.'}`; },
      slips: [
        { at: 'e', wrong: 'SUM({a})', why: 'You added the three profits. Only one of them will happen.', fix: 'Multiply each profit by its probability, then add up.' },
        { at: 'e', wrong: '{p.2}*{a.2}+{p.3}*{a.3}', why: 'You left out the case with low demand. The loss counts too.', fix: 'Multiply all three profits by their probabilities, then add up.' },
        { at: 'e', wrong: '{p.1}*-{a.1}+{p.2}*{a.2}+{p.3}*{a.3}', why: 'You counted the loss as a gain.', fix: 'Keep the minus sign of the profit at low demand.' },
        { at: 'e', wrong: 'SUMPRODUCT({p},{a})-{l}', why: 'You subtracted the price for the idea. The EMV of the launch is about the launch alone.', fix: 'Stop after probabilities times profits.' },
        { at: 'e', wrong: 'SUMPRODUCT({p},{a})-{c}', why: 'You subtracted the price of the study. The EMV of the launch is about a launch without a study.', fix: 'Stop after probabilities times profits.' },
        { at: 'e', wrong: 'SUMPRODUCT({p},{a})/3', why: 'You divided by three. The probabilities already add up to 1.', fix: 'Stop after probabilities times profits.' },
        { at: 'b', wrong: '{e}+{l}', why: 'You added both choices. The firm can launch the line or sell the idea, not both.', fix: 'Take the larger of the two.' },
        { at: 'b', wrong: 'MIN({e},{l})', why: 'You took the worse choice.', fix: 'Take the larger of the two: MAX.' },
        { at: 'w', wrong: 'SUMPRODUCT({p},{a})', why: 'You launched in every case. With perfect information the firm sells the idea when the demand is low.', fix: 'In each case take the larger one: launch or sell.' },
        { at: 'w', wrong: 'MAX({a})', why: 'You took only the best case. Perfect information does not make the demand high, it only tells you which case comes.', fix: 'In each case take the larger one: launch or sell. Then use the probabilities as weights.' },
        { at: 'w', wrong: '(MAX({a.1},{l})+MAX({a.2},{l})+MAX({a.3},{l}))/3', why: 'You took the plain average of the three cases.', fix: 'Use the probabilities as weights.' },
        { at: 'w', wrong: '{p.1}*MAX({a.1},{l})+{p.2}*MAX({a.2},{l})+{p.3}*MAX({a.3},{l})-{c}', why: 'You subtracted the price of the study. Perfect information is first valued without its price.', fix: 'Leave the price out. Compare it with the EVPI at the end.' },
        { at: 'v', wrong: '{w}-{b}-{c}', why: 'You subtracted the price of the study. The EVPI is the most a study can be worth. The price is only compared with it afterwards.', fix: 'EVPI = EV with perfect information − best EMV without information.' },
        { at: 'v', wrong: '{b}-{w}', why: 'You subtracted the wrong way round. Information is never worth less than nothing.', fix: 'EV with perfect information minus best EMV without information.' },
        { at: 'v', wrong: '{w}-{c}', why: 'You subtracted the price of the study in place of the best EMV.', fix: 'Subtract the best EMV without information.' },
        { at: 'v', wrong: '{w}-{e}-{l}', why: 'You subtracted the EMV and also the sale. Without information the firm does only one of them.', fix: 'Subtract only the best EMV without information.' },
        { at: 'v', wrong: '{w}+{b}', why: 'You added the two values. The EVPI is the gain from knowing more.', fix: 'EV with perfect information minus best EMV without information.' },
        { at: 'v', wrong: '{l}-{e}', why: 'You compared the two choices without information.', fix: 'EVPI = EV with perfect information − best EMV without information.' },
        { at: 'u', wrong: '1-EXP(-SUMPRODUCT({p},{a})/{R})', why: 'You took the utility of the average. That hides the risk, because the utility of each case must be averaged.', fix: 'First the utility of each profit, then the average with the probabilities.' },
        { at: 'u', wrong: 'SUMPRODUCT({p},1-EXP({a}/{R}))', why: 'You left out the minus sign in EXP. Then a larger profit gets a lower utility.', fix: 'Utility = 1 − EXP(−profit ÷ R).' },
        { at: 'u', wrong: 'SUMPRODUCT({p},EXP(-{a}/{R}))', why: 'You left out the “1 −”.', fix: 'Utility = 1 − EXP(−profit ÷ R).' },
        { at: 'u', wrong: 'SUMPRODUCT({p},-EXP(-{a}/{R}))', why: 'You left out the 1.', fix: 'Utility = 1 − EXP(−profit ÷ R).' },
        { at: 'u', wrong: 'AVERAGE(1-EXP(-{a.1}/{R}),1-EXP(-{a.2}/{R}),1-EXP(-{a.3}/{R}))', why: 'You took the plain average of the three utilities.', fix: 'Use the probabilities as weights.' },
        { at: 'u', wrong: '(1-EXP(-{a.1}/{R}))+(1-EXP(-{a.2}/{R}))+(1-EXP(-{a.3}/{R}))', why: 'You added the three utilities without the probabilities.', fix: 'Multiply each utility by its probability first.' },
        { at: 'u', wrong: '{p.2}*(1-EXP(-{a.2}/{R}))+{p.3}*(1-EXP(-{a.3}/{R}))', why: 'You left out the case with low demand. The loss has a negative utility, and it counts too.', fix: 'Add all three cases.' },
        { at: 'ce', wrong: '{R}*{u}', why: 'You multiplied the expected utility by R. That is close for small numbers, but it is not the way back to money.', fix: 'Use the logarithm: −R × ln(1 − EU).' },
        { at: 'ce', wrong: '{R}*LN(1-{u})', why: 'You left out the minus sign.', fix: 'Use −R × ln(1 − EU).' },
        { at: 'ce', wrong: '-{R}*LOG(1-{u})', why: 'You used LOG, the logarithm with base 10.', fix: 'Use LN, the natural logarithm.' },
        { at: 'ce', wrong: '-{R}*LN(1+{u})', why: 'You added EU inside the logarithm.', fix: 'Use 1 − EU: −R × ln(1 − EU).' },
        { at: 'ce', wrong: '-LN(1-{u})', why: 'You forgot to multiply by R. The number is not in money yet.', fix: 'Use −R × ln(1 − EU).' },
        { at: 'ce', wrong: '-LN(1-{u})/{R}', why: 'You divided by R.', fix: 'Multiply: −R × ln(1 − EU).' },
        { at: 'ce', wrong: '{R}*(1-EXP(-{u}))', why: 'You used the utility formula once more. Now you need the way back from utility to money.', fix: 'Use −R × ln(1 − EU).' },
        { at: 'ce', wrong: '1-EXP(-{u}/{R})', why: 'You used the utility formula once more. Now you need the way back from utility to money.', fix: 'Use −R × ln(1 − EU).' },
        { at: 'ce', wrong: '{e}-0.5*SQRT(SUMPRODUCT({p},({a}-{e})^2))', why: 'You took the EMV minus half of the standard deviation. This does not use R, so it says nothing about how careful this owner is.', fix: 'Expected utility first, then back to money: −R × ln(1 − EU).' },
        { at: 'ce', wrong: '{e}-SQRT(SUMPRODUCT({p},({a}-{e})^2))', why: 'You took the EMV minus one standard deviation. This does not use R, so it says nothing about how careful this owner is.', fix: 'Expected utility first, then back to money: −R × ln(1 − EU).' },
        { at: 'ce', wrong: '{e}-SUMPRODUCT({p},({a}-{e})^2)/(2*{R})', why: 'You used the quick rule: EMV minus variance divided by 2 × R. With such large differences between the cases it is not exact.', fix: 'Expected utility first, then back to money: −R × ln(1 − EU).' },
        { at: 'ce', wrong: '{e}/2', why: 'You took half of the EMV. This does not use R, so it says nothing about how careful this owner is.', fix: 'Expected utility first, then back to money: −R × ln(1 − EU).' },
        { at: 'ce', wrong: '{e}-{l}', why: 'This is the EMV minus the sure price for the idea.', fix: 'Expected utility first, then back to money: −R × ln(1 − EU).' },
        { at: 'e', wrong: 'AVERAGE({a})', why: 'You took the plain average.', fix: 'Use the probabilities as weights.' },
        { at: 'w', wrong: '{p.3}*{a.3}+{p.2}*{a.2}', why: 'You forgot that you can still sell the idea when the demand is low.', fix: 'In each case take the larger one: launch or sell.' },
        { at: 'v', wrong: '{w}-{l}', why: 'You subtracted the sale price of the idea. But without information the launch is the better choice.', fix: 'Subtract the best EMV without information.' },
        { at: 'e', wrong: '{a.2}', why: 'You took only the profit at medium demand.', fix: 'Multiply all three profits by their probabilities, then add up.' },
        { at: 'w', wrong: '{p.3}*{a.3}', why: 'You counted only the case with high demand.', fix: 'Add all three cases, each with the better choice and its probability.' },
        { at: 'ce', wrong: '{u}', why: 'This is the expected utility. It is not in money yet.', fix: 'Go back to money: −R × ln(1 − EU).' },
        { at: 'v', wrong: '{w}', why: 'This is the EV with perfect information.', fix: 'Subtract the best EMV without information.' },
        { at: 'ce', wrong: '{e}', why: 'This is the EMV. It does not see the risk.', fix: 'Go through utility: EU first, then −R × ln(1 − EU).' },
      ],
    };
  },
};

const price = {
  id: 'case-price-risk', title: 'Case: a new price, and what can go wrong', ch: 'Cases',
  gen(r) {
    const f = firm(r), b = r.step(2, 6, 1), c = r.step(40, 90, 10), P0 = c + r.step(30, 50, 10), st = 10, a = b * (2 * (P0 + 25) - c), P = [0, 1, 2, 3, 4, 5].map((i) => P0 + i * st), Q = P.map((x) => Math.round(a - b * x + (r.next() - 0.5) * b * 26)), N = 10, u = Array.from({ length: N }, () => +(0.03 + 0.94 * r.next()).toFixed(2)), sd = Math.round(b * r.step(8, 14, 1)), best = P0 + 25, fc = Math.round(((best - c) * b * (best - c)) * r.step(0.75, 0.95, 0.05) / 100) * 100;
    const pr = P.map((x, i) => (x - c) * Q[i]), old2 = pr.map((x, i) => [x, i]).sort((x, y) => y[0] - x[0]).map((x) => x[1]), old = old2[0]; old2.splice(0, 1); // for the slips: old prices, best profit first
    return {
      text: `<p>${f} rents out electric scooters. The sheet shows six old prices per day and the rentals per week. One rental is one scooter for one day. Each rental costs ${c}, and the fixed cost is ${n(fc, 0)} a week.</p><p><b>Step 1:</b> fit a straight demand line and find the best price. <b>Step 2:</b> the real demand moves around the line, with a normal error (mean 0, standard deviation ${sd}). Simulate ten weeks at the best price with the given random numbers. (A normal error of 0 means that the week is exactly on the line. Above 0 is a better week, below 0 a worse one.)</p><p>What is the best price? What is the average weekly profit in the simulation? In which share of the weeks does the firm lose money?</p>`,
      how: 'Step 1 is the pricing topic. SLOPE and INTERCEPT give the line, so you know b and a. Best price = (a ÷ b + unit cost) ÷ 2. Step 2 is the simulation topic. Each week gets the demand from the line plus an error from NORM.INV(u, 0, sd), where u is the random number of this week. Then work out the profit of each week.',
      vars: `Unit cost = ${c} · fixed cost = ${n(fc, 0)} · sd of the error = ${sd} · random numbers in the last table`,
      data: [['Unit cost', K('c', c)], ['Fixed cost', K('f', fc)], ['sd of the error', K('sd', sd)], ['Price', 'Rentals'], ...P.map((x, i) => [K(`p.${i + 1}`, x), K(`q.${i + 1}`, Q[i])]), ['Random number'], ...u.map((x, i) => [K(`u.${i + 1}`, x)])],
      along: 'u',
      steps: [
        S('b', 'Rentals lost per 1 DKK (b)', '-SLOPE({q},{p})', 'the slope is negative, because a higher price means fewer rentals. The minus in front turns it into the number of rentals lost. Rentals go first, prices second', 'n2'), S('a', 'Rentals at price 0 (a)', 'INTERCEPT({q},{p})', 'where the line starts', 'n2'), S('ps', 'Best price', '({a}/{b}+{c})/2', 'a ÷ b is the price where nobody rents any more. The best price is the middle between it and the unit cost', 'n2'), S('m', 'Expected rentals at this price', '{a}-{b}*{ps}', 'put the best price into the line: a − b × price', 'n2'),
        B('d', N, 'Simulated rentals', (i) => `{$m}+NORM.INV({u.${i}},0,{$sd})`, 'the line plus the error of this week', 'n2'), B('g', N, 'Profit of the week', (i) => `({$ps}-{$c})*{d.${i}}-{$f}`, 'margin (price minus unit cost) times rentals, minus the fixed cost', 'n2'),
        S('av', 'Average profit', 'AVERAGE({g})', 'over the ten weeks', 'n2'), S('pl', 'Share of weeks with a loss', 'COUNTIF({g},"<0")/COUNT({g})', 'count the weeks with a profit below 0 and divide by the number of weeks', 'pct'),
      ],
      check: (v) => v('b') > 0.5 && v('pl') > 0 && v('pl') < 0.6 && v('ps') > P[0] && v('ps') < P[5] && Math.abs(v('av')) > 50 && [...Array(N)].every((_, i) => Math.abs(v(`g.${i + 1}`)) > 5),
      more: (at, fill) => { // another layout: error of the week, and the margin, in their own cells
        const ks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], R0 = +at['d.1'].slice(1) - 1, col = (f) => Object.fromEntries(ks.map((i) => [`H${R0 + i}`, fill(f(i))]));
        return [{ alt: { ...col((i) => `NORM.INV({u.${i}},0,{$sd})`), ...Object.fromEntries(ks.map((i) => [at[`d.${i}`], fill(`{$m}+H${R0 + i}`)])), H1: fill('{ps}-{c}'), ...Object.fromEntries(ks.map((i) => [at[`g.${i}`], fill(`$H$1*{d.${i}}-{$f}`)])) },
          names: { H1: 'Margin per rental: best price minus unit cost', ...Object.fromEntries(ks.map((i) => [`H${R0 + i}`, `Error of week ${i}: NORM.INV(u, 0, standard deviation)`])) },
          lib: [
            { id: 'H-u', step: `H${R0 + 1}`, over: col((i) => `{u.${i}}*{$sd}`), why: 'You took u times the spread. This error is never negative.', fix: 'Turn u into an error with NORM.INV(u, 0, sd).' },
            { id: 'H-z', step: `H${R0 + 1}`, over: col((i) => `NORM.S.INV({u.${i}})`), why: 'This is the z-value. It counts standard deviations, not rentals.', fix: 'Multiply it by the standard deviation, which NORM.INV(u, 0, sd) does for you.' },
            { id: 'H-half', step: `H${R0 + 1}`, over: col((i) => `({u.${i}}-0.5)*{$sd}`), why: 'You spread the error evenly around 0. A normal error is often small and sometimes large.', fix: 'Use NORM.INV(u, 0, sd).' },
            { id: 'H-var', step: `H${R0 + 1}`, over: col((i) => `NORM.INV({u.${i}},0,{$sd}^2)`), why: 'You squared the standard deviation. NORM.INV needs the standard deviation itself.', fix: 'Use the number from the question as it is.' },
            { id: 'H1-rev', step: 'H1', wrong: fill('{ps}'), why: 'You did not subtract the unit cost.', fix: 'Margin = best price minus unit cost.' },
          ] }];
      },
      answers: [{ label: 'Best price', of: 'ps', kind: 'money' }, { label: 'Average weekly profit', of: 'av', kind: 'money', how: 'For each random number: rentals = expected rentals + NORM.INV(u, 0, sd). Then the profit of the week. Then the average.' }, { label: 'Share of weeks with a loss', of: 'pl', kind: 'pct', how: 'Count the weeks below 0 and divide by ten.' },
        { kind: 'talk', make: (v) => talk('The boss says: “So the best price is safe, right?” What do you answer?', [`The price of about ${s(v('ps'), 0)} is the best on average, but not without risk`, `In the simulation the average week ${v('av') < 0 ? 'loses' : 'earns'} ${s(Math.abs(v('av')), 0)}, and ${p(v('pl'), 0)} of the weeks lose money`, `Ten weeks are too few: run at least 1,000 before you decide. Without the errors, the line gives a profit of ${s((v('ps') - c) * v('m') - fc, 0)}: (best price − unit cost) × expected rentals − fixed cost. The ten weeks came out ${v('av') > (v('ps') - c) * v('m') - fc ? 'higher' : 'lower'} by chance`, 'A weak point: the line comes from only six old prices, and other things may have changed'],
          `It is the best price we can find with our data, about ${s(v('ps'), 0)} DKK, but it is not free of risk. The demand moves from week to week. In my small simulation the average week ${v('av') < 0 ? 'loses' : 'earns'} ${n(Math.abs(v('av')), 0)} DKK, and about ${p(v('pl'), 0)} of the weeks end with a loss. Without the ups and downs, the line gives a profit of ${n((v('ps') - c) * v('m') - fc, 0)} DKK a week, so ten weeks can easily mislead us. I would run at least 1,000 weeks before I trust this share. And the demand line comes from only six old prices, so I would test the new price in one city first.`) }],
      meaning: (v) => { const line = (v('ps') - c) * v('m') - fc; return `The firm should ask about ${n(v('ps'), 0)} per rental. In the ten weeks it ${v('av') < 0 ? 'loses' : 'earns'} ${n(Math.abs(v('av')), 0)} a week on average, ${v('av') < 0 ? 'and' : 'but'} it loses money in ${s(v('pl') * 10, 0)} of the ten weeks. So the best price is not free of risk. Be careful with the average: without any errors, the line gives a profit of ${n(line, 0)}. This is (best price − unit cost) × expected rentals − fixed cost = (${n(v('ps'), 2)} − ${c}) × ${n(v('m'), 2)} − ${n(fc, 0)}. The ten random numbers here were a bit ${v('av') > line ? 'lucky, so the average came out higher' : 'unlucky, so the average came out lower'}. With 1,000 weeks the average would normally be much closer to ${n(line, 0)}.`; },
      slips: [
        { at: 'b', wrong: 'SLOPE({q},{p})', why: 'You kept the minus sign. b is the number of rentals you lose, so it is positive.', fix: 'Put a minus in front: −SLOPE(rentals, prices).' },
        { at: 'b', wrong: '({q.1}-{q.6})/({p.6}-{p.1})', why: 'You used only the first and the last row. The other prices do not count then.', fix: 'Let Excel use all rows: −SLOPE(all rentals, all prices).' },
        { at: 'b', wrong: '-SLOPE({q.1}:{q.5},{p.1}:{p.5})', why: 'Your ranges stop one row too early. The last price is not in the line.', fix: 'Mark all six rows of rentals and prices.' },
        { at: 'b', wrong: 'RSQ({q},{p})', why: 'This is R². It shows how well the line fits, not how many rentals you lose per 1 DKK.', fix: 'Use −SLOPE(rentals, prices).' },
        { at: 'a', wrong: 'INTERCEPT({p},{q})', why: 'You swapped rentals and prices.', fix: 'INTERCEPT(rentals, prices): the units come first.' },
        { at: 'a', wrong: 'INTERCEPT({q.1}:{q.5},{p.1}:{p.5})', why: 'Your ranges stop one row too early. The last price is not in the line.', fix: 'Mark all six rows of rentals and prices.' },
        { at: 'a', wrong: '{q.1}+{b}*{p.1}', why: 'You went back to price 0 from the first row only. This point does not lie exactly on the line.', fix: 'Use INTERCEPT(all rentals, all prices).' },
        { at: 'a', wrong: 'MAX({q})', why: 'This is the highest number of rentals in the data. It was at a real price, not at price 0.', fix: 'Use INTERCEPT(rentals, prices).' },
        { at: 'ps', wrong: `{p.${old + 1}}`, why: 'You took one of the old prices, the one with the highest profit in the table. The best price can lie between the old prices.', fix: 'Use the line: best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: `{p.${old2[0] + 1}}`, why: 'You took one of the old prices with a high profit in the table. The best price can lie between the old prices.', fix: 'Use the line: best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'ps', wrong: '{a}/{b}+{c}/2', why: 'Brackets. Only the unit cost was divided by 2, not the whole sum.', fix: 'Put a ÷ b + cost in brackets and then divide by 2.' },
        { at: 'ps', wrong: '({a}/{b}-{c})/2', why: 'You subtracted the unit cost. A higher cost must give a higher price, not a lower one.', fix: 'Add the unit cost to a ÷ b, then divide by 2.' },
        { at: 'ps', wrong: '({a}/{b}+{c}+{f})/2', why: 'You put the fixed cost into the best price. It is the same at every price, so it does not move the best price.', fix: 'Use only the cost per rental.' },
        { at: 'ps', wrong: '({a}+{c})/2', why: 'You used the rentals at price 0 as if they were a price.', fix: 'Divide a by b first. That gives the highest price.' },
        { at: 'ps', wrong: 'AVERAGE({p})', why: 'This is the average of the old prices. It does not tell which price earns the most.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'm', wrong: '{a}+{b}*{ps}', why: 'You added b × price. A higher price means fewer rentals.', fix: 'Use minus: a − b × price.' },
        { at: 'm', wrong: '{a}-{b}*({ps}-{c})', why: 'You put the margin into the line. Customers react to the price, not to your margin.', fix: 'Multiply b by the whole best price.' },
        { at: 'm', wrong: '{a}-{ps}', why: 'You forgot b. Each 1 DKK takes away b rentals, not one.', fix: 'Rentals = a − b × price.' },
        { at: 'm', wrong: 'AVERAGE({q})', why: 'This is the average of the old rentals. They belong to the old prices.', fix: 'Put the best price into the line: a − b × price.' },
        { at: 'd', wrong: (i) => (i === 1 ? `{$m}+NORM.INV({u.1},0,{$sd})` : `NORM.INV({u.${i}},0,{$sd})`), why: 'From the second week on, the expected rentals are missing. Only the error is left. This happens when the cell moves down as you fill the formula.', fix: 'Lock the cell with the expected rentals with $ signs.' },
        { at: 'd', wrong: (i) => `{$m}+NORM.S.INV({u.${i}})`, why: 'You added the z-value itself. The error must be as wide as the standard deviation in the question.', fix: 'Use NORM.INV(u, 0, sd).' },
        { at: 'd', wrong: (i) => `{$m}-NORM.INV({u.${i}},0,{$sd})`, why: 'You subtracted the error. The task adds it to the line.', fix: 'Expected rentals + NORM.INV(u, 0, sd).' },
        { at: 'd', wrong: (i) => `{$m}+NORM.INV({u.${i}},0,{$sd}^2)`, why: 'You squared the standard deviation. NORM.INV needs the standard deviation itself.', fix: 'Use the number from the question as it is.' },
        { at: 'd', wrong: (i) => `{$m}*(1+NORM.INV({u.${i}},0,{$sd})/100)`, why: 'You used the error as a percentage. It is a number of rentals.', fix: 'Add the error to the expected rentals.' },
        { at: 'd', wrong: (i) => `{$m}*{u.${i}}`, why: 'You multiplied the expected rentals by the random number. Then the rentals are always below the line.', fix: 'Turn u into an error with NORM.INV(u, 0, sd) and add it.' },
        { at: 'd', wrong: (i) => `{$a}+NORM.INV({u.${i}},0,{$sd})`, why: 'You started from the rentals at price 0.', fix: 'Start from the expected rentals at the best price.' },
        { at: 'd', wrong: (i) => `{$m}+{u.${i}}`, why: 'You added the random number itself. It is a chance between 0 and 1, not an error in rentals.', fix: 'Turn it into an error with NORM.INV(u, 0, sd).' },
        { at: 'g', wrong: (i) => `({$ps}-{$c})*{$m}-{$f}+NORM.INV({u.${i}},0,{$sd})`, why: 'You added the error to the profit. But the error counts rentals, not money.', fix: 'Add the error to the rentals first, then multiply by the margin.' },
        { at: 'g', wrong: (i) => `{$ps}*{d.${i}}-{$f}`, why: 'You left out the cost of each rental.', fix: 'Use price minus unit cost as the margin.' },
        { at: 'g', wrong: (i) => `{$ps}*{d.${i}}-{$c}-{$f}`, why: 'You subtracted the unit cost only once. Every rental costs money.', fix: 'Subtract the unit cost from the price before you multiply.' },
        { at: 'g', wrong: (i) => `({$ps}-{$c})*{d.${i}}-{$f}/10`, why: 'You spread the fixed cost over the ten weeks. But it must be paid in every week.', fix: 'Subtract the whole fixed cost in every week.' },
        { at: 'g', wrong: (i) => `({$ps}-{$c})*{d.${i}}+{$f}`, why: 'You added the fixed cost. It is a cost.', fix: 'Subtract it.' },
        { at: 'av', wrong: '({ps}-{c})*{m}-{f}', why: 'This is the profit of an average week from the line. The question asks for the average of the ten simulated weeks.', fix: 'Take the average of the ten weekly profits.' },
        { at: 'av', wrong: 'SUM({g})', why: 'This is the profit of all ten weeks together.', fix: 'Divide by ten, with AVERAGE.' },
        { at: 'av', wrong: 'MEDIAN({g})', why: 'You took the middle value, not the average.', fix: 'Use AVERAGE.' },
        { at: 'av', wrong: 'AVERAGEIF({g},">0")', why: 'You averaged only the weeks with a profit. The weeks with a loss count too.', fix: 'Use AVERAGE over all ten weeks.' },
        { at: 'av', wrong: 'AVERAGE({d})', why: 'This is the average number of rentals, not money.', fix: 'Take the average of the profits.' },
        { at: 'pl', wrong: 'COUNTIF({g},"<"&{av})/COUNT({g})', why: 'You counted the weeks below the average profit. A week can be below the average and still earn money.', fix: 'Count the weeks with a profit below 0.' },
        { at: 'pl', wrong: 'COUNTIF({g},">0")/COUNT({g})', why: 'This is the share of weeks with a profit.', fix: 'Count the weeks below 0.' },
        { at: 'pl', wrong: 'COUNTIF({d},"<"&{m})/COUNT({d})', why: 'You counted the weeks with fewer rentals than expected. Such a week can still earn money.', fix: 'Count the weeks with a profit below 0.' },
        { at: 'pl', wrong: 'NORM.DIST({f}/({ps}-{c}),{m},{sd},TRUE)', why: 'You worked out the chance with the normal distribution. The question asks for the share in the ten simulated weeks.', fix: 'Count the weeks with a profit below 0 and divide by ten.' },
        { at: 'b', wrong: '-SLOPE({p},{q})', why: 'You swapped rentals and prices.', fix: 'SLOPE(rentals, prices): the units come first.' },
        { at: 'ps', wrong: '{a}/{b}/2', why: 'You left out the unit cost.', fix: 'Best price = (a ÷ b + cost) ÷ 2.' },
        { at: 'g', wrong: (i) => `({$ps}-{$c})*{d.${i}}`, why: 'You forgot the fixed cost.', fix: 'Subtract it in every week.' },
        { at: 'd', wrong: (i) => `{$m}+{u.${i}}*{$sd}`, why: 'You added u times the spread. This error is never negative.', fix: 'Turn u into an error with NORM.INV(u, 0, sd).' },
        { at: 'pl', wrong: 'COUNTIF({g},"<0")', why: 'You counted the weeks, but did not turn it into a share.', fix: 'Divide by the number of weeks.' },
        { at: 'ps', wrong: '{a}/{b}', why: 'At this price nobody rents any more.', fix: 'Take the middle between this price and the unit cost.' },
        { at: 'd', wrong: (i) => `NORM.INV({u.${i}},0,{$sd})`, why: 'This is only the error of the week.', fix: 'Add it to the expected rentals.' },
        { at: 'd', wrong: (i) => `{$m}`, why: 'Every week has the same rentals. The error of the week is missing.', fix: 'Add NORM.INV(u, 0, sd).' },
        { at: 'g', wrong: (i) => `{$ps}*{d.${i}}`, why: 'This is the revenue. Both costs are missing.', fix: 'Use price minus unit cost, times rentals, minus the fixed cost.' },
      ],
    };
  },
};

// for the solver traps: one product first (dir 1: the higher profit per piece), then the other one with what is left
const two = (v, dir) => { const x = [0, 0], left = [1, 2, 3].map((i) => v(`l.${i}`)); [1, 2].sort((a, b) => dir * (v(`c.${b}`) - v(`c.${a}`))).forEach((j) => { const q = Math.max(0, Math.min(...left.map((t, i) => t / v(`${'opq'[i]}.${j}`)))); x[j - 1] = q; left.forEach((_, i) => { left[i] -= q * v(`${'opq'[i]}.${j}`); }); }); return x; };
const plan = {
  id: 'case-capacity', title: 'Case: should we buy more hours?', ch: 'Cases',
  gen(r) {
    let c, a, b, q, k = -1, z = -1, t = 0; const nm = r.shuffle(['Chairs', 'Tables', 'Shelves', 'Beds']).slice(0, 2), Rs = ['Sawing hours', 'Paint hours', 'Packing hours'];
    do { c = [r.step(80, 300, 10), r.step(80, 300, 10)]; a = [0, 1, 2].map(() => [r.int(1, 6), r.int(1, 6)]); b = [0, 1, 2].map(() => r.step(120, 400, 20)); q = lp({ c, rows: a.map((x, i) => ({ a: x, op: '<=', b: b[i] })) }); k = -1;
      if (q.status !== 'optimal' || !q.report || q.report.other || q.report.degenerate || q.x.some((x) => x < 5)) continue;
      z = q.report.cons.findIndex((x) => Math.abs(x.shadow) < 1e-9); k = q.report.cons.findIndex((x) => x.shadow > 3 && x.inc > 12); if (z < 0) k = -1;
    } while (k < 0 && ++t < 5000);
    const f = firm(r), sh = +q.report.cons[k].shadow.toFixed(4), cost = Math.max(2, Math.round(sh * r.pick([0.5, 0.7, 1.3, 1.6]))), extra = Math.max(5, Math.min(40, Math.floor((q.report.cons[k].inc * 0.8) / 5) * 5)), yes = sh > cost;
    const o2 = q.report.cons.findIndex((x, i) => i !== k && Math.abs(x.shadow) > 1e-6), s2 = o2 >= 0 ? +q.report.cons[o2].shadow.toFixed(4) : 0, qs = lp({ c: [c[1], c[0]], rows: a.map((x, i) => ({ a: x, op: '<=', b: b[i] })) }), swp = qs.report ? +qs.report.cons[k].shadow.toFixed(4) : 0; // for the slips: another row of the report, and swapped profits
    return {
      text: `<p>${f} makes ${nm[0].toLowerCase()} and ${nm[1].toLowerCase()}. It can sell everything. (Half-finished pieces are finished the week after, so parts are fine.)</p>${table(['Per piece', ...nm, 'Hours per week'], [['Profit', ...c, ''], ...a.map((x, i) => [Rs[i], ...x, b[i]])])}<p>A temp agency offers <b>${extra} extra ${Rs[k].toLowerCase()}</b> a week for ${cost} DKK per hour on top of the normal cost. (The normal cost of an hour is already taken off in the profit per piece. So only the ${cost} DKK are new.)</p><p>Find the best plan with Solver. Look at the sensitivity report: what is the shadow price of ${Rs[k].toLowerCase()} (the extra profit from one more hour)? How much does the weekly profit change if the firm takes the offer? Should it take the offer?</p>`,
      how: 'Solve the plan first. Open the sensitivity report in the Solver window. The shadow price says what one more hour brings. Compare it with what the hour costs. Then multiply by the number of hours.',
      vars: `Profit ${c.join(', ')} · hours ${b.join(', ')} · offer: ${extra} ${Rs[k].toLowerCase()} for ${cost} each`,
      data: [['', ...nm, 'Hours per week'], ['Make', K('x.1', 0), K('x.2', 0)], ['Profit per piece', K('c.1', c[0]), K('c.2', c[1])], ...a.map((x, i) => [Rs[i], K(`${'opq'[i]}.1`, x[0]), K(`${'opq'[i]}.2`, x[1]), K(`l.${i + 1}`, b[i])]), ['Extra hours', K('e', extra)], ['Price per extra hour', K('w', cost)]],
      along: 'l',
      steps: [S('z', 'Total profit', 'SUMPRODUCT({x},{c})', 'pieces times profit per piece, added. This is the cell that Solver makes as large as possible', 'n2'), B('u', 3, 'Used', (i) => `SUMPRODUCT({$x},{${'opq'[i - 1]}})`, 'the hours that the plan needs. They must not be above the hours per week', 'n2'), S('sh', `Shadow price of ${Rs[k].toLowerCase()}`, String(sh), 'read this number from the sensitivity report in the Solver window (column “Shadow price”) and type it in', 'n2'), S('d', 'Change of the weekly profit', '({sh}-{w})*{e}', 'what an hour brings, minus what it costs, times the hours', 'n2')],
      solver: { traps: [
        { plan: (v) => two(v, 1), why: 'You made as many pieces as possible of the product with the higher profit per piece. But this product also uses a lot of the scarce hours, so a mix earns more.', fix: 'Let Solver change both amounts at the same time.' },
        { plan: (v) => two(v, -1), why: 'You made as many pieces as possible of the product with the lower profit and used only the rest for the other one. That is not the best mix.', fix: 'Let Solver change both amounts at the same time.' },
      ], goal: 'z', vars: 'x', names: nm, rules: [{ l: '{u}', op: '<=', r: '{l}', name: Rs, unit: 'hours' }] },
      answers: [...nm.map((x, i) => ({ label: x, of: `x.${i + 1}` })), { label: `Shadow price of ${Rs[k].toLowerCase()}`, of: 'sh', how: 'In the Solver window, open the sensitivity report after you have solved. Find the row of this resource and the column “Shadow price”.' }, { label: 'Change of the weekly profit with the offer', of: 'd', kind: 'money', how: `(Shadow price − ${cost}) × ${extra}. It can be negative.` },
        { kind: 'talk', make: (v) => talk('Tell the boss if the firm should take the offer, and why.', [yes ? 'Yes, take the offer' : 'No, do not take the offer', `One more hour brings ${s(sh, 2)} and costs ${cost} extra`, `The profit changes by ${s(v('d'), 0)} a week`, `This holds only up to ${s(q.report.cons[k].inc, 0)} extra hours, and more ${Rs[z].toLowerCase()} would not help at all`],
          `${yes ? 'Yes, take it' : 'No, I would not take it'}. ${Rs[k]} limit our plan. One more hour brings ${s(sh, 2)} DKK, and the agency wants ${cost} DKK. With ${extra} hours the profit ${yes ? 'goes up' : 'goes down'} by about ${n(Math.abs(v('d')), 0)} DKK a week. My number holds for up to ${s(q.report.cons[k].inc, 0)} extra hours. More ${Rs[z].toLowerCase()} would not help, because we do not use all we have.`) }],
      meaning: (v) => `One more hour brings ${s(sh, 2)} DKK and costs ${cost} DKK extra. So the firm should ${yes ? `take the offer: the profit goes up by about ${n(v('d'), 0)}` : `not take the offer: the profit would go down by about ${n(-v('d'), 0)}`} DKK a week. The shadow price is only right up to the number in the column “Allowable increase” of the same row. Here it is ${s(q.report.cons[k].inc, 0)} hours, and the offer is ${extra} hours, so it is fine. ${Rs[z]} have a shadow price of 0, because the plan does not use all of them. You can check the shadow price: change the ${Rs[k].toLowerCase()} from ${b[k]} to ${b[k] + 1} and solve again. The total profit rises by ${s(sh, 2)}.`,
      slips: [
        { at: 'z', wrong: 'SUM({x})*AVERAGE({c})', why: 'You multiplied all pieces by an average profit. The products do not earn the same.', fix: 'Multiply each amount by its own profit, then add up.' },
        { at: 'z', wrong: 'SUM({x})*SUM({c})', why: 'You added the amounts, added the profits, and multiplied the two sums.', fix: 'Multiply each amount by its own profit first, then add up.' },
        { at: 'z', wrong: '{x.1}*{c.2}+{x.2}*{c.1}', why: 'You crossed the products: each amount is multiplied by the profit of the other product.', fix: 'Keep amount and profit in the same column.' },
        { at: 'u', wrong: (i) => `SUM({$x})*AVERAGE({${'opq'[i - 1]}})`, why: 'You multiplied all pieces by the average hours. The products do not need the same time.', fix: 'Multiply each amount by its own hours, then add up.' },
        { at: 'u', wrong: (i) => `{x.1}*{${'opq'[i - 1]}.2}+{x.2}*{${'opq'[i - 1]}.1}`, why: 'You crossed the products: each amount is multiplied by the hours of the other product.', fix: 'Keep amount and hours in the same column.' },
        { at: 'u', wrong: (i) => `SUMPRODUCT({$x},{c})`, why: 'You multiplied the plan by the profits. That is money, not hours.', fix: 'Use the hours in the row of this resource.' },
        { at: 'sh', wrong: `{z}/{l.${k + 1}}`, why: 'You divided the whole profit by all hours of this resource. That is the average profit per hour, not what one more hour brings.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'sh', wrong: `{z}/({l.${k + 1}}+{e})`, why: 'You divided the whole profit by all hours. That is the average profit per hour, not what one more hour brings.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'sh', wrong: '{z}/SUM({l})', why: 'You divided the whole profit by the hours of all three resources. That is an average, not what one more hour brings.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'sh', wrong: '{z}/SUM({x})', why: 'You divided the profit by the number of pieces. That is the average profit per piece, not the value of one more hour.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'sh', wrong: `{c.1}/{${'opq'[k]}.1}`, why: 'You divided the profit of the first product by its hours. But one more hour changes the amounts of both products.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'sh', wrong: `{c.2}/{${'opq'[k]}.2}`, why: 'You divided the profit of the second product by its hours. But one more hour changes the amounts of both products.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'sh', wrong: `${(sh * extra).toFixed(4)}`, why: 'This is the value of all extra hours together. The shadow price is the value of one hour.', fix: 'Read the number from the report as it stands. Multiply by the hours in the next step.' },
        { at: 'sh', wrong: `-${sh}`, why: 'You put a minus in front. More hours of a scarce resource raise the profit.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'sh', wrong: `${s2}`, why: 'You read the shadow price in the row of another resource.', fix: 'Find the row of the resource that the agency offers.' },
        { at: 'sh', wrong: `${swp}`, why: 'You got the shadow price of a model where the two profits have changed places.', fix: 'Put each profit under its own product, solve again, and open the report again.' },
        { at: 'd', wrong: '({w}-{sh})*{e}', why: 'You took the cost minus the value. Then a good offer gets a minus sign.', fix: 'Shadow price minus price per hour, times the extra hours.' },
        { at: 'd', wrong: `({sh}-{w})*({l.${k + 1}}+{e})`, why: 'You multiplied by all hours, old and new. The offer changes only the extra hours.', fix: 'Multiply by the extra hours only.' },
        { at: 'd', wrong: `({sh}-{w})*{l.${k + 1}}`, why: 'You multiplied by the hours the firm already has. The offer changes only the extra hours.', fix: 'Multiply by the extra hours only.' },
        { at: 'd', wrong: `{sh}*{e}-{w}*({l.${k + 1}}+{e})`, why: 'You paid the extra price for all hours, old and new. It is only paid for the extra ones.', fix: 'Multiply shadow price minus price by the extra hours.' },
        { at: 'd', wrong: '{sh}*{e}-{w}', why: 'You subtracted the price of only one hour. Each extra hour costs this much.', fix: 'Subtract the price from the shadow price first, then multiply by the hours.' },
        { at: 'd', wrong: '({sh}+{w})*{e}', why: 'You added the price of the hours. The firm has to pay it.', fix: 'Subtract it from the shadow price.' },
        { at: 'd', wrong: '{z}+({sh}-{w})*{e}', why: 'This is the new total profit. The question asks only for the change.', fix: 'Leave the old profit out.' },
        { at: 'd', wrong: '{z}+{sh}*{e}', why: 'This is the new total profit without the price of the hours. The question asks for the change.', fix: 'Shadow price minus price per hour, times the extra hours.' },
        { at: 'd', wrong: '-{w}*{e}', why: 'You counted only what the hours cost. They also bring profit.', fix: 'Shadow price minus price per hour, times the extra hours.' },
        { at: 'd', wrong: '{sh}*{e}', why: 'You forgot that the extra hours cost money.', fix: 'Subtract the price of an hour from the shadow price first.' },
        { at: 'sh', wrong: '0', why: 'You said that one more hour is worth nothing. That is only right for a resource with hours left over, and in the best plan this one is used up.', fix: 'Solve the model in the Solver window, open the sensitivity report, and read the shadow price in the row of this resource.' },
        { at: 'd', wrong: '{w}*{e}', why: 'This is what the extra hours cost.', fix: 'Shadow price minus price per hour, times the extra hours.' },
        { at: 'd', wrong: '{sh}-{w}', why: 'This is the change for one hour only.', fix: 'Multiply by the number of extra hours.' },
      ],
    };
  },
};

const talks = [
  ['Your report uses the EMV. The examiner says: “But nobody ever earns the average.” What do you say?', ['The EMV is the average over many similar decisions', 'For small or repeated decisions it is a good guide', 'For one large decision you must also show the risk', 'Tools for that: P(loss), certainty equivalent, simulation'], 'That is true, one single launch will not give the average. The EMV tells us which choice is best if we make many decisions like this. For a large one-time decision I also show the chance of a loss and the certainty equivalent, so the owner can see if the risk is worth it.'],
  ['Why did you use a simulation and not just one calculation with average values?', ['Average inputs do not always give the average result', 'Example: a capacity limit cuts off the good days', 'A simulation shows the spread and the chance of a loss', 'It needs good guesses for the distributions'], 'With average inputs I get only one number, and it can even be the wrong average. When there is a limit, such as a full kitchen, the good days are cut off but the bad days are not. The simulation gives me the whole picture: the average, the spread and the chance of a loss. The price is that I had to choose distributions, and I tested other ones.'],
  ['What is a shadow price? Explain it to somebody who has never heard of Solver.', ['What one more unit of a limited resource is worth', 'It is zero if some of the resource is left over', 'It is the highest extra price to pay for one more unit', 'It only holds inside a range'], 'Imagine our machine runs all day and we could rent one more hour. The shadow price tells how much more profit that hour would bring. So it is the most we should pay extra for it. If the machine already stands still sometimes, one more hour is worth nothing. And the number holds only for a limited number of extra hours.'],
  ['Which assumption in your model are you least sure about? What did you do about it?', ['Name one concrete assumption, not “all of them”', 'Say why it is uncertain', 'Show what happens to the advice when it changes', 'Say how the firm could learn more'], 'I am least sure about the probability of a strong market, because it is the guess of one manager. My guess is 50%. I tried all values from 30% to 60%. Above about 38% the advice is the same: launch. Below 38% we should not launch. A small test market would tell us more before we spend the money.'],
  ['Why is information worth nothing if you would launch anyway?', ['Information has value only if it can change the decision', 'If every result leads to the same action, you gain nothing', 'The value comes from avoiding a wrong decision', 'EVPI is the upper limit'], 'A study helps only when one of its answers would make me act differently. If I launch after good news and also after bad news, I end up in the same place, only with less money. The value of a study is the loss it helps me avoid.'],
  ['Your fitted demand line has an R² of 0.6. Is the model good enough?', ['The price explains 60% of the movement in sales', 'The rest comes from other things: season, ads, luck', 'It depends on the use: check how much the best price moves if customers react a bit more or a bit less to the price', 'Do not use the line far outside the tested prices'], 'The price explains 60% of the ups and downs. The rest comes from other things, such as the season. For our decision that can be enough: I tried a slightly flatter and a slightly steeper line through the middle of our data, and looked at how much the best price moved. If it moves only a little, the line is good enough. But I would not trust the line for prices far away from the ones we have tested.'],
  ['Why did you not just round the Solver result to whole numbers?', ['A rounded plan can break a rule', 'Or it can miss a better whole-number plan', 'Solver has a whole-number constraint', 'For large numbers, rounding is often fine'], 'Rounding is risky with small numbers. If Solver says 3.4 trucks, 3 may be too few and 4 may cost more than another plan. I added the whole-number rule, so Solver compares only real plans. For 3,400 boxes I would simply round.'],
  ['When does a bundle earn more than separate prices?', ['When customers like different things', 'Then the total values are more alike than the single values', 'When one more unit costs little', 'Check it with the reservation prices of each group'], 'A bundle works when one group loves product A and another group loves product B. Then all groups value the package about the same, and one price fits them all. It also helps if one more unit costs almost nothing, as with software. If everybody loves the same product, the bundle brings little.'],
  ['The Bass model gave a market of 500,000 buyers. How sure are you?', ['Before the peak, m is very uncertain', 'Different values of m fit the early data almost as well', 'Show a low, a middle and a high case', 'Update the model every time new sales come in'], 'Not very sure. We have only a few years of sales, and before the peak a small and a large market look almost the same. That is why my report has three cases. The plan for next year is nearly the same in all of them, but the factory decision is not. I would fit the model again as soon as we have new sales.'],
  ['How can you be sure that Solver found the best solution?', ['Linear model with Simplex: it is the best for sure', 'Curved model with GRG: it can stop at a local top (a small hill, while a higher one is somewhere else)', 'Start from different numbers and compare', 'Evolutionary (for formulas with jumps, such as IF): good plans, but no promise'], 'It depends on the model. For a linear model, Simplex always finds the best plan. For my pricing model I used GRG, which can stop on a small hill although there is a higher one somewhere else. So I started it from five different prices, and it always came back to the same answer. With Evolutionary there is no promise, only a very good plan.'],
  ['A shop orders T-shirts only once. A shirt costs 40, sells for 100, and a leftover brings 20. Why should the shop order more than the average demand?', ['One too few costs 100 − 40 = 60. One too many costs only 40 − 20 = 20', 'The critical ratio is 60 ÷ (60 + 20) = 75%, so above 50%', 'So you accept some leftovers to avoid empty shelves', 'With a low margin it would be the other way round'], 'Because running out hurts more than a leftover. If we miss a sale, we lose the margin: 100 − 40 = 60. A leftover costs us only what we paid minus the low price we get for it later: 40 − 20 = 20. So the critical ratio is 60 ÷ 80 = 75%. We want to have enough shirts with a chance of 75%, and for that we order more than the average. With a small margin we would order less than the average.'],
];

// hint 1 of every oral question: how to begin
const START = [
  'Begin by agreeing: the average is not what one try gives. Then say what the EMV is good for, and what else you show.',
  'Say what a single calculation with averages cannot show. Then give one example where it goes wrong.',
  'Begin with an everyday picture, such as renting a machine for one more hour. Then say when the number is 0.',
  'Name one guess in the model. Say why it is only a guess, what you tried, and when the advice would change.',
  'Think of a study with two possible answers. What do you do after each answer? What if it is the same thing?',
  'Say what R² measures. Then say what the rest of the movement comes from, and if the advice still holds.',
  'Think of a plan with 3.4 trucks. What can go wrong with 3, and what with 4?',
  'Think of two groups of customers: one loves product A, the other loves product B. What do they pay for both?',
  'Begin with how sure you are. Then say why early sales tell little about m, and how you handle that.',
  'The answer depends on the Solver method. Take the three methods one by one: Simplex LP, GRG, Evolutionary.',
  'Compare two costs: one piece too few and one piece too many. Which one is larger here?',
];
const talker = oral('oral-trainer', 'Oral exam trainer', talks);
const trainer = { ...talker, gen(r) { const x = talker.gen(r); return { ...x, answers: x.answers.map((a) => ({ ...a, hints: [START[talks.findIndex((q) => q[0] === a.label)], ...a.hints.slice(1)] })) }; } };

const bank = [
  ['“We can choose five of twelve shops to renovate, with one budget.” Which model?', [['Solver with 0/1 cells', 'Yes or no for every shop, and a budget rule.'], ['Newsvendor', 'This is about ordering once under uncertain demand.'], ['Bass model', 'This is about how a new product spreads.'], ['Decision tree', 'A tree with all combinations would be huge.']]],
  ['“We order summer dresses in January and cannot order again.” Which model?', [['Newsvendor', 'One order, uncertain demand, leftovers.'], ['EOQ', 'EOQ is for goods you order again and again.'], ['Linear program', 'There is no list of limited resources here.'], ['Bass model', 'The dresses are not a new kind of product.']]],
  ['“Is it worth paying 80,000 for a test kitchen before we decide?” Which model?', [['EVSI, with Bayes', 'The value of an imperfect test, compared with its price.'], ['EOQ', 'This is about order sizes.'], ['Price skimming', 'This is about prices over time.'], ['Shadow price', 'This is about limited resources.']]],
  ['“How likely is it that the project loses money, when four inputs are uncertain?” Which model?', [['Monte Carlo simulation', 'Draw all inputs many times and count the losses.'], ['Goal Seek', 'It finds one input for one target.'], ['EMV of the average case', 'One number cannot show a chance.'], ['Simplex LP', 'It cannot handle uncertain inputs.']]],
  ['“Which prices for the phone and the tablet, if they compete?” Which tool?', [['Solver with GRG Nonlinear', 'Price times units makes a smooth curve.'], ['Solver with Simplex LP', 'The profit is not a straight line.'], ['A data table with one input', 'There are two prices to choose together.'], ['NORM.INV', 'This gives a value of the bell curve.']]],
  ['Where does the advice stand in a good report?', [['At the start', 'The reader wants to know what to do. The proof follows.'], ['At the end, after all formulas', 'Many readers never get that far.'], ['In the appendix (extra pages at the very end)', 'The appendix is for details.'], ['Nowhere, the numbers speak', 'Numbers need a voice.']]],
  ['What is a sensitivity analysis in a report?', [['Showing if the advice changes when an input changes', 'It tells the reader which guess matters most.'], ['Checking the spelling', 'Also useful, but no.'], ['A list of all formulas', 'This belongs in the appendix, the extra pages at the very end.'], ['Asking people how they feel about the plan', 'The word sounds like it, but it is about inputs.']]],
  ['In the oral exam you find a mistake in your own report. What do you do?', [['Say it, explain the effect, and how you would fix it', 'This shows that you understand your model.'], ['Hope that nobody sees it', 'They have read your report.'], ['Say that Excel did it', 'You built the model.'], ['Change the subject', 'You lose the chance to show what you know.']]],
];

export default topic(12, 'Exam training: whole cases and the oral exam', 'Three cases · choose the model · explain it', recap, [launch, price, plan, trainer, quiz('quiz-which-model', 'Which model fits?', bank, 5)]);
