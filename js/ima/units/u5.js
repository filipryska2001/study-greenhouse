// Unit 5: regression
import { mc, mcg, cal, read, table, f2, f3, num } from '../kit.js';
import { scatter } from '../figs.js';

export default {
  n: 5, id: 'regression', title: 'Regression', blurb: 'One line that explains an outcome: coefficients, R², and when predictors get in each other’s way.',
  lesson: [
    { t: 'Draw the best line', c: '5-coef', h: `
      <p>Regression explains one outcome (<b>Y</b>, the dependent variable) with one or more predictors (<b>X</b>, the independent variables).</p>
      ${scatter('line')}
      <p>The line is: <b>Y = b0 + b1 × X</b></p>
      <ul><li><b>b0</b> (the constant): the value of Y when X is 0.</li><li><b>b1</b> (the coefficient): how much Y changes when X goes up by <b>1</b>. In tables it is often just called b.</li></ul>
      <div class="imaex">Loyalty = 1.2 + 0.6 × trust. A customer with trust 5 gets 1.2 + 0.6 × 5 = 1.2 + 3 = 4.2. Multiply first, then add.</div>` },
    { t: 'How the line is found', c: '5-resid', h: `
      <p>The line never hits all dots. The distance between a dot and the line is the <b>residual</b>: what really happened minus what the line says. If the line says 4.2 and the customer really has 5, the residual is 5 − 4.2 = 0.8.</p>
      <p>The method <b>OLS</b> (ordinary least squares) picks the line where the squared residuals together are as small as possible. That is why it is called "least squares".</p>
      <p>With several predictors, each coefficient tells the effect of one predictor <b>while the others stay the same</b>.</p>` },
    { t: 'How good is the model? R²', c: '5-r2', h: `
      <p><b>R²</b> tells how much of the differences in Y the model explains. It goes from 0 to 1.</p>
      <div class="imaex">R² = 0.45: the model explains 45% of the differences in loyalty between customers. The other 55% comes from things that are not in the model.</div>
      <p>Trap: R² never goes down when you add a predictor, even a useless one. So use <b>adjusted R²</b> to compare models. It takes away some points for every extra predictor.</p>
      <p>Adjusted R² = 1 − (1 − R²) × (n − 1) ÷ (n − k − 1), where n = people and k = predictors.</p>
      <p>Why does this work? Every extra predictor makes the bottom part (n − k − 1) smaller. So the fraction gets bigger, you take away more, and adjusted R² goes down. Only a useful predictor raises R² enough to make up for this.</p>
      <div class="imaex">R² = 0.50, n = 101, k = 5: 100 ÷ 95 = 1.053. Then 1 − 0.50 × 1.053 = 0.474. This is a bit lower than 0.50.</div>` },
    { t: 'Which predictor matters most?', c: '5-beta', h: `
      <p>First check if each predictor is <b>significant</b> (p below 0.05). As in unit 4, p is the chance to get a result like this by luck if there is really no effect. So below 0.05, luck is not a good explanation. The <b>F-test</b> does the same for the whole model together.</p>
      <p>To compare predictors, use the <b>standardized</b> coefficients (<b>beta</b>). Normal coefficients depend on the unit. Euro and years cannot be compared. Betas have no unit, so the biggest one (without the sign) is the strongest predictor. (This beta is not the beta from unit 4, the risk of a Type II error. They only share the name.)</p>` },
    { t: 'When predictors are too much alike', c: '5-vifwhat', h: `
      <p><b>Multicollinearity</b> means that two or more predictors tell nearly the same story, like "years of driving" and "age". Then the model cannot tell which one does the work. Coefficients become shaky (they change a lot if you ask new people) and can even get the wrong sign.</p>
      <p>You check it with the <b>VIF</b> (variance inflation factor): VIF = 1 ÷ (1 − R²), where this R² shows how well the <i>other predictors</i> explain this predictor.</p>
      <ul><li>VIF below <b>3</b>: fine.</li><li>From 3, but below 5: be careful.</li><li>VIF of <b>5</b> or more: a real problem.</li></ul>
      <p>In general books on regression you also meet the limit 10. This course uses the limits from the book on PLS-SEM, the main method from unit 7 on. So remember 3 and 5.</p>
      <p>Solutions: drop one of the two, or join them into one measure.</p>` },
    { t: 'What must be right before you trust it', c: '5-hetero', h: `
      <ul><li>The link is about a <b>straight line</b>.</li>
      <li>The residuals are <b>independent</b> of each other: the error for one person tells you nothing about the error for the next. This goes wrong if you ask the same person many times.</li>
      <li>The spread of the residuals is the same everywhere. If it grows (a fan shape in the plot), this is called <b>heteroskedasticity</b>. Then the standard errors (how much a coefficient jumps around by luck) are wrong, and so are the p-values. The usual fix is <b>robust standard errors</b>: a way to calculate them that still works with uneven spread.</li>
      <li>The residuals are about <b>normal</b>: they follow the bell shape, with many small errors and few big ones. This matters mostly in small samples.</li>
      <li>No strong <b>multicollinearity</b>.</li></ul>
      <p>Groups like countries go in as <b>dummy variables</b>: 1 = yes, 0 = no. With four countries you need <b>three</b> dummies. The country you leave out is the one you compare with. If all three dummies are 0, the customer comes from that country.</p>
      <p>Regression shows a link, but it does not prove a <b>cause</b>. For a cause, X must also come before Y, and no third thing may explain both. Example: good service could raise both trust and loyalty. Then trust and loyalty move together, even if trust itself changes nothing.</p>` },
  ],
  items: [
    cal('5-predict', 'Use the line to predict', (r) => {
      const b0 = r.step(0.5, 1.6, 0.1), b1 = r.step(0.3, 0.6, 0.05), b2 = r.step(0.1, 0.3, 0.05), t = r.int(3, 6), q = r.int(2, 5), [B0, B1, B2] = [b0, b1, b2].map((x) => num(x));
      return { q: `Your regression gives:<br><b>Loyalty = ${B0} + ${B1} × trust + ${B2} × quality</b><br>A customer has trust <b>${t}</b> and quality <b>${q}</b>. Which loyalty does the model expect?`, label: 'Expected loyalty', dp: 2,
        steps: [{ t: 'Trust part: coefficient × trust', x: `${B1} * ${t}` }, { t: 'Quality part: coefficient × quality', x: `${B2} * ${q}` }, { t: 'Add the constant and both parts. This is the loyalty the line expects', x: `${B0} + {1} + {2}` }],
        mist: [[b1 * t + b2 * q, `You forgot the constant ${B0}. Add it at the end.`], [(b0 + b1) * t + b2 * q, 'You added the constant to the coefficient first. Multiply first, then add.'], [b0 + b1 * q + b2 * t, 'You swapped trust and quality. Each number must meet its own coefficient.']],
        hints: ['Put the two values of the customer into the line.', `Constant = ${B0}. Trust = ${t} goes with ${B1}. Quality = ${q} goes with ${B2}. Multiply first, then add.`] }; }),
    mcg('5-coef', 'What a coefficient means', (r) => {
      const b = r.pick([0.4, 0.35, 0.6, 0.25]);
      return { q: `Loyalty = 1.1 + <b>${b}</b> × trust. What does ${b} mean?`, right: `One more point of trust goes with ${b} more loyalty`, wrong: [[`The model explains ${b * 100}% of loyalty`, 'That would be R², not a coefficient.'], [`Loyalty is ${b} when the trust is zero`, 'That is the constant. Here it is 1.1.'], [`One more point of loyalty goes with ${b} more trust`, 'You turned it around. Trust is X, loyalty is Y.']],
        why: `A coefficient says how much Y changes when X goes up by 1.`, hint: 'What happens to Y when X goes up by 1?' }; }),
    mc('5-resid', 'What is a residual?', 'The real value minus the value from the line', [
      ['The value of Y when all predictors are zero', 'This is the constant, b0.'],
      ['The part of the differences the model explains', 'This is R².'],
      ['A predictor that is not significant in the model', 'This is just a predictor that is not significant.']],
      'It is what the line gets wrong for one person. OLS makes the squared residuals together as small as possible.', 'It is the distance between a dot and the line.'),
    cal('5-residcalc', 'Calculate a residual', (r) => {
      const b0 = r.pick([0.8, 1.2, 1.5]), b1 = r.pick([0.5, 0.6, 0.7]), x = r.int(2, 6), y = r.int(3, 6), yh = b0 + b1 * x;
      return { q: `The line is <b>loyalty = ${b0} + ${b1} × trust</b>. A customer with trust <b>${x}</b> has a real loyalty of <b>${y}</b>. What is the residual?`, label: 'Residual', dp: 2, steps: [{ t: 'Find the value from the line', x: `${b0} + ${b1} * ${x}` }, { t: 'Take the real value minus the value from the line. Above 0 means more loyal than the line says, below 0 means less loyal', x: `${y} - {1}` }],
        mist: [[yh - y, 'You turned it around. It is the real value minus the value from the line.']],
        hints: ['A residual is what the line gets wrong for this customer.', `Real loyalty = ${y}. For the line you put trust = ${x} into the formula.`] }; }),
    mcg('5-r2', 'What R² means', (r) => {
      const v = r.pick([0.32, 0.41, 0.56, 0.63]), pc = Math.round(v * 100);
      return { q: `A regression on satisfaction has <b>R² = ${v}</b>. What does it mean?`, right: `The model explains ${pc}% of the differences in satisfaction`, wrong: [[`${pc}% of the customers are satisfied with the firm`, 'R² is not about how many people are satisfied.'], [`Satisfaction goes up by ${v} when X goes up by 1`, 'That would be a coefficient.'], [`The chance that the model is wrong is only ${100 - pc}%`, 'R² is not a chance.']],
        why: `R² is the share of the differences in Y that the model explains. The other ${100 - pc}% comes from things outside the model.`, hint: 'R² is a share of the differences in Y.' }; }),
    cal('5-adjr2', 'Adjusted R²', (r) => {
      const R = r.step(0.3, 0.65, 0.01), n = r.pick([61, 81, 101, 121]), k = r.int(3, 8);
      return { q: `A regression has <b>R² = ${R}</b>, <b>n = ${n}</b> people and <b>k = ${k}</b> predictors. What is the adjusted R²?`, label: 'Adjusted R²', dp: 3,
        steps: [{ t: 'Find the part that is not explained', x: `1 - ${R}` }, { t: 'Find the penalty: (n − 1) ÷ (n − k − 1). It is a bit above 1 and grows with every extra predictor', x: `(${n} - 1) / (${n} - ${k} - 1)` }, { t: 'Multiply the two', x: '{1} * {2}' }, { t: 'Take 1 minus this. Now it is the explained part, after the penalty', x: '1 - {3}' }],
        mist: [[1 - (1 - R) * (n - 1) / (n - k), `The bottom part is n − k − 1 = ${n - k - 1}, not n − k.`], [1 - (1 - R) * (n - k - 1) / (n - 1), 'You turned the fraction around. n − 1 goes on top.'], [1 - R * (n - 1) / (n - k - 1), 'You used R² instead of 1 − R² in the bracket.']],
        hints: ['Adjusted R² takes away some points for every predictor. So it must be a bit lower than R².', `R² = ${R}, n = ${n} people, k = ${k} predictors. Formula: 1 − (1 − R²) × (n − 1) ÷ (n − k − 1).`] }; }),
    mc('5-whyadj', 'Model A has 3 predictors, model B has 8. How do you compare them fairly?', 'With adjusted R²', [
      ['With normal R²', 'R² never goes down when you add predictors. So the big model wins too easily.'],
      ['With the constant b0', 'The constant says nothing about how good a model is.'],
      ['With the sample mean', 'This does not measure the model.']],
      'Adjusted R² takes away points for extra predictors, so useless predictors do not help.', 'What happens to R² when you add a useless predictor?'),
    mc('5-beta', 'Which number tells you the strongest predictor when units are different (euro, years, points)?', 'The beta (standardized)', [
      ['The normal coefficient (b)', 'It depends on the unit. If you write euro as cents, it gets 100 times smaller.'],
      ['The constant of the model (b0)', 'It is not about any predictor.'],
      ['The VIF of the predictor', 'VIF shows if predictors are too much alike.']],
      'Betas have no unit. So you can compare them directly. Ignore the sign when you look for the strongest one.', 'You need a number without a unit.'),
    mc('5-vifwhat', 'What does a high VIF tell you?', 'The predictor overlaps with other predictors', [
      ['The predictor has a strong effect on Y', 'VIF does not look at Y at all.'],
      ['The model explains a lot of the outcome', 'That is what R² tells you.'],
      ['The sample has too many people in it', 'VIF does not say this.']],
      'Other predictors can explain this one almost fully. Then the model cannot tell them apart.', 'VIF looks at the predictors only.'),
    cal('5-vif', 'VIF from R²', (r) => {
      const R = r.pick([0.42, 0.55, 0.64, 0.7, 0.75, 0.82, 0.85, 0.88]);
      return { q: `You check the predictor "trust". The other predictors explain it with <b>R² = ${R}</b>. What is the VIF of trust?`, label: 'VIF', dp: 2, steps: [{ t: 'Take 1 minus R². This is called the tolerance', x: `1 - ${R}` }, { t: 'Take 1 divided by the tolerance. Below 3 is fine, 5 or more is a real problem', x: '1 / {1}' }],
        mist: [[1 / R, 'You divided 1 by R². It is 1 divided by (1 − R²).'], [1 / (1 - R * R), 'R² is already squared. Do not square it again.']],
        hints: ['VIF shows how much this predictor overlaps with the others. More overlap gives a higher VIF.', `R² = ${R} is how well the other predictors explain trust. Formula: 1 ÷ (1 − R²).`] }; }),
    mc('5-viffix', 'Two predictors have a VIF of 9. What is a good solution?', 'Drop one of them or join the two', [
      ['Add even more predictors like them', 'This makes the overlap worse.'],
      ['Take the one with the longest name', 'This is not a reason.'],
      ['Ignore it, since R² is still high', 'R² can be high, but you cannot trust the single coefficients.']],
      'They tell nearly the same story. Keep one, or make one measure out of both.', 'They say the same thing twice.'),
    mc('5-hetero', 'In the residual plot the dots open up like a fan: small spread on the left, big spread on the right. What is this?', 'Heteroskedasticity', [
      ['Multicollinearity', 'This is about predictors that overlap. You see it in the VIF.'],
      ['Straight-lining', 'This is about people who give the same answer everywhere.'],
      ['Perfect fit', 'With a perfect fit there would be no residuals.']],
      'The spread of the errors is not the same everywhere. Then p-values can be wrong. Robust standard errors can help.', 'Look for the word that means "uneven spread". Hetero = different, skedasticity = spread.'),
    mcg('5-dummy', 'Dummy variables', (r) => {
      const k = r.int(3, 6);
      return { q: `You want to use "country" as a predictor, with <b>${k}</b> countries. How many dummy variables do you need?`, right: String(k - 1), wrong: [[String(k), 'One too many. The country you leave out is the one you compare with.'], ['1', 'One dummy can only separate two groups.'], [String(k + 1), 'You need one <b>less</b> than the number of groups.']],
        why: `Always one less than the number of groups: ${k} − 1 = ${k - 1}. If all dummies are 0, it is the country you left out.`, hint: 'If all dummies are 0, you still know which country it is.' }; }),
    mc('5-causal', 'A regression shows a strong, significant effect of trust on loyalty. Can you say "trust causes loyalty"?', 'Not from the regression alone', [
      ['Yes, because the p-value is small', 'A small p-value only says that the link is not luck.'],
      ['Yes, because the R² is above zero', 'R² shows how much is explained, not what causes what.'],
      ['No, a regression never finds a link', 'It does find links. It just does not prove the cause.']],
      'It shows that they move together. For a cause you also need the right time order and no third thing.', 'A cause needs three things: X and Y move together, X comes before Y, and no third thing explains both. Which of them does a regression show?'),
    read('5-table', 'Read a regression table', (r) => {
      const rows = r.shuffle([['Trust', 0.42, 0.38, 0.001, 1.9], ['Quality', 0.31, 0.21, 0.018, 4.6], ['Price', -0.05, -0.04, 0.48, 1.3], ['Service', 0.12, 0.09, 0.21, 6.4]]), names = rows.map((x) => x[0]), R = r.pick([0.38, 0.44, 0.52]);
      return { q: `The outcome is loyalty. R² = ${R}. The level is 5%.`, table: table(['Predictor', 'b', 'Beta', 'p-value', 'VIF'], rows.map((x) => [x[0], f2(x[1]), f2(x[2]), f3(x[3]), x[4].toFixed(1)])),
        parts: [{ label: 'Which predictor is the strongest?', o: names, a: names.indexOf('Trust'), why: 'Trust has the biggest beta (0.38) and is significant.' }, { label: 'How many predictors are significant?', o: ['1', '2', '3', '4'], a: 1, why: 'Trust (0.001) and quality (0.018) are below 0.05. Price and service are not.' }, { label: 'Which one overlaps too much with the others?', o: names, a: names.indexOf('Service'), why: 'Service has a VIF of 6.4. Anything from 5 is a real problem. Quality (4.6) is close to the limit, so service and quality probably say nearly the same.' }, { label: 'How much of loyalty does the model explain?', o: ['38%', '42%', '44%', '52%'], a: ['38%', '42%', '44%', '52%'].indexOf(`${Math.round(R * 100)}%`), why: `R² = ${R}, so ${Math.round(R * 100)}%.` }],
        hint: 'Strongest: the biggest beta, without the sign. Significant: p below 0.05. Overlap: a VIF of 5 or more. Explained: R² as a percent. The column b holds the normal coefficients.' }; }),
  ],
  cards: [
    ['What does a coefficient b tell you?', 'How much Y changes when X goes up by 1 and the other predictors stay the same.'],
    ['R²', 'The share of the differences in Y that the model explains (0 to 1).'],
    ['VIF: formula and limits', '1 ÷ (1 − R²). Fine below <b>3</b>, a real problem from <b>5</b>.', 1],
    ['How do you compare models with a different number of predictors?', 'Adjusted R².'],
    ['How many dummies for k groups?', '<b>k − 1</b>', 1],
    ['Which number shows the strongest predictor?', 'The biggest standardized coefficient (beta), without the sign.'],
  ],
};
