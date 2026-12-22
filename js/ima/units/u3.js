// Unit 3: scales, first look at the data, cleaning
import { mc, mcg, cal, read, table, f2 } from '../kit.js';

export default {
  n: 3, id: 'data', title: 'Getting the data ready', blurb: 'Scale types, averages and spread, missing answers, outliers and strange answer patterns.',
  lesson: [
    { t: 'Four types of scales', c: '3-likert', h: `
      <p>Each thing you ask about or measure, like country or age, is called a <b>variable</b>. A <b>scale</b> is the way an answer is written down: as a name, a place in an order, or a number. The scale type decides which maths you may use. Each step can do more than the one before.</p>
      <div class="imatw"><table class="data imat"><tr><th>Scale</th><th>What it can do</th><th>Example</th></tr>
      <tr><td><b>Nominal</b></td><td>Only names</td><td>Country, brand</td></tr>
      <tr><td><b>Ordinal</b></td><td>Names + order</td><td>1st, 2nd, 3rd place</td></tr>
      <tr><td><b>Interval</b></td><td>Order + equal steps</td><td>Temperature in °C</td></tr>
      <tr><td><b>Ratio</b></td><td>Equal steps + a true zero</td><td>Age, sales in euro</td></tr></table></div>
      <p>A <b>true zero</b> means that 0 is "nothing at all". 0 euro is no money, so 20 euro is twice as much as 10 euro. But 0 °C does not mean "no temperature". So 20 °C is not twice as warm as 10 °C.</p>
      <p>A <b>Likert scale</b> asks how much people agree, for example from 1 (not at all) to 7 (fully). It is really ordinal: we know that 6 is more than 5, but not that all steps are equally big. If it is well made (balanced, same distance between the steps; balanced = as many steps below the middle as above it), researchers treat it like an interval scale and take averages.</p>` },
    { t: 'Middle and spread', c: '3-outmean', h: `
      <ul><li><b>Mean</b>: add all numbers and divide by how many there are.</li>
      <li><b>Median</b>: the number in the middle when you sort them. Very high or low numbers do not move it much.</li>
      <li><b>Mode</b>: the most common answer. The only one that works for nominal data.</li></ul>
      <p>One very high number pulls the mean up. Then the median describes the normal person better. For 2, 3 and 10 the median is 3, but the mean is 5.</p>
      <p>The <b>standard deviation</b> tells how far the answers normally are from the mean. Small = people agree. Big = people are very different. The <b>variance</b> is the standard deviation squared. The <b>range</b> is the highest minus the lowest number.</p>
      <div class="imaex">Answers 4, 5, 6: the mean is 5. The distances are −1, 0 and 1. Squared: 1, 0 and 1. Add them: 2. Divide by n − 1 = 2: the variance is 1. The standard deviation is √1 = 1.</div>
      <p>We square the distances because otherwise −1 and +1 would cancel out. The letter <b>n</b> is the number of answers, here 3. Why n − 1 and not n? The mean comes from the same few answers, so the distances to it come out a bit too small. Dividing by one less corrects this.</p>` },
    { t: 'Compare different scales: z-values', c: '3-corr', h: `
      <p>A <b>z-value</b> says how many standard deviations a number is from the mean: z = (value − mean) ÷ standard deviation. This is called <b>standardizing</b>. After it, the mean is 0 and the standard deviation is 1. So you can compare questions that had different scales.</p>
      <div class="imaex">Mean 5, standard deviation 2, answer 8: z = (8 − 5) ÷ 2 = 1.5. The answer is 1.5 standard deviations above the mean. A minus sign means below the mean.</div>
      <p>A <b>correlation</b> (r) says how strongly two things move together. It goes from −1 to +1. The sign (+ or −) gives the direction. The size gives the strength.</p>
      <ul><li>+0.70: strong, both go up together</li><li>0: no straight-line link</li><li>−0.70: strong, one goes up when the other goes down</li></ul>
      <p>A correlation does not prove a cause. A third thing can be behind both.</p>` },
    { t: 'Missing answers', c: '3-missing', h: `
      <p>People skip questions. What should you do?</p>
      <ul><li><b>Less than 5% missing</b> for a question: you can put in the average of that question. This is called <b>mean replacement</b>.</li>
      <li><b>5% or more</b> missing for a question: better leave the person out (<b>casewise deletion</b>), or use a smarter method. First check that you do not lose one special group of people.</li>
      <li>One <b>person</b> skipped more than about <b>15%</b> of the questions: take this person out. Somebody who skipped fewer normally stays. The only exception is a gap in a question that 5% or more of all people skipped (the rule above).</li></ul>
      <p>So you check two things: how much is missing for each <b>person</b> (15%) and how much is missing for each <b>question</b> (5%). A person who stays can still have a gap. You fill it with the mean if less than 5% of all people skipped that question.</p>
      <p>Mean replacement makes the spread look smaller than it is, because every answer you fill in sits exactly on the mean. That is why you only use it when little is missing.</p>` },
    { t: 'Strange answers and outliers', c: '3-straight', h: `
      <ul><li><b>Straight-lining</b>: somebody clicks the same number for every question (4, 4, 4, 4 …). They did not read. Take them out.</li>
      <li><b>Contradictions</b>: "I never buy e-bikes" and later "I bought two e-bikes this year".</li>
      <li><b>Too fast</b>: 50 questions done in 40 seconds.</li>
      <li><b>Outlier</b>: a value far away from the others. First find out <b>why</b>. A typing mistake (age 340)? Fix it or remove it. A real but unusual person? Often keep them and look closer. They may be a group of their own.</li></ul>` },
    { t: 'The shape of the data', c: '3-skew', h: `
      <p>Many older methods only work well with <b>normal</b> data: the bell shape, with most people in the middle.</p>
      <ul><li><b>Skewness</b>: is the data pulled to one side? 0 = both sides are alike. A minus number: most answers are high, and a few low ones pull to the left. A plus number: most answers are low, and a few high ones pull to the right.</li>
      <li><b>Kurtosis</b>: is the top very pointed or very flat? 0 = like the bell shape.</li></ul>
      <p>Simple rule: values between <b>−1 and +1</b> are fine. Outside of that, the data is not normal.</p>
      <p>PLS-SEM is the main method of this course. You learn it from unit 7. It works well also when data is not normal. But very strange data can still cause trouble, so you always look first.</p>` },
  ],
  items: [
    read('3-scales', 'Name the scale', (r) => {
      const all = r.shuffle([['Country of birth', 0, 'Only names, no order.'], ['Yearly sales in euro', 3, 'It has a true zero. 200 is twice as much as 100.'], ['Place in a race: 1st, 2nd, 3rd', 1, 'There is an order, but the distance between the places is not equal.'], ['Temperature in °C', 2, 'Equal steps, but 0 °C does not mean "no temperature".'], ['Favourite bike brand', 0, 'Only names, no order.'], ['Number of employees', 3, 'It has a true zero. 0 means none.'], ['School level: low, middle, high', 1, 'There is an order, but no equal steps.'], ['Year of birth', 2, 'Equal steps, but the year 0 is not a true zero.']]).slice(0, 4);
      return { q: 'Which scale type is each variable?', parts: all.map(([label, a, why]) => ({ label, o: ['Nominal', 'Ordinal', 'Interval', 'Ratio'], a, why })), hint: 'Ask in this order: Is there an order? Are the steps equal? Does 0 mean "nothing"?' }; }),
    mc('3-likert', 'May you calculate a mean from a 1 to 7 Likert scale?', 'Yes, if the scale is balanced with equal steps', [
      ['No, never, because it is a nominal scale', 'It is not nominal. The numbers have an order.'],
      ['Yes, always, because it has a true zero', 'There is no true zero on a 1 to 7 scale.'],
      ['No, only the lowest number may be used', 'There is no such rule.']],
      'Strictly it is ordinal. But with a balanced scale and equal steps, researchers treat it as interval. Then means are fine.', 'Strictly it is ordinal. When can you treat it as interval?'),
    mc('3-ratio', 'What does a ratio scale have that an interval scale does not have?', 'A true zero point', [
      ['Equal steps', 'Both have equal steps.'],
      ['A clear order', 'Both have an order.'],
      ['Names for groups', 'Even nominal scales have that.']],
      'With a true zero you can say "twice as much". 20 euro is twice 10 euro. But 20 °C is not twice as warm as 10 °C.', 'When can you say "twice as much"?'),
    mc('3-mode', 'You asked people for their favourite brand. Which number can describe the "middle" of the answers?', 'The mode', [
      ['The mean', 'You cannot add brand names and divide them.'],
      ['The median', 'You cannot sort brand names from low to high.'],
      ['The variance', 'This is a measure of spread, and it needs real numbers.']],
      'Brand is nominal: only names. So you can only say which one is most common. That is the mode.', 'Can you add brands? Can you sort them?'),
    mc('3-outmean', 'Five people earn 30, 32, 33, 35 and 400 (thousand euro). Which number describes the normal person best?', 'The median, 33', [
      ['The mean, 106', 'The 400 pulls the mean up. Nobody normal here earns 106.'],
      ['The highest value, 400', 'This is one very high value (an outlier). The other four earn far less.'],
      ['The range, 370', 'The range (highest − lowest) shows the spread, not the middle.']],
      'One very high value pulls the mean up a lot, but it does not move the median.', 'Which one is not moved by the 400?'),
    cal('3-sd', 'Standard deviation of a few answers', (r) => {
      const m = r.int(3, 5), sets = [[-2, 0, 0, 2], [-1, -1, 1, 1], [-2, -1, 1, 2], [-2, -2, 1, 3], [-1, 0, 0, 1], [-2, 0, 1, 1]], a = r.shuffle(r.pick(sets)).map((d) => d + m), ss = a.reduce((s, x) => s + (x - m) ** 2, 0);
      return { q: `Four customers rate the service: <b>${a.join(', ')}</b>. What is the standard deviation of this sample?`, label: 'Standard deviation', dp: 3,
        steps: [{ t: 'Find the mean', x: `(${a.join(' + ')}) / 4` }, { t: 'Take every answer minus the mean, square it, and add them up', x: a.map((x) => `(${x} - {1})^2`).join(' + ') }, { t: 'Divide by n − 1 (one less than the number of answers). This is the variance', x: '{2} / (4 - 1)' }, { t: 'Take the square root. This turns the squared distances back into points on the scale', x: 'sqrt({3})' }],
        mist: [[Math.sqrt(ss / 4), 'You divided by 4 (n). For a sample you divide by n − 1 = 3.'], [ss / 4, 'You divided by n and forgot the square root. Divide by n − 1 = 3, then take the square root.']],
        hints: ['The standard deviation says how far the answers normally are from the mean. So you start with the mean.', `The mean is the sum of the four answers divided by 4. n = 4 people. For a sample you later divide by n − 1 = 3.`] }; }),
    cal('3-z', 'z-value of one answer', (r) => {
      const m = r.step(3.2, 5.2, 0.1), s = r.pick([0.8, 1.2, 1.25, 1.6]), x = r.pick([1, 2, 6, 7]);
      return { q: `The mean of a question is <b>${m}</b> and the standard deviation is <b>${s}</b>. One person answered <b>${x}</b>. What is the z-value of this person?`, label: 'z-value', dp: 2,
        steps: [{ t: 'Take the answer minus the mean', x: `${x} - ${m}` }, { t: `Divide by the standard deviation. Now you know how many standard deviations the answer is ${x > m ? 'above' : 'below'} the mean`, x: `{1} / ${s}` }],
        mist: [[(x - m) / (s * s), 'You divided by the variance. Divide by the standard deviation itself.'], [(m - x) / s, 'You turned it around. It is the answer minus the mean, not the mean minus the answer.'], [x / s, 'You forgot to take away the mean first.']],
        hints: ['A z-value tells how many standard deviations a number is away from the mean.', `Answer = ${x}, mean = ${m}, standard deviation = ${s}. An answer below the mean gives a negative z-value.`] }; }),
    mcg('3-corr', 'Read a correlation', (r) => {
      const v = r.pick([0.62, 0.71, 0.78, 0.83]), [a, b, c] = r.pick([['price', 'bikes sold', 'the price goes up'], ['waiting time', 'satisfaction', 'the waiting time goes up'], ['number of mistakes', 'trust', 'there are more mistakes']]);
      return { q: `The correlation between ${a} and ${b} is <b>−${v}</b>. What does it say?`, right: `When ${c}, ${b} normally go${b === 'bikes sold' ? '' : 'es'} down`, wrong: [['There is almost no link between the two', 'Look at the size, not the sign. ' + v + ' is far away from 0, so the link is strong.'], [`When ${c}, ${b} normally go${b === 'bikes sold' ? '' : 'es'} up`, 'The minus sign means they move in opposite directions.'], [`It proves what causes ${b}`, 'A correlation never proves a cause. A third thing can be behind both.']],
        why: `The minus sign means opposite directions. The size (${v}) means the link is strong.`, hint: 'The sign gives the direction. The size gives the strength.' }; }),
    mc('3-missing', 'In one survey question, 3% of the answers are missing. What is a simple and accepted solution?', 'Put in the mean of that question', [
      ['Put in a zero for each missing answer', 'Zero is not on the scale and would pull the mean down.'],
      ['Delete the question from the survey', 'With only 3% missing you would lose a good question for nothing.'],
      ['Send the full survey to everybody again', 'This is far too much work for 3%.']],
      'Below 5% missing per question, mean replacement is fine.', 'What is the limit in percent for mean replacement?'),
    mc('3-meanrep', 'What is the weak point of mean replacement?', 'It makes the spread look smaller', [
      ['It makes the mean of the question higher', 'The mean stays the same, because you add the mean itself.'],
      ['It makes the sample smaller than before', 'Nobody is removed. The sample keeps its size.'],
      ['It only works for a question with names', 'You cannot take a mean of names at all.']],
      'Everybody you fill in sits exactly on the mean. So the answers look more alike than they are. Only use it when little is missing.', 'Where do all the filled-in answers sit?'),
    mc('3-straight', 'One person answered 4 on all 38 questions, also on questions that ask the opposite. What do you do?', 'Remove the person', [
      ['Keep the person, 4 is a normal answer', 'One 4 is normal. 38 times the same number means the person did not read.'],
      ['Change some of the answers to 5', 'Never invent or change data.'],
      ['Use mean replacement for the person', 'That is for missing answers. Here nothing is missing.']],
      'This is straight-lining. The answers carry no real information.', 'Did this person read the questions?'),
    mc('3-outlier', 'One person says they are 340 years old. What do you do first?', 'Find out why, it looks like a typing mistake', [
      ['Remove everybody who is older than the mean', 'Then you lose half of the sample.'],
      ['Keep the number, since all data must stay', 'A clear mistake must not stay in the data.'],
      ['Remove the question about age for everybody', 'One wrong answer is no reason to drop a question.']],
      'First ask why. Here it is a clear mistake (maybe 34 or 40). Correct it if you can be sure, otherwise treat it as missing.', 'Can this number be true?'),
    mc('3-outlier2', 'A few customers buy 20 bikes a year, and you checked that it is true. What is the best choice?', 'Look closer, they may be their own group', [
      ['Delete them, all outliers must always go', 'Real people should not be deleted just because they are unusual.'],
      ['Change their numbers to the average number', 'Never change true data.'],
      ['Stop the study, the data cannot be used', 'A few unusual people do not break a study.']],
      'They are real. They may be firms that rent out bikes. You can study them on their own, or show the results with and without them.', 'They are real customers. Who could they be?'),
    mcg('3-skew', 'Skewness and kurtosis', (r) => {
      const bad = r.pick([-2.31, 1.84, 2.45, -1.62]), k = r.pick([0.32, -0.41, 0.58]);
      return { q: `A question has skewness <b>${String(bad).replace('-', '−')}</b> and kurtosis <b>${String(k).replace('-', '−')}</b>. What do you conclude?`, right: 'The data is not normal, because of the skewness', wrong: [['The data is not normal, because of the kurtosis', `The kurtosis lies between −1 and +1, so it is fine. Look at the skewness.`], ['The data is normal, both values are fine', 'The skewness is outside −1 to +1.'], ['Nothing, you need the mean to say this', 'You do not need the mean. The rule is −1 to +1 for both numbers.']],
        why: 'The rule: between −1 and +1 is fine. The skewness is outside. The data is pulled to one side.', hint: 'Both numbers should lie between −1 and +1.' }; }),
    read('3-clean', 'Keep or take out?', (r) => {
      const n = r.pick([20, 40]), miss = Math.round(n * 0.3);
      const all = r.shuffle([[`Person A: skipped ${miss} of ${n} questions`, 1, `${miss} of ${n} is 30%. More than 15% missing: take out.`], ['Person B: answers 3, 5, 4, 6, 2, 5, nothing missing', 0, 'Different answers and nothing missing. Keep.'], ['Person C: answered 7 on every question', 1, 'Straight-lining. Take out.'], [`Person D: skipped 1 of ${n} questions`, 0, `1 of ${n} is ${100 / n}% of the questions. A person may miss up to 15%. Keep.`], ['Person E: 60 questions done in 45 seconds', 1, 'Nobody can read that fast. Take out.']]).slice(0, 4);
      return { q: 'You clean your survey data. What do you do with each person?', parts: all.map(([label, a, why]) => ({ label, o: ['Keep', 'Take out'], a, why })), hint: 'Take out people who skipped more than 15%, gave the same answer everywhere, or were far too fast.' }; }),
    read('3-table', 'Read a table with first numbers', (r) => {
      const q = r.shuffle([['Trust 1', 5.12, 1.21, 2.1, -0.42], ['Trust 2', 4.87, 1.34, 8.3, -0.31], ['Trust 3', 6.61, 0.48, 1.4, -2.24], ['Trust 4', 4.35, 1.92, 0.9, 0.18]]);
      const idx = (t) => q.findIndex((x) => x[0] === t);
      return { q: 'Look at the table and answer the questions. Answers go from 1 to 7.', table: table(['Question', 'Mean', 'Std. dev.', 'Missing %', 'Skewness'], q.map((x) => [x[0], f2(x[1]), f2(x[2]), x[3].toFixed(1), f2(x[4])])),
        parts: [{ label: 'On which question do people disagree the most?', o: q.map((x) => x[0]), a: idx('Trust 4'), why: 'Trust 4 has the highest standard deviation (1.92). That means the most spread.' }, { label: 'Where is mean replacement <b>not</b> a good idea?', o: q.map((x) => x[0]), a: idx('Trust 2'), why: 'Trust 2 has 8.3% missing. The limit is 5%.' }, { label: 'Which question is clearly not normal?', o: q.map((x) => x[0]), a: idx('Trust 3'), why: 'Trust 3 has skewness −2.24. The rule is −1 to +1. Nearly everybody gave a high answer.' }],
        hint: 'Disagree = big spread. Missing: the limit is 5%. Normal: skewness between −1 and +1.' }; }),
  ],
  cards: [
    ['The four scale types, from simple to strong', 'Nominal (names), ordinal (order), interval (equal steps), ratio (true zero).'],
    ['Missing answers: when is mean replacement fine?', 'When <b>less than 5%</b> is missing for the question.', 1],
    ['One person skipped many questions. When do you take them out?', 'When <b>more than 15%</b> of the answers are missing.', 1],
    ['Skewness and kurtosis: which values are fine?', 'Between <b>−1 and +1</b>.', 1],
    ['z-value', '(value − mean) ÷ standard deviation'],
  ],
};
