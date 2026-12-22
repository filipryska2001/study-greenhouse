// Unit 12: extra PLS-SEM tools (overview)
import { mc, mcg, cal, read, order, table, f2, f3 } from '../kit.js';

export default {
  n: 12, id: 'more', title: 'Extra tools in PLS-SEM', blurb: 'Importance and performance, comparing countries, big constructs and hidden groups.',
  lesson: [
    { t: 'IPMA: where should the manager start?', c: '12-ipma', h: `
      <p>Paths tell what is <b>important</b>. But maybe the firm is already good at it. <b>IPMA</b> (importance-performance map analysis) puts two things in one picture:</p>
      <ul><li><b>Importance</b>: the <b>total effect</b> on the outcome (direct effect + indirect effects, unit 10).</li><li><b>Performance</b>: the average score, turned into a scale from <b>0 to 100</b>.</li></ul>
      <p>Start with things that have <b>high importance and low performance</b>. There a step forward helps the outcome a lot, and there is still much room to get better. If performance is already high, there is little left to win.</p>
      <div class="imaex">Performance = (average − lowest) ÷ (highest − lowest) × 100.<br>Average 5 on a 1 to 7 scale: (5 − 1) ÷ (7 − 1) × 100 = 66.7.<br>So this firm is two thirds of the way from the worst to the best score.</div>` },
    { t: 'Compare countries: MGA', c: '12-mga', h: `
      <p>Is the path from trust to loyalty stronger in Germany than in Poland? <b>MGA</b> (multigroup analysis) tests if a path is <b>really</b> different in two groups.</p>
      <p>Trap: significant in Germany and not in Poland does <b>not</b> prove a difference. Maybe there were just fewer people from Poland. You must test the difference itself. If the p-value <b>of the difference</b> is below 0.05, the paths are really different.</p>
      <p>A usual tool is the <b>permutation test</b>: the computer mixes the people of both groups again and again and looks at how big a difference comes from luck. If your real difference is bigger than almost all of these, it is not just luck.</p>` },
    { t: 'First check: do both groups measure the same? MICOM', c: '12-micom', h: `
      <p>First check that the questions measure well in each group (units 8 and 9). Then, before MGA, you must know that the construct means the same in both groups. This is <b>measurement invariance</b>. In PLS-SEM you use <b>MICOM</b>, with three steps:</p>
      <ol><li><b>Configural</b>: both groups got the same questions, you cleaned their data in the same way (for example the same rule for missing answers), and you use the same settings in the program.</li>
      <li><b>Compositional</b>: the construct is built in the same way. The program gives every person two scores: one with the question weights of group 1 and one with the weights of group 2. If the two lists of scores have a correlation of about 1, both groups build the construct in the same way.</li>
      <li><b>Equal means and variances</b>: the scores of the construct have about the same average and the same spread in both groups.</li></ol>
      <ul><li>Step 1 + 2 OK = <b>partial</b> invariance. You may compare the <b>paths</b>.</li><li>All three OK = <b>full</b> invariance. You may also put the data together in one file. This is called <b>pooling</b>. Step 3 is needed for this, because in a mixed file a gap between the countries could look like an effect.</li></ul>` },
    { t: 'Big constructs made of smaller ones', c: '12-hoc', h: `
      <p>"Service quality" can have three parts: speed, kindness and knowledge. Each part is a construct with its own questions. The big one is called a <b>higher-order construct</b>.</p>
      <p>Why do this? The model gets <b>fewer arrows</b> and is easier to understand. Example: three parts with arrows to two outcomes make 6 arrows. One big construct makes only 2. You must have a good theory for it, and you must check the big one like any other construct.</p>` },
    { t: 'Groups you cannot see', c: '12-fimix', h: `
      <p>Sometimes the difference is not between countries. Maybe there are "price hunters" and "brand lovers" in every country, and nobody told you. This is <b>unobserved heterogeneity</b>: hidden groups.</p>
      <p>If you mix them, a plus effect in one group and a minus effect in the other can give zero in total. Methods like <b>FIMIX-PLS</b> help you find out <b>how many</b> hidden groups there are.</p>
      <ul><li>You <b>know</b> the groups (country, age): MGA.</li><li>You do <b>not</b> know them: FIMIX-PLS.</li></ul>` },
  ],
  items: [
    mcg('12-ipma', 'Where should the manager start?', (r) => {
      const n = r.shuffle(['Service', 'Quality', 'Design', 'Price']), v = [[0.45, 48], [0.42, 83], [0.08, 41], [0.06, 88]], rows = r.shuffle(n.map((x, i) => [x, ...v[i]]));
      return { q: 'This is an IPMA for loyalty. Where should Solsikke Bikes work first?', table: table(['', 'Importance (total effect)', 'Performance (0 to 100)'], rows.map((x) => [x[0], f2(x[1]), x[2]])), right: n[0], wrong: [[n[1], 'Very important, but performance is already high (83). There is little to win.'], [n[2], 'Performance is low, but it hardly matters for loyalty (0.08).'], [n[3], 'Low importance and already very good. Leave it.']], why: 'High importance and low performance: here one step forward gives the most loyalty.', hint: 'Look for high importance <b>and</b> low performance.' }; }),
    mc('12-ipmaaxes', 'What do the two sides of an importance-performance map show?', 'Total effects and average scores', [
      ['p-values and the size of the sample', 'These are not in the map.'],
      ['Loadings and weights of the questions', 'These belong to the measurement model.'],
      ['R² and f² of all the constructs', 'These are other checks of the structural model.']],
      'Importance = total effect on the outcome. Performance = average score from 0 to 100.', 'Importance is about the effect. Performance is about how good you are today.'),
    cal('12-perf', 'Performance from 0 to 100', (r) => {
      const hi = r.pick([5, 7]), m = r.step(2.2, hi - 0.6, 0.1);
      return { q: `Service has an average of <b>${m}</b> on a scale from <b>1 to ${hi}</b>. What is its performance on the 0 to 100 scale? Give one decimal.`, label: 'Performance', dp: 1, steps: [{ t: 'Take the average minus the lowest possible answer', x: `${m} - 1` }, { t: 'Find the length of the scale', x: `${hi} - 1` }, { t: 'Divide step 1 by step 2 and multiply by 100. 0 is the worst possible score and 100 the best', x: '{1} / {2} * 100' }],
        mist: [[m / hi * 100, 'The scale starts at 1, not at 0. Take away 1 on the top and at the bottom.'], [(m - 1) / hi * 100, `At the bottom you need ${hi} − 1 = ${hi - 1}.`]],
        hints: ['Lowest answer = 0, highest answer = 100. How far is the average on this way?', `Average = ${m}, lowest = 1, highest = ${hi}. Formula: (average − lowest) ÷ (highest − lowest) × 100.`] }; }),
    mc('12-mga', 'The path trust → loyalty is significant in Germany (0.31) and not in Poland (0.19). Is it proven that the countries differ?', 'No, you must test the difference itself', [
      ['Yes, because only one path is significant', 'This is a classic trap. Maybe Poland just had fewer people in the sample.'],
      ['Yes, because 0.31 is bigger than 0.19', 'The difference of 0.12 can still be luck.'],
      ['No, countries can never be compared', 'They can. But you need a test of the difference itself.']],
      'Use a multigroup analysis (MGA). It gives a p-value for the difference between the two paths.', 'You need a p-value for the difference.'),
    mc('12-micom', 'What do you check with MICOM?', 'If a construct means the same in both groups', [
      ['If a path is stronger in one of the two groups', 'This is MGA. It comes after MICOM.'],
      ['If there are hidden groups in the whole sample', 'There is another tool for that: FIMIX-PLS. It looks for hidden groups.'],
      ['If a manager should work on service or on price', 'There is another tool for that: IPMA. It shows what to improve first.']],
      'It is the check for measurement invariance. If it fails, a difference between countries may come from the questions.', 'Remember "equivalence" from unit 1.'),
    read('12-micomread', 'What does MICOM allow?', (r) => {
      const all = r.shuffle([['Step 1 yes, step 2 no', 0, 'Without step 2 the construct is built in different ways. Do not compare.'], ['Step 1 yes, step 2 yes, step 3 no', 1, 'This is partial invariance. You may compare the paths.'], ['All three steps yes', 2, 'This is full invariance. You may also put the data together.']]);
      return { q: 'What may you do after each result?', parts: all.map(([label, a, why]) => ({ label, o: ['Do not compare', 'Compare paths', 'Compare and pool'], a, why })), hint: 'Step 1 + 2 = partial. All three = full. To pool means to put the data of both countries together in one file.' }; }),
    mc('12-micom2', 'Which MICOM steps must be OK before you may compare paths between two countries?', 'Steps 1 and 2', [['Only step 1', 'The same questions alone are not enough. The construct must also be built in the same way.'], ['Only step 3', 'You cannot jump to step 3.'], ['All three steps', 'This is needed to put the data together. For comparing paths, partial is enough.']],
      'Configural and compositional invariance = partial invariance. This is enough for MGA.', 'Partial invariance is enough.'),
    mc('12-hoc', 'What is a good reason to use a higher-order construct?', 'The model gets fewer arrows', [
      ['The sample gets more people', 'The number of people stays the same.'],
      ['The questions need no check', 'You must check all levels.'],
      ['The theory is not needed', 'You need a good theory that says the parts belong together.']],
      'Three parts with an arrow to four outcomes make 12 arrows. One big construct makes only 4. This is easier to read.', 'Count the arrows.'),
    mc('12-fimix', 'You think there are different types of customers, but you do not know who belongs to which type. What helps?', 'FIMIX', [
      ['MGA', 'For MGA you must know the groups before.'],
      ['MICOM', 'MICOM also needs known groups.'],
      ['IPMA', 'IPMA shows importance and performance.']],
      'It looks for hidden groups (unobserved heterogeneity) and helps you choose how many there are.', 'The groups are hidden.'),
    mc('12-hidden', 'In the full sample the effect of price is 0.02 and not significant. Later you find two groups: 0.40 and −0.38. What does this teach you?', 'Hidden groups can cancel each other out', [
      ['The price does not matter to anybody', 'It matters a lot, but in opposite directions.'],
      ['The sample had too many people in it', 'The size is not the problem.'],
      ['The two groups must be deleted now', 'They are your most important finding.']],
      'The plus and the minus give about zero. So it is good to look for hidden groups.', 'What do you get if you mix plus and minus?'),
    read('12-tool', 'Pick the right tool', (r) => {
      const O = ['IPMA', 'MICOM', 'MGA', 'FIMIX-PLS'];
      const all = r.shuffle([['What should we improve first to get more loyal customers?', 0, 'Importance and performance in one map.'], ['Is trust measured in the same way in both countries?', 1, 'Measurement invariance.'], ['Is the effect of price stronger in Spain than in Denmark?', 2, 'Comparing a path between known groups.'], ['Are there customer types that we do not know yet?', 3, 'Hidden groups.']]);
      return { q: 'Which tool answers the question?', parts: all.map(([label, a, why]) => ({ label, o: O, a, why })), hint: 'Improve = IPMA. Same meaning = MICOM. Known groups = MGA. Hidden groups = FIMIX.' }; }),
    read('12-mgaread', 'Read an MGA table', (r) => {
      const n = r.shuffle(['Quality → Loyalty', 'Trust → Loyalty', 'Price → Loyalty']), rows = r.shuffle([[0.45, 0.18, 0.008], [0.22, 0.27, 0.51], [0.12, 0.34, 0.023]]);
      return { q: 'MICOM is OK. The level is 5%. In which country is the effect stronger?', table: table(['Arrow', 'Germany', 'Poland', 'p of the difference'], rows.map((x, i) => [n[i], ...x.map(f3)])), parts: rows.map((x, i) => ({ label: n[i], o: ['Germany', 'Poland', 'No clear difference'], a: x[2] > 0.05 ? 2 : x[0] > x[1] ? 0 : 1, why: x[2] > 0.05 ? `p = ${f3(x[2])}. The difference can be luck.` : `p = ${f3(x[2])}, so the difference is real.` })), hint: 'First the p of the difference. Then the bigger path.' }; }),
    order('12-order', 'Compare two countries', 'Put the steps in the right order.', ['Use the same questions in both countries', 'Check that the measures are good in each country', 'Run MICOM', 'Run MGA', 'Explain the differences'], 'You must know that you measure the same thing before you compare it.', 'MICOM comes before MGA.'),
  ],
  cards: [
    ['IPMA: where do you start?', 'High importance and low performance.'],
    ['IPMA: how do you get the performance?', '(average − lowest) ÷ (highest − lowest) × 100'],
    ['MICOM or MGA: which comes first?', 'MICOM (is it measured in the same way?), then MGA (are the paths different?).'],
    ['Which MICOM steps do you need to compare paths?', 'Steps <b>1 and 2</b> (partial invariance)', 1],
    ['Known groups or hidden groups: which tool?', 'Known: MGA. Hidden: FIMIX-PLS.'],
  ],
};
