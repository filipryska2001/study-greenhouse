// Topic 5: Monte Carlo simulation. The random numbers are given, so everybody gets the same result.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, pick, quiz, topic, chart, firm } from '../kit.js';

const bell = Array.from({ length: 61 }, (_, i) => { const x = -300 + i * 20; return [x, Math.exp(-(((x - 260) / 230) ** 2) / 2)]; });
const recap = `
<h3>What is a simulation?</h3>
<div class="formulas">
  <div>Some inputs are uncertain: demand, prices, costs. In a <b>Monte Carlo simulation</b> you let Excel draw random values for them, work out the profit, and do this many times. Then you see the whole picture: the average, the spread and the chance of a loss.</div>
</div>
${chart({ series: [{ pts: bell, c: 'sage' }], area: [...bell.filter((q) => q[0] <= 0), [0, 0], [-300, 0]], marks: [[0, Math.exp(-((260 / 230) ** 2) / 2), 'left of 0 = loss', -10, -6, 'end'], [260, 1, 'average', 0, 22, 'middle']], x: 'profit', y: 'how often' })}
<h3>The three parts</h3>
<div class="formulas">
  <div><b>1. Input:</b> turn a random number into a value.<br><b>2. Model:</b> work out the profit with normal formulas, one row for each run.<br><b>3. Output:</b> describe the results of all runs.</div>
</div>
<h3>From a random number to a value</h3>
<div class="formulas">
  <div><code>=RAND()</code> gives a number between 0 and 1. All values are equally likely. Call it u.</div>
  <div class="fx">Between a and b, all equally likely: = a + (b − a) × u</div>
  <div class="fx">Normal (bell curve): =NORM.INV(u, mean, sd)</div>
  <div class="fx">A list with probabilities: compare u with the <b>added-up</b> probabilities</div>
  <div>Example for a list: 100 units (30%), 200 units (50%), 300 units (20%). u below 0.30 gives 100. From 0.30 to below 0.80 gives 200. From 0.80 gives 300. In Excel: <code>=IF(u&lt;0.3,100,IF(u&lt;0.8,200,300))</code>.</div>
</div>
<h3>What to report</h3>
${table(['Question', 'Excel'], [['What do we earn on average?', '=AVERAGE(results)'], ['How much does it vary?', '=STDEV.S(results)'], ['How likely is a loss?', '=COUNTIF(results,"&lt;0")/COUNT(results)'], ['How bad is a really bad case?', '=PERCENTILE.INC(results,0.05)']])}
<h3>How sure is the average?</h3>
<div class="formulas">
  <div class="fx">95% confidence interval = average ± 1.96 × s ÷ √n</div>
  <div class="fx">Runs needed for a margin of E: n = (1.96 × s ÷ E)²</div>
  <div>To make the margin half as wide, you need <b>four times</b> as many runs.</div>
</div>
<h3>The flaw of averages</h3>
<div class="formulas"><div>Putting the average demand into the model does <b>not</b> give the average profit when there is a limit, such as a full warehouse. On good days you cannot sell more than you have. On bad days you still lose.</div></div>
<p class="tip">Here the random numbers are given in the task, so that everybody gets the same answer. In your own model, use =RAND() and press F9 to draw new numbers.</p>`;

const U = (r) => +(0.02 + r.next() * 0.96).toFixed(2);

const draw = {
  id: 'random-inputs', title: 'Turn random numbers into inputs', ch: 'Inputs',
  gen(r) {
    const f = firm(r), a = r.step(20, 60, 5), b = a + r.step(10, 40, 5), mu = r.step(400, 1200, 50), sd = r.step(50, 150, 10), q1 = r.step(0.2, 0.4, 0.05), q2 = r.step(0.3, 0.45, 0.05), d = [r.step(5, 8, 1) * 1000, r.step(9, 12, 1) * 1000, r.step(13, 18, 1) * 1000], u = [U(r), U(r), U(r)], c2 = +(q1 + q2).toFixed(2);
    return {
      text: `<p>${f} builds a simulation with three uncertain inputs. For the first run, the random numbers are given:</p>${table(['Input', 'What we know', 'Random number'], [['Cost per unit', `between ${a} and ${b}, all equally likely`, u[0]], ['Weekly demand', `normal, mean ${n(mu, 0)}, standard deviation ${sd}`, u[1]], ['Repair bill', `${n(d[0], 0)} (${ps(q1)}), ${n(d[1], 0)} (${ps(q2)}) or ${n(d[2], 0)} (${ps(+(1 - c2).toFixed(2))})`, u[2]]])}<p>Which value does each input get in this run?</p>`,
      how: 'Each kind of input has its own rule. Equally likely values: start at the lowest and go u of the way up. Normal: use NORM.INV. A list: add up the probabilities and see where u falls.',
      vars: `u for cost = ${u[0]} · u for demand = ${u[1]} · u for repair = ${u[2]} · added-up probabilities: ${q1}, ${c2}, 1`,
      data: [['Lowest cost', K('a', a)], ['Highest cost', K('b', b)], ['Mean demand', K('m', mu)], ['Standard deviation', K('sd', sd)], ['Repair bill', K('d.1', d[0]), K('d.2', d[1]), K('d.3', d[2])], ['Probability', K('q.1', q1), K('q.2', q2), K('q.3', +(1 - c2).toFixed(2))], ['u for cost', K('u1', u[0])], ['u for demand', K('u2', u[1])], ['u for repair', K('u3', u[2])]],
      steps: [
        S('x', 'Cost per unit', '{a}+({b}-{a})*{u1}', 'start at the lowest, go u of the way up', 'n2'),
        S('y', 'Weekly demand', 'NORM.INV({u2},{m},{sd})', 'the value with u of the bell curve to its left', 'n2'),
        S('c', 'First two probabilities added', '{q.1}+{q.2}', 'the second border', 'num'),
        S('z', 'Repair bill', 'IF({u3}<{q.1},{d.1},IF({u3}<{c},{d.2},{d.3}))', 'below the first border, below the second, or above', 'int'),
      ],
      check: (v) => Math.abs(u[2] - q1) > 0.011 && Math.abs(u[2] - c2) > 0.011 && Math.abs(u[1] - 0.5) > 0.04 && Math.abs(u[0] - 0.5) > 0.03,
      answers: [{ label: 'Cost per unit', of: 'x', kind: 'money' }, { label: 'Weekly demand', of: 'y', how: 'Use NORM.INV with three things inside: the random number, the mean, the standard deviation.' }, { label: 'Repair bill', of: 'z', how: `Add up the probabilities: ${q1}, then ${c2}, then 1. Find the first border that is above ${u[2]}.` }],
      slips: [
        { at: 'x', wrong: '{b}*{u1}', why: 'This starts at 0, not at the lowest cost.', fix: 'Start at the lowest value and add u times the distance: lowest + (highest − lowest) × u.' },
        { at: 'x', wrong: '{b}-({b}-{a})*{u1}', why: 'You went down from the top.', fix: 'The usual rule goes up from the lowest value. Everybody then gets the same number.' },
        { at: 'y', wrong: '{m}+{sd}*{u2}', why: 'You added u standard deviations to the mean. This can never give a demand below the mean.', fix: 'Use =NORM.INV(u, mean, sd).' },
        { at: 'y', wrong: '{m}*{u2}', why: 'You multiplied the mean by the random number.', fix: 'Use =NORM.INV(u, mean, sd).' },
        { at: 'z', wrong: 'SUMPRODUCT({q},{d})', why: 'This is the average repair bill.', fix: 'One run needs one bill. Compare u with the added-up probabilities.' },
      ],
      meaning: `A random number below 0.5 gives a value below the middle, and a number above 0.5 gives a value above it. In the next run, new random numbers give new values.`,
    };
  },
};

const runs = {
  id: 'simulate-profit', title: 'Simulate the profit in ten runs', ch: 'The model',
  gen(r) {
    const f = firm(r), pr = r.step(120, 240, 10), mu = r.step(200, 500, 20), sd = Math.round(mu * r.step(0.15, 0.3, 0.05) / 5) * 5, a = r.step(40, 70, 5), b = a + r.step(15, 35, 5), fc = Math.round((pr - (a + b) / 2) * mu * r.step(0.7, 0.95, 0.05) / 500) * 500, N = 10;
    const u = Array.from({ length: N }, () => U(r)), w = Array.from({ length: N }, () => U(r));
    return {
      text: `<p>${f} wants to run a pop-up shop for one month. The price is ${pr} per item and the rent is ${n(fc, 0)}. Two things are uncertain:</p><ul><li><b>Demand</b> is normal with mean ${mu} and standard deviation ${sd}.</li><li><b>Cost per item</b> is between ${a} and ${b}, all values equally likely.</li></ul><p>The sheet has random numbers for ten runs: column A for demand, column B for cost. Do not round the demand. Work out the profit in every run. What is the profit in run 1, the average profit, and the share of runs with a loss?</p>`,
      how: 'Make one row for each run with three new columns: demand, cost per item, profit. When row 1 is right, fill it down. Then describe the ten profits.',
      vars: `Price = ${pr} · rent = ${n(fc, 0)} · demand: mean ${mu}, sd ${sd} · cost: ${a} to ${b}`,
      data: [['Price', K('p', pr)], ['Rent', K('f', fc)], ['Mean demand', K('m', mu)], ['Standard deviation', K('sd', sd)], ['Lowest cost', K('a', a)], ['Highest cost', K('b', b)], ['u for demand', 'u for cost'], ...u.map((x, i) => [K(`u.${i + 1}`, x), K(`w.${i + 1}`, w[i])])],
      along: 'u',
      steps: [
        B('d', N, 'Demand', (i) => `NORM.INV({u.${i}},{$m},{$sd})`, 'the random number turned into a demand', 'n2'),
        B('c', N, 'Cost per item', (i) => `{$a}+({$b}-{$a})*{w.${i}}`, 'the random number turned into a cost', 'n2'),
        B('g', N, 'Profit', (i) => `({$p}-{c.${i}})*{d.${i}}-{$f}`, 'margin times demand, minus the rent', 'n2'),
        S('av', 'Average profit', 'AVERAGE({g})', 'the mean of the ten runs', 'n2'),
        S('pl', 'Share of runs with a loss', 'COUNTIF({g},"<0")/COUNT({g})', 'count the negative profits', 'pct'),
      ],
      check: (v) => v('pl') > 0.05 && v('pl') < 0.6 && Math.abs(v('av')) > 100,
      answers: [{ label: 'Profit in run 1', of: 'g.1', kind: 'money' }, { label: 'Average profit', of: 'av', kind: 'money', how: 'Fill your three columns down to the last run. Then take the AVERAGE of the profits.' }, { label: 'Share of runs with a loss', of: 'pl', kind: 'pct', how: 'Count the runs with a profit below 0 and divide by the number of runs. COUNTIF can count for you.' }],
      slips: [
        { at: 'g', wrong: (i) => `({$p}-{c.${i}})*{d.${i}}`, why: 'You forgot the rent.', fix: 'Subtract the rent in every run.' },
        { at: 'g', wrong: (i) => `({$p}-{c.${i}})*{$m}-{$f}`, why: 'You used the mean demand in every run.', fix: 'Use the simulated demand of each row.' },
        { at: 'd', wrong: (i) => `NORM.INV({w.${i}},{$m},{$sd})`, why: 'You used the random numbers for cost to get the demand.', fix: 'Column A is for demand and column B is for cost.' },
        { at: 'c', wrong: (i) => `{$b}*{w.${i}}`, why: 'Your costs start at 0, not at the lowest cost.', fix: 'Use lowest + (highest − lowest) × u.' },
        { at: 'pl', wrong: 'COUNTIF({g},"<0")', why: 'You counted the runs, but did not turn it into a share.', fix: 'Divide by the number of runs.' },
      ],
      meaning: (v) => `Ten runs are enough to learn the idea, but not to decide. With 1,000 runs or more, the share of losses (here ${p(v('pl'), 0)}) becomes a number you can trust.`,
    };
  },
};

const report = {
  id: 'read-results', title: 'Report the results of a simulation', ch: 'The results',
  gen(r) {
    const f = firm(r), N = 20, mu = r.step(40, 120, 10), sd = r.step(60, 110, 10), z = () => { let t = 0; for (let i = 0; i < 12; i++) t += r.next(); return t - 6; }, x = Array.from({ length: N }, () => Math.round(mu + sd * z()));
    return {
      text: `<p>${f} has simulated the profit of a new product ${N} times. The results are on the sheet (1,000 DKK). Before you write the report, find: the average, the standard deviation, the chance of a loss, and the 5th percentile (the profit that only 5% of the runs fall below).</p>`,
      how: 'Excel has a function for each of these. Mark the whole list of results every time.',
      vars: `${N} results · smallest ${Math.min(...x)} · largest ${Math.max(...x)}`,
      data: [['Profit in each run'], ...x.map((v, i) => [K(`x.${i + 1}`, v)])],
      steps: [
        S('av', 'Average', 'AVERAGE({x})', 'the mean of all runs', 'n2'),
        S('sd', 'Standard deviation', 'STDEV.S({x})', 'the .S version, because the runs are a sample', 'n2'),
        S('pl', 'Chance of a loss', 'COUNTIF({x},"<0")/COUNT({x})', 'the share of negative results', 'pct'),
        S('q', '5th percentile', 'PERCENTILE.INC({x},0.05)', 'a really bad case', 'n2'),
      ],
      check: (v) => v('pl') > 0.04 && v('pl') < 0.45,
      answers: [{ label: 'Average profit', of: 'av' }, { label: 'Standard deviation', of: 'sd', how: 'The runs are a sample of everything that could happen. Which version of STDEV is for a sample?' }, { label: 'Chance of a loss', of: 'pl', kind: 'pct', how: 'Count the results below 0 with COUNTIF and divide by the number of runs.' }, { label: '5th percentile', of: 'q', how: 'PERCENTILE.INC needs two things: the list and 0.05.' },
        { kind: 'choice', make: (v) => choose('Which sentence belongs in the report?', [[`We will earn ${s(v('av'), 0)}.`, 'This sounds sure, but the result can be very different.'], [`We earn ${s(v('av'), 0)} on average, and there is a chance of ${p(v('pl'), 0)} of losing money.`, 'It gives the average and the risk, in words a manager understands.'], [`The profit is at least ${s(v('q'), 0)}.`, 'It can be lower. In about 5% of the cases it is.']], 1) }],
      slips: [
        { at: 'sd', wrong: 'STDEV.P({x})', why: 'STDEV.P is for a full population.', fix: 'The runs are a sample, so use STDEV.S.' },
        { at: 'sd', wrong: 'VAR.S({x})', why: 'This is the variance.', fix: 'The standard deviation is its square root. Use STDEV.S.' },
        { at: 'pl', wrong: 'COUNTIF({x},"<0")', why: 'This is the number of losses, not the share.', fix: 'Divide it by the number of runs.' },
        { at: 'q', wrong: 'PERCENTILE.INC({x},0.95)', why: 'This is the 95th percentile: a very good case.', fix: 'Use 0.05 for the bad side.' },
        { at: 'q', wrong: 'MIN({x})', why: 'This is the worst run of all.', fix: 'The 5th percentile is a little above it. Use PERCENTILE.INC with 0.05.' },
      ],
    };
  },
};

const ci = {
  id: 'how-many-runs', title: 'How sure is the average? How many runs?', ch: 'The results',
  gen(r) {
    const f = firm(r), N = r.pick([100, 200, 400, 500, 1000]), sd = r.step(80, 400, 10), half = 1.96 * sd / Math.sqrt(N), av = Math.round(half * r.step(1.5, 6, 0.1)), E = Math.max(2, Math.round(half / r.pick([1.5, 2, 2.5, 3])));
    return {
      text: `<p>${f} ran a simulation with ${n(N, 0)} runs. The average profit is ${av} and the standard deviation of the runs is ${sd} (1,000 DKK).</p><p>Find the lower and the upper end of the 95% confidence interval for the true average profit. The boss wants a margin of only ± ${E}. How many runs are needed? (Round up to a whole run.)</p>`,
      how: 'The average of many runs is more stable than one single run. Its uncertainty is s ÷ √n. Multiply by 1.96 to get the 95% margin.',
      vars: `n = ${N} · average = ${av} · s = ${sd} · wanted margin E = ${E}`,
      data: [['Runs', K('n', N)], ['Average', K('a', av)], ['Standard deviation', K('s', sd)], ['Wanted margin', K('E', E)]],
      steps: [
        S('m', 'Margin now', '1.96*{s}/SQRT({n})', 'spread divided by the root of the number of runs', 'n2'),
        S('lo', 'Lower end', '{a}-{m}', 'average minus margin', 'n2'), S('hi', 'Upper end', '{a}+{m}', 'average plus margin', 'n2'),
        S('N', 'Runs needed', 'ROUNDUP((1.96*{s}/{E})^2,0)', 'the margin formula solved for n', 'int'),
      ],
      answers: [{ label: 'Lower end of the interval', of: 'lo' }, { label: 'Upper end of the interval', of: 'hi' }, { label: 'Runs needed', of: 'N', how: 'Start from margin = 1.96 × s ÷ √n and solve it for n. You get n = (1.96 × s ÷ margin)².' },
        { ...pick(r, 'What does the interval tell you?', [['Where the true average profit probably is', 'It is about the average, not about one single result.'], ['Where 95% of all profits are', 'Single results vary much more than that.'], ['That the profit is 95% sure', 'It says nothing about one single result.'], ['That 95% of the runs were correct', 'All runs are correct. They are just random.']]) }],
      slips: [
        { at: 'm', wrong: '1.96*{s}', why: 'This is the range for single results. You did not divide by √n.', fix: 'The average is much more stable: divide s by √n.' },
        { at: 'm', wrong: '1.96*{s}/{n}', why: 'You divided by n.', fix: 'Divide by the square root of n.' },
        { at: 'm', wrong: '{s}/SQRT({n})', why: 'You forgot the factor 1.96.', fix: 'For 95% you go 1.96 standard errors to each side.' },
        { at: 'N', wrong: 'ROUNDUP(1.96*{s}/{E},0)', why: 'You forgot to square.', fix: 'n is under a root in the margin formula, so square the result at the end.' },
        { at: 'N', wrong: 'ROUNDUP({n}*{m}/{E},0)', why: 'You assumed that half the margin needs twice the runs.', fix: 'It needs four times the runs. Use n = (1.96 × s ÷ E)².' },
      ],
      meaning: 'More runs make the average more exact. They do not make the business less risky.',
    };
  },
};

const flaw = {
  id: 'flaw-of-averages', title: 'The flaw of averages', ch: 'The results',
  gen(r) {
    const f = firm(r), N = 8, cap = r.step(100, 200, 10), pr = r.step(80, 160, 10), c = r.step(20, 50, 5), x = Array.from({ length: N }, () => cap + r.step(-70, 70, 5)), fc = Math.round((pr - c) * cap * r.step(0.5, 0.8, 0.05) / 100) * 100;
    return {
      text: `<p>${f} makes fresh lunch boxes. The kitchen can make at most ${cap} a day. Each box sells for ${pr} and costs ${c} to make. The kitchen costs ${n(fc, 0)} a day. Boxes are made to order, so there is no waste. The demand on ${N} typical days is on the sheet.</p><p>The owner puts the <b>average demand</b> into the model. What profit does the owner expect? What is the <b>true average profit</b> over the ${N} days?</p>`,
      how: 'First do what the owner does: average the demand, then work out one profit. Then do it the right way: work out the profit for every day, and average at the end. On each day you sell the smaller number: demand or kitchen limit.',
      vars: `Limit = ${cap} a day · price = ${pr} · cost per box = ${c} · kitchen = ${n(fc, 0)} a day`,
      data: [['Kitchen limit', K('k', cap)], ['Price', K('p', pr)], ['Cost per box', K('c', c)], ['Kitchen per day', K('f', fc)], ['Demand'], ...x.map((v, i) => [K(`d.${i + 1}`, v)])],
      along: 'd',
      steps: [
        S('ad', 'Average demand', 'AVERAGE({d})', 'one number for all days', 'n2'),
        S('own', 'Profit with the average demand', '({p}-{c})*MIN({ad},{k})-{f}', 'what the owner expects', 'n2'),
        B('g', N, 'Profit of the day', (i) => `({$p}-{$c})*MIN({d.${i}},{$k})-{$f}`, 'sell the smaller number: demand or limit', 'n2'),
        S('av', 'True average profit', 'AVERAGE({g})', 'average after the calculation, not before', 'n2'),
        S('gap', 'The owner is too optimistic by', '{own}-{av}', 'the flaw of averages', 'n2'),
      ],
      check: (v) => v('gap') > 100 && v('av') > 0,
      answers: [{ label: 'Profit the owner expects', of: 'own', kind: 'money' }, { label: 'True average profit', of: 'av', kind: 'money', how: 'Work out the profit for each day in its own row. Use MIN(demand, limit) for the boxes sold. Then average the profits.' }, { label: 'How much too high is the owner’s number?', of: 'gap', kind: 'money', how: 'Compare the two profits.' }],
      slips: [
        { at: 'g', wrong: (i) => `({$p}-{$c})*{d.${i}}-{$f}`, why: 'You sold more boxes than the kitchen can make.', fix: 'Use MIN(demand, limit) for the boxes sold.' },
        { at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$k})-{$f}`, why: 'You forgot what the boxes cost to make.', fix: 'Use price minus cost for each box.' },
        { at: 'own', wrong: '({p}-{c})*{k}-{f}', why: 'You used the kitchen limit as the demand.', fix: 'Use the average demand, but never more than the limit.' },
        { at: 'gap', wrong: '{av}-{own}', why: 'You subtracted the wrong way round.', fix: 'Take the owner’s number minus the true average.' },
      ],
      meaning: 'On busy days the kitchen is full and the extra demand is lost. On quiet days the profit falls with every box you do not sell. The good days cannot make up for the bad ones, so the true average is lower.',
    };
  },
};

const bank = [
  ['What does =RAND() give?', [['A number between 0 and 1, all equally likely', 'You then turn it into the value you need.'], ['A whole number between 1 and 100', 'That would be RANDBETWEEN(1,100).'], ['A number from a bell curve', 'You need NORM.INV(RAND(), mean, sd) for that.'], ['The same number every time', 'It draws a new number each time Excel calculates.']]],
  ['You want a 95% margin that is half as wide. How many runs do you need?', [['Four times as many', 'The margin falls with the square root of n.'], ['Twice as many', 'This only makes it about 30% smaller.'], ['Half as many', 'Fewer runs make the margin wider.'], ['Ten times as many', 'This is more than you need.']]],
  ['Why simulate instead of using the average of each input?', [['You see the risk, and you avoid the flaw of averages', 'The average input does not always give the average output.'], ['It makes the profit higher', 'It only describes the profit better.'], ['It removes the uncertainty', 'It shows the uncertainty. It does not take it away.'], ['It needs no assumptions', 'You still choose the distributions. That is a big assumption.']]],
  ['In your simulation 80 of 1,000 runs lose money. What is the chance of a loss?', [['About 8%', '80 ÷ 1,000.'], ['About 80%', 'You have to divide by the number of runs.'], ['About 0.8%', 'Check the division again.'], ['It cannot be said', 'The share of runs is a good estimate.']]],
  ['Which distribution fits best: “somewhere between 10 and 20 days, we have no idea where”?', [['Uniform from 10 to 20', 'All values are equally likely.'], ['Normal with mean 15', 'That says values near 15 are more likely.'], ['Always 15 days', 'This removes the uncertainty.'], ['10 days or 20 days, 50% each', 'Then 15 days could never happen.']]],
  ['The 5th percentile of the profit is −40. What does it mean?', [['In 5% of the runs the profit was below −40', 'It describes a really bad case.'], ['The profit is −40 in 5 runs', 'It is a border, not a number of runs.'], ['The chance of a loss is 5%', 'The chance of a loss is higher, because −40 is already below 0.'], ['The average loss is 40', 'It says nothing about the average.']]],
];

export default topic(5, 'Monte Carlo simulation', 'Random inputs · many runs · risk · flaw of averages', recap, [draw, runs, report, ci, flaw, quiz('quiz-simulation', 'Quick quiz: simulation', bank)]);
