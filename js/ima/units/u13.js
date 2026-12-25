// Unit 13: necessary condition analysis
import { mc, mcg, cal, read, order, table, f2, f3, runSteps } from '../kit.js';
import { scatter } from '../figs.js';

const size = (d) => (d < 0.1 ? 0 : d < 0.3 ? 1 : d < 0.5 ? 2 : 3);
const NN = 'NN';
// draws new numbers until all typical mistakes and half-way results are different, so that the student always gets the fitting text
const apart = (m) => {
  const far = (a, b, k) => Math.abs(a - b) > Math.max(1.7 * 10 ** -k, 0.004 * Math.max(Math.abs(a), Math.abs(b))), half = runSteps(m.steps).slice(0, -1);
  return m.mist.every(([a], i) => m.mist.slice(i + 1).every(([b]) => far(a, b, Math.max(m.dp, 2))) && half.every((s) => far(a, s.v, 3)));
};
const clean = (make) => (r, k) => { let m; for (let i = 0; i < 80; i++) { m = make(r, k); if (apart(m)) break; } return m; };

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
      <div class="imatw"><table class="data imat"><tr><th>d</th><th>Effect</th></tr><tr><td>below 0.1</td><td>small (too small to call X necessary)</td></tr><tr><td>from 0.1, but below 0.3</td><td>medium</td></tr><tr><td>from 0.3, but below 0.5</td><td>large</td></tr><tr><td>0.5 or more</td><td>very large</td></tr></table></div>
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
      ['More trust always gives more loyalty on average', '"More gives more on average" is the question of regression and PLS-SEM. NCA asks something else: can it happen <b>without</b> trust?'],
      ['With enough trust there is always high loyalty', 'This would be <b>sufficient</b>. Necessary does not promise the outcome.'],
      ['Trust can be replaced by a very low price', 'A necessary condition cannot be replaced. It is like flour for a cake: more sugar does not help when the flour is missing.']],
      'Trust is a bottleneck. If it is missing, high loyalty is blocked.', 'Think of flour and cake.'),
    read('13-necsuf', 'Necessary or sufficient?', (r) => {
      const all = r.shuffle([['Without a passport you cannot fly to Japan. With it, you still need a ticket. A passport is …', 0, 'You cannot fly without it, but it is not enough.', 'Sufficient means that it is enough alone. But with only a passport you cannot fly, you also need a ticket.'], ['If you win 100 million, you are rich. But you can also get rich in other ways. Winning is …', 1, 'It is enough alone, but there are other ways.', 'Necessary means that you cannot get rich without it. But you can also get rich in other ways.'], ['Without electricity the e-bike motor does not run. But electricity alone does not make it run. Electricity is …', 0, 'It must be there, but it is not enough.', 'Sufficient means that it is enough alone. But electricity alone does not make the motor run.'], ['Being in Odense means that you are in Denmark. But you can be in Denmark in other cities. Being in Odense is …', 1, 'If you are in Odense, this is enough to be in Denmark. But it is not needed.', 'Necessary means that you cannot be in Denmark without being in Odense. But you can also be in another city in Denmark.'], ['To pass the course you must take the test. But taking it does not mean you pass. Taking the test is …', 0, 'Without the test you cannot pass. But the test alone is no promise.', 'Sufficient means that it is enough alone. But if you take the test, you can still fail.']]).slice(0, 3);
      return { q: 'Is it necessary or sufficient?', parts: all.map(([label, a, why, no]) => ({ label, o: ['Necessary', 'Sufficient'], a, no: { [1 - a]: no }, why })), hint: 'Necessary: not possible without it. Sufficient: enough alone.' }; }),
    mc('13-corner', 'Which part of the scatter plot is empty when X is necessary for a high Y?', 'Upper left', [['Upper right', 'Upper right means high X and high Y. This is allowed: X is there, so a high Y is possible.'], ['Lower left', 'Lower left means low X and low Y. This is normal: X is missing, so Y stays low.'], ['Lower right', 'Lower right means high X and low Y. This is allowed, because a necessary condition does not promise the outcome.']],
      'Upper left = low X and high Y. If X is necessary, this cannot happen.', 'Which corner has low X and high Y?'),
    mc('13-line', 'What is the difference between a regression line and a ceiling line?', 'Regression goes through the middle, ceiling lies on top', [
      ['Regression lies on top, ceiling goes through the middle of dots', 'You turned it around. The ceiling is on top, like in a room. The regression line shows the average, so it goes through the middle.'],
      ['Regression is for numbers, ceiling is only used for the names', 'Both lines need numbers for X and for Y. The difference is where they lie in the plot.'],
      ['Regression is always straight, ceiling is always like stairs', 'Not always. CE-FDH looks like stairs, but CR-FDH is a straight ceiling line. The difference is where the lines lie in the plot.']],
      'The regression line shows the average. The ceiling line shows the highest Y that is possible for each X.', 'One shows the average, one shows what is possible.'),
    mc('13-ceiling', 'Your answers are on a 1 to 5 scale. Which ceiling line fits best?', 'CE-FDH, the stairs', [
      ['CR-FDH, the straight line', 'The straight line is better when there are many different levels. A 1 to 5 scale has only five levels, so the stairs fit better.'],
      ['OLS, the regression line', 'This is not a ceiling line. It goes through the middle.'],
      ['The scree plot line', 'You use a scree plot in factor analysis, to choose the number of factors. It has nothing to do with the empty corner.']],
      'Few levels: use CE-FDH. Many levels: use CR-FDH. If you are not sure, run both and compare.', 'Does the data have few or many levels?'),
    cal('13-scope', 'Effect size d', clean((r) => {
      const xm = r.pick([1, 2]), xM = r.pick([6, 7]), ym = r.pick([1, 2]), yM = 7, sc = (xM - xm) * (yM - ym), c = +(sc * r.pick([0.06, 0.14, 0.22, 0.27, 0.36, 0.41])).toFixed(1);
      return { q: `Trust goes from <b>${xm} to ${xM}</b> in your data, and loyalty from <b>${ym} to ${yM}</b>. The empty area above the ceiling line is <b>${c}</b>. What is the effect size d?`, label: 'd', dp: 3, sheet: [[['Trust: lowest, highest', xm, xM], ['Loyalty: lowest, highest', ym, yM], ['Empty area', c]], ['=(C1-B1)*(C2-B2)', '=B3/{1}']], steps: [{ t: 'Find the scope: (highest X − lowest X) × (highest Y − lowest Y)', x: `(${xM} - ${xm}) * (${yM} - ${ym})` }, { t: 'Divide the empty area by the scope. The result is the empty share. Then name the size: below 0.1 small, from 0.1 medium, from 0.3 large, from 0.5 very large', x: `${c} / {1}` }],
        limits: [0, 1, 'd is a share of the whole area, so it is never below 0 and never above 1. Your number is not possible.'],
        mist: [[c / (xM * yM), `You used only the highest values for the whole area: ${xM} × ${yM}. Take away the lowest values first: (${xM} − ${xm}) × (${yM} − ${ym}).`], [sc / c, `You turned it around. The empty area (${c}) goes on top, and the whole area goes at the bottom.`], [(sc - c) / sc, `This is the share that is <b>not</b> empty. d is the empty share, so put the empty area (${c}) on top.`],
          [c / (xM - xm), `You divided only by the width (${xM} − ${xm}). The whole area is width <b>times</b> height: (${xM} − ${xm}) × (${yM} − ${ym}).`], [c / (xM - xm + yM - ym), `You added the width and the height. For an area you must multiply them: (${xM} − ${xm}) × (${yM} − ${ym}).`]],
        hints: ['d is the share of the whole area that is empty.', `Empty area = ${c}. X goes from ${xm} to ${xM}, Y from ${ym} to ${yM}. The scope is width times height.`] }; })),
    read('13-dread', 'Is it a necessary condition?', (r) => {
      const n = r.shuffle(['Trust', 'Quality', 'Price', 'Service']), rows = r.shuffle([[r.pick([0.18, 0.24, 0.33]), r.pick([0.001, 0.004, 0.012]), 0, ''], [r.pick([0.05, 0.07, 0.08]), r.pick([0.012, 0.03]), 1, ''], [r.pick([0.13, 0.17]), r.pick([0.09, 0.14, 0.22]), 1, ''], [r.pick([0.02, 0.03]), r.pick([0.31, 0.48]), 1, '']]);
      return { q: 'There is a good theory for each one. Which conditions are necessary for loyalty?', table: table(['Condition', 'd', 'p-value'], rows.map((x, i) => [n[i], f2(x[0]), f3(x[1])])), parts: rows.map((x, i) => ({ label: n[i], o: ['Necessary', 'Not shown'], a: x[2],
        no: x[2] === 0 ? { 1: 'You were too careful. Here all three things are there: a good theory, a d that is big enough, and a small p.' }
          : { 0: x[1] < 0.05 ? 'You looked only at p. You need both: d of 0.1 or more, and p below 0.05.' : x[0] >= 0.1 ? 'You looked only at d. You need both: d of 0.1 or more, and p below 0.05.' : 'For "necessary" you need d of 0.1 or more and p below 0.05. Here both are missing.' }, why: x[0] < 0.1 && x[1] < 0.05 ? `p is fine, but d = ${f2(x[0])} is below 0.1. The effect is too small.` : x[0] >= 0.1 && x[1] < 0.05 ? `d = ${f2(x[0])} is 0.1 or more, and p = ${f3(x[1])} is below 0.05.` : x[0] >= 0.1 ? `d is big enough, but p = ${f3(x[1])} is above 0.05. The empty corner can be luck.` : `d = ${f2(x[0])} is below 0.1, and p = ${f3(x[1])} is above 0.05.` })), hint: 'You need both: d of 0.1 or more, and p below 0.05.' }; }),
    mcg('13-dsize', 'Name the size of d', (r) => {
      const d = r.pick([r.step(0.03, 0.08, 0.01), r.step(0.12, 0.27, 0.01), r.step(0.32, 0.47, 0.01), r.step(0.52, 0.64, 0.01)]), k = size(d), N = ['Small', 'Medium', 'Large', 'Very large'], L = ['below 0.1', 'from 0.1, but below 0.3', 'from 0.3, but below 0.5', '0.5 or more'];
      return { q: `An NCA gives <b>d = ${f2(d)}</b>. What size is this?`, right: N[k], wrong: N.map((x, i) => [x, `"${x}" means ${L[i]}. Your d is ${f2(d)}, which is ${i < k ? 'higher' : 'lower'}.`]).filter((_, i) => i !== k), why: `"${N[k]}" means ${L[k]}, and ${f2(d)} fits here.`, hint: 'Below 0.1 is small. Medium starts at 0.1, large at 0.3 and very large at 0.5.' }; }),
    mc('13-perm', 'What does the permutation test in NCA tell you?', 'If the empty corner could be just luck', [
      ['If the data follows a normal curve', 'The test does not look at the shape of the data. NCA works without a normal curve.'],
      ['If more X gives more Y on average', '"More gives more on average" is a question for regression or PLS-SEM. NCA looks at the empty corner.'],
      ['If the questions agree with each other', 'This is reliability. You check it before NCA, for example with alpha. The permutation test is about the empty corner.']],
      'The computer mixes X and Y again and again. If an empty corner this big often comes up by luck, p is high.', 'The computer mixes X and Y at random, so every real link is gone. Then it looks if an empty corner still appears.'),
    read('13-bottle', 'Read a bottleneck table', (r) => {
      const t = 5 * r.int(4, 7), rows = [['60%', NN, NN, '10%'], ['80%', `${t}%`, NN, '30%'], ['100%', `${t + 35}%`, '15%', '45%']];
      // three customers: one who can reach only 60%, one 80% and one 100%
      const [T, P, Q, A] = r.pick([[10, 20, 35, 0], [t + 15, 5, 35, 1], [t + 45, 20, 50, 2]]);
      return { q: 'How much do you need at least? NN = not necessary. The percentages go from the lowest value in the data (0%) to the highest (100%). "Price" means how happy people are with the price.', table: table(['Loyalty', 'Trust', 'Price', 'Quality'], rows), parts: [
        { label: 'Which conditions are necessary for 60% loyalty?', o: ['Only quality', 'Trust and quality', 'All three'], a: 0, no: { 1: 'Look at trust in the 60% row. It says NN, and this means that trust is not necessary at this level.', 2: 'NN means "not necessary". In the 60% row, trust and price both say NN.' }, why: 'In the 60% row, trust and price are NN. Only quality has a number.' },
        { label: `A customer has ${T}% trust, ${P}% price and ${Q}% quality. What is the highest level that is possible?`, o: ['60%', '80%', '100%'], a: A,
          no: { 0: { 1: `For 80% loyalty, every number in this row must be reached. ${T}% trust is not enough, because you need ${t}%. More quality cannot make up for it.`, 2: `For 100% loyalty, every number in the last row must be reached. ${T}% trust is not enough there, because you need ${t + 35}%.` },
            1: { 0: `60% is possible, but the customer can go higher. Check the next row too: ${T}% trust is more than ${t}%, and ${Q}% quality is more than 30%.`, 2: `For 100% loyalty, every number in the last row must be reached. ${T}% trust is not enough there, because you need ${t + 35}%.` },
            2: { 0: 'This level is possible, but the customer can go higher. Check the next two rows too.', 1: `This level is possible, but the customer can go higher. Check the last row too: ${T}% trust, ${P}% price and ${Q}% quality are all above the numbers there.` } }[A],
          why: [`For 60% you need only 10% quality, and the customer has ${Q}%. For 80% you also need ${t}% trust. The customer has only ${T}%, so trust is the bottleneck.`, `For 80% you need ${t}% trust and 30% quality. The customer has more of both. For 100%, the trust, the price and the quality are all too low.`, `For 100% you need ${t + 35}% trust, 15% price and 45% quality. The customer has more of all three.`][A] },
        { label: 'How much trust do you need for 100% loyalty?', o: [`${t}%`, `${t + 35}%`, '45%'], a: 1, no: { 0: `You read the wrong row. ${t}% is the trust you need for 80% loyalty. Go one row down.`, 2: 'You are in the right row, but in the wrong column. 45% is the quality you need.' }, why: `Look in the 100% row and the trust column: ${t + 35}%.` }], hint: 'Go to the row of the outcome level. Every condition in this row must be reached.' }; }),
    mc('13-nn', 'What does "NN" mean in a bottleneck table?', 'At this level, the condition is not necessary', [
      ['There was no number in the data for this level', 'NN is a real result, not a missing number. It stands for "not necessary".'],
      ['The condition must be as high as possible here', 'It is the opposite. NN stands for "not necessary", so any level of the condition is OK here.'],
      ['The effect of the condition is negative here', 'NN stands for "not necessary". It does not say if an effect is plus or minus.']],
      'You can reach this level of the outcome with any level of the condition.', 'NN = not n…'),
    read('13-combo', 'PLS-SEM and NCA together', (r) => {
      const n = r.shuffle(['Trust', 'Quality', 'Price', 'Design']), O = ['Minimum, then more is better', 'More is better, not a must', 'Minimum only', 'Does not matter'];
      const pick = (...x) => r.pick(x), rows = r.shuffle([[pick(0.33, 0.38, 0.42), pick(0.001, 0.004), pick(0.18, 0.24, 0.31), pick(0.002, 0.011), 0], [pick(0.27, 0.31, 0.36), pick(0.003, 0.008), pick(0.03, 0.04, 0.06), pick(0.13, 0.21), 1], [pick(0.04, 0.05, 0.07), pick(0.29, 0.44), pick(0.16, 0.19, 0.27), pick(0.008, 0.021), 2], [pick(0.02, 0.03), pick(0.53, 0.62), pick(0.01, 0.02), pick(0.38, 0.51), 3]]);
      const W = ['The path is significant and the condition is necessary.', 'The path is significant, but the condition is not necessary (d is below 0.1 and its p is above 0.05).', 'The path is not significant, but the condition is necessary. So you need the minimum, but this data does not show that more than the minimum helps.', 'The path is not significant, and the condition is not necessary.'];
      // what the chosen option k says about the path or the minimum, but the numbers do not
      const no = (x) => Object.fromEntries([[1, 1], [1, 0], [0, 1], [0, 0]].map(([P, D], k) => {
        const p = x[1] < 0.05, d = x[2] >= 0.1 && x[3] < 0.05, t = [];
        if (!!P !== p) t.push(p ? `Look at the path: p is ${f3(x[1])}, so it is significant, and more is better.` : `Look at the path: p is ${f3(x[1])}, so it is not significant. You cannot say that more is better.`);
        if (!!D !== d) t.push(d ? `Look at d: it is ${f2(x[2])} with p = ${f3(x[3])}. This is above 0.1 and significant, so you need a minimum.` : `Look at d: it is only ${f2(x[2])} with p = ${f3(x[3])}, so a minimum is not shown.`);
        return [k, (t.length === 1 ? 'One half of your answer is right. ' : '') + t.join(' ')];
      }).filter(([k]) => k !== x[4]));
      return { q: 'What does it mean for each driver of loyalty? Level: 5%.', table: table(['Driver', 'Path', 'p (path)', 'd', 'p (d)'], rows.map((x, i) => [n[i], f3(x[0]), f3(x[1]), f2(x[2]), f3(x[3])])), parts: rows.map((x, i) => ({ label: n[i], o: O, a: x[4], no: no(x), why: W[x[4]] })), hint: 'Path significant = more is better. d of 0.1 or more with a small p = you need a minimum.' }; }),
    mc('13-data', 'What data do you use when you run NCA after PLS-SEM?', 'The scores of the constructs', [['The p-values of the paths', 'p-values are results for the whole sample. NCA needs a number for each single person, because each person is one dot in the plot.'], ['The average of all people', 'One average would give only one dot. NCA needs a dot for each person to see if the corner is empty.'], ['Only the people with high Y', 'You need everybody, not only the people with high Y. The plot must show low and high values, so that you can see which corner is empty.']],
      'PLS-SEM gives every person a score for trust, loyalty and so on. These are the dots in the NCA plot.', 'Each dot in the plot is one person.'),
    mc('13-replace', 'Trust is necessary for loyalty, and a customer has almost no trust. The firm gives a big discount. What does NCA say?', 'The discount cannot make up for it', [
      ['The discount replaces the missing trust', 'You think like in a regression, where a plus in one place can balance a minus in another. A necessary condition cannot be balanced by something else.'],
      ['The discount will raise the trust level', 'NCA does not say how to raise trust. It says that trust is the thing that is missing, and that a discount is not trust.'],
      ['The discount is now necessary as well', 'You do not know this. If a discount is necessary too, you would have to test it with its own NCA. What is missing here is trust.']],
      'A necessary condition is a bottleneck. As long as it is missing, high loyalty is blocked.', 'Can more sugar replace the flour?'),
    mc('13-outlier', 'Why should you look closely at single unusual people in NCA?', 'One dot in the empty corner can change d', [
      ['One dot can change the average of the sample', 'This is a problem for methods that use the average, like regression. NCA looks at the dots at the top edge, not at the average.'],
      ['One dot makes the sample too small to use', 'One person more or less hardly changes the size of the sample. But one dot can move the ceiling line.'],
      ['One dot can make the questions unreliable', 'You check reliability before NCA, with the answers of all people together. The danger here is the ceiling line.']],
      'The ceiling line lies on the top dots. So a few people decide where it is. Check if they are mistakes, but do not delete them only because d looks better.', 'Which dots decide where the ceiling line lies?'),
    order('13-steps', 'The steps of an NCA', 'Put the steps in the right order.', ['Write a hypothesis: "X is necessary for Y"', 'Collect the data', 'Look at the scatter plot', 'Draw the ceiling line', 'Calculate d and its p-value', 'Read the bottleneck table'], 'Theory first. And the bottleneck table only makes sense if the condition is really necessary.', 'First you see the corner, then you measure it.', [
      [0, 1, 'Write the hypothesis before you collect the data. First you need a reason from theory why Y cannot happen without X.'],
      [1, 2, 'Collect the data before you look at the scatter plot. Without data there are no dots to look at.'],
      [2, 3, 'Look at the scatter plot before you draw the ceiling line. First you see if the upper left corner is empty.'],
      [3, 4, 'Draw the ceiling line before you calculate d. d is the empty area above this line, so you need the line first.'],
      [4, 5, 'Read the bottleneck table last. It only makes sense when d and its p-value show that X is necessary.']]),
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
