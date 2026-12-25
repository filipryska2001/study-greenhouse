// Unit 13: necessary condition analysis
import { mc, mcg, cal, read, order, table, f2, f3, runSteps } from '../kit.js';
import { scatter } from '../figs.js';

const size = (d) => (d < 0.1 ? 0 : d < 0.3 ? 1 : d < 0.5 ? 2 : 3);
const NN = 'NN';
const cap = (t) => t[0].toUpperCase() + t.slice(1);
// n answers out of 0 ... k - 1, drawn freely, but never all the same. So nobody can guess the last line of a table
const mixed = (r, n, k) => { let a; do a = Array.from({ length: n }, () => r.int(0, k - 1)); while (new Set(a).size < 2); return a; };
// d and p of a condition that is necessary, and of one that is not shown: d too small, p too high, or both
const YES = [[0.11, 0.031], [0.13, 0.022], [0.16, 0.012], [0.18, 0.008], [0.21, 0.004], [0.24, 0.002], [0.31, 0.001]], NO = [[0.24, 0.083], [0.19, 0.14], [0.17, 0.09], [0.14, 0.22], [0.09, 0.004], [0.08, 0.012], [0.07, 0.02], [0.05, 0.03], [0.06, 0.13], [0.03, 0.31], [0.02, 0.48]];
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
      const all = r.shuffle([['To fly to Japan, a passport is …', 0, 'You cannot fly without it, but it is not enough.', 'Sufficient means that it is enough alone. But with only a passport you cannot fly, you also need a ticket.'], ['To be rich, winning 100 million is …', 1, 'It is enough alone, but there are other ways.', 'Necessary means that you cannot get rich without it. But you can also get rich in other ways.'], ['For the motor of an e-bike to run, electricity is …', 0, 'It must be there, but it is not enough. A broken motor does not run with it.', 'Sufficient means that it is enough alone. But a broken motor does not run, even with electricity.'], ['To be in Denmark, being in Odense is …', 1, 'If you are in Odense, this is enough to be in Denmark. But it is not needed.', 'Necessary means that you cannot be in Denmark without being in Odense. But you can also be in another city in Denmark.'], ['To pass a test, taking part in it is …', 0, 'Without the test you cannot pass. But the test alone is no promise.', 'Sufficient means that it is enough alone. But if you take the test, you can still fail.']]).slice(0, 3);
      return { q: 'Is it necessary or sufficient? Ask two questions: can it happen without this? And is this enough alone?', one: 'Is it necessary or sufficient?<br><b>{x}</b>', parts: all.map(([label, a, why, no]) => ({ label, o: ['Necessary', 'Sufficient'], a, no: { [1 - a]: no }, why })), hint: 'Necessary: not possible without it. Sufficient: enough alone.' }; }),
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
    cal('13-scope', 'Effect size d', clean((r, k) => {
      const xm = r.pick([1, 2]), xM = r.pick([6, 7]), ym = r.pick([1, 2]), yM = 7, sc = (xM - xm) * (yM - ym), c = +(sc * r.pick([0.06, 0.14, 0.22, 0.27, 0.36, 0.41])).toFixed(1);
      const verdict = (v, t) => `${t} is a <b>${['small', 'medium', 'large', 'very large'][size(+t)]}</b> effect (${['below 0.1, so too small to call trust necessary', 'from 0.1, but below 0.3', 'from 0.3, but below 0.5', '0.5 or more'][size(+t)]}).${+t < 0.1 ? '' : ' To call trust necessary, you also need p below 0.05 and a good theory.'}`,
        limits = [0, 1, 'd is a share of the whole area, so it is never below 0 and never above 1. Your number is not possible.'];
      const W = `(${xM} - ${xm}) * (${yM} - ${ym})`, side = [['Trust: lowest, highest', xm, xM], ['Loyalty: lowest, highest', ym, yM]], area = `(${xM} − ${xm}) × (${yM} − ${ym})`;
      if (k === 1) { const d = r.pick([0.08, 0.14, 0.18, 0.23, 0.27, 0.34, 0.42]); return { q: `Trust goes from <b>${xm} to ${xM}</b> in your data, and loyalty from <b>${ym} to ${yM}</b>. The effect size is <b>d = ${d}</b>. How big is the <b>empty area</b> in the upper left corner?`, label: 'Empty area', dp: 2, sheet: [[...side, ['Effect size d', d]], ['=(C1-B1)*(C2-B2)', '=B3*{1}']],
        steps: [{ t: 'Find the scope: (highest X − lowest X) × (highest Y − lowest Y)', n: 'scope', x: W }, { t: 'Multiply d by the scope', n: 'empty area', x: `${d} * {1}` }], verdict: (v, t) => `So ${t} of the ${sc} squares of the whole area are empty. This is a share of ${d}.`, limits: [0, sc, 'The empty area is a part of the whole area, so it cannot be bigger than the scope.'],
        mist: [[d * xM * yM, `You used only the highest values for the whole area: ${xM} × ${yM}. Take away the lowest values first: ${area}.`], [sc / d, `You divided. d is the empty area ÷ the scope, so the empty area is d <b>times</b> the scope.`], [(1 - d) * sc, `This is the part that is <b>not</b> empty. The empty share is d = ${d}.`]],
        hints: ['d says which share of the whole area is empty. So first you need the whole area.', `d = ${d}. X goes from ${xm} to ${xM}, Y from ${ym} to ${yM}. Empty area = d × scope.`] }; }
      if (k === 2) { const full = +(sc - c).toFixed(1); return { q: `Trust goes from <b>${xm} to ${xM}</b> in your data, and loyalty from <b>${ym} to ${yM}</b>. The area <b>below</b> the ceiling line, where the dots are, is <b>${full}</b>. What is the effect size d?`, label: 'd', dp: 3, sheet: [[...side, ['Area below the line', full]], ['=(C1-B1)*(C2-B2)', '={1}-B3', '={2}/{1}']],
        steps: [{ t: 'Find the scope: (highest X − lowest X) × (highest Y − lowest Y)', n: 'scope', x: W }, { t: 'Find the empty area: the scope minus the area below the line', n: 'empty area', x: `{1} - ${full}` }, { t: 'Divide the empty area by the scope', n: 'effect size d', x: '{2} / {1}' }], verdict, limits,
        mist: [[full / sc, `This is the share that is <b>not</b> empty. d is the empty share: take ${full} away from the whole area first.`], [(xM * yM - full) / (xM * yM), `You used only the highest values for the whole area: ${xM} × ${yM}. Take away the lowest values first: ${area}.`], [(sc - full) / full, 'You divided by the area below the line. At the bottom you need the whole area.']],
        hints: ['d is the share of the whole area that is empty. Here you get the other part.', `Area below the line = ${full}. X goes from ${xm} to ${xM}, Y from ${ym} to ${yM}. Empty area = scope − ${full}.`] }; }
      return { q: `Trust goes from <b>${xm} to ${xM}</b> in your data, and loyalty from <b>${ym} to ${yM}</b>. The empty area above the ceiling line is <b>${c}</b>. What is the effect size d?`, label: 'd', dp: 3, sheet: [[['Trust: lowest, highest', xm, xM], ['Loyalty: lowest, highest', ym, yM], ['Empty area', c]], ['=(C1-B1)*(C2-B2)', '=B3/{1}']], steps: [{ t: 'Find the scope: (highest X − lowest X) × (highest Y − lowest Y)', x: `(${xM} - ${xm}) * (${yM} - ${ym})` }, { t: 'Divide the empty area by the scope', x: `${c} / {1}` }],
        verdict, limits,
        mist: [[c / (xM * yM), `You used only the highest values for the whole area: ${xM} × ${yM}. Take away the lowest values first: (${xM} − ${xm}) × (${yM} − ${ym}).`], [sc / c, `You turned it around. The empty area (${c}) goes on top, and the whole area goes at the bottom.`], [(sc - c) / sc, `This is the share that is <b>not</b> empty. d is the empty share, so put the empty area (${c}) on top.`],
          [c / (xM - xm), `You divided only by the width (${xM} − ${xm}). The whole area is width <b>times</b> height: (${xM} − ${xm}) × (${yM} − ${ym}).`], [c / (xM - xm + yM - ym), `You added the width and the height. For an area you must multiply them: (${xM} − ${xm}) × (${yM} − ${ym}).`]],
        hints: ['d is the share of the whole area that is empty.', `Empty area = ${c}. X goes from ${xm} to ${xM}, Y from ${ym} to ${yM}. The scope is width times height.`] }; }), { tasks: 2 }),
    read('13-dread', 'Is it a necessary condition?', (r) => {
      const n = r.shuffle(['Trust', 'Quality', 'Price', 'Service']), k = r.int(1, 3), yes = r.shuffle([...YES]).slice(0, k), no = r.shuffle([...NO.slice(0, 8)]).slice(0, 1), more = r.shuffle(NO.filter((x) => x !== no[0])).slice(0, 3 - k), rows = r.shuffle([...yes.map((x) => [...x, 0]), ...no.map((x) => [...x, 1]), ...more.map((x) => [...x, 1])]);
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
      // c[0] is needed from 60% on, c[1] from 80% on, c[2] only for 100%. V[condition] = the minimum for 60%, 80% and 100%. It never falls
      const all = ['Trust', 'Price', 'Quality'], c = r.shuffle([...all]), lc = c.map((x) => x.toLowerCase()), L = ['60%', '80%', '100%'], s = (lo, hi) => 5 * r.int(lo / 5, hi / 5), a1 = s(5, 15), a2 = a1 + s(10, 20), b2 = s(10, 35);
      const V = [[a1, a2, a2 + s(10, 25)], [0, b2, b2 + s(15, 35)], [0, 0, s(10, 25)]], cell = (x) => (x ? `${x}%` : NN), rows = L.map((x, i) => [x, ...all.map((n) => cell(V[c.indexOf(n)][i]))]), g = r.int(0, 2);
      const need = (k) => { const l = lc.filter((_, i) => V[i][k]); return ['one', `Only ${l[0]}`, `${cap(l[0])} and ${l[1]}`, 'All three'][l.length]; };
      // a customer who can reach level A and not more. Condition w is the bottleneck, the others are high enough
      const A = r.int(0, 2), w = A === 2 ? -1 : r.int(0, A === 0 ? 1 : 2), next = Math.min(2, A + 1), P = [0, 1, 2].map((i) => (i === w ? r.pick([Math.max(V[i][A] + 5, 5), V[i][next] - 5].filter((x) => x < V[i][next] && x >= V[i][A])) : V[i][next] + s(5, 25))), has = all.map((n) => `${P[c.indexOf(n)]}% ${n.toLowerCase()}`);
      const miss = (k) => { const i = [0, 1, 2].find((j) => P[j] < V[j][k]); return `${P[i]}% ${lc[i]} is not enough, because you need ${V[i][k]}%`; };
      // line 3: one number of the table, beside the one in the wrong row and the one in the wrong column
      let q3, k3, o3; do { q3 = r.int(0, 1); k3 = r.int(1, 2); o3 = [V[q3][k3], V[q3][3 - k3], V[1 - q3][k3]]; } while (new Set(o3).size < 3 && r.next() < 0.98);
      if (new Set(o3).size < 3) { q3 = 0; k3 = 2; o3 = [V[0][2], V[0][1], V[2][2] === V[0][1] || V[2][2] === V[0][2] ? V[0][0] : V[2][2]]; }
      const sorted = [...o3].sort((x, y) => x - y), where = (x) => { const i = [0, 1, 2].find((j) => V[j][k3] === x && j !== q3); return i !== undefined ? `You are in the right row, but in the wrong column. ${x}% is the ${lc[i]} you need.` : `You read the wrong row. ${x}% is the ${lc[q3]} you need for ${L[V[q3].indexOf(x)]} loyalty.`; };
      const opt = [0, 1, 2].map(need);
      return { q: 'How much do you need at least? NN = not necessary. The percentages go from the lowest value in the data (0%) to the highest (100%). "Price" means how happy people are with the price.', table: table(['Loyalty', ...all], rows), parts: [
        { label: `Which conditions are necessary for ${L[g]} loyalty?`, o: opt, a: g, no: Object.fromEntries([0, 1, 2].filter((k) => k !== g).map((k) => [k, k > g ? `Look at the ${L[g]} row. ${lc.filter((_, i) => V[i][k] && !V[i][g]).map((x, i) => `${i ? x : cap(x)} says NN there`).join(', and ')}. NN means that you do not need it at this level.` : `Look at the ${L[g]} row. ${lc.filter((_, i) => V[i][g] && !V[i][k]).map((x, i) => `${i ? x : cap(x)} has a number there too`).join(', and ')}. Every number is a minimum that you need.`])),
          why: g === 2 ? 'In the 100% row, all three conditions have a number.' : `In the ${L[g]} row, ${lc.filter((_, i) => V[i][g]).join(' and ')} ${g ? 'have' : 'has'} a number. ${g ? `${cap(lc[2])} says` : `${cap(lc[1])} and ${lc[2]} say`} NN.` },
        { label: `A customer has ${has[0]}, ${has[1]} and ${has[2]}. What is the highest level that is possible?`, o: L, a: A,
          no: Object.fromEntries([0, 1, 2].filter((k) => k !== A).map((k) => [k, k < A ? `${L[k]} is possible, but the customer can go higher. Check the next row too: every number in it is reached.` : `For ${L[k]} loyalty, every number in this row must be reached. ${cap(miss(k))}. More of something else cannot make up for it.`])),
          why: A === 2 ? 'The customer has more than every number in the 100% row.' : `Every number in the ${L[A]} row is reached. But for ${L[A + 1]}, ${miss(A + 1)}. So ${lc[w]} is the bottleneck.` },
        { label: `How much ${lc[q3]} do you need for ${L[k3]} loyalty?`, o: sorted.map((x) => `${x}%`), a: sorted.indexOf(o3[0]), no: Object.fromEntries(sorted.map((x, i) => [i, x]).filter(([, x]) => x !== o3[0]).map(([i, x]) => [i, where(x)])), why: `Look in the ${L[k3]} row and the ${lc[q3]} column: ${o3[0]}%.` }], hint: 'Go to the row of the outcome level. Every condition in this row must be reached.' }; }),
    cal('13-level', 'From a bottleneck percent to a score', clean((r, k) => {
      const lo = r.pick([1, 1, 2]), hi = r.pick([5, 7]), len = hi - lo, p = k === 2 ? r.step(40, 75, 5) : r.step(15, 60, 5), way = [['Lowest value', lo], ['Highest value', hi]], goes = `trust goes from <b>${lo}</b> to <b>${hi}</b>`;
      if (k === 1) { const x = r.step(lo + 0.5, hi - 0.5, 0.25); return { q: `In your data, ${goes}. A customer has a score of <b>${x}</b> for trust. A bottleneck table gives trust in percent: 0% is the lowest value, 100% is the highest. How many percent does this customer have? Give one decimal.`, label: 'Trust in percent', dp: 1, pct: true, sheet: [[...way, ['Score of the customer', x]], ['=B3-B1', '=B2-B1', '={1}/{2}*100']],
        steps: [{ t: 'Take the score minus the lowest value', n: 'way from the lowest value', x: `${x} - ${lo}` }, { t: 'Find the length of the whole way: highest − lowest', n: 'length of the way', x: `${hi} - ${lo}` }, { t: 'Divide step 1 by step 2 and multiply by 100', n: 'level in percent', x: '{1} / {2} * 100' }],
        verdict: (v, t) => `Compare ${t} with the trust column of the bottleneck table. The customer reaches every level that needs ${t} trust or less.`, limits: [0, 100, 'The percent must lie between 0 and 100.'],
        mist: [[x / hi * 100, `You divided ${x} by ${hi}. But the way starts at ${lo}, not at 0. Take away ${lo} on the top and at the bottom.`], [(x - lo) / hi * 100, `The top is right, but at the bottom you need the length of the way: ${hi} − ${lo} = ${len}.`], [x / len * 100, `The bottom is right, but on the top you must also take away the lowest value: ${x} − ${lo}.`], [(hi - x) / len * 100, 'This is the way that is still missing up to 100%. Start from the lowest value.'], [(x - lo) / len, 'The division is right, but the question asks for percent. Multiply your number by 100.'],
          ...(lo === 2 ? [[(x - 1) / (hi - 1) * 100, 'You started at 1. NCA counts from the lowest value in your data, and this is 2.']] : [])],
        hints: ['How far is the customer on the way from the lowest to the highest value?', `Lowest = ${lo}, highest = ${hi}, score = ${x}. Formula: (score − lowest) ÷ (highest − lowest) × 100.`] }; }
      const need = lo + p / 100 * len, ask = `In your data, ${goes}. For 80% loyalty the bottleneck table says <b>${p}%</b> trust.`, wrong = [[p / 100 * hi, `You took ${p}% of the highest value. Take ${p}% of the way from ${lo} to ${hi}, and then add ${lo}.`], [lo + p / 100 * hi, `The way from ${lo} to ${hi} is ${len} long, not ${hi}.`], [hi - p / 100 * len, 'You started at the top. 0% is the lowest value, so go up from there.'], ...(lo === 2 ? [[1 + p / 100 * (hi - 1), 'You started at 1. NCA counts from the lowest value in your data, and this is 2.']] : [])];
      const steps = [{ t: 'Find the length of the way: highest − lowest', n: 'length of the way', x: `${hi} - ${lo}` }, { t: `Take ${p}% of this way`, n: 'way from the lowest value', x: `${p} / 100 * {1}` }, { t: 'Add the lowest value, because the way starts there and not at 0', n: 'score that is needed', x: `${lo} + {2}` }], sheet = [[...way, ['Needed level in %', p]], ['=B2-B1', '=B3/100*{1}', '=B1+{2}']], where = `0% is the lowest value in the data, 100% is the highest. How far along the way is ${p}%?`, what = `Lowest = ${lo}, highest = ${hi}, needed level = ${p}%.`;
      if (k === 2) { const x = r.step(lo, need - 0.35, 0.1); return { q: `${ask} A customer has a score of <b>${x}</b> for trust. How many points are <b>missing</b>? Give two decimals.`, label: 'Missing points', dp: 2, sheet: [[...sheet[0], ['Score of the customer', x]], [...sheet[1], '={3}-B4']], steps: [...steps, { t: 'Take away the score that the customer has', n: 'missing points', x: `{3} - ${x}` }],
        verdict: (v, t) => `With ${t} points more trust this customer reaches the minimum for 80% loyalty.`, limits: [0, len, `The way from ${lo} to ${hi} is only ${len} points long.`],
        mist: [...wrong.map(([a, t]) => [a - x, t]), [hi - x, `This is the way up to the highest value. For 80% loyalty you need only ${p}% of the way.`]],
        hints: [`First find the score that is needed. ${where}`, `${what} The customer has ${x}.`] }; }
      return { q: `${ask} Which trust score does a customer need <b>at least</b>? Give two decimals.`, label: 'Trust score', dp: 2, sheet, steps, mist: wrong, limits: [lo, hi, 'The score must lie between the lowest and the highest value.'],
        verdict: (v, t) => `A customer with a score below ${t} for trust does not reach 80% loyalty in this data.`, hints: [where, what] }; }), { tasks: 2 }),
    mc('13-nn', 'What does "NN" mean in a bottleneck table?', 'At this level, the condition is not necessary', [
      ['There was no number in the data for this level', 'NN is a real result, not a missing number. It stands for "not necessary".'],
      ['The condition must be as high as possible here', 'It is the opposite. NN stands for "not necessary", so any level of the condition is OK here.'],
      ['The effect of the condition is negative here', 'NN stands for "not necessary". It does not say if an effect is plus or minus.']],
      'You can reach this level of the outcome with any level of the condition.', 'NN = not n…'),
    read('13-combo', 'PLS-SEM and NCA together', (r) => {
      const n = r.shuffle(['Trust', 'Quality', 'Price', 'Design']), O = ['Minimum, then more is better', 'More is better, not a must', 'Minimum only', 'Does not matter'];
      // path and its p with a standard error of about 0.06 to 0.08, as in one sample
      const path = [[0.12, 0.031], [0.16, 0.024], [0.18, 0.012], [0.24, 0.002], [0.27, 0.001], [0.31, 0], [0.38, 0], [0.42, 0]], none = [[0.15, 0.06], [0.13, 0.09], [0.11, 0.12], [0.09, 0.19], [0.07, 0.31], [0.05, 0.44], [0.03, 0.62]];
      const deck = [path, none, YES, NO].map((l) => r.shuffle([...l])), rows = mixed(r, 4, 4).map((k) => [...deck[k < 2 ? 0 : 1].pop(), ...deck[k % 2 ? 3 : 2].pop(), k]), P = (p) => (p ? f3(p) : '<0.001'), eq = (p) => (p ? `is ${f3(p)}` : 'is below 0.001');
      const notMin = (x) => (x[2] < 0.1 && x[3] >= 0.05 ? `d = ${f2(x[2])} is below 0.1, and its p is above 0.05` : x[2] < 0.1 ? `d = ${f2(x[2])} is too small (below 0.1)` : `d = ${f2(x[2])} is big enough, but its p (${f3(x[3])}) is above 0.05`);
      const W = (x) => ['The path is significant and the condition is necessary (d is 0.1 or more and its p is below 0.05).', `The path is significant, but a minimum is not shown: ${notMin(x)}.`, 'The path is not significant, but the condition is necessary. So you need the minimum, but this data does not show that more than the minimum helps.', `The path is not significant, and a minimum is not shown: ${notMin(x)}.`][x[4]];
      // what the chosen option k says about the path or the minimum, but the numbers do not
      const no = (x) => Object.fromEntries([[1, 1], [1, 0], [0, 1], [0, 0]].map(([P, D], k) => {
        const p = x[1] < 0.05, d = x[2] >= 0.1 && x[3] < 0.05, t = [];
        if (!!P !== p) t.push(p ? `Look at the path: its p ${eq(x[1])}, so it is significant, and more is better.` : `Look at the path: its p ${eq(x[1])}, so it is not significant. You cannot say that more is better.`);
        if (!!D !== d) t.push(d ? `Look at d: it is ${f2(x[2])} with p = ${f3(x[3])}. This is above 0.1 and significant, so you need a minimum.` : `Look at d and its p. You need both: 0.1 or more, and below 0.05. Here ${notMin(x)}, so a minimum is not shown.`);
        return [k, (t.length === 1 ? 'One half of your answer is right. ' : '') + t.join(' ')];
      }).filter(([k]) => k !== x[4]));
      return { q: 'What does it mean for each driver of loyalty? Level: 5%.', table: table(['Driver', 'Path', 'p (path)', 'd', 'p (d)'], rows.map((x, i) => [n[i], f3(x[0]), P(x[1]), f2(x[2]), f3(x[3])])), parts: rows.map((x, i) => ({ label: n[i], o: O, a: x[4], no: no(x), why: W(x) })), hint: 'Path significant = more is better. d of 0.1 or more with a small p = you need a minimum.' }; }),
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
