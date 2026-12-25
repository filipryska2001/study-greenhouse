// Unit 3: scales, first look at the data, cleaning
import { mc, mcg, cal, read, table, f2, num } from '../kit.js';

// typical mistakes: two mistakes that give the same number are shown only once (the first one).
// on = results on the way (steps): "you are on the way" fits them better than a mistake
const uniq = (m, on = [], tol = 0.003) => m.filter(([v], i) => ![...on, ...m.slice(0, i).map((x) => x[0])].some((w) => Math.abs(w - v) <= Math.max(tol, 0.004 * Math.abs(v))));

// 3-corr: one pair for every version. minus = they go in opposite directions, plus = in the same one, none = no link
const STORIES = [['minus', 'the price', 'the number of bikes sold', 'the price goes up'], ['plus', 'the hours of training', 'the quality of the service', 'there are more hours of training'], ['none', 'the shoe size', 'trust in the bank', 'the shoe size goes up'], ['minus', 'the number of mistakes', 'trust', 'there are more mistakes'], ['plus', 'the number of good reviews', 'the number of new customers', 'there are more good reviews'], ['minus', 'the delay of the flight', 'the joy of the passengers', 'the delay gets longer'],
  ['none', 'the day of birth (1 to 31)', 'the money spent in the shop', 'the day of birth goes up'], ['plus', 'the hours of sun', 'the number of ice creams sold', 'there are more hours of sun'], ['minus', 'the number of adverts in the app', 'the time spent in the app', 'there are more adverts'], ['none', 'the length of the last name', 'satisfaction with the hotel', 'the last name gets longer'], ['plus', 'the distance of the trip', 'the price of the ticket', 'the trip gets longer']];

// 3-z the other way round: k = 1 asks for the answer behind a z-value, k = 2 for the standard deviation
const zBack = (r, k) => {
  const m = r.int(48, 72), s = r.pick([8, 12, 16]), z = r.pick([-1.75, -1.5, -1.25, -0.75, 0.5, 0.75, 1.25, 1.5, 1.75]), d = z * s, x = m + d, way = z > 0 ? 'above' : 'below', Z = String(z).replace('-', '−'), D = String(d).replace('-', '−');
  if (k === 1) return { q: `People rate the service from 0 to 100. The mean is <b>${m}</b> and the standard deviation is <b>${s}</b>. One person has the z-value <b>${Z}</b>. What did this person answer?`, label: 'Answer', dp: 1,
    sheet: [[['z-value', z], ['Mean', m], ['Standard deviation', s]], ['=B1*B3', '=B2+{1}']], steps: [{ t: 'Multiply the z-value by the standard deviation. This is the distance from the mean', n: 'distance from the mean', x: `${z} * ${s}` }, { t: 'Add this distance to the mean', n: 'answer', x: `${m} + {1}` }],
    verdict: (v, t) => `The answer ${t} is ${Math.abs(z)} standard deviations ${way} the mean of ${m}.`,
    mist: uniq([[m - d, `You went to the wrong side. The z-value ${Z} is ${z > 0 ? 'positive, so the answer is above' : 'negative, so the answer is below'} the mean.`], [m + z, `You added the z-value itself. First multiply it by the standard deviation ${s}.`], [m + z / s, 'You divided the z-value by the standard deviation. To go back you multiply.'], [m + s, 'You went one standard deviation away. Multiply the standard deviation by the z-value first.']], [d]),
    hints: ['z = (answer − mean) ÷ standard deviation. Now you go back: from z to the answer.', `z-value = ${Z}, mean = ${m}, standard deviation = ${s}. A ${z > 0 ? 'positive z-value means above' : 'negative z-value means below'} the mean.`] };
  return { q: `People rate the service from 0 to 100. The mean is <b>${m}</b>. One person answered <b>${x}</b> and has the z-value <b>${Z}</b>. What is the standard deviation?`, label: 'Standard deviation', dp: 1,
    sheet: [[['Answer', x], ['Mean', m], ['z-value', z]], ['=B1-B2', '={1}/B3']], steps: [{ t: 'Take the answer minus the mean', n: 'distance from the mean', x: `${x} - ${m}` }, { t: 'Divide this distance by the z-value', n: 'standard deviation', x: z < 0 ? `{1} / (${z})` : `{1} / ${z}` }],
    verdict: (v, t) => `One standard deviation is ${t} points. The answer is ${Math.abs(z)} of them ${way} the mean.`,
    mist: uniq([[d * z, 'You multiplied. The distance is z standard deviations long, so divide it by the z-value.'], [z / d, 'You turned the fraction around. The distance goes on top, the z-value goes below.'], [x / z, `You forgot the mean. First take the answer minus the mean (${x} − ${m}), then divide.`], [Math.abs(d), `This is only the distance from the mean. Divide ${D} by the z-value ${Z}.`]], [d]),
    hints: ['z = (answer − mean) ÷ standard deviation. You know z and the two other numbers.', `Answer = ${x}, mean = ${m}, z-value = ${Z}. A standard deviation is never below 0.`] };
};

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
      <ul><li><b>Straight-lining</b>: somebody clicks the same number for every question (4, 4, 4, 4 …). They did not read. Take them out. The same is true for a click pattern, like 1, 2, 3, 1, 2, 3.</li>
      <li><b>Contradictions</b>: "I never buy e-bikes" and later "I bought two e-bikes this year". Both cannot be true, so this person did not read. Take them out.</li>
      <li><b>Too fast</b>: 50 questions done in 40 seconds. Take them out.</li>
      <li><b>Outlier</b>: a value far away from the others. First find out <b>why</b>. A typing mistake (age 340)? Fix it or remove it. A real but unusual person? Often keep them and look closer. They may be a group of their own. A z-value above 3 or below −3 is a common sign of an outlier.</li></ul>` },
    { t: 'The shape of the data', c: '3-skew', h: `
      <p>Many older methods only work well with <b>normal</b> data: the bell shape, with most people in the middle.</p>
      <ul><li><b>Skewness</b>: is the data pulled to one side? 0 = both sides are alike. A minus number: most answers are high, and a few low ones pull to the left. A plus number: most answers are low, and a few high ones pull to the right.</li>
      <li><b>Kurtosis</b>: is the top very pointed or very flat? 0 = like the bell shape. Plus = more pointed, minus = flatter.</li></ul>
      <p>Simple rule for both: between <b>−1 and +1</b> is very good. Between <b>−2 and +2</b> is still accepted (this is also what the SmartPLS page says). Beyond −2 or +2 the data is clearly not normal.</p>
      <p>PLS-SEM is the main method of this course. You learn it from unit 7. It works well also when data is not normal. But very strange data can still cause trouble, so you always look first.</p>` },
  ],
  items: [
    read('3-scales', 'Name the scale', (r) => {
      const all = r.shuffle([
        ['Country of birth', 0, 'Only names, no order.', { 1: 'Ordinal needs an order from low to high. No country is "higher" than another one.', 2: 'Interval needs an order and equal steps. Countries have neither of them.', 3: 'Ratio needs numbers with equal steps and a true zero, like age. A country is not a number.' }],
        ['Yearly sales in euro', 3, 'It has a true zero. 200 is twice as much as 100.', { 0: 'Nominal means only names. Sales are real numbers that you can sort and add.', 1: 'Ordinal has an order, but no equal steps. Here every step is the same: one euro.', 2: 'Equal steps are right, but an interval scale has no true zero. Here 0 euro really means "no sales".' }],
        ['Place in a race: 1st, 2nd, 3rd', 1, 'There is an order, but the distance between the places is not equal.', { 0: 'Nominal means only names without an order. Places in a race have a clear order: 1st is better than 2nd.', 2: 'Interval needs equal steps. But the 1st can be one second faster than the 2nd, and the 2nd ten seconds faster than the 3rd.', 3: 'Ratio needs equal steps and a true zero. A place in a race has neither. The 2nd is not "twice" the 1st.' }],
        ['#temp Temperature in °C', 2, 'Equal steps, but 0 °C does not mean "no temperature".', { 0: 'Nominal means only names without an order. Temperatures are numbers, and you can sort them from cold to warm.', 1: 'Ordinal has an order, but no equal steps. In °C all steps are equal: from 10 to 11 is as much as from 20 to 21.', 3: 'Ratio needs a zero that means "nothing". Then you could say "twice as warm". But 20 °C is not twice as warm as 10 °C.' }],
        ['Favourite bike brand', 0, 'Only names, no order.', { 1: 'Ordinal needs an order from low to high. Brand names have no such order.', 2: 'Interval needs an order and equal steps between numbers. Brand names have neither of them.', 3: 'Ratio needs numbers with equal steps and a true zero, like age. A brand is not a number.' }],
        ['Number of employees', 3, 'It has a true zero. 0 means none.', { 0: 'Nominal means only names. Here you have real numbers that you can sort and add.', 1: 'Ordinal has an order, but no equal steps. Here every step is the same: one person.', 2: 'Equal steps are right, but an interval scale has no true zero. Here you can say that 20 is twice as many as 10.' }],
        ['School level: low, middle, high', 1, 'There is an order, but no equal steps.', { 0: 'Nominal means only names without an order. Here you can sort: high is above middle, and middle is above low.', 2: 'Interval needs equal steps. You do not know if the step from low to middle is as big as from middle to high.', 3: 'Ratio needs equal steps and a true zero. "Low" is not zero, and "high" is not twice as much as "middle".' }],
        ['#year Year of birth', 2, 'Equal steps, but the year 0 is not a true zero.', { 0: 'Nominal means only names without an order. Years are numbers, and you can sort them from early to late.', 1: 'Ordinal has an order, but no equal steps. With years every step is the same: one year.', 3: 'Ratio needs a zero that means "nothing". People chose where to start counting the years. The zero does not mean "no time".' }]]).slice(0, 4);
      return { q: 'Which scale type is each variable?', one: 'Which scale type is this variable?<br><b>{x}</b>', parts: all.map(([label, a, why, no]) => ({ label, o: ['Nominal', 'Ordinal', 'Interval', 'Ratio'], a, no, why })), hint: 'Ask in this order: Is there an order? Are the steps equal? Does 0 mean "nothing"?' }; }),
    mc('3-likert', 'May you calculate a mean from a 1 to 7 Likert scale?', 'Yes, if the scale is balanced with equal steps', [
      ['No, never, because it is a nominal scale', 'Nominal means only names without an order. Here 7 means more agreement than 6, so the numbers have an order.'],
      ['Yes, always, because it has a true zero', 'The scale starts at 1, so it has no zero that means "nothing". And you may not always take a mean. The scale must be well made first.'],
      ['No, only the lowest number may be used', 'The lowest number only shows the answer of the most negative person. It does not describe the whole group, and a mean can do this better.']],
      'Strictly it is ordinal. But with a balanced scale and equal steps, researchers treat it as interval. Then means are fine.', 'Strictly it is ordinal. When can you treat it as interval?'),
    mc('3-ratio', 'What does a ratio scale have that an interval scale does not have?', 'A true zero point', [
      ['Equal steps', 'Interval scales have equal steps too. From 10 to 11 °C is as much as from 20 to 21 °C. So this is not the difference.'],
      ['A clear order', 'Interval scales have an order too. You can sort temperatures from cold to warm. So this is not the difference.'],
      ['Names for groups', 'Every scale can tell groups apart, even the simplest one (nominal). So this is not the difference.']],
      'With a true zero you can say "twice as much". 20 euro is twice 10 euro. But 20 °C is not twice as warm as 10 °C.', 'When can you say "twice as much"?'),
    mc('3-mode', 'You asked people for their favourite brand. Which number can describe the "middle" of the answers?', 'The mode', [
      ['The mean', 'For a mean you add numbers and divide. You cannot add brand names.'],
      ['The median', 'For a median you sort the answers from low to high. Brand names have no low and high.'],
      ['The variance', 'The variance shows how far answers are from the mean, not the middle. And it needs real numbers, but a brand is only a name.']],
      'Brand is nominal: only names. So you can only say which one is most common. That is the mode.', 'Can you add brands? Can you sort them?'),
    mc('3-outmean', 'Five people earn 30, 32, 33, 35 and 400 (thousand euro). Which number describes the normal person best?', 'The median, 33', [
      ['The mean, 106', 'The 400 pulls the mean up to 106. But nobody here earns close to 106: four people earn 30 to 35.'],
      ['The highest value, 400', 'This is the outlier, the one person who is very different. Four of the five people earn about 30 to 35.'],
      ['The range, 370', 'The range (highest − lowest) shows the spread, not the middle.']],
      'One very high value pulls the mean up a lot, but it does not move the median.', 'Which one is not moved by the 400?'),
    cal('3-sd', 'Standard deviation of a few answers', (r) => {
      const m = r.int(3, 5), sets = [[-2, 0, 0, 2], [-1, -1, 1, 1], [-2, -1, 1, 2], [-2, -2, 1, 3], [-1, 0, 0, 1], [-2, 0, 1, 1]], a = r.shuffle(r.pick(sets)).map((d) => d + m), ss = a.reduce((s, x) => s + (x - m) ** 2, 0), lo = Math.min(...a), hi = Math.max(...a), span = hi - lo;
      return { q: `Four customers rate the service: <b>${a.join(', ')}</b>. What is the standard deviation of this sample?`, label: 'Standard deviation', dp: 3,
        sheet: [[['Answers', ...a]], ['=AVERAGE(B1:E1)', '=(B1-{1})^2+(C1-{1})^2+(D1-{1})^2+(E1-{1})^2', '={2}/(COUNT(B1:E1)-1)', '=SQRT({3})'], '=STDEV.S(B1:E1)'], steps: [{ t: 'Find the mean', n: 'mean', x: `(${a.join(' + ')}) / 4` }, { t: 'Take every answer minus the mean, square it, and add them up', n: 'sum of the squared distances', x: a.map((x) => `(${x} - {1})^2`).join(' + ') }, { t: 'Divide by n − 1 (one less than the number of answers). This is the variance', n: 'variance', x: '{2} / (4 - 1)' }, { t: 'Take the square root. This turns the squared distances back into points on the scale', n: 'standard deviation', x: 'sqrt({3})' }],
        verdict: (x, t) => `The answers are normally about ${t} points away from the mean. ${x < 1 ? 'That is a small spread on a scale from 1 to 7.' : x > 2 ? 'That is a big spread on a scale from 1 to 7.' : ''}`.trim(),
        mist: uniq([[Math.sqrt(ss / 4), 'You divided by 4 (n). For a sample you divide by n − 1 = 3.'], [ss / 4, 'You divided by n and forgot the square root. Divide by n − 1 = 3, then take the square root.'],
          [Math.sqrt(ss), 'You forgot to divide. Divide the sum of the squares by n − 1 = 3 first, then take the square root.'], [a.reduce((s, x) => s + Math.abs(x - m), 0) / 4, 'You took the average distance from the mean and did not square. Square every distance, add them up, divide by 3 and take the square root.'],
          [0, 'You added the distances without squaring them. The plus and minus ones cancel out, so you always get 0. Square every distance first.']]),
        limits: [+num(0.4 * span), +num(0.6 * span), `The lowest answer is ${lo} and the highest is ${hi}. For four such answers, the standard deviation must lie between ${num(0.4 * span)} and ${num(0.6 * span)}.`],
        hints: ['The standard deviation says how far the answers normally are from the mean. So you start with the mean.', `The mean is the sum of the four answers divided by 4. n = 4 people. For a sample you later divide by n − 1 = 3.`] }; }),
    cal('3-z', 'z-value of one answer', (r, k) => {
      if (k) return zBack(r, k);
      const m = r.step(3.2, 5.2, 0.1), s = r.pick([0.8, 1.2, 1.25, 1.6]), x = r.pick([1, 2, 6, 7]), up = x > m, d = Math.abs(x - m), N = Math.floor(d / s) + 1;
      return { q: `The mean of a question is <b>${m}</b> and the standard deviation is <b>${s}</b>. One person answered <b>${x}</b>. What is the z-value of this person?`, label: 'z-value', dp: 2,
        sheet: [[['Answer', x], ['Mean', m], ['Standard deviation', s]], ['=B1-B2', '={1}/B3']], steps: [{ t: 'Take the answer minus the mean', n: 'distance from the mean', x: `${x} - ${m}` }, { t: `Divide by the standard deviation. Now you know how many standard deviations the answer is ${x > m ? 'above' : 'below'} the mean`, n: 'z-value', x: `{1} / ${s}` }],
        verdict: (v, t) => `This answer is ${t.replace('−', '')} standard deviations ${v > 0 ? 'above' : 'below'} the mean.${Math.abs(v) > 3 ? ' This is very far away. Look at this person: it may be an outlier.' : ''}`,
        mist: uniq([[(x - m) / (s * s), `You divided by the variance (${s} squared). Divide by the standard deviation itself, ${s}.`], [(m - x) / s, 'You turned it around. It is the answer minus the mean, not the mean minus the answer.'], [x / s, `You forgot the mean. First take the answer minus the mean (${x} − ${m}), then divide.`],
          [(x - m) * s, `You multiplied. Divide the distance from the mean by ${s}.`], [s / (x - m), 'You turned the fraction around. The distance from the mean goes on top, the standard deviation goes below.'], [x - m / s, 'You divided only the mean. First take the answer minus the mean, then divide the whole result.']]),
        limits: [up ? 0 : -N, up ? N : 0, `The answer ${x} lies ${num(d)} ${up ? 'above' : 'below'} the mean. The standard deviation ${s} fits into this distance less than ${N} time${N > 1 ? 's' : ''}. So the z-value must lie between ${up ? `0 and ${N}` : `−${N} and 0`}.`],
        hints: ['A z-value tells how many standard deviations a number is away from the mean.', `Answer = ${x}, mean = ${m}, standard deviation = ${s}. An answer below the mean gives a negative z-value.`] }; }, { tasks: 2 }),
    mcg('3-corr', 'Read a correlation', (r, n) => {
      const [type, a, b, c] = STORIES[n], none = type === 'none', v = none ? r.step(0.01, 0.06, 0.01) : r.step(0.61, 0.84, 0.01), sign = type === 'minus' || (none && r.int(0, 1)) ? '−' : '';
      const size = `Look at the size: ${v} is ${none ? 'very close to 0, so there is almost no link' : 'far away from 0, so the link is strong'}.`;
      const O = { none: [`There is almost no link between ${a} and ${b}`, size], plus: [`When ${c}, ${b} normally goes up`, none ? size : 'The minus sign means that they move in opposite directions: one goes up when the other goes down. With a plus sign you would be right.'],
        minus: [`When ${c}, ${b} normally goes down`, none ? size : 'There is no minus sign, so they move in the same direction: both go up together. With a minus sign you would be right.'], cause: [`It proves that a change in ${a} causes a change in ${b}`, 'A correlation never proves a cause. A third thing can be behind both.'] };
      return { q: `The correlation between ${a} and ${b} is <b>${sign}${v}</b>. What does it say?`, right: O[type][0], wrong: Object.keys(O).filter((k) => k !== type).map((k) => O[k]),
        why: none ? `The size counts. ${v} is almost 0, so there is no clear straight-line link. The sign does not matter then.` : type === 'minus' ? `The minus sign means opposite directions. The size (${v}) means the link is strong.` : `There is no minus sign, so both go in the same direction. The size (${v}) means the link is strong.`, hint: 'The sign gives the direction. The size gives the strength.' }; }, true),
    mc('3-missing', 'In one survey question, 3% of the answers are missing. What is a simple and accepted solution?', 'Put in the mean of that question', [
      ['Put in a zero for each missing answer', 'Zero is not on the scale and would pull the mean down.'],
      ['Delete the question from the survey', 'With only 3% missing you would lose a good question for nothing.'],
      ['Send the full survey to everybody again', 'This costs much time and makes people angry, only to fill a gap of 3%. There is a simple way for such a small gap.']],
      'Below 5% missing per question, mean replacement is fine.', 'What is the limit in percent for mean replacement?'),
    mc('3-meanrep', 'What is the weak point of mean replacement?', 'It makes the spread look smaller', [
      ['It makes the mean of the question higher', 'The mean stays the same, because you add the mean itself.'],
      ['It makes the sample smaller than before', 'Nobody is removed. The sample keeps its size.'],
      ['It only works for a question with names', 'It is the other way round. You cannot take a mean of names, so it does not work there. It needs questions with numbers.']],
      'Everybody you fill in sits exactly on the mean. So the answers look more alike than they are. Only use it when little is missing.', 'Where do all the filled-in answers sit?'),
    mc('3-straight', 'One person answered 4 on all 38 questions, also on questions that ask the opposite. What do you do?', 'Remove the person', [
      ['Keep the person, 4 is a normal answer', 'One 4 is normal. 38 times the same number means the person did not read.'],
      ['Change some of the answers to 5', 'If you change answers, you invent data. That is never allowed, and the person still did not read the questions.'],
      ['Use mean replacement for the person', 'That is for missing answers. Here nothing is missing.']],
      'This is straight-lining. The answers carry no real information.', 'Did this person read the questions?'),
    mc('3-outlier', 'One person says they are 340 years old. What do you do first?', 'Find out why, it looks like a typing mistake', [
      ['Remove everybody who is older than the mean', 'Then you lose about half of the sample, and most of these people gave a correct age. Only one number looks wrong.'],
      ['Keep the number, since all data must stay', 'A clear mistake must not stay in the data.'],
      ['Remove the question about age for everybody', 'One wrong answer is no reason to drop a question.']],
      'First ask why. Here it is a clear mistake (maybe 34 or 40). Correct it if you can be sure, otherwise treat it as missing.', 'Can this number be true?'),
    mc('3-outlier2', 'A few customers buy 20 bikes a year, and you checked that it is true. What is the best choice?', 'Look closer, they may be their own group', [
      ['Delete them, all outliers must always go', 'Real people should not be deleted just because they are unusual.'],
      ['Change their numbers to the average number', 'You checked that the numbers are true. If you change true numbers, you invent data, and that is never allowed.'],
      ['Stop the study, the data cannot be used', 'A few unusual people do not break a study. All the other answers are still good, and the unusual ones can teach you something.']],
      'They are real. They may be firms that rent out bikes. You can study them on their own, or show the results with and without them.', 'They are real customers. Who could they be?'),
    mcg('3-skew', 'Skewness and kurtosis', (r) => {
      // three cases: only the kurtosis is bad, both, none. Never a value between 1 and 2: there the books do not agree.
      // Only the skewness cannot be bad alone: kurtosis is never below skewness² − 2, so a skewness beyond 2 brings a high kurtosis with it
      const [badS, badK] = r.pick([[0, 1], [1, 1], [0, 0]]), far = r.step(2.21, 2.58, 0.01), low = () => r.step(0.21, 0.69, 0.01) * r.pick([-1, 1]), neg = (x) => f2(x).replace('-', '−');
      const s = badS ? far * r.pick([-1, 1]) : low(), k = badK ? (badS ? r.step(5.81, 8.94, 0.01) : r.step(2.24, 3.15, 0.01)) : low(), S = `The skewness ${neg(s)} is ${badS ? 'beyond −2 or +2, so it is not fine' : 'between −1 and +1, so it is fine'}.`, K = `The kurtosis ${neg(k)} is ${badK ? 'above +2, so it is not fine' : 'between −1 and +1, so it is fine'}.`;
      const O = [['The data is not normal, because of the skewness', 1, 0], ['The data is not normal, because of the kurtosis', 0, 1], ['The data is not normal, because of both values', 1, 1], ['The data is close to normal, both values are fine', 0, 0]], hit = (o) => o[1] === badS && o[2] === badK;
      return { q: `A question has skewness <b>${neg(s)}</b> and kurtosis <b>${neg(k)}</b>. What do you conclude?`, right: O.find(hit)[0], wrong: O.filter((o) => !hit(o)).map((o) => [o[0], [o[1] !== badS && S, o[2] !== badK && K].filter(Boolean).join(' ')]),
        why: `${S} ${K}${badS ? ` The data is pulled to one side: a few very ${s > 0 ? 'high' : 'low'} answers.` : ''}${badK ? ' The top is much too pointed.' : ''}`, hint: 'Check each number on its own. Between −1 and +1 is very good, and beyond −2 or +2 is clearly not normal.' }; }),
    read('3-clean', 'Keep or take out?', (r) => {
      const n = r.pick([20, 40]), miss = Math.round(n * 0.3);
      const all = r.shuffle([
        [`#much Person A: skipped ${miss} of ${n} questions`, 1, `${miss} of ${n} is 30%. More than 15% missing: take out.`, 'You kept a person who skipped nearly one third of the survey. That is too much to fill in, because most of it would be guessed.'],
        ['Person B: answers 3, 5, 4, 6, 2, 5, nothing missing', 0, 'Different answers and nothing missing. Keep.', 'You took out a good person. Answers that go up and down are normal. They are no sign of a problem.'],
        ['#line Person C: answered 7 on every question', 1, 'This is called straight-lining. Take out.', 'You kept a person who clicked the same number everywhere. This person probably did not read the questions.'],
        [`#few Person D: skipped 1 of ${n} questions`, 0, `1 of ${n} is ${100 / n}% of the questions. A person may miss up to 15%. Keep.`, 'You took out a person because of one missing answer. Then you lose all the other good answers too. The limit is 15% missing.'],
        ['#fast Person E: 60 questions done in 45 seconds', 1, 'Nobody can read that fast. Take out.', 'You kept a person who used less than one second for each question. Such answers are only clicks.']]).slice(0, 4);
      return { q: 'You clean your survey data. What do you do with each person?', parts: all.map(([label, a, why, no]) => ({ label, o: ['Keep', 'Take out'], a, no: { [1 - a]: no }, why })), one: 'You clean your survey data. What do you do with this person?<br><b>{x}</b>', hint: 'Take out people who skipped more than 15%, gave the same answer everywhere, clicked a pattern, were far too fast, or gave answers that cannot both be true.' }; }),
    read('3-table', 'Read a table with first numbers', (r) => {
      // the four roles: nothing special, too many missing answers, not normal, most spread. Every question can get every role
      const [A, M, N, S] = r.shuffle(['Trust 1', 'Trust 2', 'Trust 3', 'Trust 4']), n = r.pick([[6.61, 0.82, -2.24], [6.54, 0.88, -2.07], [6.48, 0.91, -2.16]]), s = r.pick([1.87, 1.92, 1.98]), m = r.pick([7.4, 8.3, 11.6]);
      const q = [[A, r.pick([5.12, 4.96, 5.24]), 1.21, 2.1, -0.42], [M, r.pick([4.87, 4.69]), 1.34, m, -0.31], [N, n[0], n[1], 1.4, n[2]], [S, r.pick([4.35, 4.18]), s, 0.9, 0.18]].sort((x, y) => (x[0] < y[0] ? -1 : 1));
      const idx = (t) => q.findIndex((x) => x[0] === t);
      const noFor = (right, text) => Object.fromEntries(q.map((x, i) => [i, text(x)]).filter(([i]) => i !== idx(right))), neg = (x) => f2(x).replace('-', '−');
      return { q: 'Look at the table and answer the questions. Answers go from 1 to 7.', one: 'Look at the table. Answers go from 1 to 7.<br><b>{x}</b>', table: table(['Question', 'Mean', 'Std. dev.', 'Missing %', 'Skewness'], q.map((x) => [x[0], f2(x[1]), f2(x[2]), x[3].toFixed(1), f2(x[4])])),
        parts: [{ label: 'On which question do people disagree the most?', o: q.map((x) => x[0]), a: idx(S), no: noFor(S, (x) => (x[0] === N ? `${N} has the lowest standard deviation (${f2(n[1])}), so here people agree the most.` : `${x[0]} has a standard deviation of ${f2(x[2])}, but this is not the highest one in the table.`)), why: `${S} has the highest standard deviation (${f2(s)}). That means the most spread.` }, { label: 'Where is mean replacement <b>not</b> a good idea?', o: q.map((x) => x[0]), a: idx(M), no: noFor(M, (x) => `${x[0]} has only ${x[3].toFixed(1)}% missing. That is below 5%, so you can use mean replacement there.`), why: `${M} has ${m.toFixed(1)}% missing. The limit is 5%.` }, { label: 'Which question is clearly not normal?', o: q.map((x) => x[0]), a: idx(N), no: noFor(N, (x) => `${x[0]} has skewness ${neg(x[4])}. That lies between −1 and +1, so it is very good.`), why: `${N} has skewness ${neg(n[2])}. Between −1 and +1 is very good, and up to −2 or +2 is still accepted. This value is outside of both. The minus sign means that most answers are high and a few low ones pull to the left. The mean of ${f2(n[0])} shows this too.` }],
        hint: 'Disagree = big spread. Missing: the limit is 5%. Clearly not normal: skewness beyond −2 or +2.' }; }),
  ],
  cards: [
    ['The four scale types, from simple to strong', 'Nominal (names), ordinal (order), interval (equal steps), ratio (true zero).'],
    ['Missing answers: when is mean replacement fine?', 'When <b>less than 5%</b> is missing for the question.', 1],
    ['One person skipped many questions. When do you take them out?', 'When <b>more than 15%</b> of the answers are missing.', 1],
    ['Skewness and kurtosis: which values are fine?', 'Very good: <b>−1 to +1</b>. Still accepted: <b>−2 to +2</b>.', 1],
    ['z-value', '(value − mean) ÷ standard deviation'],
  ],
};
