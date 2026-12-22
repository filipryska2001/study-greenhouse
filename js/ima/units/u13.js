// Unit 13: necessary condition analysis
import { mc, mcg, cal, read, order, table, f2, f3 } from '../kit.js';
import { scatter } from '../figs.js';

const size = (d) => (d < 0.1 ? 0 : d < 0.3 ? 1 : d < 0.5 ? 2 : 3);
const NN = 'NN';

export default {
  n: 13, id: 'nca', title: 'Necessary condition analysis', blurb: 'Not "more is better" but "without this, it cannot happen".',
  lesson: [
    { t: 'Must have or nice to have?', c: '13-logic', h: `
      <p>Regression and PLS-SEM ask: does <b>more X</b> give <b>more Y</b> on average? <b>NCA</b> asks something else: <b>can Y happen without X?</b></p>
      <div class="imaex"><b>Baking a cake.</b> Without flour there is no cake. Flour is <b>necessary</b>. But a kilo of flour alone is not a cake. It is not <b>sufficient</b> (enough alone). And more sugar cannot replace the missing flour.</div>
      <p>So a necessary condition works like a <b>bottleneck</b>. If it is missing, the outcome is blocked, and nothing else can make up for it. If it is there, the outcome is possible, but not promised.</p>` },
    { t: 'Look at the empty corner', c: '13-corner', h: `
      ${scatter('nca')}
      <p>If trust is necessary for loyalty, then nobody with low trust has high loyalty. So the <b>upper left corner is empty</b>.</p>
      <p>The line at the edge of the empty area is the <b>ceiling line</b>. Compare: a regression line goes through the <b>middle</b> of the dots. A ceiling line lies <b>on top</b>. It shows the highest Y that is possible for each X.</p>
      <p>So a few top dots decide where the line lies. One strange person in the empty corner can change the result. Look closely at such dots: is it a mistake in the data?</p>` },
    { t: 'Two ceiling lines', c: '13-ceiling', h: `
      <ul><li><b>CE-FDH</b>: a line like <b>stairs</b>. It touches the top dots exactly. Use it when the data has <b>few levels</b> (like a 1 to 5 scale) or the edge is not straight.</li>
      <li><b>CR-FDH</b>: a <b>straight</b> line through the edge of the stairs. Use it when there are <b>many levels</b>. A few dots may lie above it.</li></ul>
      <p>How to remember it: the <b>R</b> in CR stands for <b>regression</b>, and a regression line is straight. The E in CE stands for envelopment: the stairs wrap tightly around the dots. (FDH = free disposal hull, the name of the stairs method.)</p>
      <p><b>Ceiling accuracy</b> = the share of dots on or below the line. For CE-FDH it is always 100%. For CR-FDH it should be close to 100%, for example above 95%.</p>` },
    { t: 'How big is the effect? d', c: '13-dread', h: `
      <p><b>d = empty area ÷ whole area</b> where dots could be. The whole area is called the <b>scope</b>: (highest X − lowest X) × (highest Y − lowest Y).</p>
      <div class="imatw"><table class="data"><tr><th>d</th><th>Effect</th></tr><tr><td>below 0.1</td><td>small (too small to call X necessary)</td></tr><tr><td>from 0.1, but below 0.3</td><td>medium</td></tr><tr><td>from 0.3, but below 0.5</td><td>large</td></tr><tr><td>0.5 or more</td><td>very large</td></tr></table></div>
      <p>To say "X is necessary for Y" you need <b>three</b> things:</p>
      <ol><li>a good reason from <b>theory</b></li><li><b>d of 0.1 or more</b></li><li><b>p below 0.05</b> in the <b>permutation test</b></li></ol>
      <p>In this test the computer mixes the X and Y values of the people at random, again and again. This breaks every real link. Then it counts how often an empty corner as big as yours still appears. If this is rare, p is small, and your corner is not just luck.</p>` },
    { t: 'The bottleneck table', c: '13-bottle', h: `
      <p>This is the most useful table for a manager. It says: for this level of the outcome, how much of each condition do you need <b>at least</b>?</p>
      <div class="imatw"><table class="data"><tr><th>Loyalty</th><th>Trust</th><th>Quality</th></tr><tr><td>50%</td><td>NN</td><td>10%</td></tr><tr><td>80%</td><td>35%</td><td>30%</td></tr><tr><td>100%</td><td>60%</td><td>45%</td></tr></table></div>
      <p><b>NN</b> = not necessary at this level. For 80% loyalty, a customer needs at least 35% trust <b>and</b> at least 30% quality.</p>
      <p><b>Percent of what?</b> Not of the people. 0% is the lowest value in the data and 100% is the highest. If trust goes from 1 to 5, then 35% is 35% of the way: 1 + 0.35 × 4 = 2.4.</p>` },
    { t: 'NCA together with PLS-SEM', c: '13-combo', h: `
      <p>The two methods answer different questions. Together they tell more. You run PLS-SEM first, check the measures, save the <b>scores of the constructs</b> and use them in NCA.</p>
      <div class="imatw"><table class="data imat"><tr><td></td><th>Necessary</th><th>Not necessary</th></tr>
      <tr><td><b>Path significant</b></td><td>You must have a minimum. After that, more is better.</td><td>More is better, but you can do without it.</td></tr>
      <tr><td><b>Path not significant</b></td><td>You must have a minimum. More than this does not help.</td><td>It does not matter here.</td></tr></table></div>
      <p>The teacher responsible for the course has published on exactly this combination, so expect it in the course.</p>` },
  ],
  items: [
    mc('13-logic', 'What does "trust is necessary for loyalty" mean?', 'Without enough trust there is no high loyalty', [
      ['More trust always gives more loyalty on average', 'This is the logic of regression and PLS-SEM.'],
      ['With enough trust there is always high loyalty', 'This would be <b>sufficient</b>. Necessary does not promise the outcome.'],
      ['Trust can be replaced by a very low price', 'A necessary condition cannot be replaced.']],
      'Trust is a bottleneck. If it is missing, high loyalty is blocked.', 'Think of flour and cake.'),
    read('13-necsuf', 'Necessary or sufficient?', (r) => {
      const all = r.shuffle([['Without a passport you cannot fly to Japan. With it, you still need a ticket. A passport is …', 0, 'You cannot do without it, but it is not enough.'], ['If you win 100 million, you are rich. But you can also get rich in other ways. Winning is …', 1, 'It is enough alone, but there are other ways.'], ['Without electricity the e-bike motor does not run. But electricity alone does not make it run. Electricity is …', 0, 'It must be there, but it is not enough.'], ['Being in Odense means that you are in Denmark. But you can be in Denmark in other cities. Being in Odense is …', 1, 'It is enough to be in Denmark, but not needed.'], ['To pass the course you must take the test. But taking it does not mean you pass. Taking the test is …', 0, 'No test, no pass. But it is no promise.']]).slice(0, 3);
      return { q: 'Is it necessary or sufficient?', parts: all.map(([label, a, why]) => ({ label, o: ['Necessary', 'Sufficient'], a, why })), hint: 'Necessary: not possible without it. Sufficient: enough alone.' }; }),
    mc('13-corner', 'Which part of the scatter plot is empty when X is necessary for a high Y?', 'Upper left', [['Upper right', 'High X and high Y is exactly what you expect to see.'], ['Lower left', 'Low X and low Y is normal.'], ['Lower right', 'High X and low Y is allowed. Necessary does not promise the outcome.']],
      'Upper left = low X and high Y. If X is necessary, this cannot happen.', 'Which corner has low X and high Y?'),
    mc('13-line', 'What is the difference between a regression line and a ceiling line?', 'Regression goes through the middle, ceiling lies on top', [
      ['Regression lies on top, ceiling goes through the middle of dots', 'It is the other way round.'],
      ['Regression is for numbers, ceiling is only used for the names', 'Both need numbers.'],
      ['Regression is always straight, ceiling is always like stairs', 'CR-FDH is a straight ceiling line.']],
      'The regression line shows the average. The ceiling line shows the highest Y that is possible for each X.', 'One shows the average, one shows what is possible.'),
    mc('13-ceiling', 'Your answers are on a 1 to 5 scale. Which ceiling line fits best?', 'CE-FDH, the stairs', [
      ['CR-FDH, the straight line', 'This one is better when there are many different levels.'],
      ['OLS, the regression line', 'This is not a ceiling line. It goes through the middle.'],
      ['The scree plot line', 'This is from factor analysis.']],
      'Few levels: use CE-FDH. Many levels: use CR-FDH. If you are not sure, run both and compare.', 'Does the data have few or many levels?'),
    cal('13-scope', 'Effect size d', (r) => {
      const xm = r.pick([1, 2]), xM = r.pick([6, 7]), ym = r.pick([1, 2]), yM = 7, sc = (xM - xm) * (yM - ym), c = +(sc * r.pick([0.06, 0.14, 0.22, 0.27, 0.36, 0.41])).toFixed(1);
      return { q: `Trust goes from <b>${xm} to ${xM}</b> in your data, and loyalty from <b>${ym} to ${yM}</b>. The empty area above the ceiling line is <b>${c}</b>. What is the effect size d?`, label: 'd', dp: 3, steps: [{ t: 'Find the scope: (highest X − lowest X) × (highest Y − lowest Y)', x: `(${xM} - ${xm}) * (${yM} - ${ym})` }, { t: 'Divide the empty area by the scope. The result is the empty share. Then name the size: below 0.1 small, from 0.1 medium, from 0.3 large, from 0.5 very large', x: `${c} / {1}` }],
        mist: [[c / (xM * yM), 'You used the highest values only. The scope goes from the lowest to the highest value.'], [sc / c, 'You turned it around. The empty area goes on top.'], [(sc - c) / sc, 'This is the share that is <b>not</b> empty. d is the empty share.']],
        hints: ['d is the share of the whole area that is empty.', `Empty area = ${c}. X goes from ${xm} to ${xM}, Y from ${ym} to ${yM}. The scope is width times height.`] }; }),
    read('13-dread', 'Is it a necessary condition?', (r) => {
      const n = r.shuffle(['Trust', 'Quality', 'Price', 'Service']), rows = r.shuffle([[r.pick([0.18, 0.24, 0.33]), r.pick([0.001, 0.004, 0.012]), 0, ''], [r.pick([0.05, 0.07, 0.08]), r.pick([0.012, 0.03]), 1, ''], [r.pick([0.13, 0.17]), r.pick([0.09, 0.14, 0.22]), 1, ''], [r.pick([0.02, 0.03]), r.pick([0.31, 0.48]), 1, '']]);
      return { q: 'There is a good theory for each one. Which conditions are necessary for loyalty?', table: table(['Condition', 'd', 'p-value'], rows.map((x, i) => [n[i], f2(x[0]), f3(x[1])])), parts: rows.map((x, i) => ({ label: n[i], o: ['Necessary', 'Not shown'], a: x[2], why: x[0] < 0.1 && x[1] < 0.05 ? `p is fine, but d = ${f2(x[0])} is below 0.1. The effect is too small.` : x[0] >= 0.1 && x[1] < 0.05 ? `d = ${f2(x[0])} is 0.1 or more, and p = ${f3(x[1])} is below 0.05.` : x[0] >= 0.1 ? `d is big enough, but p = ${f3(x[1])} is above 0.05. The empty corner can be luck.` : 'd is too small and p is too high.' })), hint: 'You need both: d of 0.1 or more, and p below 0.05.' }; }),
    mcg('13-dsize', 'Name the size of d', (r) => {
      const d = r.pick([0.06, 0.14, 0.22, 0.34, 0.42, 0.56]), k = size(d), N = ['Small', 'Medium', 'Large', 'Very large'], L = ['below 0.1', '0.1 to 0.3', '0.3 to 0.5', '0.5 or more'];
      return { q: `An NCA gives <b>d = ${f2(d)}</b>. What size is this?`, right: N[k], wrong: N.map((x, i) => [x, `${x} means ${L[i]}.`]).filter((_, i) => i !== k), why: `${N[k]} means ${L[k]}.`, hint: 'Below 0.1 is small. Medium starts at 0.1, large at 0.3 and very large at 0.5.' }; }),
    mc('13-perm', 'What does the permutation test in NCA tell you?', 'If the empty corner could be just luck', [
      ['If the data follows a normal curve', 'NCA does not need normal data.'],
      ['If more X gives more Y on average', 'This is a question for regression or PLS-SEM.'],
      ['If the questions agree with each other', 'This is reliability.']],
      'The computer mixes X and Y again and again. If an empty corner this big often comes up by luck, p is high.', 'The computer mixes X and Y at random, so every real link is gone. Then it looks if an empty corner still appears.'),
    read('13-bottle', 'Read a bottleneck table', (r) => {
      const t = r.pick([20, 25]), rows = [['60%', NN, NN, '10%'], ['80%', `${t}%`, NN, '30%'], ['100%', `${t + 35}%`, '15%', '45%']];
      return { q: 'How much do you need at least? NN = not necessary. The percentages go from the lowest value in the data (0%) to the highest (100%). "Price" is how good people find the price.', table: table(['Loyalty', 'Trust', 'Price', 'Quality'], rows), parts: [
        { label: 'Which conditions are necessary for 60% loyalty?', o: ['Only quality', 'Trust and quality', 'All three'], a: 0, why: 'In the 60% row, trust and price are NN. Only quality has a number.' },
        { label: 'A customer has 40% trust, 5% price and 35% quality. What is the highest level that is possible?', o: ['60%', '80%', '100%'], a: 1, why: `For 80% you need ${t}% trust and 30% quality. This is OK. For 100% trust, price and quality are all too low.` },
        { label: 'How much trust do you need for 100% loyalty?', o: [`${t}%`, `${t + 35}%`, '45%'], a: 1, why: `Look in the 100% row and the trust column: ${t + 35}%.` }], hint: 'Go to the row of the outcome level. Every condition in this row must be reached.' }; }),
    mc('13-nn', 'What does "NN" mean in a bottleneck table?', 'At this level, the condition is not necessary', [
      ['There was no number in the data for this level', 'NN is a real result, not a missing one.'],
      ['The condition must be as high as possible here', 'It is the opposite. Any level is OK.'],
      ['The effect of the condition is negative here', 'NN says nothing about minus or plus.']],
      'You can reach this level of the outcome with any level of the condition.', 'NN = not n…'),
    read('13-combo', 'PLS-SEM and NCA together', (r) => {
      const n = r.shuffle(['Trust', 'Quality', 'Price', 'Design']), O = ['Minimum, then more is better', 'More is better, not a must', 'Minimum only', 'Does not matter'];
      const rows = r.shuffle([[0.38, 0.001, 0.24, 0.002, 0], [0.31, 0.003, 0.04, 0.21, 1], [0.05, 0.44, 0.19, 0.008, 2], [0.03, 0.62, 0.02, 0.51, 3]]);
      const W = ['Significant path and necessary.', 'Significant path, but not necessary (d below 0.1 and p too high).', 'The path is not significant, but the condition is necessary. You need the minimum. More does not help.', 'Neither a significant path nor necessary.'];
      return { q: 'What does it mean for each driver of loyalty? Level: 5%.', table: table(['Driver', 'Path', 'p (path)', 'd', 'p (d)'], rows.map((x, i) => [n[i], f3(x[0]), f3(x[1]), f2(x[2]), f3(x[3])])), parts: rows.map((x, i) => ({ label: n[i], o: O, a: x[4], why: W[x[4]] })), hint: 'Path significant = more is better. d of 0.1 or more with a small p = you need a minimum.' }; }),
    mc('13-data', 'What data do you use when you run NCA after PLS-SEM?', 'The scores of the constructs', [['The p-values of the paths', 'These are results, not data for each person.'], ['The average of all people', 'NCA needs a dot for each person.'], ['Only the people with high Y', 'You need everybody to see the empty corner.']],
      'PLS-SEM gives every person a score for trust, loyalty and so on. These are the dots in the NCA plot.', 'Each dot in the plot is one person.'),
    mc('13-replace', 'Trust is necessary for loyalty, and a customer has almost no trust. The firm gives a big discount. What does NCA say?', 'The discount cannot make up for it', [
      ['The discount replaces the missing trust', 'This is regression logic, where one plus can balance one minus.'],
      ['The discount will raise the trust level', 'NCA does not say anything about this.'],
      ['The discount is now necessary as well', 'You would have to test this.']],
      'A necessary condition is a bottleneck. As long as it is missing, high loyalty is blocked.', 'Can more sugar replace the flour?'),
    mc('13-outlier', 'Why should you look closely at single unusual people in NCA?', 'One dot in the empty corner can change d', [
      ['One dot can change the average of the sample', 'NCA does not work with the average.'],
      ['One dot makes the sample too small to use', 'The size of the sample does not change much.'],
      ['One dot can make the questions unreliable', 'Reliability is checked before, with all people.']],
      'The ceiling line lies on the top dots. So a few people decide where it is. Check if they are mistakes, but do not delete them only because d looks better.', 'Which dots decide where the ceiling line lies?'),
    order('13-steps', 'The steps of an NCA', 'Put the steps in the right order.', ['Write a hypothesis: "X is necessary for Y"', 'Collect the data', 'Look at the scatter plot', 'Draw the ceiling line', 'Calculate d and its p-value', 'Read the bottleneck table'], 'Theory first. And the bottleneck table only makes sense if the condition is really necessary.', 'First you see the corner, then you measure it.'),
  ],
  cards: [
    ['Necessary or sufficient: flour for a cake?', 'Necessary. Without it no cake, but alone it is not enough.'],
    ['Which corner is empty?', 'Upper left (low X, high Y).'],
    ['CE-FDH or CR-FDH: which one is straight?', 'CR-FDH, for many levels. CE-FDH is like stairs, for few levels.'],
    ['d: how to calculate it', 'Empty area ÷ scope (whole area).'],
    ['d: the limits', 'Below <b>0.1</b> small, from 0.1 medium, from <b>0.3</b> large, from <b>0.5</b> very large', 1],
    ['When do you call X necessary?', 'Good theory, <b>d of 0.1 or more</b>, and <b>p below 0.05</b>.', 1],
    ['NN in a bottleneck table', 'Not necessary at this level.'],
  ],
};
