// Plain words for beginners: what the parts of a spreadsheet formula mean, and what the short names stand for.
// Both are made from the text on the page, so no exercise can forget them.

// ---- short names ----
// [name, in full, what it is in simple words]
const NAMES = {
  finance: [
    ['PV', 'present value', 'what money from later is worth today'], ['FV', 'future value', 'what money grows to later'],
    ['NPV', 'net present value', 'what all the cash flows are worth today, minus the cost'],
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
    ['CAPM', 'capital asset pricing model', 'a formula that gives the return a share should have for its risk'], ['SML', 'security market line', 'the line that shows this return for every beta'],
    ['WACC', 'weighted average cost of capital', 'the average return that lenders and owners together want'],
    ['M&M', 'Modigliani and Miller', 'two economists who studied if debt changes the value of a firm'],
    ['EURIBOR', 'Euro Interbank Offered Rate', 'an interest rate between banks that changes over time'],
    ['DKK', 'Danish kroner', ''], ['GBP', 'British pounds', ''], ['CEO', 'chief executive officer', 'the top boss of a firm'],
  ],
  bada: [
    ['EMV', 'expected monetary value', 'the average payoff if you could repeat the choice very many times'], ['EV', 'expected value', 'the average result, where likely results count more'],
    ['EVPI', 'expected value of perfect information', 'the most you should pay to know for sure what will happen'], ['EVSI', 'expected value of sample information', 'the most you should pay for a test or a survey'],
    ['CE', 'certainty equivalent', 'the sure amount that is just as good for you as the gamble'], ['EU', 'expected utility', 'the average utility, where likely results count more'],
    ['LP', 'linear programming', 'finding the best plan when all formulas are straight lines'], ['GRG', 'the Solver method for curved formulas', ''],
    ['EOQ', 'economic order quantity', 'the order size with the lowest yearly cost'], ['NPV', 'net present value', 'what all the cash flows are worth today, minus the cost'],
    ['DKK', 'Danish kroner', ''], ['GB', 'gigabyte', 'an amount of data'],
  ],
};
const text = (t) => String(t ?? '').replace(/<(code|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<sub>|<\/sub>/g, '_').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&');
const rx = (k) => new RegExp(`(?<![A-Za-z0-9&Δ/])${k.replace(/[/]/g, '\\/')}s?(?![A-Za-z0-9&(])`);
// the short names that stand in a text; skip = text where they were already explained
export function namesIn(course, t, skip = '') {
  const a = text(t), b = text(skip);
  return (NAMES[course] || []).filter(([k]) => rx(k).test(a) && !(b && rx(k).test(b)));
}
// what a student sees before any help: the question, the answer boxes and the labels of the numbers
export const askText = (ex) => [ex.text, ...ex.answers.map((a) => a.label), ...(ex.data || []).flat().filter((v) => typeof v === 'string')].join(' ; ');
const amp = (t) => t.replace(/&/g, '&amp;');
export const namesHTML = (list) => (list.length ? `<details class="shortn"><summary>Short names: ${list.map(([k]) => amp(k)).join(', ')}</summary><ul>${list.map(([k, full, what]) => `<li><b>${amp(k)}</b> = ${full}${what ? `: ${what}` : ''}</li>`).join('')}</ul></details>` : '');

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
  LN: 'LN is the natural logarithm. It undoes “e to the power of”.',
  EXP: 'EXP(x) means e to the power of x, where e ≈ 2.718.',
  SQRT: 'SQRT is the square root.',
  ABS: 'ABS takes away the minus sign, so you only see the size.',
  SUMPRODUCT: 'SUMPRODUCT multiplies the two lists row by row and adds up the results.',
  'NORM.INV': 'NORM.INV gives a value from a bell curve. In the brackets: the chance of being at or below the value, the mean, the standard deviation.',
  'NORM.S.INV': 'NORM.S.INV gives the z-value: how many standard deviations from the mean you must go to reach this chance.',
  COUNTIF: 'COUNTIF counts the cells that pass the test in quotation marks.',
  SLOPE: 'SLOPE gives how steep the best straight line is. In the brackets: first the y-values, then the x-values.',
  INTERCEPT: 'INTERCEPT gives where the best straight line starts (the y-value at x = 0). In the brackets: first the y-values, then the x-values.',
  RSQ: 'RSQ gives R squared: how well the straight line fits, from 0 (not at all) to 1 (perfectly).',
  'PERCENTILE.INC': 'PERCENTILE.INC gives the value that has this share of the list below it.',
  VLOOKUP: 'VLOOKUP looks for a value in the first column of a table and gives back the number from another column of that row. In the brackets: the value, the table, which column, and 1 for “the last row that is not higher” or 0 for “exactly this value”.',
  MATCH: 'MATCH gives the place of a value in a list. The 0 at the end means “exactly this value”.',
  INDEX: 'INDEX gives the value that stands at a certain place in a list.',
  RAND: 'RAND() gives a random number between 0 and 1.',
  ROUNDUP: 'ROUNDUP rounds up. The number after the comma is how many decimals you keep.',
  ROUNDDOWN: 'ROUNDDOWN rounds down. The number after the comma is how many decimals you keep.',
  'STDEV.S': 'STDEV.S is the standard deviation: how far the numbers normally are from their mean.',
  STDEV: 'STDEV is the standard deviation: how far the numbers normally are from their average. It divides by n − 1.',
  VAR: 'VAR is the variance: the standard deviation squared. It divides by n − 1.',
};
// sentences that explain a formula, the most important first
export function formulaNotes(f0) {
  const f = String(f0 || '').replace(/−/g, '-'), out = [];
  for (const { fn, args, after, before } of calls(f)) {
    if (FIN[fn]) {
      const [title, parts] = FIN[fn], n = Math.min(args.length, 4), amounts = parts.map((_, i) => i).filter((i) => i < n && i !== 0 && !(i === 1 && ['FV', 'PV', 'PMT'].includes(fn)));
      out.push(`${title}. In the brackets: ${parts.slice(0, n).join(', ')}.`);
      const pay = parts.indexOf('payment every period');
      if (pay >= 0 && pay < n && zero(args[pay])) out.push('The 0 means that there is no payment every period.');
      if (fn === 'PMT' && zero(args[2])) out.push('The 0 means that you start with nothing.');
      if (['PV', 'FV'].includes(fn) && args.length === 5 && zero(args[3])) out.push('The 0 means that there is no extra amount besides the payments.');
      if (args.length === 5 && args[4] === '1') out.push('The 1 at the end means that you pay at the start of each period. Without it, Excel thinks you pay at the end.');
      if (fn === 'RATE' || fn === 'NPER') { if (amounts.some((i) => neg(args[i]))) out.push('The minus sign marks money you pay. The amounts without a minus are money you get. Excel needs both signs here, or it shows an error.'); }
      else if (amounts.some((i) => neg(args[i])) || neg(before.slice(-1))) out.push(SIGN);
      else if (amounts.some((i) => /^PMT\(/.test(args[i]))) out.push('PMT gives a number with a minus. So here the result comes out as a plus without an extra minus sign.');
    } else if (fn === 'NPV') {
      out.push('NPV moves each cash flow back to today and adds them up. In the brackets: the rate, then the cash flows. Excel sees the first one as year 1.');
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
