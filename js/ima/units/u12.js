// Unit 12: extra PLS-SEM tools (overview)
import { mc, mcg, cal, read, order, table, f2, f3, runSteps } from '../kit.js';
import { ipma } from '../figs.js';

// p-value (two-sided) of a z-value
const pOf = (t) => { const z = Math.abs(t), k = 1 / (1 + 0.2316419 * z); return 2 * 0.3989422804 * Math.exp(-z * z / 2) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); };
const P = (p) => (p >= 0.0005 ? f3(p) : '<0.001');
// draws new numbers until all typical mistakes and half-way results are different, so that the student always gets the fitting text
const apart = (m) => {
  const far = (a, b, k) => Math.abs(a - b) > Math.max(1.7 * 10 ** -k, 0.004 * Math.max(Math.abs(a), Math.abs(b))), half = runSteps(m.steps).slice(0, -1);
  return m.mist.every(([a], i) => m.mist.slice(i + 1).every(([b]) => far(a, b, Math.max(m.dp, 2))) && half.every((s) => far(a, s.v, 3)));
};
const clean = (make) => (r, k) => { let m; for (let i = 0; i < 80; i++) { m = make(r, k); if (apart(m)) break; } return m; };

export default {
  n: 12, id: 'more', title: 'Extra tools in PLS-SEM', blurb: 'Importance and performance, comparing countries, big constructs and hidden groups.',
  lesson: [
    { t: 'IPMA: where should the manager start?', c: '12-ipma', h: `
      <p>Paths tell what is <b>important</b>. But maybe the firm is already good at it. <b>IPMA</b> (importance-performance map analysis) puts two things in one picture:</p>
      <ul><li><b>Importance</b>: the <b>total effect</b> on the outcome (direct effect + indirect effects, unit 10).</li><li><b>Performance</b>: the average score, turned into a scale from <b>0 to 100</b>.</li></ul>
      <p>Start with things that have <b>high importance and low performance</b>. There a step forward helps the outcome a lot, and there is still much room to get better. If performance is already high, there is little left to win.</p>
      ${ipma([['Service', 0.42, 48], ['Quality', 0.38, 86], ['Design', 0.09, 41], ['Price', 0.12, 80]], { start: true, cap: 'Bottom right: important, but not good yet. Start here. The dashed lines are the averages.' })}
      <div class="imaex">Performance = (average − lowest) ÷ (highest − lowest) × 100.<br>Average 5 on a 1 to 7 scale: (5 − 1) ÷ (7 − 1) × 100 = 66.7.<br>So this firm is two thirds of the way from the worst to the best score.</div>
      <p>Lowest and highest = the ends of the <b>scale</b>, not the lowest and highest answer in your data. SmartPLS starts with the values in your data. So first set the range of every question to the real scale, for example 1 and 7.</p>` },
    { t: 'Compare countries: MGA', c: '12-mga', h: `
      <p>Is the path from trust to loyalty stronger in Germany than in Poland? <b>MGA</b> (multigroup analysis) tests if a path is <b>really</b> different in two groups.</p>
      <p>Trap: significant in Germany and not in Poland does <b>not</b> prove a difference. Maybe there were just fewer people from Poland. You must test the difference itself. If the p-value <b>of the difference</b> is below 0.05, the paths are really different.</p>
      <p>A usual tool is the <b>permutation test</b>: the computer mixes the people of both groups again and again and looks at how big a difference comes from luck. If your real difference is bigger than almost all of these, it is not just luck.</p>` },
    { t: 'First check: do both groups measure the same? MICOM', c: '12-micom', h: `
      <p>First check that the questions measure well in each group (units 8 and 9). Then, before MGA, you must know that the construct means the same in both groups. This is <b>measurement invariance</b>. In PLS-SEM you use <b>MICOM</b>, with three steps:</p>
      <ol><li><b>Configural</b>: both groups got the same questions, you cleaned their data in the same way (for example the same rule for missing answers), and you use the same settings in the program.</li>
      <li><b>Compositional</b>: the construct is built in the same way. The program gives every person two scores: one with the question weights of group 1 and one with the weights of group 2. If the two lists of scores have a correlation of about 1, both groups build the construct in the same way. A permutation test shows if it is really lower than 1. Careful, here you want a <b>high</b> p: 0.05 or higher is OK, below 0.05 means that step 2 failed.</li>
      <li><b>Equal means and variances</b>: the scores of the construct have about the same average and the same spread in both groups.</li></ol>
      <ul><li>Step 1 + 2 OK = <b>partial</b> invariance. You may compare the <b>paths</b>.</li><li>All three OK = <b>full</b> invariance. You may also put the data together in one file. This is called <b>pooling</b>. Step 3 is needed for this, because in a mixed file a gap between the countries could look like an effect.</li></ul>` },
    { t: 'Big constructs made of smaller ones', c: '12-hoc', h: `
      <p>"Service quality" can have three parts: speed, kindness and knowledge. Each part is a construct with its own questions. The big one is called a <b>higher-order construct</b>.</p>
      <p>Why do this? The model gets <b>fewer arrows</b> and is easier to understand. Example: three parts with arrows to two outcomes make 6 arrows. One big construct makes only 2. You also get less overlap between the predictors of the outcome. The price: you no longer see what each part does alone. You must have a good theory for it, and you must check the big one like any other construct.</p>` },
    { t: 'Groups you cannot see', c: '12-fimix', h: `
      <p>Sometimes the difference is not between countries. Maybe there are "price hunters" and "brand lovers" in every country, and nobody told you. This is <b>unobserved heterogeneity</b>: hidden groups.</p>
      <p>If you mix them, a plus effect in one group and a minus effect in the other can give zero in total. Methods like <b>FIMIX-PLS</b> help you find out <b>how many</b> hidden groups there are.</p>
      <ul><li>You <b>know</b> the groups (country, age): MGA.</li><li>You do <b>not</b> know them: FIMIX-PLS.</li></ul>` },
  ],
  items: [
    mcg('12-ipma', 'Where should the manager start?', (r) => {
      const n = r.shuffle(['Service', 'Quality', 'Design', 'Price']), i1 = r.step(0.36, 0.42, 0.01), i2 = i1 + r.step(0.03, 0.08, 0.01), top = r.chance(0.35), // in most draws the most important one is already very good
        v = [[top ? i2 : i1, r.int(40, 54)], [top ? i1 : i2, r.int(84, 90)], [r.step(0.05, 0.09, 0.01), r.int(36, 56)], [r.step(0.03, 0.08, 0.01), r.int(83, 91)]], rows = r.shuffle(n.map((x, i) => [x, ...v[i]]));
      return { q: 'This is an IPMA for loyalty. Where should Solsikke Bikes work first?', table: table(['', 'Importance (total effect)', 'Performance (0 to 100)'], rows.map((x) => [x[0], f2(x[1]), x[2]])), right: n[0], wrong: [[n[1], `You looked only at importance. ${n[1]} is very important (${f2(v[1][0])}), but its performance is already ${v[1][1]} of 100, so there is little left to improve.`], [n[2], `You looked only at performance. The performance of ${n[2]} is low (${v[2][1]}), but it hardly matters for loyalty (${f2(v[2][0])}). So a better score there would change very little.`], [n[3], `${n[3]} hardly matters for loyalty (${f2(v[3][0])}), and its performance is already very good (${v[3][1]}). So leave it as it is.`]], why: `${n[0]} has a strong effect on loyalty (${f2(v[0][0])}) and a performance of only ${v[0][1]} of 100. So a strong effect and a lot of room to improve come together here.`, hint: 'Look for high importance <b>and</b> low performance.' }; }),
    mcg('12-map', 'Read an importance-performance map', (r, v) => {
      // one dot in every corner, far away from the two averages. The question changes, so that the right corner is not always the same
      const n = r.shuffle(['Service', 'Quality', 'Design', 'Price']), hi = () => r.step(0.34, 0.44, 0.01), lo = () => r.step(0.05, 0.12, 0.01), P = [[hi(), r.int(36, 50)], [hi(), r.int(80, 90)], [lo(), r.int(36, 50)], [lo(), r.int(80, 90)]], ask = v % 3, right = [0, 1, 3][ask], at = (i) => `(importance ${f2(P[i][0])}, performance ${P[i][1]})`;
      const lies = ['lies at the bottom right: it matters a lot, and there is much room to improve', 'lies at the top right: it is important, but already good', 'lies at the bottom left: there is room to improve, but it hardly matters for loyalty', 'lies at the top left: it is already good, and it hardly matters for loyalty'];
      return { q: `This map shows what drives loyalty. ${['Which one should the manager work on <b>first</b>?', 'Which one is <b>important and already good</b>, so that the firm should keep it as it is?', 'Where does the firm perhaps do <b>too much</b>, because it matters little and is already very good?'][ask]}`,
        fig: ipma(r.shuffle(n.map((x, i) => [x, ...P[i]])), { cap: 'The dashed lines are the averages.' }), right: n[right], wrong: [0, 1, 2, 3].filter((i) => i !== right).map((i) => [n[i], `${n[i]} ${lies[i]} ${at(i)}.`]),
        why: `${n[right]} ${lies[right]} ${at(right)}.${['', ' So do not let it fall.', ' Maybe some of this money helps more in another place.'][ask]}`, hint: 'Right means important. Top means already good.' }; }),
    mc('12-ipmaaxes', 'What do the two sides of an importance-performance map show?', 'Total effects and average scores', [
      ['p-values and the size of the sample', 'A p-value tells you if an effect is real. The map answers another question: where should a manager work first? For this you need how much something matters and how good you are today.'],
      ['Loadings and weights of the questions', 'Loadings and weights show how the questions fit to their construct. The map is about whole constructs: how much they matter and how good you are today.'],
      ['R² and f² of all the constructs', 'R² and f² check how good the model is. The map helps a manager to choose where to work first, so it shows how much something matters and how good you are today.']],
      'Importance = total effect on the outcome. Performance = average score from 0 to 100.', 'Importance is about the effect. Performance is about how good you are today.'),
    cal('12-perf', 'Performance from 0 to 100', clean((r, k) => {
      const hi = r.pick([5, 7]), m = r.step(2.2, hi - 0.6, 0.1);
      if (k === 1) { const p = r.step(35, 90, 5), n = hi - 1; return { q: `Service has a performance of <b>${p}</b> on the 0 to 100 scale. The questions went from <b>1 to ${hi}</b>. What was the <b>average</b> answer? Give two decimals.`, label: 'Average answer', dp: 2, sheet: [[['Performance', p], ['Lowest answer', 1], ['Highest answer', hi]], ['=B3-B2', '=B1/100*{1}', '=B2+{2}']],
        steps: [{ t: 'Find the length of the scale', n: 'length of the scale', x: `${hi} - 1` }, { t: 'Take this share of the way: performance ÷ 100 × length', n: 'way from the lowest answer', x: `${p} / 100 * {1}` }, { t: 'Add the lowest answer, because the scale starts there', n: 'average answer', x: '1 + {2}' }],
        verdict: (v, t) => `${t} on a scale from 1 to ${hi} is the same as ${p} on a scale from 0 to 100.`, limits: [1, hi, `The answers go from 1 to ${hi}, so the average must lie between them.`],
        mist: [[p / 100 * hi, `You took ${p}% of ${hi}. But the scale starts at 1, not at 0. Take ${p}% of the length ${n}, and then add 1.`], [1 + p / 100 * hi, `The length of the scale is ${hi} − 1 = ${n}, not ${hi}.`]],
        hints: ['0 is the lowest answer, 100 is the highest. How far along the way is this performance?', `Performance = ${p}, lowest = 1, highest = ${hi}. Average = lowest + performance ÷ 100 × (highest − lowest).`] }; }
      if (k === 2) { const m1 = r.step(2.2, hi - 1.6, 0.1), up = r.step(0.3, 0.9, 0.1), m2 = +(m1 + up).toFixed(1); return { q: `The average of service goes up from <b>${m1}</b> to <b>${m2}</b> on a scale from <b>1 to ${hi}</b>. By how many points does its performance go up on the 0 to 100 scale? Give one decimal.`, label: 'Points more', dp: 1, sheet: [[['Average before', m1], ['Average after', m2], ['Lowest answer', 1], ['Highest answer', hi]], ['=B2-B1', '=B4-B3', '={1}/{2}*100']],
        steps: [{ t: 'Find how much the average goes up', n: 'change of the average', x: `${m2} - ${m1}` }, { t: 'Find the length of the scale', n: 'length of the scale', x: `${hi} - 1` }, { t: 'Divide step 1 by step 2 and multiply by 100', n: 'change of the performance', x: '{1} / {2} * 100' }],
        verdict: (v, t) => `The performance goes up by ${t} points. In an IPMA you multiply these points by the importance to see how much the outcome goes up.`, limits: [0, 100, 'The scale goes from 0 to 100, so your number is not possible.'],
        mist: [[up / hi * 100, `You divided by ${hi}. You need the length of the scale: ${hi} − 1 = ${hi - 1}.`], [(m2 - 1) / (hi - 1) * 100, `This is the performance <b>after</b> the change. The question asks how much it goes up from ${m1} to ${m2}.`], [up / (hi - 1), 'The division is right, but the scale goes from 0 to 100. Multiply your number by 100.'], [up / m1 * 100, `You divided by the old average. Divide by the length of the scale: ${hi} − 1.`]],
        hints: ['One step on the scale of the answers is worth how many points on 0 to 100?', `Before = ${m1}, after = ${m2}, lowest = 1, highest = ${hi}. Formula: change ÷ (highest − lowest) × 100.`] }; }
      return { q: `Service has an average of <b>${m}</b> on a scale from <b>1 to ${hi}</b>. What is its performance on the 0 to 100 scale? Give one decimal.`, label: 'Performance', dp: 1, sheet: [[['Average', m], ['Lowest answer', 1], ['Highest answer', hi]], ['=B1-B2', '=B3-B2', '={1}/{2}*100']], steps: [{ t: 'Take the average minus the lowest possible answer', x: `${m} - 1` }, { t: 'Find the length of the scale', x: `${hi} - 1` }, { t: 'Divide step 1 by step 2 and multiply by 100', x: '{1} / {2} * 100' }],
        verdict: (v, t) => `0 is the worst possible score and 100 the best. This firm has ${t}, so ${(100 - +t).toFixed(1)} points are still missing.`,
        limits: [0, 100, 'Performance goes from 0 to 100, so your number is not possible.'],
        mist: [[m / hi * 100, `You divided ${m} by ${hi}. But the scale starts at 1, not at 0. Take away 1 on the top and at the bottom: (${m} − 1) ÷ (${hi} − 1) × 100.`], [(m - 1) / hi * 100, `The top is right, but at the bottom you divided by ${hi}. You need the length of the scale: ${hi} − 1 = ${hi - 1}.`],
          [m / (hi - 1) * 100, `The bottom is right, but on the top you must also take away the lowest answer: ${m} − 1.`], [(hi - m) / (hi - 1) * 100, `This is how much is still missing up to 100. Performance is the way from the lowest answer up to the average: ${m} − 1 on the top.`], [(m - 1) / (hi - 1), 'The division is right, but the scale goes from 0 to 100. Multiply your number by 100.']],
        hints: ['Lowest answer = 0, highest answer = 100. How far is the average on this way?', `Average = ${m}, lowest = 1, highest = ${hi}. Formula: (average − lowest) ÷ (highest − lowest) × 100.`] }; }), { tasks: 2 }),
    mc('12-mga', 'The path trust → loyalty is significant in Germany (0.31) and not in Poland (0.19). Is it proven that the countries differ?', 'No, you must test the difference itself', [
      ['Yes, because only one path is significant', 'This is a classic trap. "Not significant in Poland" does not mean "different from Germany". Maybe there were just fewer people from Poland in the sample.'],
      ['Yes, because 0.31 is bigger than 0.19', '0.31 is bigger, but the difference of 0.12 can still be luck. You need a test for the difference.'],
      ['No, countries can never be compared', 'You can compare countries. First check with MICOM that you measure the same thing, then test the difference with MGA.']],
      'Use a multigroup analysis (MGA). It gives a p-value for the difference between the two paths.', 'You need a p-value for the difference.'),
    mc('12-micom', 'What do you check with MICOM?', 'If a construct means the same in both groups', [
      ['If a path is stronger in one of the two groups', 'You find this with MGA, which compares the paths. MICOM comes before: it checks if you may compare at all.'],
      ['If there are hidden groups in the whole sample', 'You find hidden groups with FIMIX-PLS. For MICOM you already know the two groups, for example two countries.'],
      ['If a manager should work on service or on price', 'You see this in an IPMA, the map of importance and performance. MICOM does not say what to improve.']],
      'It is the check for measurement invariance. If it fails, a difference between countries may come from the questions.', 'Remember "equivalence" from unit 1.'),
    read('12-micomread', 'What does MICOM allow?', (r) => {
      const all = r.shuffle([['Step 1 yes, step 2 no', 0, 'Without step 2 the construct is built in different ways, so you would compare two different things.', { 1: 'To compare paths, steps 1 and 2 must both be OK. Here step 2 failed.', 2: 'To pool means to put the data of both groups together. For this, all three steps must be OK. Here already step 2 failed.' }], ['Step 1 yes, step 2 yes, step 3 no', 1, 'Steps 1 and 2 are OK. This is partial invariance, and it is enough to compare the paths.', { 0: 'You are too strict. You need step 3 only if you want to put the data of both groups together.', 2: 'Comparing is right, but pooling is not. To pool means to put the data of both groups together. For this, step 3 must be OK too, and it failed.' }], ['All three steps yes', 2, 'This is full invariance. You may compare the paths and also put the data of both groups together (pool).', { 0: 'All three checks are passed, so nothing stops you from comparing.', 1: 'Comparing the paths is right, but you may do even more here, because step 3 is OK too.' }]]);
      return { q: 'What may you do after each result?', parts: all.map(([label, a, why, no]) => ({ label, o: ['Do not compare', 'Compare paths', 'Compare and pool'], a, no, why })), hint: 'Step 1 + 2 = partial. All three = full. To pool means to put the data of both countries together in one file.' }; }),
    mc('12-micom2', 'Which MICOM steps must be OK before you may compare paths between two countries?', 'Steps 1 and 2', [['Only step 1', 'The same questions alone are not enough. The construct must also be built in the same way.'], ['Only step 3', 'Step 3 looks at the averages and variances. It only makes sense after steps 1 and 2: the same questions, and a construct that is built in the same way.'], ['All three steps', 'You are too strict. You need all three steps only to put the data of both countries together. To compare paths, the first two are enough.']],
      'Configural and compositional invariance = partial invariance. This is enough for MGA.', 'Partial invariance is enough.'),
    mc('12-hoc', 'What is a good reason to use a higher-order construct?', 'The model gets fewer arrows', [
      ['The sample gets more people', 'The number of people stays the same. You only put small constructs together into a big one, and this changes the model, not the sample.'],
      ['The questions need no check', 'It is the opposite. You must check the small constructs <b>and</b> the big one.'],
      ['The theory is not needed', 'You need a good theory that says the parts belong together.']],
      'Three parts with an arrow to four outcomes make 12 arrows. One big construct makes only 4. This is easier to read.', 'Count the arrows.'),
    mc('12-fimix', 'You think there are different types of customers, but you do not know who belongs to which type. What helps?', 'FIMIX', [
      ['MGA', 'For MGA you must know before who belongs to which group. Here you do not know this yet.'],
      ['MICOM', 'MICOM checks if a construct means the same in groups that you already know. Here you do not know the groups yet.'],
      ['IPMA', 'IPMA shows a manager what to improve first. It does not look for groups of customers.']],
      'It looks for hidden groups (unobserved heterogeneity) and helps you choose how many there are.', 'The groups are hidden.'),
    mc('12-hidden', 'In the full sample the effect of price is 0.02 and not significant. Later you find two groups: 0.40 and −0.38. What does this teach you?', 'Hidden groups can cancel each other out', [
      ['The price does not matter to anybody', 'Price matters a lot in both groups (0.40 and −0.38). But it works in opposite directions, so you do not see it in the full sample.'],
      ['The sample had too many people in it', 'The number of people is not the problem. The problem is that you mixed two groups that react in opposite ways.'],
      ['The two groups must be deleted now', 'Do not delete them. They are your most important finding, because they explain why the full sample shows nothing.']],
      'The plus and the minus give about zero. So it is good to look for hidden groups.', 'What do you get if you mix plus and minus?'),
    read('12-tool', 'Pick the right tool', (r) => {
      const O = ['IPMA', 'MICOM', 'MGA', 'FIMIX-PLS'];
      const does = ['IPMA shows which driver to improve first.', 'MICOM checks if a construct means the same in groups that you already know.', 'MGA compares the paths between groups that you already know.', 'FIMIX-PLS looks for groups that you do not know yet.'];
      const here = ['Here you do not look at groups. You want to choose what to improve.', 'Here you know the two countries, and you ask if trust is measured in the same way in both.', 'Here you know the two countries, and you ask if one effect is stronger in one of them.', 'Here you look for customer types that you do not know yet.'];
      const all = r.shuffle([['What should we improve first to get more loyal customers?', 0, 'It shows in one map how important each driver is and how good you are today.'], ['Is trust measured in the same way in both countries?', 1, 'This check is called measurement invariance.'], ['Is the effect of price stronger in Spain than in Denmark?', 2, 'It tests if a path is really different in two known groups.'], ['Are there customer types that we do not know yet?', 3, 'It helps you to find hidden groups.']]);
      return { q: 'Which tool answers the question?', parts: all.map(([label, a, why]) => ({ label, o: O, a, no: Object.fromEntries(does.map((t, k) => [k, `${t} ${here[a]}`]).filter(([k]) => k !== a)), why })), hint: 'Improve = IPMA. Same meaning = MICOM. Known groups = MGA. Hidden groups = FIMIX.' }; }),
    read('12-mgaread', 'Read an MGA table', (r) => {
      const n = r.shuffle(['Quality → Loyalty', 'Trust → Loyalty', 'Price → Loyalty']), se = r.step(0.07, 0.08, 0.001);
      // three answers, drawn freely, but not all the same. The p-value comes from the gap and its standard error. Some gaps are big and still not clear
      let k; do k = [0, 1, 2].map(() => r.int(0, 2)); while (new Set(k).size < 2);
      const rows = k.map((a) => { for (;;) { const lo = r.step(0.1, 0.34, 0.01), gap = a < 2 ? r.step(0.1, 0.25, 0.01) : r.step(0.07, 0.2, 0.01), p = pOf(gap / (se * r.step(0.6, 1.45, 0.01))), g = a === 0 || (a === 2 && r.chance(0.5)); if (a < 2 ? p < 0.044 : p > 0.056) return g ? [lo + gap, lo, p] : [lo, lo + gap, p]; } });
      return { q: 'MICOM is OK. The level is 5%. In which country is the effect stronger?', table: table(['Arrow', 'Germany', 'Poland', 'p of the difference'], rows.map((x, i) => [n[i], f3(x[0]), f3(x[1]), P(x[2])])), parts: rows.map((x, i) => ({ label: n[i], o: ['Germany', 'Poland', 'No clear difference'], a: x[2] > 0.05 ? 2 : x[0] > x[1] ? 0 : 1,
        no: x[2] > 0.05 ? Object.fromEntries([0, 1].map((j) => [j, x[j] > x[1 - j] ? `You compared the two paths: ${f3(x[j])} is bigger than ${f3(x[1 - j])}. But look first at the p of the difference. It must be below 0.05, and here it is ${f3(x[2])}.` : `Look first at the p of the difference. It is ${f3(x[2])}, and it must be below 0.05 before you can say that one country is stronger. (And this path, ${f3(x[j])}, is even the smaller one.)`]))
          : { [x[0] > x[1] ? 1 : 0]: `You are right that there is a difference, but you chose the wrong country. Compare the two paths: ${f3(Math.max(x[0], x[1]))} is bigger than ${f3(Math.min(x[0], x[1]))}.`, 2: `"No clear difference" is for a p above 0.05. Here p is ${P(x[2]).replace('<', 'below ')}, and this is below 0.05.` },
        why: x[2] > 0.05 ? `p = ${f3(x[2])}. The difference of ${f2(Math.abs(x[0] - x[1]))} can be luck.` : `p is ${P(x[2]).replace('<', 'below ')}, so there is a real difference, and the path in ${x[0] > x[1] ? 'Germany' : 'Poland'} is bigger.` })), hint: 'First the p of the difference. Then the bigger path.' }; }),
    order('12-order', 'Compare two countries', 'Put the steps in the right order.', ['Use the same questions in both countries', 'Check that the measures are good in each country', 'Run MICOM', 'Run MGA', 'Explain the differences'], 'You must know that you measure the same thing before you compare it.', 'MICOM comes before MGA.', [
      [0, 1, 'The same questions come first. You must ask them in both countries before you can check how good the measures are.'],
      [1, 2, 'Check the measures in each country before MICOM. The questions must work well in each country alone, before you compare how they work in both.'],
      [2, 3, 'MICOM comes before MGA. First you must know that the construct means the same in both countries. If not, a difference between the paths could come only from the questions.'],
      [3, 4, 'Explain the differences at the end. First MGA must show which differences are real.']]),
  ],
  cards: [
    ['IPMA: where do you start?', 'High importance and low performance.'],
    ['IPMA: how do you get the performance?', '(average − lowest) ÷ (highest − lowest) × 100'],
    ['MICOM or MGA: which comes first?', 'MICOM (is it measured in the same way?), then MGA (are the paths different?).'],
    ['Which MICOM steps do you need to compare paths?', 'Steps <b>1 and 2</b> (partial invariance)', 1],
    ['Known groups or hidden groups: which tool?', 'Known: MGA. Hidden: FIMIX-PLS.'],
    ['A path is significant in country A and not in B. Are the countries different?', 'Not proven. Test the difference itself (MGA).'],
    ['When may you put two groups in one file (pool)?', 'When <b>all three</b> MICOM steps are OK (full invariance).', 1],
    ['Higher-order construct: what is it, and why use it?', 'A big construct made of smaller ones. Fewer arrows, but it needs a good theory.'],
  ],
};
