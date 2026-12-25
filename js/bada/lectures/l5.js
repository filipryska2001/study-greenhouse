// Topic 5: Monte Carlo simulation. The random numbers are given, so everybody gets the same result.
import { n, s, p, ps } from '../../core.js';
import { table } from '../../lectures/h.js';
import { K, S, B, choose, pick, quiz, topic, chart, bars, firm } from '../kit.js';

const bell = Array.from({ length: 61 }, (_, i) => { const x = -300 + i * 20; return [x, Math.exp(-(((x - 260) / 230) ** 2) / 2)]; });
const recap = `
<h3>What is a simulation?</h3>
<div class="formulas">
  <div>Some inputs are uncertain: demand, prices, costs. In a <b>Monte Carlo simulation</b> you let Excel draw random values for them, work out the profit, and do this many times. Each time is called a <b>run</b>. Then you see the whole picture: the average, the spread (how much the results differ) and the chance of a loss.</div>
</div>
${chart({ series: [{ pts: bell, c: 'sage' }], area: [...bell.filter((q) => q[0] <= 0), [0, 0], [-300, 0]], marks: [[0, Math.exp(-((260 / 230) ** 2) / 2), 'left of 0 = loss', -10, -6, 'end'], [260, 1, 'average', 0, 22, 'middle']], x: 'profit', y: 'how often' })}
<h3>The three parts</h3>
<div class="formulas">
  <div><b>1. Input:</b> turn a random number into a value.<br><b>2. Model:</b> work out the profit with normal formulas, one row for each run.<br><b>3. Output:</b> describe the results of all runs.</div>
</div>
<h3>From a random number to a value</h3>
<div class="formulas">
  <div><code>=RAND()</code> gives a number between 0 and 1. All values are equally likely. Call it u.</div>
  <div class="fx">Between a and b, all equally likely (called <b>uniform</b>): = a + (b − a) × u</div>
  <div class="fx">Normal (bell curve): =NORM.INV(u, mean, sd)</div>
  <div><b>Normal</b> means: values near the mean (the average) come often, values far away are rare. <b>sd</b> is the standard deviation. It tells how far the values normally are from the mean. Example: with mean 100 and sd 20, u = 0.5 gives exactly 100, and u = 0.84 gives about 120.</div>
  <div class="fx">A list with probabilities: compare u with the <b>added-up</b> probabilities. Take the first value whose sum is above u.</div>
  <div>Example for a list: 100 units (30%), 200 units (50%), 300 units (20%). u below 0.30 gives 100. From 0.30 to below 0.80 gives 200. From 0.80 gives 300. In Excel: <code>=IF(u&lt;0.3,100,IF(u&lt;0.8,200,300))</code>.</div>
</div>
<h3>What to report</h3>
${table(['Question', 'Excel'], [['What do we earn on average?', '=AVERAGE(results)'], ['How much does it vary?', '=STDEV.S(results)'], ['How likely is a loss?', '=COUNTIF(results,"&lt;0")/COUNT(results)'], ['How bad is a really bad case?', '=PERCENTILE.INC(results,0.05)']])}
<div class="formulas"><div>The last one is the <b>5th percentile</b>. It is a border: about 5% of the runs are below it, and about 95% are above it. So only 1 run in 20 is worse.</div></div>
<h3>How sure is the average?</h3>
<div class="formulas">
  <div>Run the simulation again, and you get a slightly different average. A <b>95% confidence interval</b> is a range around your average. You can be 95% sure that the <b>true</b> average is inside it. The true average is the one you would get with endlessly many runs.</div>
  <div class="fx">95% confidence interval = average ± 1.96 × s ÷ √n</div>
  <div>s = the standard deviation of the runs, n = the number of runs. The part after ± is called the <b>margin</b>. The number 1.96 belongs to 95%: in a bell curve, 95% of all values are at most 1.96 standard deviations from the middle. For 90% use 1.645, and for 99% use 2.576.</div>
  <div class="fx">Runs needed for a margin of E: n = (1.96 × s ÷ E)²</div>
  <div>Excel can also do the margin in one step: <code>=CONFIDENCE.NORM(0.05,s,n)</code>. The 0.05 is what is left out: 100% − 95%.</div>
  <div>To make the margin half as wide, you need <b>four times</b> as many runs. The reason is the root: √4 = 2.</div>
</div>
<h3>The flaw of averages</h3>
<div class="formulas"><div>Putting the average demand into the model does <b>not</b> give the average profit when there is a limit, such as a full warehouse. On good days you cannot sell more than you have. On bad days you still lose.</div><div>Example: you have room for 100 boxes. Demand is 50 on one day and 150 on the next. The average demand is 100, so the owner expects to sell 100 a day. But you sell 50 and then only 100. That is 75 a day on average.</div><div>So work out every day (or every run) on its own first, with <code>=MIN(demand,limit)</code> for the units sold. Take the average at the end.</div></div>
<h3>Draw the risk picture</h3>
<div class="formulas"><div>A list of 1,000 profits is hard to read. So put them into <b>classes</b>, such as “0 to below 50”, and count the runs in each class. The bars of these counts are a <b>histogram</b>. It shows at one look what is normal and how large the risk is.</div><div class="fx">Runs in a class = COUNTIFS(results,"&gt;="&amp;lower border, results,"&lt;"&amp;upper border)</div></div>
<h3>Build 1,000 runs in your own Excel</h3>
<div class="formulas">
  <div><b>1.</b> Put <code>=RAND()</code> into one column for each uncertain input.<br><b>2.</b> Next to it, write the formulas for demand, cost and profit in the first row. Lock the fixed inputs with $ signs.<br><b>3.</b> Mark this row and fill it down to 1,000 rows. Each row is one run.<br><b>4.</b> Work out the average, the standard deviation, the chance of a loss and the 5th percentile of the profit column.<br><b>5.</b> Mark the profits and choose Insert → Histogram.</div>
  <div><b>Keep your numbers:</b> RAND draws new numbers at every change. Before you write the report, copy the RAND cells and paste them on the same place with Paste Special → Values.</div>
  <div><b>For a big model</b> that does not fit in one row, use a data table: write 1 to 1,000 in a column, put <code>=profit cell</code> at the top of the next column, mark both columns, and choose Data → What-If Analysis → Data Table. As “Column input cell” click any empty cell.</div>
</div>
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
        S('x', 'Cost per unit', '{a}+({b}-{a})*{u1}', 'start at the lowest cost and go u of the way up to the highest', 'n2'),
        S('y', 'Weekly demand', 'NORM.INV({u2},{m},{sd})', 'the demand that has the share u of the bell curve to its left (below it)', 'n2'),
        S('c', 'First two probabilities added', '{q.1}+{q.2}', 'this is the second border. The first border is the first probability itself', 'num'),
        S('z', 'Repair bill', 'IF({u3}<{q.1},{d.1},IF({u3}<{c},{d.2},{d.3}))', 'if u is below the first border, take the first bill. If it is below the second border, take the second bill. If not, take the third', 'int'),
      ],
      check: (v) => Math.abs(u[2] - q1) > 0.011 && Math.abs(u[2] - c2) > 0.011 && Math.abs(u[1] - 0.5) > 0.04 && Math.abs(u[0] - 0.5) > 0.03,
      answers: [{ label: 'Cost per unit', of: 'x', kind: 'money' }, { label: 'Weekly demand', of: 'y', how: 'Use NORM.INV with three things inside: the random number, the mean, the standard deviation.' }, { label: 'Repair bill', of: 'z', how: `Add up the probabilities: ${q1}, then ${c2}, then 1. Find the first border that is above ${u[2]}.` }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 7
          { alt: { M4: fill('NORM.S.INV({u2})*{sd}'), [at.y]: fill('{m}+M4') }, names: { M4: 'Distance from the mean: number of standard deviations (from NORM.S.INV) times the standard deviation' },
            lib: [
              { id: 'dist-u', step: 'M4', wrong: fill('{u2}*{sd}'), why: 'You multiplied the standard deviation by the random number itself. But the random number is a chance, not a number of standard deviations. Your distance is never negative, so the demand could never be below the mean.', fix: 'First turn the chance into a number of standard deviations with NORM.S.INV. Then multiply by the standard deviation.' },
              { id: 'dist-half', step: 'M4', wrong: fill('({u2}-0.5)*{sd}'), why: 'You saw rightly that 0.5 means the mean. But the distance from the mean does not grow evenly with the random number. It follows the bell curve.', fix: 'Turn the chance into a number of standard deviations with NORM.S.INV. Then multiply by the standard deviation.' },
              { id: 'dist-z', step: 'M4', wrong: fill('NORM.S.INV({u2})'), why: 'This is only the number of standard deviations. It is not yet a number of units.', fix: 'Multiply it by the standard deviation.' } ] },

          { alt: { M1: fill('{b}-{a}'), M2: fill('M1*{u1}'), [at.x]: fill('{a}+M2') }, names: { M1: 'Distance: highest cost minus lowest cost', M2: 'How far to go up from the lowest cost: distance times random number' },
            lib: [
              { id: 'd-high', step: 'M2', wrong: fill('{b}*{u1}'), why: 'You multiplied the highest cost by the random number.', fix: 'Multiply the distance between lowest and highest.' },
              { id: 'd-sum', step: 'M1', wrong: fill('{b}+{a}'), why: 'You added the two costs.', fix: 'The distance is the highest minus the lowest.' } ] },
          { alt: { M3: fill('NORM.S.INV({u2})'), M4: fill('M3*{sd}'), [at.y]: fill('{m}+M4') }, names: { M3: 'Number of standard deviations from the mean', M4: 'Distance from the mean' },
            lib: [
              { id: 'z-dist', step: 'M3', wrong: fill('NORM.S.DIST({u2},TRUE)'), why: 'You used DIST. It turns a value into a chance.', fix: 'You go from a chance to a value. Use NORM.S.INV.' },
              { id: 'z-neg', step: at.y, wrong: fill('{m}-M4'), why: 'You subtracted the distance. Its sign is already inside.', fix: 'Add it to the mean.' } ] },
          { alt: { M5: fill('{q.1}+0'), M6: fill('M5+{q.2}'), M7: fill('M6+{q.3}'), [at.z]: fill('IF({u3}<M5,{d.1},IF({u3}<M6,{d.2},{d.3}))') }, names: { M5: 'First border: probability of the first bill', M6: 'Second border: first two probabilities added', M7: 'Third border: all probabilities added (1)' }, lib: [] },
        ];
      },
      slips: [
        // round 6
        { id: 'x-z1', at: 'x', wrong: 'NORM.INV({u1},{a},{b})', why: 'You used the bell curve, with the lowest cost as the mean and the highest cost as the standard deviation. But here all costs between the two are equally likely.', fix: 'Start at the lowest cost and go the share u of the way up to the highest cost.' },
        { id: 'y-distm', at: 'y', wrong: 'NORM.DIST({u2},{m},{sd},TRUE)*{m}', why: 'You used NORM.DIST. It turns a value into a chance, but the random number is already a chance.', fix: 'You go from a chance to a value, so use NORM.INV with the random number, the mean and the standard deviation. It needs no further step.' },
        { id: 'y-z2', at: 'y', wrong: '{m}+NORM.S.INV({u2})', why: 'You added the number of standard deviations itself. It is only a count, not a number of units.', fix: 'Multiply it by the standard deviation first, then add it to the mean.' },
        // round 5
        { id: 'c-all3', at: 'c', wrong: '{q.1}+{q.2}+{q.3}', why: 'You added all three probabilities, so your second border is 1. Every random number is below 1, so the third bill can never come out.', fix: 'The second border needs only the first two probabilities added.' },
        { id: 'c-half', at: 'c', wrong: '({q.1}+{q.2})/2', why: 'You took the average of the first two probabilities. A border is the sum: all cases up to and including the second bill.', fix: 'Add the first two probabilities and do not divide.' },
        { id: 'c-diff', at: 'c', wrong: '1-{q.1}', why: 'This is the chance of the second and third bill together. The border must count from the start of the list.', fix: 'Add the first two probabilities.' },
        // round 3 of the repairs
        { id: 'z-first', at: 'z', wrong: '{d.1}', why: 'You took the first bill. But the random number of this run is not below the first border, so the first bill does not happen in this run. How likely a bill is on average does not decide it. The random number does.', fix: 'Go through the list from the first bill to the last and add up the probabilities. Take the first bill whose added-up border is above the random number.' },
        // more (round 8)
        { id: 'x-n1', at: 'x', wrong: 'ROUND({a}+({b}-{a})*{u1},0)', why: 'You rounded the cost to a whole number. Every value between the two limits is possible, also one with decimals.', fix: 'Leave ROUND out.' },
        { id: 'x-n2', at: 'x', wrong: '{a}+({b}-{a})*{u2}', why: 'You used the second random number. It belongs to the demand.', fix: 'The cost uses the first random number.' },
        { id: 'x-n3', at: 'x', wrong: '{a}*(1+{u1})', why: 'You raised the lowest cost by the random number as a percent. Then the cost could go up to twice the lowest cost, not to the highest cost of the question.', fix: 'Add a share of the distance between the two costs.' },
        { id: 'x-n4', at: 'x', wrong: 'NORM.INV({u1},({a}+{b})/2,({b}-{a})/6)', why: 'You used a bell curve. But all costs between the two limits are equally likely, so values near the limits are as common as values in the middle.', fix: 'Start at the lowest cost and go the share of the random number up.' },
        { id: 'x-n5', at: 'x', wrong: '{a}+({b}-{a}+1)*{u1}', why: 'You added 1 to the distance, as people do when they pick whole numbers. Here every value is possible, also with decimals.', fix: 'Use only highest minus lowest.' },
        { id: 'y-flat2', at: 'y', wrong: '{m}-{sd}+2*{sd}*{u2}', why: 'You treated the demand as if all values from one standard deviation below the mean to one above were equally likely. A normal demand is more often near the mean, and it can also go further away.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'y-flat4', at: 'y', wrong: '{m}-2*{sd}+4*{sd}*{u2}', why: 'You treated the demand as if all values from two standard deviations below the mean to two above were equally likely. A normal demand is more often near the mean.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'y-flat6', at: 'y', wrong: '{m}-3*{sd}+6*{sd}*{u2}', why: 'You treated the demand as if all values from three standard deviations below the mean to three above were equally likely. A normal demand is more often near the mean.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'y-half', at: 'y', wrong: '{m}+({u2}-0.5)*{sd}', why: 'You saw rightly that 0.5 means the mean. But the distance from the mean does not grow evenly with the random number. It follows the bell curve.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'y-half2', at: 'y', wrong: '{m}+2*({u2}-0.5)*{sd}*1.96', why: 'You spread the demand evenly over the 95% range. But a normal demand is more often near the mean.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'y-u1', at: 'y', wrong: 'NORM.INV({u1},{m},{sd})', why: 'You used the first random number. It belongs to the cost.', fix: 'The demand uses the second random number.' },
        { id: 'y-u3', at: 'y', wrong: 'NORM.INV({u3},{m},{sd})', why: 'You used the third random number. It belongs to the repair bill.', fix: 'The demand uses the second random number.' },
        { id: 'z-flat', at: 'z', wrong: '{d.1}+({d.3}-{d.1})*{u3}', why: 'You treated the bill as if every amount between the smallest and the largest were possible. But only the three bills of the table can happen.', fix: 'Compare the random number with the borders of the added-up probabilities and take one of the three bills.' },
        { at: 'x', wrong: '{b}*{u1}', why: 'This starts at 0, not at the lowest cost.', fix: 'Start at the lowest value and add u times the distance: lowest + (highest − lowest) × u.' },
        { at: 'x', wrong: '{b}-({b}-{a})*{u1}', why: 'You went down from the top.', fix: 'The usual rule goes up from the lowest value. Everybody then gets the same number.' },
        { at: 'y', wrong: '{m}+{sd}*{u2}', why: 'You added u standard deviations to the mean. This can never give a demand below the mean.', fix: 'Use =NORM.INV(u, mean, sd).' },
        { at: 'y', wrong: '{m}*{u2}', why: 'You multiplied the mean by the random number.', fix: 'Use =NORM.INV(u, mean, sd).' },
        { at: 'z', wrong: 'SUMPRODUCT({q},{d})', why: 'This is the average repair bill.', fix: 'One run needs one bill. Compare u with the added-up probabilities.' },
        // more (round 7)
        { id: 'x-m1', at: 'x', wrong: '{a}+{b}*{u1}', why: 'You added a share of the highest cost.', fix: 'Add only a share of the distance: highest minus lowest.' },
        { id: 'x-m2', at: 'x', wrong: '{a}+({b}-{a})', why: 'You forgot the random number. This is just the highest cost.', fix: 'Multiply the distance by the random number.' },
        { id: 'x-m3', at: 'x', wrong: '({b}-{a})*{u1}', why: 'You forgot to start at the lowest cost.', fix: 'Add the lowest cost.' },
        { id: 'x-m4', at: 'x', wrong: '({a}+{b})/2', why: 'This is the average cost. It does not use the random number.', fix: 'Start at the lowest cost and go the share of the random number up.' },
        { id: 'x-m5', at: 'x', wrong: '{a}*{u1}', why: 'You multiplied the lowest cost by the random number. This is below the lowest cost.', fix: 'Start at the lowest cost and add a share of the distance.' },
        { id: 'x-m6', at: 'x', wrong: '({a}+{b})*{u1}', why: 'You added the two costs.', fix: 'Use the distance between them, and start at the lowest cost.' },
        { id: 'x-m7', at: 'x', wrong: '({a}+{b})/2*{u1}', why: 'You multiplied the average cost by the random number.', fix: 'Start at the lowest cost and add a share of the distance.' },
        { id: 'x-m8', at: 'x', wrong: 'NORM.INV({u1},({a}+{b})/2,({b}-{a})/2)', why: 'You used a bell curve. But all costs between the two limits are equally likely.', fix: 'Start at the lowest cost and go the share of the random number up.' },
        { id: 'x-m9', at: 'x', wrong: 'IF({u1}<0.5,{a},{b})', why: 'You took only the lowest or the highest cost. But every value between them is possible too.', fix: 'Go the share of the random number from the lowest to the highest cost.' },
        { id: 'y-m1', at: 'y', wrong: '{m}-{sd}*{u2}', why: 'You subtracted a share of the standard deviation from the mean.', fix: 'Use =NORM.INV(u, mean, sd).' },
        { id: 'y-m2', at: 'y', wrong: '{m}+{sd}', why: 'You added one standard deviation. The random number is not used.', fix: 'Use =NORM.INV(u, mean, sd).' },
        { id: 'y-m3', at: 'y', wrong: 'NORM.INV(1-{u2},{m},{sd})', why: 'You used 1 minus the random number. This gives the value on the other side of the mean.', fix: 'Put the random number itself into NORM.INV.' },
        { id: 'y-m4', at: 'y', wrong: '{m}+{sd}*NORM.S.DIST({u2},TRUE)', why: 'You used DIST. It turns a value into a chance.', fix: 'You go the other way, from a chance to a value. Use NORM.INV.' },
        { id: 'y-m5', at: 'y', wrong: 'NORM.S.INV({u2})', why: 'This is only the number of standard deviations.', fix: 'Multiply it by the standard deviation and add the mean.' },
        { id: 'y-m6', at: 'y', wrong: 'NORM.S.INV({u2})*{sd}', why: 'This is only the distance from the mean.', fix: 'Add the mean.' },
        { id: 'y-m7', at: 'y', wrong: '{m}-{sd}*NORM.S.INV({u2})', why: 'The sign is wrong. This gives the value on the other side of the mean.', fix: 'Add the part with NORM.S.INV to the mean.' },
        { id: 'y-m8', at: 'y', wrong: 'NORM.DIST({u2},{m},{sd},TRUE)', why: 'You used DIST. It turns a value into a chance.', fix: 'You go the other way, from a chance to a value. Use NORM.INV.' },
        { id: 'y-m9', at: 'y', wrong: 'NORM.INV({u2},{m},{sd}^2)', why: 'You used the variance.', fix: 'NORM.INV needs the standard deviation itself.' },
        { id: 'y-m10', at: 'y', wrong: 'NORM.INV({u2},{m},SQRT({sd}))', why: 'You took the root of the standard deviation.', fix: 'NORM.INV needs the standard deviation as it is given.' },
        { id: 'c-m2', at: 'c', wrong: '{q.2}', why: 'This is only the probability of the middle bill.', fix: 'The second border is the first two probabilities added.' },
        { id: 'c-m3', at: 'c', wrong: '{q.2}+{q.3}', why: 'You added from the other end of the list.', fix: 'Start with the first bill: add the first two probabilities.' },
        { id: 'c-m4', at: 'c', wrong: '{q.1}*{q.2}', why: 'You multiplied the probabilities.', fix: 'Add them: one bill or the other.' },
        { id: 'z-m1', at: 'z', wrong: 'IF({u3}<{q.3},{d.3},IF({u3}<{q.3}+{q.2},{d.2},{d.1}))', why: 'You started from the most expensive bill.', fix: 'Go through the list from the first bill to the last, and add up the probabilities in this order.' },
        { id: 'z-m2', at: 'z', wrong: 'IF({u3}<{q.1},{d.1},IF({u3}<{q.2},{d.2},{d.3}))', why: 'Your result is the third bill. But the random number is still below the second border, so this run gets the second bill. The second border is not the second probability alone. It is the first two probabilities added up.', fix: 'The second border is the first two probabilities added. If the random number is below it, take the second bill.' },
        { id: 'z-m3', at: 'z', wrong: 'IF({u3}>{q.1},{d.1},IF({u3}>{c},{d.2},{d.3}))', why: 'The sign is the wrong way round.', fix: 'A bill fits when the random number is below its border.' },
        { id: 'z-m4', at: 'z', wrong: '{d.3}*{u3}', why: 'You multiplied the largest bill by the random number.', fix: 'One run gets one bill from the list. Compare the random number with the borders.' },
        { id: 'z-m5', at: 'z', wrong: 'AVERAGE({d})', why: 'This is the plain average of the three bills.', fix: 'One run gets one bill from the list. Compare the random number with the borders.' },
        { id: 'z-m6', at: 'z', wrong: 'MAX({d})', why: 'You always take the largest bill.', fix: 'Compare the random number with the borders.' },
        { id: 'z-m7', at: 'z', wrong: '{d.1}*{u3}', why: 'You multiplied the bill by the random number.', fix: 'One run gets one bill from the list. Compare the random number with the borders.' },
        // round 5
        { id: 'z-second', at: 'z', wrong: '{d.2}+0', why: 'Your result is the second bill. That is right only when the random number lies between the first border and the second one. Here it does not.', fix: 'The borders are the first probability, and the first two added. Compare the third random number with them.' },
        { id: 'z-third', at: 'z', wrong: '{d.3}+0', why: 'Your result is the third bill. That is right only when the random number is above the first two probabilities added. Here it is not.', fix: 'The borders are the first probability, and the first two added. Compare the third random number with them.' },
        { id: 'z-prod', at: 'z', wrong: '{d.1}*{q.1}', why: 'You multiplied the first bill by its probability. That is one part of an average. One run needs one real bill.', fix: 'Compare the random number with the added-up probabilities and take that bill.' },
        { id: 'y-sum', at: 'y', wrong: '{m}+{u2}', why: 'You added the random number to the mean. The random number is a chance between 0 and 1, not a number of items.', fix: 'Turn it into a demand with NORM.INV(random number, mean, standard deviation).' },
        { id: 'x-plus', at: 'x', wrong: '{a}+{u1}', why: 'You added the random number itself to the lowest cost. It is a share of the way, not an amount in DKK.', fix: 'Multiply the distance between the two costs by the random number first.' },
        { id: 'x-high', at: 'x', wrong: '{b}+({b}-{a})*{u1}', why: 'You started at the highest cost and went up from there. So the cost lies above the highest one.', fix: 'Start at the lowest cost.' },
      ],
      meaning: (v) => `In this run one unit costs ${n(v('x'), 2)}, the demand is about ${n(v('y'), 0)} and the repair bill is ${n(v('z'), 0)}. For cost and demand, a u below 0.5 gives a value below the middle, and a u above 0.5 gives a value above it. The repair bill can only be one of the three numbers in the list. In the next run, new random numbers give new values.`,
    };
  },
};

const runs = {
  id: 'simulate-profit', title: 'Simulate the profit in ten runs', ch: 'The model',
  gen(r) {
    const f = firm(r), pr = r.step(120, 240, 10), mu = r.step(200, 500, 20), sd = Math.round(mu * r.step(0.15, 0.3, 0.05) / 5) * 5, a = r.step(40, 70, 5), b = a + r.step(15, 35, 5), fc = Math.round((pr - (a + b) / 2) * mu * r.step(0.7, 0.95, 0.05) / 500) * 500, N = 10;
    const u = Array.from({ length: N }, () => U(r)), w = Array.from({ length: N }, () => U(r));
    return {
      text: `<p>${f} wants to run a pop-up shop for one month. The price is ${pr} per item and the rent is ${n(fc, 0)}. Two things are uncertain:</p><ul><li><b>Demand</b> is normal with mean ${mu} and standard deviation ${sd}.</li><li><b>Cost per item</b> is between ${a} and ${b}, all values equally likely.</li></ul><p>The sheet has random numbers for ten runs: column A for demand, column B for cost. A random number (u) becomes a demand or a cost in the same way as in the lesson. Do not round the demand. Work out the profit in every run. What is the profit in run 1, the average profit, and the share of runs with a loss?</p>`,
      how: 'Make one row for each run with three new columns: demand, cost per item, profit. Profit = (price − cost per item) × demand − rent. When row 1 is right, fill it down. Then describe the ten profits.',
      vars: `Price = ${pr} · rent = ${n(fc, 0)} · demand: mean ${mu}, sd ${sd} · cost: ${a} to ${b}`,
      // demand = mean + u × standard deviation, in a column of its own: the mistake is there and not in the profit
      ways: ({ val, text, mine, same }) => { const D1 = mine.find((c) => c.endsWith('8') && u.every((x, i) => same(val(c[0] + (8 + i)), mu + x * sd))); if (!D1) return null;
        return [{ cell: D1, last: `${D1[0]}17`, why: `You took the mean plus the random number times the standard deviation: ${mu} + ${u[0]} × ${sd}. A random number is never below 0, so this demand is never below the mean. But a normal demand is below the mean in half of all cases. The random number is a chance: it says how far up in the bell curve the demand of this run lies.`, fix: 'NORM.INV turns this chance into a demand. It needs the random number, the mean and the standard deviation. The profit formula can stay as it is.', f: '=NORM.INV(A8,$B$3,$B$4)' }]; },
      data: [['Price', K('p', pr)], ['Rent', K('f', fc)], ['Mean demand', K('m', mu)], ['Standard deviation', K('sd', sd)], ['Lowest cost', K('a', a)], ['Highest cost', K('b', b)], ['u for demand', 'u for cost'], ...u.map((x, i) => [K(`u.${i + 1}`, x), K(`w.${i + 1}`, w[i])])],
      along: 'u',
      steps: [
        B('d', N, 'Demand', (i) => `NORM.INV({u.${i}},{$m},{$sd})`, 'the random number turned into a demand', 'n2'),
        B('c', N, 'Cost per item', (i) => `{$a}+({$b}-{$a})*{w.${i}}`, 'the random number turned into a cost', 'n2'),
        B('g', N, 'Profit', (i) => `({$p}-{c.${i}})*{d.${i}}-{$f}`, 'what one item earns (price minus cost) times the demand, minus the rent', 'n2'),
        S('av', 'Average profit', 'AVERAGE({g})', 'the mean of the ten runs', 'n2'),
        S('pl', 'Share of runs with a loss', 'COUNTIF({g},"<0")/COUNT({g})', 'count the runs with a profit below 0, then divide by the number of runs', 'pct'),
      ],
      check: (v) => v('pl') > 0.05 && v('pl') < 0.6 && Math.abs(v('av')) > 100,
      answers: [{ label: 'Profit in run 1', of: 'g.1', kind: 'money' }, { label: 'Average profit', of: 'av', kind: 'money', how: 'Fill your three columns down to the last run. Then take the AVERAGE of the profits.' }, { label: 'Share of runs with a loss', of: 'pl', kind: 'pct', how: 'Count the runs with a profit below 0 and divide by the number of runs. COUNTIF can count for you.' }],
      more: (at, fill) => { // other layouts (round 7)
        const R = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], put = (c, f) => Object.fromEntries(R.map((i) => [`${c}${i + 7}`, f(i)])), run = (w) => (i) => `${w}, run ${i}`;
        const g = (f) => Object.fromEntries(R.map((i) => [at[`g.${i}`], f(i)]));
        return [
          { alt: { ...put('M', (i) => fill(`{$p}*{d.${i}}`)), ...put('N', (i) => fill(`{c.${i}}*{d.${i}}`)), ...g((i) => fill(`M${i + 7}-N${i + 7}-{$f}`)) }, names: { ...put('M', run('Money from sales')), ...put('N', run('Cost of the items')) },
            lib: [
              { id: 'cost-one', step: at['g.1'], over: g((i) => fill(`M${i + 7}-{c.${i}}-{$f}`)), why: 'You subtracted the cost of only one item.', fix: 'Subtract the cost of all items: cost times demand.' },
              { id: 'cost-add', step: at['g.1'], over: g((i) => fill(`M${i + 7}+N${i + 7}-{$f}`)), why: 'You added the cost of the items.', fix: 'Subtract it.' } ] },
          { alt: { ...put('O', (i) => fill(`{$p}-{c.${i}}`)), ...g((i) => fill(`O${i + 7}*{d.${i}}-{$f}`)) }, names: put('O', run('What one item earns')),
            lib: [{ id: 'mar-turn', step: 'O8', over: put('O', (i) => fill(`{c.${i}}-{$p}`)), why: 'You subtracted the wrong way round.', fix: 'One item earns the price minus its cost.' }] },
          { alt: { M1: fill('COUNTIF({g},"<0")'), [at.pl]: '=M1/10' }, names: { M1: 'Number of runs with a loss' },
            lib: [{ id: 'cnt-dem', step: 'M1', wrong: fill('COUNTIF({d},"<"&{m})'), why: 'You counted the runs with a demand below the mean. This is not the same as a loss.', fix: 'Count the runs with a profit below 0.' }] },
        ];
      },
      slips: [
        { id: 'c-typed', at: 'c', wrong: (i) => `${b - a}*{w.${i}}`, why: 'You forgot to start at the lowest cost. The distance to the highest cost times the random number is only what comes on top of it.', fix: 'Add the lowest cost.' },
        { id: 'g-typedavg', at: 'g', wrong: (i) => `({$p}-${(a + b) / 2})*{d.${i}}-{$f}`, why: 'You used the average cost in every run. Then the simulation does not show that the cost is uncertain.', fix: 'Use the simulated cost of the same row.' },
        { id: 'pl-money', at: 'pl', wrong: 'SUMIF({g},"<0")/COUNT({g})', why: 'You added up the money of the losses. But the chance of a loss is about how many runs make a loss, not how large the losses are.', fix: 'Count the runs with a profit below 0, then divide by the number of runs.' },
        { id: 'pl-avgloss', at: 'pl', wrong: 'AVERAGEIF({g},"<0")', why: 'This is the average size of a loss, in money. The question asks how often a loss happens.', fix: 'Count the runs with a profit below 0, then divide by the number of runs.' },
        // round 6
        { id: 'c-z1', at: 'c', wrong: (i) => `({$a}+{$b})/2+0*{w.${i}}`, why: 'You used the average of the lowest and the highest cost in every run. Then the random numbers for the cost are not used, and the simulation does not show that the cost is uncertain.', fix: 'Start at the lowest cost and add the random number times the distance to the highest cost.' },
        { id: 'c-z2', at: 'c', wrong: (i) => `{$a}+0*{w.${i}}`, why: 'You used the lowest cost in every run. Then every run is too good, and the random numbers for the cost are not used.', fix: 'Start at the lowest cost and add the random number times the distance to the highest cost.' },
        { id: 'c-z3', at: 'c', wrong: (i) => `{$b}+0*{w.${i}}`, why: 'You used the highest cost in every run. Then every run is too bad, and the random numbers for the cost are not used.', fix: 'Start at the lowest cost and add the random number times the distance to the highest cost.' },
        { id: 'c-z4', at: 'c', wrong: (i) => `NORM.INV({w.${i}},{$a},{$b})`, why: 'You used the bell curve, with the lowest cost as the mean and the highest cost as the standard deviation. But all costs between the two are equally likely.', fix: 'Start at the lowest cost and add the random number times the distance to the highest cost.' },
        { id: 'd-z5', at: 'd', wrong: (i) => `2*{$m}*{u.${i}}`, why: 'You saw rightly that a random number of 0.5 means the mean. But you spread the demand evenly from 0 to twice the mean. A normal demand is nearly always close to the mean.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'd-z6', at: 'd', wrong: (i) => `NORM.INV({u.${i}},{$sd},{$m})`, why: 'The mean and the standard deviation have changed places.', fix: 'The order in NORM.INV is: random number, mean, standard deviation.' },
        { id: 'av-z7', at: 'av', wrong: '{p}*AVERAGE({d})', why: 'This is the average money from sales. The cost of the items and the rent are not taken off.', fix: 'Take the average of the ten profits.' },
        { id: 'pl-z8', at: 'pl', wrong: 'COUNTIF({g},"<"&{av})/COUNT({g})', why: 'You counted the runs with a profit below the average. But such a run can still earn money. A loss is a profit below 0.', fix: 'Count the runs with a profit below 0.' },
        // round 5
        { id: 'd-z', at: 'd', wrong: (i) => `NORM.S.INV({u.${i}})*{$sd}`, why: 'This is only the distance from the mean, so many of your demands are below 0.', fix: 'Add the mean demand, or use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'd-minus', at: 'd', wrong: (i) => `{$m}-NORM.S.INV({u.${i}})*{$sd}`, why: 'You subtracted the distance from the mean. Its sign is already inside, so high and low demands have changed places.', fix: 'Add it to the mean.' },
        { id: 'd-dist', at: 'd', wrong: (i) => `NORM.DIST({u.${i}},{$m},{$sd},TRUE)`, why: 'You used DIST. It turns a value into a chance. Here you go the other way: from the random number to a demand.', fix: 'Use NORM.INV.' },
        { id: 'pl-9', at: 'pl', wrong: 'COUNTIF({g},"<0")/(COUNT({g})-1)', why: 'You divided by one less than the number of runs. That is only for a variance.', fix: 'Divide by the number of runs.' },
        { id: 'pl-less', at: 'pl', wrong: '(COUNTIF({g},"<0")-1)/COUNT({g})', why: 'You counted one loss too few.', fix: 'Let COUNTIF count all profits below 0.' },
        { id: 'pl-more', at: 'pl', wrong: '(COUNTIF({g},"<0")+1)/COUNT({g})', why: 'You counted one loss too many.', fix: 'Let COUNTIF count only the profits below 0.' },
        // more (round 8)
        { id: 'g-avgc', at: 'g', wrong: (i) => `({$p}-({$a}+{$b})/2)*{d.${i}}-{$f}`, why: 'You used the average cost in every run. Then the simulation does not show that the cost is uncertain.', fix: 'Use the simulated cost of the same row.' },
        { id: 'g-fixm', at: 'g', wrong: (i) => `{$p}*{d.${i}}-{c.${i}}*{$m}-{$f}`, why: 'You paid for the mean demand in every run, but sold the simulated demand.', fix: 'Use the demand of the same row for both: price minus cost, times demand.' },
        { id: 'g-revm', at: 'g', wrong: (i) => `{$p}*{$m}-{c.${i}}*{d.${i}}-{$f}`, why: 'You sold the mean demand in every run, but paid for the simulated demand.', fix: 'Use the demand of the same row for both: price minus cost, times demand.' },
        { id: 'g-neg0', at: 'g', wrong: (i) => `MAX(({$p}-{c.${i}})*{d.${i}}-{$f},0)`, why: 'You turned every loss into 0. But a loss is a real result, and you need it for the average and for the chance of a loss.', fix: 'Leave MAX out.' },
        { id: 'g-cr', at: 'g', wrong: (i) => `{c.${i}}*{d.${i}}-{$f}`, why: 'You used the cost of an item as if it were the money you earn.', fix: 'One item earns the price minus its cost.' },
        { id: 'g-rev', at: 'g', wrong: (i) => `({c.${i}}-{$p})*{d.${i}}-{$f}`, why: 'You subtracted the price from the cost. So every item loses money.', fix: 'One item earns the price minus its cost.' },
        { id: 'd-pop', at: 'd', wrong: (i) => `{$m}-{$sd}+2*{$sd}*{u.${i}}`, why: 'You treated the demand as if all values from one standard deviation below the mean to one above were equally likely. A normal demand is more often near the mean.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'd-mid', at: 'd', wrong: (i) => `{$m}+({u.${i}}-0.5)*{$sd}`, why: 'You saw rightly that 0.5 means the mean. But the distance from the mean does not grow evenly with the random number. It follows the bell curve.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'c-sum', at: 'c', wrong: (i) => `({$a}+{$b})*{w.${i}}`, why: 'You added the two costs. The random number then runs from 0 up to both costs together.', fix: 'Start at the lowest cost and add a share of the distance to the highest.' },
        { id: 'c-up', at: 'c', wrong: (i) => `{$a}*(1+{w.${i}})`, why: 'You raised the lowest cost by the random number as a percent. This does not use the highest cost.', fix: 'Add a share of the distance between the two costs.' },
        { id: 'c-if', at: 'c', wrong: (i) => `IF({w.${i}}<0.5,{$a},{$b})`, why: 'You took only the lowest or the highest cost. But every value between them is possible too.', fix: 'Go the share of the random number from the lowest to the highest cost.' },
        { id: 'c-ab', at: 'c', wrong: (i) => `{$a}+({$b}-{$a})*(1-{u.${i}})`, why: 'You built the cost from the random number for demand. Then cost and demand are tied to each other.', fix: 'Use the second random number for the cost.' },
        { id: 'av-first', at: 'av', wrong: 'AVERAGE({g.2},{g.3},{g.4},{g.5},{g.6},{g.7},{g.8},{g.9},{g.10})', why: 'You left out the first run.', fix: 'Use all ten runs.' },
        { id: 'av-mid', at: 'av', wrong: '(MIN({g})+MAX({g}))/2', why: 'You took the middle between the worst and the best run. The other runs are left out.', fix: 'Use AVERAGE with all ten runs.' },
        { id: 'av-f', at: 'av', wrong: 'AVERAGE({g})-{f}', why: 'You subtracted the rent once more. It is already in the profit of every run.', fix: 'Take only the average of the ten profits.' },
        { id: 'av-in', at: 'av', wrong: '({p}-AVERAGE({c}))*AVERAGE({d})-{f}', why: 'You averaged the costs and the demands first and then worked out one profit. The average must come last, because a run can have a high demand and a high cost together.', fix: 'Work out the profit of each run. Then take the average of the profits.' },
        { id: 'pl-dem', at: 'pl', wrong: 'COUNTIF({d},"<"&{m})/COUNT({g})', why: 'You counted the runs with a demand below the mean. A low demand does not always mean a loss.', fix: 'Count the runs with a profit below 0.' },
        { id: 'pl-f', at: 'pl', wrong: 'COUNTIF({g},"<"&{f})/COUNT({g})', why: 'You compared the profit with the rent. But the rent is already taken off in the profit.', fix: 'A loss is a profit below 0.' },
        { id: 'pl-sum', at: 'pl', wrong: '-SUMIF({g},"<0")/SUMIF({g},">0")', why: 'You compared the money lost with the money earned. The chance of a loss is about the number of runs.', fix: 'Count the runs with a profit below 0 and divide by the number of runs.' },
        { at: 'g', wrong: (i) => `({$p}-{c.${i}})*{d.${i}}`, why: 'You forgot the rent.', fix: 'Subtract the rent in every run.' },
        { at: 'g', wrong: (i) => `({$p}-{c.${i}})*{$m}-{$f}`, why: 'You used the mean demand in every run.', fix: 'Use the simulated demand of each row.' },
        { at: 'd', wrong: (i) => `NORM.INV({w.${i}},{$m},{$sd})`, why: 'You used the random numbers for cost to get the demand.', fix: 'Column A is for demand and column B is for cost.' },
        { at: 'c', wrong: (i) => `{$b}*{w.${i}}`, why: 'Your costs start at 0, not at the lowest cost.', fix: 'Use lowest + (highest − lowest) × u.' },
        { at: 'pl', wrong: 'COUNTIF({g},"<0")', why: 'You counted the runs, but did not turn it into a share.', fix: 'Divide by the number of runs.' },
        // more (round 7)
        { id: 'd-m1', at: 'd', wrong: (i) => `{$m}*{u.${i}}`, why: 'You multiplied the mean by the random number.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'd-m2', at: 'd', wrong: (i) => `{$m}+{$sd}*{u.${i}}`, why: 'You added a share of the standard deviation to the mean. This can never go below the mean.', fix: 'Use NORM.INV with the random number, the mean and the standard deviation.' },
        { id: 'd-m3', at: 'd', wrong: (i) => `NORM.INV(1-{u.${i}},{$m},{$sd})`, why: 'You used 1 minus the random number.', fix: 'Put the random number itself into NORM.INV.' },
        { id: 'd-m4', at: 'd', wrong: (i) => `ROUND(NORM.INV({u.${i}},{$m},{$sd}),0)`, why: 'You rounded the demand.', fix: 'The question says not to round it.' },
        { id: 'd-m5', at: 'd', wrong: (i) => `NORM.INV({u.${i}},{$m},{$sd}^2)`, why: 'You used the variance.', fix: 'NORM.INV needs the standard deviation itself.' },
        { id: 'd-m6', at: 'd', wrong: (i) => `{$m}+{$sd}*NORM.S.DIST({u.${i}},TRUE)`, why: 'You used DIST. It turns a value into a chance.', fix: 'You go from a chance to a value. Use NORM.INV.' },
        { id: 'd-m7', at: 'd', wrong: (i) => `{$m}+0*{u.${i}}`, why: 'You used the mean demand in every run.', fix: 'Each run needs its own demand: use NORM.INV with its random number.' },
        { id: 'c-m1', at: 'c', wrong: (i) => `{$a}+{$b}*{w.${i}}`, why: 'You added a share of the highest cost.', fix: 'Add only a share of the distance: highest minus lowest.' },
        { id: 'c-m2', at: 'c', wrong: (i) => `({$b}-{$a})*{w.${i}}`, why: 'You forgot to start at the lowest cost.', fix: 'Add the lowest cost.' },
        { id: 'c-m3', at: 'c', wrong: (i) => `{$b}-({$b}-{$a})*{w.${i}}`, why: 'You went down from the highest cost.', fix: 'Go up from the lowest cost.' },
        { id: 'c-m4', at: 'c', wrong: (i) => `{$a}+({$b}-{$a})*{u.${i}}`, why: 'You used the random numbers for demand to get the cost.', fix: 'Column A is for demand and column B is for cost.' },
        { id: 'c-m5', at: 'c', wrong: (i) => `NORM.INV({w.${i}},({$a}+{$b})/2,({$b}-{$a})/2)`, why: 'You used a bell curve. But all costs between the two limits are equally likely.', fix: 'Start at the lowest cost and go the share of the random number up.' },
        { id: 'g-m1', at: 'g', wrong: (i) => `({$p}-{c.${i}})*{d.${i}}-{$f}/10`, why: 'You shared the rent over the ten runs. But every run is a whole month.', fix: 'Subtract the full rent in every run.' },
        { id: 'g-m2', at: 'g', wrong: (i) => `({$p}-{c.${i}})*{d.${i}}+{$f}`, why: 'You added the rent.', fix: 'It is money you pay, so subtract it in every run.' },
        { id: 'g-m3', at: 'g', wrong: (i) => `{$p}*{d.${i}}-{$f}`, why: 'You forgot what the items cost.', fix: 'Use price minus cost for each item.' },
        { id: 'g-m4', at: 'g', wrong: (i) => `{$p}*{d.${i}}-{c.${i}}-{$f}`, why: 'You subtracted the cost of only one item.', fix: 'Multiply the cost by the demand too: price minus cost, times demand.' },
        { id: 'g-m5', at: 'g', wrong: (i) => `({$p}+{c.${i}})*{d.${i}}-{$f}`, why: 'You added the cost to the price.', fix: 'Each item earns the price minus its cost.' },
        { id: 'g-m6', at: 'g', wrong: (i) => `({$p}-{$a})*{d.${i}}-{$f}`, why: 'You used the lowest cost in every run.', fix: 'Use the simulated cost of each row.' },
        { id: 'g-m7', at: 'g', wrong: (i) => `({$p}-{$b})*{d.${i}}-{$f}`, why: 'You used the highest cost in every run.', fix: 'Use the simulated cost of each row.' },
        { id: 'g-m8', at: 'g', wrong: (i) => `({$p}-{c.${i}}-{$f})*{d.${i}}`, why: 'You subtracted the rent from every item.', fix: 'The rent is paid once for the month. Subtract it after you multiply.' },
        { id: 'av-m1', at: 'av', wrong: 'SUM({g})', why: 'You added the profits of all runs.', fix: 'Use AVERAGE.' },
        { id: 'av-m2', at: 'av', wrong: 'MEDIAN({g})', why: 'This is the middle run, not the average.', fix: 'Use AVERAGE.' },
        ...[['av-m3', '({a}+{b})/2'], ['av-m3typed', String((a + b) / 2)]].map(([id, x]) => ({ id, at: 'av', wrong: `({p}-${x})*{m}-{f}`, why: 'You worked out one profit with the mean demand and the middle of the two costs. The ten runs are not used at all. But the question asks what these ten runs give on average.', fix: 'Take the average of the ten simulated profits.' })),
        { id: 'av-m4', at: 'av', wrong: 'SUM({g})/9', why: 'You divided by one less than the number of runs.', fix: 'Use AVERAGE.' },
        { id: 'av-m5', at: 'av', wrong: 'AVERAGE({g.1},{g.2},{g.3},{g.4},{g.5},{g.6},{g.7},{g.8},{g.9})', why: 'You left out the last run.', fix: 'Use all ten runs.' },
        { id: 'av-m6', at: 'av', wrong: 'AVERAGEIF({g},">0")', why: 'You used only the runs with a profit.', fix: 'Use all ten runs.' },
        { id: 'pl-m1', at: 'pl', wrong: 'COUNTIF({g},">0")/COUNT({g})', why: 'This is the share of runs with a profit.', fix: 'Count the profits below 0.' },
        { id: 'pl-m2', at: 'pl', wrong: 'NORM.DIST(0,{av},STDEV.S({g}),TRUE)', why: 'You used the bell curve. This is a guess from the average and the spread of the runs.', fix: 'Count the runs with a profit below 0 and divide by the number of runs.' },
        { id: 'pl-m3', at: 'pl', wrong: 'COUNTIF({g},"<"&{av})/COUNT({g})', why: 'You counted the runs below the average.', fix: 'A loss is a profit below 0.' },
        { id: 'pl-m4', at: 'pl', wrong: 'COUNTIF({g},"<0")/COUNTIF({g},">0")', why: 'You divided by the runs with a profit.', fix: 'Divide by all runs.' },
        { id: 'pl-m5', at: 'pl', wrong: 'COUNTIF({g},"<0")/100', why: 'You divided the number of runs with a loss by 100, as if there were 100 runs. A share compares this number with all the runs you have.', fix: 'Divide by the number of runs.' },
      ],
      meaning: (v) => `On average the shop ${v('av') > 0 ? 'earns' : 'loses'} ${n(Math.abs(v('av')), 0)} in the month, and ${p(v('pl'), 0)} of the runs lose money. ${v('av') <= 0 ? 'So the shop does not look like a good idea with these numbers.' : v('pl') >= 0.4 ? 'The average is above 0, but a loss is almost as likely as a profit. That is a big risk. A careful firm would say no, or look for a lower rent.' : 'So the shop looks like a good idea, if the firm can live with the risk of a loss.'} But ten runs are only enough to learn the idea, not to decide. The firm should do 1,000 runs or more first. Then the average and the share of losses are much more exact.`,
    };
  },
};

const report = {
  id: 'read-results', title: 'Report the results of a simulation', ch: 'The results',
  gen(r) {
    const f = firm(r), N = 20, mu = r.step(40, 120, 10), sd = r.step(60, 110, 10), z = () => { let t = 0; for (let i = 0; i < 12; i++) t += r.next(); return t - 6; }, x = Array.from({ length: N }, () => Math.round(mu + sd * z())), turn = r.int(0, 2);
    return {
      text: `<p>${f} has simulated the profit of a new product ${N} times. The results are on the sheet (1,000 DKK). Before you write the report, find: the average, the standard deviation, the chance of a loss, and the 5th percentile (the profit that only 5% of the runs fall below).</p>`,
      how: 'Excel has a function for each of these. Mark the whole list of results every time.',
      vars: `${N} results · smallest ${Math.min(...x)} · largest ${Math.max(...x)}`,
      data: [['Profit in each run'], ...x.map((v, i) => [K(`x.${i + 1}`, v)])],
      steps: [
        S('av', 'Average', 'AVERAGE({x})', 'the mean of all runs', 'n2'),
        S('sd', 'Standard deviation', 'STDEV.S({x})', 'the .S version, because the runs are a sample', 'n2'),
        S('pl', 'Chance of a loss', 'COUNTIF({x},"<0")/COUNT({x})', 'the share of negative results', 'pct'),
        S('q', '5th percentile', 'PERCENTILE.INC({x},0.05)', 'the border of the really bad cases. The 0.05 stands for 5%: only about 5% of the runs are below it', 'n2'),
      ],
      check: (v) => v('pl') > 0.04 && v('pl') < 0.45,
      answers: [{ label: 'Average profit', of: 'av' }, { label: 'Standard deviation', of: 'sd', how: 'The runs are a sample of everything that could happen. Excel has two versions: STDEV.S for a sample, and STDEV.P when you have really all the results. Which one fits here?' }, { label: 'Chance of a loss', of: 'pl', kind: 'pct', how: 'Count the results below 0 with COUNTIF and divide by the number of runs.' }, { label: '5th percentile', of: 'q', how: 'PERCENTILE.INC needs two things: the list and 0.05.' },
        { kind: 'choice', make: (v) => { const o = [[`We will earn ${s(v('av'), 0)}, because this is what the simulation shows for the average of all the runs.`, 'This sounds sure, but the result can be very different.'], [`We earn ${s(v('av'), 0)} on average, and there is a chance of ${p(v('pl'), 0)} of losing money.`, 'It gives the average and the risk, in words a manager understands.'], [`The profit is at least ${s(v('q'), 0)}, so now we know the worst case that can happen to us with this product.`, 'It can be lower. In about 5% of the cases it is.']]; return choose('Which sentence belongs in the report?', [...o.slice(turn), ...o.slice(0, turn)], (4 - turn) % 3, { how: 'A good report gives the usual result and also the risk. It does not promise something that is not sure.' }); } }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 5
          { alt: { P1: fill('SUM({x})'), P2: fill('COUNT({x})'), [at.av]: '=P1/P2' }, names: { P1: 'Sum of all runs', P2: 'Number of runs' },
            lib: [
              { id: 'both-last', step: 'P1', over: { P1: fill('SUM({x.1}:{x.19})'), P2: fill('COUNT({x.1}:{x.19})') }, why: 'Your ranges end one row too early. So the last run is missing in the sum and also in the number of runs.', fix: 'Let the range in the sum and the range in the count both go down to the last run.' },
              { id: 'both-first', step: 'P1', over: { P1: fill('SUM({x.2}:{x.20})'), P2: fill('COUNT({x.2}:{x.20})') }, why: 'Your ranges start one row too late. So the first run is missing in the sum and also in the number of runs.', fix: 'Let the range in the sum and the range in the count both start at the first run.' },
              { id: 'sum-last', step: 'P1', wrong: fill('SUM({x.1}:{x.19})'), why: 'The range of the sum ends one row too early, so the last run is missing.', fix: 'Let the range go down to the last run.' },
              { id: 'sum-first', step: 'P1', wrong: fill('SUM({x.2}:{x.20})'), why: 'The range of the sum starts one row too late, so the first run is missing.', fix: 'Let the range start at the first run.' },
              { id: 'cnt-19', step: 'P2', wrong: fill('COUNT({x})-1'), why: 'You counted one run too few.', fix: 'Count all the runs in the list.' },
              { id: 'cnt-21', step: 'P2', wrong: fill('COUNT({x})+1'), why: 'You counted one row too many. The first row holds only the heading, not a run.', fix: 'Count only the rows with a number.' } ] },
          { alt: { P3: fill('COUNTIF({x},"<0")'), [at.pl]: fill('P3/COUNT({x})') }, names: { P3: 'Number of runs with a loss' },
            lib: [
              { id: 'hand-less', step: 'P3', wrong: fill('COUNTIF({x},"<0")-1'), why: 'You counted one loss too few. One result below 0 was missed. It can also be a very small loss.', fix: 'Do not count by eye. Let COUNTIF count all results below 0.' },
              { id: 'hand-more', step: 'P3', wrong: fill('COUNTIF({x},"<0")+1'), why: 'You counted one loss too many.', fix: 'Do not count by eye. Let COUNTIF count all results below 0.' },
              { id: 'hand-less2', step: 'P3', wrong: fill('COUNTIF({x},"<0")-2'), why: 'You counted two losses too few.', fix: 'Do not count by eye. Let COUNTIF count all results below 0.' },
              { id: 'hand-avg', step: 'P3', wrong: fill('COUNTIF({x},"<"&{av})'), why: 'You counted the runs below the average. But a run can be below the average and still earn money.', fix: 'Count only the results below 0.' },
              { id: 'hand-pos', step: 'P3', wrong: fill('COUNTIF({x},">0")'), why: 'You counted the runs with a profit.', fix: 'Count the results below 0.' } ] },
          { alt: { N1: fill('SUMPRODUCT(({x}-{av})^2)'), N2: '=N1/19', [at.sd]: '=SQRT(N2)' },
            names: { N1: 'Sum of the squared distances from the average', N2: 'Variance: the sum divided by the number of runs minus 1' },
            lib: [
              { id: 'hand-20', step: 'N2', wrong: '=N1/20', why: 'You divided by the number of runs. That is for a full population. The runs are only a sample.', fix: 'Divide by the number of runs minus 1.' },
              { id: 'hand-raw', step: 'N1', wrong: fill('SUMPRODUCT({x}^2)'), why: 'You squared the profits themselves, not their distance from the average.', fix: 'First subtract the average from each run, then square.' },
              { id: 'hand-med', step: 'N1', wrong: fill('SUMPRODUCT(({x}-MEDIAN({x}))^2)'), why: 'You measured the distances from the middle run, not from the average.', fix: 'Subtract the average from each run.' },
              { id: 'hand-noavg', step: at.sd, wrong: '=SQRT(N1)', why: 'You took the root of the whole sum. The squared distances were never averaged.', fix: 'Divide the sum by the number of runs minus 1 first.' },
              { id: 'hand-rootfirst', step: at.sd, wrong: '=SQRT(N1)/19', why: 'You took the root before you divided.', fix: 'Divide the sum by the number of runs minus 1 first. Take the root at the end.' } ] },
          { alt: { M1: fill('COUNTIF({x},"<0")'), M2: fill('COUNT({x})'), M3: fill('SUM({x})'), [at.pl]: '=M1/M2', [at.av]: '=M3/M2' }, names: { M1: 'Number of runs with a loss', M2: 'Number of runs', M3: 'Sum of all runs' },
            lib: [
              { id: 'cnt-pos', step: 'M1', wrong: fill('COUNTIF({x},">0")'), why: 'You counted the runs with a profit.', fix: 'Count the results below 0.' },
              { id: 'cnt-less', step: 'M2', wrong: fill('COUNT({x})-1'), why: 'You took one run off.', fix: 'Use all runs.' } ] },
          { alt: { M4: fill('VAR.S({x})'), [at.sd]: '=SQRT(M4)' }, names: { M4: 'Variance of the runs' },
            lib: [
              { id: 'v-pop', step: 'M4', wrong: fill('VAR.P({x})'), why: 'VAR.P is for a full population.', fix: 'The runs are a sample, so use VAR.S.' },
              { id: 'v-half', step: at.sd, wrong: '=M4/2', why: 'You divided the variance by 2.', fix: 'Take the square root.' } ] },
        ];
      },
      slips: [
        { id: 'pl-money', at: 'pl', wrong: 'SUMIF({x},"<0")/COUNT({x})', why: 'You added up the money of the losses. But the chance of a loss is about how many runs make a loss, not how large the losses are.', fix: 'Count the runs with a result below 0, then divide by the number of runs.' },
        { id: 'pl-avgloss', at: 'pl', wrong: 'AVERAGEIF({x},"<0")', why: 'This is the average size of a loss, in money. The question asks how often a loss happens.', fix: 'Count the runs with a result below 0, then divide by the number of runs.' },
        { id: 'pl-ten', at: 'pl', wrong: 'COUNTIF({x},"<0")/10', why: 'You divided by 10. But there are more runs in the list.', fix: 'Divide by the number of runs. COUNT finds it for you.' },
        { id: 'pl-short', at: 'pl', wrong: 'COUNTIF({x.1}:{x.19},"<0")/19', why: 'You left out the last run.', fix: 'Use the full list, both when you count the losses and when you count the runs.' },
        { id: 'q-05max', at: 'q', wrong: '0.05*MAX({x})', why: 'You took 5% of the best result. But a percentile is not a share of an amount. It is a place in the sorted list: about 5% of the runs are below it.', fix: 'Let Excel find this place in the list with PERCENTILE.INC and 0.05.' },
        { id: 'q-05av', at: 'q', wrong: '0.05*{av}', why: 'You took 5% of the average. But a percentile is not a share of an amount. It is a place in the sorted list: about 5% of the runs are below it.', fix: 'Let Excel find this place in the list with PERCENTILE.INC and 0.05.' },
        // round 5
        { id: 'av-21', at: 'av', wrong: 'SUM({x})/(COUNT({x})+1)', why: 'You divided by one more than the number of runs. The first row of the list is only the heading, so it is not a run.', fix: 'Divide by the number of runs, or use AVERAGE.' },
        { id: 'pl-21', at: 'pl', wrong: 'COUNTIF({x},"<0")/(COUNT({x})+1)', why: 'You divided by one more than the number of runs. The first row of the list is only the heading, so it is not a run.', fix: 'Divide by the number of runs.' },
        { id: 'pl-less', at: 'pl', wrong: '(COUNTIF({x},"<0")-1)/COUNT({x})', why: 'You counted one loss too few. One result below 0 was missed. It can also be a very small loss.', fix: 'Do not count by eye. Let COUNTIF count all results below 0.' },
        { id: 'sd-last', at: 'sd', wrong: 'STDEV.S({x.1}:{x.19})', why: 'Your range ends one row too early, so the last run is missing.', fix: 'Let the range go down to the last run.' },
        { id: 'sd-first', at: 'sd', wrong: 'STDEV.S({x.2}:{x.20})', why: 'Your range starts one row too late, so the first run is missing.', fix: 'Let the range start at the first run.' },
        { id: 'q-top', at: 'q', wrong: 'MAX({x})-0.05*(MAX({x})-MIN({x}))', why: 'You went 5% down from the best run. The 5th percentile lies at the other end, near the worst runs.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-last', at: 'q', wrong: 'PERCENTILE.INC({x.1}:{x.19},0.05)', why: 'Your range ends one row too early, so the last run is missing.', fix: 'Let the range go down to the last run.' },
        // round 3 of the repairs
        { id: 'sd-meandist', at: 'sd', wrong: 'SUMPRODUCT(ABS({x}-{av}))/COUNT({x})', why: 'You took the average distance from the average, without squaring the distances. This is another measure of spread. In the standard deviation each distance is squared first, so far away runs count more.', fix: 'Use STDEV.S with all the runs. It squares the distances, averages them for a sample and takes the root.' },
        { id: 'sd-meandist1', at: 'sd', wrong: 'SUMPRODUCT(ABS({x}-{av}))/(COUNT({x})-1)', why: 'You averaged the distances from the average without squaring them. In the standard deviation each distance is squared first, so far away runs count more.', fix: 'Use STDEV.S with all the runs. It squares the distances, averages them for a sample and takes the root.' },
        { id: 'sd-zero', at: 'sd', wrong: 'SQRT(SUMPRODUCT({x}^2)/COUNT({x}))', why: 'You squared the profits themselves, not their distance from the average.', fix: 'Use STDEV.S. It takes the average off each run first.' },
        { id: 'sd-noroot-n', at: 'sd', wrong: 'STDEV.S({x})*SQRT(COUNT({x})-1)', why: 'You took the root of all the squared distances added together. They were never averaged.', fix: 'Divide the sum by the number of runs minus 1 before you take the root, or use STDEV.S.' },
        // more (round 8)
        { id: 'av-mid', at: 'av', wrong: '(MIN({x})+MAX({x}))/2', why: 'You took the middle between the worst and the best run. The other runs are left out.', fix: 'Use AVERAGE with the whole list.' },
        { id: 'av-last', at: 'av', wrong: '(SUM({x})-{x.20})/19', why: 'You left out the last run.', fix: 'Use the whole list.' },
        { id: 'av-first', at: 'av', wrong: '(SUM({x})-{x.1})/19', why: 'You left out the first run.', fix: 'Use the whole list.' },
        { id: 'av-trim', at: 'av', wrong: '(SUM({x})-MIN({x})-MAX({x}))/18', why: 'You left out the best and the worst run. But these results can really happen, so they count too.', fix: 'Use all runs.' },
        { id: 'av-10', at: 'av', wrong: 'SUM({x})/10', why: 'You divided by 10, but the list is longer.', fix: 'Divide by the number of runs in the list, or use AVERAGE.' },
        { id: 'av-abs', at: 'av', wrong: 'SUMPRODUCT(ABS({x}))/COUNT({x})', why: 'You counted the losses as if they were profits.', fix: 'Keep the minus of the losses. They make the average smaller.' },
        { id: 'sd-se', at: 'sd', wrong: 'STDEV.S({x})/SQRT(COUNT({x}))', why: 'You divided by the root of the number of runs. This tells how sure the average is, not how much single results differ.', fix: 'Use STDEV.S alone.' },
        { id: 'sd-n', at: 'sd', wrong: 'STDEV.S({x})/COUNT({x})', why: 'You divided by the number of runs. STDEV.S has already done the averaging inside.', fix: 'Use STDEV.S alone.' },
        { id: 'sd-r6', at: 'sd', wrong: '(MAX({x})-MIN({x}))/6', why: 'This is only a rough guess from the best and the worst run.', fix: 'Use STDEV.S with all runs.' },
        { id: 'pl-le', at: 'pl', wrong: 'COUNTIF({x},"<=0")/COUNT({x})', why: 'You counted a profit of exactly 0 as a loss. With 0 the firm neither wins nor loses.', fix: 'Count only the results below 0: use "<0".' },
        { id: 'pl-one', at: 'pl', wrong: '(COUNTIF({x},"<0")+1)/COUNT({x})', why: 'You counted one run too many as a loss.', fix: 'Count only the results below 0.' },
        { id: 'pl-z', at: 'pl', wrong: 'NORM.DIST({av},0,{sd},TRUE)', why: 'You swapped the 0 and the average in the bell curve, so you got the chance of a profit. It is also only a guess from the average and the spread.', fix: 'Count the runs below 0 and divide by the number of runs.' },
        { id: 'pl-min', at: 'pl', wrong: '-MIN({x})/MAX({x})', why: 'You compared the worst run with the best run. The chance of a loss is about how often a loss happens, not how large it is.', fix: 'Count the runs below 0 and divide by the number of runs.' },
        { id: 'q-min5', at: 'q', wrong: 'MIN({x})+0.05*(MAX({x})-MIN({x}))', why: 'You went 5% of the distance from the worst to the best run. But a percentile counts runs, not the distance between them.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-1sd', at: 'q', wrong: '{av}-{sd}', why: 'You took one standard deviation off the average. This is not the border of the worst 5%.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-2sd', at: 'q', wrong: '{av}-2*{sd}', why: 'You took two standard deviations off the average. This is a guess with the bell curve.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-small5', at: 'q', wrong: 'SMALL({x},5)', why: 'You took the fifth smallest run. But 5% of the runs is not five runs.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-share', at: 'q', wrong: '0.95*{av}', why: 'You took 95% of the average profit. A percentile is a border in the sorted list of runs.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { at: 'sd', wrong: 'STDEV.P({x})', why: 'STDEV.P is for a full population.', fix: 'The runs are a sample, so use STDEV.S.' },
        { at: 'sd', wrong: 'VAR.S({x})', why: 'This is the variance: the average of the squared distances. The root is missing.', fix: 'The standard deviation is the square root of the variance. Use STDEV.S.' },
        { at: 'pl', wrong: 'COUNTIF({x},"<0")', why: 'This is the number of losses, not the share.', fix: 'Divide it by the number of runs.' },
        { id: 'q-exc', at: 'q', wrong: 'SMALL({x},1)+0.05*(SMALL({x},2)-SMALL({x},1))', why: 'This is the number that PERCENTILE.EXC gives. This course uses PERCENTILE.INC. The two functions count the places in the sorted list in a slightly different way, so they give different numbers.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { at: 'q', wrong: 'PERCENTILE.INC({x},0.95)', why: 'This is the 95th percentile: a very good case.', fix: 'Use 0.05 for the bad side.' },
        { at: 'q', wrong: 'MIN({x})', why: 'This is the worst run of all.', fix: 'The 5th percentile is a little above it. Use PERCENTILE.INC with 0.05.' },
        // more (round 7)
        { id: 'av-m1', at: 'av', wrong: 'MEDIAN({x})', why: 'This is the middle run, not the average.', fix: 'Use AVERAGE.' },
        { id: 'av-m2', at: 'av', wrong: 'SUM({x})', why: 'You added all the runs.', fix: 'Divide by the number of runs, or use AVERAGE.' },
        { id: 'av-m3', at: 'av', wrong: 'SUM({x})/(COUNT({x})-1)', why: 'You divided by one less than the number of runs. That is only for the variance.', fix: 'Use AVERAGE.' },
        { id: 'av-m4', at: 'av', wrong: 'SUM({x})/COUNTIF({x},">0")', why: 'You divided by the number of runs with a profit.', fix: 'Divide by all runs. The runs with a loss are in the sum too.' },
        { id: 'av-m5', at: 'av', wrong: 'AVERAGEIF({x},">0")', why: 'You used only the runs with a profit.', fix: 'Use all runs, also those with a loss.' },
        { id: 'av-m6', at: 'av', wrong: 'SUMIF({x},">0")/COUNT({x})', why: 'You left the losses out of the sum.', fix: 'Use all runs, also those with a loss.' },
        { id: 'sd-m1', at: 'sd', wrong: 'SQRT(STDEV.S({x}))', why: 'You took the root twice. STDEV.S is already the root of the variance.', fix: 'Use STDEV.S alone.' },
        { id: 'sd-m2', at: 'sd', wrong: 'STDEV.S({x})^2', why: 'You squared the standard deviation. This is the variance.', fix: 'Use STDEV.S alone.' },
        { id: 'sd-m3', at: 'sd', wrong: 'VAR.P({x})', why: 'This is the variance, and for a full population.', fix: 'Use STDEV.S.' },
        { id: 'sd-m4', at: 'sd', wrong: 'MAX({x})-MIN({x})', why: 'This is the distance between the best and the worst run.', fix: 'Use STDEV.S.' },
        { id: 'sd-m5', at: 'sd', wrong: '(MAX({x})-MIN({x}))/4', why: 'This is only a rough guess from the best and the worst run.', fix: 'Use STDEV.S with all runs.' },
        { id: 'sd-m6', at: 'sd', wrong: 'STDEV.S({x})/{av}', why: 'You divided by the average.', fix: 'Use STDEV.S alone.' },
        { id: 'pl-m1', at: 'pl', wrong: 'COUNTIF({x},">0")/COUNT({x})', why: 'This is the share of runs with a profit.', fix: 'Count the results below 0.' },
        { id: 'pl-m2', at: 'pl', wrong: 'COUNTIF({x},"<0")/COUNTIF({x},">0")', why: 'You divided by the runs with a profit.', fix: 'Divide by all runs.' },
        { id: 'pl-m3', at: 'pl', wrong: 'COUNTIF({x},"<0")/(COUNT({x})-1)', why: 'You divided by 19, one less than the number of runs. Every run in the list counts.', fix: 'Divide by all 20 runs, and check that your range has the whole list in it.' },
        { id: 'pl-m4', at: 'pl', wrong: 'COUNTIF({x},"<0")/100', why: 'You divided the number of runs with a loss by 100, as if there were 100 runs. A share compares this number with all the runs you have.', fix: 'Divide by the number of runs in the list.' },
        { id: 'pl-m5', at: 'pl', wrong: 'NORM.DIST(0,{av},{sd},TRUE)', why: 'You used the bell curve. This is a guess from the average and the spread.', fix: 'Count the runs below 0 and divide by the number of runs.' },
        { id: 'pl-m6', at: 'pl', wrong: 'COUNTIF({x},"<"&{av})/COUNT({x})', why: 'You counted the runs below the average.', fix: 'A loss is a result below 0.' },
        { id: 'pl-m7', at: 'pl', wrong: 'SUMIF({x},"<0")/SUMIF({x},">0")', why: 'You used the money, not the number of runs.', fix: 'Count the runs below 0 and divide by the number of runs.' },
        { id: 'q-m1', at: 'q', wrong: '0.05*{av}', why: 'You took 5% of the average profit. This is not a percentile.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-m2', at: 'q', wrong: '0.05*MIN({x})', why: 'You took 5% of the worst run. This is not a percentile.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-m3', at: 'q', wrong: 'PERCENTILE.INC({x},0.5)', why: 'You typed 0.5. This is the middle run.', fix: '5% is 0.05.' },
        { id: 'q-m4', at: 'q', wrong: 'PERCENTILE.INC({x},0.005)', why: 'You typed 0.005. This is 0.5%.', fix: '5% is 0.05.' },
        { id: 'q-m5', at: 'q', wrong: 'PERCENTILE.INC({x},0.1)', why: 'You used 10%.', fix: '5% is 0.05.' },
        { id: 'q-m6', at: 'q', wrong: 'PERCENTILE.INC({x},0.025)', why: 'You used 2.5%, one side of a 95% range.', fix: 'The question asks for 5%: use 0.05.' },
        { id: 'q-m7', at: 'q', wrong: 'SMALL({x},2)', why: 'This is the second worst run.', fix: 'The 5th percentile lies a little below it. Use PERCENTILE.INC with 0.05.' },
        { id: 'q-m8', at: 'q', wrong: '{av}-1.645*{sd}', why: 'You used the bell curve. This is a guess from the average and the spread.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-m9', at: 'q', wrong: '{av}-1.96*{sd}', why: 'You used the bell curve, with the number for 2.5% on each side.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
        { id: 'q-m10', at: 'q', wrong: 'NORM.INV(0.05,{av},{sd})', why: 'You used the bell curve. This is a guess from the average and the spread.', fix: 'Use PERCENTILE.INC with the whole list and 0.05.' },
      ],
      meaning: (v) => `The report should give the average <b>and</b> the risk: ${s(v('av'), 0)} on average, with a chance of ${p(v('pl'), 0)} of losing money. The average alone sounds too sure, because single results normally are about ${s(v('sd'), 0)} away from it. The 5th percentile shows a really bad case: only about 1 run in 20 is below ${s(v('q'), 0)}. ${v('q') < 0 ? 'The firm should ask itself if it could live with such a loss.' : 'This border is not below 0, so a loss is rare here.'}`,
    };
  },
};

const ci = {
  id: 'how-many-runs', title: 'How sure is the average? How many runs?', ch: 'The results',
  gen(r) {
    const f = firm(r), N = r.pick([100, 200, 400, 500, 1000]), sd = r.step(80, 400, 10), half = 1.96 * sd / Math.sqrt(N), av = Math.round(half * r.step(1.5, 6, 0.1)), E = Math.max(2, Math.round(half / r.pick([1.5, 2, 2.5, 3])));
    return {
      text: `<p>${f} ran a simulation with ${n(N, 0)} runs. The average profit is ${av} and the standard deviation of the runs is ${sd} (1,000 DKK).</p><p>Find the lower and the upper end of the 95% confidence interval for the true average profit. The boss wants a margin of only ± ${E}. How many runs are needed? (Use 1.96 for 95%, and round up to a whole run.)</p>`,
      how: 'The average of many runs is more stable than one single run. Its uncertainty is s ÷ √n. Multiply by 1.96 to get the 95% margin. (1.96 is the bell curve number for 95%. For 90% it would be 1.645, for 99% it would be 2.576.) The interval goes from average − margin to average + margin.',
      vars: `n = ${N} · average = ${av} · s = ${sd} · wanted margin E = ${E}`,
      data: [['Runs', K('n', N)], ['Average', K('a', av)], ['Standard deviation', K('s', sd)], ['Wanted margin', K('E', E)]],
      steps: [
        S('m', 'Margin now', '1.96*{s}/SQRT({n})', '1.96 (the number for 95%) times the standard deviation, divided by the root of the number of runs', 'n2'),
        S('lo', 'Lower end', '{a}-{m}', 'average minus margin', 'n2'), S('hi', 'Upper end', '{a}+{m}', 'average plus margin', 'n2'),
        S('N', 'Runs needed', 'ROUNDUP((1.96*{s}/{E})^2,0)', 'the margin formula turned around, so that n stands alone. Round up, because a part of a run is not possible', 'int'),
      ],
      answers: [{ label: 'Lower end of the interval', of: 'lo' }, { label: 'Upper end of the interval', of: 'hi' }, { label: 'Runs needed', of: 'N', dp: 0, how: 'Start from margin = 1.96 × s ÷ √n and solve it for n. You get n = (1.96 × s ÷ margin)².' },
        { ...pick(r, 'What does the interval tell you?', [['Where the true average profit probably is', 'It is about the average, not about one single result.'], ['Where 95% of the single profits of all the runs are', 'Single results vary much more than that.'], ['That the profit is 95% sure', 'It says nothing about one single result.'], ['That 95% of the runs were correct', 'All runs are correct. They are just random.']], { how: 'Look at the title: how sure is the <b>average</b>? The interval is made from the average and its margin.' }) }],
      more: (at, fill) => { // other layouts (round 7)
        return [
          // round 5
          { alt: { P1: '=1.96', [at.m]: fill('P1*{s}/SQRT({n})'), [at.N]: fill('ROUNDUP((P1*{s}/{E})^2,0)') }, names: { P1: 'The number for 95%: 1.96' },
            lib: [[1.645, 'You used 1.645. With this number 5% is left out on one side only, or 5% on each side, and that is a 90% interval. Here you look at both sides of the average, so only 2.5% may be left out on each side.'], [1.64, 'You used 1.64. With this number 5% is left out on each side, and that is a 90% interval. Here only 2.5% may be left out on each side.'], [1.65, 'You used 1.65. With this number 5% is left out on each side, and that is a 90% interval. Here only 2.5% may be left out on each side.'], [2, 'You used 2, the rounded number. The question works with the exact number for 95%.'], [2.58, 'You used 2.58. This is the number for 99%.'], [2.576, 'You used 2.576. This is the number for 99%.'], [2.33, 'You used 2.33. This is the number for 98% with two sides, or 99% with one side.'], [3, 'You used 3. This covers almost everything (99.7%), not 95%.'], [0.95, 'You used 0.95, the percentage itself. The formula needs how many standard errors you go to each side.'], [1.95, 'You used 1.95. The number for 95% is not the same as the percentage. It only looks like it.'], [0.05, 'You used 0.05, the chance that is left out. The formula needs how many standard errors you go to each side.']].map(([z, why]) => ({ id: 'z-' + z, step: 'P1', wrong: fill(`${z}+0*{n}`), why, fix: 'Use 1.96 for a 95% interval.' })) },
          { alt: { P2: fill('{E}'), [at.N]: fill('ROUNDUP((1.96*{s}/P2)^2,0)') }, names: { P2: 'The wanted margin: how far the interval may go to each side' },
            lib: [
              { id: 'e-half', step: 'P2', wrong: fill('{E}/2'), why: 'You halved the wanted margin, as if it were the full width of the interval. But plus and minus this number already means one side.', fix: 'Use the wanted margin as it is.' },
              { id: 'e-double', step: 'P2', wrong: fill('2*{E}'), why: 'You doubled the wanted margin to get the full width. But the formula needs one side only.', fix: 'Use the wanted margin as it is.' } ] },
          { alt: { M1: fill('{s}/SQRT({n})'), [at.m]: '=1.96*M1' }, names: { M1: 'Standard error: standard deviation divided by the root of the number of runs' },
            lib: [
              { id: 'se-rootsd', step: 'M1', wrong: fill('SQRT({s})'), why: 'You took the root of the standard deviation. But the root belongs to the number of runs.', fix: 'Divide the standard deviation by the square root of the number of runs.' },
              { id: 'se-rootall', step: 'M1', wrong: fill('SQRT({s}/{n})'), why: 'You took the root of the whole fraction. Only the number of runs stands under the root.', fix: 'Divide the standard deviation by the square root of the number of runs.' },
              { id: 'se-times', step: 'M1', wrong: fill('{s}*SQRT({n})'), why: 'You multiplied by the root of the number of runs. But with more runs the average becomes more exact, so this number must get smaller.', fix: 'Divide the standard deviation by the square root of the number of runs.' },
              { id: 'se-n', step: 'M1', wrong: fill('{s}/{n}'), why: 'You divided by the number of runs without a root.', fix: 'Divide by the square root of the number of runs.' },
              { id: 'se-root2', step: 'M1', wrong: fill('SQRT({s}/{n})'), why: 'You took the root of the standard deviation too.', fix: 'The root belongs only to the number of runs.' },
              { id: 'se-mult', step: 'M1', wrong: fill('{s}*SQRT({n})'), why: 'You multiplied by the root of the runs.', fix: 'Divide by it.' } ] },
          { alt: { M2: fill('SQRT({n})'), [at.m]: fill('1.96*{s}/M2') }, names: { M2: 'Root of the number of runs' }, lib: [
              { id: 'rn-sq', step: 'M2', wrong: fill('{n}^2'), why: 'You squared the number of runs.', fix: 'Take the square root.' } ] },
          { alt: { M3: fill('1.96*{s}/{E}'), M4: '=M3^2', [at.N]: '=ROUNDUP(M4,0)' }, names: { M3: '1.96 times the standard deviation, divided by the wanted margin (not squared yet)', M4: 'Runs needed before rounding' },
            lib: [
              { id: 'r-less', step: at.N, wrong: fill('ROUNDUP(M4-{n},0)'), why: 'You took off the runs you already have.', fix: 'The question asks how many runs are needed in total.' },
              { id: 'r-dbl', step: 'M4', wrong: '=M3*2', why: 'You multiplied by 2.', fix: 'Square it: multiply the number by itself.' } ] },
        ];
      },
      slips: [
        // round 5
        ...[[1.65, 'for 90%, or for one side only'], [1.64, 'for 90%, or for one side only'], [2.576, 'for 99%'], [2.33, 'for 98%, or for 99% on one side only'], [1.28, 'for 80%, or for 90% on one side only']].flatMap(([z, t]) => [
          { id: 'm-z' + z, at: 'm', wrong: `${z}*{s}/SQRT({n})`, why: `You used ${z}. This number is ${t}. The question asks for 95%, with 2.5% left out on each side.`, fix: 'Use 1.96.' },
          { id: 'N-z' + z, at: 'N', wrong: `ROUNDUP((${z}*{s}/{E})^2,0)`, why: `You used ${z}. This number is ${t}. The question asks for 95%, with 2.5% left out on each side.`, fix: 'Use 1.96.' }]),
        { id: 'N-msd', at: 'N', wrong: 'ROUNDUP((1.96*{m}/{E})^2,0)', why: 'You put the margin of now in the place of the standard deviation. But the margin is already divided by the root of the runs, and 1.96 is in it too.', fix: 'Use the standard deviation of the runs.' },
        { id: 'N-linear', at: 'N', wrong: '{n}*{m}/{E}', why: 'You made the number of runs larger by the same factor as the margin must get smaller. But the margin has the root of the runs in it. To make it half as large, you need four times as many runs, not twice as many.', fix: 'Take this factor squared. Or use the formula: 1.96 times the standard deviation, divided by the wanted margin, all squared, and rounded up.' },
        { id: 'N-linear2', at: 'N', wrong: 'ROUNDUP({n}*{m}/{E},0)', why: 'You made the number of runs larger by the same factor as the margin must get smaller. But the margin has the root of the runs in it. To make it half as large, you need four times as many runs, not twice as many.', fix: 'Take this factor squared. Or use the formula: 1.96 times the standard deviation, divided by the wanted margin, all squared, and rounded up.' },
        { id: 'N-se', at: 'N', wrong: 'ROUNDUP(({m}/{E})^2,0)', why: 'You compared the two margins and squared. This says how many times as many runs you need, not how many runs.', fix: 'Multiply it by the runs you have now, or use (1.96 × standard deviation ÷ wanted margin)².' },
        // round 5
        { id: 'N-same', at: 'N', wrong: 'ROUND((1.96*{s}/{m})^2,0)', why: 'You put the margin of now into the formula. So you only get back the runs you already have.', fix: 'Divide by the margin that the boss wants, not by the margin you have now.' },
        { id: 'N-exact', at: 'N', wrong: '(1.96*{s}/{E})^2', why: 'The formula is right, but you did not round. A part of a run is not possible.', fix: 'Round up to the next whole run with ROUNDUP.' },
        { id: 'N-ratio2', at: 'N', wrong: 'ROUNDUP({n}*({E}/{m})^2,0)', why: 'You divided the two margins the wrong way round. A smaller margin needs more runs, but your number is smaller than now.', fix: 'Take the margin of now divided by the wanted margin, squared, times the runs of now.' },
        // more (round 8)
        { id: 'm-164', at: 'm', wrong: '1.645*{s}/SQRT({n})', why: 'You used 1.645. This number is for 90%, or for only one side. A 95% interval leaves 2.5% out on each side.', fix: 'Use 1.96.' },
        { id: 'm-164b', at: 'm', wrong: 'NORM.S.INV(0.95)*{s}/SQRT({n})', why: 'You put 0.95 into NORM.S.INV. This leaves 5% on one side only. A 95% interval leaves 2.5% out on each side.', fix: 'Use 1.96, which is NORM.S.INV(0.975).' },
        { id: 'm-2', at: 'm', wrong: '2*{s}/SQRT({n})', why: 'You used 2, the rounded number of standard deviations.', fix: 'For 95% use 1.96.' },
        { id: 'm-3', at: 'm', wrong: '3*{s}/SQRT({n})', why: 'You used 3 standard deviations. This covers almost everything, not 95%.', fix: 'For 95% use 1.96.' },
        { id: 'm-a', at: 'm', wrong: '1.96*{a}/SQRT({n})', why: 'You used the average profit. But how sure you are depends on how much the runs differ from each other.', fix: 'Use the standard deviation.' },
        { id: 'm-5p', at: 'm', wrong: '0.05*{a}', why: 'You took 5% of the average. But 95% sure does not mean that the average is at most 5% wrong.', fix: 'Take 1.96 times the standard deviation, divided by the root of the number of runs.' },
        { id: 'm-5s', at: 'm', wrong: '0.05*{s}', why: 'You took 5% of the standard deviation. But 95% sure is not a share of the spread. It decides the number 1.96.', fix: 'Take 1.96 times the standard deviation, divided by the root of the number of runs.' },
        { id: 'm-n1', at: 'm', wrong: '1.96*{s}/SQRT({n}-1)', why: 'You took one off the number of runs. That is already done inside the standard deviation.', fix: 'Use the root of the full number of runs.' },
        { id: 'm-169', at: 'm', wrong: '1.69*{s}/SQRT({n})', why: 'You used 1.69. The number for 95% is 1.96. Two digits have changed places.', fix: 'Use 1.96.' },
        { id: 'N-169', at: 'N', wrong: 'ROUNDUP((1.69*{s}/{E})^2,0)', why: 'You used 1.69. The number for 95% is 1.96. Two digits have changed places.', fix: 'Use 1.96.' },
        { id: 'lo-half', at: 'lo', wrong: '{a}*0.95', why: 'You took 95% of the average. A 95% interval is not built with a share of the average.', fix: 'Subtract the margin from the average.' },
        { id: 'lo-25', at: 'lo', wrong: '{a}*0.975', why: 'You took 2.5% off the average. The 2.5% is a chance, not a share of the average.', fix: 'Subtract the margin from the average.' },
        { id: 'lo-sd', at: 'lo', wrong: '{a}-1.96*{s}', why: 'This is the range for the profit of a single run. The average of many runs is much surer.', fix: 'Subtract the margin, which divides by the root of the number of runs.' },
        { id: 'hi-sd', at: 'hi', wrong: '{a}+1.96*{s}', why: 'This is the range for the profit of a single run. The average of many runs is much surer.', fix: 'Add the margin, which divides by the root of the number of runs.' },
        { id: 'hi-one-se', at: 'hi', wrong: '{a}+{s}/SQRT({n})', why: 'The 1.96 is missing. You added the standard deviation divided by the root of the number of runs just once. That range is too narrow: it is only about 68% sure. For 95% you need 1.96 times this number.', fix: 'The margin is 1.96 times the standard deviation divided by the root of the number of runs. Add the whole margin to the average.' },
        { id: 'hi-105', at: 'hi', wrong: '{a}*1.05', why: 'You added 5% of the average. A 95% interval is not built with a share of the average.', fix: 'Add the margin to the average.' },
        { id: 'hi-2m', at: 'hi', wrong: '{a}+2*{m}', why: 'You added the margin twice.', fix: 'From the average to the upper end it is one margin.' },
        { id: 'lo-2m', at: 'lo', wrong: '{a}-2*{m}', why: 'You subtracted the margin twice.', fix: 'From the average to the lower end it is one margin.' },
        { id: 'N-164', at: 'N', wrong: 'ROUNDUP((1.645*{s}/{E})^2,0)', why: 'You used 1.645. This number is for 90%, or for only one side.', fix: 'For 95% use 1.96.' },
        { id: 'N-2', at: 'N', wrong: 'ROUNDUP((2*{s}/{E})^2,0)', why: 'You used 2, the rounded number of standard deviations. This gives too many runs.', fix: 'For 95% use 1.96.' },
        { id: 'N-no', at: 'N', wrong: 'ROUNDUP(({s}/{E})^2,0)', why: 'You asked for a standard error as small as the wanted margin. But the margin is 1.96 times the standard error.', fix: 'Multiply the standard deviation by 1.96 before you divide and square.' },
        { id: 'N-e', at: 'N', wrong: 'ROUNDUP((1.96*{s})^2/{E},0)', why: 'You squared the top only. The wanted margin must be squared too.', fix: 'Divide first, then square the whole result.' },
        { id: 'N-root', at: 'N', wrong: 'ROUNDUP({n}*SQRT({m}/{E}),0)', why: 'You used the root in the wrong direction. To make the margin half as wide you need four times the runs, not fewer than twice.', fix: 'Square: (margin now / wanted margin)^2 times the runs you have.' },
        { id: 'N-a', at: 'N', wrong: 'ROUNDUP((1.96*{a}/{E})^2,0)', why: 'You used the average profit. But the number of runs depends on how much the runs differ from each other.', fix: 'Use the standard deviation.' },
        { at: 'm', wrong: '1.96*{s}', why: 'This is the range for single results. You did not divide by √n.', fix: 'The average is much more stable: divide s by √n.' },
        { at: 'm', wrong: '1.96*{s}/{n}', why: 'You divided by n.', fix: 'Divide by the square root of n.' },
        { at: 'N', wrong: 'ROUNDUP(1.96*{s}/{E},0)', why: 'You forgot to square.', fix: 'n is under a root in the margin formula, so square the result at the end.' },
        { at: 'N', wrong: 'ROUNDUP({n}*{m}/{E},0)', why: 'You assumed that half the margin needs twice the runs.', fix: 'It needs four times the runs. Use n = (1.96 × s ÷ E)².' },
        // more (round 7)
        { id: 'm-m1', at: 'm', wrong: '2.58*{s}/SQRT({n})', why: 'You used 2.58. This is the number for 99%.', fix: 'For 95% use 1.96.' },
        { id: 'm-m2', at: 'm', wrong: '0.95*{s}/SQRT({n})', why: 'You multiplied by 0.95.', fix: 'For a 95% interval the number is 1.96, not 0.95.' },
        { id: 'm-m3', at: 'm', wrong: '1.96*{s}^2/SQRT({n})', why: 'You squared the standard deviation.', fix: 'Use the standard deviation itself.' },
        { id: 'm-m4', at: 'm', wrong: '1.96*SQRT({s}/{n})', why: 'You took the root of the standard deviation too.', fix: 'The root belongs only to the number of runs.' },
        { id: 'm-m5', at: 'm', wrong: '1.96*SQRT({s})/{n}', why: 'You took the root of the wrong number.', fix: 'Take the root of the number of runs, not of the standard deviation.' },
        { id: 'm-m6', at: 'm', wrong: '1.96*{s}/SQRT({n})/2', why: 'You halved the margin. It counts in full on each side.', fix: 'Do not divide by 2.' },
        { id: 'm-m7', at: 'm', wrong: '2*1.96*{s}/SQRT({n})', why: 'This is the full width of the interval.', fix: 'The margin is only one side, so do not multiply by 2.' },
        { id: 'm-m8', at: 'm', wrong: '1.96*{s}*SQRT({n})', why: 'You multiplied by the root of the runs. More runs would then make the average less sure.', fix: 'Divide by the root of the number of runs.' },
        { id: 'm-m9', at: 'm', wrong: '{E}', why: 'This is the margin the boss wants, not the margin you have now.', fix: 'Work it out from the standard deviation and the number of runs.' },
        { id: 'lo-one-se', at: 'lo', wrong: '{a}-{s}/SQRT({n})', why: 'The 1.96 is missing. You subtracted the standard deviation divided by the root of the number of runs just once. That range is too narrow: it is only about 68% sure. For 95% you need 1.96 times this number.', fix: 'The margin is 1.96 times the standard deviation divided by the root of the number of runs. Subtract the whole margin from the average.' },
        { id: 'lo-m1', at: 'lo', wrong: '{a}+{m}', why: 'You added the margin. This is the upper end.', fix: 'For the lower end, subtract the margin.' },
        { id: 'lo-m2', at: 'lo', wrong: '{a}-{m}/2', why: 'You halved the margin. It counts in full on each side.', fix: 'Subtract the whole margin.' },
        { id: 'lo-m3', at: 'lo', wrong: '{a}-{E}', why: 'You used the margin that the boss wants.', fix: 'Use the margin of the runs you have now.' },
        { id: 'lo-m4', at: 'lo', wrong: '{m}-{a}', why: 'You subtracted the wrong way round.', fix: 'Take the average minus the margin.' },
        { id: 'lo-m5', at: 'lo', wrong: '{a}-{s}', why: 'You subtracted one standard deviation. This describes single results.', fix: 'Subtract the margin: 1.96 times the standard deviation, divided by the root of the runs.' },
        { id: 'lo-m6', at: 'lo', wrong: '{a}-{s}/{n}', why: 'You divided by the number of runs without a root, and 1.96 is missing.', fix: 'The margin is 1.96 times the standard deviation, divided by the root of the runs.' },
        { id: 'hi-m1', at: 'hi', wrong: '{a}-{m}', why: 'You subtracted the margin. This is the lower end.', fix: 'For the upper end, add the margin.' },
        { id: 'hi-m2', at: 'hi', wrong: '{a}+{m}/2', why: 'You halved the margin. It counts in full on each side.', fix: 'Add the whole margin.' },
        { id: 'hi-m3', at: 'hi', wrong: '{a}+{E}', why: 'You used the margin that the boss wants.', fix: 'Use the margin of the runs you have now.' },
        { id: 'hi-m4', at: 'hi', wrong: '{a}+{s}', why: 'You added one standard deviation. This describes single results.', fix: 'Add the margin: 1.96 times the standard deviation, divided by the root of the runs.' },
        { id: 'hi-m5', at: 'hi', wrong: '{lo}+{m}', why: 'You added the margin once to the lower end. This only brings you back to the average.', fix: 'Add the margin to the average.' },
        { id: 'N-m1', at: 'N', wrong: 'ROUNDUP((1.96*{s}/{E})^2,0)-{n}', why: 'You took off the runs you already have.', fix: 'The question asks how many runs are needed in total.' },
        { id: 'N-m2', at: 'N', wrong: 'ROUNDUP((1.96*{s}/{E})^2,0)+{n}', why: 'You added the runs you already have.', fix: 'The formula already gives the total number of runs.' },
        { id: 'N-m3', at: 'N', wrong: 'ROUNDUP((1.96*{s}/{m})^2,0)', why: 'You used the margin you have now. This gives back the runs you already made.', fix: 'Use the margin that the boss wants.' },
        { id: 'N-m4', at: 'N', wrong: 'ROUNDUP(1.96*({s}/{E})^2,0)', why: 'You did not square the 1.96.', fix: 'Put 1.96 inside the brackets, then square everything.' },
        { id: 'N-m5', at: 'N', wrong: 'ROUNDUP(SQRT(1.96*{s}/{E}),0)', why: 'You took the root.', fix: 'It must be the square.' },
        { id: 'N-m6', at: 'N', wrong: 'ROUNDUP((1.96*{s}/({E}/2))^2,0)', why: 'You halved the wanted margin. But plus and minus already means one side.', fix: 'Use the wanted margin as it is.' },
        { id: 'N-m7', at: 'N', wrong: 'ROUNDUP((1.96*{s}/(2*{E}))^2,0)', why: 'You doubled the wanted margin. But plus and minus already means one side.', fix: 'Use the wanted margin as it is.' },
        { id: 'N-m8', at: 'N', wrong: 'ROUNDUP((1.96*{s}/SQRT({n})/{E})^2,0)', why: 'You divided by the root of the old runs too.', fix: 'Use the standard deviation of single runs here.' },
        { id: 'N-m9', at: 'N', wrong: 'ROUNDUP((2.58*{s}/{E})^2,0)', why: 'You used 2.58. This is the number for 99%.', fix: 'For 95% use 1.96.' },
        { id: 'N-m10', at: 'N', wrong: 'ROUNDUP({s}^2/{E},0)', why: 'You squared only the standard deviation, and the 1.96 is missing.', fix: 'Square everything: 1.96 times the standard deviation, divided by the wanted margin.' },
        { id: 'N-m11', at: 'N', wrong: 'ROUNDDOWN((1.96*{s}/{E})^2,0)', why: 'You rounded down. Then the margin is a little too wide.', fix: 'Round up to the next whole run.' },
      ],
      meaning: (v) => `You can be 95% sure that the <b>true average</b> profit is between ${s(v('lo'), 2)} and ${s(v('hi'), 2)}. This says nothing about one single result, which can be far outside. For the smaller margin the boss wants, the firm needs ${n(v('N'), 0)} runs. It has ${n(N, 0)}, so it should do more. More runs make the average more exact. They do not make the business less risky.`,
    };
  },
};

const flaw = {
  id: 'flaw-of-averages', title: 'The flaw of averages', ch: 'The results',
  gen(r) {
    const f = firm(r), N = 8, cap = r.step(100, 200, 10), pr = r.step(80, 160, 10), c = r.step(20, 50, 5), x = Array.from({ length: N }, () => cap + r.step(-70, 70, 5)), fc = Math.round((pr - c) * cap * r.step(0.5, 0.8, 0.05) / 100) * 100;
    return {
      text: `<p>${f} makes fresh lunch boxes. The kitchen can make at most ${cap} a day. Each box sells for ${pr} and costs ${c} to make. The kitchen costs ${n(fc, 0)} a day. Boxes are made to order, so there is no waste. The demand on ${N} typical days is on the sheet.</p><p>The owner puts the <b>average demand</b> into the model. What profit does the owner expect? (Do not round the average demand.) What is the <b>true average profit</b> over the ${N} days?</p>`,
      how: 'First do what the owner does: average the demand, then work out one profit. Then do it the right way: work out the profit for every day, and average at the end. On each day you sell the smaller number: demand or kitchen limit.',
      vars: `Limit = ${cap} a day · price = ${pr} · cost per box = ${c} · kitchen = ${n(fc, 0)} a day`,
      // the days cut at the limit in a column of their own, and the owner's average taken from that column
      ways: ({ ai, val, text, mine, same }) => { if (ai === 1) return null; const cut = x.map((v) => Math.min(v, cap)), L = [...'CDEFGHIJKLMNOP'].find((k) => cut.every((v, i) => same(val(k + (6 + i)), v))), avg = cut.reduce((t, v) => t + v, 0) / N; if (!L) return null;
        const c = mine.find((k) => same(val(k), avg) && text(k).includes(`${L}6`)); if (!c) return null;
        return [{ cell: c, why: `This is the average of column ${L}, where each day is already cut at the kitchen limit of ${cap}. That is the average of the boxes <b>sold</b>. But the owner puts the average <b>demand</b> into the model: first the average of the demand as it stands on the sheet, and only then the limit. When you cut the days first, you get the true average profit twice, and the gap is gone.`, fix: `Take the average of the eight demands in column A. Column ${L} itself is not wrong: you need it only for the true average profit.`, f: '=AVERAGE(A6:A13)' }]; },
      data: [['Kitchen limit', K('k', cap)], ['Price', K('p', pr)], ['Cost per box', K('c', c)], ['Kitchen per day', K('f', fc)], ['Demand'], ...x.map((v, i) => [K(`d.${i + 1}`, v)])],
      along: 'd',
      steps: [
        S('ad', 'Average demand', 'AVERAGE({d})', 'one number for all days, as the owner does it', 'n2'),
        S('own', 'Profit with the average demand', '({p}-{c})*MIN({ad},{k})-{f}', 'what the owner expects', 'n2'),
        B('g', N, 'Profit of the day', (i) => `({$p}-{$c})*MIN({d.${i}},{$k})-{$f}`, 'you sell the smaller number: demand or limit', 'n2'),
        S('av', 'True average profit', 'AVERAGE({g})', 'average after the calculation, not before', 'n2'),
        S('gap', 'Gap between the two profits', '{own}-{av}', 'the flaw of averages', 'n2'),
      ],
      check: (v) => v('gap') > 100 && v('av') > 0,
      answers: [{ label: 'Profit the owner expects', of: 'own', kind: 'money' }, { label: 'True average profit', of: 'av', kind: 'money', how: 'Work out the profit for each day in its own row. Use MIN(demand, limit) for the boxes sold. Then average the profits.' }, { label: 'How much too high is the owner’s number?', of: 'gap', kind: 'money', how: 'Compare the two profits.' }],
      more: (at, fill) => { // other layouts (round 7)
        // a day with more demand than the limit: there a wrong number of boxes sold is not the right number of another day
        const hi = 'M' + (x.findIndex((v) => v > cap) + 6);
        const R = [1, 2, 3, 4, 5, 6, 7, 8], put = (c, f) => Object.fromEntries(R.map((i) => [`${c}${i + 5}`, f(i)])), day = (w) => (i) => `${w}, day ${i}`;
        const g = (f) => Object.fromEntries(R.map((i) => [at[`g.${i}`], f(i)]));
        return [
          // round 6
          // the average demand is not above the limit: then many leave MIN out for the owner. With cells, and with the margin typed by hand
          ...[[`({p}-{c})`, `({$p}-{$c})`, '{f}', '{$f}'], [String(pr - c), String(pr - c), String(fc), String(fc)]].map(([m, m2, k, k2], j) => { const low = x.reduce((t, v) => t + v, 0) / N <= cap, sold = low ? '{ad}' : 'MIN({ad},{k})';
            return { alt: { [at.own]: fill(`${m}*${sold}-${k}`), ...put('M', (i) => fill(`MIN({d.${i}},{$k})`)), ...g((i) => fill(`${m2}*M${i + 5}-${k2}`)) }, names: { [at.own]: low ? 'Profit with the average demand: price minus cost, times the average demand (it is below the kitchen limit), minus the kitchen' : 'Profit with the average demand: price minus cost, times the smaller of average demand and limit, minus the kitchen', ...put('M', day('Boxes sold: the smaller of demand and limit')) },
              lib: [
                { id: 'own-nof' + j, step: at.own, wrong: fill(`${m}*${sold}`), why: 'You forgot the cost of the kitchen.', fix: 'Subtract the kitchen cost of one day.' },
                { id: 'own-onlyp' + j, step: at.own, wrong: fill(`{p}*${sold}-${k}`), why: 'You used the full price for every box. But each box also costs money to make.', fix: 'Multiply the price minus the cost per box by the boxes sold.' },
                { id: 'own-onlypt' + j, step: at.own, wrong: fill(`${pr}*${sold}-${k}`), why: 'You used the full price for every box. But each box also costs money to make.', fix: 'Multiply the price minus the cost per box by the boxes sold.' },
                { id: 'y-max' + j, step: hi, over: put('M', (i) => fill(`MAX({d.${i}},{$k})`)), why: 'You took the larger of demand and kitchen limit as the boxes sold. But the kitchen cannot sell more than it makes, and not more than people ask for.', fix: 'Take the smaller of the two on every day: MIN(demand, limit).' },
                { id: 'y-nodollar' + j, step: 'M7', over: put('M', (i) => fill(`MIN({d.${i}},B${i})`)), why: 'The first day is right, but the kitchen limit has no $ signs. So when you filled the formula down, the limit moved one cell down in every row.', fix: 'Lock the kitchen limit with $ signs in the first row and fill the formula down again.' },
                { id: 'y-dem' + j, step: hi, over: put('M', (i) => fill(`{d.${i}}+0`)), why: 'You sold all the demand, also above the kitchen limit.', fix: 'Use MIN(demand, limit) on every day.' } ] }; }),

          // round 5
          { alt: { P1: fill('MIN({ad},{k})'), [at.own]: fill('({p}-{c})*P1-{f}') }, names: { P1: 'Boxes the owner expects to sell: the smaller of average demand and kitchen limit' },
            lib: [
              { id: 'own-cutfirst', step: 'P1', wrong: fill('AVERAGE(MIN({d.1},{k}),MIN({d.2},{k}),MIN({d.3},{k}),MIN({d.4},{k}),MIN({d.5},{k}),MIN({d.6},{k}),MIN({d.7},{k}),MIN({d.8},{k}))'), why: 'You cut each day at the kitchen limit first and then took the average. This gives the true average of the boxes sold. But the owner thinks simpler: average demand first, and then the limit.', fix: 'Take the average of the demand as it is. Then compare this one number with the limit.' },
              { id: 'own-lim', step: 'P1', wrong: fill('MAX({ad},{k})'), why: 'You took the larger of average demand and kitchen limit. But the kitchen cannot sell more than it makes.', fix: 'Take the smaller of the two.' } ] },
          { alt: { ...put('M', (i) => fill(`MIN({d.${i}},{$k})`)), ...g((i) => fill(`({$p}-{$c})*M${i + 5}-{$f}`)) }, names: put('M', day('Boxes sold: the smaller of demand and limit')),
            lib: [
              { id: 'sold-max', step: hi, over: put('M', (i) => fill(`MAX({d.${i}},{$k})`)), why: 'You took the larger of demand and kitchen limit as the boxes sold. But the kitchen cannot sell more than it makes, and not more than people ask for.', fix: 'Take the smaller of the two on every day: MIN(demand, limit).' },
              { id: 'sold-lim', step: 'M6', over: put('M', () => fill('{$k}+0')), why: 'You sold the full limit on every day.', fix: 'On a quiet day you only sell what people ask for: use MIN.' },
              { id: 'sold-dem', step: hi, over: put('M', (i) => fill(`{d.${i}}+0`)), why: 'You sold all the demand, also above the kitchen limit.', fix: 'Use MIN(demand, limit).' } ] },
          { alt: { ...put('M', (i) => fill(`MIN({d.${i}},{$k})`)), O1: '=AVERAGE(M6:M13)', [at.av]: fill('({p}-{c})*O1-{f}') }, names: { ...put('M', day('Boxes sold: the smaller of demand and limit')), O1: 'Average number of boxes sold' },
            lib: [
              { id: 'o-sum', step: 'O1', wrong: '=SUM(M6:M13)', why: 'You added the boxes of all days, but the kitchen cost is for one day.', fix: 'Use the average number of boxes sold.' },
              { id: 'av-f8', step: at.av, wrong: fill('({p}-{c})*O1-{f}/8'), why: 'You subtracted only one eighth of the kitchen cost, as if it paid for all 8 days. But the kitchen costs this amount on every single day.', fix: 'Subtract the full kitchen cost of one day from the average.' },
              { id: 'av-nof', step: at.av, wrong: fill('({p}-{c})*O1'), why: 'You forgot the cost of the kitchen.', fix: 'Subtract the kitchen cost of one day.' } ] },
          { alt: { ...put('M', (i) => fill(`({$p}-{$c})*MIN({d.${i}},{$k})`)), [at.av]: fill('AVERAGE(M6:M13)-{f}') }, names: { ...put('M', day('Money from the boxes sold, before the kitchen cost')), [at.av]: 'True average profit: the average of the days minus the kitchen cost of one day' },
            lib: [
              { id: 'days-f8', step: at.av, wrong: fill('AVERAGE(M6:M13)-{f}/8'), why: 'You subtracted only one eighth of the kitchen cost, as if it paid for all 8 days. But the kitchen costs this amount on every single day.', fix: 'Subtract the full kitchen cost of one day from the average.' } ] },
          { alt: { N1: fill('{p}-{c}'), [at.own]: fill('N1*MIN({ad},{k})-{f}'), ...g((i) => fill(`$N$1*MIN({d.${i}},{$k})-{$f}`)) }, names: { N1: 'What one box earns: price minus cost' },
            lib: [
              { id: 'n-plus', step: 'N1', wrong: fill('{p}+{c}'), why: 'You added the cost of a box to its price. But the cost is money that goes out.', fix: 'Take price minus cost.' },
              { id: 'n-cost', step: 'N1', wrong: fill('{c}+0'), why: 'This is only what a box costs. You need what a box earns.', fix: 'Take price minus cost.' },
              { id: 'n-price', step: 'N1', wrong: fill('{p}+0'), why: 'You forgot what the boxes cost to make.', fix: 'Take price minus cost.' },
              { id: 'n-sign', step: 'N1', wrong: fill('{c}-{p}'), why: 'You subtracted the wrong way round.', fix: 'Take price minus cost.' } ] },
        ];
      },
      slips: [
        { id: 'ad-cut', at: 'ad', wrong: 'AVERAGE(MIN({d.1},{k}),MIN({d.2},{k}),MIN({d.3},{k}),MIN({d.4},{k}),MIN({d.5},{k}),MIN({d.6},{k}),MIN({d.7},{k}),MIN({d.8},{k}))', why: 'You cut each day at the kitchen limit first and then took the average. That is the average of the boxes sold. But the owner does something simpler: first the average of the demand as it is, and only then the kitchen limit.', fix: 'Take the average of the eight demands on the sheet first. The kitchen limit comes after that.' },
        { id: 'gap-sum', at: 'gap', wrong: '{own}-SUM({g})', why: 'You added the true profits of all eight days, but the owner’s number is for one day.', fix: 'Take the average of the daily profits, not their sum.' },
        { id: 'own-nof-typed', at: 'own', wrong: `${pr - c}*MIN({ad},${cap})`, why: 'You forgot the cost of the kitchen.', fix: 'Subtract the kitchen cost of one day.' },
        { id: 'g-fper', at: 'g', wrong: (i) => `({$p}-{$c}-{$f})*MIN({d.${i}},{$k})`, why: 'You took the kitchen cost of the whole day off every single box. But it is paid once a day.', fix: 'Multiply price minus cost by the boxes sold first. Then subtract the kitchen cost once.' },
        // round 6
        { id: 'g-z1', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$k})`, why: 'This is only the money from the boxes sold. What the boxes cost to make and the cost of the kitchen are not taken off.', fix: 'Multiply price minus cost by the boxes sold, then subtract the kitchen cost of the day.' },
        { id: 'av-z2', at: 'av', wrong: 'AVERAGE({g.1},{g.2},{g.3},{g.4},{g.5},{g.6},{g.7})', why: 'You left out the last day.', fix: 'Use all eight days.' },
        ...[[2, 7], [3, 8], [4, 8], [1, 6], [1, 5], [3, 7]].map(([a, b]) => ({ id: `av-r${a}${b}`, at: 'av', wrong: `AVERAGE({g.${a}}:{g.${b}})`, ...(x.slice(a - 1, b).every((v) => v >= cap) ? { why: 'Your number is the profit of a day on which the kitchen sells its full limit. The quiet days, with fewer boxes sold, do not show in it.', fix: 'Every day counts with its own demand. Work out the profit of each day in its own row, and take the average of all eight rows.' } : { why: `Your average does not use all the days. ${a > 1 ? `It starts at day ${a}${b < 8 ? ` and stops at day ${b}` : ''}` : `It stops at day ${b}`}, so ${a - 1 + 8 - b === 1 ? 'one day is' : `${['', '', 'two', 'three', 'four'][a - 1 + 8 - b]} days are`} left out.`, fix: 'Mark the profits of all eight days inside AVERAGE.' }) })),
        { id: 'av-z3', at: 'av', wrong: '({p}-{c})*{ad}-{f}', why: 'You worked with the average demand again. That is the number of the owner. It hides that the kitchen loses customers on busy days.', fix: 'Work out the profit of every day first. Then take the average of these profits.' },
        // round 5
        { id: 'ad-seven', at: 'ad', wrong: 'SUM({d})/7', why: 'You divided by one less than the number of days. That is only for a variance.', fix: 'Divide by all eight days, or use AVERAGE.' },
        { id: 'ad-lim', at: 'ad', wrong: '{k}+0', why: 'This is the kitchen limit, not what people ask for.', fix: 'Take the average of the eight demands.' },
        // round 3 of the repairs
        { id: 'g-nodollar', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},B${i})-{$f}`, why: 'The first day is right, but the kitchen limit has no $ signs. So when you filled the formula down, the limit moved one cell down in every row.', fix: 'Lock the kitchen limit with $ signs in the first row and fill the formula down again.' },
        // more (round 8)
        { id: 'own-nolimit', at: 'own', wrong: '({p}-{c})*{ad}-{f}', why: 'You sold the full average demand. But this is more than the kitchen can make in a day. You forgot the kitchen limit.', fix: 'Sell only what the kitchen can make: use MIN(average demand, kitchen limit) for the boxes sold.' },
        { id: 'own-allcost', at: 'own', wrong: '{p}*MIN({ad},{k})-{c}*{k}-{f}', why: 'You paid for as many boxes as the kitchen can make. But the boxes are made to order, so only the sold boxes cost money.', fix: 'Multiply price minus cost by the boxes sold.' },
        { id: 'own-days', at: 'own', wrong: '({p}-{c})*MIN({ad},{k})-{f}/8', why: 'You shared the kitchen cost over the days. But it is already the cost of one day.', fix: 'Subtract the full kitchen cost.' },
        { id: 'own-demcost', at: 'own', wrong: '{p}*{k}-{c}*{ad}-{f}', why: 'You sold the full limit but paid for the average demand. Sold boxes and paid boxes must be the same number.', fix: 'Use the smaller number, demand or limit, for both.' },
        { id: 'own-gapk', at: 'own', wrong: '({p}-{c})*({k}-{ad})-{f}', why: 'You used the free places in the kitchen as the boxes sold.', fix: 'Use the smaller number of average demand and limit.' },
        { id: 'own-week', at: 'own', wrong: '8*(({p}-{c})*MIN({ad},{k})-{f})', why: 'This is the profit of all days together. The owner thinks of one day.', fix: 'Do not multiply by the number of days.' },
        { id: 'g-allcost', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$k})-{$c}*{$k}-{$f}`, why: 'You paid for as many boxes as the kitchen can make. But the boxes are made to order, so only the sold boxes cost money.', fix: 'Multiply price minus cost by the boxes sold on this day.' },
        { id: 'g-demcost', at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$k})-{$c}*{d.${i}}-{$f}`, why: 'You paid for all the boxes that people asked for. The boxes above the kitchen limit are never made, so they cost nothing.', fix: 'Multiply price minus cost by the boxes sold on this day.' },
        { id: 'g-zero', at: 'g', wrong: (i) => `IF({d.${i}}>{$k},0,({$p}-{$c})*{d.${i}})-{$f}`, why: 'You sold nothing on days with a demand above the limit. On these days the kitchen still sells up to its limit.', fix: 'Use MIN(demand, limit) for the boxes sold.' },
        { id: 'g-bothm', at: 'g', wrong: (i) => `({$p}+{$c})*MIN({d.${i}},{$k})-{$f}`, why: 'You added the cost of a box to its price.', fix: 'One box earns the price minus its cost.' },
        { id: 'g-max0', at: 'g', wrong: (i) => `MAX(({$p}-{$c})*MIN({d.${i}},{$k})-{$f},0)`, why: 'You turned every loss into 0. But a day with a loss is a real result and belongs in the average.', fix: 'Leave MAX out.' },
        { id: 'av-first', at: 'av', wrong: 'AVERAGE({g.2},{g.3},{g.4},{g.5},{g.6},{g.7},{g.8})', why: 'You left out the first day.', fix: 'Use all eight days.' },
        { id: 'av-pos', at: 'av', wrong: 'AVERAGEIF({g},">0")', why: 'You used only the days with a profit.', fix: 'Use all days, also those with a loss.' },
        { id: 'av-f2', at: 'av', wrong: 'AVERAGE({g})-{f}', why: 'You subtracted the kitchen cost once more. It is already in the profit of every day.', fix: 'Take only the average of the daily profits.' },
        { id: 'av-n1', at: 'av', wrong: 'SUM({g})/7', why: 'You divided by one less than the number of days.', fix: 'Use AVERAGE.' },
        { id: 'gap-lost', at: 'gap', wrong: '({p}-{c})*MAX({ad}-{k},0)', why: 'You worked with the average demand again. The average hides the busy days on which the kitchen loses customers.', fix: 'Subtract the true average profit from what the owner expects.' },
        { id: 'gap-pct', at: 'gap', wrong: '{own}/{av}', why: 'You divided the two profits. The question asks for the difference in DKK.', fix: 'Subtract the true average profit from what the owner expects.' },
        { id: 'gap-abs', at: 'gap', wrong: 'MAX({g})-{av}', why: 'You compared the best day with the average. The owner does not plan with the best day, but with the average demand.', fix: 'Take the profit with the average demand minus the true average profit.' },
        { id: 'ad-first', at: 'ad', wrong: 'AVERAGE({d.2},{d.3},{d.4},{d.5},{d.6},{d.7},{d.8})', why: 'You left out the first day.', fix: 'Use all eight days.' },
        { at: 'g', wrong: (i) => `({$p}-{$c})*{d.${i}}-{$f}`, why: 'You forgot the kitchen limit. On busy days your formula sells more boxes than the kitchen can make.', fix: 'Use MIN(demand, limit) for the boxes sold on each day.' },
        { at: 'g', wrong: (i) => `{$p}*MIN({d.${i}},{$k})-{$f}`, why: 'You forgot what the boxes cost to make.', fix: 'Use price minus cost for each box.' },
        { at: 'own', wrong: '({p}-{c})*{k}-{f}', why: 'You sold as many boxes as the kitchen can make. But on average people ask for fewer boxes than that.', fix: 'Use MIN(average demand, kitchen limit) for the boxes sold.' },
        { at: 'gap', wrong: '{av}-{own}', why: 'You subtracted the wrong way round.', fix: 'Take the owner’s number minus the true average.' },
        // more (round 7)
        { id: 'ad-m1', at: 'ad', wrong: 'SUM({d})', why: 'You added all the days, but you did not divide by the number of days.', fix: 'Use AVERAGE.' },
        { id: 'ad-m2', at: 'ad', wrong: 'MEDIAN({d})', why: 'This is the middle day, not the average.', fix: 'Use AVERAGE.' },
        { id: 'ad-m3', at: 'ad', wrong: '(MIN({d})+MAX({d}))/2', why: 'You took the middle between the quietest and the busiest day. The other days are left out.', fix: 'Use the average of all days.' },
        { id: 'ad-m5', at: 'ad', wrong: 'AVERAGE({d.1},{d.2},{d.3},{d.4},{d.5},{d.6},{d.7})', why: 'You left out the last day.', fix: 'Use all the days in the list.' },
        { id: 'ad-m6', at: 'ad', wrong: 'MAX({d})', why: 'This is the busiest day.', fix: 'Use the average of all days.' },
        { id: 'own-m1', at: 'own', wrong: '{p}*MIN({ad},{k})-{f}', why: 'You forgot what the boxes cost to make.', fix: 'Use price minus cost for each box.' },
        { id: 'own-m2', at: 'own', wrong: '({p}-{c})*MIN({ad},{k})', why: 'You forgot the cost of the kitchen.', fix: 'Subtract the kitchen cost of one day.' },
        { id: 'own-m3', at: 'own', wrong: '({p}-{c})*MAX({ad},{k})-{f}', why: 'You took the larger of average demand and kitchen limit as the boxes sold. But the kitchen cannot sell more than it makes, and not more than people ask for.', fix: 'Take the smaller of the two: MIN(average demand, kitchen limit).' },
        { id: 'own-m4', at: 'own', wrong: '({p}+{c})*MIN({ad},{k})-{f}', why: 'You added the cost to the price.', fix: 'Each box earns the price minus its cost.' },
        { id: 'own-m5', at: 'own', wrong: '({p}-{c})*MIN({ad},{k})+{f}', why: 'You added the kitchen cost.', fix: 'It is money the owner pays, so subtract it.' },
        { id: 'own-m6', at: 'own', wrong: 'MIN({ad},{k})-{f}', why: 'You forgot to multiply the boxes by what each box earns.', fix: 'Multiply by price minus cost.' },
        { id: 'own-m7', at: 'own', wrong: '{av}', why: 'This is the true average profit. The owner does something simpler.', fix: 'Put the average demand into the model once.' },
        { id: 'g-m1', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$k})`, why: 'You forgot the cost of the kitchen.', fix: 'Subtract it on every day.' },
        { id: 'g-m2', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$k})+{$f}`, why: 'You added the kitchen cost.', fix: 'Subtract it on every day.' },
        { id: 'g-m3', at: 'g', wrong: (i) => `({$p}-{$c})*MAX({d.${i}},{$k})-{$f}`, why: 'You took the larger of demand and kitchen limit as the boxes sold. But the kitchen cannot sell more than it makes, and not more than people ask for.', fix: 'Take the smaller of the two: MIN(demand, limit).' },
        { id: 'g-m4', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$k})-({$p}-{$c})*MAX({d.${i}}-{$k},0)-{$f}`, why: 'You also subtracted the boxes above the limit. These sales are already gone, because you count only up to the limit.', fix: 'Leave that part out. A lost sale must be taken off only once.' },
        { id: 'g-m5', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({d.${i}},{$k})-{$f}/8`, why: 'You shared the kitchen cost over the days. But it is already the cost of one day.', fix: 'Subtract the full kitchen cost on every day.' },
        // some days in a row are all at the limit: an average of only these days shows the same number, so then it proves nothing
        ...([[2, 7], [3, 8], [4, 8], [1, 6], [1, 5], [3, 7], [1, 7], [2, 8]].some(([a, b]) => x.slice(a - 1, b).every((v) => v >= cap)) ? [] : [
          { id: 'g-m6', at: 'g', wrong: (i) => `({$p}-{$c})*{$k}-{$f}`, why: 'You sold the full limit on every day.', fix: 'On a quiet day you only sell what people ask for: MIN(demand, limit).' },
          { id: 'g-m7', at: 'g', wrong: (i) => `({$p}-{$c})*MIN({$ad},{$k})-{$f}`, why: 'You used the average demand on every day.', fix: 'Use the demand of the day in each row.' } ]),
        { id: 'av-m1', at: 'av', wrong: 'SUM({g})', why: 'You added the profits of all days.', fix: 'Use AVERAGE.' },
        { id: 'av-m2', at: 'av', wrong: 'MEDIAN({g})', why: 'This is the middle profit, not the average.', fix: 'Use AVERAGE.' },
        { id: 'av-m3', at: 'av', wrong: 'AVERAGE({g.1},{g.2},{g.3},{g.4},{g.5},{g.6},{g.7})', why: 'You left out the last day.', fix: 'Use the profits of all days.' },
        { id: 'av-m4', at: 'av', wrong: '(MIN({g})+MAX({g}))/2', why: 'You took the middle between the worst and the best day.', fix: 'Use the average of all days.' },
        { id: 'av-m5', at: 'av', wrong: '({p}-{c})*AVERAGEIF({d},"<="&{k})-{f}', why: 'You left out the busy days. On these days the kitchen earns too: it sells up to its limit.', fix: 'Use the profit of every day in the average.' },
        { id: 'gap-m1', at: 'gap', wrong: '{own}/{av}-1', why: 'This is the difference as a percent.', fix: 'The question asks for money. Subtract only.' },
        { id: 'gap-m2', at: 'gap', wrong: '({own}-{av})/{own}', why: 'This is the difference as a share.', fix: 'The question asks for money. Subtract only.' },
        { id: 'gap-m3', at: 'gap', wrong: '({own}-{av})*8', why: 'You multiplied by the number of days.', fix: 'Compare the two profits for one day.' },
        { id: 'gap-m4', at: 'gap', wrong: '({own}-{av})/8', why: 'You divided by the number of days. The two profits are already for one day.', fix: 'Subtract only.' },
        { id: 'gap-m5', at: 'gap', wrong: '{ad}-{k}', why: 'You compared the demand with the limit.', fix: 'Compare the two profits.' },
        { id: 'gap-m6', at: 'gap', wrong: '{own}+{av}', why: 'You added the two profits.', fix: 'Subtract the true average from the owner’s number.' },
        // round 5
        ...(() => { const c = {}; x.forEach((v) => { c[v] = (c[v] || 0) + 1; }); const top = Math.max(...Object.values(c)), m = +Object.keys(c).filter((k) => c[k] === top)[0], i = x.indexOf(m); return top > 1 ? [{ id: 'ad-mode', at: 'ad', wrong: `{d.${i + 1}}+0`, why: 'You took a demand that comes more than once in the list. But the average must use all eight days.', fix: 'Use AVERAGE with all days.' }] : []; })(),
        { id: 'own-limavg', at: 'own', wrong: '({p}-{c})*AVERAGE({ad},{k})-{f}', why: 'You took the middle between average demand and kitchen limit as the boxes sold.', fix: 'Take the smaller of the two: the kitchen cannot make more than its limit.' },
      ],
      meaning: (v) => `On busy days the kitchen is full and the extra demand is lost. On quiet days the profit falls with every box you do not sell. The good days cannot make up for the bad ones, so the true average is lower: ${n(v('av'), 0)} a day, not ${n(v('own'), 0)}. The owner should plan with ${n(v('av'), 0)}.`,
    };
  },
};

// put the runs into classes and read the picture
const picture = {
  id: 'risk-picture', title: 'Draw the risk picture', ch: 'The results',
  gen(r) {
    const f = firm(r), N = 30, w = r.pick([20, 50, 100]), below = r.pick([1, 2]), lo = Array.from({ length: 5 }, (_, i) => (i - below) * w), mid = lo[2] + w / 2 + r.step(-0.5, 0.5, 0.1) * w, z = () => { let t = 0; for (let i = 0; i < 12; i++) t += r.next(); return t - 6; };
    const x = Array.from({ length: N }, () => { let q = 0; do q = Math.round(mid + 1.05 * w * z()); while (q < lo[0] || q >= lo[4] + w || q % w === 0); return q; }), ask = r.pick([1, 2, 4, 5]), names = lo.map((q) => `${s(q, 0)} to below ${s(q + w, 0)}`);
    return {
      text: `<p>${f} has simulated the profit of a new shop ${N} times. The results are on the sheet (1,000 DKK). A long list says little, so you want a picture for the report.</p><p>Put the results into the five classes on the sheet. Each class goes from its lower border to <b>below</b> its upper border. Count the runs in each class and work out their share of all runs. Then say what the picture shows.</p>`,
      how: 'Count with two tests at the same time: at or above the lower border, and below the upper border. In Excel: =COUNTIFS(results,">="&lower,results,"<"&upper). Put $ signs on the results and fill down. A share is the count divided by all runs.',
      vars: `${N} runs · classes: ${names.join(' · ')}`,
      data: [['Lower border', 'Upper border'], ...lo.map((q, i) => [K(`lo.${i + 1}`, q), K(`hi.${i + 1}`, q + w)]), ['Profit in each run'], ...x.map((v, i) => [K(`x.${i + 1}`, v)])],
      along: 'lo',
      steps: [
        B('c', 5, 'Runs in the class', (i) => `COUNTIFS({$x},">="&{lo.${i}},{$x},"<"&{hi.${i}})`, 'at or above the lower border and below the upper border', 'int'),
        B('h', 5, 'Share of all runs', (i) => `{c.${i}}/COUNT({$x})`, 'count ÷ all runs', 'pct'),
        S('pl', 'Chance of a loss', `SUM({h.1}:{h.${below}})`, `the shares of the classes below 0`, 'pct'),
      ],
      check: (v) => [1, 2, 3, 4, 5].every((i) => v(`c.${i}`) > 0) && [1, 2, 3, 4, 5].filter((i) => v(`c.${i}`) === v(`c.${ask}`)).length === 1 && Math.abs(v('pl') - 0.15) > 0.02 && Math.abs(v('pl') - 0.4) > 0.02,
      answers: [{ label: `Runs in the class ${names[ask - 1]}`, of: `c.${ask}`, dp: 0 }, { label: `Share of the runs in the class ${names[2]}`, of: 'h.3', kind: 'pct', how: 'Divide the runs in this class by all runs.' }, { label: 'Chance of a loss', of: 'pl', kind: 'pct', how: 'Which classes lie below 0? Add their shares.' },
        { kind: 'choice', make: (v) => { const q = v('pl'), y = q < 0.15 ? 0 : q < 0.4 ? 1 : 2, no = `Look at the bars left of 0. Together they are ${p(q, 0)} of the runs.`; return choose('Which sentence describes the picture?', [['A loss is rare, and most runs earn money', y === 0 ? `Only ${p(q, 0)} of the runs are below 0.` : no], ['Most runs earn money, but a loss is a real risk', y === 1 ? `${p(q, 0)} of the runs are below 0. A report must say this.` : no], ['A loss is about as likely as a profit, or more likely', y === 2 ? `${p(q, 0)} of the runs are below 0.` : no]], y, { how: 'Add the shares of the classes below 0. Then compare them with the rest.' }); } }],
      slips: [
        { id: 'c-low', at: 'c', wrong: (i) => `COUNTIF({$x},"<"&{hi.${i}})`, why: 'You counted all runs below the upper border. This also counts the runs of the lower classes.', fix: 'Use two tests: at or above the lower border, and below the upper border.' },
        { id: 'c-high', at: 'c', wrong: (i) => `COUNTIF({$x},">="&{lo.${i}})`, why: 'You counted all runs above the lower border. This also counts the runs of the higher classes.', fix: 'Use two tests: at or above the lower border, and below the upper border.' },
        { id: 'h-class', at: 'h', wrong: (i) => `{c.${i}}/5`, why: 'You divided by the number of classes.', fix: 'Divide by the number of runs.' },
        { id: 'pl-one', at: 'pl', wrong: `{h.${below === 1 ? 2 : below}}`, why: below === 1 ? 'This class starts at 0. It has no loss in it.' : 'This is only one of the classes below 0.', fix: 'Add the shares of all classes below 0.' },
        { id: 'pl-count', at: 'pl', wrong: `SUM({c.1}:{c.${below}})`, why: 'This is the number of runs with a loss. A chance is a share.', fix: 'Divide by all runs.' },
        { id: 'pl-first', at: 'pl', wrong: `SUM({h.1}:{h.${below + 1}})`, why: 'You also added the class that starts at 0. It has no loss in it.', fix: 'Add only the classes whose upper border is 0 or lower.' },
      ],
      pictureText: '<b>The picture.</b> Each bar is one class. The bars below 0 are red-brown.',
      picture: (v) => bars(lo.map((q, i) => [`${s(q, 0)} to ${s(q + w, 0)}`, v(`c.${i + 1}`), q < 0 ? 'clay' : 'sage']), { x: 'profit', y: 'number of runs' }),
      meaning: (v) => `Most runs are near the middle, and few are at the ends. In the report, show the picture and say two things in words: where most of the results are, and that the chance of a loss is ${p(v('pl'), 0)}. Here there are only ${N} runs. With 1,000 runs the picture is much smoother.`,
    };
  },
};

const bank = [
  ['What does =RAND() give?', [['A number between 0 and 1, all equally likely', 'You then turn it into the value you need.'], ['A whole number between 1 and 100, all equally likely', 'That would be RANDBETWEEN(1,100).'], ['A number from a bell curve around 0', 'You need NORM.S.INV(RAND()) for that.'], ['The same number every time', 'It draws a new number each time Excel calculates.']]],
  ['You want a 95% margin that is half as wide. How many runs do you need?', [['Four times as many', 'The margin falls with the square root of n.'], ['Twice as many, because half of 2 is 1', 'This only makes it about 30% smaller.'], ['Half as many', 'Fewer runs make the margin wider.'], ['Ten times as many', 'This is more than you need.']]],
  ['Why simulate instead of using the average of each input?', [['You see the risk, and you avoid the flaw of averages', 'The average input does not always give the average output.'], ['It takes away the uncertainty, so you can plan with one number', 'It shows the uncertainty. It does not take it away.'], ['It makes the profit higher', 'It only describes the profit better.'], ['It needs no assumptions about the inputs, only a computer', 'You still choose how each input behaves (uniform, normal or a list). That is a big assumption.']]],
  ['In your simulation 80 of 1,000 runs lose money. What is the chance of a loss?', [['About 8%', '80 ÷ 1,000.'], ['About 80%', 'You have to divide by the number of runs.'], ['About 0.8%', 'Check the division again.'], ['Nobody can say, because the runs are random', 'The share of runs is a good estimate.']]],
  ['Which rule for the input fits best: “somewhere between 10 and 20 days, we have no idea where”?', [['Uniform from 10 to 20', 'All values are equally likely.'], ['Normal with mean 15 and sd 2', 'That says values near 15 are more likely.'], ['Always 15 days', 'This removes the uncertainty.'], ['10 days or 20 days, 50% each', 'Then 15 days could never happen.']]],
  ['The 5th percentile of the profit is −40. What does it mean?', [['In 5% of the runs the profit was below −40', 'It describes a really bad case.'], ['The profit is −40 in exactly 5 runs', 'It is a border, not a number of runs.'], ['The chance of a loss is 5%', 'The chance of a loss is higher, because −40 is already below 0.'], ['The average loss in the bad runs is 40', 'It says nothing about the average.']]],
  ['You press F9 and all your results change a little. What is right?', [['This is normal: RAND draws new numbers', 'Copy the random numbers and paste them as values if you want to keep them.'], ['Your model has a mistake that you must find first', 'The numbers are random, so small changes are fine.'], ['You must type all results by hand', 'Paste Special → Values does this for you.'], ['You have too many runs', 'More runs make the changes smaller.']]],
  ['You do 10,000 runs instead of 100. What gets smaller?', [['The margin around the average', 'It becomes 10 times smaller, because √100 = 10.'], ['The risk of the project', 'More runs show the same risk more exactly.'], ['The standard deviation of the profits', 'It stays about the same. It describes the project, not the number of runs.'], ['The chance of a loss', 'It stays about the same. You only know it better.']]],
  ['A café has 40 seats. The number of guests is 40 on average, but it varies a lot. How many seats are sold on average?', [['Fewer than 40', 'On busy days it cannot sell more than 40, and on quiet days it sells less.'], ['Exactly 40, because the average fits the seats', 'This is the flaw of averages.'], ['More than 40', 'There are only 40 seats.'], ['About 80', 'There are only 40 seats.']]],
  ['You compare two plans with a simulation. What is a good idea?', [['Use the same random numbers for both plans', 'Then the difference comes from the plans, not from luck.'], ['Use new random numbers for the second plan, to be fair', 'Then one plan can just be lucky.'], ['Give the riskier plan more runs', 'Both plans should get the same runs.'], ['Stop as soon as your favourite plan is ahead', 'Decide the number of runs before you start.']]],
  ['What is u = 0.5 in =NORM.INV(u, 200, 30)?', [['It gives the mean, 200', 'Half of the bell curve is below the mean.'], ['It gives half of the mean, 100', 'u is a chance, not a share of the mean.'], ['It gives 215, half a standard deviation above the mean', 'u = 0.5 is exactly the middle.'], ['It gives an error', 'All numbers between 0 and 1 work.']]],
  ['The histogram has a long tail to the left. What does it tell you?', [['There is a small chance of a very bad result', 'The average alone would hide this.'], ['The simulation needs to be done again', 'A long tail is a result, not a mistake.'], ['Most of the runs lost money', 'Most runs are where the high bars are.'], ['The average is the highest bar', 'With a long tail to the left, the average is pulled down.']]],
];

export default topic(5, 'Monte Carlo simulation', 'Random inputs · many runs · risk · flaw of averages', recap, [draw, runs, report, picture, ci, flaw, quiz('quiz-simulation', 'Quick quiz: simulation', bank)]);
