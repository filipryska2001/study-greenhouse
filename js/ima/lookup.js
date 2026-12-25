// The limits a question needs, but does not give. Nobody can guess them, so the student can look them up.
// tLimits always stands with the question (also in the mock exam). The tables in LOOKUP open on a click (not in the mock exam).
import { table } from './kit.js';

export const tLimits = `<p class="imacap">Limits for the t-value (two-sided test, normal sample size)</p>${table(['Level', 'Significant if t is above'], [['10%', '1.65'], ['5%', '1.96'], ['1%', '2.58']])}`;

export const T = {
  person: table(['What you see', 'What to do'], [['A person skipped up to 15% of the questions', 'Keep'], ['A person skipped more than 15%', 'Take out'], ['The same answer on every question', 'Take out'], ['Much too fast to read the questions', 'Take out'], ['Answers that cannot both be true', 'Take out'], ['A click pattern, like 1, 2, 3, 1, 2, 3', 'Take out']]),
  first: table(['Number', 'Fine'], [['Missing answers in a question', 'below 5%: you can put in the mean'], ['Skewness', '−1 to +1: very good, −2 to +2: still accepted']]),
  normal: table(['Number', 'Very good', 'Still accepted'], [['Skewness', '−1 to +1', '−2 to +2'], ['Kurtosis', '−1 to +1', '−2 to +2']]),
  vif: table(['VIF', 'Meaning'], [['below 3', 'Fine'], ['from 3, but below 5', 'Be careful'], ['5 or more', 'Real problem']]),
  kmo: table(['Check', 'The data fits if'], [['KMO', '0.50 or higher'], ['Bartlett\'s test', 'p is below 0.05']]),
  cross: table(['Loading', 'Meaning'], [['below 0.40', 'Weak'], ['0.40 or more on one factor', 'The question belongs there'], ['0.40 or more on two factors', 'Cross-loading']]),
  loading: table(['Loading', 'What to do'], [['below 0.40', 'Delete the question'], ['from 0.40, but below 0.708', 'Delete it only if this lifts AVE or reliability above its limit'], ['0.708 or higher', 'Keep the question']]) + table(['Number', 'Limit'], [['AVE', '0.50 or higher'], ['Reliability', '0.70 or higher']]),
  rel: table(['Reliability', 'Meaning'], [['below 0.60', 'Too low'], ['from 0.60, but below 0.70', 'OK only in exploratory research'], ['0.70 to 0.90', 'Good'], ['above 0.90, but below 0.95', 'Not wanted: check if some questions say the same thing'], ['0.95 or more', 'Too high']]),
  ave: table(['Number', 'Limit'], [['AVE', '0.50 or higher']]),
  htmt: table(['The two constructs are', 'HTMT must be below'], [['clearly different ideas', '0.85'], ['close in meaning', '0.90']]),
  red: table(['Path in the redundancy analysis', 'Convergent validity'], [['0.708 or higher', 'OK'], ['below 0.708', 'Not OK']]),
  weight: table(['Weight', 'Loading', 'What to do'], [['significant', 'any', 'Keep'], ['not significant', '0.50 or higher', 'Keep'], ['not significant', 'below 0.50, but significant', 'In between: your theory decides'], ['not significant', 'below 0.50 and not significant', 'Think about deleting']]),
  r2: table(['R² is about', 'Name'], [['0.75', 'Substantial'], ['0.50', 'Moderate'], ['0.25', 'Weak']]),
  f2: table(['f²', 'Effect'], [['below 0.02', 'No effect'], ['from 0.02, but below 0.15', 'Small'], ['from 0.15, but below 0.35', 'Medium'], ['0.35 or more', 'Large']]),
  modf2: table(['f² of a moderation', 'Effect'], [['from 0.005, but below 0.01', 'Small'], ['from 0.01, but below 0.025', 'Medium'], ['0.025 or more', 'Large']]),
  predict: table(['Step', 'Rule'], [['1. Better than guessing the mean', 'All Q²predict values are above 0'], ['2. Compare the errors (RMSE)', 'Lower is better']]) + table(['PLS-SEM has the lower error for', 'Power to predict'], [['all questions', 'High'], ['half or more', 'Medium'], ['at least one, but fewer than half', 'Low'], ['none', 'None']]),
  d: table(['d', 'Effect'], [['below 0.1', 'Small'], ['from 0.1, but below 0.3', 'Medium'], ['from 0.3, but below 0.5', 'Large'], ['0.5 or more', 'Very large']]),
  nec: table(['Number', 'Needed for a necessary condition'], [['d', '0.1 or more'], ['p-value', 'below 0.05']]),
};
// question id → its table
const LOOKUP = {
  '3-clean': T.person, '3-table': T.first, '3-skew': T.normal, '5-table': T.vif, '5-vifwhat': T.vif, '5-viffix': T.vif, '6-kmo': T.kmo, '6-cross': T.cross, '6-table': T.cross,
  '8-low': T.loading, '8-rel': T.rel, '8-rel95': T.rel, '8-avewhat': T.ave, '8-table': T.ave, '8-htmt': T.htmt,
  '9-vif': T.vif, '9-redval': T.red, '9-keep': T.weight, '9-keepmc': T.weight, '10-r2lv': T.r2, '10-f2lv': T.f2, '10-plspredict': T.predict,
  '11-modf2': T.modf2, '13-dsize': T.d, '13-dread': T.nec,
};
export const lookup = (id) => (Object.hasOwn(LOOKUP, id) ? `<details class="imalook"><summary>Show the table with the limits</summary>${LOOKUP[id]}</details>` : '');
