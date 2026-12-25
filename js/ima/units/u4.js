// Unit 4: hypothesis tests
import { mc, mcg, cal, read, order, table, f2, f3, num } from '../kit.js';
import { tLimits } from '../lookup.js';

// typical mistakes: two mistakes that give the same number are shown only once (the first one).
// on = results on the way (steps): "you are on the way" fits them better than a mistake
const uniq = (m, on = [], tol = 0.003) => m.filter(([v], i) => ![...on, ...m.slice(0, i).map((x) => x[0])].some((w) => Math.abs(w - v) <= Math.max(tol, 0.004 * Math.abs(v))));

// 4-pread: the story of version 0 to 8, what it means when H0 goes and when it stays, and the level in percent
const PREAD = [['Your test', 'the result is significant', 'it is not significant', 5],
  ['A hotel gives half of its guests a free drink and compares the ratings. The test', 'the drink changes the ratings', 'no clear effect of the drink', 5],
  ['A new medicine can have bad side effects, so the firm wants to be very sure. The test', 'the medicine has an effect', 'an effect is not shown', 1],
  ['You do a first small study on a new topic, so you are less strict. The test', 'there is a link', 'a link is not shown', 10],
  ['You compare the mean trust in Norway and in Spain. The test', 'the two countries differ', 'no clear difference between the two', 5],
  ['A bank will spend millions if the new app is better, so a false alarm would be expensive. The test', 'the two apps differ', 'no clear difference between the apps', 1],
  ['You ask if age and spending are linked. The test', 'age and spending are linked', 'a link is not shown', 5],
  ['The same 80 workers answer before and after a training. The test', 'something has changed', 'no clear change', 5],
  ['A café wants a first idea if music makes people stay longer. The test', 'music and time are linked', 'a link is not shown', 10]];
// 4-tread: the kind of lines, the level and the story of version 0 to 10
const TREAD = [['t', 5, ''], ['t', 1, 'A false alarm would be very expensive for the firm, so it is strict.'], ['t', 10, 'This is a first study of a new topic.'], ['levels', 0, 'A reader wants to know how strong your results are.'],
  ['se', 5, 'The report shows effects and their standard errors, but no t-values.'], ['minus', 5, 'You test what makes people <b>less</b> loyal, so all effects are below 0.'], ['se', 1, 'The program shows only effects and standard errors, and the firm is strict.'], ['t', 10, 'Your teacher allows a softer level.'],
  ['levels', 0, 'In an article you see one, two or three stars behind each effect.'], ['minus', 1, 'You test what makes people leave the shop <b>earlier</b>. All effects are below 0, and you are strict.'], ['se', 10, 'You read an old article. It gives effects and standard errors.']];

// 4-spss: [n, n, mean, mean, standard deviation, standard deviation, Levene F and p, then t, df and p of the first line and of the second line, difference].
// Every row comes from one calculated test (checked with PSPP). So do not change a single number. A p of 0 means below 0.001
const SPSS = [
  [121, 83, 4.81, 4.37, 1.23, 1.18, 0.04, 0.842, 2.538, 202, 0.012, 2.558, 181.141, 0.011, 0.436],
  [66, 96, 4.91, 4.19, 1.21, 1.89, 18.148, 0, 2.74, 160, 0.007, 2.961, 159.343, 0.004, 0.722],
  [70, 91, 4.64, 4.42, 1.22, 1.36, 1.373, 0.243, 1.091, 159, 0.277, 1.107, 155.321, 0.27, 0.225],
  [90, 135, 4.64, 4.5, 1.59, 1.12, 16.554, 0, 0.78, 223, 0.436, 0.729, 146.921, 0.467, 0.141],
  [88, 126, 4.09, 4.66, 1.28, 1.13, 0.32, 0.572, -3.415, 212, 0.001, -3.341, 171.974, 0.001, -0.568],
  [126, 114, 4.12, 4.58, 1.65, 1.25, 6.838, 0.009, -2.409, 238, 0.017, -2.442, 231.2, 0.015, -0.46],
  [147, 36, 4.95, 4.47, 0.95, 1.87, 44.737, 0, 2.181, 181, 0.03, 1.491, 39.466, 0.144, 0.48],
  [57, 56, 4.98, 4.29, 1.16, 1.28, 1.666, 0.199, 3.043, 111, 0.003, 3.04, 109.562, 0.003, 0.697],
  [124, 42, 4.18, 4.71, 1.18, 1.84, 19.767, 0, -2.192, 164, 0.03, -1.774, 52.814, 0.082, -0.537]];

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
    { t: 'The t-value', c: '4-tread', k: 6, was: 2, since: 1, h: `
      <p>Most tests calculate a <b>t-value</b>: the result divided by its <b>standard error</b>. The standard error says how much the result would jump around if you asked new people again and again. This jumping by luck is also called <b>noise</b>.</p>
      <div class="imaex">The difference is 0.3 and its standard error is 0.1: t = 0.3 ÷ 0.1 = 3. The result is three times as big as the noise.</div>
      <p>A big t means the result is big compared with the noise. For normal survey sizes, these are the limits for a two-sided test:</p>
      <div class="imatw"><table class="data"><tr><th>Level</th><th>t must be above</th></tr><tr><td>10%</td><td>1.65</td></tr><tr><td><b>5%</b></td><td><b>1.96</b></td></tr><tr><td>1%</td><td>2.58</td></tr></table></div>
      <p>If t has a minus sign, leave the sign out when you compare. t = −2.41 counts as 2.41, so it is significant at 5%. The minus only shows the direction.</p>
      <details><summary>One-sided or two-sided?</summary><p>A <b>two-sided</b> test looks in both directions: higher or lower. This is the normal choice. A <b>one-sided</b> test looks in one direction only, for example "Germans are <i>more</i> satisfied". Its limit is lower (1.65 at the 5% level), so it is easier to pass. That is why you may only use it when theory gives you the direction <b>before</b> you see the data.</p></details>` },
    { t: 'The confidence interval', c: '4-ci', h: `
      <p>A <b>95% confidence interval</b> gives a range of likely values for the true result. [0.1; 0.5] means from 0.1 to 0.5. Zero would mean "no effect". So the easy rule is: if <b>zero is not inside</b> the range, the result is significant at 5%.</p>` },
    { t: 'Two ways to be wrong', c: '4-type1', h: `
      <ul><li><b>Type I error</b>: you say there is an effect, but there is none. A <b>false alarm</b>. The risk is alpha, normally 5%.</li>
      <li><b>Type II error</b>: there is an effect, but you do not find it. You <b>missed</b> it. The risk is called beta.</li></ul>
      <p><b>Power</b> is the chance to find an effect that is really there. Power = 1 − beta. A usual goal is <b>80%</b>.</p>
      <p>You get more power with a <b>bigger sample</b>, a bigger effect, or a less strict alpha (10% and not 5%). More people means less noise, so a real effect is easier to see. Clear questions help too, because then the answers spread less.</p>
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
      <ol><li>Write H0 and H1.</li><li>Choose the level. This rule comes first, so that nothing you do later can change it.</li><li>Choose the test that fits.</li><li>Calculate the test and the p-value.</li><li>Compare p with the level.</li><li>Say what it means for the firm.</li></ol>
      <details class="imalook"><summary>Extra: read a t-test in SPSS</summary>
      <p>SPSS shows two lines for a t-test with two groups. <b>Levene's test</b> says which one you read. If its Sig. is below 0.05, the answers spread differently in the two groups: read the line <b>Equal variances not assumed</b>. If not, read the first line.</p>
      <p>Then <b>Sig. (2-tailed)</b> is your p-value. SPSS often writes .000. This does not mean zero. Write p&nbsp;&lt;&nbsp;0.001.</p></details>` },
  ],
  items: [
    mc('4-h0', 'You want to know if Danes and Spaniards differ in trust. What is the null hypothesis?', 'Danes and Spaniards have the same trust', [
      ['Danes have more trust than Spaniards', 'This says that there is a difference, and even in which direction. That makes it an alternative hypothesis (H1).'],
      ['Danes and Spaniards differ in trust', 'This says that there is a difference. That is the alternative hypothesis (H1), normally the one you hope to show.'],
      ['Trust cannot be measured in Spain', 'This is a doubt about the measuring. A null hypothesis is about the thing you test: do the two groups differ or not?']],
      'The null hypothesis always says "nothing going on": no difference, no effect.', 'Null means nothing: no difference.'),
    mc('4-pmean', 'What does p = 0.03 mean?', 'If nothing is going on, a result like this comes up in 3% of samples', [
      ['The chance that the null hypothesis is true is 3%', 'This is the most common mistake. p starts from the idea that H0 <b>is</b> true. It only asks: how often would you then get a result this strong or stronger?'],
      ['The chance that your own hypothesis is right is 97%', 'p says nothing about how likely your own hypothesis is.'],
      ['The difference between the two groups is 3% in the whole population', 'p does not tell you how big the difference is. For the size you compare the two means. p only asks: how often would you get a result this strong or stronger if nothing is going on?']],
      'p is the chance of a result like yours, or an even stronger one, if H0 is true. 3% is rare, so you reject H0 at the 5% level.', 'p looks at a world where H0 is true. What does it count there?'),
    mcg('4-pread', 'Decide with a p-value', (r, v) => {
      if (v > 8) { // the same p at three levels
        const [p, k] = r.pick([[r.step(0.012, 0.043, 0.001), 1], [r.step(0.056, 0.094, 0.001), 2], [r.step(0.001, 0.008, 0.001), 0], [r.step(0.12, 0.48, 0.01), 3]]), O = ['At 10%, at 5% and at 1%', 'At 10% and at 5%, but not at 1%', 'Only at 10%', 'At none of the three levels'];
        const say = `${p} is ${[0.1, 0.05, 0.01].map((l) => `${p < l ? 'below' : 'above'} ${l.toFixed(2)}`).join(', ')}.`;
        return { q: `${v === 9 ? 'Three students look at the same result. One works with a 10% level, one with 5% and one with 1%.' : 'A newspaper asks how sure you are about a new ad.'} The test gives <b>p = ${p}</b>. At which levels is the result significant?`, right: O[k], wrong: O.filter((_, i) => i !== k).map((o) => [o, `${say} It is significant only where p is below the level.`]), why: `${say} It is significant only where p is below the level.`, hint: 'Write the levels as numbers: 0.10, 0.05 and 0.01. Compare p with each one.' };
      }
      const [story, yes, no, L] = PREAD[v], a = L / 100, sig = r.chance(0.5), p = sig ? (L === 10 && r.chance(0.7) ? r.step(0.054, 0.092, 0.001) : r.step(0.001, L === 1 ? 0.008 : 0.044, 0.001)) : L === 1 && r.chance(0.7) ? r.step(0.013, 0.046, 0.001) : r.step(L === 10 ? 0.114 : 0.062, 0.49, 0.002), lim = a.toFixed(2);
      const A = [`Reject H0, ${yes}`, `You reject H0 only when p is <b>below</b> ${lim}. Your p is ${p}, so this result can easily be luck.`], B = [`Do not reject H0, ${no}`, `You keep H0 only when p is ${lim} or more. Your p is ${p}, so a result like this would be rare by luck.`];
      return { q: `${story} gives <b>p = ${p}</b>. You work with a ${v ? `<b>${L}%</b>` : '5%'} level. What do you do?`, right: (sig ? A : B)[0], wrong: [sig ? B : A, ['Accept H0, it is now proven to be true', sig ? `You can never prove H0. And your p is small (${p}), so the data even speaks against H0.` : 'You can never prove H0. A big p can also mean that your sample was too small to see the difference.'], ['Change the level so that it fits the result', 'This is cheating. You choose the level before you see the data, and then you keep it.']],
        why: sig ? `${p} is below ${lim}. If p is low, H0 must go.` : `${p} is not below ${lim}. The result can be luck. But H0 is not proven.`, hint: v ? `Write the level as a number: ${L}% is ${lim}. Is p below it?` : 'Compare p with 0.05. If p is low, H0 must go.' }; }, true),
    mc('4-ci', 'Which 95% confidence interval shows a significant effect?', '[0.08; 0.31]', [
      ['[−0.08; 0.31]', 'Zero lies inside this range. So "no effect" is still possible.'],
      ['[−0.31; 0.08]', 'Zero lies inside this range. So "no effect" is still possible.'],
      ['[−0.12; 0.12]', 'Zero lies in the middle of this range. So "no effect" is still very possible.']],
      'Zero is not inside the range. So "no effect" is not a likely value.', 'Look for the range without zero in it.'),
    // the last three versions ask for the standard error, for the t-value of a difference, and for the smallest effect that is significant
    cal('4-t', 't-value and standard error', (r, k) => {
      const say = (v, t) => `${v < 0 ? `Leave the minus out: ${t.slice(1)}` : t} is ${Math.abs(v) > 1.96 ? 'above' : 'not above'} 1.96, so this effect is ${Math.abs(v) > 1.96 ? '' : '<b>not</b> '}significant at the 5% level (two-sided).`;
      if (k === 1) {
        const s = r.pick([0.05, 0.06, 0.08, 0.1, 0.12]), t = r.pick([1.5, 2.5, 3, 3.5, 4]), e = +num(s * t);
        return { q: `A report says: the effect of <b>trust on loyalty</b> is <b>${e}</b>, and its t-value is <b>${t}</b>. The standard error is missing. How big is it?`, label: 'Standard error', dp: 3, sheet: [[['Effect', e], ['t-value', t]], ['=B1/B2']], steps: [{ t: 'Divide the effect by its t-value', n: 'standard error', x: `${e} / ${t}` }],
          mist: uniq([[t / e, 'You turned it around. It is the effect divided by the t-value.'], [e * t, 'You multiplied. t is the effect divided by the standard error, so the standard error is the effect divided by t.'], [t - e, 'You subtracted. You must divide the effect by the t-value.']]),
          limits: [0, e, `The effect ${e} is ${t} times as big as the standard error. So the standard error must be smaller than ${e}.`], verdict: (v, x) => `${x} is how much this effect jumps around by luck. The effect is ${t} times as big.`,
          hints: ['t = effect ÷ standard error. Here you know t and the effect.', `Effect = ${e}. t-value = ${t}. Turn the formula around: standard error = effect ÷ t.`] };
      }
      if (k === 2) {
        const a = r.step(4.2, 5.4, 0.01), d = r.pick([1, -1]) * r.step(0.15, 0.55, 0.01), b = +num(a - d), s = r.pick([0.11, 0.12, 0.14, 0.16]);
        return { q: `The customers in Germany give <b>${f2(a)}</b> for satisfaction, the customers in Poland <b>${f2(b)}</b>. The standard error of the difference is <b>${s}</b>. What is the t-value for Germany minus Poland?`, label: 't-value', dp: 2, sheet: [[['Mean in Germany', a], ['Mean in Poland', b], ['Standard error', s]], ['=B1-B2', '={1}/B3']],
          steps: [{ t: 'Take the mean in Germany minus the mean in Poland', n: 'difference', x: `${a} - ${b}` }, { t: 'Divide the difference by its standard error', n: 't-value', x: `{1} / ${s}` }],
          mist: uniq([[(b - a) / s, 'You took Poland minus Germany. The size is right, but the question asks for Germany minus Poland, so the sign is the other one.'], [d * s, 'You multiplied. You must divide the difference by the standard error.'], [s / d, 'You turned it around. It is the difference divided by the standard error.'], [a / s, 'You used only the mean in Germany. First take the difference between the two means.']], [d]),
          limits: [-6, 6, 'The difference is less than 6 times as big as the standard error, so t must lie between −6 and 6.'], verdict: say, hints: ['First you need the difference between the two means.', `Germany = ${f2(a)}, Poland = ${f2(b)}, standard error = ${s}. A minus in the result only means that Germany is lower.`] };
      }
      if (k === 3) {
        const s = r.step(0.05, 0.15, 0.01), t = 1.96;
        return { q: `In your sample, the effect of <b>trust on loyalty</b> has a standard error of <b>${s}</b>. An effect is significant at the 5% level when its t-value is above <b>1.96</b>. Which effect gives exactly this limit?`, label: 'Effect at the limit', dp: 3, sheet: [[['Limit for t', t], ['Standard error', s]], ['=B1*B2']], steps: [{ t: 'Multiply the limit by the standard error', n: 'effect at the limit', x: `${t} * ${s}` }],
          mist: uniq([[t / s, 'You divided. You look for the effect, and the effect is t times the standard error.'], [s / t, 'You divided the standard error by the limit. The effect is the limit times the standard error.'], [t + s, 'You added the two. The effect must be 1.96 times as big as the standard error.']]),
          limits: [+num(s), +num(2 * s), `The effect must be nearly 2 times as big as the standard error, so a bit less than 2 × ${s} = ${num(2 * s)}.`], verdict: (v, x) => `An effect must be bigger than ${x} (without its sign) to be significant at the 5% level in this sample.`, hints: ['t = effect ÷ standard error. Here t is the limit, and you look for the effect.', `Limit = 1.96. Standard error = ${s}. Turn the formula around: effect = t × standard error.`] };
      }
      const e = r.step(0.12, 0.45, 0.01), s = r.pick([0.05, 0.06, 0.08, 0.09, 0.11, 0.12]), hi = Math.floor(e / s + 1e-9) + 1, n = Math.ceil(e / s - 1e-9) - 1;
      return { q: `The effect of trust on loyalty is estimated at <b>${e}</b>, and its standard error is <b>${s}</b>. What is the t-value?`, label: 't-value', dp: 3, sheet: [[['Effect', e], ['Standard error', s]], ['=B1/B2']], steps: [{ t: 'Divide the effect by its standard error', n: 't-value', x: `${e} / ${s}` }],
        mist: uniq([[s / e, 'You turned it around. It is the effect divided by the standard error.'], [e * s, 'You multiplied. You must divide the effect by the standard error.'], [e - s, 'You subtracted. You must divide the effect by the standard error.']]),
        limits: [n, hi, `Ask yourself how many times the standard error fits into the effect. ${n} × ${s} = ${num(n * s)} and ${hi} × ${s} = ${num(hi * s)}. The effect ${num(e)} lies between them, so t must lie between ${n} and ${hi}.`],
        verdict: say, hints: ['A t-value shows how big the effect is compared with the noise.', `Effect = ${e}. Standard error (the noise) = ${s}.`] }; }, { tasks: 3 }),
    read('4-tread', 'Significant or not?', (r, v) => {
      const [kind, L, story] = TREAD[v], lim = { 10: '1.65', 5: '1.96', 1: '2.58' }[L], show = (t) => (t < 0 ? '−' : '') + Math.abs(t).toFixed(2), off = (t) => (t < 0 ? `Leave the minus out: ${Math.abs(t).toFixed(2)}` : t.toFixed(2));
      if (kind === 'levels') { // at which of the three levels?
        const O = ['At 10%, 5% and 1%', 'At 10% and 5%', 'Only at 10%', 'At no level'], at = (t) => [2.58, 1.96, 1.65, 0].findIndex((x) => Math.abs(t) > x);
        const all = r.shuffle([r.pick([2.77, -3.1, 3.46]), r.pick([2.13, -2.34, 2.41]), r.pick([1.71, -1.79, 1.83]), r.pick([0.64, 1.12, -1.42])]), l = r.chance(0.5) ? all : r.shuffle([...all.slice(0, 3), r.pick([2.91, -2.22, 1.76, -1.05])]);
        const why = (t) => `${off(t)} is ${[['1.65', 1.65], ['1.96', 1.96], ['2.58', 2.58]].map(([s, x]) => `${Math.abs(t) > x ? 'above' : 'below'} ${s}`).join(', ')}.`;
        return { q: `${story} At which levels is each effect significant (two-sided, normal sample size)?`, table: tLimits, parts: l.map((t) => ({ label: `t = ${show(t)}`, o: O, a: at(t), no: Object.fromEntries([0, 1, 2, 3].map((i) => [i, 'Compare t with all three limits in the table.'])), why: why(t) })), hint: 'Go through the table from top to bottom. Leave out a minus sign.' };
      }
      const yes = (t) => Math.abs(t) > +lim, both = (l) => l.some((x) => yes(x.t)) && l.some((x) => !yes(x.t)); let l;
      do l = kind === 'se' ? r.shuffle([1.2, 1.5, 1.8, 2.2, 2.4, 3, 3.5]).slice(0, 4).map((x) => { const s = r.pick([0.1, 0.2]), t = r.chance(0.3) ? -x : x; return { t, label: `Effect ${show(t * s)}, standard error ${s.toFixed(2)}` }; })
        : r.shuffle(kind === 'minus' ? [-0.71, -1.42, -1.79, -1.88, -2.05, -2.34, -2.66, -3.1] : [1.12, -1.42, 1.71, 1.83, 2.13, -2.34, 2.41, 2.77, 3.46, 0.64]).slice(0, 4).map((t) => ({ t, label: `t = ${show(t)}` })); while (!both(l));
      const calcT = (x) => (kind === 'se' ? `t = effect ÷ standard error = ${show(x.t)}. ` : '');
      return { q: `${story && `${story} `}You work with a <b>${L}%</b> level (two-sided) and a normal sample size. Use the table. Is the effect significant?`, table: tLimits, parts: l.map((x) => { const size = Math.abs(x.t).toFixed(2); return { label: x.label, o: ['Significant', 'Not significant'], a: yes(x.t) ? 0 : 1,
        no: yes(x.t) ? { 1: `You said "not significant". But the effect is ${size} times as big as its standard error (the noise), and more than ${lim} times is enough.` } : { 0: `You said "significant". But the effect is only ${size} times as big as its standard error (the noise). It must be more than ${lim} times as big.` },
        why: `${calcT(x)}${off(x.t)} is ${yes(x.t) ? 'above' : 'below'} ${lim}, the limit for the ${L}% level.${!yes(x.t) && L === 5 && Math.abs(x.t) > 1.65 ? ' It would only pass at the weaker 10% level (1.65).' : ''}${yes(x.t) && x.t < 0 ? ' The minus only shows the direction.' : ''}` }; }),
      hint: `${kind === 'se' ? 'First divide the effect by its standard error. ' : ''}Find the row for ${L}% in the table. Is t above the number in this row? Leave out a minus sign.` }; }, true),
    mc('4-type1', 'A firm concludes that a new ad works. In truth it does nothing. Which error is this?', 'Type I error', [
      ['Type II error', 'Type II is the opposite: the ad works, but you do not find it.'],
      ['Sampling frame error', 'A sampling frame is the list you pick people from. Here the problem is the conclusion after the test, not the list.'],
      ['Non-response error', 'Non-response is about people who do not answer the survey. Here the problem is the conclusion after the test.']],
      'A false alarm: you see an effect that is not there. The risk of this is alpha (often 5%).', 'Is it a false alarm or a missed effect?'),
    mc('4-type2', 'A new ad really works, but your small study finds p = 0.21. What happened?', 'A Type II error', [
      ['A Type I error', 'Type I is a false alarm: you say there is an effect, but there is none. Here it is the other way round. The ad works, and you did not see it.'],
      ['Straight-lining', 'Straight-lining is when a person clicks the same number everywhere. Here the answers can be fine, but the study is too small.'],
      ['A significant result', 'A result is significant when p is below 0.05. 0.21 is above it, so your study did not show the effect.']],
      'The effect is there, but you missed it. A bigger sample gives more power to find it.', 'The effect is there, but you did not find it.'),
    mc('4-power', 'What is statistical power?', 'The chance to find an effect that is there', [
      ['The chance to find an effect that is not there', 'Finding an effect that is not there is a false alarm (Type I error). Its risk is called alpha. You want this to be small, but you want a lot of power.'],
      ['The size of the effect in the whole population', 'How big an effect is in the population is called the effect size. Power is not a size. It is a chance.'],
      ['The number of people you need for the survey', 'This is the sample size. More people give you more power, but power itself is a chance, not a number of people.']],
      'A usual goal is 80%: if the effect is real, you find it in 8 of 10 studies. You can write it as 1 − beta, where beta is the risk to miss a real effect.', 'Power is a good thing. You want a lot of it.'),
    mc('4-morepower', 'How can you get more power?', 'Ask more people', [
      ['Use a stricter level, like 1%', 'A stricter level makes it <b>harder</b> to find an effect. So you lose power.'],
      ['Ask fewer people but faster', 'Fewer people means more noise and less power.'],
      ['Look for a smaller effect', 'A small effect hides in the noise. So it is <b>harder</b> to find, and you have less power.']],
      'With more people there is less noise, so a real effect is easier to see.', 'What makes the noise smaller?'),
    mc('4-big', 'With 50,000 answers you find p < 0.001 for a difference of 0.05 points on a 7-point scale. What is the best conclusion?', 'It is real, but too small to matter', [
      ['It is a very important difference', 'A small p does not mean a big effect. 0.05 of 7 points is almost nothing.'],
      ['It is only luck and not a real result', 'If nothing was going on, luck would give such a result in less than 1 of 1,000 samples. So luck is not a good explanation.'],
      ['The test is wrong, use fewer people', 'The test is fine. You just have to look at the size too.']],
      'With a huge sample even tiny differences are significant. Always look at the effect size too.', 'Ask two questions: is it real, and is it big?'),
    read('4-which', 'Which test fits?', (r) => {
      const O = ['t-test, two groups', 'Paired t-test', 'ANOVA', 'Chi-square'];
      const two = (g) => ({ 1: `The paired t-test is for the same people measured two times. ${g[0].toUpperCase() + g.slice(1)} are two groups with different people.`, 2: `ANOVA is made for three or more groups. Here you have only two: ${g}. For two groups the normal choice is the t-test.` });
      const names = (x) => `Chi-square is for two variables that are only names, like country and brand. ${x} is a number, so you compare means.`;
      const noMean = (x) => ({ 0: `A t-test compares two means. ${x}, so there is no mean to compare.`, 1: `The paired t-test compares two means from the same people. ${x}, so there is no mean to compare.`, 2: `ANOVA compares the means of three or more groups. ${x}, so there is no mean to compare.` });
      const all = r.shuffle([
        ['Mean satisfaction in Denmark and in Spain', 0, 'Two different groups and a mean: independent t-test.', { ...two('people in Denmark and people in Spain'), 3: names('Satisfaction') }],
        ['Mean trust in Denmark, Spain, Poland and Germany', 2, 'More than two groups and a mean: ANOVA.', { 0: 'This t-test can compare only two groups. Here you have four countries.', 1: 'The paired t-test is for the same people measured two times. Here you have four countries, and each one has other people.', 3: names('Trust') }],
        ['The same customers before and after a test ride', 1, 'The same people two times: paired t-test.', { 0: 'This t-test is for two groups with different people. Here the people are the same, and you ask them two times.', 2: 'This ANOVA compares groups with different people, normally three or more. It also works with two separate groups, but here the same customers are measured twice: before and after.', 3: names('What you measure before and after, for example trust,') }],
        ['Country (4 countries) and favourite brand (3 brands)', 3, 'Both variables are only names: chi-square.', noMean('Country and brand are only names')],
        ['Mean spending of members and non-members', 0, 'Two different groups and a mean: independent t-test.', { ...two('members and non-members'), 3: names('Spending') }],
        ['Gender and "yes or no, I would buy again"', 3, 'Both variables are only names: chi-square.', noMean('Gender and "yes or no" are only names')],
        ['Mean rating of three versions of an ad, each seen by other people', 2, 'Three groups and a mean: ANOVA.', { 0: 'This t-test can compare only two groups. Here you have three, one for each version of the ad.', 1: 'The paired t-test is for the same people measured two times. Here each version is seen by other people, and there are three versions.', 3: names('A rating') }],
        ['The same shops, sales in May and in June', 1, 'The same shops two times: paired t-test.', { 0: 'This t-test is for two different groups. Here the shops are the same, and you measure them two times.', 2: 'This ANOVA compares groups with different members, normally three or more. It also works with two separate groups, but here the same shops are measured twice: in May and in June.', 3: names('The amount of sales') }]]).slice(0, 4);
      return { q: 'Which test would you normally use here?', one: 'You have these data: <b>{x}</b>. Which test would you normally use?', parts: all.map(([label, a, why, no]) => ({ label, o: O, a, no, why })), hint: 'Ask: do you compare means or names? How many groups? Are they the same people?' }; }),
    mc('4-anova', 'An ANOVA with four countries gives p = 0.01. What do you know now?', 'At least one country is different', [
      ['All four countries are different', 'This says too much. Maybe only one country is different from the rest, and then you get a small p too.'],
      ['The first country is the highest', 'ANOVA does not tell you which country is higher. For that you look at the means and do a post hoc test (it compares the countries two by two).'],
      ['The four countries are the same', '"All the same" is the null hypothesis. p = 0.01 is below 0.05, so you reject it.']],
      'ANOVA only says that they are not all the same. Use a post hoc test (an extra test after the ANOVA) to find out which ones differ.', 'The null hypothesis of ANOVA is: all groups have the same mean. A small p says that this is not true. Does it also say which group differs?'),
    mc('4-onesided', 'When may you use a one-sided test?', 'When theory gives the direction before you see the data', [
      ['When the two-sided test did not give a small p-value', 'This is cheating. You may not change the test after you have seen the result.'],
      ['When there are more than three groups to compare', 'For three or more groups you need ANOVA. One-sided or two-sided is another question: do you expect one direction, like "higher"?'],
      ['When the sample is too small for any other test', 'A one-sided test does not repair a small sample. For that you need more people. The reason must be a direction that you expect from theory.']],
      'A one-sided test only looks in one direction ("higher"). You must have a good reason for it before you start.', 'One-sided means that you only look in one direction, for example "higher". When must you know this direction?'),
    read('4-ttable', 'Read a t-test table', (r) => {
      // [difference, p]: they fit together for 150 people in each country and a normal spread of the answers
      const OK = [[0.53, 0.004], [0.56, 0.002], [0.41, 0.012], [0.31, 0.031], [0.38, 0.017], [0.33, 0.024], [0.26, 0.018], [0.25, 0.026]], NOT = [[0.07, 0.61], [0.13, 0.37], [0.14, 0.29], [0.31, 0.07], [0.31, 0.084], [0.28, 0.11]];
      let a; do a = [0, 1, 2].map(() => r.int(0, 2)); while (a.every((x) => x === a[0])); // 0 Germany higher, 1 Poland higher, 2 not clear
      const good = r.shuffle(OK), bad = r.shuffle(NOT), nm = r.shuffle(['Trust', 'Price', 'Service']), c = a.map((x, i) => { const [d, p] = (x === 2 ? bad : good)[i], lo = r.step(4.1, 5.1, 0.01), up = x === 0 || (x === 2 && r.chance(0.5)); return [nm[i], up ? lo + d : lo, up ? lo : lo + d, p]; });
      const noFor = ([, g, p, pv]) => { const G = g > p; return pv >= 0.05
        ? { 0: `${G ? `In this sample Germany has the higher mean (${f2(g)} and ${f2(p)})` : `Germany has the lower mean here (${f2(g)} and ${f2(p)})`}, but you must look at p first.`, 1: `${G ? `Poland has the lower mean here (${f2(p)} and ${f2(g)})` : `In this sample Poland has the higher mean (${f2(p)} and ${f2(g)})`}, but you must look at p first.` }
        : { [G ? 1 : 0]: `You mixed up the two countries. Germany has ${f2(g)} and Poland has ${f2(p)}.`, 2: `The difference may look small to you (${f2(g)} and ${f2(p)}), but p decides if it is clear.` }; };
      const q = 'Solsikke Bikes compares German and Polish customers. The level is 5%.';
      return { q: `${q} What does each row say?`, one: `${q} What does the row <b>{x}</b> say?`, table: table(['', 'Germany (mean)', 'Poland (mean)', 'p-value'], c.map((x) => [x[0], f2(x[1]), f2(x[2]), f3(x[3])])),
        parts: c.map((x) => ({ label: x[0], o: ['Germany higher', 'Poland higher', 'No clear difference'], a: x[3] >= 0.05 ? 2 : x[1] > x[2] ? 0 : 1, no: noFor(x), why: x[3] >= 0.05 ? `p = ${f3(x[3])} is above 0.05. The difference of ${f2(Math.abs(x[1] - x[2]))} can be luck.` : `p = ${f3(x[3])} is below 0.05, and ${x[1] > x[2] ? 'Germany' : 'Poland'} has the higher mean.` })), hint: 'Look at p first. Only if p is below 0.05, look at which mean is higher.' }; }),
    order('4-steps', 'The steps of a test', 'Put the steps of a hypothesis test in the right order.', ['Write H0 and H1', 'Choose the level, for example 5%', 'Choose the right test', 'Calculate the test and the p-value', 'Compare p with the level', 'Say what it means for the firm'], 'The level is your rule, so you fix it first, before the test and before the result. Otherwise you could bend the rule to fit your wish. Then you calculate, compare, and say what it means.', 'First the two statements. Then the rule (the level), then the tool (the test). Only after that comes the result.', [
      [0, 1, 'You chose the level before you wrote H0 and H1. First you must know what you test. Then you say how strict you are.'],
      [1, 2, 'You chose the test before the level. In this course you fix the level first, together with the hypotheses. Then you pick the test that fits the data.'],
      [2, 3, 'You calculated before you chose the test. The test tells you which formula to use, so choose it first.'],
      [3, 4, 'You compared p with the level before you calculated p. Calculate first. Then you have a number to compare.'],
      [4, 5, 'You said what it means for the firm before you compared p with the level. First you must know if the result is significant.']]),
    // extra: 1 = not in the mock exam, until the slides show that the course uses this output
    Object.assign(read('4-spss', 'Read a t-test from SPSS', (r) => {
      const [n1, n2, m1, m2, s1, s2, F, pF, t1, df1, p1, t2, df2, p2, d] = r.pick(SPSS), pt = (p) => (p < 0.001 ? '&lt;0.001' : f3(p)), say = (p) => (p < 0.001 ? 'p &lt; 0.001' : `p = ${f3(p)}`);
      const two = pF < 0.05, p = two ? p2 : p1, sig = p < 0.05, line = two ? 'second' : 'first', slip = (p1 < 0.05) !== (p2 < 0.05) ? ` You read the wrong line: Levene's test sends you to the ${line} one.` : '', high = m1 > m2 ? 0 : 1, L = ['Germany', 'Poland'];
      const luck = (i) => `${i === high ? `The mean of ${L[i]} is higher in this sample, but` : `The mean of ${L[i]} is lower in this sample. Also`} look at p before you compare the means.${slip}`;
      return { q: 'You compare the <b>satisfaction</b> of customers in Germany and Poland. This is the SPSS output. The level is 5%.', one: 'You compare the satisfaction of customers in Germany and Poland (5% level). <b>{x}</b>',
        table: `<div class="imasp"><b>Group Statistics</b>${table(['Country', 'N', 'Mean', 'Std. Deviation'], [['Germany', n1, f2(m1), f2(s1)], ['Poland', n2, f2(m2), f2(s2)]])}<b>Independent Samples Test</b>${table(['', 'Levene F', 'Levene Sig.', 't', 'df', 'Sig. (2-tailed)', 'Mean Diff.'], [['Equal variances assumed', f3(F), pt(pF), f3(t1), df1, pt(p1), f3(d)], ['Equal variances not assumed', '', '', f3(t2), f3(df2), pt(p2), f3(d)]])}</div>`,
        parts: [{ label: 'Which line do you read?', o: ['Equal variances assumed', 'Equal variances not assumed'], a: two ? 1 : 0, no: { [two ? 0 : 1]: `Look at the Sig. of Levene's test first. ${two ? 'It is below 0.05, so the spread is not equal.' : 'It is not below 0.05, so nothing speaks against an equal spread.'}` },
          why: two ? `Levene's test is significant (${say(pF)}). So the answers spread differently in the two countries, and you read the second line.` : `Levene's test is not significant (${say(pF)}). So you may read the first line.` },
        { label: 'What do you report about satisfaction?', o: ['Germany higher', 'Poland higher', 'No clear difference'], a: sig ? high : 2,
          no: sig ? { [1 - high]: `The difference is significant, but look at the means again.`, 2: `For a clear difference, p must be <b>below</b> 0.05. Here it is.${slip}` } : { 0: luck(0), 1: luck(1) },
          why: sig ? `In the ${line} line you have ${say(p)}, so the difference is significant. Then look at the means: ${f2(m1)} in Germany and ${f2(m2)} in Poland.` : `In the ${line} line you have ${say(p)}. This is not below 0.05, so the difference can be luck.` }],
        hint: "Read Levene's test first. It tells you which line counts. Then read p in this line, and the means last." }; }), { extra: 1 }),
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
