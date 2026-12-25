// Unit 8: check reflective measurement models
import { mc, mcg, cal, read, order, table, f3, num, runSteps } from '../kit.js';

const NAMES = ['Trust', 'Satisfaction', 'Loyalty', 'Quality', 'Service', 'Design'];
const relOK = (v) => (v < 0.6 ? 0 : v < 0.7 ? 1 : v <= 0.95 ? 2 : 3);
// draws new numbers until all typical mistakes and half-way results are different, so that the student always gets the fitting text
const apart = (m) => {
  const far = (a, b, k) => Math.abs(a - b) > Math.max(1.7 * 10 ** -k, 0.004 * Math.max(Math.abs(a), Math.abs(b))), half = runSteps(m.steps).slice(0, -1);
  return m.mist.every(([a], i) => m.mist.slice(i + 1).every(([b]) => far(a, b, Math.max(m.dp, 2))) && half.every((s) => far(a, s.v, 3)));
};
const clean = (make) => (r, k) => { let m; for (let i = 0; i < 80; i++) { m = make(r, k); if (apart(m)) break; } return m; };
// why a wrong judgement of the reliability v of construct x is wrong
const relNo = (x, v) => {
  const a = relOK(v), s = f3(v), no = {
    0: a === 3 ? `You looked at the wrong end. ${s} is a very high number, not a low one.` : `"Too low" is for values below 0.60. ${x} has ${s}, which is above this limit.`,
    1: a === 0 ? `"Only if exploratory" starts at 0.60. ${x} has only ${s}, so it is too low for every kind of study.` : `"Only if exploratory" is for values between 0.60 and 0.70. ${x} has ${s}, which is higher.`,
    2: a === 3 ? `You may think that higher is always better, but reliability can also be too high. ${x} has ${s}, and the limit is 0.95.` : `"Good" starts at 0.70. ${x} has only ${s}.`,
    3: `"Too high" is for values of 0.95 or more. ${x} has only ${s}.` };
  delete no[a]; return no;
};

export default {
  n: 8, id: 'reflective', title: 'Check reflective measures', blurb: 'Loadings, reliability, AVE and HTMT: are your questions good enough?',
  lesson: [
    { t: 'Four checks in a fixed order', c: '8-order', h: `
      <p>You have a reflective construct like trust with three questions. Before you believe any result, you check four things:</p>
      <ol><li><b>Each question</b>: is it strongly linked to its construct? (loading)</li>
      <li><b>The questions together</b>: do they agree with each other? (reliability)</li>
      <li><b>Convergent validity</b>: does the construct explain its own questions? (AVE)</li>
      <li><b>Discriminant validity</b>: is it really different from the other constructs? (HTMT)</li></ol>` },
    { t: 'Check 1: loadings', c: '8-low', h: `
      <p>The <b>loading</b> shows how strongly a question is linked to its construct. It should be <b>0.708 or higher</b>. Why this odd number? 0.708² = 0.50. So the construct explains at least half of the question. The other half is <b>error</b>: things that have nothing to do with the construct. In daily work people say 0.70.</p>
      <div class="imaex">Loading 0.80: 0.80 × 0.80 = 0.64. The construct explains 64% of the question. The error is 1 − 0.64 = 0.36, so 36%.</div>
      <p>What if it is lower?</p>
      <ul><li><b>Below 0.40</b>: always delete the question.</li>
      <li><b>From 0.40, but below 0.708</b>: do not delete it at once. Delete it only if this lifts the reliability or the AVE <b>above its limit</b>. Think also about the meaning: do you lose something important?</li>
      <li><b>0.708 or higher</b>: keep it.</li></ul>` },
    { t: 'Check 2: do the questions agree?', c: '8-rel95', h: `
      <p>If all questions measure trust, a person who gives a high number to one should give a high number to the others too. This is called <b>internal consistency reliability</b>. There are three numbers for it:</p>
      <ul><li><b>Cronbach's alpha</b> is careful. It is often a bit too low.</li>
      <li><b>Composite reliability ρc</b> is often a bit too high.</li>
      <li><b>ρA</b> (say "rho A") normally lies between the two. It is a good middle way.</li></ul>
      <p>The limits are the same for all three:</p>
      <div class="imatw"><table class="data imat"><tr><th>Value</th><th>Meaning</th></tr><tr><td>below 0.60</td><td>Not reliable</td></tr><tr><td>from 0.60, but below 0.70</td><td>OK only for new, exploratory research</td></tr><tr><td><b>0.70 to 0.90</b></td><td><b>Good</b></td></tr><tr><td>above 0.90, but below 0.95</td><td>Still OK, but be careful: check if some questions say the same thing</td></tr><tr><td>0.95 or more</td><td>Too high: the questions are nearly copies, or people clicked the same number everywhere (straight-lining)</td></tr></table></div>
      <p>The computer gives you these numbers. But you should be able to calculate two of them.</p>
      <p><b>Cronbach's alpha = M ÷ (M − 1) × (1 − sum of the variances ÷ variance of the sum)</b></p>
      <p>M is the number of questions. "Variance of the sum" means: add up the answers of each person, then take the variance of these sums. When the answers go up and down together, the sums differ a lot from person to person. Then the fraction gets small and alpha gets high. The part M ÷ (M − 1) is a correction. Without it, alpha could never reach 1.</p>
      <div class="imaex">3 questions with the variances 1.2, 1.5 and 1.3. Together: 4.0. Variance of the sum: 8.0.<br>1 − 4.0 ÷ 8.0 = 0.50.<br>3 ÷ 2 × 0.50: alpha = 0.75. This is good.</div>
      <p><b>ρc = (sum of the loadings)² ÷ ((sum of the loadings)² + sum of the errors)</b></p>
      <p>The error of one question is 1 − loading². Why add the loadings first and then square? What the questions share points in the same direction, so it grows when you put them together. The errors are different in each question, so you only add them.</p>
      <div class="imaex">Loadings 0.80, 0.70 and 0.90. Sum: 2.40. Squared: 5.76.<br>Errors: 0.36 + 0.51 + 0.19 = 1.06.<br>5.76 ÷ (5.76 + 1.06): ρc = 0.845. This is good.</div>` },
    { t: 'Check 3: AVE', c: '8-avewhat', h: `
      <p><b>AVE</b> means average variance extracted. Variance = how different the answers are. AVE is the average share of the questions that the construct explains. It must be <b>0.50 or higher</b>. Below 0.50 there is more error than construct in the questions.</p>
      <p>How to get it: square every loading, add them up, and divide by the number of questions.</p>
      <div class="imaex">Loadings 0.80, 0.70 and 0.90.<br>Squared: 0.64 + 0.49 + 0.81 = 1.94.<br>Divided by 3: AVE = 0.647. This is above 0.50, so it is fine.</div>` },
    { t: 'Check 4: is it different from the others?', c: '8-htmt', h: `
      <p>If people answer the trust questions and the satisfaction questions in the same way, you do not have two constructs. You have one with two names.</p>
      <p>The best check is <b>HTMT</b>. It compares the correlations <b>between</b> two constructs with the correlations <b>inside</b> each one. A <b>low</b> value is good: then the questions of one construct belong together much more than the questions of two constructs.</p>
      <p><b>HTMT = average correlation between ÷ √(average inside the first × average inside the second)</b></p>
      <p>The root at the bottom is a special kind of average of the two "inside" numbers. You multiply them and take the square root.</p>
      <div class="imaex">Between trust and price: 0.30. Inside trust: 0.80. Inside price: 0.45.<br>0.80 × 0.45 = 0.36. The square root is 0.60.<br>0.30 ÷ 0.60: HTMT = 0.50. This is low, so trust and price are different.</div>
      <ul><li>Constructs that are clearly different (price and trust): below <b>0.85</b></li>
      <li>Constructs that are close in meaning (trust and satisfaction): below <b>0.90</b></li></ul>
      <p>Your HTMT comes from one sample, so luck plays a part. That is why you also test it with <b>bootstrapping</b> (more in unit 9). The computer draws thousands of new samples from your own data and calculates HTMT each time. This gives an <b>interval</b>: from the lowest to the highest value that is still likely. The upper end of the interval must stay below the limit you chose.</p>` },
    { t: 'The older check: Fornell-Larcker', c: '8-fl', h: `
      <p>You will still see this in many articles. Rule: the <b>square root of the AVE</b> of a construct must be higher than its correlations with all other constructs. Why the root? AVE is made of squared numbers, and correlations are not squared. The root makes them comparable.</p>
      <p>In the table, the square roots are on the <b>diagonal</b>. Each one must be the biggest number in its row and its column.</p>
      <p>Studies showed that this check misses many problems. Another old check is <b>cross-loadings</b>: every question must have a higher loading on its own construct than on all other constructs. This check is also weak. So: use HTMT, and know the old ones so you can read articles.</p>
      <p>And remember: all four checks are for <b>reflective</b> constructs only. The parts of a formative construct do not have to agree with each other.</p>` },
  ],
  items: [
    mc('8-708', 'Why should a loading be at least 0.708?', 'Then the construct explains half of the question', [
      ['Then the p-value of the question is below 5%', 'The loading says how <b>strong</b> the link is. The p-value says if the link could be just luck. You find it in another way, with bootstrapping (unit 9).'],
      ['Then the question is the same as the others', 'A loading does not compare the questions with each other. It shows how strongly one question belongs to its construct. Square it to see how much of the question the construct explains.'],
      ['Then the sample has more than 100 people in it', 'A loading describes one question. It does not tell you how many people answered. Square 0.708 to see why it is the limit.']],
      '0.708² = 0.50. The squared loading is the share of the question that the construct explains.', 'Square it. What do you get?'),
    mcg('8-low', 'What to do with a low loading', (r) => {
      const v = r.pick([0.28, 0.33, 0.37]), m = r.pick([0.55, 0.61, 0.64]), low = r.chance(0.4);
      return low ? { q: `A question in a reflective construct has a loading of <b>${v}</b>. What do you do?`, right: 'Delete the question', wrong: [['Keep it, it is above zero', 'Being above zero is not enough. Below 0.40 the question has too little to do with the construct, so it must go.'], ['Turn it into a formative one', 'You cannot change the type just to save a question. The type depends on what the questions mean, not on a low number.'], ['Keep it if the AVE is fine', 'This rule is for 0.40 to 0.708. Below 0.40 you always delete.']], why: `Below 0.40 you always delete. The construct explains only ${Math.round(v * v * 100)}% of this question.`, hint: 'There are three zones: below 0.40, from 0.40 to just below 0.708, and 0.708 or higher.' }
        : { q: `A question has a loading of <b>${m}</b>. The AVE is 0.58 and the reliability is 0.81. What do you do?`, right: 'Keep the question', wrong: [['Delete it, it is below 0.708', 'Not at once. You only delete it if this lifts AVE or reliability above the limit. They are already fine.'], ['Delete the whole construct', 'One weaker question is no reason to delete everything. The construct is fine: the AVE (0.58) is above 0.50 and the reliability (0.81) is above 0.70.'], ['Change the answers of people', 'You may never change what people answered. This would be cheating. Look at the AVE and the reliability instead: both are fine.']], why: 'The loading is between 0.40 and 0.708. AVE (0.58) and reliability (0.81) already pass, so there is no need to delete.', hint: 'It is in the middle zone. Do AVE and reliability already pass?' }; }),
    cal('8-indrel', 'How much of a question is explained?', clean((r) => {
      const l = r.step(0.62, 0.93, 0.01);
      return { q: `A question has a loading of <b>${l}</b>. How much of this question does the construct explain?`, label: 'Explained share (0 to 1)', dp: 3, sheet: [[['Loading', l]], ['=B1^2']], steps: [{ t: 'Square the loading. The result is the share that the construct explains. The rest is error', x: `${l}^2` }], limits: [0, l, `If you square a number between 0 and 1, it gets smaller. So the answer must lie between 0 and ${l}.`],
        mist: [[1 - l * l, `You went one step too far. 1 − ${l}² is the share that is <b>not</b> explained (the error). Stop at the squared loading: ${l} × ${l}.`], [l, `This is the loading itself. It shows how strong the link is, but not the explained share. Square it: ${l} × ${l}.`], [Math.sqrt(l), `You took the square root. This is the opposite of squaring. Multiply the loading by itself: ${l} × ${l}.`], [2 * l, `You multiplied by 2. Squared means the number times itself: ${l} × ${l}.`]], hints: ['The loading is like a correlation. To get the explained share, you do one thing with it.', `Loading = ${l}. Multiply it by itself.`] }; })),
    cal('8-ave', 'Calculate AVE', clean((r) => {
      const m = r.pick([3, 3, 4]), l = Array.from({ length: m }, () => r.step(0.61, 0.92, 0.01)), s2 = l.reduce((a, b) => a + b * b, 0), s = l.reduce((a, b) => a + b, 0);
      return { q: `Trust has ${m} questions with the loadings <b>${l.join(', ')}</b>. What is the AVE?`, label: 'AVE', dp: 3, sheet: [[['Loadings', ...l]], [`=SUMSQ(B1:${m === 4 ? 'E' : 'D'}1)`, `={1}/COUNT(B1:${m === 4 ? 'E' : 'D'}1)`]], steps: [{ t: 'Square every loading and add them up', x: l.map((x) => `${x}^2`).join(' + ') }, { t: `Divide by the number of questions (${m}). The limit for AVE is 0.50: at or above it, convergent validity is OK`, x: `{1} / ${m}` }],
        limits: [0, 1, 'AVE is a share, so it is never below 0 and never above 1. Your number is not possible.'],
        mist: [[s / m, `This is the normal average of the loadings. You forgot to square them. Square each loading first, then add them up and divide by ${m}.`], [(s / m) ** 2, `You took the average first and squared it after. The order is the other way: square each loading, add them up, then divide by ${m}.`],
          [Math.sqrt(s2 / m), `This is the square root of the AVE. You need this root later for the Fornell-Larcker check. The question asks for the AVE itself, so stop before the root: squared loadings added up ÷ ${m}.`], [1 - s2 / m, 'This is the share that is <b>not</b> explained (the error). You took 1 minus the AVE. Leave out the "1 minus".'], [s, `You only added the loadings. Square each one before you add them, and then divide by ${m}.`]],
        hints: ['AVE is the average share of the questions that the construct explains. A share is a squared loading.', `The loadings are ${l.join(', ')}. There are ${m} questions.`] }; })),
    cal('8-cr', 'Calculate composite reliability', clean((r) => {
      const l = Array.from({ length: 3 }, () => r.step(0.62, 0.9, 0.01)), s = l.reduce((a, b) => a + b, 0), s2 = l.reduce((a, b) => a + b * b, 0), e = 3 - s2;
      return { q: `Loyalty has three questions with the loadings <b>${l.join(', ')}</b>. What is the composite reliability ρc?`, label: 'Composite reliability', dp: 3, sheet: [[['Loadings', ...l]], ['=SUM(B1:D1)^2', '=(1-B1^2)+(1-C1^2)+(1-D1^2)', '={1}/({1}+{2})']], steps: [{ t: 'Add the loadings and square the sum', x: `(${l.join(' + ')})^2` }, { t: 'Find the error of each question (1 − loading²) and add them up', x: l.map((x) => `(1 - ${x}^2)`).join(' + ') }, { t: 'Divide step 1 by step 1 plus step 2. From 0.70 to 0.90 is good', x: '{1} / ({1} + {2})' }],
        limits: [0, 1, 'Composite reliability is never below 0 and never above 1, so your number is not possible.'],
        mist: [[s2 / 3, 'You squared each loading first and added after. This gives the AVE. For composite reliability, add the loadings <b>first</b> and then square the sum.'], [e / (s * s + e), 'You put the error on top. The squared sum of the loadings goes on top. The error is only at the bottom.'],
          [s / (s + e), `You forgot to square the sum of the loadings. The sum is ${num(s)}. Square it, and use this number on the top and at the bottom.`], [s * s / (s * s + 3 - s), 'You used 1 − loading for the error. The loading must be squared there: 1 − loading² for each question.'],
          [s * s / e, 'You divided by the error only. At the bottom you need both parts together: the squared sum <b>plus</b> the error.']],
        hints: ['Composite reliability = the good part ÷ (the good part + the error part).', `Good part: add ${l.join(', ')} and square the sum. Error part: for each question 1 − loading² (what the construct does not explain), then add the three.`] }; })),
    cal('8-alpha', "Calculate Cronbach's alpha", clean((r) => {
      const v = Array.from({ length: 3 }, () => r.step(1.1, 1.9, 0.1)), sv = v.reduce((a, b) => a + b, 0), t = +(sv * r.pick([1.9, 2.0, 2.1, 2.2])).toFixed(1);
      return { q: `Satisfaction has <b>3</b> questions with the variances <b>${v.join(', ')}</b>. The variance of the sum of the three answers is <b>${t}</b>. What is Cronbach's alpha?`, label: "Cronbach's alpha", dp: 3, sheet: [[['Variances of the questions', ...v], ['Variance of the sum', t], ['Number of questions', 3]], ['=SUM(B1:D1)', '=1-{1}/B2', '=B3/(B3-1)*{2}']], steps: [{ t: 'Add the variances of the questions', x: v.join(' + ') }, { t: 'Divide by the variance of the sum, and take 1 minus this', x: `1 - {1} / ${t}` }, { t: 'Multiply by M ÷ (M − 1), where M is the number of questions. From 0.70 to 0.90 is good', x: '3 / (3 - 1) * {2}' }],
        limits: [-1e9, 1, "Cronbach's alpha can never be above 1, so your number is not possible."],
        mist: [[(2 / 3) * (1 - sv / t), 'You turned the first fraction around. It is M ÷ (M − 1), so multiply by 3 ÷ 2, not by 2 ÷ 3.'], [1.5 * sv / t, `You forgot "1 minus". First calculate 1 − ${num(sv)} ÷ ${t}. Then multiply this by 3 ÷ 2.`],
          [1 - 1.5 * sv / t, `You multiplied too early. First calculate all of 1 − ${num(sv)} ÷ ${t}. Only then multiply the result by 3 ÷ 2.`], [3 * (1 - sv / t), 'You multiplied by 3 only. The first part is M ÷ (M − 1), so you must also divide by 2.'], [1.5 * (1 - t / sv), `You turned the second fraction around. The sum of the variances (${num(sv)}) goes on top, and the variance of the sum (${t}) goes at the bottom.`]],
        hints: ['Alpha compares the variance of the single questions with the variance of their sum. If the answers go up and down together, the sum varies much more, and alpha is high.', `M = 3 questions. Variances: ${v.join(', ')}. Variance of the sum: ${t}. Formula: M ÷ (M − 1) × (1 − sum of variances ÷ variance of the sum).`] }; })),
    read('8-rel', 'Is the reliability OK?', (r) => {
      const n = r.shuffle(NAMES).slice(0, 4), v = r.shuffle([r.pick([0.48, 0.53, 0.57]), r.pick([0.62, 0.66, 0.68]), r.pick([0.76, 0.82, 0.87]), r.pick([0.962, 0.971])]), W = ['Below 0.60 the questions do not agree enough.', 'From 0.60 to 0.70 it is OK only in exploratory research (a first study of a new topic).', 'The good range goes from 0.70 to 0.90.', 'From 0.95 the questions are nearly copies of each other.'];
      return { q: 'Judge the composite reliability of each construct.', table: table(['Construct', 'Composite reliability'], n.map((x, i) => [x, f3(v[i])])), parts: n.map((x, i) => ({ label: `${x} (${f3(v[i])})`, o: ['Too low', 'Only if exploratory', 'Good', 'Too high'], a: relOK(v[i]), no: relNo(x, v[i]), why: W[relOK(v[i])] })), hint: 'Below 0.60: too low. From 0.60, but below 0.70: only for exploratory research. 0.70 to 0.90: good. 0.95 or more: too high.' }; }),
    mc('8-rel95', 'A construct has a composite reliability of 0.97. What does it tell you?', 'The questions are nearly copies of each other', [
      ['The construct is measured in the best possible way', 'Higher is not always better. From 0.95 it is a warning, because you asked nearly the same thing several times.'],
      ['The construct has nothing to do with the questions', 'Then the answers would not go together, and the reliability would be low. 0.97 is very high.'],
      ['The people in the sample are all very satisfied', 'Reliability only says if the questions agree with each other. It does not say if the answers are high or low.']],
      'Asking the same thing three times in other words gives no new information. It can also come from straight-lining (people click the same number everywhere).', 'Can a value be too high?'),
    mc('8-three', "Which one of the three reliability numbers is normally the lowest?", "Cronbach's alpha", [
      ['Composite reliability ρc', 'ρc is normally the highest of the three. It is often a bit too high. The careful one is alpha.'],
      ['The coefficient ρA', 'ρA normally lies in the middle. Alpha is lower and ρc is higher.'],
      ['They are always equal', 'They use different formulas, so you normally get three different numbers. The most careful one is the lowest.']],
      'Alpha is careful and gives a low number. ρc gives a high number. ρA lies between them.', 'Which one is called "careful"?'),
    mc('8-avewhat', 'What does AVE = 0.43 tell you?', 'More error than construct is in the questions', [
      ['The construct is fine, since 0.43 is above 0.40', 'You used the wrong limit. The number 0.40 belongs to loadings. The limit for AVE is 0.50, and 0.43 is below it.'],
      ['The questions correlate with other constructs', 'AVE looks only at the construct and its own questions. If you want to compare with other constructs, you use HTMT.'],
      ['The model explains 43% of the final outcome', 'This would be R², the share of an outcome that the model explains. AVE is the share of the <b>questions</b> that their construct explains.']],
      'The construct explains only 43% of its questions on average. The limit is 50%. So convergent validity is not reached.', 'What is the limit for AVE, and what does it mean?'),
    cal('8-htmtcalc', 'Calculate HTMT', clean((r) => {
      const b = r.step(0.25, 0.48, 0.01), i1 = r.step(0.64, 0.78, 0.01), i2 = r.step(0.36, 0.5, 0.01);
      return { q: `Average correlations:<br>between trust and price questions: <b>${b}</b><br>inside trust: <b>${i1}</b><br>inside price: <b>${i2}</b><br>What is the HTMT?`, label: 'HTMT', dp: 3, sheet: [[['Between trust and price', b], ['Inside trust', i1], ['Inside price', i2]], ['=B2*B3', '=SQRT({1})', '=B1/{2}']], steps: [{ t: 'Multiply the two "inside" numbers', x: `${i1} * ${i2}` }, { t: 'Take the square root', x: 'sqrt({1})' }, { t: 'Divide the "between" number by this. Below 0.85 means: the two constructs are different', x: `${b} / {2}` }],
        limits: [0, 1e9, 'All three numbers are above 0, so the HTMT cannot be negative.'],
        mist: [[b / (i1 * i2), `You divided by ${i1} × ${i2}, but you forgot the square root. Calculate √(${i1} × ${i2}) first. Then divide ${b} by this number.`], [Math.sqrt(i1 * i2) / b, `You turned it around. The "between" number (${b}) goes on top, and the root of the two "inside" numbers goes at the bottom.`],
          [b / ((i1 + i2) / 2), `You used the normal average of the two "inside" numbers. HTMT multiplies them and takes the square root: √(${i1} × ${i2}).`], [b / i1, `You divided by the "inside" number of trust only. You need both: √(${i1} × ${i2}).`], [b / i2, `You divided by the "inside" number of price only. You need both: √(${i1} × ${i2}).`]],
        hints: ['HTMT compares "between two constructs" with "inside each construct". Low is good.', `Between = ${b} (goes on top). Inside = ${i1} and ${i2} (multiply them and take the square root, this goes at the bottom). The root of the product is a special kind of average.`] }; })),
    read('8-htmt-read', 'Are the constructs different?', (r) => {
      const v = r.shuffle([[r.pick([0.52, 0.64, 0.71]), 0], [r.pick([0.86, 0.87, 0.88]), 1], [r.pick([0.93, 0.95, 0.97]), 2]]), pairs = r.shuffle(['Price and design', 'Service and price', 'Design and loyalty', 'Quality and price']).slice(0, 3);
      return { q: 'All three pairs are clearly <b>different</b> ideas, so you use the strict limit <b>0.85</b>. Is discriminant validity OK?', table: table(['Pair', 'HTMT'], pairs.map((p, i) => [p, f3(v[i][0])])), parts: pairs.map((p, i) => ({ label: `${p} (${f3(v[i][0])})`, o: ['OK', 'Not OK'], a: v[i][0] < 0.85 ? 0 : 1,
          no: v[i][0] < 0.85 ? { 1: `For HTMT, low is good. "Not OK" is only for values above the limit, and ${f3(v[i][0])} is not above it.` } : { 0: `For HTMT, a high value is bad. ${f3(v[i][0])} means that people answer the questions on both ideas in a very similar way.` },
          why: v[i][0] < 0.85 ? 'It is below 0.85, so the two ideas are different enough.' : v[i][0] < 0.9 ? 'It is above 0.85. It would only pass with the limit 0.90, and this one is for ideas that are close to each other.' : 'It is above 0.85, and also above the softer limit 0.90.' })), hint: 'Low is good. The limit here is 0.85.' }; }),
    mc('8-htmt', 'Trust and satisfaction are close in meaning. Their HTMT is 0.87. What do you say?', 'It is fine, the limit here is 0.90', [
      ['It is too high, the limit is always 0.50', 'You used the limit for AVE. HTMT has other limits: 0.85, or 0.90 when the two ideas are close. 0.87 is below 0.90.'],
      ['It is too low, HTMT should be above 0.90', 'You turned the rule around. For HTMT, <b>low</b> is good, so the value should be <b>below</b> 0.90.'],
      ['It is fine, every value below 1 is good', 'Below 1 is not enough. For example, 0.95 is below 1 but still too high. Compare with 0.90 here.']],
      'For constructs that are close in meaning, the limit is 0.90. For clearly different ones it is 0.85.', 'There are two limits. Which one is for ideas that are close?'),
    mc('8-ci', 'You bootstrap the HTMT. The limit is 0.85. Which upper end of the interval is OK?', '0.79', [['0.88', '0.88 is above the limit 0.85. So the true value could be too high. The whole interval must stay below 0.85.'], ['0.93', '0.93 is above the limit 0.85, and even above the softer limit 0.90. The whole interval must stay below 0.85.'], ['1.02', 'This interval goes even above 1. At 1, the two constructs could be the same thing. The whole interval must stay below 0.85.']],
      'The upper end must stay below the limit you chose. 0.79 is below 0.85. So even the highest value that is still likely is OK.', 'The upper end is the highest value that is still likely. It must be below the limit.'),
    read('8-fl', 'Read a Fornell-Larcker table', (r) => {
      // w = the place of the weak construct in the table, o = the place of the construct it overlaps with
      const n = r.shuffle(NAMES).slice(0, 3), bad = r.chance(0.6), [o, w, z] = r.shuffle([0, 1, 2]), d = [], c = [[], [], []], set = (i, j, v) => { c[i][j] = v; c[j][i] = v; };
      d[o] = r.pick([0.81, 0.84]); d[w] = r.pick([0.74, 0.76]); d[z] = r.pick([0.86, 0.88]);
      set(o, w, bad ? r.pick([0.78, 0.79]) : r.pick([0.52, 0.57])); set(o, z, r.pick([0.41, 0.46])); set(w, z, r.pick([0.6, 0.63]));
      const t = table(['', ...n], [[n[0], f3(d[0]), '', ''], [n[1], f3(c[1][0]), f3(d[1]), ''], [n[2], f3(c[2][0]), f3(c[2][1]), f3(d[2])]]);
      return { q: 'The diagonal shows the square root of the AVE. The other numbers are correlations. Does each construct pass?', table: t, parts: n.map((x, i) => { const fail = bad && i === w; return { label: x, o: ['Pass', 'Fail'], a: fail ? 1 : 0,
          no: fail ? { 0: 'To pass, the number on the diagonal (the root) must be higher than <b>all</b> correlations of the construct. One higher correlation is enough to fail.' } : { 1: `A construct fails only if one of its correlations is higher than its number on the diagonal (the root). The correlations of ${x} are ${c[i].filter((v) => v).map(f3).join(' and ')}.` },
          why: fail ? `Its root is ${f3(d[w])}, but its correlation with ${n[o]} is ${f3(c[w][o])}. This is higher.` : `Its root is ${f3(d[i])}. All its correlations are lower.` }; }), hint: 'For each construct, compare the diagonal number with all other numbers in its row <b>and</b> its column.' }; }),
    cal('8-flroot', 'Fornell-Larcker: the diagonal', clean((r) => {
      const a = r.step(0.51, 0.79, 0.01);
      return { q: `A construct has an AVE of <b>${a}</b>. Which number stands on the diagonal of the Fornell-Larcker table?`, label: 'Number on the diagonal', dp: 3, sheet: [[['AVE', a]], ['=SQRT(B1)']], steps: [{ t: 'Take the square root of the AVE', x: `sqrt(${a})` }], limits: [0, 1, 'The AVE lies between 0 and 1, so its square root lies there too. Your number is not possible.'],
        mist: [[a * a, `You squared the AVE. You need the opposite, the square root. Use the √ key: √${a}.`], [a, `This is the AVE itself. The diagonal shows its square root. Use the √ key: √${a}.`], [a / 2, `You divided by 2, but a square root is not half of the number. It is the number that gives ${a} when you multiply it by itself. Use the √ key: √${a}.`], [1 - a, `This is 1 minus the AVE, the share that is not explained. You need the square root of the AVE: √${a}.`]], hints: ['Correlations are not squared, but AVE is made of squared numbers. To compare them, you must undo the square.', `AVE = ${a}. Take its square root.`] }; })),
    read('8-table', 'Judge a full table', (r) => {
      const n = r.shuffle(NAMES).slice(0, 3), kinds = r.shuffle(['ok', 'ave', 'rel']);
      const D = { ok: r.pick([[0.81, 0.83, 0.88, 0.71], [0.78, 0.8, 0.87, 0.69], [0.84, 0.85, 0.89, 0.68]]), ave: r.pick([[0.72, 0.73, 0.78, 0.44], [0.74, 0.75, 0.82, 0.43], [0.71, 0.72, 0.81, 0.46]]), rel: r.pick([[0.301, 0.605, 0.687, 0.558], [0.412, 0.588, 0.668, 0.531], [0.356, 0.552, 0.646, 0.517]]) };
      const three = (k) => `${f3(D[k][0])}, ${f3(D[k][1])} and ${f3(D[k][2])}`, ave = (k) => f3(D[k][3]);
      return { q: 'All constructs are reflective. The study is not exploratory, so all reliability numbers must be 0.70 or higher. What is the problem, if there is one?', table: table(['Construct', 'Alpha', 'ρA', 'ρc', 'AVE'], n.map((x, i) => [x, ...D[kinds[i]].map(f3)])), parts: n.map((x, i) => ({ label: x, o: ['No problem', 'Reliability too low', 'AVE too low'], a: { ok: 0, rel: 1, ave: 2 }[kinds[i]],
        no: { ok: { 1: `Look at alpha, ρA and ρc: ${three('ok')}. All three are above 0.70, so they are not too low.`, 2: `Look at the last column. The AVE is ${ave('ok')}. The limit is 0.50, so this is not too low.` },
          ave: { 0: 'You missed the last column. The first three numbers are good, but the AVE is not.', 1: `Look at alpha, ρA and ρc: ${three('ave')}. All three are above 0.70, so they are good. The problem is in the last column.` },
          rel: { 0: `The AVE passes, but you missed the first three numbers: ${three('rel')}. All three are below 0.70, so the reliability is too low.`, 2: `The AVE is ${ave('rel')}. This is above 0.50, so it passes. Look at the first three numbers: ${three('rel')}. All three are below 0.70, so the reliability is too low.` } }[kinds[i]], why: { ok: 'Reliability is between 0.70 and 0.90 and AVE is above 0.50.', ave: `Reliability is fine, but AVE is ${ave('ave')}. It must be 0.50 or more.`, rel: `All three reliability numbers are below 0.70, and alpha (${f3(D.rel[0])}) is very low. AVE (${ave('rel')}) passes.` }[kinds[i]] })), hint: 'Reliability: 0.70 to 0.90 is good. AVE: 0.50 or more.' }; }),
    mc('8-formno', 'Can you use AVE and composite reliability for a formative construct?', 'No, its questions do not have to agree', [
      ['Yes, but only if AVE is above 0.70', 'No value makes it OK. AVE asks if the questions agree, and formative questions do not have to. So you do not use it there at all.'],
      ['Yes, they work for every construct', 'They do not work for every construct. Both numbers ask if the questions agree, and the parts of a formative construct can be very different.'],
      ['No, because it has only one question', '"No" is right, but the reason is not. A formative construct normally has several questions. They are just different parts of it.']],
      'Fast delivery and kind staff are different parts of service. They do not need to go together. Unit 9 shows the right checks.', 'Must the parts of a formative construct move together?'),
    order('8-order', 'The order of the checks', 'Put the checks for a reflective construct in the usual order.', ['Loadings of each question', 'Reliability of the questions together', 'AVE (convergent validity)', 'HTMT (discriminant validity)'], 'You go from small to big: one question, one construct, and then compare constructs.', 'From one question to the comparison of constructs.', [
      [0, 1, 'Check each single question (loadings) before the questions together (reliability). One weak question can pull the reliability down, so find it first.'],
      [1, 2, 'Reliability comes before AVE. First you check if the questions agree with each other. Then you check how much of them the construct explains.'],
      [2, 3, 'AVE comes before HTMT. First each construct must be good by itself. Only then do you compare it with the other constructs.']]),
  ],
  cards: [
    ['Loading: the limit', '<b>0.708</b> (people say 0.70), because 0.708² = 0.50', 1],
    ['Loading below 0.40', '<b>Always delete</b> the question.', 1],
    ['Loading from 0.40, but below 0.708', 'Delete only if this lifts AVE or reliability above the limit.', 1],
    ['Reliability: the good range', '<b>0.70 to 0.90</b>. From 0.60, but below 0.70 only in exploratory research.', 1],
    ['Reliability: when is it too high?', 'Above 0.90 be careful. <b>0.95</b> or more is a problem.', 1],
    ['AVE: formula and limit', 'Average of the squared loadings. <b>0.50</b> or more.', 1],
    ['HTMT: the two limits', '<b>0.85</b> for different ideas, <b>0.90</b> for ideas that are close. Low is good.', 1],
    ['Alpha, ρA, ρc: from low to high', 'Alpha, then ρA, then ρc.'],
    ['Fornell-Larcker rule', 'The square root of AVE must be higher than all correlations with other constructs. An old and weak check.'],
  ],
};
