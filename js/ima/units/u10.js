// Unit 10: check the structural model
import { mc, mcg, cal, read, order, table, f3, runSteps } from '../kit.js';
import { tLimits } from '../lookup.js';
import { pathModel } from '../figs.js';

// p-value (two-sided) of a t-value in a big sample
const pOf = (t) => { const z = Math.abs(t), k = 1 / (1 + 0.2316419 * z); return 2 * 0.3989422804 * Math.exp(-z * z / 2) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429)))); };
// n answers out of 0 ... k - 1, drawn freely, but never all the same. So nobody can guess the last line of a table
const mixed = (r, n, k) => { let a; do a = Array.from({ length: n }, () => r.int(0, k - 1)); while (new Set(a).size < 2); return a; };
const m1 = (x) => String(x).replace('-', '−');
const f2lv = (v) => (v < 0.02 ? 0 : v < 0.15 ? 1 : v < 0.35 ? 2 : 3);
// draws new numbers until all typical mistakes and half-way results are different, so that the student always gets the fitting text
const apart = (m) => {
  const far = (a, b, k) => Math.abs(a - b) > Math.max(1.7 * 10 ** -k, 0.004 * Math.max(Math.abs(a), Math.abs(b))), half = runSteps(m.steps).slice(0, -1);
  return m.mist.every(([a], i) => m.mist.slice(i + 1).every(([b]) => far(a, b, Math.max(m.dp, 2))) && half.every((s) => far(a, s.v, 3)));
};
const clean = (make) => (r, k) => { let m; for (let i = 0; i < 80; i++) { m = make(r, k); if (apart(m)) break; } return m; };
// why a wrong name for the f² value v of predictor x is wrong
const f2No = (x, v) => {
  const a = f2lv(v), s = f3(v), zeros = a === 0 ? ' Look at the zeros after the point.' : '', no = {
    0: `"No effect" is only for an f² below 0.02. ${x} has ${s}, which is more.`,
    1: a === 0 ? `"Small" starts at 0.02. ${x} has only ${s}.${zeros}` : `"Small" ends at 0.15. ${x} has ${s}, which is more.`,
    2: a < 2 ? `"Medium" starts at 0.15. ${x} has only ${s}.${zeros}` : `"Medium" ends at 0.35. ${x} has ${s}, which is more.`,
    3: `"Large" starts at 0.35. ${x} has only ${s}.${zeros}` };
  delete no[a]; return no;
};

export default {
  n: 10, id: 'structural', title: 'Check the structural model', blurb: 'Now the arrows: paths, R², effect size f² and how well the model predicts.',
  lesson: [
    { t: 'The order of the checks', c: '10-order', h: `
      <p>Your questions measure well. Now you may look at the arrows. Go in this order:</p>
      <ol><li><b>Overlap</b> of the predictors (VIF)</li><li><b>Paths</b>: significant? how big?</li><li><b>R²</b>: how much is explained?</li><li><b>f²</b>: how much does each predictor add?</li><li><b>Prediction</b>: does it work for new people? (PLSpredict)</li><li>Compare with <b>other models</b>, if you have any</li></ol>
      <p>For the VIF you know the limits: below 3 is fine, from 3 but below 5 you must be careful, and 5 or more is a real problem. Check it first: if two predictors say almost the same, the model cannot tell them apart. Then the paths can be wrong, even plus in place of minus.</p>` },
    { t: 'Path coefficients', c: '10-path', h: `
      <p>A <b>path coefficient</b> is like a beta in regression. It normally lies between −1 and +1. Close to 0 = weak.</p>
      <p>0.45 means: when quality goes up by <b>one standard deviation</b>, satisfaction goes up by 0.45 standard deviations, and the other predictors stay the same.</p>
      <p>With bootstrapping you check if it is significant (t above 1.96, p below 0.05, or zero not in the interval).</p>
      <p>Quality can change loyalty in two ways. The <b>direct effect</b> is the arrow from quality straight to loyalty. The <b>indirect effect</b> is the way through satisfaction.</p>
      ${pathModel({ q: [68, 185, 'Quality'], s: [210, 42, 'Satisfaction|R² = 0.20'], l: [352, 185, 'Loyalty|R² = 0.42'] }, [['q', 's', '0.45'], ['s', 'l', '0.60'], ['q', 'l', '0.10']], { w: 420, h: 228, rx: 64, ry: 36, cap: 'On the arrows: the paths. In the circles: R², see the next step.' })}
      <div class="imaex"><b>Total effect</b> = direct effect + indirect effects. Quality → satisfaction (0.45), satisfaction → loyalty (0.60) and quality → loyalty (0.10). Indirect: 0.45 × 0.60 = 0.27. Total: 0.10 + 0.27 = 0.37.<br>If the direct effect was −0.10, the total would be −0.10 + 0.27 = 0.17.<br>Why multiply? Quality goes up by 1, so satisfaction goes up by 0.45. Loyalty gets 0.60 of these 0.45, and 0.60 of 0.45 is 0.27.</div>` },
    { t: 'R²: how much is explained', c: '10-r2lv', h: `
      <p>R² tells how much of an endogenous construct (one that arrows point at) the model explains. Rough guide:</p>
      <div class="imatw"><table class="data imat"><tr><th>R²</th><th>Name</th></tr><tr><td>0.75</td><td>substantial (strong)</td></tr><tr><td>0.50</td><td>moderate (medium)</td></tr><tr><td>0.25</td><td>weak</td></tr></table></div>
      <p>These are rough marks, not hard limits. A value close to a mark gets its name: 0.54 is moderate. For a value in the middle, like 0.38, write "between weak and moderate".</p>
      <p>It also depends on the topic. For share prices, 0.10 can be good. For feelings of customers, 0.90 is suspicious: the model probably fits your sample <b>too</b> well. It has also learned the luck in this one sample. This is called <b>overfit</b>.</p>` },
    { t: 'f²: how much does one predictor add?', c: '10-f2lv', h: `
      <p>Take one predictor out of the model and look how much R² falls. This gives the effect size:</p>
      <p><b>f² = (R² with − R² without) ÷ (1 − R² with)</b></p>
      <p>Why divide? 1 − R² is the part that the full model still does <b>not</b> explain. So f² compares what the predictor adds with what is still open.</p>
      <div class="imatw"><table class="data imat"><tr><th>f²</th><th>Effect</th></tr><tr><td>below 0.02</td><td>no effect</td></tr><tr><td>from 0.02, but below 0.15</td><td>small</td></tr><tr><td>from 0.15, but below 0.35</td><td>medium</td></tr><tr><td>0.35 or more</td><td>large</td></tr></table></div>
      <div class="imaex">With trust: R² = 0.60. Without trust: R² = 0.52.<br>(0.60 − 0.52) ÷ (1 − 0.60) = 0.08 ÷ 0.40 = 0.20. A medium effect.</div>
      <p>Always look at p <b>and</b> f². In a very big sample, even a tiny effect can be significant. If p is below 0.05 but f² is below 0.02, the effect is real, but too small to matter much. With f² of 0.15 or more it is real and important. In between it is real but small: say so, and ask if it is worth the money.</p>` },
    { t: 'Does it work for new people? PLSpredict', c: '10-q2', h: `
      <p>R² only tells how well the model explains the people you <b>already</b> have. <b>PLSpredict</b> tests new people. It splits the data into parts (normally <b>10</b>), builds the model on 9 of them and predicts the last one. Then it takes turns, until every part was predicted once. One part is called a <b>fold</b>.</p>
      <p>Read it in two steps, for the questions of your main outcome:</p>
      <ol><li><b>Q²predict above 0?</b> If not, the model is not better than just guessing the mean. Then you stop: it has no power to predict. Look at every question, because each one has its own Q²predict.</li>
      <li>Compare the error of PLS-SEM with the error of a simple linear model (<b>LM</b>, a normal regression without constructs). The error is given as <b>RMSE</b> (root mean squared error): about how far the predicted answers are from the real ones. Lower is better.</li></ol>
      <div class="imatw"><table class="data imat"><tr><th>PLS-SEM has the lower error for</th><th>Power to predict</th></tr><tr><td>all questions</td><td>high</td></tr><tr><td>half or more</td><td>medium</td></tr><tr><td>at least one, but fewer than half</td><td>low</td></tr><tr><td>none</td><td>none</td></tr></table></div>
      <p>RMSE squares the errors, so a few very big errors count a lot. Look at a bar chart of the errors. If most are small and a few are very big on one side (a long tail), use <b>MAE</b> (mean absolute error) in its place. It is the plain average size of the errors.</p>` },
    { t: 'Old checks and comparing models', c: '10-bic', h: `
      <ul><li><b>BIC</b> (Bayesian information criterion) is one number for a whole model. When you compare several models for the same outcome, take the one with the <b>lowest</b> BIC. It likes models that explain a lot with few arrows. With minus signs, −50 is lower than −30.</li>
      <li><b>Q² from blindfolding</b>: an older check. Above 0 was good. The newer books use PLSpredict in its place. You still see it in older articles.</li>
      <li><b>SRMR</b>: a fit number from CB-SEM. It shows how far the model is from the real correlations. Below 0.08 is called good there. For PLS-SEM its use is debated.</li>
      <li><b>GoF</b> (goodness of fit): an old index that should give one grade for the whole model. Do not use it. Studies showed that it cannot tell good models from bad ones.</li></ul>` },
  ],
  items: [
    mcg('10-path', 'What a path means', (r) => {
      const v = r.step(0.27, 0.59, 0.01);
      return { q: `The path from quality to satisfaction is <b>${v}</b> and significant. What does it mean?`, right: `One standard deviation more quality goes with ${v} standard deviations more satisfaction`, wrong: [[`Quality explains exactly ${Math.round(v * 100)}% of the differences in satisfaction between the customers`, 'You read the path as a share. The explained share is R². A path says how much satisfaction changes when quality goes up.'], [`One more satisfied customer goes with ${v} more quality points in the survey of the firm`, 'You turned the arrow around: it goes from quality to satisfaction. And a path counts in standard deviations, not in customers or points.'], [`The chance that quality has an effect on satisfaction is ${Math.round(v * 100)}% in this sample`, `A path is not a chance, so ${v} does not mean ${Math.round(v * 100)}%. It says how much satisfaction changes when quality goes up by one standard deviation.`]], why: 'A path coefficient is standardized, like a beta in regression. The other predictors stay the same.', hint: 'Paths are standardized. Think in standard deviations.' }; }),
    read('10-sig', 'Which arrows are significant?', (r) => {
      // 1 to 3 arrows are significant. All standard errors are about the same, as in one sample. Only a longer waiting time has a minus
      const n = r.shuffle(['Quality → Satisfaction', 'Waiting time → Satisfaction', 'Satisfaction → Loyalty', 'Trust → Loyalty']), k = r.int(1, 3), se = r.step(0.045, 0.065, 0.001), ci = (b, t) => [b, t, b - 1.96 * Math.abs(b) / t, b + 1.96 * Math.abs(b) / t];
      const rows = n.map((x, i) => { const t = i < k ? (r.chance(0.4) ? r.step(2.02, 2.6, 0.01) : r.step(2.7, 6.5, 0.01)) : r.chance(0.5) ? r.step(1.68, 1.92, 0.01) : r.step(0.7, 1.6, 0.01); return [x, ...ci((x[0] === 'W' ? -1 : 1) * t * se * r.step(0.9, 1.15, 0.01), t)]; });
      r.shuffle(rows).forEach((x, i) => { n[i] = x.shift(); rows[i] = x; });
      return { q: 'The level is 5% (two-sided). Judge each hypothesis "there is an effect".', table: table(['Arrow', 'Path', 't-value', '95% interval'], rows.map((x, i) => [n[i], f3(x[0]), x[1].toFixed(2), `[${f3(x[2])}; ${f3(x[3])}]`])) + tLimits, parts: rows.map((x, i) => ({ label: n[i], o: ['Significant', 'Not significant'], a: x[1] > 1.96 ? 0 : 1,
        no: x[1] > 1.96 ? { 1: x[0] < 0 ? 'Maybe the minus sign confused you. It only shows the direction: when one goes up, the other goes down.' : '"Not significant" would need a t-value below 1.96 and zero inside the interval. Here neither of the two is true.' }
          : { 0: x[1] > 1.65 ? `You may have used 1.65, but this is the limit for the 10% level. Here the level is 5%, so t must be above 1.96.` : 'For a significant path, t must be above 1.96 and zero must be outside of the interval.' }, why: x[1] > 1.96 ? `t = ${x[1].toFixed(2)} is above 1.96, and zero is not in the interval.${x[0] < 0 ? ' The effect is negative, but this is still a real effect.' : ''}` : `t = ${x[1].toFixed(2)} is below 1.96, and zero is in the interval.` })), hint: 't above 1.96, and no zero in the interval. A minus sign is no problem.' }; }),
    cal('10-total', 'Total effect', clean((r, k) => {
      const a = r.step(0.25, 0.6, 0.05), b = r.step(0.3, 0.7, 0.05), neg = r.chance(0.33) && a * b > 0.13, c = neg ? -r.step(0.05, a * b > 0.23 ? 0.2 : 0.1, 0.05) : r.step(0.05, 0.3, 0.05), C = neg ? `(${m1(c)})` : c;
      if (k) { const d = r.step(0.2, 0.5, 0.05), e = r.step(0.2, 0.5, 0.05), g = Math.abs(c); return { q: `Quality → satisfaction: <b>${a}</b>, satisfaction → loyalty: <b>${b}</b><br>Quality → trust: <b>${d}</b>, trust → loyalty: <b>${e}</b><br>Quality → loyalty: <b>${g}</b><br>Here are <b>two</b> ways through the middle. What is the <b>total effect</b> of quality on loyalty?`, label: 'Total effect', dp: 3,
        sheet: [[['Quality → satisfaction', a], ['Satisfaction → loyalty', b], ['Quality → trust', d], ['Trust → loyalty', e], ['Quality → loyalty', g]], ['=B1*B2', '=B3*B4', '=B5+{1}+{2}']], steps: [{ t: 'Find the way through satisfaction: multiply its two paths', n: 'way through satisfaction', x: `${a} * ${b}` }, { t: 'Find the way through trust: multiply its two paths', n: 'way through trust', x: `${d} * ${e}` }, { t: 'Add both ways and the direct effect', n: 'total effect', x: `${g} + {1} + {2}` }],
        verdict: (v, t) => `When quality goes up by one standard deviation, loyalty goes up by ${t} standard deviations, over all three ways together.`,
        mist: [[a * b + g, 'You forgot the way through trust. Every way counts.'], [d * e + g, 'You forgot the way through satisfaction. Every way counts.'], [a * b + d * e, `This is the total <b>indirect</b> effect. Add the direct effect ${g} too.`], [a + b + d + e + g, 'You added all five. Along one way you multiply. Only the finished ways are added.']],
        hints: ['Along one way you multiply. Between the ways you add. How many ways are there?', `Way 1: ${a} × ${b}. Way 2: ${d} × ${e}. Direct: ${g}.`] }; }
      return { q: `Quality → satisfaction: <b>${a}</b><br>Satisfaction → loyalty: <b>${b}</b><br>Quality → loyalty: <b>${m1(c)}</b><br>What is the <b>total effect</b> of quality on loyalty?`, label: 'Total effect', dp: 3, sheet: [[['Quality → satisfaction', a], ['Satisfaction → loyalty', b], ['Quality → loyalty', c]], ['=B1*B2', '=B3+{1}']], steps: [{ t: 'Find the indirect effect: multiply the two paths on the way', x: `${a} * ${b}` }, { t: neg ? 'Add the direct effect. It is a minus number, so the total gets smaller' : 'Add the direct effect', x: `${c} + {1}` }],
        verdict: (v, t) => `When quality goes up by one standard deviation, loyalty goes up by ${t} standard deviations, over both ways together.`,
        mist: [...(neg ? [[a * b - c, `You left out the minus of the direct effect. Add it with its sign: ${a} × ${b} + ${C}.`]] : []), [a + b + c, `You added all three. The two paths on the way must be <b>multiplied</b>: ${a} × ${b}. Then add ${C}.`], [a * b * c, `You multiplied all three. Multiply only the two paths on the way: ${a} × ${b}. Then <b>add</b> the direct effect ${C}.`], [c, `This is only the direct effect. Add the way through satisfaction to it: ${a} × ${b}.`],
          [a + b, `You added the two paths on the way, and you left out the direct effect. Multiply them: ${a} × ${b}. Then add ${C}.`], [(a + b) * c, `You mixed up plus and times. Multiply the two paths on the way: ${a} × ${b}. Then <b>add</b> the direct effect ${C}.`]],
        hints: ['There are two ways from quality to loyalty: direct, and through satisfaction. Count both.', `Direct way: ${m1(c)}. Way through satisfaction: ${a} and then ${b}. Multiply these two, because loyalty only gets a part (${b}) of the change in satisfaction (${a}).`] }; }), { tasks: 1 }),
    mcg('10-r2lv', 'Name the size of R²', (r) => {
      const [v, k] = r.pick([[r.step(0.76, 0.81, 0.01), 0], [r.step(0.51, 0.56, 0.01), 1], [r.step(0.26, 0.31, 0.01), 2]]), N = ['Substantial', 'Moderate', 'Weak'], L = ['0.75', '0.50', '0.25'];
      return { q: `Loyalty has <b>R² = ${v}</b>. What do you call this, with the general guide for PLS-SEM?`, right: N[k], wrong: [...N.map((x, i) => [x, i < k ? `"${x}" is for values around ${L[i]} or more. ${v} is much lower.` : `"${x}" is for values around ${L[i]}. ${v} is much higher.`]).filter((_, i) => i !== k), ['Not significant', 'R² shows how much of loyalty the model explains. If something is significant, you see it in a p-value, not in the size of R².']], why: `${v} is a bit above ${L[k]}. The guide is 0.75 substantial, 0.50 moderate, 0.25 weak. These are rough marks, and it always depends on the topic.`, hint: 'The guide has three marks: 0.75, 0.50 and 0.25. Which one is closest?' }; }),
    mc('10-overfit', 'A model on the feelings of customers has R² = 0.94. What should you think?', 'It may fit this sample too well', [
      ['It is a perfect model for all firms', 'People are hard to predict, so 0.94 is a warning here, not a success. And one sample cannot show that the model is right for all firms.'],
      ['The sample must have been too big', 'A big sample does not make R² this high. It is the other way: a model fits its own sample too well more often when the sample is small.'],
      ['The paths cannot be significant now', 'R² does not decide if a path is significant. You see this in the t-value and the p-value. A very high R² is a warning about something else.']],
      'People are hard to predict. With 0.94 the model may copy the noise of this sample (overfit), or two constructs may be the same thing.', 'Are feelings so easy to explain?'),
    cal('10-f2', 'Effect size f²', clean((r, k) => {
      const R = r.step(0.45, 0.7, 0.01), d = r.pick([0.01, 0.03, 0.05, 0.08, 0.1, 0.13, 0.18]), W = +(R - d).toFixed(2);
      if (k) { const f = r.pick([0.05, 0.08, 0.12, 0.16, 0.2, 0.25, 0.3]); return { q: `R² of loyalty is <b>${R}</b> with trust in the model. Trust has <b>f² = ${f}</b>. What is R² <b>without</b> trust?`, label: 'R² without trust', dp: 3, sheet: [[['R² with trust', R], ['f² of trust', f]], ['=1-B1', '=B2*{1}', '=B1-{2}']], steps: [{ t: 'Find the part that the full model does not explain', n: 'unexplained part', x: `1 - ${R}` }, { t: 'Multiply it by f². This is how much R² falls', n: 'fall in R²', x: `${f} * {1}` }, { t: 'Take this away from R²', n: 'R² without trust', x: `${R} - {2}` }],
        verdict: (v, t) => `Without trust the model explains ${t} in place of ${R}. So trust adds ${f3(R - v)}.`, limits: [0, R, `Without trust R² cannot be higher than ${R}.`],
        mist: [[R - f, `You took f² away from R². But f² is not the fall itself. The fall is f² × (1 − ${R}).`], [R + f * (1 - R), 'You added the fall. Without trust the model explains <b>less</b>.'], [R - f * R, `You multiplied f² by R². It belongs to the part that is <b>not</b> explained: 1 − ${R}.`]],
        hints: ['f² = fall of R² ÷ (1 − R² with trust). You know f² and R² with trust. So first find the fall.', `R² with trust = ${R}. f² = ${f}. Fall = ${f} × (1 − ${R}).`] }; }
      return { q: `R² of loyalty is <b>${R}</b> with trust in the model and <b>${W}</b> without trust. What is the f² of trust?`, label: 'f²', dp: 3, sheet: [[['R² with trust', R], ['R² without trust', W]], ['=B1-B2', '=1-B1', '={1}/{2}']], steps: [{ t: 'Find how much R² falls', x: `${R} - ${W}` }, { t: 'Find the part that the full model does not explain', x: `1 - ${R}` }, { t: 'Divide step 1 by step 2', x: '{1} / {2}' }],
        verdict: (v, t) => `${t} ${['is below 0.02, so trust has <b>no effect</b> worth talking about', 'is at least 0.02 but below 0.15, so trust has a <b>small</b> effect', 'is at least 0.15 but below 0.35, so trust has a <b>medium</b> effect', 'is 0.35 or more, so trust has a <b>large</b> effect'][f2lv(+t)]}.`,
        limits: [0, 1e9, 'R² is higher with trust than without it, so f² cannot be negative here.'],
        mist: [[d / (1 - W), `You used the R² <b>without</b> trust at the bottom. Use the R² <b>with</b> trust: 1 − ${R}.`], [d / R, `You divided by R². At the bottom you need the part that is <b>not</b> explained: 1 − ${R}.`], [(1 - R) / d, `You turned the fraction around. The change in R² (${R} − ${W}) goes on top, and 1 − ${R} goes at the bottom.`],
          [d / W, `You divided by the R² without trust. At the bottom you need 1 minus the R² <b>with</b> trust: 1 − ${R}.`], [d * (1 - R), `You multiplied. You must divide the change in R² (${R} − ${W}) by 1 − ${R}.`]],
        hints: ['f² shows how much one predictor adds. So you compare R² with and without it.', `R² with trust = ${R}. R² without trust = ${W}. Formula: (with − without) ÷ (1 − with).`] }; }), { tasks: 1 }),
    read('10-f2lv', 'Name the size of f²', (r) => {
      const n = r.shuffle(['Quality', 'Trust', 'Price', 'Service']), v = mixed(r, 4, 4).map((k) => (r.chance(0.4) ? r.pick([[0.016, 0.018], [0.022, 0.024, 0.138, 0.146], [0.153, 0.158, 0.336, 0.342], [0.356, 0.361]][k]) : r.step(...[[0.001, 0.015], [0.026, 0.13], [0.16, 0.33], [0.365, 0.52]][k], 0.001)));
      return { q: 'How strong is the effect of each predictor on loyalty?', one: 'A predictor and its f²: <b>{x}</b>. How strong is its effect on loyalty?', table: table(['Predictor', 'f²'], n.map((x, i) => [x, f3(v[i])])), parts: n.map((x, i) => ({ label: `${x} (${f3(v[i])})`, o: ['No effect', 'Small', 'Medium', 'Large'], a: f2lv(v[i]), no: f2No(x, v[i]), why: ['Below 0.02 you say that there is no effect.', 'From 0.02 up to 0.15 the effect is small.', 'From 0.15 up to 0.35 the effect is medium.', 'From 0.35 the effect is large.'][f2lv(v[i])] })), hint: 'Below 0.02 is no effect. Small starts at 0.02, medium at 0.15 and large at 0.35.' }; }),
    mc('10-r2vsq2', 'What does R² <b>not</b> tell you?', 'How well the model works for new people', [
      ['How much of an outcome the model explains', 'This is exactly what R² <b>does</b> tell you. The question asks what it does <b>not</b> tell you.'],
      ['How strong the model is for your own sample', 'R² <b>does</b> tell you this, because it looks at your own sample. The question asks what it does <b>not</b> tell you.'],
      ['How much is left that the model cannot explain', 'R² <b>does</b> tell you this: it is 1 − R². The question asks what it does <b>not</b> tell you.']],
      'R² uses the same people for building and checking. For new people you need PLSpredict.', 'Which people does R² look at?'),
    mc('10-q2', 'What does Q²predict above 0 mean?', 'The model beats just guessing the mean', [
      ['The model has a strong power to predict', 'Too early. Above 0 is only the first step. To say how strong the power is, you must also compare the errors with the linear model (LM).'],
      ['The model explains more than half of Y', 'This would be an R² above 0.50. Q²predict is about predicting new people, not about explaining your own sample.'],
      ['The model has no overlap of predictors', 'You check overlap with the VIF. Q²predict is about how well the model predicts new people.']],
      'It is only the first step: better than the simplest guess. Then compare the errors with the linear model.', 'What is the simplest guess you can make for a new person?'),
    read('10-plspredict', 'Read a PLSpredict table', (r) => {
      const n = r.pick([3, 4]), pass = r.chance(0.75), k = r.int(0, pass ? n : n - 1), better = r.shuffle(Array.from({ length: n }, (_, i) => i < k));
      const rows = better.map((b, i) => { const lm = r.step(1.05, 1.6, 0.001), d = r.step(0.01, 0.06, 0.001); return [`Loyalty ${i + 1}`, f3(pass ? r.step(0.12, 0.38, 0.001) : -r.step(0.01, 0.09, 0.001)), f3(b ? lm - d : lm + d), f3(lm)]; });
      const lv = !pass || k === 0 ? 0 : k === n ? 3 : k * 2 >= n ? 2 : 1;
      return { q: 'The outcome is loyalty. The errors are not strongly uneven, so you use RMSE.', table: table(['Question', 'Q²predict', 'RMSE PLS-SEM', 'RMSE LM'], rows), parts: [{ label: 'Is the first step passed (better than guessing the mean)?', o: ['Yes', 'No'], a: pass ? 0 : 1, no: pass ? { 1: 'Look at the column Q²predict. A value above 0 means that the model is better than guessing the mean.' } : { 0: 'Look at the signs in the column Q²predict. All values are below 0, so the model is worse than guessing the mean.' }, why: pass ? 'All Q²predict values are above 0, so the first step is passed.' : 'All Q²predict values are below 0. The model is worse than just guessing the mean, so the first step is not passed. The model has no power to predict.' }, { label: 'For how many questions does PLS-SEM have the lower error?', o: Array.from({ length: n + 1 }, (_, i) => String(i)), a: k,
        no: Object.fromEntries(Array.from({ length: n + 1 }, (_, j) => j).filter((j) => j !== k).map((j) => [j, j === n - k ? `You may have turned it around and counted the rows where PLS-SEM has the <b>higher</b> error. Count the rows where its number is smaller.` : `You chose ${j}, but this is too ${j > k ? 'many' : 'few'}. Count the rows where the number of PLS-SEM is smaller than the number of LM.`])),
        why: `Compare the two RMSE columns row by row. PLS-SEM is lower in ${k} of ${n}.` }, { label: 'How strong is the power to predict?', o: ['None', 'Low', 'Medium', 'High'], a: lv,
        no: pass ? Object.fromEntries(['"None" is only right when PLS-SEM has the lower error for no question at all, or when the first step is not passed.', '"Low" means that PLS-SEM has the lower error for a few questions, at least one but less than half.', '"Medium" means that PLS-SEM has the lower error for half or most of the questions, but not for all.', '"High" is only right when PLS-SEM has the lower error for all questions.'].map((t, j) => [j, t]).filter(([j]) => j !== lv)) : Object.fromEntries([1, 2, 3].map((j) => [j, 'You counted the errors, but look at Q²predict first. All values are below 0, so the model is worse than guessing the mean. Then the count does not matter any more.'])),
        why: pass ? `Lower error in ${k} of ${n}: ${['none', 'only a few, so low', 'most or half, so medium', 'all, so high'][lv]}.` : 'All Q²predict values are below 0. The first step is not passed, so the model has no power to predict, no matter how the errors look.' }],
        hint: 'First look at Q²predict: if it is not above 0, there is no power to predict. If it is, count the lower errors: all = high, half or more = medium, fewer than half = low, none = none.' }; }),
    mc('10-mae', 'You look at the errors of your predictions. Most are small, but a few are very big, all on one side. Which error do you compare with the linear model?', 'MAE', [
      ['RMSE', 'RMSE squares the errors. So the few very big ones count too much here.'],
      ['Q²predict', 'Q²predict is step 1: is the model better than guessing the mean? The size of the errors comes in step 2.'],
      ['BIC', 'BIC compares different models for the same outcome. It is not an error of a prediction.']],
      'MAE is the plain average size of the errors, so a few very big ones do not count extra.', 'One of the two errors squares the numbers. What does this do to a very big error?'),
    mc('10-folds', 'PLSpredict works with k = 10 folds. What happens?', 'Each tenth is predicted by a model from the other nine', [
      ['The model is run on ten new samples from other countries', 'No new data is collected. The ten folds are ten parts of the data that you already have.'],
      ['The ten best questions are picked and the rest is deleted', 'No question is deleted. The folds are ten groups of <b>people</b>, not ten questions.'],
      ['The ten people with the highest error are taken out of it', 'Nobody is taken out for good. Each tenth waits outside only once, so that the model can predict it.']],
      'So every person is predicted once by a model that has never seen this person.', 'A fold is one part of the data.'),
    mc('10-bic', 'Three models explain the same outcome. Their BIC values are −210, −185 and −198. Which one do you choose?', 'The one with −210', [['The one with −185', '−185 is the highest of the three. With a minus sign, the number that is further from zero is lower. For BIC the lowest is best.'], ['The one with −198', '−198 is in the middle. −210 is further below zero, so it is lower. For BIC you take the lowest.'], ['BIC cannot be negative', 'BIC can be negative, and this is no mistake. The rule stays the same: the lowest number wins.']],
      'Lowest BIC wins. −210 is lower than −198 and −185.', 'Lowest wins. Watch out for the minus signs.'),
    mc('10-vifstruct', 'Why do you check the VIF before you read the paths?', 'Strong overlap can make the paths wrong', [
      ['A high VIF makes the R² fall to zero', 'R² can still be high. The single paths are the problem.'],
      ['A high VIF means the people lied to you', 'The VIF cannot see if people told the truth. It only says that some predictors are too much alike.'],
      ['The VIF is needed to calculate the AVE', 'You calculate the AVE from the loadings, without any VIF. The VIF shows how much the predictors overlap.']],
      'If two predictors overlap, the model cannot tell them apart. A path can even get the wrong sign.', 'What happens when two predictors tell the same story?'),
    mc('10-gof', 'A student wants to report the GoF index for a PLS-SEM model. What do you say?', 'Do not use it, it cannot spot bad models', [
      ['Use it, but only if it is above 0.36', 'You may see 0.36 as a limit in old articles. But a bad model can also get a high GoF, so no limit makes it useful.'],
      ['Use it in place of the R² and the f²', 'It is the other way: you use R² and f², and you leave out the GoF.'],
      ['Use it, because every article has to', 'No article has to use it. Good articles leave it out, because it does not find bad models.']],
      'The authors of the PLS-SEM book advise against it. Use R², f² and PLSpredict.', 'It is an old index. Can it tell a good model from a bad one?'),
    read('10-both', 'Significant and relevant?', (r) => {
      const n = r.shuffle(['Quality', 'Price', 'Trust']), P = (v) => (v >= 0.0005 ? f3(v) : '<0.001');
      // p and f² are worked out from the path b, its overlap with the others (1 - tol), the 2,400 people and R² = 0.60. So the numbers fit together
      const one = (k) => { for (;;) { const b = k ? r.step(0.012, 0.13, 0.001) : r.step(0.27, 0.4, 0.001), f = b * b * r.pick([0.9, 0.75, 0.6, 0.45, 0.35]) / 0.4, p = pOf(Math.sqrt(f * 2396)); if (k === 0 ? f > 0.152 && f < 0.34 : k === 1 ? p < 0.045 && f < 0.0185 : p > 0.058 && p < 0.6) return [b, p, f, k]; } };
      const rows = mixed(r, 3, 3).map(one);
      return { q: 'The sample has 2,400 people and the level is 5%. Here "important" means f² of 0.15 or more, and "tiny" means f² below 0.02. What do you tell the manager?', table: table(['Predictor of loyalty', 'Path', 'p-value', 'f²'], rows.map((x, i) => [n[i], f3(x[0]), P(x[1]), f3(x[2])])), parts: rows.map((x, i) => ({ label: n[i], o: ['Real and important', 'Real but tiny', 'Not shown'], a: x[3],
        no: [{ 1: `The effect is not tiny. Its f² is ${f3(x[2])}, and tiny means below 0.02.`, 2: `"Not shown" is for a p above 0.05. Here p is ${P(x[1]).replace('<', 'below ')}, so the effect is shown.` },
          { 0: `You looked only at p. The effect is real, but look at its size too: f² is only ${f3(x[2])}.`, 2: `"Not shown" is for a p above 0.05. Here p is ${P(x[1]).replace('<', 'below ')}, so the effect is shown. Only its size is the problem.` },
          { 0: `Check p first. You can call an effect real only if p is below 0.05. Here p is ${f3(x[1])}.`, 1: `You looked at the tiny f² (${f3(x[2])}), but check p first. "Real" needs a p below 0.05, and here p is ${f3(x[1])}.` }][x[3]],
        why: ['p is below 0.05 and f² is medium.', 'p is below 0.05, but f² is below 0.02. With 2,400 people, even a tiny effect can be significant.', 'p is above 0.05, so this can be luck. Even with 2,400 people the data does not show an effect.'][x[3]] })), hint: 'First p: is it below 0.05? If not, the effect is not shown. If yes, look at f²: is it big or tiny?' }; }),
    order('10-order', 'The order of the structural checks', 'Put the checks in the right order.', ['VIF of the predictors', 'Paths: significant and how big', 'R² of the outcomes', 'f² of each predictor', 'PLSpredict'], 'Overlap first, because it can spoil the paths. Then the arrows, then how much they explain together (R²) and one by one (f²). Prediction for new people comes last.', 'What could spoil the paths? Check this first.', [
      [0, 1, 'VIF comes before the paths. If two predictors overlap, the paths can be wrong and even get the wrong sign.'],
      [1, 2, 'Look at the paths before R². First you check each single arrow. Then you see how much all arrows explain together.'],
      [2, 3, 'R² comes before f². f² shows how much R² falls when you take one predictor out, so you need the R² first.'],
      [3, 4, 'PLSpredict comes last. R² and f² look at the people you already have. Only after that do you test the model on new people.']]),
  ],
  cards: [
    ['R² in PLS-SEM: strong, medium, weak', '<b>0.75, 0.50, 0.25</b>', 1],
    ['f²: small, medium, large', '<b>0.02, 0.15, 0.35</b>', 1],
    ['f² formula', '(R² with − R² without) ÷ (1 − R² with)'],
    ['Q²predict: which value do you want?', '<b>Above 0</b>', 1],
    ['PLSpredict: PLS-SEM has the lower error for all questions', 'High power to predict. Half or more = medium. At least one, but fewer than half = low. None = no power to predict.'],
    ['BIC: high or low?', 'The <b>lowest</b> BIC wins.', 1],
    ['Total effect', 'Direct effect + indirect effect (the two paths multiplied).'],
  ],
};
