// Unit 4: hypothesis tests
import { mc, mcg, cal, read, order, table, f2, f3 } from '../kit.js';

export default {
  n: 4, id: 'tests', title: 'Testing hypotheses', blurb: 'p-values, the two kinds of mistakes, and which test fits which question.',
  lesson: [
    { t: 'Is it real, or is it luck?', c: '4-h0', h: `
      <p>German customers give 5.4 for satisfaction, Polish customers 5.1. Is there a real difference, or did you just happen to ask happier Germans?</p>
      <p>A test helps you decide. You start with two statements:</p>
      <ul><li>The <b>null hypothesis (H0)</b>: "There is no difference." Think of it as "nothing going on".</li>
      <li>The <b>alternative hypothesis (H1)</b>: "There is a difference." This is normally what you hope to show.</li></ul>
      <p>You act as if H0 is true and ask: how strange would my data be then? If it would be very strange, you <b>reject H0</b>. That means you no longer believe it.</p>
      <p>You will often read the word <b>effect</b>. It means that something is going on: a difference between groups, or a link between two things. H0 says that there is no effect.</p>` },
    { t: 'The p-value', c: '4-pmean', h: `
      <p>The <b>p-value</b> is the chance to get a result like yours (or even stronger) <b>if H0 is true</b>, so if there is really nothing going on.</p>
      <ul><li><b>Small p</b> (below 0.05): this would be rare by luck. You reject H0. The result is <b>significant</b>.</li>
      <li><b>Big p</b> (0.05 or more): this can easily be luck. You do <b>not</b> reject H0.</li></ul>
      <p>The limit 0.05 is called the <b>significance level</b> (alpha, α). You choose it <b>before</b> you look at the data.</p>
      <div class="imaex">Memory line: "If p is low, H0 must go."</div>
      <p>Careful: p is <b>not</b> the chance that H0 is true. And a big p does not prove that there is no difference. Maybe your sample was just too small.</p>` },
    { t: 't-value and confidence interval', c: '4-ci', h: `
      <p>Most tests calculate a <b>t-value</b>: the result divided by its <b>standard error</b>. The standard error says how much the result would jump around if you asked new people again and again. This jumping by luck is also called <b>noise</b>.</p>
      <div class="imaex">The difference is 0.3 and its standard error is 0.1: t = 0.3 ÷ 0.1 = 3. The result is three times as big as the noise.</div>
      <p>A big t means the result is big compared with the noise. For normal survey sizes, these are the limits for a two-sided test:</p>
      <div class="imatw"><table class="data"><tr><th>Level</th><th>t must be above</th></tr><tr><td>10%</td><td>1.65</td></tr><tr><td><b>5%</b></td><td><b>1.96</b></td></tr><tr><td>1%</td><td>2.58</td></tr></table></div>
      <p>If t has a minus sign, leave the sign out when you compare. t = −2.41 counts as 2.41, so it is significant at 5%. The minus only shows the direction.</p>
      <p>A <b>two-sided</b> test looks in both directions: higher or lower. This is the normal choice. A <b>one-sided</b> test looks in one direction only, for example "Germans are <i>more</i> satisfied". Its limit is lower (1.65 at the 5% level), so it is easier to pass. That is why you may only use it when theory gives you the direction <b>before</b> you see the data.</p>
      <p>A <b>95% confidence interval</b> gives a range of likely values for the true result. [0.1; 0.5] means from 0.1 to 0.5. Zero would mean "no effect". So the easy rule is: if <b>zero is not inside</b> the range, the result is significant at 5%.</p>` },
    { t: 'Two ways to be wrong', c: '4-type1', h: `
      <ul><li><b>Type I error</b>: you say there is an effect, but there is none. A <b>false alarm</b>. The risk is alpha, normally 5%.</li>
      <li><b>Type II error</b>: there is an effect, but you do not find it. You <b>missed</b> it. The risk is called beta.</li></ul>
      <p><b>Power</b> is the chance to find an effect that is really there. Power = 1 − beta. A usual goal is <b>80%</b>.</p>
      <p>You get more power with a <b>bigger sample</b>, a bigger effect, or a less strict alpha (10% and not 5%). More people means less noise, so a real effect is easier to see.</p>
      <div class="imaex">A smoke alarm: it rings but nothing burns = Type I. It burns but the alarm is quiet = Type II.</div>` },
    { t: 'Significant is not the same as important', c: '4-big', h: `
      <p>With a very big sample, even a tiny difference gets a small p-value. If 50,000 people answer, 5.41 against 5.38 can be significant. But no manager cares about 0.03 points.</p>
      <p>So always look at two things:</p>
      <ul><li><b>Significance</b> (p-value): is it real?</li><li><b>Effect size</b>: is it big enough to matter?</li></ul>` },
    { t: 'Which test fits?', c: '4-which', h: `
      <div class="imatw"><table class="data imat"><tr><th>You want to compare</th><th>Test</th></tr>
      <tr><td>The mean of 2 different groups</td><td>Independent t-test (t-test for two groups)</td></tr>
      <tr><td>The same people before and after</td><td>Paired t-test</td></tr>
      <tr><td>The mean of 3 or more groups</td><td>ANOVA</td></tr>
      <tr><td>Two variables with names (country and brand)</td><td>Chi-square test</td></tr>
      <tr><td>Two variables with numbers</td><td>Correlation or regression</td></tr></table></div>
      <p>A <b>correlation</b> (unit 3) says how strongly two things move together. A <b>regression</b> (unit 5) draws a line, so you can also predict one thing from the other.</p>
      <p>The H0 of <b>ANOVA</b> (analysis of variance) is: all groups have the same mean. If p is small, you reject this. Then you only know that <b>at least one</b> group is different. To find out which one, you do a <b>post hoc test</b> (post hoc = afterwards). It compares the groups two by two.</p>
      <p>Every test goes the same way:</p>
      <ol><li>Write H0 and H1.</li><li>Choose the level. This rule comes first, so that nothing you do later can change it.</li><li>Choose the test that fits.</li><li>Calculate the test and the p-value.</li><li>Compare p with the level.</li><li>Say what it means for the firm.</li></ol>` },
  ],
  items: [
    mc('4-h0', 'You want to know if Danes and Spaniards differ in trust. What is the null hypothesis?', 'Danes and Spaniards have the same trust', [
      ['Danes have more trust than Spaniards', 'This says there is a difference. It is an alternative hypothesis.'],
      ['Danes and Spaniards differ in trust', 'This is the alternative hypothesis, H1.'],
      ['Trust cannot be measured in Spain', 'This is not a hypothesis about a difference.']],
      'The null hypothesis always says "nothing going on": no difference, no effect.', 'Null means nothing: no difference.'),
    mc('4-pmean', 'What does p = 0.03 mean?', 'If nothing is going on, a result like this comes up in 3% of samples', [
      ['The chance that the null hypothesis is true is 3%', 'This is the most common mistake. p starts from the idea that H0 <b>is</b> true. It does not tell how likely that is.'],
      ['The chance that your own hypothesis is right is 97%', 'p says nothing about how likely your own hypothesis is.'],
      ['The difference between the two groups is 3% in the whole population', 'p does not tell you how big the difference is.']],
      'p is the chance of data like yours if H0 is true. 3% is rare, so you reject H0 at the 5% level.', 'p starts with "if nothing is going on …".'),
    mcg('4-pread', 'Decide with a p-value', (r) => {
      const sig = r.chance(0.5), p = sig ? r.pick([0.003, 0.012, 0.024, 0.041]) : r.pick([0.068, 0.12, 0.27, 0.41]);
      const A = ['Reject H0, the result is significant', 'You reject only when p is <b>below</b> 0.05.'], B = ['Do not reject H0, it is not significant', 'p is below 0.05, so you can reject H0.'];
      return { q: `Your test gives <b>p = ${p}</b>. You work with a 5% level. What do you do?`, right: (sig ? A : B)[0], wrong: [sig ? B : A, ['Accept H0, it is now proven to be true', 'You can never prove H0. You can only fail to reject it.'], ['Change the level so that it fits the result', 'The level must be chosen before you see the data.']],
        why: sig ? `${p} is below 0.05. If p is low, H0 must go.` : `${p} is not below 0.05. The result can be luck. But H0 is not proven.`, hint: 'Compare p with 0.05. If p is low, H0 must go.' }; }),
    mc('4-ci', 'Which 95% confidence interval shows a significant effect?', '[0.08; 0.31]', [
      ['[−0.08; 0.31]', 'Zero lies inside this range. So "no effect" is still possible.'],
      ['[−0.31; 0.08]', 'Zero lies inside this range. So "no effect" is still possible.'],
      ['[−0.12; 0.12]', 'Zero lies in the middle of this range.']],
      'Zero is not inside the range. So "no effect" is not a likely value.', 'Look for the range without zero in it.'),
    cal('4-t', 't-value', (r) => {
      const e = r.step(0.12, 0.45, 0.01), s = r.pick([0.05, 0.06, 0.08, 0.09, 0.11, 0.12]);
      return { q: `An effect is estimated at <b>${e}</b>, and its standard error is <b>${s}</b>. What is the t-value?`, label: 't-value', dp: 3, steps: [{ t: 'Divide the effect by its standard error. If the result is above 1.96, the effect is significant at the 5% level', x: `${e} / ${s}` }],
        mist: [[s / e, 'You turned it around. It is the effect divided by the standard error.'], [e * s, 'You multiplied. You must divide the effect by the standard error.'], [e - s, 'You subtracted. You must divide the effect by the standard error.']],
        hints: ['A t-value shows how big the effect is compared with the noise.', `Effect = ${e}. Standard error (the noise) = ${s}.`] }; }),
    read('4-tread', 'Significant or not?', (r) => {
      const v = r.shuffle([1.12, 1.71, 1.83, 2.13, 2.41, 2.77, 3.46, 0.64]).slice(0, 4);
      return { q: 'You work with a <b>5%</b> level (two-sided) and a normal sample size. Is the effect significant?', parts: v.map((t) => ({ label: `t = ${t.toFixed(2)}`, o: ['Significant', 'Not significant'], a: t > 1.96 ? 0 : 1, why: t > 1.96 ? `${t.toFixed(2)} is above 1.96.` : t > 1.65 ? `${t.toFixed(2)} is below 1.96. It would only pass at the weaker 10% level (1.65).` : `${t.toFixed(2)} is below 1.96.` })), hint: 'The limit for 5% is 1.96.' }; }),
    mc('4-type1', 'A firm concludes that a new ad works. In truth it does nothing. Which error is this?', 'Type I error', [
      ['Type II error', 'Type II is the opposite: the ad works, but you do not find it.'],
      ['Sampling frame error', 'This is about the list you pick people from.'],
      ['Non-response error', 'This is about people who do not answer.']],
      'A false alarm: you see an effect that is not there. The risk of this is alpha (often 5%).', 'Is it a false alarm or a missed effect?'),
    mc('4-type2', 'A new ad really works, but your small study finds p = 0.21. What happened?', 'A Type II error', [
      ['A Type I error', 'Type I is a false alarm. Here you did not raise an alarm.'],
      ['Straight-lining', 'This is when a person gives the same answer everywhere.'],
      ['A significant result', '0.21 is above 0.05, so it is not significant.']],
      'The effect is there, but you missed it. A bigger sample gives more power to find it.', 'The effect is there, but you did not find it.'),
    mc('4-power', 'What is statistical power?', 'The chance to find an effect that is there', [
      ['The chance to find an effect that is not there', 'This is the Type I error risk, alpha.'],
      ['The size of the effect in the whole population', 'This is the effect size.'],
      ['The number of people you need for the survey', 'The sample size changes the power, but it is not the same thing.']],
      'Power = 1 − beta. A usual goal is 80%.', 'Power is a good thing. You want a lot of it.'),
    mc('4-morepower', 'How can you get more power?', 'Ask more people', [
      ['Use a stricter level, like 1%', 'A stricter level makes it <b>harder</b> to find an effect. So you lose power.'],
      ['Ask fewer people but faster', 'Fewer people means more noise and less power.'],
      ['Write a longer null hypothesis', 'The text of the hypothesis does not change the power.']],
      'With more people there is less noise, so a real effect is easier to see.', 'What makes the noise smaller?'),
    mc('4-big', 'With 50,000 answers you find p < 0.001 for a difference of 0.02 points on a 7-point scale. What is the best conclusion?', 'It is real, but too small to matter', [
      ['It is a very important difference', 'A small p does not mean a big effect. 0.02 of 7 points is almost nothing.'],
      ['It is only luck and not a real result', 'p is very small, so luck is not a good explanation.'],
      ['The test is wrong, use fewer people', 'The test is fine. You just have to look at the size too.']],
      'With a huge sample even tiny differences are significant. Always look at the effect size too.', 'Ask two questions: is it real, and is it big?'),
    read('4-which', 'Which test fits?', (r) => {
      const O = ['t-test, two groups', 'Paired t-test', 'ANOVA', 'Chi-square'];
      const all = r.shuffle([['Mean satisfaction in Denmark and in Spain', 0, 'Two different groups and a mean: independent t-test.'], ['Mean trust in Denmark, Spain, Poland and Germany', 2, 'More than two groups and a mean: ANOVA.'], ['The same customers before and after a test ride', 1, 'The same people two times: paired t-test.'], ['Country (4 countries) and favourite brand (3 brands)', 3, 'Both variables are only names: chi-square.'], ['Mean spending of members and non-members', 0, 'Two different groups and a mean: independent t-test.'], ['Gender and "yes or no, I would buy again"', 3, 'Both variables are only names: chi-square.'], ['Mean rating of three versions of an ad, each seen by other people', 2, 'Three groups and a mean: ANOVA.'], ['The same shops, sales in May and in June', 1, 'The same shops two times: paired t-test.']]).slice(0, 4);
      return { q: 'Pick the test that fits.', parts: all.map(([label, a, why]) => ({ label, o: O, a, why })), hint: 'Ask: do you compare means or names? How many groups? Are they the same people?' }; }),
    mc('4-anova', 'An ANOVA with four countries gives p = 0.01. What do you know now?', 'At least one country is different', [
      ['All four countries are different', 'You cannot say this. Maybe only one is different from the rest.'],
      ['The first country is the highest', 'ANOVA does not tell you which country is higher.'],
      ['The four countries are the same', 'p is below 0.05, so you reject "all the same".']],
      'ANOVA only says that they are not all the same. Use a post hoc test to find out which ones differ.', 'The null hypothesis of ANOVA is: all groups have the same mean. A small p says that this is not true. Does it also say which group differs?'),
    mc('4-onesided', 'When may you use a one-sided test?', 'When theory gives the direction before you see the data', [
      ['When the two-sided test did not give a small p-value', 'This is cheating. You may not change the test after you have seen the result.'],
      ['When there are more than three groups to compare', 'Then you need ANOVA.'],
      ['When the sample is too small for any other test', 'The sample size is not the reason.']],
      'A one-sided test only looks in one direction ("higher"). You must have a good reason for it before you start.', 'One-sided means that you only look in one direction, for example "higher". When must you know this direction?'),
    read('4-ttable', 'Read a t-test table', (r) => {
      const c = r.shuffle([['Trust', 5.41, 4.88, 0.004], ['Price', 4.12, 4.05, 0.61], ['Service', 5.02, 5.33, 0.031]]);
      return { q: 'Solsikke Bikes compares German and Polish customers. The level is 5%. What does each row say?', table: table(['', 'Germany (mean)', 'Poland (mean)', 'p-value'], c.map((x) => [x[0], f2(x[1]), f2(x[2]), f3(x[3])])),
        parts: c.map((x) => ({ label: x[0], o: ['Germany higher', 'Poland higher', 'No clear difference'], a: x[3] >= 0.05 ? 2 : x[1] > x[2] ? 0 : 1, why: x[3] >= 0.05 ? `p = ${f3(x[3])} is above 0.05. The small difference can be luck.` : `p = ${f3(x[3])} is below 0.05, and ${x[1] > x[2] ? 'Germany' : 'Poland'} has the higher mean.` })), hint: 'Look at p first. Only if p is below 0.05, look at which mean is higher.' }; }),
    order('4-steps', 'The steps of a test', 'Put the steps of a hypothesis test in the right order.', ['Write H0 and H1', 'Choose the level, for example 5%', 'Choose the right test', 'Calculate the test and the p-value', 'Compare p with the level', 'Say what it means for the firm'], 'You choose the level before you see the result. Otherwise you could bend the rule to fit your wish.', 'First the two statements. Then the rule (the level), then the tool (the test). Only after that comes the result.'),
  ],
  cards: [
    ['When is a result significant at the 5% level?', 'When <b>p is below 0.05</b>. If p is low, H0 must go.', 1],
    ['Limits for the t-value: 10%, 5% and 1% (two-sided)', '<b>1.65, 1.96 and 2.58</b>', 1],
    ['95% confidence interval: when is it significant?', 'When <b>zero is not inside</b> the range.', 1],
    ['Type I or Type II error?', 'Type I = false alarm. Type II = you missed a real effect.'],
    ['Usual goal for power', '<b>80%</b>. Power = 1 − beta.', 1],
    ['2 groups, same people twice, 3+ groups, names: which tests?', 'Independent t-test, paired t-test, ANOVA, chi-square.'],
  ],
};
