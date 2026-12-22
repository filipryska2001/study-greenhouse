// Unit 10: check the structural model
import { mc, mcg, cal, read, order, table, f3 } from '../kit.js';

const f2lv = (v) => (v < 0.02 ? 0 : v < 0.15 ? 1 : v < 0.35 ? 2 : 3);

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
      <div class="imaex"><b>Total effect</b> = direct effect + indirect effects. Quality → satisfaction (0.45), satisfaction → loyalty (0.60) and quality → loyalty (0.10). Indirect: 0.45 × 0.60 = 0.27. Total: 0.10 + 0.27 = 0.37.<br>Why multiply? Quality goes up by 1, so satisfaction goes up by 0.45. Loyalty gets 0.60 of these 0.45, and 0.60 of 0.45 is 0.27.</div>` },
    { t: 'R²: how much is explained', c: '10-r2lv', h: `
      <p>R² tells how much of an endogenous construct (one that arrows point at) the model explains. Rough guide:</p>
      <div class="imatw"><table class="data"><tr><th>R²</th><th>Name</th></tr><tr><td>0.75</td><td>substantial (strong)</td></tr><tr><td>0.50</td><td>moderate (medium)</td></tr><tr><td>0.25</td><td>weak</td></tr></table></div>
      <p>These are rough marks, not hard limits. A value close to a mark gets its name: 0.54 is moderate. For a value in the middle, like 0.38, write "between weak and moderate".</p>
      <p>It also depends on the topic. For share prices, 0.10 can be good. For feelings of customers, 0.90 is suspicious: the model probably fits your sample <b>too</b> well. It has also learned the luck in this one sample. This is called <b>overfit</b>.</p>` },
    { t: 'f²: how much does one predictor add?', c: '10-f2lv', h: `
      <p>Take one predictor out of the model and look how much R² falls. This gives the effect size:</p>
      <p><b>f² = (R² with − R² without) ÷ (1 − R² with)</b></p>
      <p>Why divide? 1 − R² is the part that the full model still does <b>not</b> explain. So f² compares what the predictor adds with what is still open.</p>
      <div class="imatw"><table class="data"><tr><th>f²</th><th>Effect</th></tr><tr><td>below 0.02</td><td>no effect</td></tr><tr><td>from 0.02, but below 0.15</td><td>small</td></tr><tr><td>from 0.15, but below 0.35</td><td>medium</td></tr><tr><td>0.35 or more</td><td>large</td></tr></table></div>
      <div class="imaex">With trust: R² = 0.60. Without trust: R² = 0.52.<br>(0.60 − 0.52) ÷ (1 − 0.60) = 0.08 ÷ 0.40 = 0.20. A medium effect.</div>
      <p>Always look at p <b>and</b> f². In a very big sample, even a tiny effect can be significant. If p is below 0.05 but f² is below 0.02, the effect is real, but too small to matter much. With f² of 0.15 or more it is real and important. In between it is real but small: say so, and ask if it is worth the money.</p>` },
    { t: 'Does it work for new people? PLSpredict', c: '10-q2', h: `
      <p>R² only tells how well the model explains the people you <b>already</b> have. <b>PLSpredict</b> tests new people. It splits the data into parts (normally <b>10</b>), builds the model on 9 of them and predicts the last one. Then it takes turns, until every part was predicted once. One part is called a <b>fold</b>.</p>
      <p>Read it in two steps, for the questions of your main outcome:</p>
      <ol><li><b>Q²predict above 0?</b> If not, the model is not better than just guessing the mean.</li>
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
      const v = r.pick([0.32, 0.41, 0.48, 0.55]);
      return { q: `The path from quality to satisfaction is <b>${v}</b> and significant. What does it mean?`, right: `One standard deviation more quality goes with ${v} standard deviations more satisfaction`, wrong: [[`Quality explains exactly ${Math.round(v * 100)}% of the differences in satisfaction between the customers`, 'The explained share is R², not the path.'], [`One more satisfied customer goes with ${v} more quality points in the survey of the firm`, 'You turned the arrow around, and a path is not about the number of customers.'], [`The chance that quality has an effect on satisfaction is ${Math.round(v * 100)}% in this sample`, 'A path is not a chance.']], why: 'A path coefficient is standardized, like a beta in regression. The other predictors stay the same.', hint: 'Paths are standardized. Think in standard deviations.' }; }),
    read('10-sig', 'Which arrows are significant?', (r) => {
      const n = r.shuffle(['Quality → Satisfaction', 'Price → Satisfaction', 'Satisfaction → Loyalty', 'Trust → Loyalty']), rows = r.shuffle([[0.42, 5.31, 0.27, 0.56], [-0.18, 2.44, -0.32, -0.04], [0.09, 1.21, -0.06, 0.23], [0.13, 1.78, -0.01, 0.27]]);
      return { q: 'The level is 5% (two-sided). Judge each hypothesis "there is an effect".', table: table(['Arrow', 'Path', 't-value', '95% interval'], rows.map((x, i) => [n[i], f3(x[0]), x[1].toFixed(2), `[${f3(x[2])}; ${f3(x[3])}]`])), parts: rows.map((x, i) => ({ label: n[i], o: ['Significant', 'Not significant'], a: x[1] > 1.96 ? 0 : 1, why: x[1] > 1.96 ? `t = ${x[1]} is above 1.96, and zero is not in the interval.${x[0] < 0 ? ' The effect is negative, but this is still a real effect.' : ''}` : `t = ${x[1]} is below 1.96, and zero is in the interval.` })), hint: 't above 1.96, and no zero in the interval. A minus sign is no problem.' }; }),
    cal('10-total', 'Total effect', (r) => {
      const a = r.step(0.25, 0.6, 0.05), b = r.step(0.3, 0.7, 0.05), c = r.step(0.05, 0.3, 0.05);
      return { q: `Quality → satisfaction: <b>${a}</b><br>Satisfaction → loyalty: <b>${b}</b><br>Quality → loyalty: <b>${c}</b><br>What is the <b>total effect</b> of quality on loyalty?`, label: 'Total effect', dp: 3, steps: [{ t: 'Find the indirect effect: multiply the two paths on the way', x: `${a} * ${b}` }, { t: 'Add the direct effect. The total tells how much loyalty changes (in standard deviations) when quality goes up by one standard deviation', x: `${c} + {1}` }],
        mist: [[a + b + c, 'You added all three. The two paths on the way must be <b>multiplied</b>.'], [a * b * c, 'You multiplied all three. The direct effect is <b>added</b>.'], [c, 'This is only the direct effect. Add the way through satisfaction.']],
        hints: ['There are two ways from quality to loyalty: direct, and through satisfaction. Count both.', `Direct way: ${c}. Way through satisfaction: ${a} and then ${b}. Multiply these two, because loyalty only gets a part (${b}) of the change in satisfaction (${a}).`] }; }),
    mcg('10-r2lv', 'Name the size of R²', (r) => {
      const [v, k] = r.pick([[0.77, 0], [0.79, 0], [0.51, 1], [0.54, 1], [0.27, 2], [0.26, 2]]), N = ['Substantial', 'Moderate', 'Weak'], L = ['0.75', '0.50', '0.25'];
      return { q: `Loyalty has <b>R² = ${v}</b>. What do you call this, with the general guide for PLS-SEM?`, right: N[k], wrong: [...N.map((x, i) => [x, `${x} starts around ${L[i]}.`]).filter((_, i) => i !== k), ['Not significant', 'The size of R² says nothing about significance.']], why: `${v} is close to ${L[k]}. The guide is 0.75 substantial, 0.50 moderate, 0.25 weak. It always depends on the topic.`, hint: 'The guide has three marks: 0.75, 0.50 and 0.25. Which one is closest?' }; }),
    mc('10-overfit', 'A model on the feelings of customers has R² = 0.94. What should you think?', 'It may fit this sample too well', [
      ['It is a perfect model for all firms', 'For feelings, a number this high is a warning.'],
      ['The sample must have been too big', 'Overfit is more common in small samples.'],
      ['The paths cannot be significant now', 'R² does not decide this.']],
      'People are hard to predict. With 0.94 the model may copy the noise of this sample (overfit), or two constructs may be the same thing.', 'Are feelings so easy to explain?'),
    cal('10-f2', 'Effect size f²', (r) => {
      const R = r.step(0.45, 0.7, 0.01), d = r.pick([0.01, 0.03, 0.05, 0.08, 0.1, 0.13]), W = +(R - d).toFixed(2);
      return { q: `R² of loyalty is <b>${R}</b> with trust in the model and <b>${W}</b> without trust. What is the f² of trust?`, label: 'f²', dp: 3, steps: [{ t: 'Find how much R² falls', x: `${R} - ${W}` }, { t: 'Find the part that the full model does not explain', x: `1 - ${R}` }, { t: 'Divide step 1 by step 2. Then name the size: below 0.02 no effect, from 0.02 small, from 0.15 medium, from 0.35 large', x: '{1} / {2}' }],
        mist: [[d / (1 - W), 'You used the R² <b>without</b> trust at the bottom. Use the R² <b>with</b> trust.'], [d / R, 'At the bottom you need 1 − R², not R².'], [(1 - R) / d, 'You turned the fraction around. The change in R² goes on top.']],
        hints: ['f² shows how much one predictor adds. So you compare R² with and without it.', `R² with trust = ${R}. R² without trust = ${W}. Formula: (with − without) ÷ (1 − with).`] }; }),
    read('10-f2lv', 'Name the size of f²', (r) => {
      const n = r.shuffle(['Quality', 'Trust', 'Price', 'Service']), v = r.shuffle([r.pick([0.004, 0.011, 0.016]), r.pick([0.034, 0.078, 0.121]), r.pick([0.168, 0.214, 0.297]), r.pick([0.371, 0.448, 0.52])]);
      return { q: 'How strong is the effect of each predictor on loyalty?', table: table(['Predictor', 'f²'], n.map((x, i) => [x, f3(v[i])])), parts: n.map((x, i) => ({ label: `${x} (${f3(v[i])})`, o: ['No effect', 'Small', 'Medium', 'Large'], a: f2lv(v[i]), why: ['Below 0.02.', 'From 0.02 up to 0.15.', 'From 0.15 up to 0.35.', '0.35 or more.'][f2lv(v[i])] })), hint: 'Below 0.02 is no effect. Small starts at 0.02, medium at 0.15 and large at 0.35.' }; }),
    mc('10-r2vsq2', 'What does R² <b>not</b> tell you?', 'How well the model works for new people', [
      ['How much of an outcome the model explains', 'This is exactly what R² tells you.'],
      ['How strong the model is for your own sample', 'R² tells you this.'],
      ['How much is left that the model cannot explain', 'You get it with 1 − R².']],
      'R² uses the same people for building and checking. For new people you need PLSpredict.', 'Which people does R² look at?'),
    mc('10-q2', 'What does Q²predict above 0 mean?', 'The model beats just guessing the mean', [
      ['The model has a strong power to predict', 'Not yet. You must also compare it with the linear model (LM).'],
      ['The model explains more than half of Y', 'This would be an R² above 0.50.'],
      ['The model has no overlap of predictors', 'You check this with the VIF.']],
      'It is only the first step: better than the simplest guess. Then compare the errors with the linear model.', 'What is the simplest guess you can make for a new person?'),
    read('10-plspredict', 'Read a PLSpredict table', (r) => {
      const n = r.pick([3, 4]), k = r.int(0, n), better = r.shuffle(Array.from({ length: n }, (_, i) => i < k));
      const rows = better.map((b, i) => { const lm = r.step(1.05, 1.6, 0.001), d = r.step(0.01, 0.06, 0.001); return [`Loyalty ${i + 1}`, f3(r.step(0.12, 0.38, 0.001)), f3(b ? lm - d : lm + d), f3(lm)]; });
      const lv = k === 0 ? 0 : k === n ? 3 : k * 2 >= n ? 2 : 1;
      return { q: 'The outcome is loyalty. The errors are not strongly uneven, so you use RMSE.', table: table(['Question', 'Q²predict', 'RMSE PLS-SEM', 'RMSE LM'], rows), parts: [{ label: 'Is the first step passed (better than guessing the mean)?', o: ['Yes', 'No'], a: 0, why: 'All Q²predict values are above 0.' }, { label: 'For how many questions does PLS-SEM have the lower error?', o: Array.from({ length: n + 1 }, (_, i) => String(i)), a: k, why: `Compare the two RMSE columns row by row. PLS-SEM is lower in ${k} of ${n}.` }, { label: 'How strong is the power to predict?', o: ['None', 'Low', 'Medium', 'High'], a: lv, why: `Lower error in ${k} of ${n}: ${['none', 'only a few, so low', 'most or half, so medium', 'all, so high'][lv]}.` }], hint: 'Lower error is better. All = high, half or more = medium, fewer than half = low, none = none.' }; }),
    mc('10-folds', 'PLSpredict works with k = 10 folds. What happens?', 'Each tenth is predicted by a model from the other nine', [
      ['The model is run on ten new samples from other countries', 'No new data is collected.'],
      ['The ten best questions are picked and the rest is deleted', 'Questions are not deleted.'],
      ['The ten people with the highest error are taken out of it', 'Nobody is taken out.']],
      'So every person is predicted once by a model that has never seen this person.', 'A fold is one part of the data.'),
    mc('10-bic', 'Three models explain the same outcome. Their BIC values are −210, −185 and −198. Which one do you choose?', 'The one with −210', [['The one with −185', 'This is the highest. For BIC the lowest is best.'], ['The one with −198', 'It is in the middle. Take the lowest.'], ['BIC cannot be negative', 'It can. The lowest number still wins.']],
      'Lowest BIC wins. −210 is lower than −198 and −185.', 'Lowest wins. Watch out for the minus signs.'),
    mc('10-vifstruct', 'Why do you check the VIF before you read the paths?', 'Strong overlap can make the paths wrong', [
      ['A high VIF makes the R² fall to zero', 'R² can still be high. The single paths are the problem.'],
      ['A high VIF means the people lied to you', 'It only says that predictors are too much alike.'],
      ['The VIF is needed to calculate the AVE', 'AVE comes from the loadings.']],
      'If two predictors overlap, the model cannot tell them apart. A path can even get the wrong sign.', 'What happens when two predictors tell the same story?'),
    mc('10-gof', 'A student wants to report the GoF index for a PLS-SEM model. What do you say?', 'Do not use it, it cannot spot bad models', [
      ['Use it, but only if it is above 0.36', 'You may see this number in old articles, but the index is not advised.'],
      ['Use it in place of the R² and the f²', 'R² and f² are the standard. GoF is not.'],
      ['Use it, because every article has to', 'Good articles do not use it any more.']],
      'The authors of the PLS-SEM book advise against it. Use R², f² and PLSpredict.', 'It is an old index. Can it tell a good model from a bad one?'),
    read('10-both', 'Significant and relevant?', (r) => {
      const n = r.shuffle(['Quality', 'Price', 'Trust']), rows = r.shuffle([[0.44, 0.001, 0.23, 0], [0.04, 0.03, 0.002, 1], [0.023, 0.21, 0.001, 2]]);
      return { q: 'The sample has 2,400 people and the level is 5%. Here "important" means f² of 0.15 or more, and "tiny" means f² below 0.02. What do you tell the manager?', table: table(['Predictor of loyalty', 'Path', 'p-value', 'f²'], rows.map((x, i) => [n[i], f3(x[0]), f3(x[1]), f3(x[2])])), parts: rows.map((x, i) => ({ label: n[i], o: ['Real and important', 'Real but tiny', 'Not shown'], a: x[3], why: ['p is below 0.05 and f² is medium.', 'p is below 0.05, but f² is below 0.02. With 2,400 people, also tiny effects are significant.', 'p is above 0.05.'][x[3]] })), hint: 'First p: is it below 0.05? If not, the effect is not shown. If yes, look at f²: is it big or tiny?' }; }),
    order('10-order', 'The order of the structural checks', 'Put the checks in the right order.', ['VIF of the predictors', 'Paths: significant and how big', 'R² of the outcomes', 'f² of each predictor', 'PLSpredict'], 'Overlap first, because it can spoil the paths. Then the arrows, then how much they explain together (R²) and one by one (f²). Prediction for new people comes last.', 'What could spoil the paths? Check this first.'),
  ],
  cards: [
    ['R² in PLS-SEM: strong, medium, weak', '<b>0.75, 0.50, 0.25</b>', 1],
    ['f²: small, medium, large', '<b>0.02, 0.15, 0.35</b>', 1],
    ['f² formula', '(R² with − R² without) ÷ (1 − R² with)'],
    ['Q²predict: which value do you want?', '<b>Above 0</b>', 1],
    ['PLSpredict: PLS-SEM has the lower error for all questions', 'High power to predict. Half or more = medium. Fewer than half = low.'],
    ['BIC: high or low?', 'The <b>lowest</b> BIC wins.', 1],
    ['Total effect', 'Direct effect + indirect effect (the two paths multiplied).'],
  ],
};
