// Unit 8: check reflective measurement models
import { mc, mcg, cal, read, order, table, f3 } from '../kit.js';

const NAMES = ['Trust', 'Satisfaction', 'Loyalty', 'Quality', 'Service', 'Design'];
const relOK = (v) => (v < 0.6 ? 0 : v < 0.7 ? 1 : v <= 0.95 ? 2 : 3);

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
      <div class="imatw"><table class="data"><tr><th>Value</th><th>Meaning</th></tr><tr><td>below 0.60</td><td>Not reliable</td></tr><tr><td>from 0.60, but below 0.70</td><td>OK only for new, exploratory research</td></tr><tr><td><b>0.70 to 0.90</b></td><td><b>Good</b></td></tr><tr><td>above 0.90, but below 0.95</td><td>Still OK, but be careful: check if some questions say the same thing</td></tr><tr><td>0.95 or more</td><td>Too high: the questions are nearly copies, or people clicked the same number everywhere (straight-lining)</td></tr></table></div>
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
      ['Then the p-value of the question is below 5%', 'Significance is tested with bootstrapping. Also small loadings can be significant.'],
      ['Then the question is the same as the others', 'It does not mean that the questions are copies.'],
      ['Then the sample has more than 100 people in it', 'The loading says nothing about the sample size.']],
      '0.708² = 0.50. The squared loading is the share of the question that the construct explains.', 'Square it. What do you get?'),
    mcg('8-low', 'What to do with a low loading', (r) => {
      const v = r.pick([0.28, 0.33, 0.37]), m = r.pick([0.55, 0.61, 0.64]), low = r.chance(0.4);
      return low ? { q: `A question in a reflective construct has a loading of <b>${v}</b>. What do you do?`, right: 'Delete the question', wrong: [['Keep it, it is above zero', 'Being above zero is not enough. Below 0.40 it must go.'], ['Turn it into a formative one', 'You cannot change the type just to save a question.'], ['Keep it if the AVE is fine', 'This rule is for 0.40 to 0.708. Below 0.40 you always delete.']], why: `Below 0.40 you always delete. The construct explains only ${Math.round(v * v * 100)}% of this question.`, hint: 'There are three zones: below 0.40, from 0.40 to just below 0.708, and 0.708 or higher.' }
        : { q: `A question has a loading of <b>${m}</b>. The AVE is 0.58 and the reliability is 0.81. What do you do?`, right: 'Keep the question', wrong: [['Delete it, it is below 0.708', 'Not at once. You only delete it if this lifts AVE or reliability above the limit. They are already fine.'], ['Delete the whole construct', 'The construct is fine: AVE and reliability pass.'], ['Change the answers of people', 'Never change data.']], why: 'The loading is between 0.40 and 0.708. AVE (0.58) and reliability (0.81) already pass, so there is no need to delete.', hint: 'It is in the middle zone. Do AVE and reliability already pass?' }; }),
    cal('8-indrel', 'How much of a question is explained?', (r) => {
      const l = r.step(0.62, 0.93, 0.01);
      return { q: `A question has a loading of <b>${l}</b>. How much of this question does the construct explain?`, label: 'Explained share (0 to 1)', dp: 3, steps: [{ t: 'Square the loading. The result is the share that the construct explains. The rest is error', x: `${l}^2` }], mist: [[1 - l * l, 'This is the share that is <b>not</b> explained (the error).'], [l, 'This is the loading itself. Square it.'], [Math.sqrt(l), 'You took the square root. Square it instead.'], [2 * l, 'Squared means the number times itself, not times 2.']], hints: ['The loading is like a correlation. To get the explained share, you do one thing with it.', `Loading = ${l}. Multiply it by itself.`] }; }),
    cal('8-ave', 'Calculate AVE', (r) => {
      const m = r.pick([3, 3, 4]), l = Array.from({ length: m }, () => r.step(0.61, 0.92, 0.01)), s2 = l.reduce((a, b) => a + b * b, 0), s = l.reduce((a, b) => a + b, 0);
      return { q: `Trust has ${m} questions with the loadings <b>${l.join(', ')}</b>. What is the AVE?`, label: 'AVE', dp: 3, steps: [{ t: 'Square every loading and add them up', x: l.map((x) => `${x}^2`).join(' + ') }, { t: `Divide by the number of questions (${m}). The limit for AVE is 0.50: at or above it, convergent validity is OK`, x: `{1} / ${m}` }],
        mist: [[s / m, 'This is the average of the loadings. Square them first.'], [(s / m) ** 2, 'You took the average first and squared after. Square each loading first.'], [Math.sqrt(s2 / m), 'You took the square root at the end. This is for Fornell-Larcker. AVE is without the root.']],
        hints: ['AVE is the average share of the questions that the construct explains. A share is a squared loading.', `The loadings are ${l.join(', ')}. There are ${m} questions.`] }; }),
    cal('8-cr', 'Calculate composite reliability', (r) => {
      const l = Array.from({ length: 3 }, () => r.step(0.62, 0.9, 0.01)), s = l.reduce((a, b) => a + b, 0), s2 = l.reduce((a, b) => a + b * b, 0), e = 3 - s2;
      return { q: `Loyalty has three questions with the loadings <b>${l.join(', ')}</b>. What is the composite reliability ρc?`, label: 'Composite reliability', dp: 3, steps: [{ t: 'Add the loadings and square the sum', x: `(${l.join(' + ')})^2` }, { t: 'Find the error of each question (1 − loading²) and add them up', x: l.map((x) => `(1 - ${x}^2)`).join(' + ') }, { t: 'Divide step 1 by step 1 plus step 2. From 0.70 to 0.90 is good', x: '{1} / ({1} + {2})' }],
        mist: [[s2 / (s2 + e), 'You squared each loading first. Here you add the loadings <b>first</b> and then square the sum.'], [s2 / 3, 'This is the AVE. Composite reliability uses another formula.'], [e / (s * s + e), 'You put the error on top. The squared sum of the loadings goes on top.']],
        hints: ['Composite reliability = the good part ÷ (the good part + the error part).', `Good part: add ${l.join(', ')} and square the sum. Error part: for each question 1 − loading² (what the construct does not explain), then add the three.`] }; }),
    cal('8-alpha', "Calculate Cronbach's alpha", (r) => {
      const v = Array.from({ length: 3 }, () => r.step(1.1, 1.9, 0.1)), sv = v.reduce((a, b) => a + b, 0), t = +(sv * r.pick([1.9, 2.0, 2.1, 2.2])).toFixed(1);
      return { q: `Satisfaction has <b>3</b> questions with the variances <b>${v.join(', ')}</b>. The variance of the sum of the three answers is <b>${t}</b>. What is Cronbach's alpha?`, label: "Cronbach's alpha", dp: 3, steps: [{ t: 'Add the variances of the questions', x: v.join(' + ') }, { t: 'Divide by the variance of the sum, and take 1 minus this', x: `1 - {1} / ${t}` }, { t: 'Multiply by M ÷ (M − 1), where M is the number of questions. From 0.70 to 0.90 is good', x: '3 / (3 - 1) * {2}' }],
        mist: [[(2 / 3) * (1 - sv / t), 'You turned the first fraction around. It is M ÷ (M − 1) = 3 ÷ 2.'], [1.5 * sv / t, 'You forgot "1 minus" in the bracket.']],
        hints: ['Alpha compares the variance of the single questions with the variance of their sum. If the answers go up and down together, the sum varies much more, and alpha is high.', `M = 3 questions. Variances: ${v.join(', ')}. Variance of the sum: ${t}. Formula: M ÷ (M − 1) × (1 − sum of variances ÷ variance of the sum).`] }; }),
    read('8-rel', 'Is the reliability OK?', (r) => {
      const n = r.shuffle(NAMES).slice(0, 4), v = r.shuffle([r.pick([0.48, 0.53, 0.57]), r.pick([0.62, 0.66, 0.68]), r.pick([0.76, 0.82, 0.87]), r.pick([0.962, 0.971])]), W = ['Below 0.60 the questions do not agree enough.', '0.60 to 0.70 is only OK in exploratory research.', '0.70 to 0.90 is the good range.', '0.95 or more: the questions are nearly copies of each other.'];
      return { q: 'Judge the composite reliability of each construct.', table: table(['Construct', 'Composite reliability'], n.map((x, i) => [x, f3(v[i])])), parts: n.map((x, i) => ({ label: `${x} (${f3(v[i])})`, o: ['Too low', 'Only if exploratory', 'Good', 'Too high'], a: relOK(v[i]), why: W[relOK(v[i])] })), hint: 'Below 0.60: too low. From 0.60, but below 0.70: only for exploratory research. 0.70 to 0.90: good. 0.95 or more: too high.' }; }),
    mc('8-rel95', 'A construct has a composite reliability of 0.97. What does it tell you?', 'The questions are nearly copies of each other', [
      ['The construct is measured in the best possible way', 'Higher is not always better. Above 0.95 is a warning.'],
      ['The construct has nothing to do with the questions', 'Then the reliability would be low.'],
      ['The people in the sample are all very satisfied', 'Reliability does not say how high the answers are.']],
      'Asking the same thing three times in other words gives no new information. It can also come from straight-lining.', 'Can a value be too high?'),
    mc('8-three', "Which one of the three reliability numbers is normally the lowest?", "Cronbach's alpha", [
      ['Composite reliability ρc', 'This is normally the highest of the three.'],
      ['The coefficient ρA', 'This one normally lies in the middle.'],
      ['They are always equal', 'They use different formulas, so they differ.']],
      'Alpha is careful and gives a low number. ρc gives a high number. ρA lies between them.', 'Which one is called "careful"?'),
    mc('8-avewhat', 'What does AVE = 0.43 tell you?', 'More error than construct is in the questions', [
      ['The construct is fine, since 0.43 is above 0.40', 'The limit for AVE is 0.50. The number 0.40 belongs to loadings.'],
      ['The questions correlate with other constructs', 'This is discriminant validity. You check it with HTMT.'],
      ['The model explains 43% of the final outcome', 'This would be R².']],
      'The construct explains only 43% of its questions on average. The limit is 50%. So convergent validity is not reached.', 'What is the limit for AVE, and what does it mean?'),
    cal('8-htmtcalc', 'Calculate HTMT', (r) => {
      const b = r.step(0.25, 0.48, 0.01), i1 = r.step(0.64, 0.78, 0.01), i2 = r.step(0.36, 0.5, 0.01);
      return { q: `Average correlations:<br>between trust and price questions: <b>${b}</b><br>inside trust: <b>${i1}</b><br>inside price: <b>${i2}</b><br>What is the HTMT?`, label: 'HTMT', dp: 3, steps: [{ t: 'Multiply the two "inside" numbers', x: `${i1} * ${i2}` }, { t: 'Take the square root', x: 'sqrt({1})' }, { t: 'Divide the "between" number by this. Below 0.85 means: the two constructs are different', x: `${b} / {2}` }],
        mist: [[b / (i1 * i2), 'You forgot the square root of the two "inside" numbers.'], [Math.sqrt(i1 * i2) / b, 'You turned it around. "Between" goes on top.'], [b / ((i1 + i2) / 2), 'You used the normal average of the two "inside" numbers. HTMT uses the square root of their product.']],
        hints: ['HTMT compares "between two constructs" with "inside each construct". Low is good.', `Between = ${b} (goes on top). Inside = ${i1} and ${i2} (multiply them and take the square root, this goes at the bottom). The root of the product is a special kind of average.`] }; }),
    read('8-htmt-read', 'Are the constructs different?', (r) => {
      const v = r.shuffle([[r.pick([0.52, 0.64, 0.71]), 0], [r.pick([0.86, 0.87, 0.88]), 1], [r.pick([0.93, 0.95, 0.97]), 2]]), pairs = r.shuffle(['Price and design', 'Service and price', 'Design and loyalty', 'Quality and price']).slice(0, 3);
      return { q: 'All three pairs are clearly <b>different</b> ideas, so you use the strict limit <b>0.85</b>. Is discriminant validity OK?', table: table(['Pair', 'HTMT'], pairs.map((p, i) => [p, f3(v[i][0])])), parts: pairs.map((p, i) => ({ label: `${p} (${f3(v[i][0])})`, o: ['OK', 'Not OK'], a: v[i][0] < 0.85 ? 0 : 1, why: v[i][0] < 0.85 ? 'Below 0.85.' : v[i][0] < 0.9 ? 'Above 0.85. It would only pass with the limit 0.90, and this is for ideas that are close to each other.' : 'Above both limits.' })), hint: 'Low is good. The limit here is 0.85.' }; }),
    mc('8-htmt', 'Trust and satisfaction are close in meaning. Their HTMT is 0.87. What do you say?', 'It is fine, the limit here is 0.90', [
      ['It is too high, the limit is always 0.50', '0.50 is the limit for AVE. HTMT has the limits 0.85 and 0.90.'],
      ['It is too low, HTMT should be above 0.90', 'For HTMT, <b>low</b> is good.'],
      ['It is fine, every value below 1 is good', '0.95 is below 1 but still too high.']],
      'For constructs that are close in meaning, the limit is 0.90. For clearly different ones it is 0.85.', 'There are two limits. Which one is for ideas that are close?'),
    mc('8-ci', 'You bootstrap the HTMT. The limit is 0.85. Which upper end of the interval is OK?', '0.79', [['0.88', 'This is above 0.85, so the true value could be too high.'], ['0.93', 'This is above both limits.'], ['1.02', 'If the interval holds 1, the two constructs could be the same thing.']],
      'The upper end must stay below the limit you chose. So also a "bad luck" value is still OK.', 'The upper end is the highest value that is still likely. It must be below the limit.'),
    read('8-fl', 'Read a Fornell-Larcker table', (r) => {
      const n = r.shuffle(NAMES).slice(0, 3), bad = r.chance(0.6), d = [r.pick([0.81, 0.84]), r.pick([0.74, 0.76]), r.pick([0.86, 0.88])], c12 = bad ? r.pick([0.78, 0.79]) : 0.52, c13 = 0.41, c23 = 0.6;
      const t = table(['', ...n], [[n[0], f3(d[0]), '', ''], [n[1], f3(c12), f3(d[1]), ''], [n[2], f3(c13), f3(c23), f3(d[2])]]);
      return { q: 'The diagonal shows the square root of the AVE. The other numbers are correlations. Does each construct pass?', table: t, parts: n.map((x, i) => { const fail = bad && i === 1; return { label: x, o: ['Pass', 'Fail'], a: fail ? 1 : 0, why: fail ? `Its root is ${f3(d[1])}, but its correlation with ${n[0]} is ${f3(c12)}. This is higher.` : `Its root is ${f3(d[i])}. All its correlations are lower.` }; }), hint: 'For each construct, compare the diagonal number with all other numbers in its row <b>and</b> its column.' }; }),
    cal('8-flroot', 'Fornell-Larcker: the diagonal', (r) => {
      const a = r.step(0.51, 0.79, 0.01);
      return { q: `A construct has an AVE of <b>${a}</b>. Which number stands on the diagonal of the Fornell-Larcker table?`, label: 'Number on the diagonal', dp: 3, steps: [{ t: 'Take the square root of the AVE', x: `sqrt(${a})` }], mist: [[a * a, 'You squared it. Take the square root.'], [a, 'This is the AVE itself. You need its square root.'], [a / 2, 'A square root is not half of the number.']], hints: ['Correlations are not squared, but AVE is made of squared numbers. To compare them, you must undo the square.', `AVE = ${a}. Take its square root.`] }; }),
    read('8-table', 'Judge a full table', (r) => {
      const n = r.shuffle(NAMES).slice(0, 3), kinds = r.shuffle(['ok', 'ave', 'rel']);
      const D = { ok: [0.81, 0.83, 0.88, 0.71], ave: [0.72, 0.73, 0.78, 0.44], rel: [0.301, 0.605, 0.687, 0.558] };
      return { q: 'All constructs are reflective. The study is not exploratory, so all reliability numbers must be 0.70 or higher. What is the problem, if there is one?', table: table(['Construct', 'Alpha', 'ρA', 'ρc', 'AVE'], n.map((x, i) => [x, ...D[kinds[i]].map(f3)])), parts: n.map((x, i) => ({ label: x, o: ['No problem', 'Reliability too low', 'AVE too low'], a: { ok: 0, rel: 1, ave: 2 }[kinds[i]], why: { ok: 'Reliability is between 0.70 and 0.90 and AVE is above 0.50.', ave: 'Reliability is fine, but AVE is 0.440. It must be 0.50 or more.', rel: 'All three reliability numbers are below 0.70, and alpha (0.301) is very low. AVE (0.558) passes.' }[kinds[i]] })), hint: 'Reliability: 0.70 to 0.90 is good. AVE: 0.50 or more.' }; }),
    mc('8-formno', 'Can you use AVE and composite reliability for a formative construct?', 'No, its questions do not have to agree', [
      ['Yes, but only if AVE is above 0.70', 'AVE is not used for formative constructs at all.'],
      ['Yes, they work for every construct', 'They ask if the questions agree. Formative parts can be very different.'],
      ['No, because it has only one question', 'A formative construct normally has several.']],
      'Fast delivery and kind staff are different parts of service. They do not need to go together. Unit 9 shows the right checks.', 'Must the parts of a formative construct move together?'),
    order('8-order', 'The order of the checks', 'Put the checks for a reflective construct in the usual order.', ['Loadings of each question', 'Reliability of the questions together', 'AVE (convergent validity)', 'HTMT (discriminant validity)'], 'You go from small to big: one question, one construct, and then compare constructs.', 'From one question to the comparison of constructs.'),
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
