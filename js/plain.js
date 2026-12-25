// Plain words for beginners: what the parts of a spreadsheet formula mean, and what the short names stand for.
// Both are made from the text on the page, so no exercise can forget them.

// ---- short names ----
// [name, in full, what it is in simple words]
const NAMES = {
  finance: [
    ['PV', 'present value', 'what money from later is worth today'], ['FV', 'future value', 'what money grows to later'],
    ['NPV', 'net present value', 'all cash flows moved back to today and added up. If there is a cost, it is taken off'],
    ['IRR', 'internal rate of return', 'the yearly return the project itself gives'],
    ['MIRR', 'modified internal rate of return', 'an IRR where minus amounts are first moved to another year'],
    ['PI', 'profitability index', 'value today of the later cash flows for each 1 you pay'],
    ['AAR', 'average accounting return', 'average yearly profit divided by the average book value'],
    ['EAR', 'effective annual rate', 'what you really earn or pay in a full year'],
    ['APR', 'annual percentage rate', 'the quoted yearly rate, before interest on interest'],
    ['DCF', 'discounted cash flow', 'moving later cash back to its value today'],
    ['YTM', 'yield to maturity', 'the yearly return if you buy the bond today and keep it to the end'],
    ['CF', 'cash flow', 'money that comes in or goes out'],
    ['COGS', 'cost of goods sold', 'what it cost to make or buy the goods'], ['SG&A', 'selling, general and administrative costs', 'the cost of selling and of running the office'],
    ['EBIT', 'earnings before interest and taxes', 'the profit before interest and tax'], ['EBT', 'earnings before taxes', 'the profit after interest, but before tax'],
    ['NI', 'net income', 'the profit after interest and tax'], ['OCF', 'operating cash flow', 'cash from the daily business'],
    ['NWC', 'net working capital', 'current assets minus current liabilities'], ['ΔNWC', 'change in net working capital', 'this year minus last year'],
    ['TA', 'total assets', 'everything the firm owns'], ['TL', 'total liabilities', 'everything the firm owes'], ['TD', 'total debt', 'everything the firm owes'], ['TE', 'total equity', 'what belongs to the owners'],
    ['CA', 'current assets', 'cash and things that become cash within a year'], ['CL', 'current liabilities', 'bills to pay within a year'], ['NFA', 'net fixed assets', 'buildings and machines, after depreciation'], ['LTD', 'long-term debt', 'loans that run longer than a year'],
    ['D/E', 'debt divided by equity', 'how much debt there is for each 1 of the owners’ money'],
    ['ROA', 'return on assets', 'net income divided by total assets'], ['ROE', 'return on equity', 'net income divided by equity'],
    ['EPS', 'earnings per share', 'net income divided by the number of shares'],
    ['CAPM', 'capital asset pricing model', 'a formula that gives the return a share should have for its risk'], ['SML', 'security market line', 'a line in a picture. For every beta it shows the return a share should have'],
    ['WACC', 'weighted average cost of capital', 'the average return that lenders and owners together want'],
    ['M&M', 'Modigliani and Miller', 'two economists who studied if debt changes the value of a firm'],
    ['EURIBOR', 'Euro Interbank Offered Rate', 'an interest rate between banks that changes over time'],
    ['ln', 'natural logarithm', 'it undoes “e to the power of”. e is a fixed number, about 2.718'], ['Σ', 'add up', ''],
    ['DKK', 'Danish kroner', ''], ['GBP', 'British pounds', ''], ['CEO', 'chief executive officer', 'the top boss of a firm'],
  ],
  bada: [
    ['EMV', 'expected monetary value', 'the average payoff if you could repeat the choice very many times'], ['EV', 'expected value', 'the average result, where likely results count more'],
    ['EVPI', 'expected value of perfect information', 'the most you should pay to know for sure what will happen'], ['EVSI', 'expected value of sample information', 'the most you should pay for a test or a survey'],
    ['CE', 'certainty equivalent', 'the sure amount that is just as good for you as the gamble'], ['EU', 'expected utility', 'the average utility, where likely results count more'],
    ['LP', 'linear programming', 'finding the best plan when all formulas are straight lines'], ['GRG', 'the Solver method for curved formulas', ''],
    ['EOQ', 'economic order quantity', 'the order size with the lowest yearly cost'], ['NPV', 'net present value', 'all cash flows moved back to today and added up. If there is a cost, it is taken off'],
    ['sd', 'standard deviation', 'how far the numbers normally are from their average'], ['ln', 'natural logarithm', 'it undoes “e to the power of”. e is a fixed number, about 2.718'], ['Σ', 'add up', ''],
    ['DKK', 'Danish kroner', ''], ['GB', 'gigabyte', 'an amount of data'],
  ],
};
// Market Analytics: words and short names, with the unit where the student learns them.
// [name, meaning, unit]. A plain word is written in small letters and also matches with an -s.
export const IMA = [
  ['construct', 'something you cannot measure directly, like trust. You measure it with several questions', 1],
  ['indicator', 'one question in the survey that measures a construct', 1],
  ['item', 'another word for indicator: one question in the survey', 1],
  ['straight-lining', 'somebody clicks the same number for every question', 3],
  ['p-value', 'the chance to see a difference this big by luck, if there is really no difference. Below 0.05 = significant', 4],
  ['H0', 'the null hypothesis: “there is no effect”. A small p-value lets you reject it', 4],
  ['ANOVA', 'analysis of variance: a test that compares the means of three or more groups', 4],
  ['standard error', 'how much a result moves by luck from one sample to the next. Low is good', 9],
  ['power', 'the chance that your test finds an effect that is really there', 7],
  ['VIF', 'variance inflation factor: shows if two predictors say almost the same thing. Low is good', 5],
  ['R²', 'the share of the outcome that the model explains, from 0 to 1', 5],
  ['residual', 'the real value minus the value the model predicts', 5],
  ['OLS', 'ordinary least squares: the normal way to find the regression line', 5],
  ['KMO', 'Kaiser-Meyer-Olkin number: do the questions have enough in common for a factor analysis?', 6],
  ['PCA', 'principal component analysis: makes many questions into a few numbers', 6],
  ['eigenvalue', 'how many questions one factor is worth', 6],
  ['communality', 'how much of one question all the kept factors explain together', 6],
  ['loading', 'how strongly a question belongs to its factor or construct, mostly between 0 and 1', 6],
  ['Cronbach', 'a number that shows if the questions of one construct fit together', 6],
  ['SEM', 'structural equation modelling: many regressions at once, with constructs', 7],
  ['PLS-SEM', 'partial least squares SEM: the main method of this course. It tries to explain as much of the outcome as possible', 7],
  ['CB-SEM', 'covariance-based SEM: the other kind. It tests if a whole theory fits the data', 7],
  ['reflective', 'the construct shows itself in the questions. If it goes up, all questions go up', 7],
  ['formative', 'the questions build the construct, like parts of a whole. One can go up without the others', 7],
  ['path', 'an arrow between two constructs. Its number says how strong the link is', 7],
  ['exogenous', 'no arrow points at this construct, so the model does not explain it', 7],
  ['endogenous', 'at least one arrow points at this construct, so the model explains it', 7],
  ['measurement model', 'the part of the model with the constructs and their questions. Also called outer model', 7],
  ['structural model', 'the part of the model with the arrows between the constructs. Also called inner model', 7],
  ['AVE', 'average variance extracted: how much of its questions a construct explains on average', 8],
  ['HTMT', 'heterotrait-monotrait ratio: shows if two constructs are really different. Low is good', 8],
  ['outer loading', 'the name that SmartPLS uses for a loading', 8],
  ['convergent validity', 'the questions of one construct really measure the same idea', 8],
  ['discriminant validity', 'two constructs are really two different things', 8],
  ['bootstrapping', 'the computer draws thousands of new samples from your own data, to see how much a result moves by luck', 9],
  ['weight', 'how much one question adds to its construct when you also count the other questions. SmartPLS says outer weight', 9],
  ['redundancy analysis', 'a check for a formative construct: compare it with one overall question about the same idea', 9],
  ['f²', 'the size of one effect: how much R² falls without this predictor, divided by the part that the model does not explain (1 − R²)', 10],
  ['RMSE', 'root mean squared error: the typical size of the prediction errors. Low is good', 10],
  ['MAE', 'mean absolute error: the average size of the prediction errors. Low is good', 10],
  ['BIC', 'Bayesian information criterion: a number to compare models. The lowest one wins', 10],
  ['PLSpredict', 'a check of how well the model predicts people it has not seen before', 10],
  ['Q²predict', 'shows if the model predicts better than just guessing the mean', 10],
  ['mediator', 'a construct in the middle: X changes it, and it changes Y', 11],
  ['moderator', 'something that makes the link between X and Y stronger or weaker', 11],
  ['total effect', 'the direct effect plus all indirect effects', 11],
  ['indirect effect', 'the effect that goes through a mediator: X changes the mediator, and the mediator changes Y', 11],
  ['interaction', 'the effect of X is not the same for everybody. It depends on a moderator', 11],
  ['MGA', 'multigroup analysis: compares the paths of two groups', 12],
  ['MICOM', 'three checks that a construct means the same in both groups', 12],
  ['permutation', 'the computer mixes the data at random many times, to see what luck alone can give', 12],
  ['IPMA', 'importance-performance map: shows where more effort helps the most', 12],
  ['FIMIX', 'finite mixture PLS: looks for hidden groups of people in the data', 12],
  ['NCA', 'necessary condition analysis: looks for things you must have, or the outcome cannot be high', 13],
  ['CE-FDH', 'ceiling envelopment, free disposal hull: a ceiling line like stairs', 13],
  ['CR-FDH', 'ceiling regression, free disposal hull: a straight ceiling line', 13],
  ['ceiling line', 'the line in NCA between the empty corner and the dots', 13],
  ['scope', 'in NCA: the whole area where dots could be, from the lowest to the highest X and Y', 13],
  ['bottleneck', 'in NCA: something you must have enough of, or the outcome stays low', 13],
  ['Levene', 'Levene’s test: do the answers spread equally in the two groups? A p below 0.05 means no', 4],
  ['F-test', 'is the regression model as a whole better than no model? A p below 0.05 means yes', 5],
];
const text = (t) => String(t ?? '').replace(/<(code|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<sub>|<\/sub>/g, '_').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
const rx = (k) => new RegExp(`(?:^|[^A-Za-z0-9&Δ/])${k.replace(/[/]/g, '\\/')}s?(?![A-Za-z0-9&])`);
// the short names that stand in a text; skip = text where they were already explained
export function namesIn(course, t, skip = '') {
  const a = text(t), b = text(skip);
  return (NAMES[course] || []).filter(([k]) => rx(k).test(a) && !(b && rx(k).test(b)));
}
// what a student sees before any help: the question, the answer boxes and the labels of the numbers
// all short names of a lesson, for the end of the lesson or formula page
export const lessonNames = (course, html) => namesHTML(namesIn(course, html));
export const askText = (ex) => [ex.text, ...ex.answers.map((a) => a.label), ...(ex.data || []).flat().filter((v) => typeof v === 'string')].join(' ; ');
const amp = (t) => t.replace(/&/g, '&amp;');
export const namesHTML = (list) => (list.length ? `<details class="shortn"><summary>Short names: ${list.map(([k]) => amp(k)).join(', ')}</summary><ul>${list.map(([k, full, what]) => `<li><b>${amp(k)}</b> = ${full}${what ? `: ${what}` : ''}</li>`).join('')}</ul></details>` : '');

// words in a Market Analytics text; before = only words from earlier units (so a question never gives its own answer away)
export function imaWords(t, { before = 99, skip = '' } = {}) {
  const find = (k, s) => new RegExp(`(?:^|[^A-Za-z0-9-])${k}${/[a-z]$/.test(k) ? '(s|es)?' : 's?'}(?![A-Za-z0-9-])`, /^[a-z]/.test(k) ? 'i' : '').test(s);
  const a = text(t), b = text(skip);
  return IMA.filter(([k, , u]) => u < before && find(k, a) && !(b && find(k, b)));
}
export const wordsHTML = (list) => (list.length ? `<details class="shortn"><summary>Words to know: ${list.map(([k]) => k).join(', ')}</summary><ul>${list.map(([k, what]) => `<li><b>${k}</b> = ${what}</li>`).join('')}</ul></details>` : '');

// ---- the parts of a formula ----
// takes a formula apart: every function in it with its arguments
function calls(f) {
  const out = [], re = /([A-Z][A-Z0-9.]*)\(/g; let m;
  while ((m = re.exec(f))) {
    let d = 0, cur = '', args = [], i = re.lastIndex;
    for (; i < f.length; i++) { const c = f[i];
      if (c === ')' && d === 0) break;
      if ('(['.includes(c)) d++; else if (')]'.includes(c)) d--;
      if (c === ',' && d === 0) { args.push(cur.trim()); cur = ''; } else cur += c; }
    args.push(cur.trim()); out.push({ fn: m[1], args, after: f.slice(i + 1).trim(), before: f.slice(0, m.index) });
  }
  return out;
}
const neg = (a) => /^[-−]/.test(a || ''), zero = (a) => a === '0';
const SIGN = 'The minus sign is an Excel rule: money you pay and money you get must have opposite signs. With the minus here, the result comes out as a plus.';
const FIN = {
  FV: ['FV = future value', ['rate per period', 'number of periods', 'payment every period', 'amount at the start']],
  PV: ['PV = present value (the value today)', ['rate per period', 'number of periods', 'payment every period', 'one amount at the end']],
  PMT: ['PMT = the payment every period', ['rate per period', 'number of periods', 'amount at the start (the loan)', 'amount at the end (the goal)']],
  RATE: ['RATE = the interest rate per period', ['number of periods', 'payment every period', 'amount at the start', 'amount at the end']],
  NPER: ['NPER = the number of periods', ['rate per period', 'payment every period', 'amount at the start', 'amount at the end']],
};
const ONE = {
  EFFECT: 'EFFECT turns a quoted yearly rate into the effective annual rate. In the brackets: the quoted rate, then how many times a year interest is added.',
  NORMSDIST: 'NORMSDIST gives the area under the bell curve to the left of a number. It is always between 0 and 1. The course writes it as N(d).',
  LN: 'LN is the natural logarithm. It undoes “e to the power of”. This e is a fixed number, about 2.718.',
  EXP: 'EXP(x) means e to the power of x, where e ≈ 2.718.',
  SQRT: 'SQRT is the square root.',
  ABS: 'ABS takes away the minus sign, so you only see the size.',
  SUMPRODUCT: 'SUMPRODUCT multiplies the lists pair by pair (first with first, second with second) and adds up the results.',
  'NORM.INV': 'NORM.INV gives a value from a bell curve. In the brackets: the chance of being at or below the value, the mean, the standard deviation.',
  'NORM.S.INV': 'NORM.S.INV gives the z-value: how many standard deviations from the mean you must go to reach this chance.',
  COUNTIF: 'COUNTIF counts the cells that pass the test, such as “at least 100”.',
  SLOPE: 'SLOPE gives how steep the best straight line is. In the brackets: first the y-values, then the x-values.',
  INTERCEPT: 'INTERCEPT gives where the best straight line starts (the y-value at x = 0). In the brackets: first the y-values, then the x-values.',
  RSQ: 'RSQ gives R squared: how well the straight line fits, from 0 (not at all) to 1 (perfectly).',
  'PERCENTILE.INC': 'PERCENTILE.INC gives the value that has this share of the list below it. If that place falls between two numbers of the list, Excel takes a point between them.',
  VLOOKUP: 'VLOOKUP looks for a value in the first column of a table and gives back the number from another column of that row. In the brackets: the value, the table, which column, and maybe a last number: 0 means “exactly this value”. With 1, or with nothing, Excel takes the last row that is not higher than the value.',
  MATCH: 'MATCH gives the place of a value in a list. The 0 at the end means “exactly this value”.',
  INDEX: 'INDEX gives the value that stands at a certain place in a list.',
  RAND: 'RAND() gives a random number between 0 and 1.',
  ROUND: 'ROUND rounds to the nearest number. The number after the comma is how many decimals you keep, so 0 gives a whole number.',
  ROUNDUP: 'ROUNDUP rounds up. The number after the comma is how many decimals you keep.',
  ROUNDDOWN: 'ROUNDDOWN rounds down. The number after the comma is how many decimals you keep.',
  'STDEV.S': 'STDEV.S is the standard deviation: how far the numbers normally are from their mean.',
  STDEV: 'STDEV is the standard deviation: how far the numbers normally are from their average. It divides by n − 1, where n is how many numbers there are.',
  VAR: 'VAR is the variance: the standard deviation squared. It divides by n − 1, where n is how many numbers there are.',
};
// sentences that explain a formula, the most important first
export function formulaNotes(f0) {
  const f = String(f0 || '').replace(/−/g, '-'), out = [];
  for (const { fn, args, after, before } of calls(f)) {
    if (FIN[fn]) {
      const [title, parts] = FIN[fn], n = Math.min(args.length, 4), amounts = parts.map((_, i) => i).filter((i) => i < n && i !== 0 && !(i === 1 && ['FV', 'PV', 'PMT'].includes(fn)));
      out.push(`${title}. In the brackets: ${parts.slice(0, n).join(', ')}${args.length === 5 ? ', and when you pay' : ''}.`);
      const pay = parts.indexOf('payment every period');
      if (pay >= 0 && pay < n && zero(args[pay])) out.push('The 0 means that there is no payment every period.');
      if (fn === 'PMT' && zero(args[2])) out.push('The 0 means that you start with nothing.');
      if (['PV', 'FV'].includes(fn) && args.length === 5 && zero(args[3])) out.push('The 0 means that there is no extra amount besides the payments.');
      if (args.length === 5 && args[4] === '1') out.push('The 1 at the end means that you pay at the start of each period. Without it, Excel thinks you pay at the end.');
      if (args.length === 5 && zero(args[4])) out.push('The 0 at the end means that you pay at the end of each period.');
      if (fn === 'RATE' || fn === 'NPER') { if (amounts.some((i) => neg(args[i]))) out.push('The minus sign marks money you pay. The amounts without a minus are money you get. Excel needs both signs here, or it shows an error.'); }
      else if (amounts.some((i) => neg(args[i])) || neg(before.slice(-1))) out.push(SIGN);
      else if (amounts.some((i) => /^PMT\(/.test(args[i]))) out.push('PMT gives a number with a minus. So here the result comes out as a plus without an extra minus sign.');
    } else if (fn === 'NPV') {
      out.push('NPV moves each cash flow back in time and adds them up. In the brackets: the rate, then the cash flows. The result is the value one year before the first cash flow. If that one comes in year 1, this is the value today.');
      if (args.slice(1).some(zero)) out.push('The 0 stands for a year without a known payment. It keeps the later payments in the right year.');
      if (/^[+-]/.test(after) || /[+-]$/.test(before)) out.push('The amount of year 0 is already money of today, so it stands outside the brackets.');
    } else if (fn === 'IRR') {
      out.push('IRR searches for the rate that makes the NPV exactly 0. In the brackets: all cash flows, also year 0.');
      if (args.length > 1) out.push('The last number is a first guess. It tells Excel where to start searching.');
    } else if (fn === 'MAX' && args.length === 2 && args.some(zero)) out.push('MAX takes the larger of the two numbers. With a 0 in it, the result can never go below 0.');
    else if (fn === 'MIN' && args.length === 2) out.push('MIN takes the smaller of the two numbers.');
    else if (fn === 'IF' && args.length === 3) out.push('IF asks a question. In the brackets: the test, the result if it is true, the result if it is not true.');
    else if (ONE[fn]) out.push(ONE[fn]);
  }
  if (/"[<>=]+"&/.test(f)) out.push('The & sign glues the test and the cell together. So ">="&B2 means “at least the number in B2”.');
  if (/SUMPRODUCT\([^)]*\([A-Z$]+\d[^)]*[=<>]/.test(f)) out.push('A test in brackets, such as (A1:A5>0), counts as 1 when it is true and as 0 when it is not. So the rows that fail the test drop out of the sum.');
  if (/\$[A-Z]?\$?\d|\$[A-Z]/.test(f)) out.push('A $ sign keeps that cell fixed when you fill the formula down. Cells without $ move along one row at a time.');
  return [...new Set(out)];
}
// keeps track of what was already said, so a long solution does not repeat itself
export function noteOnce() { const told = new Set(); return (x) => formulaNotes(x).filter((t) => !told.has(t) && told.add(t)).join(' '); }
// gives every solution step with a formula its explanation (st.w)
export const withNotes = (steps) => { const once = noteOnce(); return steps.map((st) => { const w = st.x && !st.w ? once(st.x) : ''; return w ? { ...st, w } : st; }); };
export const noteHTML = (w) => (w ? `<div class="xlw muted small">${w}</div>` : '');
// the same for a hint that is ready-made HTML: the explanations stand under the list
export function hintNotes(html) {
  const once = noteOnce(), all = [...String(html).matchAll(/<code>([\s\S]*?)<\/code>/g)].map((m) => m[1].replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')).filter((x) => x.startsWith('=')).map(once).filter(Boolean);
  return all.length ? `${html}<div class="xlw muted small"><b>What the formula parts mean:</b> ${all.join(' ')}</div>` : html;
}
