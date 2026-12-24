// Unit 5: regression
import { mc, mcg, cal, read, table, f2, f3, num } from '../kit.js';
import { scatter } from '../figs.js';

// typical mistakes: two mistakes that give the same number are shown only once (the first one).
// on = results on the way (steps): "you are on the way" fits them better than a mistake
const uniq = (m, on = [], tol = 0.003) => m.filter(([v], i) => ![...on, ...m.slice(0, i).map((x) => x[0])].some((w) => Math.abs(w - v) <= Math.max(tol, 0.004 * Math.abs(v))));

// 5-dummy: a predictor with groups, one for every version
const GROUPS = [['country', 'countries'], ['language', 'languages'], ['city', 'cities'], ['brand', 'brands'], ['school', 'schools'], ['job', 'jobs'], ['shop', 'shops'], ['colour', 'colours'], ['age group', 'age groups'], ['bike type', 'bike types'], ['payment method', 'payment methods']];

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
        sheet: [[['Constant', B0], ['Trust: coefficient, customer', B1, t], ['Quality: coefficient, customer', B2, q]], ['=B2*C2', '=B3*C3', '=B1+{1}+{2}']], steps: [{ t: 'Trust part: coefficient × trust', x: `${B1} * ${t}` }, { t: 'Quality part: coefficient × quality', x: `${B2} * ${q}` }, { t: 'Add the constant and both parts. This is the loyalty the line expects', x: `${B0} + {1} + {2}` }],
        mist: uniq([[b1 * t + b2 * q, `You forgot the constant ${B0}. Add it at the end.`], [(b0 + b1) * t + b2 * q, 'You added the constant to the coefficient first. Multiply first, then add.'], [b0 + b1 * q + b2 * t, `You swapped trust and quality. Trust ${t} goes with ${B1}, and quality ${q} goes with ${B2}.`],
          [b0 + b1 * t, `You forgot the quality part. Add ${B2} × ${q} too.`], [b0 + b2 * q, `You forgot the trust part. Add ${B1} × ${t} too.`], [b0 + b1 + b2, `You only added the coefficients. First multiply each one by the customer's number: ${B1} × ${t} and ${B2} × ${q}.`]], [b1 * t, b2 * q]),
        limits: [+B0, +num(b0 + (b1 + b2) * Math.max(t, q)), `Loyalty must be above the constant ${B0}, because you add two parts to it. It must be below ${num(b0 + (b1 + b2) * Math.max(t, q))}, because this is the result if both numbers were ${Math.max(t, q)}.`],
        hints: ['Put the two values of the customer into the line.', `Constant = ${B0}. Trust = ${t} goes with ${B1}. Quality = ${q} goes with ${B2}. Multiply first, then add.`] }; }),
    mcg('5-coef', 'What a coefficient means', (r) => {
      const b = r.step(0.21, 0.69, 0.01), c = r.step(0.8, 1.9, 0.1);
      return { q: `Loyalty = ${c} + <b>${b}</b> × trust. What does ${b} mean?`, right: `One more point of trust goes with ${b} more loyalty`, wrong: [[`The model explains ${Math.round(b * 100)}% of loyalty`, `${b} is not a share here. The share that a model explains is called R². ${b} stands in front of trust, so it is a coefficient.`], [`Loyalty is ${b} when the trust is zero`, `The value of loyalty when trust is 0 is the constant. Here it is ${c}, the number that stands alone.`], [`One more point of loyalty goes with ${b} more trust`, 'You turned it around. Trust is X (it explains), and loyalty is Y (the outcome). The coefficient tells what happens to Y when X goes up.']],
        why: `A coefficient says how much Y changes when X goes up by 1.`, hint: 'What happens to Y when X goes up by 1?' }; }),
    mc('5-resid', 'What is a residual?', 'The real value minus the value from the line', [
      ['The value of Y when all predictors are zero', 'This is the constant (b0), the place where the line starts. A residual belongs to one person: how far is this person from the line?'],
      ['The part of the differences the model explains', 'The part that the model explains is R². A residual is the opposite: what the line does <b>not</b> get right for one person.'],
      ['A predictor that is not significant in the model', 'A residual does not belong to a predictor. It belongs to one person. If a predictor is not significant, you see that in its p-value.']],
      'It is what the line gets wrong for one person. OLS makes the squared residuals together as small as possible.', 'It is the distance between a dot and the line.'),
    cal('5-residcalc', 'Calculate a residual', (r) => {
      const b0 = r.pick([0.8, 1.2, 1.5]), b1 = r.pick([0.5, 0.6, 0.7]), x = r.int(2, 6), y = r.int(3, 6), yh = b0 + b1 * x;
      return { q: `The line is <b>loyalty = ${b0} + ${b1} × trust</b>. A customer with trust <b>${x}</b> has a real loyalty of <b>${y}</b>. What is the residual?`, label: 'Residual', dp: 2, sheet: [[['Constant', b0], ['Coefficient of trust', b1], ['Trust', x], ['Real loyalty', y]], ['=B1+B2*B3', '=B4-{1}']], steps: [{ t: 'Find the value from the line', x: `${b0} + ${b1} * ${x}` }, { t: 'Take the real value minus the value from the line. Above 0 means more loyalty than the line says, below 0 means less loyalty', x: `${y} - {1}` }],
        mist: uniq([[yh - y, 'You turned it around. It is the real value minus the value from the line.'], [y - b1 * x, `You forgot the constant. The line gives ${b0} + ${b1} × ${x}, and you take all of it away.`], [y - (b0 + b1) * x, `You added ${b0} and ${b1} first. Multiply first (${b1} × ${x}), then add ${b0}.`],
          [y + yh, 'You added the two values. A residual is a distance, so take the real value minus the value from the line.'], [y - x, `You took loyalty minus trust. First find the loyalty that the line gives for trust ${x}, then take the real loyalty minus this value.`]], [yh]),
        limits: [+num(y - b0 - x), +num(y - b0), `The part ${b1} × ${x} is more than 0 and less than ${x}. So the line gives a value between ${b0} and ${num(b0 + x)}, and the residual must lie between ${num(y - b0 - x).replace('-', '−')} and ${num(y - b0)}.`],
        hints: ['A residual is what the line gets wrong for this customer.', `Real loyalty = ${y}. For the line you put trust = ${x} into the formula.`] }; }),
    mcg('5-r2', 'What R² means', (r) => {
      const v = r.pick([r.step(0.31, 0.47, 0.01), r.step(0.53, 0.68, 0.01)]), pc = Math.round(v * 100);
      return { q: `A regression on satisfaction has <b>R² = ${v}</b>. What does it mean?`, right: `The model explains ${pc}% of the differences in satisfaction`, wrong: [[`${pc}% of the customers are satisfied with the firm`, 'R² does not count people. It is about why satisfaction differs from one customer to the next, and how much of this the model explains.'], [`Satisfaction goes up by ${v} when X goes up by 1`, 'How much Y goes up when X goes up by 1 is a coefficient. R² is about the whole model, not about one X.'], [`The chance that the model is wrong is only ${100 - pc}%`, 'R² is not a chance, and it does not tell if a model is right or wrong. It is a share of the differences.']],
        why: `R² is the share of the differences in Y that the model explains. The other ${100 - pc}% comes from things outside the model.`, hint: 'R² is a share of the differences in Y.' }; }),
    cal('5-adjr2', 'Adjusted R²', (r) => {
      const R = r.step(0.3, 0.65, 0.01), n = r.pick([61, 81, 101, 121]), k = r.int(3, 8);
      return { q: `A regression has <b>R² = ${R}</b>, <b>n = ${n}</b> people and <b>k = ${k}</b> predictors. What is the adjusted R²?`, label: 'Adjusted R²', dp: 3,
        sheet: [[['R²', R], ['n (people)', n], ['k (predictors)', k]], ['=1-B1', '=(B2-1)/(B2-B3-1)', '={1}*{2}', '=1-{3}']], steps: [{ t: 'Find the part that is not explained', x: `1 - ${R}` }, { t: 'Find the penalty: (n − 1) ÷ (n − k − 1). It is a bit above 1 and grows with every extra predictor', x: `(${n} - 1) / (${n} - ${k} - 1)` }, { t: 'Multiply the two', x: '{1} * {2}' }, { t: 'Take 1 minus this. Now it is the explained part, after the penalty', x: '1 - {3}' }],
        mist: uniq([[1 - (1 - R) * (n - 1) / (n - k), `The bottom part is n − k − 1 = ${n - k - 1}, not n − k.`], [1 - (1 - R) * n / (n - k - 1), `The top part is n − 1 = ${n - 1}, not n.`], [1 - (1 - R) * (n - k - 1) / (n - 1), 'You turned the fraction around. n − 1 goes on top.'], [1 - R * (n - 1) / (n - k - 1), 'You used R² instead of 1 − R² in the bracket.'], [R, 'This is the normal R². Adjusted R² has a penalty for every predictor, so it is a bit lower. Take 1 − R², multiply it by (n − 1) ÷ (n − k − 1), and then take 1 minus the result.']], [1 - R, (1 - R) * (n - 1) / (n - k - 1)]),
        limits: [0, +num(R), `Adjusted R² must be a bit lower than R², so here below ${num(R)}. With these numbers it also stays above 0.`],
        hints: ['Adjusted R² takes away some points for every predictor. So it must be a bit lower than R².', `R² = ${R}, n = ${n} people, k = ${k} predictors. Formula: 1 − (1 − R²) × (n − 1) ÷ (n − k − 1).`] }; }),
    mc('5-whyadj', 'Model A has 3 predictors, model B has 8. How do you compare them fairly?', 'With adjusted R²', [
      ['With normal R²', 'R² never goes down when you add predictors. So the big model wins too easily.'],
      ['With the constant b0', 'The constant is only the value of Y when all predictors are 0. It does not say how good a model is.'],
      ['With the sample mean', 'The sample mean only describes the answers. It is the same for both models, so it cannot tell you which one is better.']],
      'Adjusted R² takes away points for extra predictors, so useless predictors do not help.', 'What happens to R² when you add a useless predictor?'),
    mc('5-beta', 'Which number tells you the strongest predictor when units are different (euro, years, points)?', 'The beta (standardized)', [
      ['The normal coefficient (b)', 'It depends on the unit. If you write euro as cents, it gets 100 times smaller.'],
      ['The constant of the model (b0)', 'The constant is the value of Y when all predictors are 0. It does not belong to any predictor, so it cannot show the strongest one.'],
      ['The VIF of the predictor', 'The VIF shows if a predictor overlaps with the others. It does not say how strongly it works on Y.']],
      'Betas have no unit. So you can compare them directly. Ignore the sign when you look for the strongest one.', 'You need a number without a unit.'),
    mc('5-vifwhat', 'What does a high VIF tell you?', 'The predictor overlaps with other predictors', [
      ['The predictor has a strong effect on Y', 'VIF does not look at Y at all. For the effect on Y you look at the coefficient or the beta.'],
      ['The model explains a lot of the outcome', 'How much of the outcome the model explains is R². VIF does not look at the outcome, only at the predictors.'],
      ['The sample has too many people in it', 'VIF does not judge the size of the sample. It only shows how much one predictor overlaps with the other predictors.']],
      'Other predictors can explain this one almost fully. Then the model cannot tell them apart.', 'VIF looks at the predictors only.'),
    cal('5-vif', 'VIF from R²', (r) => {
      const R = r.pick([0.75, r.step(0.36, 0.49, 0.01), r.step(0.52, 0.73, 0.01), r.step(0.77, 0.89, 0.01)]), [lo, hi] = R < 0.5 ? [1, 2] : R < 0.75 ? [2, 4] : R > 0.75 ? [4, 10] : [2, 10];
      return { q: `You check the predictor "trust". The other predictors explain it with <b>R² = ${R}</b>. What is the VIF of trust?`, label: 'VIF', dp: 2, sheet: [[['R²', R]], ['=1-B1', '=1/{1}']], steps: [{ t: 'Take 1 minus R². This is called the tolerance', x: `1 - ${R}` }, { t: 'Take 1 divided by the tolerance. Below 3 is fine, 5 or more is a real problem', x: '1 / {1}' }],
        mist: uniq([[1 / R, 'You divided 1 by R². It is 1 divided by (1 − R²).'], [1 / (1 - R * R), 'R² is already squared. Do not square it again.'], [R / (1 - R), 'You put R² on top. The top number is always 1.']]),
        limits: [lo, hi, `R² = 0 gives a VIF of 1, 0.50 gives 2${R === 0.75 ? '' : ', 0.75 gives 4'} and 0.90 gives 10. Your R² is ${R}, so the VIF must lie between ${lo} and ${hi}.`],
        hints: ['VIF shows how much this predictor overlaps with the others. More overlap gives a higher VIF.', `R² = ${R} is how well the other predictors explain trust. Formula: 1 ÷ (1 − R²).`] }; }),
    mc('5-viffix', 'Two predictors have a VIF of 9. What is a good solution?', 'Drop one of them or join the two', [
      ['Add even more predictors like them', 'More predictors that are alike make the overlap bigger, so the VIF goes up even more.'],
      ['Take the one with the longest name', 'The name says nothing about the data. Choose the predictor that fits your theory best, and drop the other one.'],
      ['Ignore it, since R² is still high', 'R² can be high, but you cannot trust the single coefficients.']],
      'They tell nearly the same story. Keep one, or make one measure out of both.', 'They say the same thing twice.'),
    mc('5-hetero', 'In the residual plot the dots open up like a fan: small spread on the left, big spread on the right. What is this?', 'Heteroskedasticity', [
      ['Multicollinearity', 'Multicollinearity means that predictors overlap. You see it in the VIF, not in a plot of the residuals.'],
      ['Straight-lining', 'Straight-lining means that a person gives the same answer everywhere in a survey. The fan shape is about the errors of the line.'],
      ['Perfect fit', 'With a perfect fit all dots lie on the line, and all residuals are 0. Here the residuals even get bigger.']],
      'The spread of the errors is not the same everywhere. Then p-values can be wrong. Robust standard errors can help. They are calculated in a way that still works with uneven spread.', 'Look for the word that means "uneven spread". Hetero = different, skedasticity = spread.'),
    mcg('5-dummy', 'Dummy variables', (r, n) => {
      const k = r.int(3, 9), [one, many] = GROUPS[n];
      return { q: `You want to use "${one}" as a predictor, with <b>${k}</b> ${many}. How many dummy variables do you need?`, right: String(k - 1), wrong: [[String(k), `You made a dummy for every ${one}. That is one too many. Leave one ${one} out, and compare the others with it.`], ['1', `One dummy is only 1 or 0, so it can only separate two groups. Here you have ${k} ${many}.`], [String(k + 1), 'You added one, but you must take one away. You need one <b>less</b> than the number of groups.']],
        why: `Always one less than the number of groups: ${k} − 1 = ${k - 1}. If all dummies are 0, it is the ${one} you left out.`, hint: `If all dummies are 0, you still know which ${one} it is.` }; }, true),
    mc('5-causal', 'A regression shows a strong, significant effect of trust on loyalty. Can you say "trust causes loyalty"?', 'Not from the regression alone', [
      ['Yes, because the p-value is small', 'A small p-value only says that luck alone is not a good explanation for the link. It does not say what causes what.'],
      ['Yes, because the R² is above zero', 'R² shows how much of the differences the model explains. It does not say what causes what, and "above zero" is true for almost every model.'],
      ['No, a regression never finds a link', '"No" is right, but the reason is wrong. A regression does find links, and here it found one. It just does not prove the cause.']],
      'It shows that they move together. For a cause, trust must also come before loyalty, and no third thing (like good service) may explain both.', 'A cause needs three things: X and Y move together, X comes before Y, and no third thing explains both. Which of them does a regression show?'),
    read('5-table', 'Read a regression table', (r) => {
      // the roles: strongest, second and close to the VIF limit, weakest, too much overlap. Every predictor can get every role
      const [T, Q, P, V] = r.shuffle(['Trust', 'Quality', 'Price', 'Service']), rows = r.shuffle([[T, 0.42, 0.38, 0.001, r.pick([1.6, 1.9, 2.2])], [Q, 0.31, r.pick([0.19, 0.21, 0.24]), r.pick([0.018, 0.024]), r.pick([4.3, 4.6])], [P, -0.05, -0.04, r.pick([0.48, 0.57]), 1.3], [V, 0.12, 0.09, r.pick([0.21, 0.28]), r.pick([5.8, 6.4, 7.1])]]), row = (k) => rows.find((x) => x[0] === k), names = rows.map((x) => x[0]), R = r.pick([0.38, 0.44, 0.52]);
      const neg = (x) => f2(x).replace('-', '−'), noFor = (right, text) => Object.fromEntries(rows.map((x, i) => [i, text(x)]).filter(([i]) => names[i] !== right));
      const RO = ['38%', '42%', '44%', '52%'], ra = RO.indexOf(`${Math.round(R * 100)}%`), rno = Object.fromEntries([`0.38 is the beta of ${T.toLowerCase()}. It shows how strong one predictor is, not how much the whole model explains.`, `0.42 is the coefficient b of ${T.toLowerCase()}. It shows how much loyalty goes up when ${T.toLowerCase()} goes up by 1. It is not a share.`, '0.44 does not stand anywhere in this output. Look for R², it stands above the table.', '0.52 does not stand anywhere in this output. Look for R², it stands above the table.'].map((t, i) => [i, t]).filter(([i]) => i !== ra));
      return { q: `The outcome is loyalty. R² = ${R}. The level is 5%.`, table: table(['Predictor', 'b', 'Beta', 'p-value', 'VIF'], rows.map((x) => [x[0], f2(x[1]), f2(x[2]), f3(x[3]), x[4].toFixed(1)])),
        parts: [{ label: 'Which predictor is the strongest?', o: names, a: names.indexOf(T), no: noFor(T, (x) => ({ [Q]: `${Q} has a beta of ${f2(x[2])}. That is only the second biggest.`, [P]: `${P} has a beta of ${neg(x[2])}. That is the closest to 0, so ${P.toLowerCase()} is the weakest.`, [V]: `${V} has a beta of only 0.09. Its VIF is high (${x[4].toFixed(1)}), but VIF shows overlap and not strength.` })[x[0]]), why: `${T} has the biggest beta (0.38) and is significant.` }, { label: 'How many predictors are significant?', o: ['1', '2', '3', '4'], a: 1, no: { 0: `You found only one, but there is one more. Both 0.001 and ${f3(row(Q)[3])} are below 0.05.`, 2: `You counted one too many. Two p-values are above 0.05: ${f3(row(P)[3])} (${P.toLowerCase()}) and ${f3(row(V)[3])} (${V.toLowerCase()}).`, 3: 'You counted all rows. A predictor is only significant if its p-value is below 0.05, and two of them are not.' }, why: `${T} (0.001) and ${Q.toLowerCase()} (${f3(row(Q)[3])}) are below 0.05. ${P} and ${V.toLowerCase()} are not.` }, { label: 'Which one overlaps too much with the others?', o: names, a: names.indexOf(V), no: noFor(V, (x) => `${x[0]} has a VIF of ${x[4].toFixed(1)}. ${x[4] < 3 ? 'That is below 3, so the overlap is no problem.' : 'That is between 3 and 5. You should be careful, but it is still below the limit of 5.'}`), why: `${V} has a VIF of ${row(V)[4].toFixed(1)}. Anything from 5 is a real problem. The VIF does not tell you which predictors it overlaps with. To find out, look at the correlations between the predictors.` }, { label: 'How much of loyalty does the model explain?', o: ['38%', '42%', '44%', '52%'], a: ra, no: rno, why: `R² = ${R}. So the model explains ${Math.round(R * 100)}% of the differences in loyalty.` }],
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
