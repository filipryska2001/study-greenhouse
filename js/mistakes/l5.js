// Typical mistakes for lecture 5 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l5.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { last, e11, two, before } from './last.js';
import { SheetModel } from '../sheet.js';
const LIB = {
  // <lib real-premium>
  'real-premium': function lib(ex, d, ref) {
    const rows = ex.data.map((r, i) => [String(r[0]), i + 1]).filter(([l]) => /^Return year \d+$/.test(l)).map(([, i]) => 'B' + i);
    const k = rows.length, rng = `${rows[0]}:${rows[k - 1]}`, short = `${rows[0]}:${rows[k - 2]}`;
    const inf = d.at(/Inflation/), tb = d.at(/Treasury bill/);
    const geo = `(${rows.map((c) => `(1+${c})`).join('*')})^(1/${k})`;
    return [
      // D1: average nominal return
      { id: 'nom-geometric', step: 'D1', wrong: `=${geo}-1`,
        why: 'You worked out the geometric (compound) average by multiplying the growth factors of all years and taking the root. The question asks for the plain average return of the years, which is simply their sum divided by the number of years.',
        fix: 'Use the plain average of the yearly returns: =AVERAGE of the return cells.' },
      { id: 'nom-geometric-no-minus1', step: 'D1', wrong: `=${geo}`,
        why: 'You took the root of the multiplied growth factors but did not subtract 1 at the end, so the cell shows a growth factor (a bit above 1), not a return. Also, the question wants the plain average, not the compound one.',
        fix: 'Use the plain average of the yearly returns: =AVERAGE of the return cells.' },
      { id: 'nom-sum-only', step: 'D1', wrong: `=SUM(${rng})`,
        why: 'You added up the yearly returns but did not divide by the number of years. The total of several years is not an average return per year.',
        fix: 'Divide the sum by the number of years, or simply use =AVERAGE of the return cells.' },
      { id: 'nom-divide-years-minus1', step: 'D1', wrong: `=SUM(${rng})/${k - 1}`,
        why: 'You divided the sum of the returns by one year fewer than there are. Dividing by "number of years minus 1" belongs to the variance, not to the average.',
        fix: 'Divide by the full number of years, or use =AVERAGE of the return cells.' },
      { id: 'nom-left-out-last-year', step: 'D1', wrong: `=AVERAGE(${short})`,
        why: 'Your range for the average stops one year too early, so the last year\'s return is left out.',
        fix: 'Make the range cover every yearly return, from the first year to the last.' },
      { id: 'nom-include-tbill', step: 'D1', wrong: `=AVERAGE(${rng},${tb})`,
        why: 'Your average also includes the Treasury bill return. That is the return of a different, safe investment, not one of the share index\'s yearly returns.',
        fix: 'Average only the share index returns of the years.' },
      { id: 'nom-times-inflation', step: 'D1', wrong: `=AVERAGE(${rng})*(1+${inf})`,
        why: 'You grew the average return by the inflation rate. The yearly returns are already nominal (measured in money of each year), so they must not be changed.',
        fix: 'For the nominal return just average the yearly returns, with no inflation in the formula.' },
      // D2: average real return
      { id: 'real-subtract', step: 'D2', wrong: `=D1-${inf}`,
        why: 'You found the real return by simply subtracting inflation (from the average, or from each year before averaging). That is only a rough shortcut; the exact real return divides the growth factors: money grows by (1 + nominal return) while prices grow by (1 + inflation).',
        fix: 'Real return = (1 + nominal return) / (1 + inflation) − 1.' },
      { id: 'real-multiply', step: 'D2', wrong: `=(1+D1)*(1+${inf})-1`,
        why: 'You multiplied by (1 + inflation) instead of dividing by it. Rising prices make your money buy less, so inflation must be taken out, which means dividing.',
        fix: 'Real return = (1 + nominal return) / (1 + inflation) − 1.' },
      { id: 'real-no-one-plus', step: 'D2', wrong: `=D1/(1+${inf})`,
        why: 'You divided the return itself by (1 + inflation) and left out the "1 +" in front of the return and the "− 1" at the end. The division only works with growth factors (1 + rate), and the −1 turns the factor back into a rate.',
        fix: 'Real return = (1 + nominal return) / (1 + inflation) − 1.' },
      { id: 'real-divide-twice', step: 'D2', wrong: `=(1+D1)/(1+${inf})^2-1`,
        why: 'You divided by (1 + inflation) twice, so inflation is taken out two times. The returns are averages per year, so one year of inflation is removed once.',
        fix: 'Divide by (1 + inflation) only once: (1 + nominal return) / (1 + inflation) − 1.' },
      { id: 'real-brackets', step: 'D2', wrong: `=(1+D1)/1+${inf}-1`,
        why: 'Your real return comes out as the nominal return PLUS inflation. This usually happens when the brackets around (1 + inflation) are missing: without them the spreadsheet divides by 1 only and then adds the inflation rate. Inflation must be taken out, not added.',
        fix: 'Put brackets around the divisor: (1 + nominal return) / (1 + inflation) − 1.' },
      { id: 'real-minus-inflation-end', step: 'D2', wrong: `=(1+D1)/(1+${inf})-${inf}`,
        why: 'At the end you subtracted the inflation rate instead of 1. After dividing the growth factors you have the real growth factor, and subtracting 1 turns it into the real return; inflation is already taken out by the division.',
        fix: 'End the formula with − 1: (1 + nominal return) / (1 + inflation) − 1.' },
      { id: 'real-from-year1', step: 'D2', wrong: `=(1+${rows[0]})/(1+${inf})-1`,
        why: 'You used only the return of year 1. The question asks for the average over ALL the years, so the returns of the other years are missing.',
        fix: 'Use the returns of ALL the years. Then take the inflation out: 1 plus the return, divided by 1 plus the inflation, minus 1.' },
      { id: 'real-tbill-as-inflation', step: 'D2', wrong: `=(1+D1)/(1+${tb})-1`,
        why: 'You divided by (1 + Treasury bill return) instead of (1 + inflation). The real return removes the rise in shop prices (inflation); the Treasury bill return is only used for the risk premium.',
        fix: 'Divide by (1 + inflation): (1 + nominal return) / (1 + inflation) − 1.' },
      // D3: average risk premium
      { id: 'prem-from-real', step: 'D3', wrong: `=D2-${tb}`,
        why: 'You took the real return minus the Treasury bill return. The Treasury bill return is a nominal return (it is not adjusted for inflation), so it must be compared with the nominal share return.',
        fix: 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged).' },
      { id: 'prem-minus-inflation', step: 'D3', wrong: `=D1-${inf}`,
        why: 'You subtracted inflation instead of the Treasury bill return. The risk premium is the extra return over a safe investment, and the safe investment here is the Treasury bill.',
        fix: 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged).' },
      { id: 'prem-real-minus-inflation', step: 'D3', wrong: `=D2-${inf}`,
        why: 'You took the real return and subtracted inflation. The risk premium compares the share return with the safe Treasury bill return: nominal return minus Treasury bill return.',
        fix: 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged).' },
      { id: 'prem-minus-both', step: 'D3', wrong: `=D1-${tb}-${inf}`,
        why: 'You subtracted inflation as well as the Treasury bill return. Both returns are nominal, so inflation affects them both and drops out of the difference; it must not be taken off again.',
        fix: 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged), nothing else.' },
      { id: 'prem-growth-ratio', step: 'D3', wrong: `=(1+D1)/(1+${tb})-1`,
        why: 'You divided the growth factors (as for the real return) instead of taking a difference. The risk premium is defined as a plain difference: share return minus Treasury bill return.',
        fix: 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged).' },
      { id: 'prem-plain-ratio', step: 'D3', wrong: `=D1/${tb}-1`,
        why: 'You divided the share return by the Treasury bill return. That shows how many times larger one return is, not how many percentage points extra the shares gave. The risk premium is a difference.',
        fix: 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged).' },
      { id: 'prem-from-year1', step: 'D3', wrong: `=${rows[0]}-${tb}`,
        why: 'You used the first year\'s return instead of the average nominal return of all years.',
        fix: 'Risk premium = average nominal return (from the first step) − Treasury bill return.' },
      { id: 'prem-wrong-way', step: 'D3', wrong: `=${tb}-D1`,
        why: 'You subtracted the wrong way round: Treasury bill return minus share return. The premium is what shares gave above the safe return, so the share return comes first.',
        fix: 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged).' },
    ];
  },
  // </lib real-premium>,
  // <lib mean-sd>
  'mean-sd': function lib(ex, d, ref) {
    const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const a = ex.data.map((row) => d.at(new RegExp('^' + esc(String(row[0])) + '$')));
    const k = a.length, rng = `${a[0]}:${a[k - 1]}`, short = `${a[0]}:${a[k - 2]}`;
    const num = (c) => { const r = String(d.raw[c]); return parseFloat(r) / (/%/.test(r) ? 100 : 1); };
    const vals = a.map(num), mean = vals.reduce((s, x) => s + x, 0) / k;
    const sq = (f) => a.map(f).join('+');
    const L = [
      // D1: average return
      { id: 'mean-geometric', step: 'D1', wrong: `=(${a.map((c) => `(1+${c})`).join('*')})^(1/${k})-1`,
        why: 'You used the geometric (compound) average of the growth factors. For the variance and standard deviation the distances are measured from the plain average, which is the sum of the returns divided by the number of years.',
        fix: 'Use the plain average: =AVERAGE of the return cells.' },
      { id: 'mean-sum-only', step: 'D1', wrong: `=SUM(${rng})`,
        why: 'You added up the returns but did not divide by the number of years, so this is a total, not an average.',
        fix: 'Divide by the number of years, or use =AVERAGE of the return cells.' },
      { id: 'mean-divide-years-minus1', step: 'D1', wrong: `=SUM(${rng})/${k - 1}`,
        why: 'You divided the sum of the returns by one less than the number of years. The "minus 1" belongs only to the variance; the average always divides by the full number of years.',
        fix: 'Use =AVERAGE of the return cells (sum divided by the number of years).' },
      { id: 'mean-left-out-last', step: 'D1', wrong: `=AVERAGE(${short})`,
        why: 'Your average stops one year too early, so the last year\'s return is left out. Every later step then measures the distances from a wrong mean.',
        fix: 'Make the average cover every year, from the first return to the last.' },
      // D2: sum of squared distances from the mean
      { id: 'dev-not-squared', step: 'D2', wrong: '=' + sq((c) => `(${c}-D1)`),
        why: 'You added the distances from the mean without squaring them. The years above the mean and below it cancel out exactly, so the sum is always zero. Squaring makes every distance positive.',
        fix: 'Square each distance before adding: (return − mean)^2 for every year.' },
      { id: 'dev-abs', step: 'D2', wrong: '=' + sq((c) => `ABS(${c}-D1)`),
        why: 'You made the distances positive with ABS instead of squaring them. That is a different measure of spread (the mean absolute deviation); the variance needs the squared distances.',
        fix: 'Use (return − mean)^2 for every year and add them up.' },
      { id: 'dev-square-returns', step: 'D2', wrong: '=' + sq((c) => `${c}^2`),
        why: 'You squared the returns themselves instead of their distances from the mean. The variance measures how far each year lies from the average, so the mean must be subtracted first.',
        fix: 'Use (return − mean)^2 for every year and add them up.' },
      { id: 'dev-year-to-year', step: 'D2', wrong: '=' + a.slice(1).map((c, i) => `(${c}-${a[i]})^2`).join('+'),
        why: 'You squared the change from one year to the next. The variance looks at how far each year is from the average of all years, not how much the return changed between years.',
        fix: 'Use (return − mean)^2 for every year and add them up.' },
      { id: 'dev-from-first-year', step: 'D2', wrong: '=' + sq((c) => `(${c}-${a[0]})^2`),
        why: 'You measured the distances from the first year\'s return instead of from the average return.',
        fix: 'Subtract the average return (the first step) from each year: (return − mean)^2.' },
      { id: 'dev-plus-mean', step: 'D2', wrong: '=' + sq((c) => `(${c}+D1)^2`),
        why: 'Inside the brackets you added the mean to each return instead of subtracting it. The distance from the mean is return MINUS mean.',
        fix: 'Use (return − mean)^2 for every year.' },
      { id: 'dev-missing-last', step: 'D2', wrong: '=' + a.slice(0, -1).map((c) => `(${c}-D1)^2`).join('+'),
        why: 'Your sum of squared distances leaves out the last year. Every year must be in the sum.',
        fix: 'Add the squared distance (return − mean)^2 of every year, including the last one.' },
      { id: 'dev-last-term-divided', step: 'D2', wrong: '=' + a.map((c, i) => `(${c}-D1)^2` + (i === k - 1 ? `/${k - 1}` : '')).join('+'),
        why: 'Only the last squared distance was divided, because there are no brackets around the whole sum. The spreadsheet divides before it adds, so the division only touched the last term.',
        fix: 'Add up all squared distances first (in brackets or in their own cell), then divide the total.' },
      // D3: variance
      { id: 'var-divide-by-n', step: 'D3', wrong: `=D2/COUNT(${rng})`,
        why: 'Your number is the sum of the squared distances divided by the full number of years. VAR.P gives this too, and so does VAR when the cell with the average stands inside its range. With past returns we divide by the number of years minus 1, because the average was itself worked out from the same data.',
        fix: 'Variance = sum of squared distances / (number of years − 1), or =VAR.S of the yearly returns and nothing else.' },
      { id: 'var-precedence', step: 'D3', wrong: `=D2/COUNT(${rng})-1`,
        why: 'The brackets around (number of years − 1) are missing, so the spreadsheet divides by the number of years and then subtracts 1 from the result. That gives a negative variance, which is impossible.',
        fix: 'Put brackets around the divisor: sum of squared distances / (number of years − 1).' },
      { id: 'var-divide-twice', step: 'D3', wrong: `=D2/(COUNT(${rng})-1)/(COUNT(${rng})-1)`,
        why: 'You divided by (number of years − 1) twice. The sum of squared distances is divided only once.',
        fix: 'Variance = sum of squared distances / (number of years − 1), one division.' },
      { id: 'var-sqrt', step: 'D3', wrong: '=SQRT(D2)',
        why: 'You took the square root of the sum instead of dividing it. The variance is the sum of squared distances divided by (number of years − 1); the square root is only taken in the next step for the standard deviation.',
        fix: 'Variance = sum of squared distances / (number of years − 1), with no square root.' },
      { id: 'var-short-count', step: 'D3', wrong: `=D2/(COUNT(${short})-1)`,
        why: 'The COUNT range stops one year too early, so you divide by two less than the number of years instead of one less.',
        fix: 'Count all the years: sum of squared distances / (number of years − 1).' },
      // D4: standard deviation
      { id: 'sd-squared', step: 'D4', wrong: '=D3^2',
        why: 'You squared the variance instead of taking its square root. The variance is already a squared number; the standard deviation undoes the square.',
        fix: 'Standard deviation = SQRT(variance).' },
      { id: 'sd-root-twice', step: 'D4', wrong: '=SQRT(SQRT(D3))',
        why: 'You took the square root twice. The standard deviation is the square root of the variance, taken only once.',
        fix: 'Standard deviation = SQRT(variance).' },
      { id: 'sd-times-100', step: 'D4', wrong: '=D3*100',
        why: 'You multiplied the variance by 100, as if turning it into percent. That is still the variance, not the standard deviation; the standard deviation is its square root.',
        fix: 'Standard deviation = SQRT(variance).' },
      { id: 'sd-half', step: 'D4', wrong: '=D3/2',
        why: 'You divided the variance by 2. A square root is not the same as halving: the square root of a number is the value that, multiplied by itself, gives the number.',
        fix: 'Standard deviation = SQRT(variance).' },
      { id: 'sd-population', step: 'D4', wrong: `=STDEV.P(${rng})`,
        why: 'STDEV.P (population) divides by the number of years. For past returns we divide by the number of years minus 1, which is what STDEV.S (or STDEV) does.',
        fix: 'Use =SQRT(variance), or =STDEV.S of the returns.' },
      { id: 'sd-root-before-divide', step: 'D4', wrong: `=SQRT(D2)/(COUNT(${rng})-1)`,
        why: 'You took the square root of the sum of squared distances and then divided. The division by (number of years − 1) must come first (that is the variance); the root is taken last.',
        fix: 'Standard deviation = SQRT(sum of squared distances / (number of years − 1)) = SQRT(variance).' },
      { id: 'sd-range', step: 'D4', wrong: `=MAX(${rng})-MIN(${rng})`,
        why: 'You measured risk as the gap between the best and the worst year. That only looks at two years; the standard deviation uses every year\'s distance from the mean.',
        fix: 'Standard deviation = SQRT(variance).' },
      { id: 'sd-short-range', step: 'D4', wrong: `=STDEV(${short})`,
        why: 'The range in your STDEV stops one year too early, so the last year is left out.',
        fix: 'Use every year: =STDEV.S over all the returns, or =SQRT(variance).' },
    ];
    if (vals.some((x) => x < 0))
      L.push({ id: 'mean-abs-returns', step: 'D1', wrong: `=(${a.map((c) => `ABS(${c})`).join('+')})/${k}`,
        why: 'The negative years were counted as positive returns (for example with ABS or by dropping the minus sign). A loss lowers the average, so it must be added with its minus sign.',
        fix: 'Use =AVERAGE of the return cells as they are, losses included.' });
    if (Math.abs(Math.round(mean * 100) / 100 - mean) > 1e-9)
      L.push({ id: 'mean-rounded', step: 'D1', wrong: `=ROUND(AVERAGE(${rng}),2)`,
        why: 'You rounded the average before using it. Every later step (distances, variance, standard deviation) then works with a slightly wrong mean.',
        fix: 'Keep the full average: =AVERAGE of the return cells, and round only what you show, not what you calculate with.' });
    return L;
  },
  // </lib mean-sd>
  // <lib scenario>
  'scenario': function lib(ex, d, ref) {
    // states are rows 2..last: probability in B, return in C
    const rows = []; for (let i = 2; i <= d.rows; i++) rows.push(i);
    const n = rows.length, L = rows[n - 1], P = rows[n - 2];
    const rng = `C2:C${L}`;
    const sum = (f) => rows.map(f).join('+');
    const lastSwap = (f, g) => rows.map((i) => (i === L ? g(i) : f(i))).join('+');
    const vt = (i) => `B${i}*(C${i}-D1)^2`;
    // a number of the question as the student would type it by hand (typed numbers do not move with the question)
    const num = (c) => { const r = String(d.raw[c]); const x = parseFloat(r); return /%/.test(r) ? x / 100 : x; };
    const pctTyped = (c) => +(num(c) * 100).toFixed(10);
    const br = (x) => (x < 0 ? `(${x})` : `${x}`);
    return [
      // D1: expected return
      { id: 'er-plain-average', step: 'D1', wrong: `=AVERAGE(${rng})`,
        why: 'You took the plain average of the returns, which gives every state the same weight. The states are not equally likely, so each return must count as much as its probability says.',
        fix: 'Multiply each return by its own probability and add these products up.' },
      { id: 'er-sum-no-prob', step: 'D1', wrong: `=SUM(${rng})`,
        why: 'You only added up the returns of the states. The expected return is a weighted average: each return has to be multiplied by how likely its state is.',
        fix: 'Multiply each return by its own probability and add these products up.' },
      { id: 'er-last-prob-missing', step: 'D1', wrong: '=' + lastSwap((i) => `B${i}*C${i}`, (i) => `C${i}`),
        why: 'In the last part of your sum the return is not multiplied by its probability, so that state counts as if it were certain.',
        fix: 'Give every return its own probability: probability times return for each state, then add them up.' },
      { id: 'er-last-prob-wrong-row', step: 'D1', wrong: '=' + lastSwap((i) => `B${i}*C${i}`, (i) => `B${P}*C${i}`),
        why: 'In the last part of your sum you used the probability of the state above it instead of the probability of its own state (a copy slip).',
        fix: 'Check that each return is multiplied by the probability in the same row.' },
      { id: 'er-last-return-wrong-row', step: 'D1', wrong: '=' + lastSwap((i) => `B${i}*C${i}`, (i) => `B${i}*C${P}`),
        why: 'In the last part of your sum you used the return of the state above instead of the return of its own state, so one state\'s return is counted twice and the other is missing.',
        fix: 'Check that each probability is multiplied by the return in the same row.' },
      { id: 'er-sign-flipped', step: 'D1', wrong: `=-(${sum((i) => `B${i}*C${i}`)})`,
        why: 'Your expected return has the wrong sign. The weighted sum of the returns is already the answer; putting a minus in front of it turns a gain into a loss (or the other way round).',
        fix: 'Remove the minus sign: probability times return for each state, added up.' },
      ...(num('C' + L) < 0 ? [{ id: 'er-last-return-sign', step: 'D1', wrong: '=' + lastSwap((i) => `B${i}*C${i}`, (i) => `B${i}*${-num('C' + i)}`),
        why: 'You typed the negative return of the last state as a positive number, so a loss counts as a gain and the expected return is far too high.',
        fix: 'Point to the return cell instead of typing the number, so the minus sign is kept.' }] : []),
      { id: 'er-prob-whole-number', step: 'D1', wrong: '=' + rows.map((i, k) => (k === 0 ? `${pctTyped('B' + i)}*C${i}` : `B${i}*C${i}`)).join('+'),
        why: 'You typed the first probability as a whole number (as a percent without the % sign) instead of a decimal, so that state counts a hundred times too much.',
        fix: 'Use the probability as a decimal (point to its cell), so all probabilities add up to 1.' },
      { id: 'var-returns-whole-numbers', step: 'D2', wrong: (() => { const m = `(${sum((i) => `B${i}*${br(pctTyped('C' + i))}`)})`; return `=${sum((i) => `B${i}*(${br(pctTyped('C' + i))}-${m})^2`)}`; })(),
        why: 'You typed the returns as whole numbers (percent without the % sign). The expected return then looks right in percent, but the variance squares these numbers, so it comes out ten thousand times too big.',
        fix: 'Point to the return cells (they hold decimals such as 0.05 for 5%) instead of typing the numbers, in the expected return and in the variance.' },
      // D2: variance
      { id: 'var-squared-returns', step: 'D2', wrong: `=${sum((i) => `B${i}*C${i}^2`)}`,
        why: 'You squared the returns themselves. The variance measures how far each return is from the expected return, so you must square the distance (return minus expected return).',
        fix: 'For each state take (return − expected return), square it, multiply by the probability, and add up.' },
      { id: 'var-sample-fn', step: 'D2', wrong: `=VAR.S(${rng})`,
        why: 'VAR.S treats the returns as a sample of equally likely past observations and never looks at the probabilities. Here every state has its own probability, which must weight its squared distance.',
        fix: 'Build the variance yourself: probability times (return − expected return) squared, for each state, added up.' },
      { id: 'var-pop-fn', step: 'D2', wrong: `=VAR.P(${rng})`,
        why: 'VAR.P gives every return the same weight and never looks at the probabilities. Here the states are not equally likely, so each squared distance must be weighted by its probability.',
        fix: 'Build the variance yourself: probability times (return − expected return) squared, for each state, added up.' },
      { id: 'var-abs', step: 'D2', wrong: `=${sum((i) => `B${i}*ABS(C${i}-D1)`)}`,
        why: 'You weighted the size of each distance (ABS, which is the same as the square root of each squared distance) instead of its square. That is a different risk measure; the variance needs the squared distances, and the root is taken only once, at the very end.',
        fix: 'Replace ABS(…) by (…)^2: probability times (return − expected return) squared.' },
      { id: 'var-divide-n', step: 'D2', wrong: `=(${sum((i) => `(C${i}-D1)^2`)})/${n}`,
        why: 'You divided the sum of the squared distances by the number of states, as if all states were equally likely. With given probabilities, each squared distance must be multiplied by its own probability instead.',
        fix: 'Multiply each squared distance by the probability of its state and add these up; do not divide by the number of states.' },
      { id: 'var-no-prob', step: 'D2', wrong: `=${sum((i) => `(C${i}-D1)^2`)}`,
        why: 'You added up the squared distances but did not multiply them by the probabilities, so the variance is far too big. Each state only counts as much as it is likely.',
        fix: 'Multiply each squared distance by the probability of its state before adding.' },
      { id: 'var-prob-inside-square', step: 'D2', wrong: `=${sum((i) => `(B${i}*(C${i}-D1))^2`)}`,
        why: 'The probability is used twice in your number, so it counts as squared. That is also what happens when it stands inside the bracket that is squared. Only the distance (return minus expected return) should be squared, and the probability used once.',
        fix: 'Square the distance first, then multiply once by the probability: probability × (return − expected return)^2.' },
      { id: 'var-prob-inside-and-wrong-row', step: 'D2', wrong: '=' + lastSwap((i) => `(B${i}*(C${i}-D1))^2`, (i) => `(B${i}*(C${P}-D1))^2`),
        why: 'Two slips: the probability is inside the squared bracket (so it is squared too), and the last part uses the return of the wrong state.',
        fix: 'For each state use its own return, square (return − expected return) first, and only then multiply by the probability.' },
      { id: 'var-last-return-wrong-row', step: 'D2', wrong: '=' + lastSwap(vt, (i) => `B${i}*(C${P}-D1)^2`),
        why: 'In the last part of the variance you used the return of the state above instead of the return of its own state (a copy slip).',
        fix: 'Check that every part uses the probability and the return from the same row.' },
      { id: 'var-prob-column', step: 'D2', wrong: `=${sum((i) => `B${i}*(B${i}-D1)^2`)}`,
        why: 'Inside the brackets you took the probability instead of the return. The distance must be measured between each state\'s return and the expected return.',
        fix: 'Use the return column inside the brackets: (return − expected return)^2, times the probability.' },
      { id: 'var-mean-twice', step: 'D2', wrong: `=${sum((i) => `B${i}*(C${i}-D1-D1)^2`)}`,
        why: 'You subtracted the expected return twice from each return, so every distance is wrong. Each return should be compared with the expected return once.',
        fix: 'Use (return − expected return) once in each bracket.' },
      { id: 'var-last-prob-missing', step: 'D2', wrong: '=' + lastSwap(vt, (i) => `(C${i}-D1)^2`),
        why: 'The last part of your variance has no probability, so that state\'s squared distance counts in full.',
        fix: 'Multiply every squared distance by the probability of its own state.' },
      { id: 'var-mean-squared-only', step: 'D2', wrong: `=${sum((i) => `B${i}*(C${i}-D1^2)`)}`,
        why: 'The power ^2 is inside the brackets, so only the expected return gets squared, not the whole distance. The variance can even come out negative, which is impossible.',
        fix: 'Put the ^2 after the closing bracket: (return − expected return)^2.' },
      { id: 'var-no-brackets', step: 'D2', wrong: `=${sum((i) => `B${i}*C${i}-D1^2`)}`,
        why: 'Without brackets, Excel multiplies the probability by the return and squares only the expected return. The variance needs probability × (return − expected return)^2, with the whole distance in brackets.',
        fix: 'Write each part as probability*(return-expected return)^2, with the brackets.' },
      { id: 'var-not-squared', step: 'D2', wrong: `=${sum((i) => `B${i}*(C${i}-D1)`)}`,
        why: 'You forgot to square the distances. The positive and negative distances, weighted by the probabilities, always cancel out to zero, so this cannot measure risk.',
        fix: 'Square each distance: probability × (return − expected return)^2.' },
      ...(n > 2 ? [{ id: 'var-sample-correction', step: 'D2', wrong: `=(${sum(vt)})/${n - 1}`,
        why: 'You divided the probability-weighted sum by (number of states − 1), as for a sample of past data. With probabilities the weighted sum is already the full variance.',
        fix: 'Do not divide: the variance is just the sum of probability × squared distance.' }] : []),
      { id: 'var-range-rule', step: 'D2', wrong: `=((MAX(${rng})-MIN(${rng}))/4)^2`,
        why: 'You guessed the risk with a rule of thumb (a quarter of the gap between the best and the worst return) and squared it. That rule ignores the probabilities; the variance must be worked out from them.',
        fix: 'Work out the variance from the states: probability × (return − expected return)^2 for each state, added up.' },
      // D3: standard deviation
      { id: 'sd-no-root', step: 'D3', wrong: '=D2',
        why: 'You gave the variance as the standard deviation. The variance is in squared units; the standard deviation is its square root.',
        fix: 'Take the square root of the variance: =SQRT of the variance cell.' },
      { id: 'sd-squared', step: 'D3', wrong: '=D2^2',
        why: 'You squared the variance, but the standard deviation goes the other way: it is the square root of the variance.',
        fix: 'Use =SQRT of the variance cell (or raise it to the power 0.5).' },
      { id: 'sd-root-twice', step: 'D3', wrong: '=SQRT(SQRT(D2))',
        why: 'You took the square root twice. One square root of the variance is the standard deviation; a second root makes it wrong.',
        fix: 'Take the square root only once: =SQRT of the variance cell.' },
      { id: 'sd-half', step: 'D3', wrong: '=D2^1/2',
        why: 'You divided the variance by 2. That is not the square root. (Writing ^1/2 also does this: the sheet takes the power 1 first and then divides by 2.)',
        fix: 'Put brackets around the power, ^(1/2), or simply use =SQRT of the variance cell.' },
      { id: 'sd-roots-weighted', step: 'D3', wrong: `=${sum((i) => `B${i}*SQRT((C${i}-D1)^2)`)}`,
        why: 'You took the square root of each squared distance first and weighted the roots afterwards. The root must be taken once, of the whole probability-weighted sum (the variance).',
        fix: 'Add up the probability-weighted squared distances first (the variance), then take one square root of that.' },
      { id: 'sd-range-rule', step: 'D3', wrong: `=(MAX(${rng})-MIN(${rng}))/4`,
        why: 'You used a rule of thumb (a quarter of the gap between the best and the worst return) for the standard deviation. It ignores the probabilities; the standard deviation is the square root of the probability-weighted variance.',
        fix: 'Take the square root of your variance cell.' },
      { id: 'sd-stdev-p', step: 'D3', wrong: `=STDEV.P(${rng})`,
        why: 'STDEV.P gives every return the same weight and ignores the probabilities. The standard deviation here must come from the probability-weighted variance.',
        fix: 'Take the square root of your variance cell.' },
      { id: 'sd-stdev-s', step: 'D3', wrong: `=STDEV.S(${rng})`,
        why: 'STDEV.S treats the returns as an equally likely sample and ignores the probabilities. The standard deviation here must come from the probability-weighted variance.',
        fix: 'Take the square root of your variance cell.' },
    ];
  },
  // </lib scenario>
  // <lib portfolio-scenario>
  'portfolio-scenario': function lib(ex, d, ref) {
    // the Weights row holds the weights of shares A, B, C (columns C, D, E); the states are the rows above it
    const wr = +d.at(/Weights/, 'C').slice(1);
    const sh = ['C', 'D', 'E'];
    const st = []; for (let r = 2; r < wr; r++) st.push(r);
    const n = st.length, F0 = st[0], FL = st[n - 1];
    const W = (c) => `${c}${wr}`;
    const pr = (r) => sh.map((c) => `${W(c)}*${c}${r}`).join('+');
    const allF = (f) => Object.fromEntries(st.map((r) => [`F${r}`, f(r)]));
    const sum = (f) => st.map(f).join('+');
    const fr = `F${F0}:F${FL}`;
    const vt = (r) => `B${r}*(F${r}-G2)^2`;
    const num = (c) => { const x = String(d.raw[c]); const v = parseFloat(x); return /%/.test(x) ? v / 100 : v; };
    // a mistake made in every state's row: over = all rows, wrong = the first state's cell (the answer)
    const ov = (f) => { const o = allF(f); return { over: o, wrong: o[`F${F0}`] }; };
    const probsAreWeights = st.length === 3 && st.every((r, k) => Math.abs(num('B' + r) - num(sh[k] + wr)) < 1e-12);
    const L = [
      // F: portfolio return in each state
      { id: 'pr-plain-average', step: `F${F0}`, ...ov((r) => `=AVERAGE(C${r}:E${r})`),
        why: 'You took the plain average of the three shares\' returns, as if the same amount of money were in each share. The portfolio weights say how much money is in each share, so each return must be multiplied by its own weight.',
        fix: 'In each state: weight of A × return of A + weight of B × return of B + weight of C × return of C.' },
      { id: 'pr-sum-no-weights', step: `F${F0}`, ...ov((r) => `=C${r}+D${r}+E${r}`),
        why: 'You added up the three shares\' returns without the portfolio weights. The portfolio only gets each share\'s return on the part of the money that is in that share.',
        fix: 'Multiply each share\'s return by its weight before adding: weight × return for A, B and C.' },
      { id: 'pr-share-a-only', step: `F${F0}`, ...ov((r) => `=C${r}`),
        why: 'You used only the return of share A as the portfolio return. The portfolio also holds shares B and C, so their returns count too, each by its weight.',
        fix: 'In each state add up weight × return for all three shares.' },
      { id: 'pr-weights-b-c-swapped', step: `F${F0}`, ...ov((r) => `=${W('C')}*C${r}+${W('E')}*D${r}+${W('D')}*E${r}`),
        why: 'The weights of share B and share C are swapped, so each of these two returns is multiplied by the other share\'s weight.',
        fix: 'Multiply each share\'s return by the weight in the same column (the weight right under that share).' },
      { id: 'pr-weights-b-c-swapped-typed', step: `F${F0}`, ...ov((r) => `=${num(W('C'))}*C${r}+${num(W('E'))}*D${r}+${num(W('D'))}*E${r}`),
        why: 'You typed the weights in by hand and gave share B the weight of share C and share C the weight of share B. Each share\'s return must be multiplied by its own weight.',
        fix: 'Point to the weights row instead of typing the numbers, and use the weight right under each share.' },
      { id: 'pr-first-weight-twice', step: `F${F0}`, wrong: `=${W('C')}*(${pr(F0)})`,
        why: 'You multiplied the whole weighted sum by the weight of share A once more. The weights are already inside the sum, so this extra factor makes the portfolio return too small.',
        fix: 'Use just the weighted sum: weight × return for each share, added up, with no extra factor.' },
      { id: 'pr-first-uses-next-row', step: `F${F0}`, wrong: `=${pr(st[1])}`,
        why: 'Your formula for the first state points at the returns of the next state\'s row, so you worked out the portfolio return of the wrong state.',
        fix: 'Use the share returns from the same row as the state you are working on.' },
      ...(n === 3 && !probsAreWeights ? [{ id: 'pr-probs-as-weights', step: `F${F0}`, wrong: `=${sh.map((c, k) => `B${st[k]}*${c}${F0}`).join('+')}`,
        why: 'You multiplied the share returns by the state probabilities instead of by the portfolio weights. The probabilities say how likely each state is; how much money is in each share is given by the weights.',
        fix: 'Inside one state use the weights row: weight of A × return of A + … for B and C.' }] : []),
      ...st.map((r) => ({ id: `pr-missing-share-c-row${r}`, step: `F${r}`, wrong: `=${W('C')}*C${r}+${W('D')}*D${r}`,
        why: 'Your portfolio return for this state leaves out share C. Every share in the portfolio adds its weight × return.',
        fix: 'Add the third part: weight of share C × return of share C in this state.' })),
      ...st.slice(1).map((r) => ({ id: `pr-share-c-wrong-row${r}`, step: `F${r}`, wrong: `=${W('C')}*C${r}+${W('D')}*D${r}+${W('E')}*E${r - 1}`,
        why: 'In this state\'s portfolio return, share C\'s return is taken from the row above (another state). All three returns must come from the same state.',
        fix: 'Point share C\'s part to the return in the same row as the other two shares.' })),
      // G2: expected portfolio return
      { id: 'er-plain-average', step: 'G2', wrong: `=AVERAGE(${fr})`,
        why: 'You took the plain average of the portfolio returns in the states, as if every state were equally likely. Each state must count as much as its probability.',
        fix: 'Multiply each state\'s portfolio return by its probability and add these up.' },
      { id: 'er-sum-no-prob', step: 'G2', wrong: `=${sum((r) => `F${r}`)}`,
        why: 'You only added up the portfolio returns of the states. The expected return is a weighted average: each return must be multiplied by the probability of its state.',
        fix: 'Multiply each state\'s portfolio return by its probability and add these up.' },
      { id: 'er-first-prob-twice', step: 'G2', wrong: '=' + st.map((r, k) => (k === 0 ? `B${r}*B${r}*F${r}` : `B${r}*F${r}`)).join('+'),
        why: 'In the first part of your sum the probability is multiplied in twice, so that state counts too little.',
        fix: 'Use each probability once: probability × portfolio return, for each state.' },
      { id: 'er-last-state-missing', step: 'G2', wrong: `=${st.slice(0, -1).map((r) => `B${r}*F${r}`).join('+')}`,
        why: 'Your sum stops before the last state, so that state\'s return is missing from the expected return. All states together make up the full picture (their probabilities add up to 1).',
        fix: 'Add the missing part: probability × portfolio return for the last state too.' },
      { id: 'er-prob-whole-numbers', step: 'G2', wrong: `=${sum((r) => `${+(num('B' + r) * 100).toFixed(10)}*F${r}`)}`,
        why: 'You typed the probabilities as whole numbers (as percents without the % sign) instead of decimals, so the expected return is a hundred times too big.',
        fix: 'Point to the probability cells; they hold decimals that add up to 1.' },
      ...(n === 3 && !probsAreWeights ? [{ id: 'er-weights-as-probs', step: 'G2', wrong: `=${st.map((r, k) => `${W(sh[k])}*F${r}`).join('+')}`,
        why: 'You multiplied the state returns by the share weights instead of by the state probabilities. The weights were already used to build each state\'s portfolio return; to average over the states you need how likely each state is.',
        fix: 'Use the probability column: probability of each state × portfolio return in that state, added up.' }] : []),
      // G3: variance
      { id: 'var-pop-fn', step: 'G3', wrong: `=VAR.P(${fr})`,
        why: 'VAR.P gives every state the same weight and never looks at the probabilities. The states are not equally likely, so each squared distance must be weighted by its probability.',
        fix: 'Build the variance yourself: probability × (portfolio return − expected return)^2 for each state, added up.' },
      { id: 'var-divide-n', step: 'G3', wrong: `=(${sum((r) => `(F${r}-G2)^2`)})/${n}`,
        why: 'You divided the sum of the squared distances by the number of states, as if all states were equally likely. With given probabilities, each squared distance must be multiplied by its own probability instead.',
        fix: 'Multiply each squared distance by its state\'s probability and add these up; do not divide by the number of states.' },
      { id: 'var-no-prob', step: 'G3', wrong: `=${sum((r) => `(F${r}-G2)^2`)}`,
        why: 'You added up the squared distances but did not multiply them by the probabilities, so the variance is far too big. Each state only counts as much as it is likely.',
        fix: 'Multiply each squared distance by the probability of its state before adding.' },
      { id: 'var-not-squared', step: 'G3', wrong: `=${sum((r) => `B${r}*(F${r}-G2)`)}`,
        why: 'You forgot to square the distances. The probability-weighted distances above and below the expected return always cancel out to zero, so this cannot measure risk.',
        fix: 'Square each distance: probability × (portfolio return − expected return)^2.' },
      { id: 'var-prob-inside-bracket', step: 'G3', wrong: `=${sum((r) => `(B${r}*F${r}-G2)^2`)}`,
        why: 'You multiplied the portfolio return by its probability inside the bracket, before taking away the expected return. The distance must be (return − expected return), and the probability multiplies the squared distance from outside.',
        fix: 'Write each part as probability × (portfolio return − expected return)^2.' },
      { id: 'var-prob-squared', step: 'G3', wrong: `=${sum((r) => `(B${r}*(F${r}-G2))^2`)}`,
        why: 'The probability is used twice in your number, so it counts as squared. That is also what happens when it stands inside the bracket that is squared. Only the distance should be squared, and the probability used once.',
        fix: 'Square the distance first, then multiply once by the probability.' },
      { id: 'var-squared-returns', step: 'G3', wrong: `=${sum((r) => `B${r}*F${r}^2`)}`,
        why: 'You squared the portfolio returns themselves. The variance measures how far each return is from the expected return, so you must square that distance.',
        fix: 'For each state take (portfolio return − expected return), square it, multiply by the probability, and add up.' },
      // dividing by (states - 1) gives the same number as the ^1/2 slip in the next step when there are 3 states
      ...(n - 1 !== 2 ? [{ id: 'var-sample-correction', step: 'G3', wrong: `=(${sum(vt)})/(${n}-1)`,
        why: 'You divided the probability-weighted sum by (number of states − 1), as for a sample of past data. With probabilities the weighted sum already is the full variance.',
        fix: 'Do not divide: the variance is just the sum of probability × squared distance.' }] : []),
      { id: 'var-last-state-missing', step: 'G3', wrong: `=${st.slice(0, -1).map(vt).join('+')}`,
        why: 'Your variance stops before the last state, so that state\'s squared distance is missing. Every state must be in the sum.',
        fix: 'Add the missing part: probability × (portfolio return − expected return)^2 for the last state too.' },
      { id: 'var-middle-not-squared', step: 'G3', wrong: '=' + st.map((r, k) => (k === 1 ? `B${r}*(F${r}-G2)` : vt(r))).join('+'),
        why: 'In one part of your variance (the second state) the distance is not squared. Every distance must be squared, otherwise negative and positive distances partly cancel.',
        fix: 'Put ^2 after the bracket in every part: probability × (return − expected return)^2.' },
      { id: 'var-middle-plus', step: 'G3', wrong: '=' + st.map((r, k) => (k === 1 ? `B${r}*(F${r}+G2)^2` : vt(r))).join('+'),
        why: 'In one part of your variance (the second state) you added the expected return instead of subtracting it. The distance is always return minus expected return.',
        fix: 'Use a minus in every bracket: (portfolio return − expected return).' },
      { id: 'var-from-first-state', step: 'G3', wrong: `=${sum((r) => `B${r}*(F${r}-F${F0})^2`)}`,
        why: 'You measured the distances from the first state\'s portfolio return instead of from the expected return. The variance is about how far each outcome is from the expected (average) return.',
        fix: 'Subtract the expected return cell in every bracket (fixed with $ if you copy the formula).' },
      { id: 'var-rounded', step: 'G3', wrong: `=ROUND(${sum(vt)},3)`,
        why: 'You typed the variance rounded to a few decimals and took the root of that. Rounding before the last step makes the standard deviation a little wrong.',
        fix: 'Point to the full, unrounded variance cell; round only what you show at the end.' },
      // G4: standard deviation
      { id: 'sd-no-root', step: 'G4', wrong: '=G3',
        why: 'You gave the variance as the standard deviation. The variance is in squared units; the standard deviation is its square root.',
        fix: 'Take the square root of the variance: =SQRT of the variance cell.' },
      { id: 'sd-squared', step: 'G4', wrong: '=G3^2',
        why: 'You squared the variance, but the standard deviation goes the other way: it is the square root of the variance.',
        fix: 'Use =SQRT of the variance cell (or raise it to the power 0.5).' },
      { id: 'sd-half', step: 'G4', wrong: '=G3^1/2',
        why: 'Your number is the variance divided by 2, not its square root. Writing ^1/2 does this, because Excel works out the power before the division. (Dividing the variance by the number of states minus 1, as for a sample, gives the same wrong number: with probabilities nothing must be divided.)',
        fix: 'Keep the variance as the plain probability-weighted sum and take its square root: =SQRT of the variance cell, or ^(1/2) with brackets.' },
      { id: 'sd-root-twice', step: 'G4', wrong: '=SQRT(SQRT(G3))',
        why: 'You took the square root twice. One square root of the variance is the standard deviation; a second root makes it wrong.',
        fix: 'Take the square root only once: =SQRT of the variance cell.' },
      { id: 'sd-abs', step: 'G4', wrong: `=${sum((r) => `B${r}*ABS(F${r}-G2)`)}`,
        why: 'You weighted the size of each distance (ABS) by its probability. That is a different risk measure (the mean absolute deviation); the standard deviation is the square root of the probability-weighted squared distances.',
        fix: 'Take the square root of your variance cell.' },
      { id: 'sd-roots-added', step: 'G4', wrong: `=${sum((r) => `SQRT(B${r}*(F${r}-G2)^2)`)}`,
        why: 'You took a square root of each state\'s part and added the roots. The root must be taken only once, of the whole sum (the variance).',
        fix: 'Add up the probability-weighted squared distances first (the variance), then take one square root of that.' },
      { id: 'sd-stdev-s', step: 'G4', wrong: `=STDEV.S(${fr})`,
        why: 'STDEV.S treats the state returns as an equally likely sample and ignores the probabilities. The standard deviation here must come from the probability-weighted variance.',
        fix: 'Take the square root of your variance cell.' },
      { id: 'sd-stdev-p', step: 'G4', wrong: `=STDEV.P(${fr})`,
        why: 'STDEV.P gives every state the same weight and ignores the probabilities. The standard deviation here must come from the probability-weighted variance.',
        fix: 'Take the square root of your variance cell.' },
      { id: 'sd-weighted-share-sds', step: 'G4', wrong: '=' + sh.map((c) => `${W(c)}*STDEV.P(${c}${F0}:${c}${FL})`).join('+'),
        why: 'You averaged the three shares\' own standard deviations with the weights. Shares do not move exactly together, so the portfolio is usually less risky than that; its risk must come from the portfolio returns in each state, weighted by the probabilities.',
        fix: 'Take the square root of the probability-weighted variance of the portfolio returns.' },
      { id: 'sd-minus-mean', step: 'G4', wrong: '=SQRT(G3)-G2',
        why: 'After taking the square root you also subtracted the expected return. The standard deviation is only the square root of the variance; the expected return is already inside the variance.',
        fix: 'Use just =SQRT of the variance cell.' },
      { id: 'sd-root-of-mean', step: 'G4', wrong: '=SQRT(G2)',
        why: 'You took the square root of the expected return instead of the variance. The standard deviation is the square root of the variance.',
        fix: 'Point the square root at the variance cell.' },
    ];
    return L;
  },
  // </lib portfolio-scenario>
  // <lib portfolio-beta>
  'portfolio-beta': function lib(ex, d, ref) {
    const amt = [d.at(/Tech share/), d.at(/Utility share/), d.at(/Bank share/), d.at(/Treasury bills/)];
    const beta = [d.at(/Tech share/, 'C'), d.at(/Utility share/, 'C'), d.at(/Bank share/, 'C')];
    const w = amt.map((a) => `D${a.slice(1)}`);
    const rf = d.at(/Risk-free rate/), mrp = d.at(/Market risk premium/);
    const total = `SUM(${amt[0]}:${amt[3]})`, shares = `SUM(${amt[0]}:${amt[2]})`, betas = `${beta[0]}:${beta[2]}`;
    const allW = (f) => Object.fromEntries(w.map((c, k) => [c, f(k)]));
    const num = (c) => { const x = String(d.raw[c]); const v = parseFloat(x); return /%/.test(x) ? v / 100 : v; };
    const pb = (f) => [0, 1, 2].map(f).join('+');
    const big = [0, 1, 2].reduce((m, k) => (num(amt[k]) > num(amt[m]) ? k : m), 0);
    const names = ['tech share', 'utility share', 'bank share'];
    return [
      // D2:D5 weights
      { id: 'w-total-without-tbills', step: w[0], over: allW((k) => `=${amt[k]}/${shares}`), wrong: `=${amt[0]}/${shares}`,
        why: 'You divided the amounts by the total of the three shares only and left the Treasury bills out of the total. The bills are part of the portfolio too, so the weights must be shares of the whole amount invested.',
        fix: 'Divide each amount by the sum of all four amounts, Treasury bills included.' },
      { id: 'w-as-percent-numbers', step: w[3], over: allW((k) => `=${amt[k]}/${total}*100`), wrong: `=${amt[3]}/${total}*100`,
        why: 'You multiplied each weight by 100 to show it as a percent number. In the beta formula the weight must be a decimal (all weights together add up to 1), otherwise the beta is a hundred times too big.',
        fix: 'Leave out the *100; format the cells as % if you want to see percents.' },
      // D6 portfolio beta
      { id: 'beta-plain-average', step: 'D6', wrong: `=AVERAGE(${betas})`,
        why: 'You took the plain average of the share betas. A portfolio beta is a weighted average: each beta counts as much as the share of the money that is invested in it, and the Treasury bills (beta 0) count too.',
        fix: 'Multiply each beta by its weight and add these up (Treasury bills add weight × 0).' },
      { id: 'beta-average-with-tbill', step: 'D6', wrong: `=AVERAGE(${betas},0)`,
        why: 'You averaged the four betas (with 0 for the Treasury bills) as if the same amount were in each investment. The amounts are different, so each beta must be weighted by its share of the money.',
        fix: 'Multiply each beta by its weight (amount ÷ total) and add these up.' },
      { id: 'beta-amounts-not-weights', step: 'D6', wrong: `=${pb((k) => `${amt[k]}*${beta[k]}`)}`,
        why: 'You multiplied the betas by the amounts in kroner instead of by the weights. A beta is a number around 1; to get it, each amount must first be divided by the total amount.',
        fix: 'Multiply each beta by its weight (amount ÷ total of the portfolio), not by the amount.' },
      { id: 'beta-tbill-one', step: 'D6', wrong: `=${pb((k) => `${w[k]}*${beta[k]}`)}+${w[3]}*1`,
        why: 'You gave the Treasury bills a beta of 1. Treasury bills are risk-free: their return does not move with the market at all, so their beta is 0.',
        fix: 'Use beta 0 for the Treasury bills (their part adds nothing to the portfolio beta).' },
      { id: 'beta-weights-squared', step: 'D6', wrong: `=${pb((k) => `${w[k]}*${w[k]}*${beta[k]}`)}`,
        why: 'You multiplied each beta by its weight twice, so the weights are squared and the beta comes out too small. Each beta needs its weight only once.',
        fix: 'Write each part as weight × beta, then add them up.' },
      { id: 'beta-bank-missing', step: 'D6', wrong: `=${w[0]}*${beta[0]}+${w[1]}*${beta[1]}`,
        why: 'Your beta formula leaves out the bank share. Every risky investment in the portfolio adds weight × beta.',
        fix: 'Add the missing part: weight of the bank share × its beta.' },
      { id: 'beta-tech-missing', step: 'D6', wrong: `=${w[1]}*${beta[1]}+${w[2]}*${beta[2]}`,
        why: 'Your beta formula leaves out the tech share. Every risky investment in the portfolio adds weight × beta.',
        fix: 'Add the missing part: weight of the tech share × its beta.' },
      { id: 'beta-tech-wrong-beta', step: 'D6', wrong: `=${w[0]}*${beta[2]}+${w[1]}*${beta[1]}+${w[2]}*${beta[2]}`,
        why: 'The tech share\'s weight is multiplied by the beta of the bank share. Each weight must go with the beta in the same row.',
        fix: 'Check each pair: the weight of a share times the beta of that same share.' },
      { id: 'beta-bank-wrong-beta', step: 'D6', wrong: `=${w[0]}*${beta[0]}+${w[1]}*${beta[1]}+${w[2]}*${beta[1]}`,
        why: 'The bank share\'s weight is multiplied by the beta of the utility share. Each weight must go with the beta in the same row.',
        fix: 'Check each pair: the weight of a share times the beta of that same share.' },
      { id: 'beta-bank-twice', step: 'D6', wrong: `=${w[0]}*${beta[0]}+${w[1]}*${beta[1]}+2*${w[2]}*${beta[2]}`,
        why: 'The bank share is counted twice in your beta. Each investment should appear once, as weight × beta.',
        fix: 'Remove the extra factor 2: weight × beta once for each share.' },
      { id: 'beta-biggest-holding', step: 'D6', wrong: `=${beta[big]}`,
        why: `You used the beta of the ${names[big]} (the biggest holding) as the beta of the whole portfolio. All investments count, each by its weight.`,
        fix: 'Multiply each beta by its weight and add these up, Treasury bills (beta 0) included.' },
      { id: 'beta-is-bank-weight', step: 'D6', wrong: `=${w[2]}`,
        why: 'You used the weight of the bank share as the portfolio beta. A weight is the share of the money; the beta measures how much the portfolio moves with the market and is built from weight × beta of every investment.',
        fix: 'Multiply each weight by its beta and add these up.' },
      // D7 CAPM expected return
      { id: 'capm-no-rf', step: 'D7', wrong: `=D6*${mrp}`,
        why: 'You left out the risk-free rate. Beta × market risk premium is only the extra return for the risk; the CAPM adds it on top of the risk-free rate.',
        fix: 'Use risk-free rate + portfolio beta × market risk premium.' },
      { id: 'capm-beta-added', step: 'D7', wrong: `=${rf}+D6`,
        why: 'You added the beta itself to the risk-free rate. The beta is not a return; it says how many times the market risk premium the portfolio earns.',
        fix: 'Multiply the beta by the market risk premium before adding: risk-free rate + beta × premium.' },
      { id: 'capm-premium-only', step: 'D7', wrong: `=${mrp}`,
        why: 'You gave the market risk premium as the portfolio return. That is only the extra return of the market over the risk-free rate; it must be scaled by the beta and added to the risk-free rate.',
        fix: 'Use risk-free rate + portfolio beta × market risk premium.' },
      { id: 'capm-market-return', step: 'D7', wrong: `=${rf}+${mrp}`,
        why: 'You added the full market risk premium, which is the expected return of the market (beta 1). Your portfolio has its own beta, so it earns beta times the premium.',
        fix: 'Multiply the premium by the portfolio beta: risk-free rate + beta × premium.' },
      { id: 'capm-rf-as-premium', step: 'D7', wrong: `=${rf}+D6*${rf}`,
        why: 'You multiplied the beta by the risk-free rate instead of by the market risk premium.',
        fix: 'Use risk-free rate + beta × market risk premium.' },
      { id: 'capm-market-return-as-premium', step: 'D7', wrong: `=${rf}+D6*(${rf}+${mrp})`,
        why: 'You multiplied the beta by the market return (risk-free rate + premium). The given number is already the premium, the extra return over the risk-free rate; adding the risk-free rate to it counts the risk-free rate twice.',
        fix: 'Multiply the beta by the market risk premium as it is given.' },
      { id: 'capm-premium-minus-rf', step: 'D7', wrong: `=${rf}+D6*(${mrp}-${rf})`,
        why: 'In your number beta times the risk-free rate has been taken off. The premium is already "market return minus risk-free rate", so the risk-free rate is added in full and never taken off again.',
        fix: 'Multiply the beta by the market risk premium as it is given.' },
      { id: 'capm-rf-twice', step: 'D7', wrong: `=${rf}+D6*${mrp}+${rf}`,
        why: 'You added the risk-free rate twice. The CAPM adds it only once: risk-free rate + beta × premium.',
        fix: 'Remove the second risk-free rate.' },
      { id: 'capm-brackets', step: 'D7', wrong: `=(${rf}+D6)*${mrp}`,
        why: 'Your brackets make Excel add the risk-free rate to the beta first and then multiply by the premium. Only the beta should be multiplied by the premium; the risk-free rate is added on its own.',
        fix: 'Remove the brackets: risk-free rate + beta × premium.' },
      { id: 'capm-tbill-weight', step: 'D7', wrong: `=${rf}+${w[3]}*${mrp}`,
        why: 'You used the weight of the Treasury bills in the CAPM instead of the portfolio beta. The CAPM needs the beta of the whole portfolio.',
        fix: 'Point to the portfolio beta cell in the CAPM formula.' },
      { id: 'capm-tech-beta', step: 'D7', wrong: `=${rf}+${beta[0]}*${mrp}`,
        why: 'You used the beta of the tech share alone in the CAPM. The question asks for the return of the whole portfolio, which needs the portfolio beta.',
        fix: 'Point to the portfolio beta cell in the CAPM formula.' },
      { id: 'capm-per-share-no-tbills', step: 'D7', wrong: `=${pb((k) => `${w[k]}*(${rf}+${beta[k]}*${mrp})`)}`,
        why: 'You found a CAPM return for each share and weighted them, but left out the Treasury bills. Their part of the money still earns the risk-free rate, so the weights here do not add up to 1.',
        fix: 'Simplest: risk-free rate + portfolio beta × premium. (Weighting each share\'s CAPM return also works if the Treasury bills\' weight × risk-free rate is added.)' },
      { id: 'capm-rf-whole-number', step: 'D7', wrong: `=${+(num(rf) * 100).toFixed(10)}+D6*${mrp}`,
        why: 'You typed the risk-free rate as a whole number (percent without the % sign), so the return comes out about a hundred times too big.',
        fix: 'Point to the risk-free rate cell (it holds a decimal) instead of typing the number.' },
    ];
  },
  // </lib portfolio-beta>
  // <lib two-assets>
  'two-assets': function lib(ex, d, ref) {
    // the two shares: beta in column B, expected return in column C (rows 2 and 3)
    const b1 = 'B2', r1 = 'C2', b2 = 'B3', r2 = 'C3';
    const num = (c) => { const x = String(d.raw[c]); const v = parseFloat(x); return /%/.test(x) ? v / 100 : v; };
    const pct = (c) => +(num(c) * 100).toFixed(10);
    const mrp = (num(r1) - num(r2)) / (num(b1) - num(b2));
    return [
      // D1: market risk premium = slope of the line through the two shares
      { id: 'mrp-no-beta-diff', step: 'D1', wrong: `=${r1}-${r2}`,
        why: 'You took the difference of the two expected returns but did not divide it by the difference of the betas. The premium is the extra return for one whole unit of beta, so the return gap must be divided by the beta gap.',
        fix: 'Divide the return difference by the beta difference: (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-beta-sum', step: 'D1', wrong: `=(${r1}-${r2})/(${b1}+${b2})`,
        why: 'You divided by the sum of the betas instead of their difference. The return gap between the shares comes from the gap in their betas, so you must divide by that gap.',
        fix: 'Use (beta 1 − beta 2) under the line.' },
      { id: 'mrp-ratio-first', step: 'D1', wrong: `=${r1}/${b1}`,
        why: 'You divided the first share\'s return by its beta. That would only be the premium if the risk-free rate were 0. The CAPM line starts at the risk-free rate, so the premium is the slope between the two shares.',
        fix: 'Use (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-ratio-second', step: 'D1', wrong: `=${r2}/${b2}`,
        why: 'You divided the second share\'s return by its beta. That would only be the premium if the risk-free rate were 0. The CAPM line starts at the risk-free rate, so the premium is the slope between the two shares.',
        fix: 'Use (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-average-ratio', step: 'D1', wrong: `=AVERAGE(${r1}/${b1},${r2}/${b2})`,
        why: 'You averaged return ÷ beta of the two shares. Each of these ratios still contains the risk-free rate, so neither is the premium. The premium is the slope between the two shares: how much more return one extra unit of beta gives.',
        fix: 'Use (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-sign', step: 'D1', wrong: `=(${r2}-${r1})/(${b1}-${b2})`,
        why: 'You subtracted the returns in the other order than the betas, so the premium comes out negative. Both differences must go in the same order (share 1 minus share 2, on top and below).',
        fix: 'Use (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-flipped', step: 'D1', wrong: `=(${b1}-${b2})/(${r1}-${r2})`,
        why: 'You divided the beta difference by the return difference: the fraction is upside down. The premium is return per unit of beta, so the returns go on top.',
        fix: 'Use (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-no-brackets', step: 'D1', wrong: `=${r1}-${r2}/(${b1}-${b2})`,
        why: 'Without brackets around the returns, Excel divides only the second return by the beta difference and then subtracts it from the first. The whole return difference must be divided.',
        fix: 'Put brackets around the top: =(return 1 − return 2)/(beta 1 − beta 2).' },
      { id: 'mrp-extra-division', step: 'D1', wrong: `=(${r1}-${r2})/(${b1}-${b2})/${b2}`,
        why: 'After dividing the return gap by the beta gap you divided once more by a beta. The slope between the two shares already is the premium.',
        fix: 'Stop after (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-div-first-beta', step: 'D1', wrong: `=(${r1}-${r2})/${b1}`,
        why: 'You divided the return difference by the first share\'s beta only. The return gap belongs to the gap between the two betas, so divide by (beta 1 − beta 2).',
        fix: 'Use (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-div-beta-minus-one', step: 'D1', wrong: `=(${r1}-${r2})/(${b1}-1)`,
        why: 'You divided by (beta 1 − 1), the gap to the market\'s beta. But the return gap you used is between the two shares, so it must be divided by the gap between their betas.',
        fix: 'Use (return 1 − return 2) / (beta 1 − beta 2).' },
      { id: 'mrp-first-return-whole', step: 'D1', wrong: `=(${pct(r1)}-${r2})/(${b1}-${b2})`,
        why: 'You typed the first return as a whole number (percent without the % sign) and subtracted the other return, which is a decimal. The two numbers are not in the same unit.',
        fix: 'Point to the return cells instead of typing the numbers.' },
      { id: 'mrp-returns-whole', step: 'D1', wrong: `=(${pct(r1)}-${pct(r2)})/(${b1}-${b2})`,
        why: 'You typed the returns as whole numbers (percent without the % sign), so the premium is a hundred times too big when the next steps mix it with decimals.',
        fix: 'Point to the return cells (they hold decimals) instead of typing the numbers.' },
      // D2: risk-free rate = return 1 - beta 1 x premium
      { id: 'rf-no-beta-term', step: 'D2', wrong: `=${r1}`,
        why: 'You used the first share\'s expected return as the risk-free rate. A share with a beta above 0 earns more than the risk-free rate: its beta × the premium must be taken off.',
        fix: 'Solve the CAPM for the risk-free rate: return 1 − beta 1 × premium.' },
      { id: 'rf-second-share-return', step: 'D2', wrong: `=${r2}`,
        why: 'Your risk-free rate equals the second share\'s expected return. That share is not free of risk: it has a beta above 0, so its return still holds pay for risk. To reach the safe rate, the pay for ALL of a share\'s beta must be taken off, not only for the gap between the two betas.',
        fix: 'Take only the first share\'s own risk part off its return: return 1 − beta 1 × premium.' },
      // (the plain average of the two returns as the risk-free rate gives the same number as the more common
      //  'average of the two shares as the market return' in the last step, so only that one is kept)
      { id: 'rf-premium-no-beta', step: 'D2', wrong: `=${r1}-D1`,
        why: 'You took off the premium without multiplying it by the share\'s beta, as if the share had beta 1. The share earns beta × premium on top of the risk-free rate.',
        fix: 'Use return 1 − beta 1 × premium.' },
      { id: 'rf-second-premium-no-beta', step: 'D2', wrong: `=${r2}-D1`,
        why: 'You took the second share\'s return minus the premium without its beta, as if the share had beta 1. The share earns beta × premium on top of the risk-free rate.',
        fix: 'Use one share\'s return minus that same share\'s beta × premium.' },
      { id: 'rf-wrong-beta', step: 'D2', wrong: `=${r1}-${b2}*D1`,
        why: 'You mixed the two shares: the first share\'s return with the second share\'s beta. Return and beta must belong to the same share.',
        fix: 'Use return 1 − beta 1 × premium (or return 2 − beta 2 × premium).' },
      { id: 'rf-wrong-return', step: 'D2', wrong: `=${r2}-${b1}*D1`,
        why: 'You mixed the two shares: the second share\'s return with the first share\'s beta. Return and beta must belong to the same share.',
        fix: 'Use return 1 − beta 1 × premium (or return 2 − beta 2 × premium).' },
      { id: 'rf-times-beta', step: 'D2', wrong: `=(${r1}-D1)*${b1}`,
        why: 'You subtracted the premium from the return and then multiplied by the beta. In the CAPM only the premium is multiplied by the beta: return = risk-free rate + beta × premium.',
        fix: 'Use return 1 − beta 1 × premium.' },
      { id: 'rf-divide-beta', step: 'D2', wrong: `=(${r1}-D1)/${b1}`,
        why: 'You divided by the beta instead of multiplying the premium by it. Solving return = risk-free rate + beta × premium for the risk-free rate gives return − beta × premium.',
        fix: 'Use return 1 − beta 1 × premium.' },
      { id: 'rf-brackets', step: 'D2', wrong: `=(${r1}-${b1})*D1`,
        why: 'Your brackets make Excel subtract the beta from the return first and then multiply by the premium. A beta is not a return; only beta × premium should be taken off the return.',
        fix: 'Remove the brackets: return 1 − beta 1 × premium.' },
      { id: 'rf-plus-instead-of-times', step: 'D2', wrong: `=${r1}-${b1}+D1`,
        why: 'You subtracted the beta as a number and added the premium. The beta must multiply the premium, and that product is taken off the return.',
        fix: 'Use return 1 − beta 1 × premium.' },
      { id: 'rf-sign', step: 'D2', wrong: `=${r1}+${b1}*D1`,
        why: 'You added beta × premium to the return instead of taking it off. The share\'s return is the risk-free rate plus its risk part, so the risk-free rate is the return minus that part.',
        fix: 'Use return 1 − beta 1 × premium.' },
      { id: 'rf-premium-twice', step: 'D2', wrong: `=${r1}-${b1}*D1-D1`,
        why: 'You took the premium off a second time. Only beta × premium has to be subtracted from the return.',
        fix: 'Use return 1 − beta 1 × premium, nothing more.' },
      { id: 'rf-return-gap-as-premium', step: 'D2', wrong: `=${r1}-${b1}*(${r1}-${r2})`,
        why: 'Inside the formula you used the return difference of the shares instead of the premium you found. The return gap is not yet the premium: it still has to be divided by the beta gap.',
        fix: 'Point to your premium cell: return 1 − beta 1 × premium.' },
      { id: 'rf-rounded-premium', step: 'D2', wrong: `=${r1}-${b1}*${Math.round(mrp * 100) / 100}`,
        why: 'You typed the premium rounded instead of pointing to its cell. Multiplied by the beta, the small rounding error makes the risk-free rate visibly wrong.',
        fix: 'Point to the premium cell so the full, unrounded number is used.' },
      { id: 'rf-from-average-market', step: 'D2', wrong: `=AVERAGE(${r1}:${r2})-D1`,
        why: 'You assumed the market return is the average of the two shares and took the premium off it. The market is the portfolio with beta 1; the average of these two shares has a different beta, so its return is not the market return.',
        fix: 'Find the risk-free rate from one share: return 1 − beta 1 × premium. The market return is the risk-free rate + premium.' },
      { id: 'rf-from-ratio-market', step: 'D2', wrong: `=${r1}/${b1}-D1`,
        why: 'You took return ÷ beta of the first share as the market return and took the premium off it. Dividing by the beta does not give the market return, because the return also contains the risk-free rate.',
        fix: 'Find the risk-free rate from one share: return 1 − beta 1 × premium.' },
      // D3: market return = risk-free rate + premium
      { id: 'mkt-first-share', step: 'D3', wrong: `=${r1}`,
        why: 'Your market return equals the first share\'s expected return. That is the return for the beta of that share. The market has a beta of 1, so it earns exactly one premium over the risk-free rate.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-only-rf', step: 'D3', wrong: '=D2',
        why: 'You stopped at the risk-free rate. The market earns the risk-free rate plus the market risk premium.',
        fix: 'Add the premium: risk-free rate + premium.' },
      { id: 'mkt-only-premium', step: 'D3', wrong: '=D1',
        why: 'You gave only the premium as the market return. The premium is the extra over the risk-free rate, so the risk-free rate must be added.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-average', step: 'D3', wrong: `=AVERAGE(${r1}:${r2})`,
        why: 'Your market return is the average of the two shares\' returns (using the average of their betas instead of 1 gives the same number). The market has a beta of exactly 1, and the average of these two shares does not, so its return is not the market return.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-ratio-first', step: 'D3', wrong: `=${r1}/${b1}`,
        why: 'You divided the first share\'s return by its beta. That is not the market return, because the share\'s return also contains the risk-free rate, which does not grow with beta.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-minus', step: 'D3', wrong: '=D2-D1',
        why: 'You subtracted the premium from the risk-free rate. The market earns more than the risk-free rate, so the premium is added.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-premium-twice', step: 'D3', wrong: '=D2+D1+D1',
        why: 'You added the premium twice. The market (beta 1) earns the premium once on top of the risk-free rate.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-times', step: 'D3', wrong: '=D2*(1+D1)',
        why: 'You multiplied the risk-free rate by (1 + premium). In the CAPM the premium is simply added to the risk-free rate.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-compound', step: 'D3', wrong: '=(1+D2)*(1+D1)-1',
        why: 'You combined the two rates by compounding them. In the CAPM the market return is simply the risk-free rate plus the premium.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-plus-one', step: 'D3', wrong: '=1+D2+D1',
        why: 'You added 1, which turns the return into a growth factor. The question asks for the return itself.',
        fix: 'Leave out the 1: risk-free rate + premium.' },
      { id: 'mkt-plus-first-return', step: 'D3', wrong: `=${r1}+D1`,
        why: 'You added the premium to the first share\'s return instead of to the risk-free rate. The market return starts from the risk-free rate.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-plus-second-return', step: 'D3', wrong: `=D2+${r2}`,
        why: 'You added the second share\'s return to the risk-free rate instead of the premium.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-times-second-beta', step: 'D3', wrong: `=D2+D1*${b2}`,
        why: 'You multiplied the premium by the second share\'s beta. That gives that share\'s return; the market has beta 1, so it gets the premium once.',
        fix: 'Use risk-free rate + premium.' },
      { id: 'mkt-average-beta', step: 'D3', wrong: `=D2+D1*AVERAGE(${b1}:${b2})`,
        why: 'You used the average beta of the two shares for the market. The market always has a beta of exactly 1.',
        fix: 'Use risk-free rate + 1 × premium, so simply risk-free rate + premium.' },
      { id: 'mkt-share-premium', step: 'D3', wrong: `=${r1}-D2`,
        why: 'You took the first share\'s return minus the risk-free rate. That is the risk premium of that share, not the return of the market.',
        fix: 'Use risk-free rate + premium.' },
    ];
  },
  // </lib two-assets>
  // <lib capm>
  'capm': function lib(ex, d, ref) {
    const rf = d.at(/Risk-free/), rm = d.at(/Market return/);
    const fA = d.at(/^A:/), bA = d.at(/^A:/, 'C'), fB = d.at(/^B:/), bB = d.at(/^B:/, 'C');
    const both = (fa, fb) => ({ D2: fa(bA, fA), D3: fb(bB, fB) });
    return [
      // D2/D3: required returns
      { id: 'req-market-return', step: 'D2', over: both(() => `=${rm}`, () => `=${rm}`),
        why: 'You used the market return as the required return of each share and left out beta. CAPM says a share with more market risk (higher beta) must offer more, and one with lower beta less.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-beta-times-market', step: 'D2', over: both((b) => `=${b}*${rm}`, (b) => `=${b}*${rm}`),
        why: 'Beta ended up multiplying the whole market return, and the risk-free rate is missing from the result (either left out, or added and taken off again because the brackets around market return − risk-free rate are missing). In CAPM beta multiplies only the extra return (market return − safe rate), and the safe rate is then added on top.',
        fix: 'Required return = risk-free rate + beta × (market return − risk-free rate), with the brackets, or use the premium cell.' },
      { id: 'req-betaB-only-market', step: 'D3', wrong: `=${bB}*${rm}`,
        why: 'For this share you multiplied beta by the whole market return and left out the risk-free rate. Beta multiplies only the market risk premium, and the safe rate is added on top.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-betas-swapped', step: 'D2', over: { D2: `=${rf}+${bB}*D1`, D3: `=${rf}+${bA}*D1` },
        why: 'You swapped the betas: each share\'s required return uses the OTHER share\'s beta. Each share must use its own beta from its own row.',
        fix: 'Use the beta in the same row as the share.' },
      { id: 'req-copied-beta', step: 'D2', wrong: `=${rf}+${bB}*D1`,
        why: 'This share\'s required return uses the other share\'s beta. This often happens when a formula is copied without changing the beta cell.',
        fix: 'Use the beta in the same row as this share.' },
      { id: 'req-copied-betaA', step: 'D3', wrong: `=${rf}+${bA}*D1`,
        why: 'This share\'s required return uses the other share\'s beta. This often happens when a formula is copied without changing the beta cell.',
        fix: 'Use the beta in the same row as this share.' },
      { id: 'req-forecast-as-premium', step: 'D2', over: both((b, f) => `=${rf}+${b}*${f}`, (b, f) => `=${rf}+${b}*${f}`),
        why: 'You multiplied beta by the share\'s own forecast return instead of the market risk premium. The CAPM required return does not use the analyst\'s forecast at all; beta multiplies the market return minus the safe rate.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-forecast-for-beta', step: 'D3', wrong: `=${rf}+${fB}*D1`,
        why: 'You used the share\'s forecast return in place of its beta. The forecast is in the next column; beta is the number that measures market risk.',
        fix: 'Required return = risk-free rate + this share\'s beta × market risk premium.' },
      { id: 'req-rf-times-beta', step: 'D2', over: both((b) => `=${rf}*${b}+D1`, (b) => `=${rf}*${b}+D1`),
        why: 'You multiplied beta by the risk-free rate and added the whole premium. It is the other way round: beta scales the market risk premium, and the safe rate is added as it is.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-rf-plus-beta-bracket', step: 'D2', over: both((b) => `=(${rf}+${b})*D1`, (b) => `=(${rf}+${b})*D1`),
        why: 'Your brackets add the risk-free rate to beta before multiplying by the premium. The safe rate is a return of its own and must be added AFTER beta × premium, not mixed into beta.',
        fix: 'Required return = risk-free rate + beta × market risk premium, with no brackets around rate + beta.' },
      { id: 'req-divide-beta', step: 'D2', over: both((b) => `=${rf}+${b}/D1`, (b) => `=${rf}+${b}/D1`),
        why: 'You divided beta by the premium instead of multiplying. Beta tells how many times the market\'s extra return the share must earn, so it multiplies the premium.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-one-over-beta', step: 'D2', over: both((b) => `=${rf}+(1/${b})*D1`, (b) => `=${rf}+(1/${b})*D1`),
        why: 'You used 1 divided by beta instead of beta itself. A riskier share (higher beta) must earn MORE, so the premium is multiplied by beta, not divided by it.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-is-forecast', step: 'D2', over: { D2: `=${fA}`, D3: `=${fB}` },
        why: 'You took the analyst\'s forecast as the required return. The required return comes from CAPM (safe rate, beta, market premium); the forecast is what you compare it with afterwards.',
        fix: 'Required return = risk-free rate + beta × market risk premium; then compare the forecast with it.' },
      { id: 'req-premium-twice', step: 'D2', over: both((b) => `=${rf}+${b}*D1+D1`, (b) => `=${rf}+${b}*D1+D1`),
        why: 'You added the market risk premium once more after beta × premium. Beta already says how much of the premium the share needs, so the premium is not added again.',
        fix: 'Required return = risk-free rate + beta × market risk premium, nothing more.' },
      { id: 'req-beta-squared', step: 'D2', over: both((b) => `=${rf}+${b}*${b}*D1`, (b) => `=${rf}+${b}*${b}*D1`),
        why: 'You multiplied by beta twice. Beta appears only once in CAPM.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-rf-twice', step: 'D2', over: both((b) => `=${rf}+${rf}+${b}*D1`, (b) => `=${rf}+${rf}+${b}*D1`),
        why: 'You added the risk-free rate twice. It is added only once, on top of beta × premium.',
        fix: 'Required return = risk-free rate + beta × market risk premium.' },
      { id: 'req-beta-percent', step: 'D2', over: both((b) => `=${rf}+${b}/100*D1`, (b) => `=${rf}+${b}/100*D1`),
        why: 'You typed beta as a percent (for example 1.2% instead of 1.2). Beta is a plain number, not a percentage, so the beta part became almost zero.',
        fix: 'Use beta as the plain number from the table (better: point to its cell).' },
      { id: 'req-rf-whole-number', step: 'D2', over: both((b) => `=${rf}*100+${b}*D1`, (b) => `=${rf}*100+${b}*D1`),
        why: 'You typed the risk-free rate as a whole number (for example 2 instead of 2%). The spreadsheet then adds 2 = 200%, so the required return is far too large.',
        fix: 'Point to the risk-free rate cell, or type it with a % sign.' },
      // D4/D5: forecast - required
      { id: 'gap-vs-rf', step: 'D4', wrong: `=${fA}-${rf}`,
        why: 'You compared the forecast with the risk-free rate. The question is if the share pays enough for ITS risk. So compare with the return that CAPM requires, and subtract that.',
        fix: 'Forecast − required return (the CAPM result for this share).' },
      { id: 'gap-vs-market', step: 'D4', over: { D4: `=${fA}-${rm}`, D5: `=${fB}-${rm}` },
        why: 'You compared each forecast with the market return. Each share has its own required return that depends on its beta; that is what the forecast must be compared with.',
        fix: 'Forecast − required return of the same share.' },
      { id: 'gap-divide', step: 'D4', over: { D4: `=${fA}/D2`, D5: `=${fB}/D3` },
        why: 'You divided the forecast by the required return instead of subtracting. The question asks for the difference in percentage points: forecast − required.',
        fix: 'Subtract: forecast − required return.' },
      { id: 'gap-vs-premium', step: 'D4', over: { D4: `=${fA}-D1`, D5: `=${fB}-D1` },
        why: 'You subtracted the market risk premium instead of the share\'s required return. The premium is only one ingredient of the required return.',
        fix: 'Forecast − required return of the same share.' },
      { id: 'gap-abs', step: 'D4', over: { D4: `=ABS(${fA}-D2)`, D5: `=ABS(${fB}-D3)` },
        why: 'Your difference has the wrong sign. The sign is the whole point here: forecast − required is positive for an undervalued (cheap) share and negative for an overvalued one. So subtract in this order and keep a minus sign when it comes out.',
        fix: 'Use forecast − required return, with no ABS.' },
      { id: 'gap-reversed', step: 'D4', over: { D4: `=D2-${fA}`, D5: `=D3-${fB}` },
        why: 'You subtracted the wrong way round: required minus forecast (wrapping a negative gap in ABS gives the same number). Then a cheap share shows a negative number, the opposite of what the question defines.',
        fix: 'Use forecast − required return, with no ABS.' },
      // D1: market risk premium
      { id: 'prem-no-rf', step: 'D1', wrong: `=${rm}`,
        why: 'You used the market return itself as the market risk premium. The premium is only the EXTRA return the market gives above the safe rate, so the safe rate must be taken off.',
        fix: 'Market risk premium = market return − risk-free rate.' },
      { id: 'prem-plus-rf', step: 'D1', wrong: `=${rm}+${rf}`,
        why: 'You added the risk-free rate to the market return. The premium is what the market pays above the safe rate, so the safe rate must be subtracted, not added.',
        fix: 'Market risk premium = market return − risk-free rate.' },
      { id: 'prem-rf-twice', step: 'D1', wrong: `=${rm}-${rf}-${rf}`,
        why: 'You subtracted the risk-free rate twice. It is taken off the market return only once.',
        fix: 'Market risk premium = market return − risk-free rate, subtracting the safe rate once.' },
      { id: 'prem-avg-forecast', step: 'D1', wrong: `=AVERAGE(${fA},${fB})`,
        why: 'You used the average of the analyst\'s two forecasts as the market risk premium. The premium comes from the whole market, not from these two shares, and it is the market return minus the safe rate.',
        fix: 'Market risk premium = market return − risk-free rate.' },
      { id: 'prem-from-forecast', step: 'D1', wrong: `=${fA}-${rf}`,
        why: 'You took one share\'s forecast return minus the safe rate as the market risk premium. The premium must come from the market portfolio (all shares together), not from a single share.',
        fix: 'Market risk premium = market return − risk-free rate.' },
      { id: 'prem-wrong-way', step: 'D1', wrong: `=${rf}-${rm}`,
        why: 'You subtracted the wrong way round: risk-free rate minus market return. The premium is what the market gives above the safe rate, so the market return comes first.',
        fix: 'Market risk premium = market return − risk-free rate.' },
    ].map((e) => (e.over && !e.wrong ? { ...e, wrong: e.over[e.step] } : e));
  },
  // </lib capm>,
  // <lib capm-solve>
  'capm-solve': function lib(ex, d, ref) {
    if (ref.cells.D3 !== '=D1/D2') return [];
    const er = d.at(/Expected return of the share/), rf = d.at(/Risk-free rate/), rm = d.at(/Expected market return/);
    const E = (f) => ({ step: 'D3', wrong: f });
    return [
      { id: 'beta-raw-ratio', ...E(`=${er}/${rm}`),
        why: 'You divided the share\'s full return by the full market return. Beta compares the EXTRA returns above the risk-free rate, so the safe rate must be taken off both first.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-upside-down', ...E(`=(${rm}-${rf})/(${er}-${rf})`),
        why: 'Your division is upside down: market premium divided by the share\'s premium. From CAPM, share premium = beta × market premium, so beta = share premium / market premium.',
        fix: 'Put the share\'s extra return on top and the market risk premium below.' },
      { id: 'beta-multiply', ...E(`=(${er}-${rf})*(${rm}-${rf})`),
        why: 'You multiplied the two premiums. To get beta out of "share premium = beta × market premium" you must divide by the market premium.',
        fix: 'Beta = share extra return / market risk premium.' },
      { id: 'beta-squared-denominator', ...E(`=(${er}-${rf})/(${rm}-${rf})^2`),
        why: 'You squared the market risk premium. That belongs to the beta formula with variances (covariance over variance), not to solving CAPM; here the premium appears once.',
        fix: 'Remove the ^2: divide by the market risk premium itself.' },
      { id: 'beta-squared', ...E(`=((${er}-${rf})/(${rm}-${rf}))^2`),
        why: 'You squared the whole ratio at the end. Beta is the ratio of the two premiums itself, without a power.',
        fix: 'Remove the ^2.' },
      { id: 'beta-is-market-premium', ...E(`=${rm}-${rf}`),
        why: 'You gave the market risk premium as the beta and never used the share\'s return. The premium is only the bottom of the fraction.',
        fix: 'Divide the share\'s extra return by this market risk premium.' },
      { id: 'beta-is-share-premium', ...E(`=${er}-${rf}`),
        why: 'You stopped after the share\'s extra return and never divided. Beta is how many times the market premium this extra return is.',
        fix: 'Divide the share\'s extra return by the market risk premium.' },
      { id: 'beta-div-rf', ...E(`=(${er}-${rf})/${rf}`),
        why: 'You divided by the risk-free rate. Beta measures the share against the MARKET, so divide by the market risk premium (market return − risk-free rate).',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-div-market-plus-rf', ...E(`=(${er}-${rf})/(${rm}+${rf})`),
        why: 'In the bottom part you added the risk-free rate to the market return. The market risk premium is the market return MINUS the safe rate.',
        fix: 'Bottom part: market return − risk-free rate.' },
      { id: 'beta-sqrt', ...E(`=(${er}-${rf})/SQRT(${rm}-${rf})`),
        why: 'You took a square root of the market premium. Solving CAPM for beta needs only a plain division by the market risk premium.',
        fix: 'Remove SQRT: divide by the market risk premium itself.' },
      { id: 'beta-numerator-reversed', ...E(`=(${rf}-${er})/(${rm}-${rf})`),
        why: 'You subtracted the wrong way in the top part (risk-free minus share return), so beta has the wrong sign.',
        fix: 'Top part: share return − risk-free rate.' },
      { id: 'beta-numerator-plus', ...E(`=(${er}+${rf})/(${rm}-${rf})`),
        why: 'You added the risk-free rate to the share\'s return in the top part. The extra return of the share is its return MINUS the safe rate.',
        fix: 'Top part: share return − risk-free rate.' },
      { id: 'beta-times-100', ...E(`=(${er}-${rf})/(${rm}-${rf})*100`),
        why: 'You multiplied beta by 100 as if it were a percentage. Beta is a plain number (about 1 for an average share), not a percent.',
        fix: 'Remove the ×100.' },
      { id: 'beta-no-brackets-bottom', ...E(`=(${er}-${rf})/${rm}-${rf}`),
        why: 'The brackets around the bottom part are missing, so the spreadsheet divides by the market return only and then subtracts the risk-free rate from the result.',
        fix: 'Put brackets around the bottom: /(market return − risk-free rate).' },
      { id: 'beta-no-brackets-top', ...E(`=${er}-${rf}/(${rm}-${rf})`),
        why: 'The brackets around the top part are missing, so only the risk-free rate is divided by the market premium and then subtracted from the share return.',
        fix: 'Put brackets around the top: (share return − risk-free rate) / (market premium).' },
      { id: 'beta-top-no-rf', ...E(`=${er}/(${rm}-${rf})`),
        why: 'You did not subtract the risk-free rate from the share\'s return in the top part. Beta compares extra returns, so the safe rate is taken off the share return too.',
        fix: 'Top part: share return − risk-free rate.' },
      { id: 'beta-bottom-no-rf', ...E(`=(${er}-${rf})/${rm}`),
        why: 'You divided by the market return instead of the market risk premium. The safe rate must be taken off the market return as well.',
        fix: 'Bottom part: market return − risk-free rate.' },
      { id: 'beta-subtract-after', ...E(`=${er}/(${rm}-${rf})-${rf}`),
        why: 'You divided first and subtracted the risk-free rate afterwards. The safe rate must be taken off the share return BEFORE dividing, inside the top part.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-raw-ratio-minus-rf', ...E(`=${er}/${rm}-${rf}`),
        why: 'You divided the share return by the market return and took the risk-free rate off at the end. The safe rate must be taken off both returns BEFORE dividing.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-rf-twice-top', ...E(`=(${er}-2*${rf})/(${rm}-${rf})`),
        why: 'You subtracted the risk-free rate twice in the top part. It is taken off only once.',
        fix: 'Top part: share return − risk-free rate.' },
      { id: 'beta-rf-twice-bottom', ...E(`=(${er}-${rf})/(${rm}-2*${rf})`),
        why: 'You subtracted the risk-free rate twice in the bottom part. The market risk premium takes it off only once.',
        fix: 'Bottom part: market return − risk-free rate.' },
      { id: 'beta-minus-1', ...E(`=(${er}-${rf})/(${rm}-${rf})-1`),
        why: 'Your number says how much the share\'s beta lies ABOVE 1, the beta of the market, so it is exactly 1 too low. That is what you get when the share is compared with the market return instead of with the SAFE rate on top, and also when 1 is taken off at the end.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate), nothing more.' },
      { id: 'beta-plus-1', ...E(`=1+(${er}-${rf})/(${rm}-${rf})`),
        why: 'You added 1 to the ratio. Beta is not measured "around 1" in this formula; the ratio of the two premiums IS the beta.',
        fix: 'Remove the 1 +.' },
      { id: 'beta-times-market', ...E(`=(${er}-${rf})/(${rm}-${rf})*${rm}`),
        why: 'You multiplied the beta by the market return at the end. The ratio of the two premiums is already the beta.',
        fix: 'Stop after the division.' },
      { id: 'beta-plus-rf', ...E(`=(${er}-${rf})/(${rm}-${rf})+${rf}`),
        why: 'You added the risk-free rate to the beta at the end. Beta is a plain number, the ratio of the two premiums; the safe rate is already used inside them.',
        fix: 'Stop after the division.' },
      { id: 'beta-market-vs-share', ...E(`=(${rm}-${er})/(${rm}-${rf})`),
        why: 'You measured the share against the market (market return − share return). Both premiums are measured above the risk-free rate.',
        fix: 'Top part: share return − risk-free rate.' },
      { id: 'beta-market-for-share', ...E(`=(${rm}-${rf})/(${rm}-${rf})`),
        why: 'You used the market return in the top part instead of the share\'s return, so the answer is always 1 (the beta of the market itself).',
        fix: 'Top part: the SHARE\'s expected return − risk-free rate.' },
      { id: 'beta-share-over-rf', ...E(`=${er}/${rf}`),
        why: 'You divided the share return by the risk-free rate and never used the market return. Beta measures the share\'s risk compared with the MARKET.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-div-own-return', ...E(`=(${er}-${rf})/${er}`),
        why: 'You divided the share\'s premium by the share\'s own return. The bottom part must be the market risk premium.',
        fix: 'Bottom part: market return − risk-free rate.' },
      { id: 'beta-relative-diff', ...E(`=(${er}-${rm})/${rm}`),
        why: 'You worked out how far the share\'s return is from the market\'s in percent. Beta is the ratio of the two premiums above the risk-free rate.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-capm-forward', ...E(`=${rf}+${er}*(${rm}-${rf})`),
        why: 'You ran the CAPM formula forward, putting the share\'s return where beta goes. Here the return is known and beta is unknown, so the formula must be solved for beta.',
        fix: 'Solve return = risk-free + beta × premium for beta: beta = (return − risk-free) / premium.' },
      { id: 'beta-upside-down-no-rf', ...E(`=(${rm}-${rf})/${er}`),
        why: 'Two slips: the fraction is upside down, and the risk-free rate is not taken off the share\'s return.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-market-over-share-premium', ...E(`=${rm}/(${er}-${rf})`),
        why: 'Two slips: the fraction is upside down, and the risk-free rate is not taken off the market return.',
        fix: 'Beta = (share return − risk-free rate) / (market return − risk-free rate).' },
      { id: 'beta-top-whole-number', step: 'D3', wrong: `=(${er}*100-${rf})/(${rm}-${rf})`,
        why: 'You typed the share\'s return as a whole number (like 7 for 7%), while the other cells hold real percentages. In a spreadsheet 7 means 700%, so beta comes out about a hundred times too big.',
        fix: 'Point to the return cell (or type it with a % sign).' },
      { id: 'beta-top-whole-no-rf-bottom', step: 'D3', wrong: `=(${er}-${rf})*100/${rm}`,
        why: 'Two slips: the top numbers were typed as whole percent numbers (like 7 for 7%) while the bottom is a real percentage, and the risk-free rate is not taken off the market return.',
        fix: 'Point to the cells instead of typing numbers, and divide by (market return − risk-free rate).' },
      { id: 'beta-avg-top', step: 'D3', wrong: `=((${er}+${rm})/2-${rf})/(${rm}-${rf})`,
        why: 'In the top part you used the average of the share return and the market return. The top part is the SHARE\'s own extra return: share return − risk-free rate.',
        fix: 'Top part: share return − risk-free rate.' },
      { id: 'helper-premium-wrong', step: 'D2', wrong: `=${rm}-${er}`,
        why: 'Your market risk premium is the market return minus the SHARE\'s return. The market premium is the market return minus the risk-free rate.',
        fix: 'Market risk premium = market return − risk-free rate.' },
      { id: 'helper-divide-by-market', step: 'D3', wrong: `=D1/${rm}`,
        why: 'You divided the share\'s extra return by the market return cell instead of by your market risk premium.',
        fix: 'Divide by the market risk premium (market return − risk-free rate).' },
      { id: 'helper-market-premium-answer', step: 'D3', wrong: '=D2',
        why: 'You gave the market risk premium as the answer. Beta is the share\'s extra return divided by that premium.',
        fix: 'Beta = share extra return / market risk premium.' },
      { id: 'beta-round', ...E(`=ROUND((${er}-${rf})/(${rm}-${rf}),1)`),
        why: 'You rounded beta inside the formula, so the cell holds a less exact number than asked.',
        fix: 'Remove ROUND; change the number format if you want fewer decimals shown.' },
    ];
  },
  // </lib capm-solve>,
  // <lib geometric>
  'geometric': function lib(ex, d, ref) {
    const inv = d.at(/Invested/);
    const a = [];
    for (let i = 1; d.has(new RegExp('^Return year ' + i + '$')); i++) a.push(d.at(new RegExp('^Return year ' + i + '$')));
    const k = a.length, rng = `${a[0]}:${a[k - 1]}`;
    const prod = (fn) => a.map(fn).join('*');
    const flip = (j) => `=${prod((c, i) => (i === j ? `(1-${c})` : `(1+${c})`))}`;
    const out = [
      // D1
      { id: 'arith-divide-k-minus-1', step: 'D1', wrong: `=SUM(${rng})/${k - 1}`,
        why: 'You divided the sum of the returns by one year fewer than there are. The plain average divides by the full number of years.',
        fix: 'Use =AVERAGE of all the yearly returns.' },
      { id: 'arith-sum', step: 'D1', wrong: `=SUM(${rng})`,
        why: 'You added up the returns but did not divide by the number of years.',
        fix: 'Use =AVERAGE of all the yearly returns.' },
      // D2
      { id: 'prod-raw-returns', step: 'D2', wrong: `=${prod((c) => c)}`,
        why: 'You multiplied the returns themselves. Growth over several years comes from multiplying the growth factors (1 + return), because each year\'s return is earned on the money you have at that point.',
        fix: 'Multiply (1 + return) of every year.' },
      { id: 'prod-minus-1', step: 'D2', wrong: `=${prod((c) => `(1+${c})`)}-1`,
        why: 'You subtracted 1 from the product of the growth factors. That gives the total return, but the next steps (the root and the value today) need the total growth FACTOR.',
        fix: 'Keep the plain product of the (1 + return) factors, without −1.' },
      { id: 'prod-plus-last', step: 'D2', wrong: `=${prod((c, i) => (i < k - 1 ? `(1+${c})` : 'X')).replace('*X', '')}+(1+${a[k - 1]})`,
        why: 'You wrote a plus sign instead of a times sign before the last year. Growth factors are multiplied, never added.',
        fix: 'Multiply all the (1 + return) factors.' },
      { id: 'prod-last-twice', step: 'D2', wrong: `=${prod((c) => `(1+${c})`)}*(1+${a[k - 1]})`,
        why: 'You multiplied the last year\'s growth factor twice, so one year too many is counted.',
        fix: 'Multiply each year\'s (1 + return) exactly once.' },
      { id: 'prod-sum-factors', step: 'D2', wrong: `=SUM(${a.map((c) => `1+${c}`).join(',')})`,
        why: 'You added the growth factors instead of multiplying them. Over several years money grows by one factor AFTER another, which means multiplying.',
        fix: 'Multiply all the (1 + return) factors, e.g. with PRODUCT.' },
      // D3
      { id: 'geo-is-arith', step: 'D3', wrong: '=D1',
        why: 'You gave the arithmetic average as the geometric one. When returns go up and down the compound (geometric) average is lower: it is the one fixed yearly rate that turns the start amount into the end amount.',
        fix: 'Geometric average = (total growth factor)^(1/number of years) − 1.' },
      { id: 'geo-divide', step: 'D3', wrong: `=(D2-1)/${k}`,
        why: 'You divided the total return by the number of years. That ignores compounding; the yearly compound rate needs a ROOT (power 1/number of years), not a division.',
        fix: 'Geometric average = (total growth factor)^(1/number of years) − 1.' },
      { id: 'geo-no-minus1', step: 'D3', wrong: `=D2^(1/${k})`,
        why: 'You forgot the −1 at the end, so the cell shows a growth factor (around 1) instead of a return.',
        fix: 'Subtract 1 after taking the root.' },
      { id: 'geo-no-root', step: 'D3', wrong: '=D2-1',
        why: 'This is the total return over all years, not the average per year. You must spread it over the years with the root.',
        fix: 'Take the root: (total growth factor)^(1/number of years) − 1.' },
      { id: 'geo-root-of-arith', step: 'D3', wrong: `=(1+D1)^(1/${k})-1`,
        why: 'You took the root of 1 plus the arithmetic average. The arithmetic average is already per year; the root must be applied to the TOTAL growth factor of all years.',
        fix: 'Geometric average = (total growth factor)^(1/number of years) − 1.' },
      { id: 'geo-root-k-minus-1', step: 'D3', wrong: `=D2^(1/${k - 1})-1`,
        why: 'You took the root with one year fewer than there are (counting gaps between years). Each return is one full year, so the number of years is the number of returns.',
        fix: 'Use power 1/(number of returns).' },
      { id: 'geo-no-brackets', step: 'D3', wrong: `=D2^1/${k}-1`,
        why: 'The brackets around 1/number of years are missing. The spreadsheet then first takes the power 1 and divides by the number of years after that, which is not a root.',
        fix: 'Write the power with brackets: ^(1/number of years).' },
      { id: 'geo-var-p', step: 'D3', wrong: `=D1-VAR.P(${rng})/2`,
        why: 'You used the shortcut "arithmetic average minus half the variance". That is only an approximation; the question wants the exact compound average.',
        fix: 'Geometric average = (total growth factor)^(1/number of years) − 1.' },
      { id: 'geo-var-s', step: 'D3', wrong: `=D1-VAR.S(${rng})/2`,
        why: 'You used the shortcut "arithmetic average minus half the variance". That is only an approximation; the question wants the exact compound average.',
        fix: 'Geometric average = (total growth factor)^(1/number of years) − 1.' },
      { id: 'geo-minus1-twice', step: 'D3', wrong: `=D2^(1/${k})-1-1`,
        why: 'You subtracted 1 twice. Only one −1 is needed to turn the growth factor into a rate.',
        fix: 'Subtract 1 once after the root.' },
      { id: 'geo-first-last', step: 'D3', wrong: `=((1+${a[0]})*(1+${a[k - 1]}))^(1/2)-1`,
        why: 'You used only the first and the last year. Every year\'s return counts in the compound average.',
        fix: 'Multiply the growth factors of ALL years, then take the root with the number of years.' },
      { id: 'geo-avg-factors', step: 'D3', wrong: `=AVERAGE(${a.map((c) => `1+${c}`).join(',')})-1`,
        why: 'The average of the growth factors minus 1 is just the arithmetic average again. The compound average multiplies the factors and takes a root.',
        fix: 'Geometric average = (product of growth factors)^(1/number of years) − 1.' },
      // D4
      { id: 'value-one-year', step: 'D4', wrong: '=B1*(1+D3)'.replace('B1', inv),
        why: 'You grew the money by the yearly rate only once. The fund was held for several years, so it grows once per year.',
        fix: 'Value today = invested × total growth factor (or × (1 + geometric average)^number of years).' },
      { id: 'value-years-plus1', step: 'D4', wrong: `=${inv}*(1+D3)^${k + 1}`,
        why: 'You grew the money for one year too many. The total growth factor already holds every year\'s growth.',
        fix: 'Value today = invested × total growth factor, nothing more.' },
      { id: 'value-years-minus1', step: 'D4', wrong: `=${inv}*(1+D3)^${k - 1}`,
        why: 'You grew the money for one year too few.',
        fix: 'Use the number of years the money was invested.' },
      { id: 'value-add-factor', step: 'D4', wrong: `=${inv}+D2`,
        why: 'You added the growth factor to the money. A growth factor must MULTIPLY the amount.',
        fix: 'Value today = invested × total growth factor.' },
      { id: 'value-simple', step: 'D4', wrong: `=${inv}*(1+${k}*D1)`,
        why: 'You used simple growth with the arithmetic average (start × (1 + years × average)). Returns compound, and up-and-down years do not cancel out like that.',
        fix: 'Value today = invested × total growth factor.' },
      { id: 'value-arith-compound', step: 'D4', wrong: `=${inv}*(1+D1)^${k}`,
        why: 'You compounded the arithmetic average. That overstates the end value when returns go up and down; only the geometric average gives the true end value.',
        fix: 'Value today = invested × total growth factor (or with the geometric average).' },
      { id: 'value-arith-compound-short', step: 'D4', wrong: `=${inv}*(1+D1)^${k - 1}`,
        why: 'You compounded the arithmetic average, and for one year too few. The true end value uses the actual growth of every year.',
        fix: 'Value today = invested × total growth factor.' },
      { id: 'value-gain-only', step: 'D4', wrong: `=${inv}*D2-${inv}`,
        why: 'You subtracted the amount invested, so the cell shows only the gain. The question asks what the investment is worth now.',
        fix: 'Value today = invested × total growth factor.' },
    ];
    // a negative year used with the wrong sign
    a.forEach((c, j) => out.push({ id: `prod-sign-year${j + 1}`, step: 'D2', wrong: flip(j),
      why: 'For one year you wrote (1 − return) instead of (1 + return). The minus sign is already inside the return for a loss year, so always write 1 + return.',
      fix: 'Use (1 + return) for every year, whether the return is positive or negative.' }));
    return out;
  },
  // </lib geometric>,
  // <lib holding-return>
  'holding-return': function lib(ex, d, ref) {
    const N = d.at(/^Shares/), P0 = d.at(/Purchase price/), D = d.at(/Dividend per share/), P1 = d.at(/Price today/);
    return [
      // D1 dividend yield
      { id: 'dy-today-price', step: 'D1', wrong: `=${D}/${P1}`,
        why: 'You divided the dividend by today\'s price. A holding-period return measures what you earned on the money you PAID, so divide by the purchase price.',
        fix: 'Dividend yield = dividend per share / purchase price.' },
      { id: 'dy-shares', step: 'D1', wrong: `=${D}/${N}`,
        why: 'You divided the dividend by the number of shares. The dividend is already per share; the yield compares it with the price paid for one share.',
        fix: 'Dividend yield = dividend per share / purchase price.' },
      { id: 'dy-minus-1', step: 'D1', wrong: `=${D}/${P0}-1`,
        why: 'You subtracted 1 from the dividend yield. The −1 is only used with a price RATIO (today / purchase); the dividend divided by the price already is the yield.',
        fix: 'Dividend yield = dividend per share / purchase price, with no −1.' },
      { id: 'dy-avg-price', step: 'D1', wrong: `=${D}/AVERAGE(${P0},${P1})`,
        why: 'You divided by the average of the two prices. The return is measured on what you paid at the start, the purchase price.',
        fix: 'Dividend yield = dividend per share / purchase price.' },
      // D2 capital gains yield
      { id: 'cg-today-price', step: 'D2', wrong: `=(${P1}-${P0})/${P0}`.replace(/\/[A-Z]+\d+$/, `/${P1}`),
        why: 'You divided the price change by today\'s price. The gain is measured against the price you paid.',
        fix: 'Capital-gains yield = (price today − purchase price) / purchase price.' },
      { id: 'cg-ratio', step: 'D2', wrong: `=${P1}/${P0}`,
        why: 'Today\'s price divided by the purchase price is a growth factor (about 1), not a yield. Subtract 1, or divide the price CHANGE by the purchase price.',
        fix: 'Capital-gains yield = (price today − purchase price) / purchase price.' },
      { id: 'cg-no-brackets', step: 'D2', wrong: `=${P1}-${P0}/${P0}`,
        why: 'The brackets around the price change are missing. The spreadsheet divides first, so it works out today\'s price − 1 instead of the change divided by the price.',
        fix: 'Put brackets: (price today − purchase price) / purchase price.' },
      { id: 'cg-reversed', step: 'D2', wrong: `=(${P0}-${P1})/${P0}`,
        why: 'You subtracted the wrong way round (purchase minus today), so a rise in price shows as a loss.',
        fix: 'Capital-gains yield = (price today − purchase price) / purchase price.' },
      // D3 total return
      { id: 'tr-multiply-factors', step: 'D3', wrong: '=(1+D1)*(1+D2)-1',
        why: 'You multiplied the growth factors. Over ONE holding period the dividend and the price gain are both earned on the same purchase price, so the two yields are simply added.',
        fix: 'Total return = dividend yield + capital-gains yield.' },
      { id: 'tr-multiply', step: 'D3', wrong: '=D1*D2',
        why: 'You multiplied the two yields. The total return is the dividend yield PLUS the capital-gains yield.',
        fix: 'Total return = dividend yield + capital-gains yield.' },
      { id: 'tr-average', step: 'D3', wrong: '=AVERAGE(D1,D2)',
        why: 'You averaged the two yields. The two parts of the return add up; you get both the dividend and the price gain.',
        fix: 'Total return = dividend yield + capital-gains yield.' },
      { id: 'tr-today-price', step: 'D3', wrong: `=(${P1}-${P0}+${D})/${P1}`,
        why: 'You divided the whole gain by today\'s price. The return is measured on the price you paid.',
        fix: 'Total return = (price change + dividend) / purchase price, which is the two yields added.' },
      { id: 'tr-only-cg', step: 'D3', wrong: '=D2',
        why: 'You left out the dividend. The total return includes both the dividend and the price change.',
        fix: 'Total return = dividend yield + capital-gains yield.' },
      { id: 'tr-only-dy', step: 'D3', wrong: '=D1',
        why: 'You left out the price gain. The total return includes both the dividend and the price change.',
        fix: 'Total return = dividend yield + capital-gains yield.' },
      { id: 'tr-plus-1', step: 'D3', wrong: '=1+D1+D2',
        why: 'You added 1, which gives a growth factor (above 100%) instead of a return.',
        fix: 'Total return = dividend yield + capital-gains yield, without the 1.' },
      { id: 'tr-dy-twice', step: 'D3', wrong: '=D1+D2+D1',
        why: 'You added the dividend yield twice.',
        fix: 'Total return = dividend yield + capital-gains yield, each once.' },
      // D4 money gain
      { id: 'gain-value-today', step: 'D4', wrong: `=${N}*${P1}`,
        why: 'This is what all the shares are worth today, not what you GAINED. Subtract what you paid and add the dividends.',
        fix: 'Total gain = number of shares × (price today − purchase price + dividend).' },
      { id: 'gain-percent-times-shares', step: 'D4', wrong: `=D3*${N}`,
        why: 'Your number is the total return in percent times the number of shares. That is not an amount of money. A percentage only becomes money when you multiply it by the money you invested, shares × purchase price.',
        fix: 'Total gain = number of shares × (price change + dividend), or total return × shares × purchase price.' },
      { id: 'gain-no-dividend', step: 'D4', wrong: `=${N}*(${P1}-${P0})`,
        why: 'You left out the dividend: the gain contains only the price change (shares × price change, or the money invested × the capital-gains yield, which is the same). The dividend is money you received, so it is part of your gain.',
        fix: 'Total gain = number of shares × (price change + dividend per share), or money invested × total return.' },
      { id: 'gain-one-share', step: 'D4', wrong: `=${P1}-${P0}+${D}`,
        why: 'This is the gain on ONE share. You hold several, so multiply by the number of shares.',
        fix: 'Total gain = number of shares × (price change + dividend).' },
      { id: 'gain-dividend-once', step: 'D4', wrong: `=${N}*(${P1}-${P0})+${D}`,
        why: 'You added the dividend of only one share. Every share paid the dividend, so it must also be multiplied by the number of shares (put it inside the brackets).',
        fix: 'Total gain = number of shares × (price change + dividend).' },
      { id: 'gain-dividend-yield', step: 'D4', wrong: `=${N}*(${P1}-${P0}+D1)`,
        why: 'You added the dividend YIELD (a percent) instead of the dividend per share in money.',
        fix: 'Use the dividend per share in money: shares × (price change + dividend).' },
      { id: 'gain-dividend-twice', step: 'D4', wrong: `=${N}*(${P1}-${P0}+2*${D})`,
        why: 'You counted the dividend twice.',
        fix: 'Total gain = number of shares × (price change + dividend), dividend once.' },
      { id: 'gain-extra-growth', step: 'D4', wrong: `=${N}*(${P1}-${P0}+${D})*(1+D1)`,
        why: 'You grew the gain by the dividend yield once more. The dividend is already in the gain.',
        fix: 'Total gain = number of shares × (price change + dividend), nothing more.' },
      { id: 'gain-reversed', step: 'D4', wrong: `=${N}*(${P0}-${P1}+${D})`,
        why: 'You subtracted the price change the wrong way round (purchase minus today).',
        fix: 'Total gain = number of shares × (price today − purchase price + dividend).' },
      { id: 'gain-no-brackets', step: 'D4', wrong: `=${N}*${P1}-${P0}+${D}`,
        why: 'The brackets are missing, so only today\'s price is multiplied by the number of shares; the purchase price and the dividend are counted for one share only.',
        fix: 'Put brackets: shares × (price today − purchase price + dividend).' },
      { id: 'gain-order-slip', step: 'D4', wrong: `=${N}*(${P1}-${P0}+${D})/${N}*${P0}`,
        why: 'You divided by the number of shares and multiplied by the purchase price after the gain was already in money. The money gain is just shares × (price change + dividend).',
        fix: 'Total gain = number of shares × (price change + dividend).' },
      { id: 'gain-total-return-wrong-base', step: 'D4', wrong: `=D3*${N}*${P1}`,
        why: 'You applied the total return to today\'s value of the shares. The return is earned on what you PAID, so multiply by shares × purchase price.',
        fix: 'Total gain = total return × shares × purchase price, or shares × (price change + dividend).' },
    ];
  },
  // </lib holding-return>,
  // <lib mix-riskfree>
  'mix-riskfree': function lib(ex, d, ref) {
    const er = d.at(/Expected return/), beta = d.at(/Beta of the share/), rf = d.at(/Risk-free/), tb = d.at(/Target portfolio beta/);
    return [
      // D1 weight
      { id: 'w-div-return', step: 'D1', wrong: `=${tb}/${er}`,
        why: 'You divided the target beta by the share\'s expected return. The portfolio beta is the share weight times the share\'s BETA (the safe asset has beta 0), so divide by the beta.',
        fix: 'Weight in the share = target portfolio beta / beta of the share.' },
      { id: 'w-times-100', step: 'D1', wrong: `=${tb}/${beta}*100`,
        why: 'You multiplied the weight by 100. In a spreadsheet a weight of 45% is 0.45; ×100 makes it 45 (that is 4,500%), and the portfolio return is then far too high.',
        fix: 'Leave out ×100 and use the percent number format.' },
      { id: 'w-is-target', step: 'D1', wrong: `=${tb}`,
        why: 'You used the target beta itself as the weight. The portfolio beta equals weight × share beta, so the weight is the target beta divided by the share beta.',
        fix: 'Weight in the share = target portfolio beta / beta of the share.' },
      { id: 'w-inverted', step: 'D1', wrong: `=${beta}/${tb}`,
        why: 'Your fraction is upside down. From target beta = weight × share beta, the weight is target beta / share beta.',
        fix: 'Weight in the share = target portfolio beta / beta of the share.' },
      { id: 'w-safe-weight', step: 'D1', wrong: `=1-${tb}/${beta}`,
        why: 'You found the weight of the SAFE asset. The question asks for the part in the share, which is target beta / share beta.',
        fix: 'Weight in the share = target portfolio beta / beta of the share (without 1 −).' },
      { id: 'w-excess', step: 'D1', wrong: `=(${tb}-${rf})/(${beta}-${rf})`,
        why: 'You took the risk-free rate off both betas. A beta is not a return, and the safe asset has beta 0, so nothing is subtracted.',
        fix: 'Weight in the share = target portfolio beta / beta of the share.' },
      // D2 portfolio return
      { id: 'r-no-brackets', step: 'D2', wrong: `=D1*${er}+1-D1*${rf}`,
        why: 'The brackets around (1 − weight) are missing, so the spreadsheet adds 1 (=100%) and subtracts weight × risk-free rate.',
        fix: 'Write the safe weight in brackets: weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-same-weight', step: 'D2', wrong: `=D1*${er}+D1*${rf}`,
        why: 'You gave the safe asset the same weight as the share. The rest of the money, (1 − weight), is in the safe asset.',
        fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-one-minus-target', step: 'D2', wrong: `=D1*${er}+(1-${tb})*${rf}`,
        why: 'For the safe part you used 1 − target beta instead of 1 − weight. The safe part is the money NOT in the share.',
        fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-minus-safe', step: 'D2', wrong: `=D1*${er}-(1-D1)*${rf}`,
        why: 'You subtracted the safe part. The safe asset also earns a return, so it is added.',
        fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-plain-avg', step: 'D2', wrong: `=AVERAGE(${er},${rf})`,
        why: 'You took a plain average of the two returns, as if half the money were in each. Use the weights you found.',
        fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-share-return', step: 'D2', wrong: `=${er}`,
        why: 'Your portfolio return equals the share\'s return, as if all your money were in the share. Only part of the money is in the share; the rest earns the risk-free rate.',
        fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-share-part-only', step: 'D2', wrong: `=D1*${er}`,
        why: 'You counted only the share part and left out what the safe asset earns.',
        fix: 'Add (1 − weight) × risk-free rate.' },
      { id: 'r-full-rf', step: 'D2', wrong: `=D1*${er}+${rf}`,
        why: 'You added the full risk-free rate. Only the part of the money in the safe asset, (1 − weight), earns it.',
        fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-rf-twice', step: 'D2', wrong: `=D1*${er}+(1-D1)*${rf}+${rf}`,
        why: 'You added the risk-free rate once more at the end. It is already counted in (1 − weight) × risk-free rate.',
        fix: 'Remove the extra + risk-free rate.' },
      { id: 'r-times-beta', step: 'D2', wrong: `=(D1*${er}+(1-D1)*${rf})*${beta}`,
        why: 'You multiplied the portfolio return by beta. Beta is already used to find the weight; the return is just the weighted average of the two returns.',
        fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' },
      { id: 'r-rounded', step: 'D2', wrong: `=ROUND(D1*${er}+(1-D1)*${rf},2)`,
        why: 'You rounded the portfolio return inside the formula, so the cell holds a less exact number.',
        fix: 'Remove ROUND; change the number format to show fewer decimals.' },
      // D3 slope
      { id: 's-no-divide', step: 'D3', wrong: `=${er}-${rf}`,
        why: 'This is the share\'s risk premium. The slope of the SML is the premium PER UNIT of beta, so divide by the share\'s beta.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-no-rf', step: 'D3', wrong: `=${er}/${beta}`,
        why: 'You did not take off the risk-free rate. The SML starts at the risk-free rate (beta 0), so the slope is the rise ABOVE it divided by beta.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-subtract-after', step: 'D3', wrong: `=${er}/${beta}-${rf}`,
        why: 'You divided first and subtracted the risk-free rate afterwards. The subtraction must come first, in brackets.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-beta-twice', step: 'D3', wrong: `=(${er}-${rf})/${beta}/${beta}`,
        why: 'You divided by beta twice. Divide once.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-div-weight', step: 'D3', wrong: `=(${er}-${rf})/D1`,
        why: 'You divided by the portfolio weight. The slope uses the share\'s beta.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-div-target', step: 'D3', wrong: `=(${er}-${rf})/${tb}`,
        why: 'You divided by the target portfolio beta. The slope this share implies uses the share\'s own return and the share\'s own beta.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-multiply', step: 'D3', wrong: `=(${er}-${rf})*${beta}`,
        why: 'You multiplied by beta. A slope is rise per unit of beta, so divide.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-reversed', step: 'D3', wrong: `=(${rf}-${er})/${beta}`,
        why: 'You subtracted the wrong way round (risk-free minus share return), so the slope has the wrong sign.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-minus-weight', step: 'D3', wrong: `=(${er}-D1)/${beta}`,
        why: 'You subtracted the portfolio weight instead of the risk-free rate.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
      { id: 's-portfolio-return', step: 'D3', wrong: `=(D1*${er}+(1-D1)*${rf}-${rf})/${beta}`,
        why: 'You used the portfolio return with the share\'s beta. A return and a beta must belong to the same investment.',
        fix: 'Slope = (share return − risk-free rate) / beta of the share.' },
    ];
  },
  // </lib mix-riskfree>,
};
// ---- more typical mistakes and other good layouts (each list is added to the list of the same exercise above) ----
const m1 = (id, step, w, why, fix) => (typeof w === 'string' ? { id, step, wrong: w, why, fix } : { id, step, over: w, why, fix });
const MORE = {
  'capm-solve': (ex, d, ref) => {
    const er = d.at(/Expected return of the share/), num = (c) => parseFloat(d.raw[c]) / (/%/.test(d.raw[c]) ? 100 : 1);
    if (ref.cells.D3 === '=D1/D2') {
      const rf = d.at(/Risk-free rate/), rm = d.at(/Expected market return/);
      return [
        m1('extra-share-plus', 'D1', `=${er}+${rf}`, 'You added the risk-free rate to the share\'s return. The extra return is what the share gives ABOVE the safe rate, so the safe rate is taken off.', 'Extra return of the share = share return − risk-free rate.'),
        m1('extra-share-reversed', 'D1', `=${rf}-${er}`, 'You subtracted the wrong way round: the safe rate minus the share return. That gives the extra return the wrong sign.', 'Extra return of the share = share return − risk-free rate.'),
        m1('extra-share-ratio', 'D1', `=(1+${er})/(1+${rf})-1`, 'You divided growth factors (1 + return), as you do for a real return. The CAPM works with a plain difference between the share return and the safe rate.', 'Extra return of the share = share return − risk-free rate.'),
        m1('extra-market-plus', 'D2', `=${rm}+${rf}`, 'You added the risk-free rate to the market return. The market risk premium is what the market gives ABOVE the safe rate, so the safe rate is taken off.', 'Market risk premium = market return − risk-free rate.'),
        m1('extra-market-reversed', 'D2', `=${rf}-${rm}`, 'You subtracted the wrong way round: the safe rate minus the market return. That gives the premium the wrong sign.', 'Market risk premium = market return − risk-free rate.'),
        m1('extra-market-ratio', 'D2', `=(1+${rm})/(1+${rf})-1`, 'You divided growth factors (1 + return), as you do for a real return. The CAPM works with a plain difference between the market return and the safe rate.', 'Market risk premium = market return − risk-free rate.'),
        m1('beta-difference', 'D3', '=D1-D2', 'You subtracted the two extra returns. Beta says how many TIMES the market\'s extra return the share gives, so you must divide.', 'Beta = extra return of the share / market risk premium.'),
        m1('beta-half-plus', 'D3', '=(D1+D2)/D2', 'You added the two extra returns before dividing. Only the extra return of the share belongs on top.', 'Beta = extra return of the share / market risk premium.'),
      ];
    }
    if (d.has(/Risk-free rate/)) {
      const b = d.at(/Beta/), rf = d.at(/Risk-free rate/), P = 'Market risk premium = (share return − risk-free rate) / beta.', M = 'Expected market return = risk-free rate + market risk premium.';
      return [
        m1('prem-no-rf', 'D1', `=${er}/${b}`, 'You divided the whole share return by beta to get the premium. Beta only works on the extra return above the safe rate, so the risk-free rate must be taken off first.', P),
        m1('prem-rf-after', 'D1', `=${er}/${b}-${rf}`, 'You divided first and took the risk-free rate off afterwards. The safe rate must be taken off the share return BEFORE you divide by beta.', P),
        m1('prem-no-divide', 'D1', `=${er}-${rf}`, 'You stopped at the extra return of the share. That is beta times the market risk premium, so it still has to be divided by beta.', P),
        m1('prem-times-beta', 'D1', `=(${er}-${rf})*${b}`, 'You multiplied by beta. The extra return of the share already contains beta, so you must divide to take beta out again.', P),
        m1('prem-no-brackets', 'D1', `=${er}-${rf}/${b}`, 'The brackets around the subtraction are missing, so only the risk-free rate is divided by beta.', P),
        m1('prem-plus-rf', 'D1', `=(${er}+${rf})/${b}`, 'You added the risk-free rate to the share return. The extra return is the share return MINUS the safe rate.', P),
        m1('prem-inverted', 'D1', `=${b}/(${er}-${rf})`, 'Your division is upside down: beta is on top. The extra return of the share belongs on top, beta below.', P),
        m1('prem-reversed', 'D1', `=(${rf}-${er})/${b}`, 'You subtracted the wrong way round, so the premium has the wrong sign.', P),
        m1('prem-beta-minus-one', 'D1', `=(${er}-${rf})/(${b}-1)`, 'You divided by beta minus 1. In the CAPM the premium is multiplied by the whole beta, so divide by beta itself.', P),
        m1('prem-beta-twice', 'D1', `=(${er}-${rf})/${b}/${b}`, 'You divided by beta twice. Beta appears only once in the CAPM.', P),
        m1('prem-rf-times-beta', 'D1', `=${er}-${rf}*${b}`, 'You took beta times the risk-free rate off the share return. In the CAPM beta belongs to the premium, and the risk-free rate is taken off once, on its own.', P),
        m1('prem-share-times-beta', 'D1', `=${er}*${b}-${rf}`, 'You multiplied the share return by beta. The share return already contains beta, so you must take off the safe rate and then DIVIDE by beta.', P),
        m1('mkt-typed-premium', 'D2', `=${+((num(er) - num(rf)) / num(b)).toFixed(10)}`, 'The number you ended with as the market return is really the market risk premium. If you tested guesses, your test left out one step: beta must be multiplied by (market return − risk-free rate), not by the market return itself.', M),
        m1('mkt-only-premium', 'D2', '=D1', 'You gave the premium as the market return. The premium is only the part above the safe rate, so the risk-free rate must be added.', M),
        m1('mkt-minus-rf', 'D2', `=D1-${rf}`, 'You took the risk-free rate off the premium. The premium is already without the safe rate; to get the whole market return you add it back.', M),
        m1('mkt-rf-twice', 'D2', `=D1+2*${rf}`, 'You added the risk-free rate twice. It belongs in the market return only once.', M),
        m1('mkt-beta-again', 'D2', `=${rf}+${b}*D1`, 'Your number for the market return is the share\'s own return. "Fairly priced" means that the return fits the risk of the share, not that the share earns the same as the market. The two are only equal when beta is 1.', M),
        m1('mkt-plus-share', 'D2', `=${er}+D1`, 'You added the premium to the share return. The premium is added to the risk-free rate.', M),
        m1('mkt-share-minus', 'D2', `=${er}-D1`, 'You took the premium off the share return. The market return is the risk-free rate plus the premium.', M),
        m1('mkt-compound', 'D2', `=(1+${rf})*(1+D1)-1`, 'You multiplied growth factors. In the CAPM the safe rate and the premium are simply added.', M),
        m1('mkt-minus-order', 'D2', `=${rf}-D1`, 'You subtracted the premium from the safe rate. The market pays more than the safe rate, so the premium is added.', M),
        { alt: { H5: `=(${er}-${rf}*(1-${b}))/${b}`, D2: '=H5', D1: `=H5-${rf}` },
          names: { H5: 'Expected market return, straight from the CAPM: the share return minus (1 minus beta) times the risk-free rate, divided by beta', D2: 'Expected market return', D1: 'Market risk premium: the expected market return minus the risk-free rate' },
          lib: [
            m1('mkt-share-over-beta', 'H5', `=${er}/${b}`, 'You divided the whole share return by beta. Beta only works on the extra return above the safe rate, so take the risk-free rate off the share return first and add it back at the end.', 'Market return = risk-free rate + (share return − risk-free rate) / beta.'),
            m1('mkt-share-times-beta', 'H5', `=${er}*${b}`, 'You multiplied the share return by beta. The share return already contains beta, and beta only works on the extra return above the safe rate.', 'Market return = risk-free rate + (share return − risk-free rate) / beta.'),
            m1('mkt-beta-as-percent-more', 'H5', `=${er}*(1-(${b}-1))`, 'You read beta as "so many percent more return than the market" and took that percentage off the share return. Beta compares extra returns above the safe rate, and you undo it by dividing.', 'Market return = risk-free rate + (share return − risk-free rate) / beta.'),
            m1('mkt-brackets-rf', 'H5', `=(${er}-${rf})/${b}-${rf}`, 'You took the risk-free rate off at the end. After dividing by beta you have the premium, and the risk-free rate must be ADDED to get the market return.', 'Market return = risk-free rate + (share return − risk-free rate) / beta.'),
            m1('mkt-extra-over-beta', 'H5', `=(${er}-${rf})/${b}`, 'You stopped at the market risk premium. The market return also contains the safe rate, so the risk-free rate must be added back.', 'Market return = risk-free rate + (share return − risk-free rate) / beta.'),
            m1('mkt-extra-of-share', 'H5', `=${er}-${rf}`, 'You gave the extra return of the share as the market return. It still has to be divided by beta, and the risk-free rate must be added back.', 'Market return = risk-free rate + (share return − risk-free rate) / beta.'),
            m1('mkt-is-share', 'H5', `=${er}`, 'Your number for the market return is the share\'s own return. "Fairly priced" means that the return fits the risk of the share, not that the share earns the same as the market. The two are only equal when beta is 1.', 'Market return = risk-free rate + (share return − risk-free rate) / beta.'),
            m1('prem2-plus', 'D1', `=H5+${rf}`, 'You added the risk-free rate to the market return. The premium is what the market gives above the safe rate, so subtract it.', 'Market risk premium = market return − risk-free rate.'),
            m1('prem2-reversed', 'D1', `=${rf}-H5`, 'You subtracted the wrong way round, so the premium has the wrong sign.', 'Market risk premium = market return − risk-free rate.'),
            m1('prem2-share', 'D1', `=${er}-H5`, 'You took the market return off the share return. The premium compares the market with the safe rate.', 'Market risk premium = market return − risk-free rate.'),
          ] },
        { alt: { H1: `=${er}-${rf}`, D1: `=H1/${b}` }, names: { H1: 'Extra return of the share: its expected return minus the risk-free rate' }, lib: [
          m1('xr-plus', 'H1', `=${er}+${rf}`, 'You added the risk-free rate. The extra return is what the share gives ABOVE the safe rate, so take it off.', 'Extra return of the share = its expected return − risk-free rate.'),
          m1('xr-turned', 'H1', `=${rf}-${er}`, 'You subtracted the wrong way round. Start from the return of the share.', 'Extra return of the share = its expected return − risk-free rate.'),
          m1('xr-none', 'H1', `=${er}`, 'You did not take the risk-free rate off. Part of the return is what every safe investment gives too.', 'Extra return of the share = its expected return − risk-free rate.'),
          m1('xr-ratio', 'H1', `=${er}/${rf}`, 'You divided by the risk-free rate. The extra return is a difference.', 'Extra return of the share = its expected return − risk-free rate.'),
          m1('xr-times', 'D1', `=H1*${b}`, 'You multiplied by beta. The extra return of the share is beta times the premium, so you divide to get the premium.', 'Market risk premium = extra return of the share / beta.')] },
      ];
    }
    const b = d.at(/Beta/), rm = d.at(/Expected market return/), R = 'Risk-free rate = (share return − beta × market return) / (1 − beta).';
    return [
      m1('bm-divide', 'D1', `=${rm}/${b}`, 'You divided the market return by beta. In the CAPM beta MULTIPLIES the market part.', 'Work out beta × market return.'),
      m1('bm-add', 'D1', `=${b}+${rm}`, 'You added beta to the market return. Beta is a "how many times" number, so it must be multiplied.', 'Work out beta × market return.'),
      m1('bm-share', 'D1', `=${b}*${er}`, 'You multiplied beta by the share\'s own return. In the CAPM beta belongs to the market return.', 'Work out beta × market return.'),
      m1('diff-no-beta', 'D2', `=${er}-${rm}`, 'You took the plain market return off the share return and left out beta. The CAPM gives the share beta TIMES the market part.', 'Share return − beta × market return.'),
      m1('diff-reversed', 'D2', `=D1-${er}`, 'You subtracted the wrong way round, so this step has the wrong sign and the risk-free rate comes out negative.', 'Share return − beta × market return, then divide by (1 − beta).'),
      m1('diff-plus', 'D2', `=${er}+D1`, 'You added beta times the market return. To get the risk-free rate alone on one side it must be taken off the share return.', 'Share return − beta × market return.'),
      m1('omb-reversed', 'D3', `=${b}-1`, 'You used beta minus 1 instead of 1 minus beta, so the answer has the wrong sign.', 'Divide by (1 − beta).'),
      m1('omb-plus', 'D3', `=1+${b}`, 'You used 1 plus beta. In the CAPM the risk-free rate is added once and taken off beta times, which leaves 1 MINUS beta.', 'Divide by (1 − beta).'),
      m1('omb-beta', 'D3', `=${b}`, 'You divided by beta. In the CAPM the risk-free rate stands there once on its own and is taken off beta times, so together it counts (1 − beta) times.', 'Divide by (1 − beta).'),
      m1('rf-no-divide', 'D4', '=D2', 'You stopped at the share return minus beta times the market return. That is not the risk-free rate yet: it is (1 − beta) times the risk-free rate.', R),
      m1('rf-multiply', 'D4', '=D2*D3', 'You multiplied by (1 − beta) at the end. The amount already contains that factor, so you must divide.', R),
      m1('rf-from-ratio', 'D4', `=${rm}-${er}/${b}`, 'You divided the whole share return by beta and took that off the market return. That forgets that the share return also contains the risk-free rate itself, on top of beta times the premium.', R),
      m1('rf-share-minus-market', 'D4', `=${rm}-${er}`, 'You took the difference between the market return and the share return. That says how far the two are apart, not what the safe rate is.', R),
      m1('rf-market-over-beta', 'D4', `=${er}/${b}`, 'You divided the share return by beta. That leaves out the market return, so it cannot give the safe rate.', R),
      m1('rf-inverted', 'D4', '=D3/D2', 'Your last division is upside down.', R),
      m1('rf-diff-over-beta', 'D4', `=(${er}-${rm})/${b}`, 'You divided the difference between share and market return by beta. The CAPM must be solved for the risk-free rate, which counts (1 − beta) times.', R),
      { alt: { H1: `=${rm}-${er}`, H2: `=1-${b}`, H3: '=H1/H2', D4: `=${rm}-H3` },
        names: { H1: 'Market return minus the share return', H2: 'One minus beta', H3: 'Market risk premium: the difference in returns divided by the difference in betas (the market has beta 1)', D4: 'Risk-free rate: the market return minus the market risk premium' },
        lib: [
          m1('way2-premium-share', 'D4', `=${er}-H3`, 'You took the premium off the share return. The premium belongs to the market, so take it off the market return.', 'Risk-free rate = market return − market risk premium.'),
          m1('way2-plus', 'D4', `=${rm}+H3`, 'You added the premium to the market return. The safe rate lies below the market return.', 'Risk-free rate = market return − market risk premium.'),
          m1('way2-stop', 'D4', '=H3', 'You stopped at the market risk premium. The question asks for the risk-free rate.', 'Risk-free rate = market return − market risk premium.'),
          m1('way2-by-beta', 'H3', `=H1/${b}`, 'You divided by beta. The market has a beta of 1, so the difference in returns belongs to the difference in betas, 1 minus beta.', 'Divide by (1 − beta).'),
          m1('way2-no-divide', 'H3', '=H1', 'You used the plain difference in returns as the premium. It belongs to a difference in beta of (1 − beta), so divide by that.', 'Divide by (1 − beta).'),
        ] },
    ];
  },
  'capm': (ex, d) => {
    const rf = d.at(/Risk-free/), rm = d.at(/Market return/), fA = d.at(/^A:/), bA = d.at(/^A:/, 'C'), fB = d.at(/^B:/), bB = d.at(/^B:/, 'C');
    const C = 'Required return = risk-free rate + beta × (market return − risk-free rate).', G = 'Forecast return − required return, for each share.', P = 'Market risk premium = market return − risk-free rate.';
    const both = (f) => ({ D2: f(bA, fA), D3: f(bB, fB) }), gap = (f) => ({ D4: f(fA, 'D2', bA), D5: f(fB, 'D3', bB) });
    // a mistake in both rows: found at share A and also at share B (when only that row is wrong)
    const req = (id, f, why) => [m1(id, 'D2', both(f), why, C), m1(id + '-b', 'D3', { D3: f(bB, fB) }, why, C)];
    const gp = (id, f, why) => [m1(id, 'D4', gap(f), why, G), m1(id + '-b', 'D5', { D5: f(fB, 'D3', bB) }, why, G)];
    return [
      m1('prem-growth-ratio', 'D1', `=(1+${rm})/(1+${rf})-1`, 'You divided growth factors (1 + return), as you do for a real return. The market risk premium is a plain difference.', P),
      m1('prem-ratio', 'D1', `=${rm}/${rf}`, 'You divided the market return by the risk-free rate. That says how many times larger it is; the premium is how much is left after the safe rate is taken off.', P),
      m1('prem-ratio-minus1', 'D1', `=${rm}/${rf}-1`, 'You worked out by how many percent the market return is larger than the risk-free rate. The premium is a plain difference between the two.', P),
      m1('prem-average', 'D1', `=(${rm}+${rf})/2`, 'You took the average of the market return and the risk-free rate. The premium is the difference between them.', P),
      ...req('req-no-rf', (b) => `=${b}*D1`, 'You left out the risk-free rate at the start. Beta times the premium is only the extra pay for risk; it comes on top of the safe rate.'),
      ...req('req-beta-whole-market', (b) => `=${rf}+${b}*${rm}`, 'You multiplied beta by the whole market return. Beta only works on the market risk premium, the market return with the risk-free rate taken off.'),
      ...req('req-start-market', (b) => `=${rm}+${b}*D1`, 'You started from the market return. The CAPM starts from the risk-free rate and adds beta times the premium.'),
      ...req('req-minus', (b) => `=${rf}-${b}*D1`, 'Beta times the premium is taken off the risk-free rate in your number. Risk is paid extra, so it must be added. Also check that the premium is market return minus risk-free rate, not the other way round.'),
      ...req('req-no-beta', () => `=${rf}+D1`, 'Beta plays no part in your number, so the share gets the return of the whole market. A share with a high beta needs more, one with a low beta needs less.'),
      ...req('req-order', (b) => `=(${rf}+D1)*${b}`, 'You multiplied the whole sum by beta, the risk-free rate too. Beta only belongs to the premium.'),
      ...req('req-compound', (b) => `=(1+${rf})*(1+${b}*D1)-1`, 'You multiplied growth factors. In the CAPM the safe rate and the pay for risk are simply added.'),
      ...req('req-beta-minus-one', (b) => `=${rf}+(${b}-1)*D1`, 'You used beta minus 1. The CAPM multiplies the premium by the whole beta.'),
      ...req('req-premium-only', () => '=D1', 'Your number is the market risk premium itself. It still has to be multiplied by beta and added to the risk-free rate.'),
      ...req('req-average-beta', () => `=${rf}+AVERAGE(${bA},${bB})*D1`, 'You used the average of the two betas. Each share has its own risk, so it needs its own beta.'),
      m1('req-b-slid', 'D3', `=${rm}+${bB}*(0-${rm})`, 'You copied the formula down without $ signs, so the links to the risk-free rate and the market return moved one row down. The market return now stands where the safe rate should be.', 'Lock the two cells with $ signs (like $B$4) before you copy, or click the cells again.'),
      m1('req-b-slid-one', 'D3', `=${rf}+${bB}*(0-${rm})`, 'The links inside the premium moved one row down when you copied the formula, so the market return is taken off an empty cell.', 'Lock the cells with $ signs (like $B$5) before you copy, or click the cells again.'),
      m1('req-b-is-market', 'D3', `=${rm}`, 'Your number for share B is just the market return. Its own beta must decide how much return it needs.', C),
      m1('req-b-only-rf', 'D3', `=${rf}`, 'Your number for share B is just the risk-free rate: the pay for risk is missing. If you copied the formula down, check that it still points to the premium.', C),
      ...gp('gap-relative', (f, r) => `=(${f}-${r})/${r}`, 'You divided the difference by the required return. That says by how many percent the forecast is off; the question wants the plain difference.'),
      ...gp('gap-relative-forecast', (f, r) => `=(${f}-${r})/${f}`, 'You divided the difference by the forecast return. The question wants the plain difference.'),
      ...gp('gap-growth', (f, r) => `=(1+${f})/(1+${r})-1`, 'You divided growth factors, as you do for a real return. The question wants the plain difference.'),
      ...gp('gap-plus', (f, r) => `=${f}+${r}`, 'You added the two returns. The question asks how far the forecast lies above the required return, which is a difference.'),
      ...gp('gap-over-beta', (f, r, b) => `=(${f}-${r})/${b}`, 'You divided the difference by beta. Beta is already inside the required return, so it is not used again.'),
      ...gp('gap-minus-rf', (f, r) => `=${f}-${r}-${rf}`, 'You also took the risk-free rate off. It is already inside the required return.'),
      m1('gap-other-share', 'D4', { D4: `=${fA}-D3`, D5: `=${fB}-D2` }, 'You compared the forecast of one share with the required return of the other share. Both numbers must belong to the same share.', G),
      m1('gap-b-vs-a', 'D5', `=${fB}-D2`, 'For share B you subtracted the required return of share A. Both numbers must belong to the same share.', G),
      m1('gap-times-100', 'D4', { D4: `=(${fA}-D2)*100`, D5: `=(${fB}-D3)*100` }, 'You multiplied the difference by 100, but the returns in the sheet are already percentages, so your number is 100 times too big.', G),
      { alt: { H2: `=${bA}*D1`, H3: `=${bB}*D1`, D2: `=${rf}+H2`, D3: `=${rf}+H3` }, names: { H2: 'Pay for risk, share A: beta times the market risk premium', H3: 'Pay for risk, share B: beta times the market risk premium' }, lib: [
          m1('pay-other-a', 'H2', `=${bB}*D1`, 'You used the beta of the other share. Every share has its own beta.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-whole-a', 'H2', `=${bA}*${rm}`, 'You multiplied beta by the whole market return. Beta belongs to the extra return of the market above the safe rate.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-rf-a', 'H2', `=${bA}*${rf}`, 'You multiplied beta by the risk-free rate. A safe investment has no risk to be paid for.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-plus-a', 'H2', `=${bA}+D1`, 'You added beta and the premium. Beta says how many TIMES the premium the share must give.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-over-a', 'H2', `=D1/${bA}`, 'You divided the premium by beta. A share with more risk must give more, so multiply.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-less-one-a', 'H2', `=(${bA}-1)*D1`, 'You used only the part of beta above 1. The whole beta counts.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-other-b', 'H3', `=${bA}*D1`, 'You used the beta of the other share. Every share has its own beta.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-whole-b', 'H3', `=${bB}*${rm}`, 'You multiplied beta by the whole market return. Beta belongs to the extra return of the market above the safe rate.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-rf-b', 'H3', `=${bB}*${rf}`, 'You multiplied beta by the risk-free rate. A safe investment has no risk to be paid for.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-plus-b', 'H3', `=${bB}+D1`, 'You added beta and the premium. Beta says how many TIMES the premium the share must give.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-over-b', 'H3', `=D1/${bB}`, 'You divided the premium by beta. A share with more risk must give more, so multiply.', 'Pay for risk = beta of this share × market risk premium.'),
          m1('pay-less-one-b', 'H3', `=(${bB}-1)*D1`, 'You used only the part of beta above 1. The whole beta counts.', 'Pay for risk = beta of this share × market risk premium.')] },
    ];
  },
  'geometric': (ex, d, ref) => {
    const inv = d.at(/Invested/), a = []; for (let i = 1; d.has(new RegExp('^Return year ' + i + '$')); i++) a.push(d.at(new RegExp('^Return year ' + i + '$')));
    const k = a.length, raw = a.join('*'), gf = a.map((c) => `(1+${c})`).join('*'), rng = `${a[0]}:${a[k - 1]}`, F = 'Geometric average = (total growth factor)^(1 / number of years) − 1.', T = 'Multiply the growth factors (1 + return) of all years.', V = 'Value today = amount invested × all the growth factors (1 + return).';
    // the same steps without ranges, so that the app can write them with the student's own cells
    ref.cells.D2 = '=' + a.map((c) => 'E' + c.slice(1)).join('*'); ref.cells.D3 = `=D2^(1/${k})-1`;
    const cum = {}, nm = {}; a.forEach((c, i) => { cum['H' + (i + 1)] = `=${i ? 'H' + i : inv}*(1+${c})`; nm['H' + (i + 1)] = `Value after year ${i + 1}: the value one year earlier times (1 plus the return of that year)`; });
    const last = 'H' + k;
    return [
      m1('geo-raw-root', 'D3', `=(${raw})^(1/${k})`, 'You multiplied the bare returns. Money grows with 1 + return each year (the money you had plus what it earned), so you must multiply growth factors, and take away 1 at the end.', F),
      m1('geo-raw-root-minus1', 'D3', `=(${raw})^(1/${k})-1`, 'You multiplied the bare returns. Money grows with 1 + return each year, so the 1 must be added to every return before you multiply.', F),
      m1('geo-ln', 'D3', `=LN(${gf})/${k}`, 'You used LN (a logarithm). That gives a rate for growth that is added every moment, not once a year. The geometric average needs the root of the total growth, minus 1.', F),
      m1('geo-sum-root', 'D3', `=SUM(${rng})^(1/${k})`, 'You took the root of the SUM of the returns. The returns of different years build on each other, so the growth factors must be multiplied.', F),
      m1('geo-sqrt', 'D3', `=(${gf})^(1/2)-1`, 'You took the square root. The root must be as high as the number of years.', F),
      m1('geo-root-k-plus-1', 'D3', `=(${gf})^(1/${k + 1})-1`, 'You took the root for one year too many. The root must be as high as the number of yearly returns.', F),
      m1('geo-total-over-value', 'D3', `=(D2-1)^(1/${k})`, 'You took away 1 before the root. First take the root of the whole growth factor, then take away 1.', F),
      m1('geo-power', 'D3', `=D2^${k}-1`, 'You raised the total growth to the power of the years. To go back from all the years to one year you need the root, the power 1 divided by the years.', F),
      m1('geo-half', 'D3', '=(D1+D2^(1/' + k + ')-1)/2', 'You took the average of the arithmetic and the geometric average. The question wants the geometric average alone.', F),
      m1('arith-geo', 'D1', `=(${gf})^(1/${k})-1`, 'You used the compound (geometric) method. The arithmetic average is the plain one: add the returns and divide by the number of years.', 'Use =AVERAGE of the yearly returns.'),
      m1('arith-median', 'D1', `=MEDIAN(${rng})`, 'You used the median, the value in the middle. The arithmetic average uses every year: add them all and divide by the number of years.', 'Use =AVERAGE of the yearly returns.'),
      m1('arith-first-last', 'D1', `=(${a[0]}+${a[k - 1]})/2`, 'You used only the first and the last year. Every year counts in the average.', 'Use =AVERAGE of all the yearly returns.'),
      m1('arith-total-growth', 'D1', `=(${gf}-1)/${k}`, 'You divided the total growth by the number of years. The arithmetic average is the plain average of the yearly returns.', 'Use =AVERAGE of the yearly returns.'),
      m1('arith-short', 'D1', `=AVERAGE(${a[0]}:${a[k - 2]})`, 'Your average stops one year too early, so the last return is left out.', 'Let the range run from the first to the last year.'),
      m1('arith-late', 'D1', `=AVERAGE(${a[1]}:${a[k - 1]})`, 'Your average starts one year too late, so the first return is left out.', 'Let the range run from the first to the last year.'),
      m1('prod-short', 'D2', `=${a.slice(0, -1).map((c) => `(1+${c})`).join('*')}`, 'The last year is missing in your total growth. The money also grew in that year.', T),
      m1('prod-late', 'D2', `=${a.slice(1).map((c) => `(1+${c})`).join('*')}`, 'The first year is missing in your total growth. The money also grew in that year.', T),
      m1('prod-sum', 'D2', `=1+SUM(${rng})`, 'You added the returns of the years. Each year also earns on what the earlier years earned, so the growth factors must be multiplied.', T),
      m1('prod-arith', 'D2', `=(1+D1)^${k}`, 'You let the money grow with the arithmetic average each year. That gives too much, because the arithmetic average ignores the ups and downs.', T),
      m1('value-simple-geo', 'D4', `=${inv}*(1+${k}*D3)`, 'You gave the money the same amount of interest each year. The money also earns on what it earned before, so the yearly factors must be multiplied.', V),
      m1('value-times-gain', 'D4', `=${inv}*(D2-1)`, 'Your number is only the gain. The value today is the money put in PLUS the gain.', V),
      m1('value-divide', 'D4', `=${inv}/D2`, 'You divided by the growth factor. That moves money back in time; here the money grows, so multiply.', V),
      m1('value-last-year', 'D4', `=${inv}*(1+${a[k - 1]})`, 'You used only the return of the last year. The money grew in every year.', V),
      m1('value-sum-of-years', 'D4', `=${inv}*(1+SUM(${rng}))`, 'You added all the returns and used them once. Each year also earns on the earlier gains, so the growth factors must be multiplied.', V),
      m1('value-raw', 'D4', `=${inv}*${raw}`, 'You multiplied the money by the bare returns. Each year the money you had stays and the return comes on top, so multiply by 1 + return.', V),
      m1('value-plus-years', 'D4', `=${inv}*D2*(1+D3)`, 'Your money grows one year too many: the total growth already covers all the years.', V),
      m1('value-power-no-one', 'D4', `=${inv}*D3^${k}`, 'You raised the bare rate to the power of the years. Add 1 to the rate first.', V),
      { alt: { ...cum, D4: `=${last}`, D2: `=${last}/${inv}` }, names: { ...nm, D4: 'Value today: the value after the last year', D2: 'Total growth factor: the value after the last year divided by the amount invested' },
        lib: [
          m1('v-growth-inverted', 'D2', `=${inv}/${last}`, 'Your division is upside down: the start amount is on top. The value today belongs on top.', 'Total growth factor = value today / amount invested.'),
          m1('v-geo-by-end', 'D3', `=((${last}-${inv})/${last})/${k}`, 'You divided the gain by the value today and by the years. The rate is measured on the money put in, and needs a root.', F),
          m1('v-no-compound', last, Object.fromEntries(a.map((c, i) => ['H' + (i + 1), i ? `=H${i}+${inv}*${c}` : `=${inv}*(1+${c})`])), 'You worked out each year\'s return on the amount first invested. Each year the money earns on everything that is there, the earlier gains too.', 'Value after a year = value one year earlier × (1 + return of that year).'),
        ] },
    ];
  },
  'holding-return': (ex, d) => {
    const N = d.at(/^Shares/), P0 = d.at(/Purchase price/), D = d.at(/Dividend per share/), P1 = d.at(/Price today/);
    const Y = 'Dividend yield = dividend per share / purchase price.', C = 'Capital-gains yield = (price today − purchase price) / purchase price.', T = 'Total return = dividend yield + capital-gains yield.', G = 'Total gain = number of shares × (price today − purchase price + dividend per share).';
    return [
      m1('dy-inverted', 'D1', `=${P0}/${D}`, 'Your division is upside down. A yield says how much you got for each unit of money you paid, so the dividend belongs on top.', Y),
      m1('dy-all-shares', 'D1', `=${N}*${D}/${P0}`, 'You divided the dividends of ALL your shares by the price of ONE share. Use one share in both parts.', Y),
      m1('dy-one-share-all-cost', 'D1', `=${D}/(${N}*${P0})`, 'You divided the dividend of ONE share by the cost of ALL your shares. The dividend is per share, so both parts must be for one share, or both for all of them.', Y),
      m1('dy-over-gain', 'D1', `=${D}/(${P1}-${P0})`, 'You divided the dividend by the price change. A yield is measured on the money you paid at the start.', Y),
      m1('dy-over-total', 'D1', `=${D}/(${P1}-${P0}+${D})`, 'You worked out the dividend as a part of the whole gain. A yield is measured on the money you paid at the start.', Y),
      m1('dy-times-100', 'D1', `=${D}/${P0}*100`, 'You multiplied by 100, so the cell is 100 times too big. The spreadsheet reads the plain division as a percentage.', Y),
      m1('cg-with-dividend', 'D2', `=(${P1}-${P0}+${D})/${P0}`, 'You put the dividend into the capital-gains yield. This part is only about the change in the price; the dividend has its own yield.', C),
      m1('cg-minus-dividend', 'D2', `=(${P1}-${P0}-${D})/${P0}`, 'You took the dividend off the price change. The capital-gains yield only looks at the two prices.', C),
      m1('cg-inverted', 'D2', `=${P0}/${P1}-1`, 'You divided the old price by the new one. Growth is measured from the start, so the purchase price belongs below.', C),
      m1('cg-money', 'D2', `=${P1}-${P0}`, 'You gave the price change in money. A yield is a percentage of what you paid, so divide by the purchase price.', C),
      m1('cg-all-shares', 'D2', `=${N}*(${P1}-${P0})/${P0}`, 'You divided the gain of ALL your shares by the price of ONE share. Use one share in both parts.', C),
      m1('cg-average-price', 'D2', `=(${P1}-${P0})/AVERAGE(${P0},${P1})`, 'You divided by the average of the two prices. The return is measured on what you paid, the purchase price.', C),
      m1('cg-is-total-minus', 'D2', `=${P1}/${P0}-1-D1`, 'You took the dividend yield off the price growth. The price growth is already without the dividend.', C),
      m1('tr-minus', 'D3', '=D2-D1', 'You subtracted the dividend yield. You received the dividend, so it adds to your return.', T),
      m1('tr-minus-2', 'D3', '=D1-D2', 'You subtracted one yield from the other. You get both the dividend and the price gain, so add them.', T),
      m1('tr-weighted', 'D3', `=(${P1}+${D})/${P0}`, 'You divided what you have now by what you paid, but did not take away 1. That is a growth factor, not a return.', T),
      m1('tr-dy-today', 'D3', `=${D}/${P1}+D2`, 'In the total you measured the dividend on the price today. Both parts are measured on what you paid.', T),
      m1('gain-minus-dividend', 'D4', `=${N}*(${P1}-${P0}-${D})`, 'You took the dividend off. You received the dividend, so it adds to your gain.', G),
      m1('gain-only-dividend', 'D4', `=${N}*${D}`, 'You only counted the dividends. The price of the shares changed too, and that is also part of your gain.', G),
      m1('gain-all-value', 'D4', `=${N}*(${P1}+${D})`, 'This is all the money you have now, not your gain. What you paid for the shares must be taken off.', G),
      m1('gain-dividend-once-value', 'D4', `=${N}*${P1}+${D}-${N}*${P0}`, 'You counted the dividend of only one share. Every share paid it, so multiply it by the number of shares.', G),
      m1('gain-cost', 'D4', `=${N}*${P0}`, 'This is what you paid for the shares, not what you gained.', G),
      m1('gain-cg-yield-cost', 'D4', `=${N}*${P0}*D2`, 'You used only the capital-gains yield, so the dividends are missing in the gain.', G),
      { alt: { H1: `=${N}*${P0}`, H2: `=${N}*${P1}`, H3: `=${N}*${D}`, D1: '=H3/H1', D2: '=(H2-H1)/H1', H4: '=H2-H1+H3', D3: '=H4/H1' },
        names: { H1: 'Money paid for all the shares: number of shares times the purchase price', H2: 'Value of all the shares today: number of shares times the price today', H3: 'All the dividends: number of shares times the dividend per share', D1: 'Dividend yield: all the dividends divided by the money paid', D2: 'Capital-gains yield: the change in value divided by the money paid', H4: 'Total gain in money: value today minus money paid plus the dividends', D3: 'Total return: the total gain divided by the money paid' },
        lib: [
          m1('all-dividend-one', 'H3', `=${D}`, 'You used the dividend of ONE share, but the other amounts are for all your shares. Every share paid this dividend.', 'All the dividends = number of shares × dividend per share.'),
          m1('all-by-today', 'D3', '=H4/H2', 'You divided the gain by the value today. A return is measured on the money you put in at the start.', 'Total return = total gain / money paid.'),
          m1('all-dy-today', 'D1', '=H3/H2', 'You divided the dividends by the value today. A yield is measured on the money you put in at the start.', 'Dividend yield = all the dividends / money paid.'),
          m1('all-cg-today', 'D2', '=(H2-H1)/H2', 'You divided the change in value by the value today. A yield is measured on the money you put in at the start.', 'Capital-gains yield = change in value / money paid.'),
          m1('all-gain-no-dividend', 'H4', '=H2-H1', 'The dividends are missing in your gain. You received them, so they count too.', 'Total gain = value today − money paid + all the dividends.'),
        ] },
      { alt: { H1: `=${P1}-${P0}`, H2: `=H1+${D}`, D2: `=H1/${P0}`, D3: `=H2/${P0}`, D4: `=${N}*H2` }, names: { H1: 'Price change per share: the price today minus the purchase price', H2: 'Gain per share: the price change plus the dividend per share', D3: 'Total return: the gain per share divided by the purchase price', D4: 'Total gain in money: number of shares times the gain per share' },
        lib: [m1('per-gain-minus', 'H2', `=H1-${D}`, 'You took the dividend off the price change. You received the dividend, so it adds to your gain.', 'Gain per share = price change + dividend.')] },
    ];
  },
  'mean-sd': (ex, d) => {
    const a = ex.data.map((_, i) => 'B' + (i + 1)), k = a.length, rng = `B1:B${k}`, sq = (f) => a.map(f).join('+'), abs = sq((c) => `ABS(${c}-D1)`), ch = a.slice(1).map((c, i) => `${c}-${a[i]}`).join(',');
    const V = 'Variance = (sum of the squared distances from the average) / (number of years − 1).', S = 'Standard deviation = square root of the variance.', M = 'Average = sum of the returns / number of years.';
    const H = {}, HN = {}, E = {}; a.forEach((c, i) => { H['H' + (i + 1)] = `=${c}-D1`; E['E' + (i + 1)] = `=H${i + 1}^2`; HN['H' + (i + 1)] = `Distance from the mean, year ${i + 1}: the return minus the mean`; });
    return [
      m1('mean-median', 'D1', `=MEDIAN(${rng})`, 'You used the median, the value in the middle. The average uses every year: add them all and divide by the number of years.', M),
      m1('mean-midrange', 'D1', `=(MAX(${rng})+MIN(${rng}))/2`, 'You took the middle between the highest and the lowest return. The average uses every year.', M),
      m1('mean-first-out', 'D1', `=AVERAGE(B2:B${k})`, 'Your average starts one year too late, so the first return is left out.', M),
      m1('mean-over-plus-1', 'D1', `=SUM(${rng})/${k + 1}`, 'You divided by one more than the number of years.', M),
      m1('mean-first-last', 'D1', `=(${a[0]}+${a[k - 1]})/2`, 'You used only the first and the last year. Every year counts in the average.', M),
      m1('dev-first-out', 'D2', '=' + a.slice(1).map((c) => `(${c}-D1)^2`).join('+'), 'The first year is missing in your sum of squared distances. Every year must be in the sum.', V),
      m1('dev-half', 'D2', '=' + sq((c) => `(${c}-D1)*2`), 'You multiplied the distances by 2 instead of squaring them. Squaring means a number times itself.', V),
      m1('var-abs-average-squared', 'D3', `=((${abs})/${k})^2`, 'You used the plain distances without their sign, took their average and squared that. For the variance each distance must be squared FIRST, before you add them up and divide.', V),
      m1('var-abs-average', 'D3', `=(${abs})/${k}`, 'You took the average of the plain distances without their sign. The variance needs each distance squared.', V),
      m1('var-abs-average-n1', 'D3', `=(${abs})/${k - 1}`, 'You added the plain distances without their sign. The variance needs each distance squared.', V),
      m1('var-of-changes', 'D3', `=VAR.S(${ch})`, 'You took the variance of the changes from one year to the next. The variance is about how far each yearly return lies from the average, so it must be taken of the returns themselves.', 'Use the yearly returns: =VAR of the return cells.'),
      m1('var-of-changes-p', 'D3', `=VAR.P(${ch})`, 'You took the variance of the changes from one year to the next. The variance is about how far each yearly return lies from the average, so it must be taken of the returns themselves.', 'Use the yearly returns: =VAR of the return cells.'),
      m1('var-times-100', 'D3', `=D2/${k - 1}*100`, 'Your variance is 100 times too big. The distances are squared, so with returns in percent numbers the 100 goes in twice: you must divide by 100 two times.', 'Use the return cells as they are (28% is 0.28), or divide by 100 twice.'),
      m1('var-times-10000', 'D3', `=D2/${k - 1}*10000`, 'Your variance is 10,000 times too big, because you worked with the returns as whole numbers (28 and not 28%). The question wants the variance as a decimal.', 'Use the return cells as they are, or divide by 100 twice.'),
      m1('var-over-100', 'D3', `=D2/${k - 1}/100`, 'Your variance is 100 times too small. The return cells already hold percentages, so nothing has to be divided by 100.', V),
      m1('var-no-divide', 'D3', '=D2', 'You stopped at the sum of the squared distances. The variance is an average of them, so you still have to divide.', V),
      m1('var-is-sd', 'D3', `=SQRT(D2/${k - 1})`, 'You already took the square root, so this is the standard deviation. The variance is the number before the root.', V),
      m1('var-n-minus-2', 'D3', `=D2/${k - 2}`, 'You divided by the number of years minus 2. Only 1 is taken off.', V),
      m1('var-n-plus-1', 'D3', `=D2/${k + 1}`, 'You divided by the number of years plus 1. For past returns 1 is taken OFF the number of years.', V),
      m1('var-sum-squared', 'D3', `=(${abs})^2/${k - 1}`, 'You added the distances first and squared the sum. Each distance must be squared on its own, then added.', V),
      m1('sd-is-var', 'D4', '=D3', 'You gave the variance itself. The standard deviation is its square root.', S),
      m1('sd-abs', 'D4', `=(${abs})/${k}`, 'You took the average of the plain distances without their sign. The standard deviation is the square root of the variance.', S),
      m1('sd-no-divide', 'D4', '=SQRT(D2)', 'You took the root of the sum of the squared distances and forgot to divide first.', S),
      m1('sd-standard-error', 'D4', `=SQRT(D3)/SQRT(${k})`, 'You also divided by the square root of the number of years. That tells how sure we are about the average; the question wants the standard deviation of the returns.', S),
      m1('sd-over-mean', 'D4', '=SQRT(D3)/D1', 'You divided by the average return. The standard deviation is the root of the variance and nothing more.', S),
      m1('sd-over-n1', 'D4', `=SQRT(D3)/${k - 1}`, 'You divided again after the root. The division is already inside the variance.', S),
      m1('sd-of-changes', 'D4', `=STDEV.S(${ch})`, 'You took the standard deviation of the changes from one year to the next. It must be taken of the yearly returns themselves.', S),
      { alt: { ...H, ...E }, names: HN, lib: [
          ...[['d-plus', (c) => `${c}+D1`, 'You added the average. The distance is the return MINUS the average.'], ['d-abs2', (c) => `${c}/D1-1`, 'You worked out how far each return is from the average in percent of the average. The distance is a plain difference.'],
            ['d-rate', (c) => `(1+${c})/(1+D1)-1`, 'You divided growth factors. The distance is a plain difference.'], ['d-from-median', (c) => `${c}-MEDIAN(${rng})`, 'You measured the distance from the value in the middle. It is measured from the average of all years.']]
            .map(([id, f, why]) => m1('h-' + id, 'H' + k, Object.fromEntries(a.map((c, i) => ['H' + (i + 1), '=' + f(c)])), why, 'Distance = return of the year − average return.')),
          ...[['e-double', (h) => `${h}*2`, 'You multiplied the distance by 2. Squaring means the distance times itself.'], ['e-cube', (h) => `${h}^3`, 'You took the third power. The variance uses the square, so the power is 2.'], ['e-minus', (h) => `-(${h}^2)`, 'Your squared distance is negative. A square is never negative: put the whole distance in brackets, and then ^2.']]
            .map(([id, f, why]) => m1('h-' + id, 'E' + k, Object.fromEntries(a.map((_, i) => ['E' + (i + 1), '=' + f('H' + (i + 1))])), why, 'Squared distance = (return − average)^2.'))] },
    ];
  },
  'mix-riskfree': (ex, d) => {
    const er = d.at(/Expected return/), b = d.at(/Beta of the share/), rf = d.at(/Risk-free/), tb = d.at(/Target portfolio beta/);
    const W = 'Weight in the share = target beta / beta of the share.', R = 'Portfolio return = weight × share return + (1 − weight) × risk-free rate.', S = 'Slope = (share return − risk-free rate) / beta of the share.';
    return [
      m1('w-safe-beta-one', 'D1', `=(${tb}-1)/(${b}-1)`, 'You gave the risk-free investment a beta of 1. It does not move with the market at all, so its beta is 0.', W),
      m1('w-sum', 'D1', `=${tb}/(${b}+${tb})`, 'You divided by the sum of the two betas. The risk-free part has beta 0, so weight × share beta must give the target beta.', W),
      m1('w-sum-share', 'D1', `=${b}/(${b}+${tb})`, 'You worked out the share\'s part of the sum of the two betas. The risk-free part has beta 0, so weight × share beta must give the target beta.', W),
      m1('w-difference', 'D1', `=${b}-${tb}`, 'You subtracted the two betas. The question is how many times the share beta fits the target, so divide.', W),
      m1('w-one-minus-target', 'D1', `=1-${tb}`, 'You took the target beta off 1. A beta is not a weight; divide the target beta by the share\'s beta.', W),
      m1('w-multiply', 'D1', `=${tb}*${b}`, 'You multiplied the two betas. Weight × share beta must give the target, so divide the target by the share beta.', W),
      m1('w-sqrt', 'D1', `=SQRT(${tb}/${b})`, 'You took a square root. A portfolio beta is a plain weighted average, so there is no root in it.', W),
      m1('w-rounded-1', 'D1', `=ROUND(${tb}/${b},1)`, 'You rounded the weight to one decimal. The later steps then work with the rounded number.', W + ' Keep all decimals.'),
      m1('w-rounded-2', 'D1', `=ROUND(${tb}/${b},2)`, 'You rounded the weight to two decimals. The later steps then work with the rounded number.', W + ' Keep all decimals.'),
      m1('r-swapped', 'D2', `=(1-D1)*${er}+D1*${rf}`, 'You swapped the two weights: the share got the weight of the safe part.', R),
      m1('r-premium-only', 'D2', `=D1*(${er}-${rf})`, 'You only worked out the extra return above the safe rate. The risk-free rate itself must be added.', 'Portfolio return = risk-free rate + weight × (share return − risk-free rate).'),
      m1('r-target-premium', 'D2', `=${rf}+${tb}*(${er}-${rf})`, 'You multiplied the target beta by the extra return of the SHARE. That extra return belongs to a beta as high as the share\'s, so use the weight, or the slope of the line, instead.', R),
      m1('r-target-share', 'D2', `=${rf}+${tb}*${er}`, 'You multiplied the target beta by the whole share return. A beta is not a weight, and the share return also contains the safe rate.', R),
      m1('r-times-target', 'D2', `=${tb}*${er}`, 'You multiplied the share return by the target beta. A beta is not a weight, and the safe part of the portfolio earns the risk-free rate too.', R),
      m1('r-target-as-weight', 'D2', `=${tb}*${er}+(1-${tb})*${rf}`, 'You used the target beta as the weight of the share. The weight is the target beta divided by the share\'s beta.', R),
      m1('r-ratio', 'D2', `=${er}*${tb}/${b}+${rf}`, 'You added the whole risk-free rate. Only the part of the money that is not in the share earns it.', R),
      m1('r-half', 'D2', `=(D1*${er}+(1-D1)*${rf})/2`, 'You divided by 2 at the end. The weights already add up to 1, so there is nothing more to divide.', R),
      m1('r-whole-one', 'D2', `=D1*${er}+(1-D1)`, 'The safe weight is not multiplied by the risk-free rate, so the safe part counts as if it earned 100%.', R),
      m1('s-beta-difference', 'D3', `=(${er}-${rf})/(${b}-${tb})`, 'You divided by the difference between the two betas. The line runs from the safe rate (beta 0) to the share, so the whole beta of the share belongs below.', S),
      m1('s-beta-minus-one', 'D3', `=(${er}-${rf})/(${b}-1)`, 'You divided by beta minus 1. The line starts at the safe rate, which has beta 0, so the whole beta of the share belongs below.', S),
      m1('s-no-brackets', 'D3', `=${er}-${rf}/${b}`, 'The brackets around the subtraction are missing, so only the risk-free rate is divided by beta.', S),
      m1('s-inverted', 'D3', `=${b}/(${er}-${rf})`, 'Your division is upside down. A slope is the change in return divided by the change in beta.', S),
      m1('s-plus', 'D3', `=(${er}+${rf})/${b}`, 'You added the risk-free rate. The slope uses the extra return ABOVE the safe rate.', S),
      m1('s-portfolio-ratio', 'D3', `=(D1*${er}+(1-D1)*${rf})/${tb}`, 'You divided the whole portfolio return by its beta. The risk-free rate must be taken off first.', S),
      m1('s-market-return', 'D3', `=${rf}+(${er}-${rf})/${b}`, 'You added the risk-free rate, which gives the market return. The slope is only the extra return for each unit of beta.', S),
      m1('s-two-returns', 'D3', `=(${er}-(D1*${er}+(1-D1)*${rf}))/${b}`, 'You used the return of the portfolio where the risk-free rate belongs.', S),
      { alt: { H1: '=1-D1', H2: `=D1*${er}`, H3: `=H1*${rf}`, D2: '=H2+H3' }, names: { H1: 'Weight of the risk-free part: 1 minus the weight in the share', H2: 'Part of the return from the share: its weight times its expected return', H3: 'Part of the return from the safe investment: its weight times the risk-free rate', D2: 'Expected return of the portfolio: the two parts added' },
        lib: [m1('h-safe-minus', 'H1', '=D1-1', 'You subtracted the wrong way round. The two weights must add up to 1.', 'Weight of the risk-free part = 1 − weight in the share.'), m1('h-safe-zero', 'H3', '=H1*0', 'You gave the safe part a return of 0. Its BETA is 0, but it still earns the risk-free rate.', 'Safe part = its weight × risk-free rate.')] },
      { alt: { H4: `=(${er}-${rf})/${b}`, D2: `=${rf}+${tb}*H4` }, names: { H4: 'Slope of the SML: the share return minus the risk-free rate, divided by the beta of the share', D2: 'Expected return of the portfolio from the CAPM: the risk-free rate plus the target beta times the slope' },
        lib: [
          m1('c-slope-no-divide', 'H4', `=${er}-${rf}`, 'You used the whole extra return of the share as the slope. It belongs to the beta of the share, so it must be divided by that beta.', S),
          m1('c-slope-no-rf', 'H4', `=${er}/${b}`, 'You divided the whole share return by beta. The slope uses only the extra return above the safe rate, so take the risk-free rate off first.', S),
          m1('c-slope-beta-one', 'H4', `=(${er}-${rf})/(${b}-1)`, 'You divided by beta minus 1. The line starts at the safe rate, which has beta 0, so the whole beta of the share belongs below.', S),
          m1('c-no-rf', 'D2', `=${tb}*H4`, 'You left out the risk-free rate at the start. Beta times the slope is only the extra pay for risk.', 'Portfolio return = risk-free rate + target beta × slope.'),
          m1('c-weight', 'D2', `=${rf}+D1*H4`, 'You multiplied the slope by the weight. The slope is the extra return for each unit of BETA, so use the target beta.', 'Portfolio return = risk-free rate + target beta × slope.'),
          m1('c-no-beta', 'D2', `=${rf}+H4`, 'You added the slope only once. That is the return for a beta of 1; your portfolio has the target beta.', 'Portfolio return = risk-free rate + target beta × slope.'),
        ] },
    ];
  },
  'portfolio-beta': (ex, d, ref) => {
    const rf = d.at(/Risk-free rate/), p = d.at(/Market risk premium/), B = 'Portfolio beta = each weight × its beta, added up (Treasury bills have beta 0).', R = 'Expected return = risk-free rate + portfolio beta × market risk premium.';
    const w = (f) => Object.fromEntries([2, 3, 4, 5].map((r) => [`D${r}`, f(r)])), s = 'B2*C2+B3*C3+B4*C4';
    const slide = (id, f, why, fix) => m1(id, 'D3', w(f), why, fix);
    return [
      m1('w-rounded-1', 'D2', w((r) => `=ROUND(B${r}/SUM(B2:B5),1)`), 'You rounded the weights to one decimal. The portfolio beta then works with rounded numbers and comes out wrong.', 'Weight = amount / total amount, with all decimals.'),
      m1('w-rounded-2', 'D2', w((r) => `=ROUND(B${r}/SUM(B2:B5),2)`), 'You rounded the weights to two decimals. The portfolio beta then works with rounded numbers.', 'Weight = amount / total amount, with all decimals.'),
      slide('w-slid-range', (r) => `=B${r}/SUM(B${r}:B5)`, 'You copied the weight formula down without $ signs, so the start of the total moved down with it. Every weight must be divided by the same total.', 'Lock the total with $ signs, like SUM($B$2:$B$5).'),
      m1('w-equal', 'D2', w(() => '=1/4'), 'You gave every investment the same weight. The weight depends on how much money is in it.', 'Weight = amount / total amount.'),
      m1('beta-sum', 'D6', '=C2+C3+C4', 'You added up the betas. A portfolio beta is a weighted average, so each beta must be multiplied by its weight.', B),
      m1('beta-over-4', 'D6', '=(D2*C2+D3*C3+D4*C4)/4', 'You divided by the number of investments at the end. The weights already add up to 1, so nothing more has to be divided.', B),
      m1('beta-over-3', 'D6', '=(D2*C2+D3*C3+D4*C4)/3', 'You divided by the number of shares at the end. The weights already add up to 1, so nothing more has to be divided.', B),
      m1('beta-utility-missing', 'D6', '=D2*C2+D4*C4', 'The utility share is missing in your sum.', B),
      m1('beta-tbill-rf', 'D6', `=D2*C2+D3*C3+D4*C4+D5*${rf}`, 'You used the risk-free rate as the beta of the Treasury bills. A beta is not a return: Treasury bills do not move with the market, so their beta is 0.', B),
      m1('beta-tbill-average', 'D6', '=D2*C2+D3*C3+D4*C4+D5*AVERAGE(C2:C4)', 'You gave the Treasury bills the average beta of the shares. They are safe and do not move with the market, so their beta is 0.', B),
      m1('beta-over-sum-betas', 'D6', '=(D2*C2+D3*C3+D4*C4)/SUM(C2:C4)', 'You divided by the sum of the betas. The weights already add up to 1, so nothing more has to be divided.', B),
      m1('beta-swapped-weights', 'D6', '=D3*C2+D2*C3+D4*C4', 'You swapped the weights of the tech share and the utility share. Each beta goes with the weight in its own row.', B),
      m1('beta-swapped-weights-2', 'D6', '=D2*C2+D4*C3+D3*C4', 'You swapped the weights of the utility share and the bank share. Each beta goes with the weight in its own row.', B),
      m1('capm-start-premium', 'D7', `=${p}+D6*${rf}`, 'You swapped the risk-free rate and the market risk premium. Beta multiplies the premium, and the risk-free rate is added on its own.', R),
      m1('capm-beta-market', 'D7', `=D6*(${rf}+${p})`, 'You multiplied the whole market return by beta. The risk-free rate is paid in full; only the premium is multiplied by beta.', R),
      m1('capm-minus', 'D7', `=${rf}-D6*${p}`, 'You subtracted the pay for risk. Risk is paid extra, so it must be added.', R),
      m1('capm-divided', 'D7', `=${rf}+${p}/D6`, 'You divided the premium by beta. A portfolio with a higher beta needs MORE return, so multiply.', R),
      m1('capm-tbill-again', 'D7', `=(1-D5)*(${rf}+D6*${p})+D5*${rf}`, 'You counted the part of the money in Treasury bills a second time here. It is already inside the portfolio beta, with a beta of 0.', R),
      m1('capm-share-part', 'D7', `=(1-D5)*(${rf}+D6*${p})`, 'You multiplied by the part of the money in shares at the end. The Treasury bills are already counted in the portfolio beta.', R),
      m1('capm-average-beta', 'D7', `=${rf}+AVERAGE(C2:C4)*${p}`, 'You used the plain average of the betas here. Use the beta of the whole portfolio from the step before.', R),
      m1('capm-compound', 'D7', `=(1+${rf})*(1+D6*${p})-1`, 'You multiplied growth factors. In the CAPM the safe rate and the pay for risk are simply added.', R),
      { alt: { H2: '=B2*C2', H3: '=B3*C3', H4: '=B4*C4', H5: '=SUM(H2:H4)', H6: '=SUM(B2:B5)', D6: '=H5/H6' }, names: { H2: 'Tech share: its amount times its beta', H3: 'Utility share: its amount times its beta', H4: 'Bank share: its amount times its beta', H5: 'The three products added up', H6: 'Total amount of money in the portfolio, with the Treasury bills', D6: 'Portfolio beta: the sum of amount times beta divided by the total amount' },
        lib: [
          m1('t-no-tbills', 'H6', '=SUM(B2:B4)', 'You left the Treasury bills out of the total. They have a beta of 0, but the money in them is part of the portfolio.', 'Add up all four amounts.'),
          m1('t-tbill-beta-one', 'H5', '=SUM(H2:H4)+B5', 'You counted the Treasury bills with a beta of 1, so their full amount is in your sum. But a beta of 1 means: moves like the market. Treasury bills are safe and do not move with the market, so their beta is 0.', 'Add only the products of the three shares.'),
          m1('t-over-count', 'D6', '=H5/4', 'You divided by the number of investments. A weighted average is divided by the total amount of money.', 'Divide by the total amount.'),
          m1('t-over-betas', 'D6', '=H5/SUM(C2:C4)', 'You divided by the sum of the betas. A weighted average is divided by the sum of the WEIGHTS, here the total amount of money.', 'Divide by the total amount.'),
        ] },
      { alt: { H2: '=D2*C2', H3: '=D3*C3', H4: '=D4*C4', H5: '=D5*0', D6: '=SUM(H2:H5)' }, names: { H2: 'Tech share: its weight times its beta', H3: 'Utility share: its weight times its beta', H4: 'Bank share: its weight times its beta', H5: 'Treasury bills: their weight times a beta of 0', D6: 'Portfolio beta: the parts added up' }, lib: [m1('part-tbill-one', 'H5', '=D5*1', 'Look at the part of the Treasury bills. Your sum includes their full weight, as if their beta were 1. But a beta of 1 means: moves like the market. Treasury bills are safe and do not move with the market, so their beta is 0 and their part is 0.', 'Weight × beta of the Treasury bills = weight × 0 = 0. When this part stands in a cell of its own, multiply by 0 there. Then only the parts of the three shares are left in the sum.')] },
      { alt: { H2: `=${rf}+C2*${p}`, H3: `=${rf}+C3*${p}`, H4: `=${rf}+C4*${p}`, H5: `=${rf}`, D7: '=D2*H2+D3*H3+D4*H4+D5*H5' }, names: { H2: 'Required return of the tech share: risk-free rate plus its beta times the premium', H3: 'Required return of the utility share: risk-free rate plus its beta times the premium', H4: 'Required return of the bank share: risk-free rate plus its beta times the premium', H5: 'Return of the Treasury bills: the risk-free rate', D7: 'Expected return of the portfolio: each return times its weight, added up' },
        lib: [
          m1('ret-plain-average', 'D7', '=AVERAGE(H2:H5)', 'You took the plain average of the returns. The amounts are not equal, so each return must be multiplied by its weight.', 'Multiply each return by its weight and add up.'),
          m1('ret-average-shares', 'D7', '=AVERAGE(H2:H4)', 'You took the plain average of the three share returns. Each return must be multiplied by its weight, and the Treasury bills belong in it too.', 'Multiply each return by its weight and add up.'),
          m1('ret-tbill-market', 'H5', `=${rf}+${p}`, 'You gave the Treasury bills the return of the market. They are safe, so they earn only the risk-free rate.', 'Use the risk-free rate for the Treasury bills.'),
        ] },
    ];
  },
  'portfolio-scenario': (ex, d, ref) => {
    const wr = +d.at(/Weights/, 'C').slice(1), R = []; for (let r = 2; r < wr; r++) R.push(r);
    const n = R.length, sh = ['C', 'D', 'E'], sum = (f) => R.map(f).join('+'), num = (c) => parseFloat(d.raw[c]) / (/%/.test(d.raw[c]) ? 100 : 1), first = `F${R[0]}`;
    const E = 'Expected portfolio return = probability × portfolio return of each state, added up.', V = 'Variance = probability × (portfolio return − expected return) squared, for each state, added up.', S = 'Standard deviation = square root of the variance.', F = 'In each state: weight × return of each share, added up.';
    const mean = (c) => `(${sum((r) => `B${r}*${c}${r}`)})`, vr = (c) => `(${sum((r) => `B${r}*(${c}${r}-${mean(c)})^2`)})`, all = (f) => Object.fromEntries(R.map((r) => [`F${r}`, f(r)]));
    const ps = R.map((r) => num(`B${r}`)), top = Math.max(...ps), likely = ps.filter((x) => x === top).length === 1 ? R[ps.indexOf(top)] : null;
    const wAll = (r) => sh.map((c) => `${c}${wr}*${c}${r}`).join('+'), abs = sum((r) => `B${r}*ABS(F${r}-G2)`);
    const dv = {}, dn = {}; R.forEach((r) => { const s = String(ex.data[r - 1][0]).toLowerCase(); dv[`H${r}`] = `=F${r}-G2`; dv[`I${r}`] = `=H${r}^2`; dv[`J${r}`] = `=B${r}*I${r}`; dn[`H${r}`] = `Distance from the expected return, ${s}`; dn[`I${r}`] = `Squared distance, ${s}`; dn[`J${r}`] = `Probability times squared distance, ${s}`; });
    return [
      m1('pr-times-prob', first, all((r) => `=B${r}*(${wAll(r)})`), 'You already multiplied by the probability of the state. The return IN a state is just the weighted sum of the share returns; the probability comes in the next step.', F),
      m1('pr-divided-3', first, all((r) => `=(${wAll(r)})/3`), 'You divided by the number of shares at the end. The weights already add up to 1, so nothing more has to be divided.', F),
      m1('pr-weights-reversed', first, all((r) => `=E${wr}*C${r}+D${wr}*D${r}+C${wr}*E${r}`), 'You swapped the weights of share A and share C.', F),
      m1('pr-weights-a-b', first, all((r) => `=D${wr}*C${r}+C${wr}*D${r}+E${wr}*E${r}`), 'You swapped the weights of share A and share B.', F),
      m1('pr-no-c', first, all((r) => `=C${wr}*C${r}+D${wr}*D${r}`), 'Share C is missing in your sum. It is part of the portfolio too.', F),
      m1('pr-no-a', first, all((r) => `=D${wr}*D${r}+E${wr}*E${r}`), 'Share A is missing in your sum. It is part of the portfolio too.', F),
      ...(likely ? [{ ...m1('er-most-likely', 'G2', `=F${likely}`, 'You took the return of the most likely state as the expected return. The expected return counts ALL the states, each one as much as its probability.', E) }] : []),
      m1('er-divided-n', 'G2', `=(${sum((r) => `B${r}*F${r}`)})/${n}`, 'You divided by the number of states at the end. The probabilities already add up to 1, so nothing more has to be divided.', E),
      m1('er-first-missing', 'G2', '=' + R.slice(1).map((r) => `B${r}*F${r}`).join('+'), 'The first state is missing in your sum.', E),
      m1('er-reversed-probs', 'G2', '=' + R.map((r, i) => `B${R[n - 1 - i]}*F${r}`).join('+'), 'You used the probabilities in the wrong order. Each portfolio return goes with the probability in its own row.', E),
      m1('er-first-last', 'G2', `=(F${R[0]}+F${R[n - 1]})/2`, 'You took the middle between the best and the worst state. The expected return counts all the states, each one as much as its probability.', E),
      m1('er-share-average', 'G2', `=(${sh.map(mean).join('+')})/3`, 'You took the plain average of the expected returns of the three shares. The shares do not have equal weights, so multiply each one by its weight.', E),
      m1('var-independent', 'G3', '=' + sh.map((c) => `${c}${wr}^2*${vr(c)}`).join('+'), 'You combined the variances of the single shares with squared weights. That treats the shares as if they moved independently, but they rise and fall together in the same states.', 'First work out the return of the whole portfolio in each state, then take the variance of those returns.'),
      m1('var-weighted-variances', 'G3', '=' + sh.map((c) => `${c}${wr}*${vr(c)}`).join('+'), 'You took the weighted average of the variances of the single shares. A variance is not an average like that: the shares partly balance each other.', 'First work out the return of the whole portfolio in each state, then take the variance of those returns.'),
      m1('var-average-variances', 'G3', `=(${sh.map(vr).join('+')})/3`, 'You took the plain average of the variances of the single shares. The variance must come from the returns of the whole portfolio.', 'First work out the return of the whole portfolio in each state, then take the variance of those returns.'),
      m1('sd-weighted-real', 'G4', '=' + sh.map((c) => `${c}${wr}*SQRT(${vr(c)})`).join('+'), 'You took the weighted average of the standard deviations of the single shares. The shares partly balance each other, so the risk of a portfolio is not the average of the risks.', 'First work out the return of the whole portfolio in each state, then its variance and the root of that.'),
      m1('sd-average-real', 'G4', `=(${sh.map((c) => `SQRT(${vr(c)})`).join('+')})/3`, 'You took the plain average of the standard deviations of the three shares. The risk of a portfolio is not the average of the risks of its shares.', 'First work out the return of the whole portfolio in each state, then its variance and the root of that.'),
      m1('var-abs', 'G3', `=${abs}`, 'You used the distances without their sign and did not square them. The variance needs squared distances.', V),
      m1('var-first-missing', 'G3', '=' + R.slice(1).map((r) => `B${r}*(F${r}-G2)^2`).join('+'), 'The first state is missing in your variance. Good states count as risk too, because the return can lie above the expected return.', V),
      m1('var-only-last', 'G3', `=B${R[n - 1]}*(F${R[n - 1]}-G2)^2`, 'Only the last state is in your variance. Good states count too, because the return can also lie above the expected return.', V),
      m1('var-sample-fn', 'G3', `=VAR.S(F${R[0]}:F${R[n - 1]})`, 'VAR gives every state the same weight and never looks at the probabilities. Here the states are not equally likely.', V),
      m1('var-minus-mean', 'G3', `=${sum((r) => `B${r}*F${r}^2`)}-G2`, 'You took off the expected return itself. With this shortcut the expected return must be squared before you take it off.', V),
      m1('var-probs-reversed', 'G3', '=' + R.map((r, i) => `B${R[n - 1 - i]}*(F${r}-G2)^2`).join('+'), 'You used the probabilities in the wrong order. Each squared distance goes with the probability in its own row.', V),
      m1('sd-divided-root', 'G4', `=SQRT(G3/${n})`, 'You divided the variance by the number of states before the root. The probabilities already did the weighting.', S),
      m1('sd-over-n1', 'G4', `=SQRT(G3/${n - 1})`, 'You divided the variance by the number of states minus 1 before the root. That belongs to past returns; here the probabilities already did the weighting.', S),
      { alt: dv && { ...dv, G3: `=SUM(J${R[0]}:J${R[n - 1]})` }, names: { ...dn, G3: 'Variance: the last column added up' }, lib: [
      m1('var-abs-squared', 'G3', `=(${abs})^2`, 'You averaged the distances without their sign and squared that average. Each distance must be squared FIRST, then multiplied by its probability and added.', V),
        m1('t-average', 'G3', `=AVERAGE(J${R[0]}:J${R[n - 1]})`, 'You took the average of the last column. The probabilities are already in it, so just add the parts.', V)] },
      { alt: { H1: `=${mean('C')}`, I1: `=${mean('D')}`, J1: `=${mean('E')}`, G2: `=C${wr}*H1+D${wr}*I1+E${wr}*J1` }, names: { H1: 'Expected return of share A: each return times the probability of its state', I1: 'Expected return of share B: each return times the probability of its state', J1: 'Expected return of share C: each return times the probability of its state', G2: 'Expected portfolio return: the expected return of each share times its weight, added up' },
        lib: [m1('s-er-plain', 'G2', '=(H1+I1+J1)/3', 'You took the plain average of the expected returns of the shares. Multiply each one by its portfolio weight.', 'Weight × expected return of each share, added up.')] },
    ];
  },
  'real-premium': (ex, d) => {
    const a = ex.data.map((r, i) => [String(r[0]), i + 1]).filter(([l]) => /^Return year \d+$/.test(l)).map(([, i]) => 'B' + i), k = a.length, rng = `${a[0]}:${a[k - 1]}`, inf = d.at(/Inflation/), tb = d.at(/Treasury bill/);
    const N = 'Average nominal return = =AVERAGE of the yearly returns.'.replace('= =', '= '), R = 'Real return = (1 + nominal return) / (1 + inflation) − 1.', P = 'Risk premium = nominal share return − Treasury bill return (for the averages, or in every year and then averaged).';
    const rl = (f) => Object.fromEntries(a.map((c, i) => ['H' + (i + 1), f(c, i + 1)])), nm = Object.fromEntries(a.map((c, i) => ['H' + (i + 1), `Real return of year ${i + 1}: (1 plus the return) divided by (1 plus inflation), minus 1`]));
    const pr = Object.fromEntries(a.map((c, i) => ['I' + (i + 1), `=${c}-${tb}`])), prn = Object.fromEntries(a.map((c, i) => ['I' + (i + 1), `Risk premium of year ${i + 1}: the return minus the Treasury bill return`]));
    return [
      m1('nom-median', 'D1', `=MEDIAN(${rng})`, 'You used the median, the value in the middle. The average uses every year.', N),
      m1('nom-first-out', 'D1', `=AVERAGE(${a[1]}:${a[k - 1]})`, 'Your average starts one year too late, so the first return is left out.', N),
      m1('nom-first-last', 'D1', `=(${a[0]}+${a[k - 1]})/2`, 'You used only the first and the last year. Every year counts in the average.', N),
      m1('nom-with-inflation', 'D1', `=AVERAGE(${rng},${inf})`, 'Your average also takes in the inflation rate. It is not one of the yearly returns.', N),
      m1('nom-with-both', 'D1', `=AVERAGE(${rng},${inf},${tb})`, 'Your average also takes in the inflation rate and the Treasury bill return. They are not yearly returns of the shares.', N),
      m1('nom-minus-inflation', 'D1', `=AVERAGE(${rng})-${inf}`, 'You already took inflation off. "Nominal" means the return as it was paid, before anything is done about rising prices.', N),
      m1('real-inflation-per-year', 'D2', `=(1+D1)/(1+${inf}/${k})-1`, 'You divided the inflation rate by the number of years. It is already the inflation of ONE year on average.', R),
      m1('real-inflation-all-years', 'D2', `=(1+D1)/(1+${inf})^${k}-1`, 'You took out the inflation of all the years together. The average return is for one year, so only one year of inflation belongs in it.', R),
      m1('real-inflation-times-years', 'D2', `=(1+D1)/(1+${k}*${inf})-1`, 'You multiplied the inflation rate by the number of years. The average return is for one year, so only one year of inflation belongs in it.', R),
      m1('real-subtract-all-years', 'D2', `=D1-${k}*${inf}`, 'You subtracted the inflation of all the years. The average return is for one year, and the growth factors must be divided.', R),
      m1('real-is-nominal', 'D2', '=D1', 'You gave the nominal return again: inflation has no effect on your number. The real return shows what is left after prices have gone up.', R),
      m1('real-no-minus1', 'D2', `=(1+D1)/(1+${inf})`, 'You did not take away 1 at the end. This is a growth factor, not yet a return.', R),
      m1('real-inverted', 'D2', `=(1+${inf})/(1+D1)-1`, 'Your division is upside down. The growth of your money belongs on top, the growth of the prices below.', R),
      m1('real-times-minus', 'D2', `=D1*(1-${inf})`, 'You took the inflation rate off as a percentage of the return. Inflation hits all your money, not only what it earned.', R),
      m1('real-factor-minus', 'D2', `=(1+D1)*(1-${inf})-1`, 'You multiplied by (1 − inflation). Prices grow by (1 + inflation), and you must divide by that.', R),
      m1('real-divide-plain', 'D2', `=D1/${inf}`, 'You divided the return by the inflation rate. That says how many times larger it is, not what is left after prices have gone up.', R),
      m1('real-plus', 'D2', `=D1+${inf}`, 'You added inflation. Rising prices make your money worth less, so inflation must be taken out.', R),
      m1('real-minus-tbill', 'D2', `=D1-${tb}`, 'You subtracted the Treasury bill return. That gives the risk premium; the real return takes out inflation.', R),
      m1('real-from-premium', 'D2', `=(1+D1-${tb})/(1+${inf})-1`, 'You took the Treasury bill return off first. The real return starts from the whole nominal return.', R),
      m1('real-geometric', 'D2', `=(${a.map((c) => `(1+${c})`).join('*')})^(1/${k})/(1+${inf})-1`, 'You started from the compound (geometric) average. The question works with the plain average of the yearly returns.', R),
      m1('prem-plus', 'D3', `=D1+${tb}`, 'You added the Treasury bill return. The premium is what the shares gave ABOVE the safe return, so subtract it.', P),
      m1('prem-tbill-per-year', 'D3', `=D1-${tb}/${k}`, 'You divided the Treasury bill return by the number of years. It is already the return of ONE year on average.', P),
      m1('prem-both-real', 'D3', `=D2-((1+${tb})/(1+${inf})-1)`, 'You compared two real returns. The question works with the nominal returns: the average return as it was paid, minus the Treasury bill return.', P),
      m1('prem-real-over', 'D3', `=(D1-${tb})/(1+${inf})`, 'You also divided the premium by (1 + inflation). Inflation is not part of the risk premium.', P),
      m1('prem-tbill-times-years', 'D3', `=D1-${k}*${tb}`, 'You subtracted the Treasury bill return of all the years. The average return is for one year, so take off one year.', P),
      m1('prem-nom-minus-real', 'D3', '=D1-D2', 'You took the real return off the nominal one. That shows the effect of inflation, not the extra return over a safe investment.', P),
      m1('prem-inflation-tbill', 'D3', `=${tb}-${inf}`, 'You left the shares out: this is the Treasury bill return minus inflation.', P),
      m1('prem-last-year', 'D3', `=${a[k - 1]}-${tb}`, 'You used only the return of the last year. The premium starts from the average of all the years.', P),
      { alt: { ...rl((c) => `=(1+${c})/(1+${inf})-1`), D2: `=(${a.map((_, i) => 'H' + (i + 1)).join('+')})/${k}` }, names: { ...nm, D2: 'Average real return: the average of the yearly real returns' },
        lib: [
          m1('y-inflation-builds-up', 'H' + k, rl((c, i) => `=(1+${c})/(1+${inf})^${i}-1`), 'You took out all the inflation since the start: one year in the first row, two in the next, and so on. Each return covers only ONE year, so each row needs one year of inflation.', 'In every year: (1 + return) / (1 + inflation) − 1, without a power.'),
          m1('y-inflation-builds-from-0', 'H' + k, rl((c, i) => `=(1+${c})/(1+${inf})^${i - 1}-1`), 'You raised (1 + inflation) to a power that grows with the year. Each return covers only ONE year, so each row needs one year of inflation.', 'In every year: (1 + return) / (1 + inflation) − 1, without a power.'),
          m1('y-inflation-times-year', 'H' + k, rl((c, i) => `=${c}-${i}*${inf}`), 'You took off more inflation each year. Each return covers only ONE year, so each row needs one year of inflation.', 'In every year: (1 + return) / (1 + inflation) − 1.'),
          m1('y-subtract', 'H' + k, rl((c) => `=${c}-${inf}`), 'In every year you just subtracted inflation. That is only a rough shortcut; the exact real return divides the growth factors.', 'In every year: (1 + return) / (1 + inflation) − 1.'),
          m1('y-multiply', 'H' + k, rl((c) => `=(1+${c})*(1+${inf})-1`), 'In every year you multiplied by (1 + inflation). Inflation must be taken out, so divide.', 'In every year: (1 + return) / (1 + inflation) − 1.'),
          m1('y-no-one', 'H' + k, rl((c) => `=${c}/(1+${inf})`), 'In every year you divided the bare return by (1 + inflation). The division only works with 1 + return, and 1 is taken away at the end.', 'In every year: (1 + return) / (1 + inflation) − 1.'),
          m1('y-geometric', 'D2', `=(${a.map((_, i) => `(1+H${i + 1})`).join('*')})^(1/${k})-1`, 'You took the compound (geometric) average of the real returns. The question works with the plain average.', 'Use the plain average of the yearly real returns: their sum divided by the number of years.'),
          m1('y-sum', 'D2', `=SUM(H1:H${k})`, 'You added up the real returns but did not divide by the number of years.', 'Use the plain average of the yearly real returns: their sum divided by the number of years.'),
        ] },
      { alt: { ...pr, D3: `=(${a.map((_, i) => 'I' + (i + 1)).join('+')})/${k}` }, names: { ...prn, D3: 'Average risk premium: the average of the yearly premiums' }, lib: [m1('p-sum', 'D3', `=SUM(I1:I${k})`, 'You added up the yearly premiums but did not divide by the number of years.', 'Use the plain average of the yearly premiums: their sum divided by the number of years.')] },
    ];
  },
  'scenario': (ex, d) => {
    const R = []; for (let i = 2; i <= d.rows; i++) R.push(i);
    const n = R.length, L = R[n - 1], sum = (f) => R.map(f).join('+'), num = (c) => parseFloat(d.raw[c]) / (/%/.test(d.raw[c]) ? 100 : 1), rev = (i) => R[n - 1 - R.indexOf(i)];
    const E = 'Expected return = probability × return of each state, added up.', V = 'Variance = probability × (return − expected return) squared, for each state, added up.', S = 'Standard deviation = square root of the variance.';
    const ps = R.map((r) => num(`B${r}`)), top = Math.max(...ps), likely = ps.filter((x) => x === top).length === 1 ? R[ps.indexOf(top)] : null, abs = sum((i) => `B${i}*ABS(C${i}-D1)`);
    const T = {}, TN = {}, DV = {}; R.forEach((r) => { const s = String(ex.data[r - 1][0]).toLowerCase(); T[`H${r}`] = `=C${r}-D1`; T[`I${r}`] = `=H${r}^2`; T[`J${r}`] = `=B${r}*I${r}`; TN[`H${r}`] = `Distance from the expected return, ${s}`; TN[`I${r}`] = `Squared distance, ${s}`; TN[`J${r}`] = `Probability times squared distance, ${s}`; DV[`G${r}`] = `=B${r}*C${r}`; TN[`G${r}`] = `Probability times return, ${s}`; });
    const less = R.length > 2 ? R.slice(1, -1).map((r) => m1(`var-state-${r}-missing`, 'D2', '=' + R.filter((q) => q !== r).map((q) => `B${q}*(C${q}-D1)^2`).join('+'), 'One of the middle states is missing in your variance. Every state counts.', V)) : [];
    return [
      ...(likely ? [m1('er-most-likely', 'D1', `=C${likely}`, 'You took the return of the most likely state. The expected return counts ALL the states, each one as much as its probability.', E)] : []),
      m1('er-probs-reversed', 'D1', '=' + sum((i) => `B${rev(i)}*C${i}`), 'You used the probabilities in the wrong order. Each return goes with the probability in its own row.', E),
      m1('er-divided-n', 'D1', `=(${sum((i) => `B${i}*C${i}`)})/${n}`, 'You divided by the number of states at the end. The probabilities already add up to 1, so nothing more has to be divided.', E),
      m1('er-first-missing', 'D1', '=' + R.slice(1).map((i) => `B${i}*C${i}`).join('+'), 'The first state is missing in your sum.', E),
      m1('er-last-missing', 'D1', '=' + R.slice(0, -1).map((i) => `B${i}*C${i}`).join('+'), 'The last state is missing in your sum. A bad state counts too, with its minus sign.', E),
      m1('er-midrange', 'D1', `=(C2+C${L})/2`, 'You took the middle between the first and the last return. The states are not equally likely, so each return must be multiplied by its probability.', E),
      m1('er-minus', 'D1', `=${R.slice(0, -1).map((i) => `B${i}*C${i}`).join('+')}-B${L}*C${L}`, 'You subtracted the last state. Its return already has its own sign, so all the parts are simply added.', E),
      m1('er-geometric', 'D1', `=${R.map((i) => `(1+C${i})^B${i}`).join('*')}-1`, 'You used the compound (geometric) way. The expected return is the plain weighted average of the returns.', E),
      m1('var-only-last', 'D2', `=B${L}*(C${L}-D1)^2`, 'Only the last state is in your variance. Risk means every distance from the expected return, also when the return is higher.', V),
      m1('var-only-first', 'D2', '=B2*(C2-D1)^2', 'Only the first state is in your variance. Every state lies some way from the expected return, so all of them count.', V),
      m1('var-first-missing', 'D2', '=' + R.slice(1).map((i) => `B${i}*(C${i}-D1)^2`).join('+'), 'The first state is missing in your variance. Good states count too, because risk means every distance from the expected return.', V),
      m1('var-last-missing', 'D2', '=' + R.slice(0, -1).map((i) => `B${i}*(C${i}-D1)^2`).join('+'), 'The last state is missing in your variance. Every state counts.', V),
      ...less,
      m1('var-probs-reversed', 'D2', '=' + sum((i) => `B${rev(i)}*(C${i}-D1)^2`), 'You used the probabilities in the wrong order. Each squared distance goes with the probability in its own row.', V),
      m1('var-over-n', 'D2', `=(${sum((i) => `B${i}*(C${i}-D1)^2`)})/${n}`, 'You also divided by the number of states. The probabilities already did the weighting.', V),
      m1('var-prob-squared', 'D2', '=' + sum((i) => `B${i}^2*(C${i}-D1)^2`), 'You squared the probabilities as well. Only the distance is squared.', V),
      m1('var-minus-mean', 'D2', `=${sum((i) => `B${i}*C${i}^2`)}-D1`, 'You took off the expected return itself. With this shortcut the expected return must be squared before you take it off.', V),
      m1('var-is-sd', 'D2', `=SQRT(${sum((i) => `B${i}*(C${i}-D1)^2`)})`, 'You already took the square root, so this is the standard deviation. The variance is the number before the root.', V),
      m1('var-plus-mean', 'D2', '=' + sum((i) => `B${i}*(C${i}+D1)^2`), 'You added the expected return inside the brackets. The distance is return MINUS expected return.', V),
      m1('sd-abs', 'D3', `=${abs}`, 'You took the weighted average of the distances without their sign. The standard deviation is the square root of the variance.', S),
      m1('sd-over-n', 'D3', `=SQRT(D2/${n})`, 'You divided the variance by the number of states before the root. The probabilities already did the weighting.', S),
      m1('sd-over-n1', 'D3', n > 2 ? `=SQRT(D2/${n - 1})` : '=SQRT(D2)/D1', n > 2 ? 'You divided by the number of states minus 1 before the root. That belongs to past returns; here the probabilities already did the weighting.' : 'You also divided by the expected return. The standard deviation is just the root of the variance.', S),
      m1('sd-times-100', 'D3', '=SQRT(D2)*100', 'You multiplied by 100, so the cell is 100 times too big. The spreadsheet reads the plain root as a percentage.', S),
      m1('sd-weighted-roots', 'D3', '=' + sum((i) => `SQRT(B${i}*(C${i}-D1)^2)`), 'You took the root of each part and then added them. First add all the parts, then take one root.', S),
      { alt: { ...DV, D1: `=SUM(G2:G${L})`, ...T, D2: `=SUM(J2:J${L})` }, names: { ...TN, D1: 'Expected return: the products of probability and return added up', D2: 'Variance: the last column added up' },
        lib: [
      m1('var-abs-squared', 'D2', `=(${abs})^2`, 'You averaged the distances without their sign and squared that average. Each distance must be squared FIRST, then multiplied by its probability and added.', V),
        m1('t-er-average', 'D1', `=AVERAGE(G2:G${L})`, 'You took the average of the products. The probabilities are already in them, so just add them up.', E), m1('t-var-average', 'D2', `=AVERAGE(J2:J${L})`, 'You took the average of the last column. The probabilities are already in it, so just add the parts.', V), m1('t-var-squares', 'D2', `=AVERAGE(I2:I${L})`, 'You took the plain average of the squared distances. The states are not equally likely, so each one must be multiplied by its probability.', V)] },
    ];
  },
  'two-assets': () => {
    const P = 'Market risk premium = difference in expected returns / difference in betas.', F = 'Risk-free rate = expected return of a share − its beta × market risk premium.', M = 'Expected market return = risk-free rate + market risk premium.';
    return [
      m1('mrp-sums', 'D1', '=(C2+C3)/(B2+B3)', 'You worked with the two shares together (sums or averages). The risk-free rate is then still inside the returns. When you SUBTRACT one share from the other, the risk-free rate drops out.', P),
      m1('mrp-multiply', 'D1', '=(C2-C3)*(B2-B3)', 'You multiplied the two differences. The premium is the extra return for each unit of beta, so divide.', P),
      m1('mrp-beta-product', 'D1', '=(C2-C3)/(B2*B3)', 'You divided by the product of the two betas. You need the difference between them.', P),
      m1('mrp-ratio-difference', 'D1', '=C2/B2-C3/B3', 'You divided each return by its beta and took the difference. The returns still contain the risk-free rate, so subtract first and divide after that.', P),
      m1('mrp-average-beta', 'D1', '=(C2-C3)/AVERAGE(B2,B3)', 'You divided by the average beta. The difference in returns belongs to the DIFFERENCE in betas.', P),
      m1('mrp-second-beta', 'D1', '=(C2-C3)/B3', 'You divided by the beta of the second share only. The difference in returns belongs to the difference in betas.', P),
      m1('mrp-ratio-returns', 'D1', '=(C2/C3)/(B2/B3)', 'You divided the returns by each other and the betas by each other. You need differences, so that the risk-free rate drops out.', P),
      m1('mrp-growth', 'D1', '=((1+C2)/(1+C3)-1)/(B2-B3)', 'You compared the returns with growth factors, as for a real return. The CAPM is a straight line, so use the plain difference.', P),
      m1('mrp-rounded', 'D1', '=ROUND((C2-C3)/(B2-B3),2)', 'You rounded the premium. The later steps then work with a rounded number.', P + ' Keep all decimals.'),
      m1('mrp-rounded-3', 'D1', '=ROUND((C2-C3)/(B2-B3),3)', 'You rounded the premium. The later steps then work with a rounded number.', P + ' Keep all decimals.'),
      m1('rf-reversed', 'D2', '=B2*D1-C2', 'You subtracted the wrong way round, so the rate has the wrong sign.', F),
      m1('rf-ratio-first', 'D2', '=C2/B2', 'You divided the share return by its beta. The pay for risk, beta × premium, must be SUBTRACTED from the return.', F),
      m1('rf-ratio-second', 'D2', '=C3/B3', 'You divided the share return by its beta. The pay for risk, beta × premium, must be SUBTRACTED from the return.', F),
      m1('rf-average-return', 'D2', '=AVERAGE(C2:C3)', 'You took the average of the two returns. Both shares carry risk, so the pay for risk must be taken off.', F),
      m1('rf-average-beta-only', 'D2', '=C2-AVERAGE(B2:B3)*D1', 'You used the average beta with the return of the first share. Return and beta must belong to the same share.', F),
      m1('rf-return-gap', 'D2', '=C2-C3', 'You gave the difference between the two returns. That is not the safe rate: it is the pay for the difference in risk.', F),
      m1('rf-one-minus', 'D2', '=C2*(1-B2)', 'You multiplied the return by (1 − beta). The pay for risk is beta × premium, and that is subtracted.', F),
      m1('rf-beta-minus-one', 'D2', '=C2-(B2-1)*D1', 'You took off the premium for beta minus 1. That leaves the return at a beta of 1, the market return; the safe rate has a beta of 0.', F),
      m1('rf-divided-premium', 'D2', '=C2-D1/B2', 'You divided the premium by beta. The pay for risk is beta TIMES the premium.', F),
      m1('mkt-minus-2', 'D3', '=D1-D2', 'You subtracted the risk-free rate. The premium is already without it, so it must be added.', M),
      m1('mkt-half', 'D3', '=(D2+D1)/2', 'You divided the sum by 2. The market return is the whole safe rate plus the whole premium.', M),
      m1('mkt-times-first-beta', 'D3', '=D2+D1*(B2-B3)', 'You multiplied the premium by the difference in betas. The market has a beta of 1, so the premium is added once.', M),
      m1('mkt-sum-betas', 'D3', '=D2+D1*(B2+B3)', 'You multiplied the premium by the sum of the betas. The market has a beta of 1, so the premium is added once.', M),
      m1('mkt-second-share', 'D3', '=C3', 'You used the return of the second share. The market has a beta of 1, so its return is the safe rate plus the premium.', M),
      m1('mkt-ratio-second', 'D3', '=C3/B3', 'You divided the return of a share by its beta. The share return also contains the safe rate, so that does not give the market return.', M),
      m1('mkt-first-plus-rf', 'D3', '=C2+D2', 'You added the risk-free rate to the return of the first share. It must be added to the premium.', M),
      { alt: { H1: '=C2-C3', H2: '=B2-B3', D1: '=H1/H2' }, names: { H1: 'Difference between the two expected returns', H2: 'Difference between the two betas', D1: 'Market risk premium: the difference in returns divided by the difference in betas' },
        lib: [
          m1('h-returns-reversed', 'H1', '=C3-C2', 'You subtracted the returns in the other order than the betas. Start with the same share in both differences.', 'First share minus second share, in both differences.'),
          m1('h-betas-reversed', 'H2', '=B3-B2', 'You subtracted the betas in the other order than the returns. Start with the same share in both differences.', 'First share minus second share, in both differences.'),
          m1('h-inverted', 'D1', '=H2/H1', 'Your division is upside down. The premium is return for each unit of beta, so the returns belong on top.', P),
        ] },
      { alt: { H3: '=B2*D1', D2: '=C2-H3' }, names: { H3: 'Pay for risk of the first share: its beta times the market risk premium' }, lib: [
          m1('th-other-2', 'H3', `=B3*D1`, 'You used the beta of the other share. The return and the beta must belong to the same share.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-none-2', 'H3', `=D1`, 'You did not multiply the premium by the beta. The share gets the premium once for every unit of beta.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-over-2', 'H3', `=D1/B2`, 'You divided the premium by beta. The pay for risk is beta TIMES the premium.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-return-2', 'H3', `=B2*C2`, 'You multiplied beta by the return of the share. Beta belongs to the market risk premium.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-plus-2', 'D2', `=C2+H3`, 'You added the pay for risk. The return of the share already contains it, so take it off to get the safe rate.', 'Risk-free rate = return of the share − its pay for risk.'),
          m1('th-turned-2', 'D2', `=H3-C2`, 'You subtracted the wrong way round. Start from the return of the share.', 'Risk-free rate = return of the share − its pay for risk.')] },
      { alt: { H3: '=B3*D1', D2: '=C3-H3' }, names: { H3: 'Pay for risk of the second share: its beta times the market risk premium', D2: 'Risk-free rate: the expected return of the second share minus its beta times the market risk premium' }, lib: [
          m1('th-other-3', 'H3', `=B2*D1`, 'You used the beta of the other share. The return and the beta must belong to the same share.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-none-3', 'H3', `=D1`, 'You did not multiply the premium by the beta. The share gets the premium once for every unit of beta.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-over-3', 'H3', `=D1/B3`, 'You divided the premium by beta. The pay for risk is beta TIMES the premium.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-return-3', 'H3', `=B3*C3`, 'You multiplied beta by the return of the share. Beta belongs to the market risk premium.', 'Pay for risk = beta of the share × market risk premium.'),
          m1('th-plus-3', 'D2', `=C3+H3`, 'You added the pay for risk. The return of the share already contains it, so take it off to get the safe rate.', 'Risk-free rate = return of the share − its pay for risk.'),
          m1('th-turned-3', 'D2', `=H3-C3`, 'You subtracted the wrong way round. Start from the return of the share.', 'Risk-free rate = return of the share − its pay for risk.')] },
    ];
  },
};
// ---- more mistakes (second round). They are left out of the pairs below, so that the lists stay short; `pair: 1` keeps one in ----
const m2 = (...a) => ({ ...m1(...a), solo: 1 });
const MORE2 = {
  'capm-solve': (ex, d, ref) => {
    const er = d.at(/Expected return of the share/);
    if (ref.cells.D3 === '=D1/D2') {
      const rf = d.at(/Risk-free rate/), rm = d.at(/Expected market return/), B = 'Beta = (share return − risk-free rate) / (market return − risk-free rate).';
      return [
        m2('b2-gap-plus-one', 'D3', `=1+${er}-${rm}`, 'You started at the market\'s beta of 1 and added the gap in return. A gap in percent is not a beta: beta is how many TIMES the extra return of the market the share gives.', B),
        m2('b2-gap-over-rf', 'D3', `=(${er}-${rm})/${rf}`, 'You compared the gap between share and market with the safe rate. Beta compares the share\'s extra return above the safe rate with the market\'s extra return above the safe rate.', B),
        m2('b2-plus-both', 'D3', `=(${er}+${rf})/(${rm}+${rf})`, 'You added the risk-free rate to both returns. An extra return is what is left ABOVE the safe rate, so the safe rate is taken off.', B),
        m2('b2-growth-ratio', 'D3', `=(1+${er})/(1+${rm})`, 'You divided growth factors (1 + return), as you do when you take out inflation. Beta divides the two extra returns above the safe rate, without the 1.', B),
        m2('b2-average-below', 'D3', `=(${er}-${rf})/((${rm}+${rf})/2)`, 'You divided by the average of the market return and the safe rate. The extra return of the share must be compared with the DIFFERENCE between those two.', B),
        m2('b2-market-over-share', 'D3', `=${rm}/${er}`, 'You divided the market return by the share return. Beta has the share on top, and both returns must first lose the safe rate.', B),
        m2('b2-only-top-over-100', 'D3', `=(${er}-${rf})/(${rm}-${rf})/100`, 'You divided by 100 at the end. Beta is a plain number, not a percentage: percent divided by percent already leaves a plain number.', B),
        m2('b2-half', 'D3', `=(${er}-${rf})/(${rm}-${rf})/2`, 'You divided by 2 as if you wanted an average. Beta is one extra return divided by the other, with nothing more to divide.', B),
      ];
    }
    const b = d.at(/Beta/);
    if (d.has(/Risk-free rate/)) {
      const rf = d.at(/Risk-free rate/), P = 'Market risk premium = (share return − risk-free rate) / beta.', M = 'Expected market return = risk-free rate + market risk premium.', H = 'Write both returns as percentages (12% is 0.12), then: (share return − risk-free rate) / beta.';
      const E = `(${+(parseFloat(d.raw[er]) * (/%/.test(d.raw[er]) ? 1 : 100)).toFixed(8)})`; // the share return typed as a whole number
      const own = [
        m2('p2-mixed-units', 'D1', `=(${er}*100-${rf})/${b}/100`, 'You mixed two ways of writing a percentage: the share return stands there as a whole number, but the risk-free rate as a real percentage (a small decimal). So almost nothing was taken off, and dividing by 100 afterwards does not repair that.', H),
        m2('p2-share-whole', 'D1', `=(${er}*100-${rf})/${b}`, 'You wrote the share return as a whole number, without the % sign, while the risk-free rate is a real percentage. The two do not fit together, so the premium comes out far too big.', H),
        m2('p2-rf-whole', 'D1', `=(${er}-${rf}*100)/${b}`, 'You wrote the risk-free rate as a whole number, without the % sign, while the share return is a real percentage. So a far too large number is taken off.', H),
        m2('p2-one-plus-beta', 'D1', `=(${er}-${rf})/(1+${b})`, 'You divided by 1 + beta. The CAPM multiplies the premium by beta alone, so only beta is divided away.', P),
        m2('p2-growth', 'D1', `=((1+${er})/(1+${rf})-1)/${b}`, 'You took the safe rate out by dividing growth factors, as you do with inflation. In the CAPM the safe rate is simply subtracted.', P),
        m2('p2-rf-off-twice', 'D1', `=(${er}-${rf})/${b}-${rf}`, 'You took the risk-free rate off twice: before dividing by beta and once more after it. After the first time you already have the premium.', P),
        { ...m2('p2-rounded', 'D1', `=ROUND((${er}-${rf})/${b},2)`, 'You rounded the premium to whole percent. The market return is built on it, so the rounding moves the answer.', 'Keep all decimals in this step and round only the final answer.'), pair: 1 },
        m2('p2-average', 'D1', `=(${er}+${rf})/2/${b}`, 'You took the average of the share return and the safe rate. Beta belongs to the share\'s EXTRA return, which is the difference between the two.', P),
        { ...m2('m2-rf-times-beta', 'D2', `=${b}*${rf}+D1`, 'You multiplied the risk-free rate by beta. The safe rate has nothing to do with risk, so it is added as it is. The market itself has a beta of 1.', M), pair: 1 },
        m2('m2-all-times-beta', 'D2', `=${b}*(${rf}+D1)`, 'You multiplied the market return by beta at the end. Beta belongs to the share; the market itself has a beta of 1.', M),
        m2('m2-all-over-beta', 'D2', `=(${rf}+D1)/${b}`, 'You divided by beta once more at the end. Beta was already taken out when you found the premium.', M),
        m2('m2-half', 'D2', `=(${rf}+D1)/2`, 'You took the average of the safe rate and the premium. The market pays the whole safe rate PLUS the whole premium.', M),
        m2('m2-average-share', 'D2', `=(${er}+${rf})/2`, 'You took the middle between the share return and the safe rate. How far the market lies above the safe rate depends on beta, not on the middle.', M),
      ];
      return [...own, ...own.filter((e) => /mixed-units|share-whole/.test(e.id)).map((e) => ({ ...e, id: e.id + '-typed', wrong: e.wrong.replace(`${er}*100`, E) }))];
    }
    const rm = d.at(/Expected market return/), R = 'Risk-free rate = (share return − beta × market return) / (1 − beta).';
    return [
      m2('r2-gap-over-omb', 'D4', `=(${er}-${rm})/(1-${b})`, 'You left beta out on top. What you get is minus the market risk premium, not the safe rate. The market return must be multiplied by beta before you subtract it.', R),
      m2('r2-mirror', 'D4', `=${rm}-(${er}-${rm})`, 'You took the gap between share and market off the market return. That would only be right for a beta of 2; how big the step down to the safe rate is depends on beta.', R),
      m2('r2-average', 'D4', `=(${er}+${rm})/2`, 'You took the average of the share return and the market return. Both contain pay for risk, so their average cannot be the safe rate.', R),
      m2('r2-share-over-omb', 'D4', `=${er}/(1-${b})`, 'You divided the whole share return by (1 − beta). First take off beta × market return, the part that comes from the market.', R),
      m2('r2-market-times-omb', 'D4', `=${rm}*(1-${b})`, 'You used only the market return and beta. The return of the share must be in the formula too.', R),
      m2('r2-market-over-beta', 'D4', `=${rm}-${er}*${b}`, 'You multiplied the SHARE return by beta. In the CAPM beta multiplies the market part.', R),
      m2('r2-rm-whole', 'D4', `=(${er}-${b}*${rm}*100)/(1-${b})`, 'You wrote the market return as a whole number, without the % sign, while the share return is a real percentage. The two do not fit together.', R),
    ];
  },
  'capm': (ex, d) => {
    const rf = d.at(/Risk-free/), rm = d.at(/Market return/), fA = d.at(/^A:/), bA = d.at(/^A:/, 'C'), fB = d.at(/^B:/), bB = d.at(/^B:/, 'C');
    const C = 'Required return = risk-free rate + beta × (market return − risk-free rate).', G = 'Forecast return − required return, for each share.', P = 'Market risk premium = market return − risk-free rate.';
    const req = (id, f, why) => [m2(id, 'D2', { D2: f(bA, fA), D3: f(bB, fB) }, why, C), m2(id + '-b', 'D3', { D3: f(bB, fB) }, why, C)];
    const gp = (id, f, why) => [m2(id, 'D4', { D4: f(fA, 'D2', bA), D5: f(fB, 'D3', bB) }, why, G), m2(id + '-b', 'D5', { D5: f(fB, 'D3', bB) }, why, G)];
    return [
      ...req('q2-own-forecast', (b, f) => `=${rf}+${b}*(${f}-${rf})`, 'You used the share\'s own forecast return as if it were the market return. The premium in the CAPM is the extra return of the whole MARKET, the same for every share. The forecast is only what the analyst believes; you compare with it at the end.'),
      ...req('q2-own-forecast-no-rf', (b, f) => `=${b}*(${f}-${rf})`, 'You used the share\'s own forecast return instead of the market return, and the risk-free rate is not added. The CAPM works with the extra return of the whole market and adds the safe rate.'),
      ...req('q2-starts-forecast', (b, f) => `=${f}+${b}*D1`, 'You started from the forecast return. The forecast is what the analyst believes; the CAPM starts from the safe rate and adds pay for risk.'),
      ...req('q2-market-minus-forecast', (b, f) => `=${rf}+${b}*(${rm}-${f})`, 'You took the forecast return off the market return. The market risk premium is the market return minus the SAFE rate.'),
      ...req('q2-average-forecast', (b, f) => `=(${f}+${rf}+${b}*D1)/2`, 'You took the average of the forecast and the required return. The required return comes from the CAPM alone; the forecast is compared with it afterwards.'),
      ...req('q2-over-beta', (b) => `=(${rf}+${b}*D1)/${b}`, 'You divided the result by beta again. The required return is the full sum; beta is used only once, on the premium.'),
      ...req('q2-average-of-rates', (b) => `=${b}*(${rf}+${rm})/2`, 'You multiplied beta by the average of the safe rate and the market return. Beta belongs to the DIFFERENCE between them, and the safe rate is added on its own.'),
      ...req('q2-rounded', (b) => `=ROUND(${rf}+${b}*D1,2)`, 'You rounded the required return to whole percent. The difference to the forecast is small, so this rounding changes it a lot. Keep all decimals.'),
      ...gp('g2-no-rf', (f, r, b) => `=${f}-${b}*D1`, 'You only took the pay for risk, beta × premium, off the forecast. The required return also contains the safe rate.'),
      ...gp('g2-average', (f, r) => `=(${f}-${r})/2`, 'You divided the difference by 2 as if you wanted an average. The question wants the plain difference.'),
      ...gp('g2-times', (f, r) => `=${f}*${r}`, 'You multiplied the two returns. The question asks how far the forecast lies above the required return, which is a difference.'),
      m2('g2-from-average', 'D4', { D4: `=${fA}-(D2+D3)/2`, D5: `=${fB}-(D2+D3)/2` }, 'You compared the forecast with the average required return of the two shares. Each share has its own risk, so it is compared with its own required return.', G),
      m2('p2-average-required', 'D1', `=(${fA}+${fB})/2-${rf}`, 'You used the average forecast of the two shares as the market return. The market portfolio is all shares together, and its return is given in the question.', P),
      m2('p2-market-minus-forecasts', 'D1', `=${rm}-(${fA}+${fB})/2`, 'You compared the market with the two shares. The premium compares the market with the SAFE rate.', P),
      m2('p2-relative-rf', 'D1', `=${rm}*(1-${rf})`, 'You took the safe rate off as a percentage OF the market return. The premium is a plain difference between the two rates.', P),
      m2('p2-times-average-beta', 'D1', `=(${rm}-${rf})*(${bA}+${bB})/2`, 'You multiplied the premium by the average beta. The market premium belongs to a beta of 1; the betas are used in the next step.', P),
    ];
  },
  'geometric': (ex, d) => {
    const inv = d.at(/Invested/), a = []; for (let i = 1; d.has(new RegExp('^Return year ' + i + '$')); i++) a.push(d.at(new RegExp('^Return year ' + i + '$')));
    const k = a.length, rng = `${a[0]}:${a[k - 1]}`, F = 'Geometric average = (total growth factor)^(1 / number of years) − 1.', V = 'Value today = amount invested × all the growth factors (1 + return).', A = 'Use =AVERAGE of the yearly returns.';
    const cum = {}, nm = {}; a.forEach((c, i) => { cum['K' + (i + 1)] = `=${i ? 'K' + i : inv}*(1+${c})`; nm['K' + (i + 1)] = `Value after year ${i + 1}: the value one year earlier times (1 plus the return of that year)`; });
    const S = 'Your table stops one year too early: it holds the start amount and one row less than there are returns, so the return of the last year is never used. The start amount belongs to year 0, before any growth.', SF = 'Add one more row: the last value × (1 + return of the last year).';
    return [
      m2('g2-first-last-average', 'D3', `=(${a[0]}+${a[k - 1]})/2`, 'You used only the first and the last year and took their plain average. Every year made the money grow, and a geometric average multiplies the growth factors (1 + return) and takes a root.', F),
      m2('g2-median', 'D3', `=MEDIAN(${rng})`, 'You used the median, the value in the middle. The geometric average is the one steady yearly rate that gives the same total growth, so all the years must be multiplied together.', F),
      m2('g2-returns-as-values', 'D3', `=(${a[k - 1]}/${a[0]})^(1/${k - 1})-1`, 'You treated the returns as if they were prices and worked out how fast the return itself changed from the first to the last year. The money grows by each year\'s return, so multiply the factors (1 + return).', F),
      m2('g2-ln-total', 'D3', '=LN(D2)', 'You took the logarithm of the total growth. That is not a yearly rate: the total growth of all the years needs a root, then minus 1.', F),
      m2('g2-arith-over-years', 'D3', `=D1/${k}`, 'You divided the average by the number of years once more. The average return is already a rate per year.', F),
      m2('g2-harmonic', 'D3', `=${k}/(${a.map((c) => `1/(1+${c})`).join('+')})-1`, 'You averaged the upside-down growth factors (a harmonic average). The geometric average multiplies the growth factors and takes the root.', F),
      m2('g2-sd-off', 'D3', `=D1-STDEV(${rng})`, 'You took the standard deviation off the plain average. The geometric average is lower than the plain one, but it is found from the total growth, not from the spread.', F),
      m2('a2-over-years-plus', 'D1', `=SUM(${rng})/${k + 1}`, 'You divided by one more than the number of years. There are as many numbers to average as there are yearly returns.', A),
      m2('a2-midrange', 'D1', `=(MAX(${rng})+MIN(${rng}))/2`, 'You took the middle between the best and the worst year. The average uses every year.', A),
      m2('v2-times-years', 'D4', `=${inv}*(1+D3)*${k}`, 'You multiplied by the number of years. The money grows by the factor (1 + rate) once in EACH year, so the number of years is a power.', V),
      m2('v2-one-plus-factor', 'D4', `=${inv}*(1+D2)`, 'You added 1 to the total growth factor. The factor already contains the money you put in, so it would be counted twice.', V),
      m2('v2-one-arith', 'D4', `=${inv}*(1+D1)`, 'You let the money grow for only one average year. It was invested for all the years, and each one has its own factor.', V),
      m2('v2-exp', 'D4', `=${inv}*EXP(SUM(${rng}))`, 'You used EXP, which is for growth that is added every moment. These are yearly returns, so multiply by (1 + return) once for every year.', V),
      m2('v2-sum-factors', 'D4', `=${inv}*(${a.map((c) => `(1+${c})`).join('+')})`, 'You ADDED the growth factors of the years. Each year grows on top of the year before, so they must be multiplied.', V),
      m2('v2-average-years', 'D4', `=${inv}*(1+D1*${k})/${k}`, 'You divided the result by the number of years. The value today is all the money there is, not an amount per year.', V),
      // a table year by year that starts with the amount invested in "year 1"
      { alt: { ...cum, D4: `=K${k}`, D3: `=(D4/${inv})^(1/${k})-1` }, names: { ...nm, D4: 'Value today: the value after the last year', D3: 'Geometric average: the value today divided by the amount invested, to the power one over the number of years, minus 1' }, few: 1,
        lib: [
          m2('t2-one-year-short', 'D4', `=K${k - 1}`, S, SF),
          m2('t2-upside', 'D3', `=(${inv}/D4)^(1/${k})-1`, 'You put the start amount on top. Growth is the value today divided by the amount invested.', F),
        ] },
    ];
  },
  'holding-return': (ex, d) => {
    const N = d.at(/^Shares/), P0 = d.at(/Purchase price/), D = d.at(/Dividend per share/), P1 = d.at(/Price today/);
    const Y = 'Dividend yield = dividend per share / purchase price.', C = 'Capital-gains yield = (price today − purchase price) / purchase price.', T = 'Total return = dividend yield + capital-gains yield.', G = 'Gain in money = number of shares × (price today − purchase price + dividend per share).';
    return [
      m2('y2-cost-plus-dividend', 'D1', `=${D}/(${P0}+${D})`, 'You added the dividend to the price below the line. A yield is measured on the money you paid at the start, and you did not pay the dividend: you received it.', Y),
      m2('y2-cost-minus-dividend', 'D1', `=${D}/(${P0}-${D})`, 'You took the dividend off the purchase price. The dividend came later; you paid the full price at the start.', Y),
      m2('y2-monthly', 'D1', `=${D}/${P0}/12`, 'You divided by 12, as if you wanted a return per month. The question wants the dividend for the whole time you held the share.', Y),
      m2('y2-half', 'D1', `=${D}/2/${P0}`, 'You halved the dividend. The question gives the full dividend you received for each share.', Y),
      m2('c2-by-shares', 'D2', `=(${P1}-${P0})/${N}`, 'You divided the price change by the number of shares. The price change is already for ONE share; divide it by what you paid for that share.', C),
      m2('c2-by-dividend', 'D2', `=(${P1}-${P0})/${D}`, 'You divided the price change by the dividend. A yield always compares with the money you paid, the purchase price.', C),
      m2('c2-ln', 'D2', `=LN(${P1}/${P0})`, 'You used LN (a logarithm). That gives a rate for growth that is added every moment. The question wants the plain change as a part of the purchase price.', C),
      m2('c2-by-cost-plus-div', 'D2', `=(${P1}-${P0})/(${P0}+${D})`, 'You added the dividend to the price below the line. The change is measured on what you paid, the purchase price alone.', C),
      m2('c2-times-100', 'D2', `=(${P1}-${P0})/${P0}*100`, 'You multiplied by 100, so the cell is 100 times too big. The spreadsheet reads the plain division as a percentage.', C),
      m2('c2-old-over-new', 'D2', `=${P0}/${P1}`, 'You divided the old price by the new one and did not subtract. A capital gain is the CHANGE in price as a part of the old price.', C),
      m2('t2-dividend-once', 'D3', `=(${N}*(${P1}-${P0})+${D})/(${N}*${P0})`, 'You counted the dividend of only one share, but the price gain and the cost of all your shares. Every share paid the dividend.', T),
      m2('t2-all-dividends', 'D3', `=(${P1}-${P0}+${N}*${D})/${P0}`, 'You mixed the dividends of all the shares with the price of one share. Use one share everywhere.', T),
      m2('t2-ratio', 'D3', '=D2/D1', 'You divided one yield by the other. The two are both parts of your return, so they are added.', T),
      m2('t2-price-over-net', 'D3', `=${P1}/(${P0}-${D})-1`, 'You took the dividend off the price you paid. The dividend is part of what you GOT, so it belongs on top, together with the price today.', T),
      m2('t2-ln', 'D3', `=LN((${P1}+${D})/${P0})`, 'You used LN (a logarithm). That gives a rate for growth that is added every moment. The question wants the plain total return.', T),
      m2('m2-yield-only', 'D4', `=${N}*D3*100`, 'You multiplied the number of shares by the return in percent. A percentage only becomes money when you multiply it by the money you paid.', G),
      m2('m2-div-total-off', 'D4', `=${N}*(${P1}-${P0})-${N}*${D}/2`, 'You did not add the full dividends. You received them on every share, so they are part of your gain.', G),
      m2('m2-price-plus', 'D4', `=${N}*(${P1}+${P0}+${D})`, 'You added the purchase price. That is money you paid out, so it must be taken off.', G),
    ];
  },
  'mean-sd': (ex, d) => {
    const a = ex.data.map((_, i) => 'B' + (i + 1)), k = a.length, rng = `B1:B${k}`, sq = (f) => a.map(f).join('+');
    const V = 'Variance = (sum of the squared distances from the average) / (number of years − 1).', S = 'Standard deviation = square root of the variance.', M = 'Average = sum of the returns / number of years.';
    return [
      m2('m2-average-change', 'D1', `=(${a[k - 1]}-${a[0]})/${k - 1}`, 'You worked out how much the return changed per year from the first to the last year. The average return adds up the returns themselves.', M),
      m2('m2-raw-root', 'D1', `=(${a.map((c) => `ABS(${c})`).join('*')})^(1/${k})`, 'You multiplied the returns and took a root. The average return here is the plain one: add them up and divide by the number of years.', M),
      m2('m2-latest', 'D1', `=${a[k - 1]}`, 'You used only the latest return. The average uses every year.', M),
      m2('m2-weighted-late', 'D1', `=(${a.map((c, i) => `${i + 1}*${c}`).join('+')})/${k * (k + 1) / 2}`, 'You gave later years more weight than earlier ones. In a plain average every year counts the same.', M),
      m2('v2-from-median', 'D3', `=(${sq((c) => `(${c}-MEDIAN(${rng}))^2`)})/${k - 1}`, 'You measured the distances from the median, the value in the middle. The variance measures them from the average.', V),
      m2('v2-over-n-squared', 'D3', `=D2/${k * k}`, 'You divided by the number of years twice. The sum of squared distances is divided once, by the number of years minus 1.', V),
      m2('v2-over-root', 'D3', `=D2/SQRT(${k})`, 'You divided by the square root of the number of years. The variance divides by the number of years minus 1; the root comes only in the standard deviation.', V),
      m2('v2-sum-squared-again', 'D3', `=D2^2/${k - 1}`, 'You squared the sum once more. Each distance was already squared on its own before you added them.', V),
      m2('v2-mean-squared', 'D3', '=D1^2', 'You squared the average return. The variance is about how far the yearly returns lie AWAY from the average.', V),
      m2('v2-squares-minus-mean', 'D3', `=(${sq((c) => `${c}^2`)})/${k}-D1`, 'You used the shortcut "average of the squares minus the average", but the average must be squared too. For past returns you also divide by the number of years minus 1.', V),
      m2('v2-range-squared', 'D3', `=(MAX(${rng})-MIN(${rng}))^2`, 'You squared the gap between the best and the worst year. The variance uses the distance of EVERY year from the average.', V),
      m2('v2-rounded', 'D3', `=ROUND(D2/${k - 1},2)`, 'You rounded the variance to two decimals. A variance is a small number, so almost nothing is left of it.', V + ' Keep all decimals.'),
      m2('s2-yearly-from-monthly', 'D4', '=SQRT(D3*12)', 'You multiplied by 12, as if the returns were monthly. They are yearly returns, so nothing has to be turned into a year.', S),
      m2('s2-times-root-n', 'D4', `=SQRT(D3)*SQRT(${k})`, 'You multiplied by the root of the number of years. That is for the risk of the whole period; the question wants the standard deviation of ONE year.', S),
      m2('s2-kth-root', 'D4', `=D3^(1/${k})`, 'You took the root for the number of years, as for a geometric average. The standard deviation is always the SQUARE root of the variance.', S),
      m2('s2-max-distance', 'D4', `=MAX(${rng})-D1`, 'You used the distance of the best year from the average. The standard deviation uses the distances of all years.', S),
      m2('s2-half-range', 'D4', `=(MAX(${rng})-MIN(${rng}))/2`, 'You took half of the gap between the best and the worst year. The standard deviation uses the distances of all years.', S),
      m2('s2-with-mean', 'D4', '=D1+SQRT(D3)', 'You added the average return. The standard deviation says how far the returns spread around the average, not where they end up.', S),
      m2('s2-hundred', 'D4', '=SQRT(D3)*100', 'You multiplied by 100, so the cell is 100 times too big. The spreadsheet reads the plain root as a percentage.', S),
    ];
  },
  'mix-riskfree': (ex, d) => {
    const er = d.at(/Expected return/), b = d.at(/Beta of the share/), rf = d.at(/Risk-free/), tb = d.at(/Target portfolio beta/);
    const W = 'Weight in the share = target beta / beta of the share.', R = 'Portfolio return = weight × share return + (1 − weight) × risk-free rate.', S = 'Slope = (share return − risk-free rate) / beta of the share.';
    return [
      m2('w2-gap-as-safe', 'D1', `=1-(${b}-${tb})`, 'You read the gap between the two betas as the percentage of money for the safe part. A gap in beta is not a share of the money: how much the beta falls depends on how high the share\'s own beta is.', W),
      m2('w2-one-plus-beta', 'D1', `=${tb}/(1+${b})`, 'You divided by 1 + beta, as with a debt-equity ratio. Beta is not a ratio of two amounts of money: the weight times the share\'s beta must give the target beta.', W),
      m2('w2-one-over', 'D1', `=1/${b}`, 'This weight gives a portfolio beta of 1, the beta of the market. The question wants the target beta, so that must stand on top.', W),
      m2('w2-minus-rf', 'D1', `=(${tb}-${rf})/${b}`, 'You took the risk-free rate off the target beta. A beta is not a return, so the safe rate plays no part in the weight.', W),
      m2('w2-return-weight', 'D1', `=${er}/(${er}+${rf})`, 'You made the weight from the two returns. The question fixes the BETA of the portfolio, so the weight comes from the betas.', W),
      m2('r2-safe-gets-beta', 'D2', `=D1*${er}+(1-D1)*${tb}`, 'You multiplied the safe part by the target beta. The safe part earns a return: the risk-free rate.', R),
      m2('r2-share-minus-gap', 'D2', `=${er}-(${b}-${tb})*(${er}-${rf})`, 'You lowered the return by the gap in beta times the share\'s whole extra return. That extra return belongs to the share\'s full beta, so divide it by that beta first.', R),
      m2('r2-share-less-safe', 'D2', `=${er}-(1-D1)*${rf}`, 'You kept the whole share return and took the safe part off. Only a part of your money is in the share, and the safe part ADDS its own return.', R),
      m2('r2-beta-times-rf', 'D2', `=D1*${er}+(1-D1)*${rf}*${b}`, 'You multiplied the safe return by beta. The risk-free investment has a beta of 0 and simply earns the risk-free rate.', R),
      m2('r2-growth', 'D2', `=(1+${er})^D1*(1+${rf})^(1-D1)-1`, 'You used powers of growth factors, as over several years. The two parts earn their returns side by side in the same year, so use a plain weighted average.', R),
      m2('s2-portfolio-extra', 'D3', `=D1*${er}+(1-D1)*${rf}-${rf}`, 'You gave the extra return of the portfolio. The slope is the extra return for ONE unit of beta, so it must still be divided by the portfolio\'s beta.', S),
      m2('s2-portfolio-over-share-beta', 'D3', `=(D1*${er}+(1-D1)*${rf})/${b}`, 'You divided the portfolio return by the beta of the share. Return and beta must belong to the same investment, and the safe rate must be taken off first.', S),
      m2('s2-one-plus-beta', 'D3', `=(${er}-${rf})/(1+${b})`, 'You divided by 1 + beta. The line runs from beta 0 to the beta of the share, so divide by that beta alone.', S),
      m2('s2-rf-times-beta', 'D3', `=${er}-${b}*${rf}`, 'You took beta times the safe rate off. The safe rate is taken off once, and then you divide by beta.', S),
      m2('s2-growth', 'D3', `=((1+${er})/(1+${rf})-1)/${b}`, 'You took the safe rate out by dividing growth factors, as with inflation. The security market line is a straight line, so use a plain difference.', S),
    ];
  },
  'portfolio-beta': (ex, d) => {
    const rf = d.at(/Risk-free rate/), p = d.at(/Market risk premium/), B = 'Portfolio beta = each weight × its beta, added up (Treasury bills have beta 0).', R = 'Expected return = risk-free rate + portfolio beta × market risk premium.', s = 'D2*C2+D3*C3+D4*C4';
    return [
      m2('b2-median', 'D6', '=MEDIAN(C2:C4)', 'You used the middle beta. The portfolio beta depends on how much money is in each investment.', B),
      m2('b2-scaled-twice', 'D6', `=(${s})*(1-D5)`, 'You multiplied by the part of the money in shares at the end. The weights are already parts of the whole portfolio, so the Treasury bills are counted already.', B),
      m2('b2-minus-tbill', 'D6', `=${s}-D5`, 'You took the weight of the Treasury bills off. Their beta is 0, so they add nothing and take nothing away.', B),
      m2('b2-other-weights', 'D6', '=(1-D2)*C2+(1-D3)*C3+(1-D4)*C4', 'You multiplied each beta by the part of the money that is NOT in that share. Each beta goes with its own weight.', B),
      m2('b2-average-times-share', 'D6', '=AVERAGE(C2:C4)*(1-D5)', 'You took the plain average of the betas and scaled it for the Treasury bills. The shares do not hold equal amounts, so each beta needs its own weight.', B),
      m2('b2-divide-weight', 'D6', '=C2/D2+C3/D3+C4/D4', 'You divided each beta by its weight. A weighted average multiplies each value by its weight.', B),
      m2('b2-product', 'D6', '=C2*C3*C4', 'You multiplied the betas with each other. A portfolio beta is an average, so each beta is multiplied by its weight and the parts are added.', B),
      m2('b2-rounded', 'D6', `=ROUND(${s},1)`, 'You rounded the portfolio beta to one decimal. The expected return is built on it, so keep all decimals.', B),
      m2('r2-rf-only-bills', 'D7', `=D5*${rf}+D6*${p}`, 'You counted the risk-free rate only for the money in Treasury bills. In the CAPM the shares earn the safe rate too, plus their pay for risk, so the whole portfolio gets it.', R),
      m2('r2-beta-minus-one', 'D7', `=${rf}+(D6-1)*${p}`, 'You used beta minus 1. The CAPM multiplies the premium by the whole beta.', R),
      m2('r2-sum-betas', 'D7', `=${rf}+SUM(C2:C4)*${p}`, 'You used the sum of the betas. Use the weighted average, the portfolio beta from the step before.', R),
      m2('r2-everything-added', 'D7', `=${rf}+D6+${p}`, 'You added beta. Beta says how many TIMES the premium counts, so it must be multiplied.', R),
      m2('r2-half', 'D7', `=(${rf}+D6*${p})/2`, 'You divided by 2 as for an average. The safe rate and the pay for risk are both earned in full.', R),
      m2('r2-premium-whole', 'D7', `=${rf}+D6*${p}*100`, 'You wrote the premium as a whole number, without the % sign, while the risk-free rate is a real percentage. The two do not fit together.', R),
      m2('r2-factor', 'D7', `=1+${rf}+D6*${p}`, 'You added 1. The expected return is the rate itself, not a growth factor.', R),
    ];
  },
  'portfolio-scenario': (ex, d) => {
    const wr = +d.at(/Weights/, 'C').slice(1), R = []; for (let r = 2; r < wr; r++) R.push(r);
    const n = R.length, sh = ['C', 'D', 'E'], sum = (f) => R.map(f).join('+'), first = `F${R[0]}`, L = R[n - 1], all = (f) => Object.fromEntries(R.map((r) => [`F${r}`, f(r)])), fr = `F${R[0]}:F${L}`, block = `C${R[0]}:E${L}`;
    const F = 'In each state: weight of A × return of A + weight of B × return of B + weight of C × return of C.', E = 'Expected portfolio return = probability × portfolio return of each state, added up.', V = 'Variance = probability × (portfolio return − expected return) squared, for each state, added up.', S = 'Standard deviation = square root of the variance.';
    return [
      m2('p2-biggest', first, all((r) => `=MAX(C${r}:E${r})`), 'You took the best share return of the state. The portfolio holds all three shares, so each return counts by its weight.', F),
      m2('p2-growth', first, all((r) => `=(1+C${r})*(1+D${r})*(1+E${r})-1`), 'You multiplied growth factors, as over several years. The three shares are held at the same time, side by side, so their returns are weighted and added.', F),
      m2('p2-divide-weight', first, all((r) => '=' + sh.map((c) => `${c}${r}/${c}${wr}`).join('+')), 'You divided each return by its weight. A weighted average multiplies each return by its weight.', F),
      m2('p2-no-b', first, all((r) => `=C${wr}*C${r}+E${wr}*E${r}`), 'Share B is missing in your sum. It is part of the portfolio too.', F),
      m2('p2-weights-on-top', first, all((r) => '=' + sh.map((c) => `(${c}${r}+${c}${wr})`).join('+')), 'You added the weights to the returns. A weight says how large a part of the money is in the share, so it is multiplied.', F),
      m2('e2-all-average', 'G2', `=AVERAGE(${block})`, 'You took the plain average of all the returns in the table. Neither the money in each share nor the chance of each state is counted that way.', E),
      m2('e2-best', 'G2', `=MAX(${fr})`, 'You used the best state. The expected return counts all states, each one as much as its probability.', E),
      m2('e2-growth', 'G2', `=${R.map((r) => `(1+F${r})^B${r}`).join('*')}-1`, 'You used the compound (geometric) way. Only ONE of the states will happen, so the returns do not build on each other: use the plain weighted average.', E),
      m2('v2-from-plain-average', 'G3', '=' + sum((r) => `B${r}*(F${r}-AVERAGE(${fr}))^2`), 'You measured the distances from the plain average of the states. They must be measured from the expected return, which counts the probabilities.', V),
      m2('v2-mean-squared', 'G3', '=G2^2', 'You squared the expected return. The variance is about how far each state lies AWAY from it.', V),
      m2('v2-all-returns', 'G3', `=VAR(${block})`, 'You used VAR on all the share returns in the table. It ignores the weights and the probabilities; the variance must come from the returns of the whole portfolio.', V),
      m2('v2-weighted-returns', 'G3', '=' + sum((r) => `(B${r}*F${r}-G2/${n})^2`), 'You worked with the returns after they were multiplied by the probability. Take the distance of the plain portfolio return first, square it, and only then multiply by the probability.', V),
      m2('s2-all-returns', 'G4', `=STDEV(${block})`, 'You used STDEV on all the share returns in the table. It ignores the weights and the probabilities. First find the portfolio return in each state, then its spread.', S),
      m2('s2-per-return', 'G4', '=SQRT(G3)/G2', 'You divided the risk by the expected return. The question wants the standard deviation itself, the root of the variance.', S),
      m2('s2-half-range', 'G4', `=(MAX(${fr})-MIN(${fr}))/2`, 'You took half of the gap between the best and the worst state. The standard deviation uses the distance of every state and its probability.', S),
      m2('s2-worst', 'G4', `=G2-MIN(${fr})`, 'You used the distance to the worst state. The standard deviation uses the distance of every state and its probability.', S),
      m2('s2-plus-mean', 'G4', '=SQRT(G3)+G2', 'You added the expected return. The standard deviation says how far the returns spread, not where they end up.', S),
      m2('s2-hundred', 'G4', '=SQRT(G3)*100', 'You multiplied by 100, so the cell is 100 times too big. The spreadsheet reads the plain root as a percentage.', S),
      ...(n === 4 ? [] : [m2('s2-kth-root', 'G4', `=G3^(1/${n})`, 'You took the root for the number of states. The standard deviation is always the SQUARE root of the variance.', S)]),
    ];
  },
  'real-premium': (ex, d) => {
    const a = ex.data.map((r, i) => [String(r[0]), i + 1]).filter(([l]) => /^Return year \d+$/.test(l)).map(([, i]) => 'B' + i), k = a.length, rng = `${a[0]}:${a[k - 1]}`, inf = d.at(/Inflation/), tb = d.at(/Treasury bill/);
    const N = 'Average nominal return = AVERAGE of the yearly returns.', R = 'Real return = (1 + nominal return) / (1 + inflation) − 1.', P = 'Risk premium = nominal share return − Treasury bill return.';
    const pr = Object.fromEntries(a.map((c, i) => ['K' + (i + 1), `=${c}-${tb}`])), kk = a.map((_, i) => 'K' + (i + 1));
    return [
      m2('n2-years-plus-1', 'D1', `=SUM(${rng})/${k + 1}`, 'You divided by one more than the number of years. There are as many numbers to average as there are yearly returns.', N),
      m2('n2-divided-all-rows', 'D1', `=SUM(${rng})/${k + 2}`, 'You divided by the number of all the rows in the table. Only the yearly returns are averaged, so divide by the number of years.', N),
      m2('n2-factor', 'D1', `=1+AVERAGE(${rng})`, 'You added 1. The average return is the rate itself, not a growth factor.', N),
      m2('r2-both-off', 'D2', `=D1-${inf}-${tb}`, 'You took off both inflation and the Treasury bill return. The real return only takes out rising prices, and it does so by dividing growth factors.', R),
      m2('r2-times-factor', 'D2', `=D1*(1+${inf})`, 'You multiplied the return by (1 + inflation). Rising prices make your money worth LESS, so inflation must be taken out.', R),
      m2('r2-over-nominal', 'D2', `=(D1-${inf})/(1+D1)`, 'You divided by (1 + nominal return). The gain is measured in the prices of the year, so divide by (1 + inflation).', R),
      m2('r2-sum-total', 'D2', `=(1+SUM(${rng}))/(1+${inf})^${k}-1`, 'You compared the returns of all the years together with the inflation of all the years. The question wants the average for ONE year.', R),
      m2('r2-sum-one-year', 'D2', `=(1+SUM(${rng}))/(1+${inf})-1`, 'You used the sum of all the yearly returns with one year of inflation. Use the average return of one year.', R),
      m2('r2-relative', 'D2', `=(D1-${inf})/${inf}`, 'You divided by the inflation rate. That says how many times larger the gap is than inflation, not what your money can buy more.', R),
      m2('r2-per-year-again', 'D2', `=((1+D1)/(1+${inf})-1)/${k}`, 'You divided by the number of years at the end. The average return and the inflation rate are already per year.', R),
      m2('r2-minus-brackets', 'D2', `=(1+D1)/(1-${inf})-1`, 'You divided by (1 − inflation). Prices grew, so their growth factor is 1 PLUS inflation.', R),
      m2('r2-last-year', 'D2', `=(1+${a[k - 1]})/(1+${inf})-1`, 'You used only the return of the last year. The average real return counts all the years.', R),
      m2('p2-ratio', 'D3', `=D1/${tb}`, 'You divided the share return by the Treasury bill return. The premium is what is left when the safe return is taken off, so subtract.', P),
      m2('p2-per-year', 'D3', `=(D1-${tb})/${k}`, 'You divided by the number of years. Both returns are already averages per year.', P),
      m2('p2-sum', 'D3', `=SUM(${rng})-${tb}`, 'You used the sum of the yearly returns. The Treasury bill return is per year, so compare it with the average return per year.', P),
      m2('p2-plus-inflation', 'D3', `=D1-${tb}+${inf}`, 'You added inflation. The premium compares two nominal returns, and inflation plays no part in it.', P),
      m2('p2-average-three', 'D3', `=(D1-${tb})/2`, 'You divided the difference by 2, as for an average of two numbers. The premium is the whole difference.', P),
      { alt: { ...pr, D3: `=AVERAGE(K1:K${k})` }, names: { ...Object.fromEntries(kk.map((q, i) => [q, `Risk premium of year ${i + 1}: the return minus the Treasury bill return`])), D3: 'Average risk premium: the average of the yearly premiums' }, few: 1,
        lib: [
          m2('k2-builds-up', 'K' + k, Object.fromEntries(a.map((c, i) => ['K' + (i + 1), `=${c}-${i + 1}*${tb}`])), 'You took off more Treasury bill return each year. Each share return covers only ONE year, so take off one year of the safe return.', 'In every year: share return − Treasury bill return.'),
          m2('k2-growth', 'K' + k, Object.fromEntries(a.map((c, i) => ['K' + (i + 1), `=(1+${c})/(1+${tb})-1`])), 'In every year you divided growth factors, as for a real return. The risk premium is a plain difference.', 'In every year: share return − Treasury bill return.'),
          m2('k2-inflation', 'K' + k, Object.fromEntries(a.map((c, i) => ['K' + (i + 1), `=${c}-${inf}`])), 'In every year you subtracted inflation. The premium compares the shares with a SAFE investment.', 'In every year: share return − Treasury bill return.'),
          m2('k2-n-minus-1', 'D3', `=SUM(K1:K${k})/${k - 1}`, 'You divided by the number of years minus 1. That belongs to the variance; an average divides by the full number of years.', 'Use the plain average of the yearly premiums: their sum divided by the number of years.'),
          m2('k2-geo', 'D3', `=(${kk.map((q) => `(1+${q})`).join('*')})^(1/${k})-1`, 'You took the compound (geometric) average of the yearly premiums. The question works with the plain average.', 'Use the plain average of the yearly premiums: their sum divided by the number of years.'),
        ] },
    ];
  },
  'scenario': (ex, d) => {
    const R = []; for (let i = 2; i <= d.rows; i++) R.push(i);
    const n = R.length, L = R[n - 1], sum = (f) => R.map(f).join('+'), rng = `C2:C${L}`;
    const E = 'Expected return = probability × return of each state, added up.', V = 'Variance = probability × (return − expected return) squared, for each state, added up.', S = 'Standard deviation = square root of the variance.';
    return [
      m2('e2-prob-squared', 'D1', '=' + sum((i) => `B${i}^2*C${i}`), 'You used the probability twice. Each return is multiplied by its probability once.', E),
      m2('e2-best', 'D1', `=MAX(${rng})`, 'You used the best state. The expected return counts all states, each one as much as its probability.', E),
      m2('e2-divide-prob', 'D1', '=' + sum((i) => `C${i}/B${i}`), 'You divided each return by its probability. A likely state must count MORE, so multiply.', E),
      m2('e2-one-minus', 'D1', '=' + sum((i) => `(1-B${i})*C${i}`), 'You multiplied each return by the chance that the state does NOT happen. Each return goes with its own probability.', E),
      { ...m2('v2-weighted-returns', 'D2', '=' + sum((i) => `(B${i}*C${i}-D1)^2`), 'You took the distances of the returns AFTER they were multiplied by the probability. The distance must be measured for the plain return of the state; the probability is multiplied onto the squared distance.', V), pair: 1 },
      m2('v2-weighted-returns-n', 'D2', `=(${sum((i) => `(B${i}*C${i}-D1)^2`)})/${n}`, 'You took the distances of the returns after they were multiplied by the probability, and then a plain average. Measure the distance of the plain return, square it, and multiply by the probability.', V),
      m2('v2-from-plain-average', 'D2', '=' + sum((i) => `B${i}*(C${i}-AVERAGE(${rng}))^2`), 'You measured the distances from the plain average of the returns. They must be measured from the expected return, which counts the probabilities.', V),
      m2('v2-mean-squared', 'D2', '=D1^2', 'You squared the expected return. The variance is about how far each state lies AWAY from it.', V),
      m2('v2-range', 'D2', `=(MAX(${rng})-MIN(${rng}))^2`, 'You squared the gap between the best and the worst state. The variance uses the distance of every state from the expected return, and its probability.', V),
      m2('v2-sum-first', 'D2', `=(${sum((i) => `(C${i}-D1)`)})^2`, 'You added the distances first and squared the sum. Each distance must be squared on its own.', V),
      m2('s2-best-gap', 'D3', `=MAX(${rng})-D1`, 'You used the distance of the best state from the expected return. The standard deviation uses the distance of every state and its probability.', S),
      m2('s2-worst-gap', 'D3', `=D1-MIN(${rng})`, 'You used the distance of the worst state from the expected return. The standard deviation uses the distance of every state and its probability.', S),
      m2('s2-half-range', 'D3', `=(MAX(${rng})-MIN(${rng}))/2`, 'You took half of the gap between the best and the worst state. That is only right when the two are equally likely.', S),
      m2('s2-plus-mean', 'D3', '=D1+SQRT(D2)', 'You added the expected return. The standard deviation says how far the returns spread, not where they end up.', S),
      m2('s2-times-mean', 'D3', '=SQRT(D2)*D1', 'You multiplied by the expected return. The standard deviation is just the root of the variance.', S),
      { ...m2('s2-weighted-stdev', 'D3', `=STDEV(${R.map((i) => `B${i}*C${i}`).join(',')})`, 'You used STDEV on the products of probability and return. STDEV treats its numbers as past returns that count the same. Here the spread must come from the variance with probabilities.', S) },
    ];
  },
  'two-assets': () => {
    const P = 'Market risk premium = difference in expected returns / difference in betas.', F = 'Risk-free rate = expected return of a share − its beta × market risk premium.', M = 'Expected market return = risk-free rate + market risk premium.', M3 = 'Market return = return of the second share + (1 − its beta) × market risk premium.';
    const H = 'Your market return moves only a home-made part of the way from the second share to the first: 1 divided by the first beta. The betas do not start at 0 here but at the beta of the second share, so the part must be (1 − second beta) / (first beta − second beta).';
    return [
      m2('p2-beta-minus-one', 'D1', '=(C2-C3)/(B3-1)', 'You divided by the second beta minus 1. The gap in return belongs to the gap between the TWO betas.', P),
      m2('p2-weighted-average', 'D1', '=(C2*B2+C3*B3)/(B2+B3)', 'You took an average of the returns, weighted with the betas. A premium is extra return for each unit of beta, so divide a difference in return by a difference in beta.', P),
      m2('p2-average-returns', 'D1', '=(C2+C3)/2', 'You took the average return of the two shares. The premium is the extra return for one more unit of beta, so work with differences.', P),
      m2('p2-half', 'D1', '=(C2-C3)/(B2-B3)/2', 'You divided by 2 as for an average of two shares. The difference in returns divided by the difference in betas already is the premium.', P),
      m2('p2-relative', 'D1', '=(C2-C3)/C3', 'You worked out by how many percent the first return is larger. The premium needs the difference in BETA below the line.', P),
      m2('f2-sum-betas', 'D2', '=C2-(B2+B3)*D1', 'You took off the pay for risk with both betas together. Use the return and the beta of the same single share.', F),
      m2('f2-risk-part', 'D2', '=B2*D1', 'This is the pay for risk of the share, not the safe rate. The safe rate is what is LEFT of the return when you take that off.', F),
      m2('f2-one-plus', 'D2', '=C2/(1+B2)', 'You divided the return by 1 + beta. The pay for risk is beta × premium, and it is SUBTRACTED.', F),
      m2('m2-home-ratio', 'D3', '=C3+(1/B2)*(C2-C3)', H, M),
      m2('m2-average-ratio', 'D3', '=(C2/B2+C3/B3)/2', 'You divided each return by its beta and took the average. The returns also contain the safe rate, which has nothing to do with beta.', M),
      m2('m2-sum-ratio', 'D3', '=(C2+C3)/(B2+B3)', 'You divided the sum of the returns by the sum of the betas. The returns also contain the safe rate, which has nothing to do with beta.', M),
      m2('m2-product', 'D3', '=D2*D1', 'You multiplied the safe rate by the premium. The market pays the safe rate PLUS the premium.', M),
      m2('m2-sum-returns', 'D3', '=C2+C3', 'You added the returns of the two shares. Two shares are not the market; the market has a beta of 1.', M),
      { alt: { D3: '=C3+(1-B3)*D1', D2: '=D3-D1' }, names: { D3: 'Expected market return: the return of the second share plus the premium for the beta that is missing up to 1', D2: 'Risk-free rate: the expected market return minus the market risk premium' }, few: 1,
        lib: [
          m2('q2-second-beta', 'D3', '=C3+B3*D1', 'You added the premium for the second share\'s own beta. That is already in its return; only the beta that is missing up to 1 must be added.', M3),
          m2('q2-whole-premium', 'D3', '=C3+D1', 'You added the whole premium to the second share. That share already has some beta, so only the beta missing up to 1 must be added.', M3),
          m2('q2-first-minus-premium', 'D3', '=C2-D1', 'You took one whole premium off the first share. Its beta is above the market by (beta − 1), so take off only that part of the premium.', 'Market return = return of the first share − (its beta − 1) × market risk premium.'),
          m2('q2-rf-plus', 'D2', '=D3+D1', 'You added the premium to the market return. The safe rate lies BELOW the market return, so subtract the premium.', 'Risk-free rate = market return − market risk premium.'),
        ] },
    ];
  },
};
// ---- added to every list above ----
// 0. MORE: more mistakes and layouts.
// 1. Two mistakes on one path: a mistake in a later step, worked out on top of a mistake in an earlier step (the later cell
//    then shows a number that neither mistake gives alone).
// 2. The same mistake in a sheet where all numbers of the question are typed into the formulas instead of clicked.
// pairs whose two mistakes cancel out
// ---- layouts for students who give a middle step its own cell, so that the mistake is shown in that cell ----
const MORE3 = {
  'scenario': (ex, d, ref) => {
    const n = (ref.cells.D1.match(/B\d+\*C\d+/g) || []).length, R = Array.from({ length: n }, (_, i) => i + 2), L = R[n - 1], col = (f) => Object.fromEntries(R.map((i) => ['K' + i, '=' + f(i)]));
    const st = R.map((i) => String(d.raw['A' + i]).toLowerCase()), V = 'Take the return minus the expected return, square it, and then multiply once by the probability.', D = '(return − expected return)';
    const k = (id, f, why, fix = V) => m2(id, 'K' + L, col(f), why, fix);
    return [{ alt: { ...col((i) => `B${i}*(C${i}-D1)^2`), D2: `=SUM(K2:K${L})` }, names: { ...Object.fromEntries(R.map((i, j) => ['K' + i, `Part of the variance, ${st[j]}: the probability times the squared distance from the expected return`])), D2: 'Variance: the parts of all states added up' }, lib: [
      k('k-prob-in-square', (i) => `(B${i}*(C${i}-D1))^2`, 'You put the probability inside the bracket that is squared, so the probability is squared too. Only the distance from the expected return is squared.'),
      k('k-no-prob', (i) => `(C${i}-D1)^2`, 'You squared the distance but did not multiply it by the probability. A state that is more likely must count more.'),
      k('k-no-square', (i) => `B${i}*(C${i}-D1)`, 'You did not square the distance. Without the square, the distances above and below the expected return cancel out.'),
      k('k-no-mean', (i) => `B${i}*C${i}^2`, 'You squared the return itself. The variance measures how far the return is from the expected return, so take that off first.'),
      k('k-prod-square', (i) => `(B${i}*C${i})^2`, 'You squared probability times return. The variance needs the squared distance from the expected return.'),
      k('k-double', (i) => `B${i}*(C${i}-D1)*2`, 'You multiplied the distance by 2. Squaring means the distance times itself.'),
      k('k-abs', (i) => `B${i}*ABS(C${i}-D1)`, 'You used the size of the distance without squaring it. That gives an average distance, not a variance.'),
      k('k-plus', (i) => `B${i}*(C${i}+D1)^2`, 'You added the expected return. The distance is the return MINUS the expected return.'),
      k('k-root', (i) => `B${i}*SQRT((C${i}-D1)^2)`, 'You squared the distance and took the root again at once. The root comes only at the end, after all states are added up.'),
      k('k-brackets', (i) => `B${i}*C${i}-D1^2`, 'The brackets around the distance are missing, so only the expected return is squared. The whole distance must be squared.'),
      k('k-square-prob', (i) => `B${i}^2*(C${i}-D1)^2`, 'The probability is squared too. It must count only once. Only the distance is squared.'),
      k('k-over-prob', (i) => `(C${i}-D1)^2/B${i}`, 'You divided by the probability. A state that is more likely must count more, so multiply by it.'),
    ] }];
  },
  'mix-riskfree': (ex, d) => {
    const b = d.at(/Beta of the share/), t = d.at(/[Tt]arget/);
    return [m2('w-capped', 'D1', `=MIN(1,${t}/${b})`, 'You used 100% as the weight in the share. A weight can be higher than 100%: you then borrow money at the risk-free rate and put it into the share too. That is how a portfolio gets a beta above the beta of the share.', 'Weight in the share = target portfolio beta / beta of the share, also when this is more than 1.')];
  },
  'capm-solve': (ex, d, ref) => {
    if (ref.cells.D3 === '=D1/D2' || !d.has(/^Beta/) || !d.has(/Expected market return/)) return [];
    const er = d.at(/Expected return of the share/), rm = d.at(/Expected market return/), b = d.at(/^Beta/), F = 'Risk-free rate = (share return − beta × market return) / (1 − beta).';
    return [
      m2('own-return-times-beta', 'D1', `=${b}*${er}`, 'You multiplied beta by the return of the share itself. In the CAPM beta belongs to the market: it is multiplied by the market return.', 'Beta times the expected market return.'),
      m2('own-beta-minus-market', 'D4', `=${b}*${er}-${rm}`, 'You multiplied beta by the return of the share and took the market return off. It is the other way round: beta belongs to the market return, and that product is taken off the share return. After that you still have to divide by (1 − beta).', F),
      m2('market-minus-own-beta', 'D4', `=${rm}-${b}*${er}`, 'You multiplied beta by the return of the share. Beta belongs to the market return. After that you still have to divide by (1 − beta).', F),
      m2('own-beta-divided', 'D4', `=(${b}*${er}-${rm})/(1-${b})`, 'You mixed up the two returns. Beta is multiplied by the market return, and that product is taken off the share return.', F),
      m2('product-over-beta', 'D1', `=${rm}/${b}`, 'You divided the market return by beta. In the CAPM the market return is multiplied by beta.', 'Beta times the expected market return.'),
      m2('product-one-minus', 'D1', `=(1-${b})*${rm}`, 'You multiplied the market return by (1 − beta). The market return is multiplied by beta itself. The (1 − beta) belongs to the risk-free rate.', 'Beta times the expected market return.'),
      m2('gap-turned-step', 'D2', `=D1-${er}`, 'You subtracted the wrong way round. Start from the share return and take off beta times the market return.', 'Share return − beta × market return.'),
      m2('gap-added-step', 'D2', `=${er}+D1`, 'You added beta times the market return. It is taken off the share return, so that only the part of the risk-free rate is left.', 'Share return − beta × market return.'),
      m2('gap-no-beta-step', 'D2', `=${er}-${rm}`, 'You left out beta. The market return must first be multiplied by beta, and then taken off the share return.', 'Share return − beta × market return.'),
    ];
  },
  'geometric': (ex, d, ref) => {
    const inv = d.at(/Invested/), a = []; for (let i = 1; d.has(new RegExp('^Return year ' + i + '$')); i++) a.push(d.at(new RegExp('^Return year ' + i + '$')));
    const k = a.length, before = (i) => (i ? `(${inv}+${Array.from({ length: i }, (_, j) => 'M' + (j + 1)).join('+')})` : inv), rows = (f) => Object.fromEntries(a.map((c, i) => ['M' + (i + 1), '=' + f(c, i)])), W = 'Gain of a year = value at the start of that year × return of that year.';
    const g = (id, f, why) => m2(id, 'M' + k, rows(f), why, W);
    return [{ alt: { ...rows((c, i) => `${before(i)}*${c}`), D4: `=${inv}+${a.map((_, i) => 'M' + (i + 1)).join('+')}` }, names: { ...Object.fromEntries(a.map((c, i) => ['M' + (i + 1), `Gain in year ${i + 1}: the value at the start of the year${i ? ' (the money invested plus all earlier gains)' : ''} times the return of the year`])), D4: 'Value today: the money invested plus the gains of all years' }, lib: [
      g('gain-on-start', (c) => `${inv}*${c}`, 'You worked out the gain of every year from the money invested at the start. The gains of earlier years stay in the fund and earn a return too.'),
      g('gain-last-only', (c, i) => (i ? `(${inv}+M${i})*${c}` : `${inv}*${c}`), 'You added only the gain of the year before to the money invested. ALL earlier gains are still in the fund and earn a return.'),
      g('gain-on-gain', (c, i) => (i ? `M${i}*${c}` : `${inv}*${c}`), 'You worked out the return only on the gain of the year before. The money invested at the start is still in the fund and earns a return too.'),
      m2('gains-only', 'D4', `=${a.map((_, i) => 'M' + (i + 1)).join('+')}`, 'You added up the gains but left out the money invested at the start. It is still in the fund.', 'Value today = money invested + gains of all years.'),
      m2('gains-minus', 'D4', `=${inv}-${a.map((_, i) => 'M' + (i + 1)).join('-')}`, 'You took the gains off the money invested. A gain makes the investment bigger.', 'Value today = money invested + gains of all years.'),
      m2('gains-average', 'D4', `=${inv}+(${a.map((_, i) => 'M' + (i + 1)).join('+')})/${k}`, 'You added only the average gain of one year. The gains of all years stay in the fund.', 'Value today = money invested + gains of all years.'),
    ] }];
  },
  'holding-return': (ex, d) => {
    const N = d.at(/^Shares/), P0 = d.at(/Purchase price/), D = d.at(/Dividend per share/), P1 = d.at(/Price today/);
    if (Math.abs(parseFloat(d.raw[P1]) - parseFloat(d.raw[P0]) + parseFloat(d.raw[D])) < 1e-6) return []; // no gain at all: nothing to compare
    const A = 'All dividends = number of shares × dividend per share.', B = 'Money paid = number of shares × purchase price.', C = 'Value today = number of shares × price today.', G = 'Total gain = value today − money paid + all dividends.';
    return [{ alt: { N1: `=${N}*${P0}`, N2: `=${N}*${P1}`, N3: `=${N}*${D}`, D4: '=N2-N1+N3' }, names: { N1: 'Money paid for all the shares: number of shares times the purchase price', N2: 'Value of all the shares today: number of shares times the price today', N3: 'All the dividends: number of shares times the dividend per share', D4: 'Total gain in money: value today minus money paid plus all the dividends' }, lib: [
      m2('n-div-one', 'N3', `=${D}`, 'You used the dividend of ONE share. Every share paid this dividend, so multiply it by the number of shares.', A),
      m2('n-div-percent', 'N3', `=${N}*${D}/${P0}`, 'You multiplied the number of shares by the dividend yield. For an amount of money you need the dividend per share.', A),
      m2('n-div-over', 'N3', `=${D}/${N}`, 'You divided the dividend by the number of shares. The dividend already is the amount for one share.', A),
      m2('n-div-on-cost', 'N3', '=N1*D3', 'You multiplied the money paid by the total return. That already is the whole gain, not only the dividends.', A),
      m2('n-paid-one', 'N1', `=${P0}`, 'You used the price of ONE share. You bought many shares, so multiply by the number of shares.', B),
      m2('n-paid-today', 'N1', `=${N}*${P1}`, 'You used the price of today for the money paid. You paid the purchase price.', B),
      m2('n-paid-dividend', 'N1', `=${N}*(${P0}+${D})`, 'You added the dividend to the price you paid. The dividend is money that you received.', B),
      m2('n-value-one', 'N2', `=${P1}`, 'You used the price of ONE share. You own many shares, so multiply by the number of shares.', C),
      m2('n-value-old', 'N2', `=${N}*${P0}`, 'You used the purchase price for the value today. The shares now have another price.', C),
      m2('n-gain-minus-div', 'D4', '=N2-N1-N3', 'You took the dividends off. You received this money, so it is part of the gain.', G),
      m2('n-gain-turned', 'D4', '=N1-N2+N3', 'You subtracted the wrong way round. The gain in price is the value today minus the money paid.', G),
      m2('n-gain-value', 'D4', '=N2+N3', 'You did not take off the money you paid. Only what comes on top of it is a gain.', G),
    ] }];
  },
  'portfolio-scenario': (ex, d, ref) => {
    const n = [2, 3, 4, 5].filter((i) => ref.cells['F' + i]).length, L = n + 1; if (n < 2) return [];
    const z = Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => ['F' + (i + 3), '=0']));
    return [m2('weights-slipped', 'F' + L, z, 'The return comes out as 0 here, because the share returns are not multiplied by the weights. When you fill a formula down, the cells with the weights move down as well and end up on empty cells, unless $ signs hold them.', 'Put $ signs in the weight cells of the first formula (like $C$5) and fill it down again.')];
  },
};
Object.entries(MORE3).forEach(([id, g]) => { const f = MORE2[id]; MORE2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref)]; });
const SAME = new Set(['beta-tbill-one/after/t6-all-w', 'beta-tbill-rf/after/t6-all-w', 'G4/in/q6-nosq-5', 'G4/in/q6-nosq-4', 'beta-tbill-average/after/t6-all-w', 'D4/in/sq5-all-neg', 'k5-same/after/w-safe-weight', 'D4/in/h-e-minus', 'th-plus-2/after/mrp-sign', 'mkt-minus-2/after/th-turned-2', 'th-plus-3/after/mrp-sign', 'mkt-minus-2/after/th-turned-3', 'k-plus/after/er-sign-flipped', 't2-upside/after/value-divide', 'D4/in/var-precedence', 'H5/in/w-as-percent-numbers', 'c-weight/after/c-slope-no-divide', 'capm-tbill-again/after/t-no-tbills', 'er-sum-no-prob/after/pr-times-prob', 'gap-minus-rf-b/after/req-no-rf-b', 'mkt-rf-twice/after/mkt-extra-over-beta', 'prem2-plus/after/mkt-brackets-rf', 'r-swapped/after/w-safe-weight', 'real-no-one-plus/after/nom-minus-inflation', 'rf-sign/after/mrp-sign', 'sd-is-var/after/var-is-sd', 'sd-no-root/after/var-is-sd', 'var-plus-mean/after/er-sign-flipped']);
const refsOf = (f) => String(f).match(/[A-Z]\d+/g) || [];
const over1 = (e) => (e.over ? e.over : { [e.step]: e.wrong });
const first = (s) => (String(s).match(/^.*?[.!](?=\s|$)/) || [String(s)])[0];
const upsOf = (cells, c, seen = new Set()) => { for (const r of refsOf(cells[c])) if (cells[r] !== undefined && !seen.has(r)) { seen.add(r); upsOf(cells, r, seen); } return seen; };
// must: only pairs with one of these ids (in another layout the pairs of the normal mistakes are already found in the model layout)
function pairs(list, cells, skip, raw, must) {
  const up = (c, seen = new Set()) => { for (const r of refsOf(cells[c])) if (cells[r] !== undefined && !seen.has(r)) { seen.add(r); up(r, seen); } return seen; };
  const ups = {}, out = [];
  for (const b of list) {
    if (skip && skip(b.step)) continue;
    const U = ups[b.step] || (ups[b.step] = up(b.step)), ob = over1(b);
    const uses = new Set(); Object.values(ob).forEach((f) => refsOf(f).forEach((r) => { if (cells[r] !== undefined) { uses.add(r); up(r).forEach((q) => uses.add(q)); } }));
    for (const a of list) {
      if (must && !must.has(a.id) && !must.has(b.id)) continue;
      if (a === b || a.step === b.step || !U.has(a.step) || !uses.has(a.step)) continue;
      const oa = over1(a); if (Object.keys(oa).some((c) => ob[c] !== undefined)) continue;
      if (SAME.has(`${b.id}/after/${a.id}`)) continue;
      out.push({ b: b.id, at: a.step, av: oa, id: `${b.id}/after/${a.id}`, step: b.step, over: { ...oa, ...ob }, why: `${b.why} An earlier step inside this number is wrong too: ${first(a.why)}`, fix: b.fix });
    }
  }
  // a number that is just a number of the question, that one mistake gives alone, or that two different stories give,
  // tells nothing about the two mistakes
  const val = (o, c) => { try { return new SheetModel({ ...raw, ...cells, ...o }).value(c); } catch (_) { return NaN; } }, near = (u, v) => Math.abs(u - v) <= 1e-9 * Math.max(1e-6, Math.abs(v));
  const G = new SheetModel(raw), given = Object.keys(raw).map((c) => { try { return G.value(c); } catch (_) { return NaN; } }).filter((v) => typeof v === 'number');
  const by = {}, alone = {}; list.forEach((e) => (alone[e.step] = alone[e.step] || []).push(val(over1(e), e.step)));
  out.forEach((e) => { e.v = val(e.over, e.step); e.av = val(e.av, e.at); (by[e.step] = by[e.step] || []).push(e); });
  return out.filter((e) => typeof e.v === 'number' && isFinite(e.v) && !given.some((g) => near(g, e.v)) && !alone[e.step].some((v) => near(v, e.v)) && by[e.step].every((x) => x === e || !near(x.v, e.v) || (x.at === e.at && near(x.av, e.av))))
    .map(({ v, b, at, av, ...e }) => e);
}
// a mistake in an early step, seen in a later cell that does both steps in one formula
function later(list, cells, skip) {
  const up = (c, seen = new Set()) => { for (const r of refsOf(cells[c])) if (cells[r] !== undefined && !seen.has(r)) { seen.add(r); up(r, seen); } return seen; };
  const out = []; for (const s of Object.keys(cells)) { if (skip && skip(s)) continue; const U = up(s); for (const a of list) if (U.has(a.step) && !over1(a)[s] && !SAME.has(`${s}/in/${a.id}`)) out.push({ id: `${s}/in/${a.id}`, step: s, over: { ...over1(a), [s]: cells[s] }, why: a.why, fix: a.fix }); }
  return out;
}
function typed(list, cells, raw, skip) {
  const isN = (c) => /^\s*-?[\d.,]+\s*%?\s*$/.test(String(raw[c] ?? '')), num = (c) => `(${String(raw[c]).replace(/,/g, '').trim()})`;
  const con = (f) => { let ok = true; const s = String(f).replace(/([A-Z])(\d+):([A-Z])(\d+)/g, (m, c1, r1, c2, r2) => { const o = []; for (let c = c1.charCodeAt(0); c <= c2.charCodeAt(0); c++) for (let r = +r1; r <= +r2; r++) { const q = String.fromCharCode(c) + r; if (cells[q] !== undefined) return m; if (isN(q)) o.push(num(q)); } if (!o.length) ok = false; return o.join(','); }).replace(/(^|[^A-Z.])([A-Z]\d+)(?![\d(])/g, (m, pre, q) => pre + (cells[q] !== undefined ? q : isN(q) ? num(q) : ((ok = false), q))); return ok ? s : null; };
  const all = {}; for (const c of Object.keys(cells)) { const f = con(cells[c]); if (f === null) return { full: [], mixed: [], all: null }; all[c] = f; }
  const val = (o, c) => { try { return new SheetModel({ ...raw, ...o }).value(c); } catch (_) { return NaN; } };
  const M = new SheetModel({ ...raw, ...cells }), right = [...Object.keys(cells), ...Object.keys(raw)].map((c) => { try { return M.value(c); } catch (_) { return NaN; } }).filter((v) => typeof v === 'number');
  const near = (u, v) => Math.abs(u - v) <= 1e-8 * Math.max(1e-6, Math.abs(v));
  const o = [], mixed = [];
  for (const e of list) {
    if (skip && skip(e.step)) continue;
    const ov = {}; let ok = true; for (const [c, f] of Object.entries(over1(e))) { const g = con(f); if (g === null) { ok = false; break; } ov[c] = g; }
    if (!ok) continue;
    const over = { ...all, ...ov }, v = val(over, e.step);
    if (typeof v !== 'number' || !isFinite(v) || near(v, val(all, e.step))) continue;
    const clash = right.some((r) => near(v, r));
    const w = over1(e), up = {}, us = e.id.includes('/in/') ? null : upsOf(cells, e.step);
    // only the earlier cells are typed, or only this cell
    if (us && us.size && !clash) { us.forEach((c) => { up[c] = ov[c] || all[c]; }); mixed.push({ id: `${e.id}/typed-before`, step: e.step, over: { ...w, ...up }, why: e.why, fix: e.fix }); if (ov[e.step]) mixed.push({ id: `${e.id}/typed-here`, step: e.step, over: { ...w, [e.step]: ov[e.step] }, why: e.why, fix: e.fix }); }
    o.push({ v, e: { id: `${e.id}/typed`, step: e.step, over, why: e.why, fix: e.fix } });
  }
  // without the moved numbers a match can be luck: keep only numbers that one mistake of the step gives
  const one = o.filter((x) => !o.some((y) => y !== x && y.e.step === x.e.step && near(x.v, y.v) && (!y.e.id.includes('/in/') || x.e.id.includes('/in/')))).map((x) => x.e), ok1 = new Set(one.map((e) => e.id.replace('/typed', '')));
  return { full: one, mixed: mixed.filter((e) => ok1.has(e.id.split('/typed')[0])), all };
}
const NOPAIR = { 'project-hurdle': (c) => +c.slice(1) > 9 || !/^D/.test(c) };
// ---- round 5 ----
const pn5 = (x) => parseFloat(x) / (/%/.test(x) ? 100 : 1);
const FIVE = {
  'mean-sd': (ex, d, ref) => {
    const a = ex.data.map((_, i) => (String(ref.cells[`E${i + 1}`] || '').match(/^=\(([A-Z]\d+)-/) || [])[1]).filter(Boolean), k = a.length, K = a.map((_, i) => `K${i + 1}`), f = 'Square every distance: distance^2.', o = (id, s, over, why) => m2('sq5-' + id, s, over, why, f), all = (g) => Object.fromEntries(K.map((q, i) => ['E' + (i + 1), '=' + g(q)]));
    const one = 'This row has the distance itself. The square is missing here, while the variance adds up SQUARED distances. Without the square, a year below the average even makes the sum smaller.';
    return [{ alt: { D1: ref.cells.D1, ...Object.fromEntries(a.map((c, i) => [K[i], `=${c}-D1`])), ...all((q) => `${q}^2`) }, names: Object.fromEntries(K.map((q, i) => [q, `Distance from the mean, year ${i + 1}: the return minus the mean`])), lib: [
      ...K.map((q, i) => o('copy-' + (i + 1), 'E' + (i + 1), '=' + q, one)), ...K.map((q, i) => o('abs-' + (i + 1), 'E' + (i + 1), `=ABS(${q})`, 'You only took the minus sign away in this row. The variance needs the SQUARE of the distance.')), ...K.map((q, i) => o('twice-' + (i + 1), 'E' + (i + 1), `=${q}*2`, 'You multiplied the distance by 2. Squared means the distance times itself.')),
      ...K.slice(1).map((q, i) => o('row-' + (i + 2), 'E' + (i + 2), `=${K[i]}^2`, 'This row squares the distance of the year before. Each row must use the distance of its own year.')),
      o('all-abs', 'E1', all((q) => `ABS(${q})`), 'You only took the minus signs away. The variance needs the SQUARE of every distance.'), o('all-twice', 'E1', all((q) => `${q}*2`), 'You multiplied every distance by 2. Squared means the distance times itself.'), { ...o('all-neg', 'E1', all((q) => `-(${q}^2)`), 'Your squares are negative. A square is never negative: put the distance in brackets before you square it.'), },
    ] }];
  },
  'geometric': (ex, d) => { const k = ex.data.filter((r) => /^Return year/.test(String(r[0]))).length; return [{ patch: 'geo-no-brackets', why: `You divided the total growth by the number of years. Growth goes on growing, so you need the root and not a division: the factor that gives the total growth when you multiply it by itself ${k} times. (In a power, 1/years needs brackets. Without them Excel also just divides.)`, fix: 'Take the total growth to the power (1/number of years), with the brackets, and then subtract 1.' }]; },
  'real-premium': (ex, d) => {
    const k = ex.data.filter((r) => /^Return year/.test(String(r[0]))).length, zero = ex.data.filter((r) => /^Return year/.test(String(r[0])) && parseFloat(String(r[1])) === 0).length;
    return zero === 1 ? [{ patch: 'nom-divide-years-minus1', why: `You divided by ${k - 1}, but there are ${k} years. The year with a return of 0% counts too: it was a year in which you earned nothing, and it pulls the average down.`, fix: 'Add all the returns and divide by all the years. =AVERAGE on all the return cells does this for you.' }] : [];
  },
  'mix-riskfree': (ex, d) => {
    const er = d.at(/Expected return/), beta = d.at(/Beta of the share/), rf = d.at(/Risk-free/), tb = d.at(/Target portfolio beta/), w = pn5(d.raw[tb]) / pn5(d.raw[beta]), f = 'Risk-free weight = 1 − weight in the share.', t = 1 - pn5(d.raw[tb]);
    const near5 = Math.abs(t - 0.5) < 1e-9; // half and half: 1 - target, and the target itself, are the same number
    const wh = (x) => (Math.abs(x - 0.5) < 1e-9 ? 'Half of the money is not the right part for the risk-free investment. ' : 'This is not the part of the money that is in the risk-free investment. ') + 'The two weights must be 100% together, so the risk-free part is what is left after the share.';
    const vals = [...new Set([0.5, r12(t), 0.25, 0.75, 0.6, 0.4])].filter((x) => x > 0 && x < 1 && Math.abs(x - (1 - w)) > 1e-6 && Math.abs(x - w) > 1e-6), D2 = `=D1*${er}+K1*${rf}`, o = (i, x, why) => m2('k5-' + i, 'K1', x, why, f);
    return [{ patch: 'r-one-minus-target', why: 'The weight of the risk-free part is not right. The two weights must be 100% together, so the risk-free part is 1 minus the weight in the share. Note that 1 minus the target beta is not a weight.', fix: 'Expected return = weight × share return + (1 − weight) × risk-free rate.' }, { alt: { D1: `=${tb}/${beta}`, K1: '=1-D1', D2 }, names: { K1: 'Weight of the risk-free part: 1 minus the weight in the share' }, lib: [...vals.map((x) => o('typed-' + x, `=${x}`, wh(x))), o('target', `=1-${tb}`, near5 ? wh(t) : 'You used 1 minus the target beta. A beta is not a part of the money. The risk-free part is what is left after the share.'), o('beta', `=1-${beta}`, 'You used 1 minus the beta of the share. A beta is not a part of the money. The risk-free part is what is left after the share.'), o('same', '=D1', 'You used the weight of the share again. The two weights must be 100% together.'), o('all', '=1', 'You put all the money in the risk-free investment, but a part of it is already in the share. The two weights must be 100% together.'), o('minus', '=D1-1', 'You subtracted the wrong way round, so the weight is negative. Start with 1, which is all the money.'), o('plus', '=1+D1', 'You added the weight of the share to 1. The two weights must be 100% together, so take it off.'), o('tb', `=${tb}`, near5 ? wh(t) : 'You used the target beta as a weight. A beta is not a part of the money.')] }];
  },
  'capm-solve': (ex, d) => {
    const er = d.at(/Expected return of the share/); if (d.has(/Beta/)) return [];
    const rf = d.at(/Risk-free rate/), rm = d.at(/Expected market return/), f = 'Beta = (share return − risk-free rate) ÷ (market return − risk-free rate).', o = (i, s, x, why, fix = f) => m2('b5-' + i, s, x, why, fix), P = 'Market risk premium = expected market return − risk-free rate.', X = 'Extra return of the share = its expected return − risk-free rate.', two = 'Two things go wrong here. The risk-free rate must be taken OFF the market return, and you added it. And in the top part it must be taken off the return of the share, and there you left it out.';
    return [{ patch: 'beta-half-plus', why: 'Your number is exactly 1 too high. This happens when you add 1 at the end, and also when you add the two extra returns before you divide. Beta is only the division: it says how many times the extra return of the market the share gives.', fix: 'Beta = extra return of the share ÷ market risk premium, and nothing more.' }, o('plus-and-full', 'D3', { D3: `=${er}/(${rm}+${rf})` }, two), o('plus-both', 'D3', `=(${er}+${rf})/(${rm}+${rf})`, 'You added the risk-free rate in both parts. Beta compares the EXTRA returns, so take the risk-free rate off both.'),
      o('p-plus', 'D2', `=${rm}+${rf}`, 'You added the risk-free rate to the market return. The premium is what the market gives ABOVE the risk-free rate, so take it off.', P), o('p-copy', 'D2', `=${rm}`, 'This is the whole market return. The premium is only the part above the risk-free rate.', P), o('p-swap', 'D2', `=${rf}-${rm}`, 'You subtracted the wrong way round, so the premium is negative. Start with the market return.', P), o('p-share', 'D2', `=${er}-${rf}`, 'You used the return of the share. The premium belongs to the market.', P),
      o('x-plus', 'D1', `=${er}+${rf}`, 'You added the risk-free rate to the return of the share. The extra return is what the share gives ABOVE the risk-free rate, so take it off.', X), o('x-copy', 'D1', `=${er}`, 'This is the whole return of the share. The extra return is only the part above the risk-free rate.', X), o('x-swap', 'D1', `=${rf}-${er}`, 'You subtracted the wrong way round, so the extra return is negative. Start with the return of the share.', X), o('x-market', 'D1', `=${er}-${rm}`, 'You took the market return off. For beta you take the risk-free rate off, in the top part and in the bottom part.', X)];
  },
};
// ---- round 6 ----
const SIX = {
  'geometric': (ex, d, ref) => {
    const E = Object.keys(ref.cells).filter((c) => /^E\d+$/.test(c)), k = E.length, inv = d.at(/^Invested/), F = 'Geometric average = (all growth factors multiplied)^(1/number of years) − 1.', prod = E.join('*');
    const L = [m2('g6-minus-first', 'D3', `(${prod}-1)^(1/${k})`.replace(/^/, '='), 'You subtracted 1 too early. The root must be taken of the whole growth factor. After the root you take 1 away, and not before.', F), m2('g6-minus-both', 'D3', `=(${prod}-1)^(1/${k})-1`, 'You subtracted 1 twice: before the root and after it. Take it away only once, after the root.', F),
      m2('g6-value-root', 'D3', `=D4^(1/${k})-1`, 'You took the root of the amount of money. The root must be taken of the growth FACTOR: the value today divided by the amount invested.', F), m2('g6-gain-root', 'D3', `=((D4-${inv})/${inv})^(1/${k})`, 'You took the root of the total gain. The root must be taken of the whole growth factor (value today ÷ invested), and then you subtract 1.', F)];
    const rs = E.map((e) => (String(ref.cells[e]).match(/([A-Z]\d+)$/) || [])[1]);
    E.forEach((e, i) => { const v = rs[i] && pn5(d.raw[rs[i]]); if (rs[i] && v > 0 && v < 0.1) L.push(m2('g6-dec-' + (i + 1), 'D2', '=' + E.map((q, j) => (j === i ? `(1+10*${rs[i]})` : q)).join('*'), `The growth factor of year ${i + 1} is ten times too big behind the point. For example 9% gives 1.09 and not 1.9, because 9% is 0.09.`, 'Growth factor = 1 + return. Use the cell with the return.')); });
    const g6 = rs.every(Boolean) ? rs.map((c) => +(1 + pn5(d.raw[c])).toFixed(8)).join('*') : null, H6 = [m2('h6-root', 'D3', `=H1^(1/${k})`, 'You took the root of the total return. The 1 is missing. The root must be taken of the growth factor, which is 1 + the total return, and after it you subtract 1.', F), m2('h6-root-1', 'D3', `=H1^(1/${k})-1`, 'You subtracted 1 twice: before the root and after it. The root must be taken of the whole growth factor.', F)];
    return [...L, { alt: { H1: `=${prod}-1`, D3: `=(1+H1)^(1/${k})-1` }, names: { H1: 'Total return over all the years: all growth factors multiplied, minus 1' }, lib: [m2('h6-root', 'D3', `=H1^(1/${k})`, 'You took the root of the total return. The 1 is missing. The root must be taken of the growth factor, which is 1 + the total return, and after it you subtract 1.', F), m2('h6-root-1', 'D3', `=H1^(1/${k})-1`, 'You subtracted 1 twice: before the root and after it. The root must be taken of the whole growth factor.', F), m2('h6-div', 'D3', `=H1/${k}`, 'You divided the total return by the number of years. Growth earns interest on interest, so the yearly rate needs a root.', F)] }, ...(g6 ? [{ alt: { H1: `=${g6}-1`, D3: `=(1+H1)^(1/${k})-1`, D4: `=${inv}*(1+H1)` }, names: { H1: 'Total return over all the years: all growth factors multiplied, minus 1' }, lib: H6 }] : [])];
  },
  'real-premium': (ex, d) => {
    const inf = d.at(/Inflation/), ys = ex.data.map((r, i) => (/^Return year/.test(String(r[0])) ? `B${i + 1}` : null)).filter(Boolean), H = ys.map((_, i) => `H${i + 1}`), F = 'Real return of a year = (1 + return) ÷ (1 + inflation) − 1.';
    return [{ alt: { ...Object.fromEntries(ys.map((c, i) => [H[i], `=(1+${c})/(1+${inf})-1`])), D2: `=(${H.join('+')})/${ys.length}` }, names: Object.fromEntries(H.map((h, i) => [h, `Real return of year ${i + 1}: (1 + return) divided by (1 + inflation), minus 1`])), lib: ys.flatMap((c, i) => [m2(`y6-no1-${i + 1}`, H[i], `=(1+${c})/(1+${inf})`, 'You did not subtract 1 in this row. Now it shows a growth factor (a bit more than 1) and not a return, so your average is much too high.', F), m2(`y6-sub-${i + 1}`, H[i], `=${c}-${inf}`, 'In this row you only subtracted inflation. That is a rough shortcut. The exact way divides the growth factors.', F), m2(`y6-mul-${i + 1}`, H[i], `=(1+${c})*(1+${inf})-1`, 'In this row you multiplied by (1 + inflation). Higher prices make your money worth LESS, so you divide.', F), m2(`y6-copy-${i + 1}`, H[i], `=${c}`, 'This row still shows the return before inflation. Inflation is not taken out yet.', F)]) }];
  },
  'scenario': (ex, d) => {
    const n = ex.data.length, R = Array.from({ length: n - 1 }, (_, i) => i + 2).filter((r) => /%/.test(String(d.raw['C' + r]))), F1 = 'Expected return = probability × return of each state, added up.', F2 = 'Variance = probability × (return − expected return)^2 of each state, added up.', nm = (r) => String(d.raw['A' + r]).toLowerCase(), e = (r, x = 'C' + r) => `B${r}*${x}`, v = (r, x = 'C' + r) => `B${r}*(${x}-D1)^2`, L = [];
    const K = R.map((r) => 'K' + r), S = Object.fromEntries(R.map((r) => ['K' + r, `=(C${r}-D1)^2`])), lib = [];
    R.forEach((r) => { const neg = pn5(d.raw['C' + r]) < 0, sg = `You lost the minus sign of the return in the state “${nm(r)}”. In this state the share LOSES money, so its return is negative.`;
      L.push(m2('s6-miss-' + r, 'D1', '=' + R.filter((q) => q !== r).map((q) => e(q)).join('+'), `The state “${nm(r)}” is missing. All the states together have a probability of 100%, so every state must be in the sum.`, F1), m2('s6-vmiss-' + r, 'D2', '=' + R.filter((q) => q !== r).map((q) => v(q)).join('+'), `The state “${nm(r)}” is missing in the variance. Every state must be in the sum.`, F2));
      if (neg) { L.push(m2('s6-neg-' + r, 'D1', '=' + R.map((q) => e(q, q === r ? `(-C${q})` : 'C' + q)).join('+'), sg, F1), m2('s6-vneg-' + r, 'D2', '=' + R.map((q) => v(q, q === r ? `(-C${q})` : 'C' + q)).join('+'), sg + ' So its distance from the expected return is much bigger.', F2)); }
      if (r === R[0] && R.length > 2) lib.push(m2('k6-nosq-' + r, 'K' + r, `=C${r}-D1`, 'This row has the distance itself. It must be squared.', 'Squared distance = (return − expected return)^2.')); lib.push(m2('k6-ret-' + r, 'K' + r, `=C${r}^2`, 'You squared the return itself in this row. Take the expected return off first, then square.', 'Squared distance = (return − expected return)^2.')); });
    lib.push(m2('k6-noprob', 'D2', `=SUM(${K[0]}:${K[K.length - 1]})`, 'You added up the squared distances without the probabilities. Each state counts only as much as it is likely.', F2), m2('k6-avg', 'D2', `=AVERAGE(${K[0]}:${K[K.length - 1]})`, 'You took the plain average of the squared distances, as if every state was equally likely. Use the probabilities.', F2), m2('k6-n1', 'D2', `=SUM(${K[0]}:${K[K.length - 1]})/${R.length - 1}`, `You divided by ${R.length - 1}, the rule for past returns. Here every state has its own probability, so multiply by the probabilities and do not divide.`, F2));
    const mu = R.reduce((a, r) => a + pn5(d.raw['B' + r]) * pn5(d.raw['C' + r]), 0), sq = (x) => +((x - mu) ** 2).toPrecision(12), D6 = '=' + R.map((r) => `B${r}*K${r}`).join('+'), nk = Object.fromEntries(R.map((r) => ['K' + r, `Squared distance, ${nm(r)}: (return minus expected return) squared`]));
    const tl = R.flatMap((r) => { const x = pn5(d.raw['C' + r]), l = []; if (x < 0) l.push(m2('kt6-neg-' + r, 'K' + r, '=' + sq(-x), `You lost the minus sign of the return in the state “${nm(r)}”. In this state the share LOSES money, so its return is negative. So its distance from the expected return is much bigger.`, 'Squared distance = (return − expected return)^2, with the minus sign of the return.')); if (r === R[0]) l.push(m2('kt6-nosq-' + r, 'K' + r, '=' + +(x - mu).toPrecision(12), 'This row has the distance itself. It must be squared.', 'Squared distance = (return − expected return)^2.')); return l; });
    return [...L, { alt: { ...Object.fromEntries(R.map((r) => ['K' + r, '=' + sq(pn5(d.raw['C' + r]))])), D2: D6 }, names: nk, lib: tl }, { alt: { ...S, D2: '=' + R.map((r) => `B${r}*K${r}`).join('+') }, names: Object.fromEntries(R.map((r) => ['K' + r, `Squared distance, ${nm(r)}: (return minus expected return) squared`])), lib }];
  },
  'portfolio-scenario': (ex, d) => {
    const wr = +d.at(/Weights/, 'C').slice(1), R = Array.from({ length: wr - 2 }, (_, i) => i + 2), W = ['C' + wr, 'D' + wr, 'E' + wr], end = R[R.length - 1], X = ['C', 'D', 'E'], F = 'Return in one state = weight of A × return of A + weight of B × return of B + weight of C × return of C.', nm = (r) => String(d.raw['A' + r]).toLowerCase(), L = [], row = (r, w) => '=' + X.map((c, i) => (w[i] ? `${w[i]}*${c}${r}` : '')).filter(Boolean).join('+'), FS = 'Standard deviation = SQRT of the variance. Variance = probability × (portfolio return − expected return)^2 of each state, added up.';
    R.forEach((r) => { const p = (i, f, w) => L.push(m2(`p6-${i}-${r}`, 'F' + r, f, w, F));
      if (X.some((c) => pn5(d.raw[c + r]) < 0)) p('signs', '=' + X.map((c, i) => `${W[i]}*ABS(${c}${r})`).join('+'), `You lost the minus signs in the state “${nm(r)}”. The shares LOSE money in this state, so these returns are negative.`);
      if (X.some((c) => pn5(d.raw[c + r]) < 0)) p('signs-t', '=' + X.map((c, i) => `${W[i]}*(${Math.abs(pn5(d.raw[c + r])) * 2}/2)`).join('+'), `You lost the minus signs in the state “${nm(r)}”. The shares LOSE money in this state, so these returns are negative.`);
      const sh = 'The weights moved in this row: share A gets the weight of share B, and so on. That happens when you copy a formula and the weights have no $ signs.'; p('shift', row(r, [W[1], W[2], '']), sh + ' The last share even gets an empty cell.'); p('shift-stay', row(r, [W[1], W[2], W[2]]), sh); p('shift-back', row(r, [W[2], W[0], W[1]]), 'The weights are at the wrong shares in this row. Each return must be multiplied by the weight of its OWN share.');
      p('same-a', row(r, [W[0], W[0], W[0]]), 'You used the weight of share A for all three shares. Each share has its own weight.'); p('same-b', row(r, [W[1], W[1], W[1]]), 'You used the weight of share B for all three shares. Each share has its own weight.');
      p('swap-ab', row(r, [W[1], W[0], W[2]]), 'You swapped the weights of share A and share B in this row. Each return must be multiplied by the weight of its OWN share.'); p('swap-bc', row(r, [W[0], W[2], W[1]]), 'You swapped the weights of share B and share C in this row. Each return must be multiplied by the weight of its OWN share.');
      X.forEach((c, i) => p('no-' + 'abc'[i], row(r, W.map((w, j) => (j === i ? '' : w))), `Share ${'ABC'[i]} is missing in this row. All three shares are in the portfolio.`)); p('noweight', `=C${r}+D${r}+E${r}`, 'You added up the three returns without the weights. Each share counts only for its part of the money.'); });
    L.push(m2('p6-sd-weighted', 'G4', `=${X.map((c, i) => `${W[i]}*STDEV(${c}2:${c}${end})`).join('+')}`, 'You worked out the standard deviation of each share and took the weighted average. That ignores that the shares do not always move together, and it ignores the probabilities. The risk of a portfolio must be found from the returns of the whole portfolio.', FS), m2('p6-sd-avg', 'G4', `=AVERAGE(${X.map((c) => `STDEV(${c}2:${c}${end})`).join(',')})`, 'You took the average of the three standard deviations. The risk of a portfolio must be found from the returns of the whole portfolio.', FS), m2('p6-sd-noprob', 'G4', `=SQRT(${R.map((r) => `(F${r}-G2)^2`).join('+')})`, 'The probabilities are missing. Each squared distance counts only as much as its state is likely, so multiply it by the probability before you add.', FS), m2('p6-sd-third', 'G4', `=SQRT((${R.map((r) => `(F${r}-G2)^2`).join('+')})/${R.length})`, 'You took the plain average of the squared distances, as if all the states were equally likely. Use the probabilities instead of dividing by the number of states.', FS), m2('p6-sd-half', 'G4', '=G3/2', 'You divided the variance by 2. The standard deviation is the square root of the variance.', FS));
    R.forEach((r) => L.push(m2('p6-prob-' + r, 'G2', '=' + R.map((q) => (q === r ? '' : `B${q}*F${q}`)).filter(Boolean).join('+'), `The state “${nm(r)}” is missing. Every state must be in the sum.`, 'Expected return = probability × portfolio return of each state, added up.')));
    const lib = []; R.forEach((r) => lib.push(m2('q6-nosq-' + r, 'G3', '=' + R.map((q) => `B${q}*H${q}${q === r ? '' : '^2'}`).join('+'), `The distance of the state “${nm(r)}” is not squared. The variance needs the SQUARE of every distance.`, 'Variance = probability × distance^2 of each state, added up.'))); lib.push(m2('q6-nosq', 'G3', '=' + R.map((q) => `B${q}*H${q}`).join('+'), 'You did not square the distances. Then plus and minus cancel out and the sum is zero.', 'Variance = probability × distance^2 of each state, added up.'), m2('q6-abs', 'G3', '=' + R.map((q) => `B${q}*ABS(H${q})`).join('+'), 'You only took the minus signs away. The variance needs the SQUARE of every distance.', 'Variance = probability × distance^2 of each state, added up.'), m2('q6-noprob', 'G3', '=' + R.map((q) => `H${q}^2`).join('+'), 'The probabilities are missing. Each squared distance counts only as much as its state is likely.', 'Variance = probability × distance^2 of each state, added up.'));
    return [...L, { alt: { ...Object.fromEntries(R.map((r) => ['H' + r, `=F${r}-G2`])), G3: '=' + R.map((q) => `B${q}*H${q}^2`).join('+') }, names: Object.fromEntries(R.map((r) => ['H' + r, `Distance, ${nm(r)}: the portfolio return minus the expected return`])), lib }];
  },
  'portfolio-beta': (ex, d) => {
    const n = ex.data.findIndex((r) => /Treasury bills/i.test(String(r[0]))) + 1, S = Array.from({ length: n - 2 }, (_, i) => i + 2), rf = d.at(/Risk-free/), p = d.at(/Market risk premium/), T = `SUM(B2:B${n})`, T0 = `SUM(B2:B${n - 1})`, A = [...S, n], F = 'Portfolio beta = amount ÷ total amount × beta of each investment, added up. Treasury bills have beta 0.', nm = (r) => String(d.raw['A' + r]).toLowerCase(), L = [], sum = (g) => '=' + S.map(g).join('+'), t = (r, k = T, b = r) => `B${r}/${k}*C${b}`;
    const one = 'Look at the part of the Treasury bills. Your sum includes their full weight, as if their beta were 1. But a beta of 1 means: moves like the market. Treasury bills are safe and do not move with the market, so their beta is 0 and their part is 0.', no = (r) => `You divided the amount of the ${nm(r)} by the total WITHOUT the Treasury bills. The money in the bills is part of the portfolio too, so the total is all four amounts.`;
    const lay = { alt: { ...Object.fromEntries(S.map((r) => ['D' + r, '=' + t(r)])), ['D' + n]: `=B${n}/${T}*0`, D6: `=SUM(D2:D${n})` }, names: { ...Object.fromEntries(S.map((r) => ['D' + r, `Part of the beta from the ${nm(r)}: amount divided by the total, times its beta`])), ['D' + n]: 'Part of the beta from the Treasury bills: their weight times a beta of 0' }, lit: true, lib: [m2('t6-bill-rf', 'D' + n, `=B${n}/${T}*${rf}`, 'You used the risk-free rate as the beta of the Treasury bills. A beta is not a return. The bills do not move with the market, so their beta is 0.', 'Beta of the Treasury bills = 0, so this part is 0.')] };
    if (n < 6) S.forEach((r) => { const x = (i, f, w) => lay.lib.push(m2(`t6-${i}-${r}`, 'D' + r, f, w, 'Amount ÷ total amount × beta of the same investment.')); x('w', `=B${r}/${T}`, 'This is only the weight. It must still be multiplied by the beta of this investment.'); x('sub', '=' + t(r, T0), no(r)); x('raw', `=B${r}*C${r}`, 'You did not divide by the total amount. A weight is the amount divided by all the money.'); x('beta', `=C${r}`, 'This is only the beta. It must be multiplied by the weight of this investment.'); S.filter((q) => q !== r).forEach((q) => x('b' + q, '=' + t(r, T, q), `You used the beta of the ${nm(q)} in the row of the ${nm(r)}. Each investment has its own beta.`)); });
    if (n < 6) lay.lib.push(m2('t6-all-w', 'D2', Object.fromEntries(S.map((r) => ['D' + r, `=B${r}/${T}`])), 'In these rows you have only the weights: amount divided by total. The betas are never used. Each weight must be multiplied by the beta of its own investment.', 'Amount ÷ total amount × beta of the same investment.'), m2('t6-all-sub', 'D2', Object.fromEntries(S.map((r) => ['D' + r, '=' + t(r, T0)])), 'You divided by the total WITHOUT the Treasury bills. The money in the bills is part of the portfolio too, so the total is all the amounts.', 'Amount ÷ total amount × beta of the same investment.'));
    S.forEach((r) => { L.push(m2('t6-one-sub-' + r, 'D6', sum((q) => t(q, q === r ? T0 : T)), no(r), F), m2('t6-miss-' + r, 'D6', sum((q) => (q === r ? '0' : t(q))).replace('=0+', '=').replace(/\+0(?=\+|$)/, ''), `The ${nm(r)} is missing. It is part of the portfolio, so its weight times its beta must be in the sum.`, F)); if (n < 6) L.push(m2('t6-d-sub-' + r, 'D' + r, `=B${r}/${T0}`, no(r), 'Weight = amount ÷ total of all the amounts.')); });
    S.slice(1).forEach((r) => L.push(m2('t6-swap-' + r, 'D6', sum((q) => t(q, T, q === r ? r - 1 : q === r - 1 ? r : q)), `You swapped the betas of the ${nm(r - 1)} and the ${nm(r)}. Each amount must be multiplied by the beta of its own investment.`, F)));
    if (n < 6) L.push(m2('t6-w-sub', 'D2', Object.fromEntries(S.map((r) => ['D' + r, `=B${r}/${T0}`])), 'You divided by the total WITHOUT the Treasury bills. The money in the bills is part of the portfolio too, so the total is all the amounts.', 'Weight = amount ÷ total of all the amounts.'));
    const F7 = 'Expected return = risk-free rate + portfolio beta × market risk premium.'; L.push(m2('t6-bill-one', 'D6', `${sum((q) => t(q))}+B${n}/${T}*1`, one, 'Weight × beta of the Treasury bills = weight × 0 = 0. When this part stands in a cell of its own, multiply by 0 there. Then only the parts of the three shares are left in the sum.'), m2('r6-no-rf', 'D7', `=D6*${p}`, 'The risk-free rate is missing. Beta times the premium is only the EXTRA return for the risk. It comes on top of the risk-free rate.', F7), m2('r6-prem', 'D7', `=${rf}+D6*(${p}-${rf})`, 'You took the risk-free rate off the market risk premium. The premium is already the market return minus the risk-free rate, so nothing more is taken off.', F7), m2('r6-bracket', 'D7', `=(${rf}+D6)*${p}`, 'You added the risk-free rate to the beta first. Beta multiplies only the premium. The risk-free rate is added on its own.', F7), m2('r6-both', 'D7', `=D6*(${rf}+${p})`, 'You multiplied the risk-free rate by beta too. Beta multiplies only the premium. The risk-free rate is added in full.', F7), m2('r6-nobeta', 'D7', `=${rf}+${p}`, 'The beta is not used. Then you get the return of the whole market, and not that of this portfolio.', F7), m2('r6-swap', 'D7', `=${p}+D6*${rf}`, 'You swapped the risk-free rate and the premium. Beta multiplies the premium.', F7));
    return [...L, lay];
  },
  'mix-riskfree': (ex, d) => {
    const er = d.at(/Expected return/), beta = d.at(/Beta of the share/), rf = d.at(/Risk-free/), tb = d.at(/Target portfolio beta/), w = pn5(d.raw[tb]) / pn5(d.raw[beta]), F = 'Expected return = weight × share return + (1 − weight) × risk-free rate.';
    const why = w > 1 ? 'The risk-free part has the wrong sign. The weight in the share is above 100%, so you BORROW the extra money. You pay interest on it, and that makes the return smaller. The weight of the risk-free part is 1 − weight in the share. This is a negative number here, so adding this part takes the interest off by itself. With weight − 1, or with a minus in front, the interest is added to your return.' : 'The risk-free part has the wrong sign. The money that is not in the share earns the risk-free rate, so this part must make the return bigger. Its weight is 1 − weight in the share. With weight − 1, or with a minus in front, this part is taken off.';
    return [{ patch: 'r-minus-safe', why, fix: F }, m2('w6-gap', 'D1', `=${tb}-${beta}`, 'You subtracted the two betas. The portfolio beta is the weight times the beta of the share (the risk-free part has beta 0). So to find the weight you divide.', 'Weight = target beta ÷ beta of the share.'), m2('r6-target', 'D2', `=${rf}+${tb}*(${er}-${rf})`, 'You multiplied the extra return of the share by the target beta. But this extra return already contains the beta of the share. So multiply it by the WEIGHT in the share.', F)];
  },
};
SIX['capm-solve'] = (ex, d) => (/Risk-free/.test(JSON.stringify(ex.data)) ? [] : [m2('c6-diff', 'D4', `=${d.at(/Expected return of the share/)}-${d.at(/Expected market return/)}`, 'You only subtracted the two returns. Beta is not used at all. The CAPM says: share return = risk-free rate + beta × (market return − risk-free rate). You must solve this for the risk-free rate.', 'Risk-free rate = (share return − beta × market return) ÷ (1 − beta).')]);
// ---- round 7 ----
const SEVEN = {
  'capm-solve': (ex, d) => {
    const er = d.at(/Expected return of the share/), o = (i, st, x, why, fix) => m2('c7-' + i, st, typeof x === 'string' ? '=' + x : x, why, fix), nm = (n) => ({ names: n });
    if (!d.has(/Beta/)) { // beta is asked
      const rf = d.at(/Risk-free rate/), rm = d.at(/Expected market return/), F = 'Beta = (share return − risk-free rate) ÷ (market return − risk-free rate).';
      return [o('ratio-prem', 'D3', `${er}/(${rm}-${rf})`, 'In the top part you used the whole return of the share. Take the risk-free rate off there too: beta compares the EXTRA return of the share with the extra return of the market.', F), o('ratio-top', 'D3', `(${er}-${rf})/${rm}`, 'In the bottom part you used the whole market return. Take the risk-free rate off there too: beta compares the EXTRA return of the share with the extra return of the market.', F),
        o('gap', 'D3', `${er}-${rm}`, 'You only subtracted, so your number is the gap between the return of the share and the return of the market. Beta is not a return. It says how many times the extra return of the market the share gives, so you divide.', F), o('gap-rm', 'D3', `(${er}-${rm})/${rm}`, 'You worked out how much more the share gives than the market, in percent of the market return. The risk-free rate is not used at all. Beta compares the returns ABOVE the risk-free rate.', F),
        o('gap-prem', 'D3', `(${er}-${rm})/(${rm}-${rf})`, 'In the top part you took off the market return. There you must take off the risk-free rate, just like in the bottom part.', F), o('forward', 'D3', `${rf}+${er}*(${rm}-${rf})`, 'You put the return of the share in the place of beta in the CAPM formula. But the share return is the RESULT of that formula, and beta is what you look for. So you must turn the formula around.', F), o('minus-only', 'D3', `${er}-${rf}/(${rm}-${rf})`, 'The brackets around the top part are missing. Excel then divides only the risk-free rate.', F), o('minus-bot', 'D3', `(${er}-${rf})/${rm}-${rf}`, 'The brackets around the bottom part are missing. Excel then divides by the market return alone and takes the risk-free rate off at the end.', F),
        o('times', 'D3', `(${er}-${rf})*(${rm}-${rf})`, 'You multiplied the two extra returns. Beta says how many times one fits in the other, so you divide.', F), { patch: 'beta-market-for-share', why: 'Your beta is exactly 1, because the top part and the bottom part of your division are the same number. The top part belongs to the SHARE and the bottom part to the MARKET. So they need two different returns.', fix: F }, o('rf-ratio', 'D3', `${er}/${rf}`, 'You divided the share return by the risk-free rate. Beta compares the share with the MARKET, and only the parts above the risk-free rate.', F)];
    }
    const b = d.at(/Beta/);
    if (d.has(/Risk-free rate/)) { // the market return and the premium are asked
      const rf = d.at(/Risk-free rate/), F = 'Expected market return = risk-free rate + (share return − risk-free rate) ÷ beta.', FP = 'Market risk premium = (share return − risk-free rate) ÷ beta.', q = (i, st, x, w) => o(i + (st === 'D1' ? '+' : ''), st, x, w, st === 'D1' ? FP : F); // (the + keeps a wrong premium, which is an answer of its own, out of the text of the first answer)
      return [q('share-as-market', 'D2', `${rf}+${b}*(${er}-${rf})`, `You put the return of the SHARE into the CAPM in the place of the market return. But the share return is the result of that formula: share return = risk-free rate + beta × premium. Here you must go back: DIVIDE the extra return of the share by beta to get the premium, and do not multiply.`),
        q('all-by-beta', 'D2', `${er}/${b}`, 'You divided the whole return of the share by beta. Beta works only on the part ABOVE the risk-free rate. So first take the risk-free rate off, then divide, then add it again.'), q('all-times-beta', 'D2', `${er}*${b}`, 'You multiplied the return of the share by beta. You must go back from the share to the market, so you divide, and only the part above the risk-free rate.'), q('plus-both', 'D2', `(${er}+${rf})/${b}`, 'You added the risk-free rate to the share return before you divided. First take it OFF, divide by beta, and then add it.'), q('bracket', 'D2', `${rf}+${er}-${rf}/${b}`, 'The brackets around (share return − risk-free rate) are missing. Excel then divides only the risk-free rate by beta.'), q('minus-end', 'D2', `(${er}-${rf})/${b}-${rf}`, 'You took the risk-free rate off at the end. The market return is the premium PLUS the risk-free rate.'), q('gap-end', 'D2', `${er}-${rf}`, 'This is the extra return of the share. To get the market return, divide it by beta and then add the risk-free rate.'), q('rf-beta', 'D2', `${er}-${b}*${rf}`, 'You multiplied the risk-free rate by beta. Beta works only on the premium.'),
        q('share-extra', 'D1', { D1: `=${er}-${rf}` }, 'This is the extra return of the SHARE, and that is beta times the premium. The premium itself belongs to the market, so there must be no beta left in it: divide the extra return of the share by beta. (Market return − risk-free rate gives the same number.)'), q('p-times', 'D1', `(${er}-${rf})*${b}`, 'You multiplied by beta. The extra return of the share IS already beta times the premium. To get the premium back, divide by beta.'), q('p-bracket', 'D1', `${er}-${rf}/${b}`, 'The brackets around (share return − risk-free rate) are missing. Excel then divides only the risk-free rate by beta.'), q('p-by-er', 'D1', `(${er}-${rf})/${er}`, 'You divided by the return of the share. To get the premium, divide the extra return of the share by its BETA.'), q('p-by-rf', 'D1', `(${er}-${rf})/${rf}`, 'You divided by the risk-free rate. To get the premium, divide the extra return of the share by its BETA.'), q('p-whole', 'D1', `${er}/${b}`, 'You divided the whole return of the share by beta. Beta works only on the part ABOVE the risk-free rate, so take the risk-free rate off first.'), q('p-turned', 'D1', `${b}/(${er}-${rf})`, 'You divided the wrong way round. The premium is the extra return divided by beta.'), q('p-is-market', 'D1', `${rf}+(${er}-${rf})/${b}`, 'This is the whole market return. The premium is only the part above the risk-free rate.'), q('p-beta-rf', 'D1', `${er}-${b}*${rf}`, 'You multiplied the risk-free rate by beta. The premium is the extra return of the share (share return − risk-free rate) divided by beta.'), q('p-minus1', 'D1', `(${er}-${rf})/(${b}-1)`, 'You divided by beta minus 1. The extra return of the share is beta times the premium, so divide by the whole beta.')];
    }
    // the risk-free rate is asked
    const rm = d.at(/Expected market return/), F = 'Risk-free rate = (share return − beta × market return) ÷ (1 − beta).', P = 'Market risk premium = (share return − market return) ÷ (beta − 1).', G = 'Risk-free rate = expected market return − market risk premium.', two = ' The share gets beta times the premium and the market gets it once. So the gap between the two returns is (beta − 1) times the premium.';
    const p = (i, x, w) => o('prem-' + i, 'H7', x, w, P), prem = [p('gap', `${er}-${rm}`, 'You used the gap between the share return and the market return as the market risk premium. That is not the premium.' + two), p('gap-turned', `${rm}-${er}`, 'You used the gap between the market return and the share return as the market risk premium. That is not the premium.' + two), p('share-beta', `${er}/${b}`, 'You divided the whole return of the share by beta and used it as the market risk premium. But the share return also contains the risk-free rate, so this is not the premium.' + two), p('gap-beta', `(${er}-${rm})/${b}`, 'You divided the gap between the two returns by beta.' + two + ' Divide by beta − 1.'), p('gap-times', `(${er}-${rm})*${b}`, 'You multiplied the gap between the two returns by beta.' + two + ' Divide by beta − 1.'), p('market-beta', `${rm}/${b}`, 'You divided the market return by beta and used it as the market risk premium. The market itself has a beta of 1, so the beta of the share does not belong there.' + two), p('beta-market', `${rm}*${b}`, 'You multiplied the whole market return by beta and used it as the market risk premium. The market return also contains the risk-free rate, so this is not the premium.' + two), p('sign', `(${er}-${rm})/(1-${b})`, 'The sign is wrong: you used 1 − beta in the bottom part and share minus market in the top part. Both parts must go the same way round.' + two)];
    const names = { H7: 'Market risk premium: the share return minus the market return, divided by (beta minus 1)' }, H7 = `=(${er}-${rm})/(${b}-1)`, E = (i, x, w) => o('rf-' + i, 'D4', x, w, G);
    const bn = pn5(d.raw[b]), b1 = Math.round(bn * 10 + 1e-9) / 10, bt = b1 !== bn && b1 !== 1 ? [o('no-beta-round', 'D4', `(${er}-${rm})/(1-${b1})`, `There are two mistakes here. One: the beta is missing in the top part. The market return must be multiplied by beta before you take it off. Two: your sheet works with a rounded beta of ${b1}. Use the exact beta of the question.`, F)] : [];
    return [...bt, o('bracket-top', 'D4', `${er}-${b}*${rm}/(1-${b})`, 'The brackets around the top part are missing. Excel then divides only beta × market return.', F), o('bracket-bot', 'D4', `(${er}-${b}*${rm})/1-${b}`, 'The brackets around (1 − beta) are missing. Excel then divides by 1 and takes beta off at the end.', F), o('beta-1', 'D4', `(${er}-${b}*${rm})/(${b}-1)`, 'The sign is wrong. In the bottom part you wrote beta − 1, but with share return − beta × market return in the top part it must be 1 − beta.', F), o('no-divide', 'D4', `${er}-${b}*${rm}`, 'You stopped too early. Share return − beta × market return is (1 − beta) times the risk-free rate. So you must still divide by (1 − beta).', F), o('by-beta', 'D4', `(${er}-${b}*${rm})/${b}`, 'You divided by beta. Share return − beta × market return is (1 − beta) times the risk-free rate, so divide by (1 − beta).', F),
      o('one-plus', 'D4', `(${er}-${b}*${rm})/(1+${b})`, 'You divided by 1 + beta. Share return − beta × market return is (1 − beta) times the risk-free rate, so divide by 1 MINUS beta.', F), o('no-beta-top', 'D4', `(${er}-${rm})/(1-${b})`, 'The beta is missing in the top part. The market return must be multiplied by beta before you take it off.', F), o('capm-share', 'D4', `${rm}+${b}*(${er}-${rm})`, 'You used the CAPM formula with the numbers in the wrong places: the market return stands where the risk-free rate belongs. But the risk-free rate is what you look for. So write the CAPM with the unknown in it, and solve it for the risk-free rate.', F), o('capm-share2', 'D4', `${er}+${b}*(${rm}-${er})`, 'You used the CAPM formula with the numbers in the wrong places: the share return stands where the risk-free rate belongs. But the share return is the RESULT of the CAPM, and the risk-free rate is what you look for.', F), o('market-by-beta', 'D4', `${er}-${rm}/${b}`, 'You divided the market return by beta and took it off the share return. In the CAPM the market return is MULTIPLIED by beta. And then share return − beta × market return is only (1 − beta) times the risk-free rate, so you must still divide by (1 − beta).', F), o('forward', 'D4', `${b}*${rm}`, 'You multiplied the market return by beta. That is not the risk-free rate, but only a part of the way to it.', F),
      { alt: { H7, D4: `=${rm}-H7` }, ...nm(names), lib: [...prem, E('plus', `${rm}+H7`, 'You added the premium to the market return. The market return already contains the premium, so take it off.'), E('share', `${er}-H7`, 'You took the premium off the return of the SHARE without beta. The share has beta times the premium. Take the premium off the MARKET return.'), E('only', 'H7', 'This is the market risk premium. The risk-free rate is the market return minus this premium.'), E('m-beta', `${rm}-${b}*H7`, 'You took beta times the premium off the market return. The market has a beta of 1, so take the premium off once.')] },
      { alt: { H7, D4: `=${er}-${b}*H7` }, ...nm(names), lib: prem.map((e) => ({ ...e, id: e.id + '-s' })) }];
  },
  'two-assets': (ex) => {
    const F = 'Market risk premium = difference between the two expected returns ÷ difference between the two betas.', w = 'You divided the wrong way round: the difference between the betas by the difference between the returns. The premium says how much extra RETURN you get for 1 more beta. So the returns go on top and the betas below.';
    return [m2('t7-turned', 'D1', '=(B2-B3)/(C2-C3)', w, F), m2('t7-turned-100', 'D1', '=(B2-B3)/(C2-C3)/100', w + ' Then you also do not need to divide by 100.', F)];
  },
  'mean-sd': (ex, d) => {
    const R = Object.keys(d.raw).filter((c) => /^B\d+$/.test(c)), n = R.length, mu = r12(R.reduce((a, c) => a + pn5(d.raw[c]), 0) / n), all = (f) => Object.fromEntries(R.map((c, i) => ['E' + (i + 1), '=' + f(`${c}-${mu}`)])), FS = 'Squared distance = (return − average)^2.', FV = `Variance = sum of the squared distances ÷ (${n} − 1).`, o = (i, x, w) => m2('m7-' + i, 'E1', all(x), w, FS);
    const abs = 'You only took the minus signs away (ABS) and did not square the distances. The variance needs the SQUARE of every distance, so that a big distance counts more than a small one.', avg = `You took the plain average, so you divided by ${n}. These are past returns, a sample. Then you divide by the number of returns minus 1.`;
    const rg = `${R[0]}:${R[n - 1]}`;
    return [m2('m7-range', 'D3', `=MAX(${rg})-MIN(${rg})`, 'You took the highest return minus the lowest one. That is called the range. It uses only two of the years. The variance uses the distance of EVERY year from the average.', 'Variance = sum of (return − average)^2 of all the years ÷ (number of years − 1), or =VAR.S on the returns.'), m2('m7-range-sd', 'D4', `=MAX(${rg})-MIN(${rg})`, 'You took the highest return minus the lowest one. That is called the range. It uses only two of the years. The standard deviation is the square root of the variance.', 'Standard deviation = SQRT(variance).'),
      { alt: { ...all((x) => `(${x})^2`), D2: `=SUM(E1:E${n})`, D3: `=D2/${n - 1}` }, names: {}, lib: [o('abs', (x) => `ABS(${x})`, abs), o('raw', (x) => x, 'You did not square the distances. Then plus and minus cancel out.'), o('twice', (x) => `(${x})*2`, 'You multiplied the distances by 2. Squared means the distance times itself.'), m2('m7-n', 'D3', `=D2/${n}`, avg, FV), m2('m7-sum', 'D3', '=D2', 'This is only the sum. You must still divide it by the number of returns minus 1.', FV)] }];
  },
  // the growth factors typed by hand (1.29, 1.09): one of a year with a loss is typed as a gain (1.06 for minus 6%)
  'geometric': (ex, d, ref) => {
    const E = Object.keys(ref.cells).filter((c) => /^E\d+$/.test(c)), rs = E.map((e) => (String(ref.cells[e]).match(/([A-Z]\d+)$/) || [])[1]); if (!rs.every(Boolean)) return [];
    const T = Object.fromEntries(E.map((e, i) => [e, `=${r12(1 + pn5(d.raw[rs[i]]))}`]));
    return E.map((e, i) => (pn5(d.raw[rs[i]]) < 0 ? { alt: { ...T, [e]: `=1+${rs[i]}` }, names: {}, alone: true, lib: [m2('f7-sign-' + (i + 1), e, `=1-${rs[i]}`, `You lost the minus sign of year ${i + 1}. In this year the investment LOST money, so its growth factor must be below 1. Now your sheet counts the year as a gain.`, 'Growth factor = 1 + return. With a negative return this is below 1.')] }
      : pn5(d.raw[rs[i]]) > 0 && pn5(d.raw[rs[i]]) < 0.1 ? { alt: { ...T, [e]: `=1+${rs[i]}` }, names: {}, alone: true, lib: [m2('f7-ten-' + (i + 1), e, `=1+10*${rs[i]}`, `The growth factor of year ${i + 1} is much too big. A return below 10% starts with a 0 behind the point: 9% is 0.09, so its growth factor is 1.09 and not 1.9.`, 'Growth factor = 1 + return.')] } : null)).filter(Boolean);
  },
};
Object.keys(SEVEN).forEach((id) => { const f = SIX[id]; SIX[id] = (ex, d, ref) => { const n = SEVEN[id](ex, d, ref), o = f ? f(ex, d, ref) : []; return id === 'geometric' ? [...o, ...n] : [...n, ...o]; }; });
// ---- round 8 ----
const EIGHT = {
  'portfolio-scenario': (ex, d) => {
    const W = Object.keys(d.raw).find((c) => c[0] === 'A' && /^weights?$/i.test(String(d.raw[c]).trim())); if (!W) return [];
    const r = W.slice(1), cs = ['C', 'D', 'E', 'F'].filter((c) => pn5(d.raw[c + r]) > 0), w = cs.map((c) => pn5(d.raw[c + r])), F = 'Return in one state = the weight of each share × its return, added up.';
    return cs.flatMap((c, i) => Array.from({ length: 19 }, (_, k) => +((k + 1) / 20).toFixed(2)).filter((x) => w.every((y) => Math.abs(x - y) > 1e-9)).map((x) => m2(`k8-w-${c}-${x}`, 'F2', '=' + cs.map((q, j) => `${j === i ? x : w[j]}*${q}2`).join('+'), `The weight of share ${d.raw[c + '1']} is typed in as ${x}, but the question gives ${w[i]}.`, F + ' Click the cells with the weights instead of typing them.')));
  },
  'portfolio-beta': (ex, d) => {
    const R = Array.from({ length: ex.data.length - 1 }, (_, i) => i + 2).filter((r) => d.raw['A' + r] && +String(d.raw['B' + r]).replace(/,/g, '') > 100), n = R[R.length - 1], S = R.filter((r) => String(d.raw['C' + r] ?? '').trim() !== ''), am = (r) => +String(d.raw['B' + r]).replace(/,/g, ''), nm = (r) => String(d.raw['A' + r]).toLowerCase(), T = `SUM(B${R[0]}:B${n})`;
    const swap = S.length > 1 ? S.flatMap((r) => R.filter((q) => q !== r && am(q) !== am(r)).map((q) => m2(`r8-row-${r}-${q}`, 'D6', '=' + S.map((x) => `B${x === r ? q : x}/${T}*C${x}`).join('+'), `The beta of the ${nm(r)} is multiplied by the weight of the ${nm(q)}. Every beta must go with the weight of its OWN investment, so look at the cell where you worked out the weight of the ${nm(r)}: it must use the amount in B${r}.`, `Weight of the ${nm(r)} = B${r} ÷ total amount.`))) : [];
    const w = (r) => am(r) / R.reduce((s, x) => s + am(x), 0), rnd = [1, 2].map((k) => S.map((r) => +w(r).toFixed(k))).filter((v) => v.some((x, i) => Math.abs(x - w(S[i])) > 1e-9)).map((v, i) => m2('r8-round-' + i, 'D6', '=' + v.map((x, j) => `${x}*C${S[j]}`).join('+'), `You typed weights that are rounded (${v.join(', ')}). The rounding makes your portfolio beta a little wrong, and the next step works with it again.`, 'Weight = amount ÷ total amount. Let the sheet work it out instead of typing it.'));
    return [...swap, ...rnd, { patch: 'beta-average-with-tbill', why: 'You gave every investment the same weight, so you have the plain average of the four betas (with 0 for the Treasury bills). But the amounts are different. An investment with more money in it must count more.', fix: 'Weight of each investment = its amount ÷ the total amount. Multiply each beta by its own weight and add these up.' }];
  },
  'mix-riskfree': (ex, d) => {
    const w = pn5(d.raw[d.at(/Target portfolio beta/)]) / pn5(d.raw[d.at(/Beta of the share/)]);
    const one = m2('w8-less-one', 'D1', `=${d.at(/Target portfolio beta/)}/${d.at(/Beta of the share/)}-1`, 'You subtracted 1. Target beta ÷ share beta already is the weight in the share. Only the weight of the risk-free part uses a 1: it is 1 minus this weight.', 'Weight in the share = target portfolio beta ÷ beta of the share.');
    return w > 1 ? [one, { patch: 'r-share-part-only', why: 'You counted only the share part. The weight in the share is above 100%, so you put in more money than you have: the rest is borrowed. You pay interest on the borrowed money, and this cost is missing in your formula.', fix: 'Add (1 − weight) × risk-free rate. Here 1 − weight is negative, so this part takes the interest off.' }] : [one];
  },
  'scenario': (ex, d) => {
    const R = Array.from({ length: ex.data.length - 1 }, (_, i) => i + 2).filter((r) => /%/.test(String(d.raw['C' + r]))), nm = (r) => String(d.raw['A' + r]).toLowerCase(), F = 'Probability × (return − expected return)^2.', L = R[R.length - 1];
    const lib = R.flatMap((r) => { const o = (i, x, w) => m2(`k8-${i}-${r}`, 'K' + r, '=' + x, w, F), h = `(C${r}-D1)`, s = `In the row of the state “${nm(r)}” `, sq = 'The variance needs the SQUARE of the distance (the distance times itself). Then a distance below the average becomes positive too, and a big distance counts more.';
      return [o('nosq', `B${r}*${h}`, s + 'the distance from the expected return is not squared. ' + sq), o('nosq-neg', `-B${r}*${h}`, s + 'you put a minus in front to make the number positive, and the distance is not squared. ' + sq), o('nop', `${h}^2`, s + 'the probability is missing. A state counts only as much as it is likely, so multiply the squared distance by the probability.'), o('neg', `-B${r}*${h}^2`, s + 'there is a minus in front. A squared distance is never negative, and all the parts of the variance are added.'), o('nomean', `B${r}*C${r}^2`, s + 'you squared the return itself. First take the expected return off, then square.'), o('pin', `(B${r}*${h})^2`, s + 'you squared the probability too. Only the distance is squared.'), o('dbl', `B${r}*${h}*2`, s + 'you multiplied the distance by 2. Squaring means the distance times itself.')]; });
    return [{ alt: { ...Object.fromEntries(R.map((r) => ['K' + r, `=B${r}*(C${r}-D1)^2`])), D2: `=SUM(K2:K${L})` }, names: { ...Object.fromEntries(R.map((r) => ['K' + r, `Part of the variance, ${nm(r)}: the probability times the squared distance from the expected return`])), D2: 'Variance: the parts of all states added up' }, lib }];
  },
};
Object.keys(EIGHT).forEach((id) => { const f = SIX[id]; SIX[id] = (ex, d, ref) => [...EIGHT[id](ex, d, ref), ...(f ? f(ex, d, ref) : [])]; });
// SUM of all the amounts typed as one number (160000)
const lit5 = (id, alts, own, cells, raw) => {
  if (id !== 'portfolio-beta') return []; const m = /SUM\((B2:B\d+)\)/.exec(cells.D2 || ''); if (!m) return []; const n = +m[1].split('B')[2], num = (k) => { let s = 0; for (let r = 2; r <= k; r++) s += +String(raw['B' + r]).replace(/,/g, ''); return +s.toPrecision(12); };
  const rep = (f) => String(f).split(`SUM(B2:B${n})`).join(num(n)).split(`SUM(B2:B${n - 1})`).join(num(n - 1)), M = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, rep(f)])), lib = (l) => l.map((e) => ({ ...e, wrong: undefined, over: M(over1(e)) }));
  const solo = own.filter((e) => over1(e)[e.step] !== undefined);
  const own1 = Object.keys(raw).filter((c) => /^B\d+$/.test(c) && +c.slice(1) > 1 && +c.slice(1) < n).flatMap((c) => { const r = +c.slice(1), v = +String(raw[c]).replace(/,/g, ''), S = Array.from({ length: n - 2 }, (_, i) => i + 2); return own.filter((e) => e.id === 't6-one-sub-' + r).map((e) => ({ ...e, id: e.id + '-t', wrong: undefined, over: { D6: '=' + S.map((q) => (q === r ? `(${v * 2}/${num(n - 1) * 2})*C${q}` : `B${q}/${num(n)}*C${q}`)).join('+') } })); });
  return [{ alt: M(cells), names: {}, lib: [...own1, ...lib(solo)] }, ...alts.filter((a) => a.lit).map((a) => ({ alt: M({ ...a.alt, ...Object.fromEntries(Object.entries(cells).filter(([c]) => a.alt[c] === undefined)) }), names: a.names, lib: lib([...a.lib, ...solo.filter((e) => /^D[67]$/.test(e.step) && !/D[2-5]/.test(String(over1(e)[e.step])))]) }))];
};
Object.keys(SIX).forEach((id) => { const f = FIVE[id]; FIVE[id] = (ex, d, ref) => [...SIX[id](ex, d, ref), ...(f ? f(ex, d, ref) : [])]; });
// round 5: these mistakes come first in the list. { patch: id, why, fix } gives an older entry a better text
const withFive = (id, ex, d, ref, own0) => { const l = (FIVE[id] ? FIVE[id](ex, d, ref) : []).filter(Boolean), P = l.filter((e) => e.patch); return { own: [...l.filter((e) => !e.patch && !e.alt), ...own0], alts: l.filter((e) => e.alt), txt: (e) => { const p = P.find((q) => q.patch === e.id); return p ? { ...e, why: p.why, fix: p.fix } : e; } }; };
const r12 = (x) => +x.toPrecision(12);
// two turned signs give the right number again
const TWICE = /^D3\/in\/k8-|^mkt-minus-order\/after\/xr-turned$|^c7-rf-plus\/after\/c7-prem-sign$/;
const extend = (id, f) => (ex, d, ref) => {
  const five = withFive(id, ex, d, ref, f(ex, d, ref) || []), own0 = five.own, more = MORE[id] ? MORE[id](ex, d, ref) : [], ids = new Set();
  const L = [...own0, ...more, ...(MORE2[id] ? MORE2[id](ex, d, ref) : [])].filter((e) => e.alt || (!ids.has(e.id) && ids.add(e.id))).concat(five.alts).map((e) => (e.alt ? e : five.txt(e))), own = L.filter((e) => !e.alt), alts = L.filter((e) => e.alt), skip = NOPAIR[id];
  const lt = later(own, ref.cells, skip);
  const ty = typed([...own, ...lt], ref.cells, d.raw, skip);
  // the first layout is the model itself: it holds the mistakes made here, so that they do not mix with the other layouts;
  // the second one is the model with all numbers typed in
  // the last of the three is the model with the later steps first: one wrong number can belong to two steps, and then the later step gets its turn
  const all0 = [...own, ...lt, ...pairs(own.filter((e) => !e.solo || e.pair), ref.cells, skip, d.raw), ...ty.mixed], back = Object.fromEntries(Object.entries(ref.cells).reverse());
  // (the list outside the layouts stays empty: it would be added to every layout, also to the typed one, where it does not fit)
  const out = [{ alt: { ...ref.cells }, names: {}, lib: all0 },
    ...(ty.all ? [{ alt: ty.all, names: {}, lib: ty.full }] : []), { alt: back, names: {}, lib: all0 },
    ...(ty.all ? [{ alt: Object.fromEntries(Object.entries(ty.all).reverse()), names: {}, lib: ty.full }] : []),
    ...alts.map((a) => { const cells = { ...a.alt }, al = a.lib || []; Object.keys(ref.cells).forEach((c) => { if (cells[c] === undefined) cells[c] = ref.cells[c]; });
      // here a cell can stand before the one it follows in the model: a mistake written with a later cell does not fit then
      const fit = a.alone ? [] : own.filter((e) => { if (a.lit && e.step === 'D7' && /D[2-5]/.test(String(over1(e).D7))) return false; const o = over1(e), w = { ...cells, ...o }; return !upsOf(w, e.step).has(e.step); });
      return { ...a, lib: [...al, ...fit, ...later([...al, ...fit], cells, skip), ...pairs([...al, ...fit.filter((e) => !e.solo || e.pair)], cells, skip, d.raw, new Set(al.map((e) => e.id)))].filter((e) => !TWICE.test(e.id)) }; }), ...lit5(id, alts, own, ref.cells, d.raw)];
  // the premium is an answer of its own here: a wrong premium must not come into the text of the first answer (see alsoWrong in libcheck.js: it skips entries with over)
  return id === 'capm-solve' && ref.answers.length === 2 ? out.map((a) => ({ ...a, lib: a.lib.map((e) => (e.step === 'D1' && !/\+/.test(e.id) ? { ...e, wrong: undefined, over: over1(e) } : e)) })) : out;
};
// ==== round 11 (see last.js) ====
const ELEVEN = {
  'real-premium': (ex, d) => { const inf = d.at(/^Inflation/), t = d.at(/Treasury bill/); return [{ alt: { K1: `=${t}`, D3: '=D1-K1' }, names: { K1: 'Return of the Treasury bill, as it is in the question' }, lib: [e11('bill-real', 'K1', `=(1+${t})/(1+${inf})-1`, 'You took the inflation out of the Treasury bill return, but not out of the average return of the shares. Then you compare two different kinds of return. The risk premium here is the normal average return minus the normal Treasury bill return.', 'Risk premium = average return − Treasury bill return, both as they are in the question.')] }]; },
  'holding-return': (ex, d, ref) => {
    const n = d.at(/^Shares/), p = d.at(/^Purchase price/), v = d.at(/^Dividend per share/), q = d.at(/^Price today/), nm = { J1: 'Money paid for all the shares: number of shares times the purchase price' };
    const none = Math.abs(+d.raw[q] + +d.raw[v] - +d.raw[p]) < 1e-6, gain = (f) => (none ? ref.cells.D4 : f); // no gain at all: 0 and a tiny rounding rest would not match
    return [{ alt: { J1: `=${n}*${p}`, J2: `=${n}*(${q}+${v})`, D4: gain('=J2-J1') }, names: { ...nm, J2: 'Everything you have today: the value of the shares plus the dividends' }, lib: [e11('gain-no-dividend', 'J2', `=${n}*${q}`, 'This is only the value of the shares today. You also got a dividend for every share, and that money is part of your gain.', 'Number of shares × (price today + dividend per share).')] },
      { alt: { J1: `=${n}*${p}`, D4: gain('=D3*J1') }, names: nm, lib: [e11('gain-base-today', 'J1', `=${n}*${q}`, 'You used the price of today. The total return is a part of the money you PAID, so this cell needs the purchase price.', 'Money paid = number of shares × purchase price.')] }];
  },
  // 1 minus the weight in the share is a right cell (the risk-free part). So the mistake "weight of the safe part" may only be seen in the first answer, and swapped weights have their own layouts
  'mix-riskfree': (ex, d) => {
    const er = d.at(/Expected return/), beta = d.at(/Beta of the share/), rf = d.at(/Risk-free/), tb = d.at(/Target portfolio beta/), F = 'Expected return = weight in the share × share return + risk-free weight × risk-free rate.', W = 'The two weights have changed places. The share return must go with the weight in the share, and the risk-free rate with the weight of the risk-free part.';
    const nK = { K1: 'Weight of the risk-free part: 1 minus the weight in the share' };
    return [{ alt: { D1: `=${tb}/${beta}`, K1: '=1-D1', D2: `=D1*${er}+K1*${rf}` }, names: nK, lib: [e11('swap-weights', 'D2', `=K1*${er}+D1*${rf}`, W, F)] },
      { alt: { D1: `=${tb}/${beta}`, K1: '=1-D1', K2: `=D1*${er}`, K3: `=K1*${rf}`, D2: '=K2+K3' }, names: { ...nK, K2: 'Part of the return from the share: weight in the share times the share return', K3: 'Part of the return from the risk-free investment: its weight times the risk-free rate' }, lib: [
        e11('swap-parts', 'K2', { K2: `=K1*${er}`, K3: `=D1*${rf}` }, W, F), e11('swap-part-share', 'K2', `=K1*${er}`, 'You multiplied the share return by the weight of the RISK-FREE part. The share return goes with the weight in the share.', F), e11('swap-part-safe', 'K3', `=D1*${rf}`, 'You multiplied the risk-free rate by the weight in the SHARE. The risk-free rate goes with the rest of the money.', F)] },
      { alt: { D1: `=${tb}/${beta}`, D2: `=${tb}/${beta}*${er}+(1-${tb}/${beta})*${rf}` }, names: {}, lib: [e11('safe-weight', 'D1', `=1-${tb}/${beta}`, 'You found the weight of the SAFE asset. The question asks for the part in the share, which is target beta / share beta.', 'Weight in the share = target portfolio beta / beta of the share (without 1 −).')] }];
  },
  'mean-sd': (ex, d, ref) => {
    const c = Object.keys(ref.cells).filter((q) => /^E\d/.test(q)).map((q) => (String(ref.cells[q]).match(/[A-Z]\d+/) || [])[0]), k = c.length, rg = `${c[0]}:${c[k - 1]}`, H = c.map((_, i) => `H${i + 1}`), hr = `H1:H${k}`;
    const F = 'Square every distance first. Variance = sum of the squared distances / (number of years − 1).', no2 = 'You used the distances as they are. The variance needs each distance SQUARED (^2), before you add them up.';
    const D = { D2: H.map((h) => `${h}^2`).join('+') };
    return [{ alt: { ...Object.fromEntries(c.map((q, i) => [`H${i + 1}`, `=ABS(${q}-D1)`])), ...Object.fromEntries(c.map((_, i) => [`E${i + 1}`, `=H${i + 1}^2`])) }, names: Object.fromEntries(c.map((_, i) => [`H${i + 1}`, `Distance from the average, year ${i + 1}, without its sign`])), lib: [
      e11('abs-avg', 'D3', { D3: `=AVERAGE(${hr})` }, two(no2, 'You divided by the number of years. For returns of the past, divide by the number of years minus 1.'), F), e11('abs-avg1', 'D3', `=SUM(${hr})/(COUNT(${rg})-1)`, no2, F), e11('abs-sum', 'D3', `=SUM(${hr})`, two(no2, 'You did not divide the sum by the number of years minus 1.'), F), e11('abs-avg2', 'D3', `=AVERAGE(${hr})^2`, 'You took the average of the distances first and squared it after. Each distance must be squared FIRST.', F),
    ].map((e) => ({ ...e, raw: `=(${D.D2})/(COUNT(${rg})-1)` })).map(({ raw: _, ...e }) => e) }];
  },
  'geometric': (ex, d, ref) => {
    const cs = []; for (let i = 1; d.has(new RegExp(`Return year ${i}$`)); i++) cs.push(d.at(new RegExp(`Return year ${i}$`)));
    const T = cs.length, G = cs.map((c) => `(1+${c})`), F = 'Growth factor of a year = 1 + its return. A loss is a return below zero, so the factor is below 1.', Fg = 'Geometric average = (all growth factors multiplied)^(1/number of years) − 1.', out = [];
    const neg = cs.map((c, i) => [c, i]).filter(([c]) => String(d.raw[c]).trim()[0] === '-');
    neg.forEach(([c, i]) => { const p = `=${G.map((g, j) => (j === i ? `(1-${c})` : g)).join('*')}`, y = `Year ${i + 1} was a year with a LOSS, but your number treats it as a gain. The minus sign is lost: a loss of 20% gives the factor 0.8, not 1.2.`;
      out.push(e11(`loss-as-gain-${i + 1}`, 'D2', p, y, F)); [[1 / 1, `${T}-1`, 'You also counted one year too few in the root.'], [2, `${T}+1`, 'You also counted one year too many in the root.']].forEach(([m, n, w]) => out.push(e11(`loss-root-${i + 1}-${m}`, 'D3', `=(${p.slice(1)})^(1/(${n}))-1`, two(y, w.replace('also ', '')), `${F} ${Fg}`))); });
    if (T > 2) cs.forEach((c, i) => out.push(e11(`factor-missing-${i + 1}`, 'D2', `=${G.filter((_, k) => k !== i).join('*')}`, `The growth factor of year ${i + 1} is missing in your product. The money also changed in that year, so its factor must be in the multiplication.`, Fg)));
    if (neg.length > 1) out.push(e11('loss-as-gain-all', 'D2', `=${G.map((g, j) => (neg.some(([, i]) => i === j) ? `(1-${cs[j]})` : g)).join('*')}`, 'The years with a LOSS are treated as gains in your number. The minus signs are lost: a loss of 20% gives the factor 0.8, not 1.2.', F));
    out.push(e11('root-less', 'D3', `=D2^(1/(${T}-1))-1`, `You counted one year too few in the root. There are ${T} yearly returns, so take the root with ${T}. (Years minus 1 belongs to the variance.)`, Fg), e11('root-more', 'D3', `=D2^(1/(${T}+1))-1`, `You counted one year too many in the root. There are ${T} yearly returns.`, Fg), e11('root-share', 'D3', `=(D2-1)/${T}`, 'You shared the total growth equally over the years. That is a plain average. Returns build on each other, so you need a root.', Fg), e11('root-times', 'D3', `=D2^${T}-1`, 'You used the years as a power. That makes the growth even bigger. To go back to ONE year you need the root: the power 1/years.', Fg), e11('root-missing-one', 'D3', `=D2^(1/${T})`, 'You did not subtract 1. The number still has the money itself in it, not only the return.', Fg), e11('root-square', 'D3', '=SQRT(D2)-1', `You took the square root. That fits for 2 years only. Here there are ${T} years.`, Fg), e11('root-before', 'D3', `=(D2-1)^(1/${T})`, 'You subtracted 1 too early. Take the root of the whole growth first. The 1 is taken off at the very end.', Fg));
    return out;
  },
  'capm-solve': (ex, d, ref) => {
    const er = d.at(/Expected return of the share/), has = (x) => d.has(x);
    if (!has(/Beta/)) {
      const rf = d.at(/Risk-free rate/), rm = d.at(/Expected market return/), F = 'Beta = (return of the share − risk-free rate) / (market return − risk-free rate).', w = 'You divided by the WHOLE market return. The safe rate must be taken off below the line too: beta compares the extra return of the share with the extra return of the market.', p = 'You added the risk-free rate at the end. Beta is a plain number that says how strongly the share moves with the market. It is not a return, so no rate is added.';
      return [e11('b-whole-market', 'D3', `=D1/${rm}`, w, F), e11('b-whole-market-plus', 'D3', `=D1/${rm}+${rf}`, two(w, p), F), e11('b-plus-rf', 'D3', `=D1/D2+${rf}`, p, F), e11('b-whole-share', 'D3', `=${er}/D2`, 'You used the whole return of the share. Take the risk-free rate off first: beta compares the EXTRA returns.', F), e11('b-ratio', 'D3', `=${er}/${rm}`, 'You divided the two whole returns. The risk-free rate must be taken off both of them first, because everybody gets that part without any risk.', F), e11('b-turned', 'D3', '=D2/D1', 'The fraction is upside down. The extra return of the share stands on top, the extra return of the market below.', F), e11('b-gap', 'D3', `=D1-D2`, 'You subtracted the two extra returns. Beta says how many TIMES bigger the one is than the other, so divide.', F), e11('b-share-minus-market', 'D3', `=(${er}-${rm})/D2`, 'You compared the share with the market. On top you need the return of the share minus the RISK-FREE rate.', F), e11('b-times', 'D3', '=D1*D2', 'You multiplied the two extra returns. Beta is the one divided by the other.', F)];
    }
    if (has(/Risk-free rate/)) {
      const b = d.at(/Beta/), rf = d.at(/Risk-free rate/), F = 'Market return = risk-free rate + (return of the share − risk-free rate) / beta.', F1 = 'Extra return of the market = (return of the share − risk-free rate) / beta.', nb = 'You divided the whole return of the share by beta. Beta only belongs to the EXTRA return, so take the risk-free rate off first.';
      const out = [e11('m-whole', 'D1', `=${er}/${b}`, nb, F1), e11('m-times', 'D1', `=(${er}-${rf})*${b}`, 'You multiplied by beta. The extra return of the share is beta times the one of the market. To get back to the market you must divide.', F1), e11('m-no-bracket', 'D1', `=${er}-${rf}/${b}`, 'The brackets are missing. Excel divides first, so only the risk-free rate is divided by beta. Subtract first, in brackets, then divide.', F1), e11('m-no-beta', 'D1', `=${er}-${rf}`, 'This is the extra return of the SHARE. To get the one of the market you still have to divide by beta.', F1), e11('m-turned', 'D1', `=${b}/(${er}-${rf})`, 'The fraction is upside down. The extra return stands on top, beta below.', F1)];
      return ref.cells.D2 && !ref.cells.D3 ? [...out, e11('m-minus-rf', 'D2', `=D1-${rf}`, 'You took the risk-free rate off once more. The premium is what the market pays ABOVE the safe rate, so add the safe rate to get the whole market return.', F), e11('m-only-premium', 'D2', '=D1', 'This is only the extra return of the market. The market return also has the safe rate in it, so add the risk-free rate.', F)] : out;
    }
    const b = d.at(/Beta/), rm = d.at(/Expected market return/), F = 'Risk-free rate = (return of the share − beta × market return) / (1 − beta).', why = 'The risk-free rate stands in the CAPM twice: once by itself and once inside the premium. So you must bring both together before you divide.';
    return [e11('rf-stop', 'D4', '=D2', `You stopped too early. ${why} You still have to divide by (1 − beta).`, F), e11('rf-by-beta', 'D4', `=D2/${b}`, `You divided by beta. ${why} That gives (1 − beta) below the line.`, F), e11('rf-sign', 'D4', `=D2/(${b}-1)`, 'The part below the line is turned round: it must be 1 − beta. So your rate has the wrong sign.', F), e11('rf-share-by-beta', 'D4', `=${er}/${b}`, `You divided the return of the share by beta. ${why}`, F), e11('rf-market-minus', 'D4', `=${rm}-${er}/${b}`, `You took the return of the share divided by beta off the market return. ${why}`, F), e11('rf-premium-as-gap', 'D4', `=${er}-${b}*(${er}-${rm})`, 'You used the share return minus the market return as the premium. The premium is the market return minus the RISK-FREE rate, and that is the number you are looking for.', F), e11('rf-extra-only', 'D4', `=(${er}-${rm})/(${b}-1)`, 'This is the market risk premium: the extra return for each point of beta above 1. The question asks for the risk-free rate, which is the market return minus this premium.', F)];
  },
  'portfolio-beta': (ex, d, ref) => {
    const rf = d.at(/^Risk-free rate/), mrp = d.at(/^Market risk premium/), F = 'Expected return = risk-free rate + portfolio beta × market risk premium.', A = ref.answers[1], B = ref.answers[0];
    const am = [2, 3, 4, 5].map((r) => `B${r}`).join('+'), sum = 'SUM(B2:B5)', one = 'You gave the Treasury bills a beta of 1. A beta of 1 means: moves like the market. Treasury bills are safe and do not move with the market, so their beta is 0 and this part is 0.', who = ['', '', 'tech share', 'utility share', 'bank share'];
    const part = (pre, f, w0) => ({ alt: { ...Object.fromEntries([2, 3, 4].map((r) => [`H${r}`, `=${f(r)}*C${r}`])), D5: `=${f(5)}*0` }, names: { ...Object.fromEntries([2, 3, 4].map((r) => [`H${r}`, `Part of the ${who[r]}: its ${w0} times its beta`])), D5: `Part of the Treasury bills: their ${w0} times a beta of 0` }, lib: [e11(`${pre}-bill-one`, 'D5', `=${f(5)}*1`, one, `Part of the Treasury bills = their ${w0} × 0.`)] });
    const p2 = part('am', (r) => `B${r}`, 'amount');
    Object.assign(p2.alt, { H6: '=SUM(H2:H4)+D5', H7: `=${sum}`, [B]: '=H6/H7' }); Object.assign(p2.names, { H6: 'All the parts added up: amount times beta', H7: 'Total amount of money in the portfolio, with the Treasury bills' });
    return [p2, e11('pb-weights-only', B, `=(${am})/(${am})`, 'You added up only the weights. The weights of a whole portfolio always add up to 1. The betas are missing: multiply each weight by the beta of its own investment first.', 'Portfolio beta = each weight × its beta, added together. Treasury bills have beta 0.'), e11('pb-no-rf', A, `=${B}*${mrp}`, 'You left out the risk-free rate. Beta times the premium is only the EXTRA return for the risk.', F), e11('pb-minus-rf', A, `=${rf}+${B}*(${mrp}-${rf})`, 'You took the risk-free rate off the premium. The market risk premium is already the market return MINUS the risk-free rate.', F), e11('pb-all', A, `=(${rf}+${B})*${mrp}`, 'You added beta to the risk-free rate first. Multiply beta by the premium first, then add the risk-free rate.', F), e11('pb-both', A, `=${B}*(${rf}+${mrp})`, 'You multiplied the risk-free rate by beta too. The safe rate is added by itself. Only the premium is multiplied by beta.', F), e11('pb-one', A, `=${rf}+${mrp}`, 'You left out beta. This is the return of the whole market, with beta 1. Use the beta of this portfolio.', F)];
  },
};
// ---- round 12 ----
before(ELEVEN, {
  // the product of the bare returns in a cell of its own, then only the root: two mistakes in two cells
  'geometric': (ex, d, ref) => {
    const cs = []; for (let i = 1; d.has(new RegExp(`Return year ${i}$`)); i++) cs.push(d.at(new RegExp(`Return year ${i}$`)));
    return [
      { sub: ['You multiplied the bare returns. Money grows with 1 + return each year (the money you had plus what it earned), so you must multiply growth factors, and take away 1 at the end.', 'You multiplied the bare returns. Money grows with 1 + return each year (the money you had plus what it earned), so add 1 to every return before you multiply. When the root is taken, take the 1 away again.'] },
      { pair: /^geo-raw-root(?:\/typed(?:-here)?)?$/ }, { take: /^geo-raw-root(?:\/typed(?:-here)?)?\+@/, alt: { ...ref.cells }, names: {}, lib: [] },
      { drop: /^geo-raw-root\/typed-before$/ }, e11('bare-product', 'D2', `=${cs.join('*')}`, 'You multiplied the bare returns. But each year the money you had stays, and the return comes on top. So a year multiplies your money by 1 + return. Add 1 to every return first, then multiply.', 'Total growth factor = (1 + return of year 1) × (1 + return of year 2) × … for all the years.'),
      e11('root-only', 'D3', `=D2^(1/${cs.length})`, 'You did not subtract 1 after the root. When you multiply growth factors (1 + return), the root is also a growth factor. The 1 in it is the money itself. Take it off, then only the return is left.', 'Geometric average = (total growth factor)^(1 / number of years) − 1.'),
    ];
  },
  'portfolio-beta': (ex, d, ref) => {
    const rf = d.at(/^Risk-free rate/), mrp = d.at(/^Market risk premium/), A = ref.answers[1], B = ref.answers[0], F = 'Expected return = risk-free rate + portfolio beta × market risk premium. Nothing else is added.', w = 'B5/SUM(B2:B5)', cell = ' If the beta of the Treasury bills stands in a cell of its own, the 1 in that cell is the mistake: change it to 0.';
    const more = 'You added the return of the Treasury bills one more time. But the CAPM already counts it: the formula starts with the whole risk-free rate, and the Treasury bills are in the portfolio beta with a beta of 0.';
    return [
      { sub: ['Treasury bills are safe and do not move with the market, so their beta is 0 and their part is 0.', `Treasury bills are safe and do not move with the market, so their beta is 0 and their part is 0.${cell}`] }, { sub: ['their return does not move with the market at all, so their beta is 0.', `their return does not move with the market at all, so their beta is 0.${cell}`] },
      e11('bills-again', A, `=${rf}+${B}*${mrp}+${w}*${rf}`, more, F), e11('rf-again', A, `=${rf}+${B}*${mrp}+${rf}`, 'You added the risk-free rate twice. The CAPM starts with it once.', F),
      e11('bills-only', A, `=${w}*${rf}+${B}*${mrp}`, 'You counted the risk-free rate only for the part of the Treasury bills. But in the CAPM every krone in the portfolio first earns the risk-free rate, and the pay for risk comes on top. So the risk-free rate is added in full.', F),
      e11('bills-off', A, `=(1-${w})*${rf}+${B}*${mrp}`, 'You counted the risk-free rate only for the part in the shares. In the CAPM the whole portfolio first earns the risk-free rate, and the pay for risk comes on top. So the risk-free rate is added in full.', F),
    ];
  },
  'mix-riskfree': () => [{ sub: ['It does not move with the market at all, so its beta is 0.', 'It does not move with the market at all, so its beta is 0. If this beta stands in a cell of its own, the 1 in that cell is the mistake: change it to 0. With a beta of 0 only target beta / share beta is left.'] }],
});
const noSafe = (f) => (ex, d, ref) => f(ex, d, ref).map((a) => (a.alt ? { ...a, lib: a.lib.filter((e) => !/w-safe-weight/.test(e.id)) } : a));
export default last(Object.fromEntries(Object.entries(LIB).map(([id, f]) => [id, id === 'mix-riskfree' ? noSafe(extend(id, f)) : extend(id, f)])), ELEVEN);
