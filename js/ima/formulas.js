// The formulas panel of Market Analytics: one short sheet per unit (key = unit number).
// Units 1 and 14 have no formulas. The rules and limits under the formulas are the cards of the unit (page.js).
import { sheet } from '../sheetlist.js';

const paths = [
  ['Indirect effect', 'a × b', '', 'Multiply the two paths on the way through the middle.'],
  ['Total effect', 'direct effect + indirect effect'],
];
export default {
  2: sheet([['Survey',
    ['Response rate', 'answers you can use ÷ people you asked', '', 'Times 100 gives percent.']]]),
  3: sheet([
    ['Middle and spread',
      ['Mean', 'sum of all answers ÷ number of answers'],
      ['Variance', 'sum of (answer − mean)² ÷ (n − 1)', '', 'n = the number of answers.'],
      ['Standard deviation', '√variance'],
      ['Range', 'highest − lowest']],
    ['Compare different scales',
      ['z-value', '(value − mean) ÷ standard deviation', '', 'Below 0 means below the mean.']]]),
  4: sheet([
    ['Tests',
      ['t-value', 'effect ÷ standard error', '', 'Leave a minus sign out when you compare t with a limit.'],
      ['Power', '1 − beta', '', 'beta = the chance to miss a real effect.']]]),
  5: sheet([
    ['The line',
      ['Predict Y', 'Y = b0 + b1 × X1 + b2 × X2 + …', '', 'b0 = the constant. b1 = how much Y changes when X1 goes up by 1. Multiply first, then add.'],
      ['Residual', 'real value − value from the line']],
    ['How good is the model?',
      ['Adjusted R²', '1 − (1 − R²) × (n − 1) ÷ (n − k − 1)', '', 'n = people, k = predictors.'],
      ['VIF', '1 ÷ (1 − R²)', '', 'Here R² shows how well the other predictors explain this predictor.']]]),
  6: sheet([
    ['Factors',
      ['Explained variance of a factor', 'eigenvalue ÷ number of questions', '', 'Times 100 gives percent.'],
      ['Communality of a question', 'loading 1² + loading 2² + …', '', 'Square its loading on every kept factor, then add.']]]),
  7: sheet([
    ['How many people?',
      ['Inverse square root method', 'n > (2.486 ÷ smallest path)²', '', 'For the 5% level (one-sided) and 80% power. Round up to a whole person.'],
      ['10-times rule', '10 × the most arrows that point at one construct', '', 'Only a rough guide.']]]),
  8: sheet([
    ['One question',
      ['Explained part', 'loading²'],
      ['Error', '1 − loading²']],
    ['Reliability',
      ["Cronbach's alpha", 'M ÷ (M − 1) × (1 − sum of the variances ÷ variance of the sum)', '', 'M = the number of questions. Variance of the sum = add up the answers of each person first, then take the variance.'],
      ['Composite reliability ρc', '(sum of the loadings)² ÷ ( (sum of the loadings)² + sum of the errors )', '', 'Add the loadings first, then square.']],
    ['Validity',
      ['AVE', 'sum of loading² ÷ number of questions', '', 'Square each loading first, then add.'],
      ['HTMT', 'average correlation between ÷ √(average inside the first × average inside the second)', '', 'Between = questions of two constructs. Inside = questions of the same construct.'],
      ['Fornell-Larcker', '√AVE of a construct, compared with its correlations with the others']]]),
  9: sheet([
    ['Bootstrapping',
      ['t-value', 'value ÷ bootstrap standard error', '', 'The value can be a path, a weight or a loading.']],
    ['Formative questions',
      ['VIF', '1 ÷ (1 − R²)', '', 'Here R² shows how well the other questions explain this question.']]]),
  10: sheet([
    ['Paths', ...paths],
    ['Effect size',
      ['f²', '(R² with − R² without) ÷ (1 − R² with)', '', 'With and without = the model with this predictor, and the model after you take it out.']]]),
  11: sheet([
    ['Mediation',
      ['Indirect effect', 'a × b', '', 'a = path from X to the mediator. b = path from the mediator to Y.'],
      paths[1],
      ['Share through the mediator', 'indirect ÷ total × 100', '', 'Only when both effects have the same sign.']],
    ['Moderation',
      ['Effect at a high moderator', 'simple effect + interaction', '', 'High = one standard deviation above the average.'],
      ['Effect at a low moderator', 'simple effect − interaction', '', 'Low = one standard deviation below the average. Minus a minus becomes plus.']]]),
  12: sheet([
    ['Importance and performance',
      ['Performance (0 to 100)', '(average − lowest) ÷ (highest − lowest) × 100', '', 'Lowest and highest = the ends of the scale, such as 1 and 7.']]]),
  13: sheet([
    ['Effect size',
      ['Scope (whole area)', '(highest X − lowest X) × (highest Y − lowest Y)'],
      ['d', 'empty area ÷ scope']],
    ['Reading the results',
      ['Ceiling accuracy', 'dots on or below the line ÷ all dots × 100'],
      ['From percent back to the scale', 'lowest + percent × (highest − lowest)', '', 'Write the percent as a decimal: 35% is 0.35.']]]),
};
