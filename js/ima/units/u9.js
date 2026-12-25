// Unit 9: bootstrapping and formative measurement models
import { mc, mcg, cal, read, order, table, f2, f3, runSteps } from '../kit.js';

// draws new numbers until all typical mistakes and half-way results are different, so that the student always gets the fitting text
const apart = (m) => {
  const far = (a, b, k) => Math.abs(a - b) > Math.max(1.7 * 10 ** -k, 0.004 * Math.max(Math.abs(a), Math.abs(b))), half = runSteps(m.steps).slice(0, -1);
  return m.mist.every(([a], i) => m.mist.slice(i + 1).every(([b]) => far(a, b, Math.max(m.dp, 2))) && half.every((s) => far(a, s.v, 3)));
};
const clean = (make) => (r, k) => { let m; for (let i = 0; i < 80; i++) { m = make(r, k); if (apart(m)) break; } return m; };
// why a wrong judgement of the VIF v of question x is wrong
const vifNo = (x, v) => {
  const a = v < 3 ? 0 : v < 5 ? 1 : 2, s = v.toFixed(1), no = {
    0: `"Fine" is only for a VIF below 3. ${x} has ${s}, which is too high for this.`,
    1: a === 0 ? `"Be careful" starts at a VIF of 3. ${x} has only ${s}.` : `"Be careful" is for a VIF between 3 and 5. ${x} has ${s}, which is even higher.`,
    2: `"Real problem" starts at a VIF of 5. ${x} has ${s}, so it does not reach this.` };
  delete no[a]; return no;
};

// 9-vif and 9-keep: a formative construct and its four parts, one for every version
const PARTS = [['service', 'Fast delivery', 'Easy returns', 'Kind staff', 'Clear prices'], ['a good stay', 'Quiet room', 'Tasty breakfast', 'Good location', 'Kind staff'], ['a good flight', 'Leaves on time', 'Wide seats', 'Friendly crew', 'Easy check-in'], ['a good job', 'Fair pay', 'Kind boss', 'Good team', 'Free time'], ['a good app', 'Fast start', 'Clear menu', 'Safe login', 'Few adverts'],
  ['a good course', 'Clear lectures', 'Fair exam', 'Useful tasks', 'Helpful teacher'], ['a healthy life', 'Good sleep', 'Fresh food', 'Daily sport', 'Little stress'], ['a good shop', 'Short queues', 'Wide choice', 'Long opening hours', 'Clean rooms'], ['a good city', 'Safe streets', 'Green parks', 'Cheap buses', 'Many jobs'], ['a good partner firm', 'Pays on time', 'Answers fast', 'Shares its plans', 'Keeps its promises'], ['a good festival', 'Great bands', 'Clean toilets', 'Good food', 'Short queues']];

export default {
  n: 9, id: 'formative', title: 'Bootstrapping and formative measures', blurb: 'How PLS-SEM finds p-values, and the three checks for formative constructs.',
  lesson: [
    { t: 'Bootstrapping: many small copies of your study', c: '9-boot', h: `
      <p>PLS-SEM does not demand normal data. So the usual formulas for p-values do not work. The computer uses a trick called <b>bootstrapping</b>.</p>
      <p>Say you have 200 answers. The computer draws a new sample of 200 from your own answers, <b>with putting back</b>. So one person can come two or three times, and another not at all. Then it runs the model. It does this again and again, <b>10,000 times</b>.</p>
      <p>Now you see how much a number jumps around. This gives you the <b>standard error</b> (how much the number normally moves from sample to sample), the t-value, the p-value and the confidence interval.</p>
      <div class="imaex">Older books (also the 2nd edition of the PLS-SEM book) say 5,000 samples. The newer advice is 10,000.</div>` },
    { t: 'Read the bootstrap result', c: '9-size', h: `
      <p>t = value ÷ bootstrap standard error. A high t means: the value is big compared with how much it jumps around, so it is hardly luck. The limits are the same as before (two-sided): <b>1.65</b> for 10%, <b>1.96</b> for 5% and <b>2.58</b> for 1%.</p>
      <div class="imaex">A <b>weight</b> shows how much one question adds to its construct (more in check 3). Weight 0.30, standard error 0.10: t = 0.30 ÷ 0.10 = 3.0. This is above 1.96, so the weight is significant at the 5% level.</div>
      <p>Or use the 95% interval: if zero is <b>not</b> inside, it is significant. The <b>percentile method</b> is the normal choice. It simply takes the middle 95% of all the bootstrap results.</p>
      <p>Two easy rules: each bootstrap sample has the <b>same size</b> as your real sample. And the number of bootstrap samples must be bigger than the number of people. Why? With only a few samples, the p-values change every time you run it. With many samples they stay almost the same. 10,000 is enough for nearly every study.</p>` },
    { t: 'Formative check 1: convergent validity', c: '9-redund', h: `
      <p>For formative constructs you cannot use AVE or reliability. You use three other checks.</p>
      <p><b>First: do the parts together really catch the construct?</b> You ask one extra question about the whole thing, like "Overall, how good is our service?". Then you check how strongly your formative construct is linked to this one question.</p>
      <p>This is called <b>redundancy analysis</b>. The path should be <b>0.708 or higher</b>. (0.70 is also used.) The reason is the same as for loadings: 0.708² = 0.50, so your parts explain at least half of the overall question.</p>
      <p>You must plan this <b>before</b> you send the survey, because you need the extra question in it.</p>` },
    { t: 'Formative check 2: do the parts overlap?', c: '9-vif', h: `
      <p>In a reflective construct the questions say nearly the same, so you <i>want</i> high correlations. In a formative one every question is a different part, so you do <b>not</b>. If two parts say the same, the model cannot tell which one does the work.</p>
      <p>Look at the <b>VIF</b> of every question. You know it from regression (unit 5). Here it shows how much one question repeats what the other questions of the same construct already say. The lowest possible value is 1: no overlap.</p>
      <ul><li>below <b>3</b>: fine</li><li>from 3, but below 5: be careful</li><li><b>5</b> or more: a real problem</li></ul>
      <p>What to do: drop a question, or join two into one, if the meaning allows it. Do this before you look at the weights, because with overlap you cannot trust them.</p>` },
    { t: 'Formative check 3: does each part matter?', c: '9-weights', h: `
      <p>Every formative question has a <b>weight</b> (also called outer weight). It shows how much this part adds when all other parts are in the model. The <b>loading</b> shows how strong it is <b>alone</b>.</p>
      <p>Go through these questions:</p>
      <ol><li>Is the <b>weight significant</b>? Yes: keep the question.</li>
      <li>If not: is the <b>loading 0.50 or higher</b>? Yes: keep it. Alone it is still important.</li>
      <li>If the loading is below 0.50: is it <b>at least significant</b>? Yes: this is a case in between. You may delete the question, but keep it if your theory needs it. No: nothing speaks for it in the data, so think about deleting it.</li></ol>
      <p>Before you delete, always ask if you lose a part of the meaning. If the questions cover all parts of the idea, this is called <b>content validity</b>.</p>` },
    { t: 'Do not mix up the two lists', c: '9-mix', h: `
      <div class="imatw"><table class="data imat"><tr><td></td><th>Reflective</th><th>Formative</th></tr>
      <tr><td>Questions should agree?</td><td>Yes</td><td>No need</td></tr>
      <tr><td>Convergent validity</td><td>AVE</td><td>Redundancy analysis</td></tr>
      <tr><td>Look at first</td><td>Loadings</td><td>Weights</td></tr>
      <tr><td>High correlation of questions</td><td>Good</td><td>A problem (VIF)</td></tr>
      <tr><td>Reliability (alpha, ρc)</td><td>Yes</td><td>Never</td></tr></table></div>
      <p>This table is a classic for a multiple-choice test. Try to say it from memory.</p>` },
  ],
  items: [
    mc('9-boot', 'What does bootstrapping do?', 'It draws many samples from your own data', [
      ['It collects new answers from more people', 'No new people are asked. It only uses the answers you have.'],
      ['It deletes the people with strange answers', 'This is data cleaning. You do it before the analysis. Bootstrapping deletes nobody, it draws new samples from all your answers.'],
      ['It makes the data follow a normal curve', 'It works <b>without</b> normal data. It does not change the data.']],
      'It draws with putting back, runs the model each time, and looks at how much the numbers jump around.', 'Where do the new samples come from?'),
    mc('9-whyboot', 'Why does PLS-SEM need bootstrapping?', 'It does not assume normal data', [
      ['It has no path coefficients', 'PLS-SEM has path coefficients. Bootstrapping comes after that: it tests if they are significant.'],
      ['It only works with big samples', 'PLS-SEM can also work with quite small samples, so this is not the reason. The reason is the shape of the data, not the number of people.'],
      ['It cannot calculate an R²', 'PLS-SEM gives you R² without bootstrapping. What is missing without it are the p-values.']],
      'The usual formulas for p-values need normal data. Bootstrapping does not.', 'What do the usual p-value formulas need?'),
    mcg('9-size', 'Size of a bootstrap sample', (r) => {
      const n = 2 * r.int(76, 260);
      return { q: `Your study has <b>${n}</b> people. How many people are in <b>each</b> bootstrap sample?`, right: String(n), wrong: [['10,000', `This is the <b>number</b> of bootstrap samples, not the size of each one. In each sample there are as many people as in your study: ${n}.`], [String(n / 2), `You took half of your people. But each bootstrap sample must be as big as your real sample. Smaller samples would jump around more than your real study does.`], [String(n - 1), 'You took away 1. You know n − 1 from the formula for the variance, but here nothing is taken away. Each sample is as big as your real one.']], why: `Each bootstrap sample has the same size as your real sample. Some people come more than once.`, hint: 'There is the number of samples, and the size of each one.' }; }),
    mc('9-10000', 'How many bootstrap samples should you use for the final results today?', '10,000', [['100', 'This is far too few. If you ran it again, you would get other p-values. With 10,000 samples the results stay nearly the same.'], ['300', 'You mixed up two settings. 300 is the round limit in older versions of the program, for the PLS calculation itself. It is not the number of bootstrap samples.'], ['1,000', '1,000 is OK for a quick first look. For the final report you need more, so that the p-values are stable.']],
      'New advice: 10,000. In the 2nd edition of the book it was 5,000.', 'It is more than the older advice of 5,000.'),
    cal('9-t', 't-value from the bootstrap', clean((r) => {
      const w = r.step(0.15, 0.52, 0.001), s = r.step(0.055, 0.13, 0.001);
      return { q: `A formative question has a weight of <b>${w}</b>. The bootstrap standard error is <b>${s}</b>. What is the t-value?`, label: 't-value', dp: 3, sheet: [[['Weight', w], ['Standard error', s]], ['=B1/B2']], steps: [{ t: 'Divide the weight by its standard error. If the result is above 1.96, the weight is significant at the 5% level', x: `${w} / ${s}` }], limits: [0, 1e9, 'Both numbers are above 0, so the t-value cannot be negative.'],
        mist: [[s / w, `You turned it around. The weight goes on top: ${w} ÷ ${s}.`], [w * s, `You multiplied the two numbers. You must divide the weight by its standard error: ${w} ÷ ${s}.`], [w - s, `You took the standard error away from the weight. You must divide: ${w} ÷ ${s}.`], [w - 1.96 * s, `This is the lower end of a 95% interval. The question asks for the t-value, so divide: ${w} ÷ ${s}.`]], hints: ['The t-value compares the number with how much it jumps around.', `Weight = ${w}. Standard error = ${s}.`] }; })),
    mc('9-replace', 'In a bootstrap sample, the same person can appear three times. Is this a mistake?', 'No, people are drawn with putting back', [
      ['Yes, each person may appear only once', 'If each person could appear only once, every sample would be a copy of your real one. Then you could not see how much the results jump.'],
      ['Yes, the sample has to be drawn again', 'Nothing went wrong, so you do not draw it again. The people are drawn with putting back, so one person can come more than once.'],
      ['No, the person answered three times', '"No" is right, but the reason is not. The person answered only once. The computer drew this answer three times.']],
      'Because people are put back, every sample is a bit different. This shows how much the results can jump.', 'What if nobody could appear twice?'),
    mc('9-redund', 'How do you check the convergent validity of a formative construct?', 'Link it to one overall question on the same idea', [
      ['Calculate the AVE and compare it with 0.50', 'AVE asks if the questions agree with each other. The parts of a formative construct do not have to agree, so AVE does not work here.'],
      ['Check that the composite reliability is above 0.70', 'Reliability asks if the questions agree with each other. The parts of a formative construct do not have to agree, so you do not use it here.'],
      ['Compare the root of the AVE with its correlations', 'This is the Fornell-Larcker check for reflective constructs. It also tests another thing: if two constructs are really different.']],
      'This is called redundancy analysis. The path should be 0.708 or higher.', 'You need an extra question like "Overall, how good is …?"'),
    mcg('9-redval', 'Judge a redundancy analysis', (r) => {
      const ok = r.chance(0.5), v = ok ? r.step(0.73, 0.88, 0.01) : r.step(0.42, 0.66, 0.01);
      const Y = ['Convergent validity is OK', `You accepted a path that is too low. It must be 0.708 or higher, and ${v} is lower.`], N = ['Convergent validity is not OK', `You were too strict. The limit is 0.708, and ${v} is above it, so it passes.`];
      return { q: `The redundancy analysis for the formative construct "service" gives a path of <b>${v}</b>. What do you say?`, right: (ok ? Y : N)[0], wrong: [ok ? N : Y, ['Discriminant validity is OK', 'Discriminant validity asks if two <b>different</b> constructs are really different. Here you compare the construct with one overall question on the <b>same</b> idea. This is convergent validity.'], ['The questions overlap too much', 'You see overlap between the questions in the VIF, not here. This path shows how well the parts together catch the whole idea.']], why: `${v} is ${ok ? 'above' : 'below'} 0.708. ${ok ? 'The parts catch at least half of the overall question.' : 'Some important part of the construct is probably missing.'}`, hint: 'The limit is 0.708.' }; }),
    read('9-vif', 'VIF of formative questions', (r, m) => {
      const [name, ...parts] = PARTS[m], n = r.shuffle(parts).slice(0, 3), v = r.shuffle([r.step(1.2, 2.6, 0.1), r.step(3.3, 4.6, 0.1), r.step(5.4, 8.8, 0.1)]);
      const k = (x) => (x < 3 ? 0 : x < 5 ? 1 : 2);
      return { q: `Do the parts of "${name}" overlap too much?`, table: table(['Question', 'VIF'], n.map((x, i) => [x, v[i].toFixed(1)])), parts: n.map((x, i) => ({ label: `${x} (${v[i].toFixed(1)})`, o: ['Fine', 'Be careful', 'Real problem'], a: k(v[i]), no: vifNo(x, v[i]), why: ['For VIF, low is good. Below 3 the question overlaps little with the others.', 'Between 3 and 5 the question overlaps quite a lot with the others.', 'From 5 the question repeats too much of what the other questions already say.'][k(v[i])] })), hint: 'Below 3 is fine. From 3, but below 5: be careful. 5 or more is a real problem.' }; }, true),
    mc('9-weights', 'What is the difference between a weight and a loading of a formative question?', 'The weight counts the other parts, the loading looks at it alone', [
      ['The weight is for people, the loading is for the questions', 'Both numbers belong to the questions, not to people. The difference is if you look at the question together with the others or alone.'],
      ['The weight is always bigger than the loading of the question', 'Not always. The weight is often smaller, because the other questions take some of the work.'],
      ['The weight is only for reflective constructs, not for formative', 'You turned it around. For formative constructs you look at the weights first. For reflective ones you look at the loadings.']],
      'Weight = what this part adds next to the others. Loading = how strong the link is when you look at this part alone.', 'One looks at the part together with the others, one looks at it alone.'),
    read('9-keep', 'Keep or delete a formative question?', (r, s) => {
      const [name, ...parts] = PARTS[s], n = r.shuffle(parts), w = r.pick([[0.41, 0.002], [0.36, 0.004], [0.47, 0.001]]), k = r.pick([[0.09, 0.31, 0.66], [0.07, 0.42, 0.58], [0.11, 0.19, 0.71]]), b = r.pick([[0.04, 0.58, 0.21, 0.19], [0.06, 0.47, 0.17, 0.26], [0.03, 0.71, 0.13, 0.34]]), m = r.pick([[0.28, 0.021, 0.44, 0.004], [0.24, 0.032, 0.39, 0.006], [0.31, 0.014, 0.47, 0.003]]);
      // [weight, its p, loading, its p (0 = below 0.001), answer, why, why the other answer is wrong]
      const rows = r.shuffle([[...w, r.pick([0.74, 0.78, 0.82]), 0, 0, `The weight is significant (p = ${f3(w[1])}). Keep it.`, 'Look at the weight first. If it is significant, the question adds something, and you are done.'], [...k, 0, 0, `The weight is not significant, but the loading is ${f2(k[2])} (0.50 or higher). Keep it.`, 'You stopped too early. A weight that is not significant is not enough to delete a question. You must also look at the loading.'], [...b, 1, `The weight is not significant, and the loading is low (${f2(b[2])}) and not significant. Think about deleting it.`, 'To keep a question, the weight must be significant or the loading must be 0.50 or higher. Here both are missing.'], [...m, 0, `The weight is significant (p = ${f3(m[1])}). This is enough. Keep it.`, `Maybe you looked at the loading of ${f2(m[2])}, which is below 0.50. But you need the loading only when the weight is not significant.`]]);
      return { q: `These are the parts of "${name}". The level is 5%. What do the rules say?`, table: table(['Question', 'Weight', 'p (weight)', 'Loading', 'p (loading)'], rows.map((x, i) => [n[i], f2(x[0]), f3(x[1]), f2(x[2]), x[3] === 0 ? '<0.001' : f3(x[3])])), parts: rows.map((x, i) => ({ label: n[i], o: ['Keep', 'Think about deleting'], a: x[4], no: { [1 - x[4]]: x[6] }, why: x[5] })), hint: 'First the weight: significant? If not, the loading: 0.50 or higher?' }; }, true),
    mc('9-keepmc', 'A formative question has a weight that is not significant and a loading of 0.63. What do you do?', 'Keep it, because the loading is high enough', [
      ['Delete it, because the weight is not significant', 'You stopped too early. When the weight is not significant, look at the loading. 0.63 is above 0.50, so the question stays.'],
      ['Keep it, because every formative question must stay', '"Keep it" is right, but the reason is not. You may delete a formative question if its weight and its loading are both weak.'],
      ['Delete it, because the loading is below 0.708', 'You used the limit for reflective constructs. For a formative question with a weak weight the limit is 0.50, and 0.63 is above it.']],
      'With a loading of 0.50 or higher, the question is important alone. So it stays.', 'Second question: is the loading 0.50 or higher?'),
    mc('9-content', 'Before you delete a weak formative question, what must you think about?', 'If you lose a part of the meaning', [
      ['If the AVE of the construct goes up', 'You do not use AVE for formative constructs, because their questions do not have to agree. Think about what the question means.'],
      ['If the alpha of the construct goes up', 'You do not use alpha for formative constructs, because their questions do not have to agree. Think about what the question means.'],
      ['If the sample gets bigger after that', 'If you delete a question, the number of people stays the same. What can change is the meaning of the construct.']],
      'The parts together build the construct. This is called content validity.', 'The parts build the construct.'),
    read('9-mix', 'Reflective or formative check?', (r) => {
      const all = r.shuffle([['AVE of 0.50 or more', 0, 'AVE asks if the questions agree. In a reflective construct they should.', 'The parts of a formative construct do not have to agree, so AVE does not work there. You use redundancy analysis in its place.'], ['Redundancy analysis', 1, 'It links a formative construct to one overall question on the same idea. This is how you check its convergent validity.', 'For a reflective construct you check convergent validity with the AVE, so you do not need redundancy analysis there.'], ["Cronbach's alpha of 0.70 or more", 0, 'In a reflective construct the questions show the same idea, so they should agree.', "Cronbach's alpha asks if the questions agree with each other. In a formative construct they do not have to, because each one is a different part."], ['VIF of each question below 5', 1, 'In a formative construct each question should add its own part. A VIF below 5 shows that they do not repeat each other too much.', 'In a reflective construct the questions should be alike, so overlap is normal there.'], ['Significant outer weights', 1, 'In a formative construct the questions build the construct. The weight shows how much each one adds.', 'For a reflective construct you look mainly at the loadings, not at the weights.'], ['Loadings of 0.708 or more', 0, 'In a reflective construct every question should show the same idea. So each loading should be high.', 'In a formative construct the questions do not have to go together, so 0.708 is not the limit for their loadings.']]).slice(0, 5);
      return { q: 'Which type of construct is this check mainly for?', parts: all.map(([label, a, why, no]) => ({ label, o: ['Reflective', 'Formative'], a, no: { [1 - a]: no }, why })), hint: 'Reflective: the questions should agree. Formative: they should not overlap.' }; }),
    order('9-order', 'Check a formative construct', 'Put the checks in the right order.', ['Redundancy analysis (convergent validity)', 'VIF of the questions (overlap)', 'Weights: are they significant?', 'Loadings of the questions with weak weights', 'Decide about deleting'], 'If questions overlap, the weights cannot be trusted. So VIF comes before the weights.', 'Weights can only be trusted when the parts do not overlap.', [
      [0, 1, 'Redundancy analysis comes first. It checks if the parts together catch the whole idea. Only then does it make sense to look at the single questions.'],
      [1, 2, 'VIF comes before the weights. If two questions overlap, the model cannot tell which one does the work. Then you cannot trust the weights.'],
      [2, 3, 'Look at the weights before the loadings. You need the loading only for questions with a weight that is not significant.'],
      [3, 4, 'Decide about deleting at the very end. A question with a weak weight can still stay if its loading is 0.50 or higher.']]),
  ],
  cards: [
    ['How many bootstrap samples?', '<b>10,000</b> (older books: 5,000)', 1],
    ['How big is each bootstrap sample?', 'As big as your real sample.'],
    ['Redundancy analysis: the limit', '<b>0.708</b> or more (0.70 is also used)', 1],
    ['VIF: two limits', '<b>3</b> (be careful) and <b>5</b> (real problem)', 1],
    ['Formative: the weight is not significant. What now?', 'Look at the loading. <b>0.50</b> or more: keep.', 1],
    ['The three checks for formative constructs', 'Redundancy analysis, VIF, weights.'],
  ],
};
