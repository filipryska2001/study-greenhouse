// Typical mistakes for lecture 6 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l6.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { last, e11, two, before } from './last.js';
import { SheetModel } from '../sheet.js';
const LIB = {
  // BEGIN project-hurdle
  'project-hurdle': function lib(ex, d, ref) {
    const rf = d.at(/Risk-free/), mrp = d.at(/Market risk/), wacc = d.at(/WACC/);
    const P = ['W', 'X', 'Y', 'Z'].map((p) => { const beta = d.at(new RegExp('^' + p + '$')); return { p, beta, row: +beta.slice(1), exp: d.at(new RegExp('^' + p + '$'), 'C') }; });
    const W = P[0], Z = P[3], sumE = ref.answers[2], sumF = ref.answers[3], sumRow = +sumE.slice(1);
    const betas = `B${W.row}:B${Z.row}`, Erange = `E${W.row}:E${Z.row}`, Frange = `F${W.row}:F${Z.row}`;
    const rfRow = +rf.slice(1), mrpRow = +mrp.slice(1), col = rf.replace(/\d+$/, '');
    // a mistake in the whole CAPM column: matched at project W (the first answer that shows it)
    const capm = (f) => Object.fromEntries(P.map((q) => [`D${q.row}`, f(q)]));
    const Dcol = (id, f, why, fix) => { const over = capm(f); return { id, step: `D${W.row}`, wrong: over[`D${W.row}`], over, why, fix }; };
    // the question's numbers, to work out the counts below
    const num = (c) => { const r = String(d.raw[c] ?? ''); const v = parseFloat(r.replace(/[%,]/g, '')); return /%\s*$/.test(r) ? v / 100 : v; };
    const n = { rf: num(rf), mrp: num(mrp), wacc: num(wacc) };
    P.forEach((q) => { q.b = num(q.beta); q.c = num(q.exp); q.req = n.rf + q.b * n.mrp; });
    // a mistake in a whole accept column changes only a count (a small whole number), and different mistakes easily
    // give the same count. So an entry is kept only when its count is not the right count, not 0, 1 or all projects
    // (every accept cell shows a 0 or a 1, and many different mistakes accept all projects), and not the count of any
    // other entry in the same list.
    const counts = (list, right) => { const key = (e) => Math.round(e.k * 1e9) / 1e9; const tally = {}; list.forEach((e) => { tally[key(e)] = (tally[key(e)] || 0) + 1; });
      return list.filter((e) => { const k = key(e); return isFinite(k) && k !== right && k !== 0 && k !== 1 && k !== P.length && tally[k] === 1; }).map(({ k, ...e }) => e); };
    const rightE = P.filter((q) => q.c > q.req).length, rightF = P.filter((q) => q.c > n.wacc).length;
    const capmList = [
      // (a) required return with the CAPM
      Dcol('capm-no-risk-free', (q) => `=${q.beta}*${mrp}`,
        'Your required return is only beta times the market risk premium: the risk-free rate is missing (left out, or added and then taken off again). The CAPM required return is the risk-free rate PLUS beta times the market risk premium.',
        'Add the risk-free rate in front: risk-free rate + beta × market risk premium.'),
      Dcol('capm-market-return-for-all', (q) => `=${rf}+${mrp}`,
        'You used the return of the whole market for every project, so beta plays no part. A project with a low beta needs less return, one with a high beta needs more.',
        'Multiply the market risk premium by the project\'s own beta.'),
      Dcol('capm-copied-expected', (q) => `=${q.exp}`,
        'You copied the expected return into the required return. The required return must come from the project\'s risk (its beta), and is then compared with the expected return.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-wacc-instead-of-rf', (q) => `=${wacc}+${q.beta}*${mrp}`,
        'You started from the firm WACC instead of the risk-free rate. The CAPM starts from the return of a riskless investment and adds the reward for risk.',
        'Start from the risk-free rate: risk-free rate + beta × market risk premium.'),
      Dcol('capm-rf-mrp-swapped', (q) => `=${mrp}+${q.beta}*${rf}`,
        'You swapped the risk-free rate and the market risk premium. Beta multiplies the market risk premium, and the risk-free rate is added on its own.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-beta-added', (q) => `=${rf}+${q.beta}+${mrp}`,
        'You added beta instead of multiplying the market risk premium by it. Beta says how many times the market\'s risk the project carries.',
        'Multiply beta by the market risk premium, then add the risk-free rate.'),
      Dcol('capm-beta-times-expected', (q) => `=${rf}+${q.beta}*${q.exp}`,
        'You multiplied beta by the project\'s expected return. In the CAPM beta multiplies the market risk premium, which is the same for all projects.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-expected-as-beta', (q) => `=${rf}+${q.exp}*${mrp}`,
        'You multiplied the market risk premium by the expected return instead of by beta. In the CAPM the premium is multiplied by the project\'s beta, its risk.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-premium-minus-rf', (q) => `=${rf}+${q.beta}*(${mrp}-${rf})`,
        'You took the risk-free rate off the market risk premium. The premium is already the market return above the risk-free rate, so use it as it is.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-rf-twice', (q) => `=2*${rf}+${q.beta}*${mrp}`,
        'You added the risk-free rate twice. It appears only once in the CAPM.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-beta-squared', (q) => `=${rf}+${q.beta}^2*${mrp}`,
        'You multiplied by beta twice. The market risk premium is multiplied by beta once.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-average-beta', (q) => `=${rf}+AVERAGE(${betas})*${mrp}`,
        'You used the average beta of all projects for each one. The point of the exercise is that each project is judged by its own risk, so use its own beta.',
        'Use each project\'s own beta in its row.'),
      Dcol('capm-premium-twice', (q) => `=${rf}+${q.beta}*${mrp}+${mrp}`,
        'You added the market risk premium once more after beta × premium. The premium appears only once, multiplied by beta.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-premium-only', (q) => `=${mrp}`,
        'You used the market risk premium alone as the required return. The required return is the risk-free rate plus beta times the premium.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-beta-times-wacc', (q) => `=${q.beta}*${wacc}`,
        'You scaled the firm WACC by beta. The CAPM does not start from the WACC: it is the risk-free rate plus beta times the market risk premium.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-wacc-plus-beta-gap', (q) => `=${wacc}+(${q.beta}-1)*${mrp}`,
        'You adjusted the firm WACC for the project\'s beta. That treats the firm as if it had a beta of exactly 1, which it need not have. The CAPM starts from the risk-free rate.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-wacc-as-premium', (q) => `=${rf}+${q.beta}*${wacc}`,
        'You used the firm WACC in place of the market risk premium. Beta multiplies the market risk premium, the extra return the market pays above the risk-free rate.',
        'Use risk-free rate + beta × market risk premium.'),
      Dcol('capm-premium-over-beta', (q) => `=${rf}+${mrp}/${q.beta}`,
        'You divided the premium by beta. A riskier project (higher beta) must need MORE return, so multiply by beta.',
        'Use risk-free rate + beta × market risk premium.'),
      // a percent typed as a whole number (7 for 7%); the numbers typed in do not move with the question
      Dcol('capm-premium-typed-whole', (q) => `=${rf}+${q.beta}*${+(n.mrp * 100).toFixed(6)}`,
        'You typed the market risk premium as a whole number (for example 7 instead of 7%), so beta × premium is 100 times too big and every required return is in the hundreds of percent.',
        'Use the premium cell (with $ signs when you fill down), or type it with a % sign.'),
      Dcol('capm-typed-premium-whole', (q) => `=${+(n.rf * 100).toFixed(6)}%+${q.beta}*${+(n.mrp * 100).toFixed(6)}`,
        'You typed the numbers into the CAPM and wrote the market risk premium as a whole number (for example 6 instead of 6%), so beta × premium is 100 times too big and every required return is in the hundreds of percent.',
        'Use the cells of the risk-free rate and the premium (with $ signs), or type the premium with a % sign.'),
      Dcol('capm-rf-typed-whole', (q) => `=${+(n.rf * 100).toFixed(6)}+${q.beta}*${mrp}`,
        'You typed the risk-free rate as a whole number (for example 2.5 instead of 2.5%), so every required return is far too big.',
        'Use the risk-free rate cell (with $ signs when you fill down), or type it with a % sign.'),
      { id: 'capm-filled-down-no-dollars', step: `D${P[1].row}`,
        wrong: `=${col}${rfRow + 1}+${P[1].beta}*${col}${mrpRow + 1}`,
        over: Object.fromEntries(P.slice(1).map((q) => { const k = q.row - W.row; return [`D${q.row}`, `=${col}${rfRow + k}+${q.beta}*${col}${mrpRow + k}`]; })),
        why: 'You copied the CAPM formula down without $ signs, so the links to the risk-free rate and the premium slid down to other cells (some of them empty).',
        fix: 'Fix the risk-free rate and premium with $ signs (like $B$6) before you fill the formula down.' },
    ];
    const ifs = (f) => '=' + P.map((q) => `IF(${f(q)},1,0)`).join('+');
    // (b) accept with the CAPM rate (q.c expected return, q.req required return, q.b beta: the question's numbers)
    const eList = [
      { id: 'accept-rule-reversed', wrong: ifs((q) => `${q.exp}<D${q.row}`), k: P.filter((q) => q.c < q.req).length,
        why: 'You turned the rule around. A project is accepted when its expected return is ABOVE its required return, not below.',
        fix: 'Use IF(expected return > required return, 1, 0) and add up the 1s.' },
      { id: 'accept-capm-vs-wacc', wrong: ifs((q) => `${q.exp}>${wacc}`), k: P.filter((q) => q.c > n.wacc).length,
        why: 'In part (b) you compared each project with the firm WACC. Part (b) asks to judge each project by its own risk, so compare with its own CAPM required return.',
        fix: 'Compare the expected return with the project\'s CAPM required return.' },
      { id: 'count-all-capm', wrong: `=COUNT(${Erange})`, k: P.length,
        why: 'COUNT counts every cell with a number, the zeros too. You need to count only the accepted projects, the 1s.',
        fix: 'Add the 1s with SUM.' },
      { id: 'average-flags-capm', wrong: `=AVERAGE(${Erange})`, k: rightE / P.length,
        why: 'You took the average of the 1s and 0s, which is the share of projects accepted, not their number.',
        fix: 'Add up the 1s with SUM.' },
      { id: 'count-rejected-capm', wrong: `=${P.length}-SUM(${Erange})`, k: P.length - rightE,
        why: 'You counted the rejected projects. The question asks how many are accepted.',
        fix: 'Add up the 1s in the CAPM column with SUM.' },
      { id: 'accept-x-y-with-wacc', wrong: `=IF(${W.exp}>D${W.row},1,0)+IF(${P[1].exp}>${wacc},1,0)+IF(${P[2].exp}>${wacc},1,0)+IF(${Z.exp}>D${Z.row},1,0)`,
        k: (W.c > W.req) + (P[1].c > n.wacc) + (P[2].c > n.wacc) + (Z.c > Z.req),
        why: 'You worked out the CAPM rate only for the two projects asked in (a) and judged the other two against the WACC. Every project must be judged by its own CAPM rate.',
        fix: 'Work out the CAPM required return for all four projects and compare each one with it.' },
      { id: 'accept-z-vs-row-above', wrong: `=IF(${W.exp}>D${W.row},1,0)+IF(${P[1].exp}>D${P[1].row},1,0)+IF(${P[2].exp}>D${P[2].row},1,0)+IF(${Z.exp}>=D${P[2].row},1,0)`,
        k: (W.c > W.req) + (P[1].c > P[1].req) + (P[2].c > P[2].req) + (Z.c >= P[2].req),
        why: 'For project Z you compared with the required return in the row above (project Y). Each project must be compared with its own required return, in the same row.',
        fix: 'Compare Z\'s expected return with Z\'s own required return.' },
      { id: 'accept-vs-risk-free', wrong: ifs((q) => `${q.exp}>${rf}`), k: P.filter((q) => q.c > n.rf).length,
        why: 'You compared each project with the risk-free rate. Each project must beat its own required return, which also pays for its risk.',
        fix: 'Compare the expected return with the project\'s CAPM required return.' },
      { id: 'accept-required-vs-wacc', wrong: ifs((q) => `D${q.row}<=${wacc}`), k: P.filter((q) => q.req <= n.wacc).length,
        why: 'You compared the required return with the WACC. The test is whether the project\'s expected return beats its own required return.',
        fix: 'Compare the expected return (column C) with the required return.' },
      { id: 'accept-beta-below-one', wrong: ifs((q) => `${q.beta}<1`), k: P.filter((q) => q.b < 1).length,
        why: 'You accepted projects only because their beta is low. Risk alone does not decide: a risky project is fine if its expected return is high enough.',
        fix: 'Compare the expected return with the project\'s CAPM required return.' },
      { id: 'accept-excess-vs-premium', wrong: ifs((q) => `${q.exp}-${rf}>=${mrp}`), k: P.filter((q) => q.c - n.rf >= n.mrp).length,
        why: 'You tested the expected return above the risk-free rate against the market risk premium, so beta plays no part.',
        fix: 'Compare the expected return with risk-free rate + beta × market risk premium.' },
    ];
    // (c) accept with the firm WACC
    const fList = [
      { id: 'wacc-count-copied', wrong: `=${sumE}`, k: rightE,
        why: 'You copied the CAPM count into the WACC count. Part (c) needs its own test of each project against the WACC.',
        fix: 'Compare each expected return with the WACC and add up the 1s.' },
      { id: 'wacc-test-required', wrong: ifs((q) => `D${q.row}>=${wacc}`), k: P.filter((q) => q.req >= n.wacc).length,
        why: 'You compared the CAPM required return with the WACC. Part (c) asks whether each project\'s expected return beats the WACC.',
        fix: 'Compare the expected return (column C) with the WACC.' },
      { id: 'count-all-wacc', wrong: `=COUNT(${Frange})`, k: P.length,
        why: 'COUNT counts every cell with a number, the zeros too. You need to count only the accepted projects, the 1s.',
        fix: 'Add the 1s with SUM.' },
      { id: 'average-flags-wacc', wrong: `=AVERAGE(${Frange})`, k: rightF / P.length,
        why: 'You took the average of the 1s and 0s, which is the share of projects accepted, not their number.',
        fix: 'Add up the 1s with SUM.' },
      { id: 'wacc-plus-premium', wrong: ifs((q) => `${q.exp}>=${wacc}+${mrp}`), k: P.filter((q) => q.c >= n.wacc + n.mrp).length,
        why: 'You added the market risk premium on top of the WACC. The WACC already includes the reward for the firm\'s average risk.',
        fix: 'Compare the expected return with the WACC alone.' },
      { id: 'wacc-test-vs-premium', wrong: ifs((q) => `${q.exp}>${mrp}`), k: P.filter((q) => q.c > n.mrp).length,
        why: 'You compared the expected return with the market risk premium. In part (c) every project is compared with the firm WACC.',
        fix: 'Use IF(expected return > WACC, 1, 0).' },
    ];
    return [...capmList, ...counts(eList, rightE).map((e) => ({ ...e, step: sumE })), ...counts(fList, rightF).map((e) => ({ ...e, step: sumF }))];
  },
  // END project-hurdle
  // BEGIN wacc
  'wacc': function lib(ex, d, ref) {
    const re = d.at(/Required return/), rd = d.at(/Borrowing rate/), t = d.at(/Tax rate/);
    const L = [];
    const num = (c) => { const r = String(d.raw[c] ?? ''); const v = parseFloat(r.replace(/[%,]/g, '')); return /%\s*$/.test(r) ? v / 100 : v; };
    const n = { t: num(t), rd: num(rd) };
    if (d.has(/Debt-equity ratio/)) { const x = num(d.at(/Debt-equity ratio/)); n.dw1 = Math.round(x / (1 + x) * 10) / 10; }
    const r6 = (x) => Math.round(x * 1e6) / 1e6;
    const add = (id, step, wrong, why, fix, over) => L.push(over ? { id, step, wrong, over, why, fix } : { id, step, wrong, why, fix });
    // (a) the weights
    if (d.has(/Debt-equity ratio/)) {
      const de = d.at(/Debt-equity ratio/);
      add('one-minus-de-equity', 'D1', `=1-${de}`,
        'You took the equity weight as 1 minus the debt-equity ratio (as if the ratio itself were the debt weight). That would only work if the ratio were debt divided by the whole firm, but it is debt divided by EQUITY.',
        'Take equity as 1 and debt as the ratio, so the whole firm is 1 + ratio: equity weight = 1 / (1 + ratio), debt weight = ratio / (1 + ratio).');
      add('de-inverted-equity', 'D1', `=1/${de}`,
        'You divided 1 by the debt-equity ratio. That gives equity compared with debt (equity / debt), not equity\'s share of the whole firm, so it is not a weight (it can be more than 100%).',
        'Divide 1 by (1 + debt-equity ratio): the whole firm counts equity as 1 plus the debt.');
      add('weights-swapped', 'D1', `=${de}/(1+${de})`,
        'You swapped the two weights: the equity weight got the debt share and the debt weight got the equity share. Then each cost is multiplied by the wrong share in the WACC.',
        'Equity weight = 1 / (1 + ratio); debt weight = ratio / (1 + ratio).',
        { D1: `=${de}/E1`, D2: '=1/E1' });
      add('weights-not-converted', 'D1', '=1',
        'You used 1 and the debt-equity ratio as the weights without turning them into shares of the whole firm. Weights must add up to 100%; 1 and the ratio add up to more.',
        'Divide both by the total (1 + ratio): equity weight 1 / (1 + ratio), debt weight ratio / (1 + ratio).',
        { D1: '=1', D2: `=${de}` });
      add('de-weight-only', 'D2', `=${de}`,
        'Your equity weight is right, but the debt weight is the debt-equity ratio itself. The ratio is debt per unit of equity, not debt\'s share of the whole firm, so the two weights add up to more than 100%.',
        'Divide the ratio by (1 + ratio) to get the debt weight.');
      add('brackets-equity-weight', 'D1', `=1/1+${de}`,
        'The brackets are missing: Excel works out 1/1 first and then adds the ratio, so the equity weight is more than 100%.',
        'Put brackets around the bottom: =1/(1+ratio).');
      add('brackets-debt-weight', 'D2', `=${de}/1+${de}`,
        'The brackets are missing: Excel divides the ratio by 1 first and then adds the ratio again, so the debt weight is twice the ratio.',
        'Put brackets around the bottom: =ratio/(1+ratio).',
        { D2: `=${de}/1+${de}` });
      add('debt-weight-one-minus-de', 'D1', `=1-${de}/(1-${de})`,
        'You divided the ratio by (1 minus the ratio). The whole firm is equity plus debt, so you must ADD the ratio to 1, not take it away.',
        'Debt weight = ratio / (1 + ratio); equity weight = 1 / (1 + ratio).',
        { D2: `=${de}/(1-${de})`, D1: '=1-D2' });
      add('debt-weight-divided-twice', 'D2', `=1/(1+${de})*${de}/(1+${de})`,
        'You divided by (1 + ratio) two times: you took the equity weight and multiplied it by ratio / (1 + ratio). The debt weight is the ratio divided by (1 + ratio) only once.',
        'Debt weight = ratio / (1 + ratio).',
        { D2: `=D1*${de}/E1` });
      add('tax-in-value', 'D1', `=1/(1+${de}*(1-${t}))`,
        'You put the tax into the size of the firm (1 + ratio × (1 − tax)). The weights only describe how the firm is financed; the tax belongs to the cost of debt in the WACC, not to the weights.',
        'Use 1 + ratio as the whole firm: equity weight 1 / (1 + ratio), debt weight ratio / (1 + ratio).',
        { E1: `=1+${de}*(1-${t})`, D1: '=1/E1', D2: '=1-D1' });
      add('rounded-debt-weight', 'D1', `=1-${n.dw1}`,
        'You typed a rounded debt weight. Rounding a weight in the middle of the work moves the WACC away from the right answer.',
        'Let Excel keep the full number: point to the cell with ratio / (1 + ratio) instead of typing it.',
        { D2: `=${n.dw1}`, D1: '=1-D2' });
      add('wacc-uses-de', 'D3', `=D1*${re}+${de}*${rd}*(1-${t})`,
        'Your weights are right, but in the WACC you multiplied the cost of debt by the debt-equity ratio instead of the debt weight. The ratio is not the share of debt in the whole firm.',
        'Use the debt weight cell (ratio / (1 + ratio)) in the debt part of the WACC.');
      add('wacc-brackets-weight', 'D3', `=D1*${re}+${de}/1+${de}*${rd}*(1-${t})`,
        'In your one long WACC formula the brackets around (1 + ratio) are missing in the debt weight, so Excel divides the ratio by 1 and then adds the rest.',
        'Write the debt weight as ratio/(1+ratio) with brackets, or point to the debt weight cell.');
      add('wacc-one-minus-de', 'D3', `=D1*${re}+D2*${rd}*(1-${de})`,
        'In the debt part you multiplied by (1 − debt-equity ratio) instead of (1 − tax rate). The debt cost is lowered by the tax, because interest is tax deductible.',
        'Multiply the borrowing rate by (1 − tax rate).');
      add('wacc-times-1-plus-de', 'D3', `=(D1*${re}+D2*${rd}*(1-${t}))*(1+${de})`,
        'You multiplied the WACC by (1 + debt-equity ratio) at the end. The weights already take care of the debt; the WACC is just the weighted sum.',
        'Stop at equity weight × cost of equity + debt weight × borrowing rate × (1 − tax rate).');
      add('mm-relever', 'D3', `=D1*(${re}+${de}*(${re}-${rd}))+D2*${rd}*(1-${t})`,
        'You raised the cost of equity again with the Modigliani-Miller formula. The question already gives the return shareholders require with this debt, so it must be used as it is.',
        'Use the required return on equity directly in the WACC.');
    } else if (d.has(/Debt share/)) {
      const dv = d.at(/Debt share/);
      add('share-as-ratio', 'D2', `=${dv}/(1+${dv})`,
        'You treated the debt share as a debt-equity ratio and divided it by (1 + share). The question already gives debt as a share of all financing, so it is the debt weight as it is.',
        'Debt weight = the debt share; equity weight = 1 − the debt share.',
        { D2: `=${dv}/(1+${dv})`, D1: `=1/(1+${dv})` });
      add('share-weights-swapped', 'D1', `=${dv}`,
        'You used the debt share as the equity weight. The share given is the part of financing that is DEBT; equity is the rest.',
        'Equity weight = 1 − debt share; debt weight = the debt share.',
        { D1: `=${dv}`, D2: `=1-${dv}` });
    } else {
      const eq = d.at(/Equity \(market/), dbt = d.at(/Debt \(market/);
      add('mv-ratio-not-weight', 'D1', `=${eq}/${dbt}`,
        'You divided equity by debt. A weight is a share of the WHOLE firm, so equity must be divided by equity plus debt.',
        'Equity weight = equity / (equity + debt); debt weight = debt / (equity + debt).');
      add('mv-debt-over-equity', 'D2', `=${dbt}/${eq}`,
        'You divided debt by equity. That is the debt-equity ratio, not the debt weight: the weight divides by the whole firm (equity plus debt).',
        'Debt weight = debt / (equity + debt).');
      add('mv-weights-swapped', 'D2', `=${eq}/(${eq}+${dbt})`,
        'You swapped the two weights: the debt weight got the equity share and the equity weight got the debt share.',
        'Equity weight = equity / total; debt weight = debt / total.',
        { D1: `=${dbt}/E1`, D2: `=${eq}/E1` });
    }
    // (b) the WACC itself
    add('simple-average', 'D3', `=(${re}+${rd}*(1-${t}))/2`,
        'You took the plain average of the two costs. The WACC is a WEIGHTED average: each cost counts as much as its share of the firm, so equity and debt do not count half each.',
        'Multiply each cost by its weight and add: equity weight × cost of equity + debt weight × after-tax cost of debt.');
    add('equity-only', 'D3', `=${re}`,
        'Your WACC is just the return shareholders require. That is the cost of EQUITY only. The firm is also financed by debt, which is cheaper, so the WACC must be an average of the two and lie below the cost of equity.',
        'Add the debt part: debt weight × borrowing rate × (1 − tax rate).');
    add('rates-swapped', 'D3', `=D1*${rd}+D2*${re}*(1-${t})`,
        'You swapped the two rates: the equity weight is multiplied by the borrowing rate and the debt weight by the shareholders\' return.',
        'Equity weight × required return on equity + debt weight × borrowing rate × (1 − tax rate).');
    add('borrow-rate-for-equity', 'D3', `=D1*${rd}+D2*${rd}*(1-${t})`,
        'You used the borrowing rate as the cost of equity too. Shareholders carry more risk than lenders and require their own (higher) return.',
        'Use the required return on equity in the equity part.');
    add('equity-rate-for-debt', 'D3', `=D1*${re}+D2*${re}*(1-${t})`,
        'You used the shareholders\' required return as the rate in the debt part. Debt costs the borrowing rate, not the return on equity.',
        'Use the borrowing rate in the debt part: debt weight × borrowing rate × (1 − tax rate).');
    add('equity-weight-in-debt', 'D3', `=D1*${re}+D1*${rd}*(1-${t})`,
        'In the debt part you multiplied by the equity weight. Each cost must be multiplied by its own weight.',
        'Use the debt weight in the debt part.');
    add('no-tax', 'D3', `=D1*${re}+D2*${rd}`,
        'The tax saving on debt is missing: you used the borrowing rate before tax. Interest is tax deductible, so debt really costs only the rate times (1 − tax rate).',
        'Multiply the borrowing rate by (1 − tax rate) in the debt part.');
    add('equity-not-weighted', 'D3', `=${re}+D2*${rd}*(1-${t})`,
        'The cost of equity is not multiplied by the equity weight, so it counts in full and the WACC is far too high.',
        'Multiply the required return on equity by the equity weight.');
    add('debt-not-weighted', 'D3', `=D1*${re}+${rd}*(1-${t})`,
        'The after-tax cost of debt is not multiplied by the debt weight, so it counts as if the whole firm were debt.',
        'Multiply the after-tax cost of debt by the debt weight.');
    add('tax-on-everything', 'D3', `=(D1*${re}+D2*${rd})*(1-${t})`,
        'You took the tax off the cost of equity as well as the cost of debt. Only interest is tax deductible; dividends to shareholders are not, so the cost of equity stays as it is.',
        'Put (1 − tax rate) only on the borrowing rate.');
    add('tax-on-equity', 'D3', `=D1*${re}*(1-${t})+D2*${rd}`,
        'You put the (1 − tax rate) on the cost of equity instead of the cost of debt. The tax saving comes from interest on debt, not from what shareholders get.',
        'Move (1 − tax rate) to the debt part: debt weight × borrowing rate × (1 − tax rate).');
    add('tax-twice', 'D3', `=D1*${re}+D2*${rd}*(1-${t})*(1-${t})`,
        'You took the tax off the cost of debt two times. The tax saving is counted only once.',
        'Multiply the borrowing rate by (1 − tax rate) once.');
    add('tax-not-one-minus', 'D3', `=D1*${re}+D2*${rd}*${t}`,
        'You multiplied the borrowing rate by the tax rate. That is the tax SAVING, not what the debt costs after tax.',
        'Multiply by (1 − tax rate) instead of by the tax rate.');
    add('tax-divided', 'D3', `=D1*${re}+D2*${rd}/(1+${t})`,
        'You divided the borrowing rate by (1 + tax rate). The cost after tax is the rate times (1 − tax rate).',
        'Multiply the borrowing rate by (1 − tax rate).');
    add('tax-as-points', 'D3', `=D1*${re}+D2*(${rd}-${t})`,
        'You took off the tax rate times the whole LOAN (the same as taking the tax rate off the borrowing rate in percentage points). Tax is saved only on the INTEREST, so the saving is the tax rate times the interest, which is much smaller.',
        'Use borrowing rate × (1 − tax rate).');
    add('tax-saving-unweighted', 'D3', `=D1*${re}+D2*${rd}-${t}*${rd}`,
        'You took the tax saving (tax rate × borrowing rate) off the whole WACC without multiplying it by the debt weight. The saving only applies to the debt part.',
        'Write the debt part as debt weight × borrowing rate × (1 − tax rate).');
    add('rate-missing', 'D3', `=D1*${re}+D2*(1-${t})`,
        'The borrowing rate is missing from the debt part: you multiplied the debt weight only by (1 − tax rate).',
        'Debt part = debt weight × borrowing rate × (1 − tax rate).');
    add('debt-subtracted', 'D3', `=D1*${re}-D2*${rd}*(1-${t})`,
        'You subtracted the debt part instead of adding it. Debt is a cost too, so both parts are added.',
        'Use + between the equity part and the debt part.');
    add('tax-whole-number', 'D3', `=D1*${re}+D2*${rd}*(1-${r6(n.t * 100)})`,
        'You typed the tax rate as a whole number (like 28 instead of 28%), so (1 − tax) becomes a big negative number.',
        'Use the tax rate as a percent (point to its cell), so (1 − tax rate) is a number below 1.');
    add('rate-whole-number', 'D3', `=D1*${re}+D2*${r6(n.rd * 100)}*(1-${t})`,
        'You typed the borrowing rate as a whole number (like 7 instead of 7%), so the debt part is 100 times too big.',
        'Point to the cell with the borrowing rate, or type it with a % sign.');
    add('rounded-weights-in-wacc', 'D3', `=ROUND(D1,1)*${re}+ROUND(D2,1)*${rd}*(1-${t})`,
        'Your weights are right, but in the WACC you typed rounded weights instead of pointing to the weight cells, so the answer is a little off.',
        'Use the weight cells themselves in the WACC formula.');
    // the weights in numbers: when they are equal (or already round), some mistakes give the right number, so leave them out
    let wE;
    if (d.has(/Debt-equity ratio/)) wE = 1 / (1 + num(d.at(/Debt-equity ratio/)));
    else if (d.has(/Debt share/)) wE = 1 - num(d.at(/Debt share/));
    else { const a = num(d.at(/Equity \(market/)), b = num(d.at(/Debt \(market/)); wE = a / (a + b); }
    const drop = new Set();
    if (Math.abs(wE - 0.5) < 1e-9) ['weights-swapped', 'share-weights-swapped', 'mv-weights-swapped', 'simple-average', 'equity-weight-in-debt', 'rates-swapped'].forEach((x) => drop.add(x));
    if (Math.abs(wE * 10 - Math.round(wE * 10)) < 1e-9) ['rounded-weights-in-wacc', 'rounded-debt-weight'].forEach((x) => drop.add(x));
    return L.filter((e) => ref.cells[e.step] !== undefined && !drop.has(e.id));
  },
  // END wacc
  // BEGIN wacc-solve
  'wacc-solve': function lib(ex, d, ref) {
    const W = d.at(/WACC/), de = d.at(/Debt-equity/), t = d.at(/Tax rate/);
    const num = (c) => { const r = String(d.raw[c] ?? ''); const v = parseFloat(r.replace(/[%,]/g, '')); return /%\s*$/.test(r) ? v / 100 : v; };
    const r6 = (x) => Math.round(x * 1e6) / 1e6;
    const L = [];
    const add = (id, step, wrong, why, fix, over) => L.push(over ? { id, step, wrong, over, why, fix } : { id, step, wrong, why, fix });
    const nde = num(de), ew1 = Math.round(10 / (1 + nde)) / 10, dw1 = r6(1 - ew1);
    // the weights (all variants)
    add('one-minus-de-equity', 'D1', `=1-${de}`,
      'You took the equity weight as 1 minus the debt-equity ratio. The ratio is debt divided by EQUITY, not debt divided by the whole firm, so 1 minus it is not the equity share.',
      'Take equity as 1 and debt as the ratio: the whole firm is 1 + ratio, so the equity weight is 1 / (1 + ratio).');
    add('de-as-debt-weight', 'D2', `=${de}`,
      'You used the debt-equity ratio itself as the debt weight. The ratio compares debt with equity, but the weight must compare debt with the whole firm (debt plus equity).',
      'Debt weight = ratio / (1 + ratio).');
    add('total-two-plus-de-equity', 'D1', `=1/(2+${de})`,
      'You counted the whole firm as 1 + 1 + the ratio. With equity as 1, the firm is only equity plus debt: 1 + ratio.',
      'Equity weight = 1 / (1 + ratio), debt weight = ratio / (1 + ratio).');
    add('total-two-plus-de-debt', 'D2', `=${de}/(2+${de})`,
      'You counted the whole firm as 1 + 1 + the ratio. With equity as 1, the firm is only equity plus debt: 1 + ratio.',
      'Debt weight = ratio / (1 + ratio).');
    if (Math.abs(dw1 - nde / (1 + nde)) > 1e-9) add('rounded-weights', 'D2', `=${dw1}`,
      'You typed rounded weights instead of letting Excel keep the full numbers. The answer comes from dividing by a weight, so even a small rounding moves it.',
      'Point to the weight cells (1 / (1 + ratio) and ratio / (1 + ratio)) instead of typing rounded numbers.',
      { D1: `=${ew1}`, D2: `=${dw1}` });
    if (d.has(/Cost of equity/)) {
      // the cost of equity is given, the pre-tax cost of debt is asked
      const re = d.at(/Cost of equity/);
      add('weights-swapped', 'D3', `=(${W}-${de}/(1+${de})*${re})/(1/(1+${de}))`,
        'You swapped the two weights: the equity part uses the debt share and you divide by the equity share. Each cost must go with its own weight.',
        'Equity weight = 1 / (1 + ratio) goes with the cost of equity; divide by the debt weight ratio / (1 + ratio).',
        { D1: `=${de}/(1+${de})`, D2: `=1/(1+${de})` });
      add('kd-no-weights', 'D3', `=${W}-${re}`,
        'You took the cost of equity straight off the WACC with no weights. The WACC is a weighted average, so the equity part is the equity weight times the cost of equity, and what is left must be divided by the debt weight.',
        'After-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight.');
      add('kd-no-division', 'D3', `=${W}-D1*${re}`,
        'You took the equity part off the WACC but did not divide what is left by the debt weight. What is left is debt weight × cost of debt, not the cost of debt itself.',
        'Divide (WACC − equity weight × cost of equity) by the debt weight.');
      add('kd-divide-equity-weight', 'D3', `=(${W}-D1*${re})/D1`,
        'After taking the equity part off the WACC, what is left is the cost of ALL the debt together. In your number it is measured per part of EQUITY. Divide it by the weight of debt to get the cost of the debt itself.',
        'Divide by the debt weight: (WACC − equity weight × cost of equity) / debt weight.');
      add('kd-debt-weight-on-equity', 'D3', `=(${W}-D2*${re})/D2`,
        'You multiplied the cost of equity by the debt weight. The cost of equity must be multiplied by the equity weight.',
        'Use (WACC − equity weight × cost of equity) / debt weight.');
      add('kd-brackets', 'D3', `=${W}-D1*${re}/D2`,
        'The brackets are missing: Excel divides only the equity part by the debt weight, not the whole difference.',
        'Put brackets around (WACC − equity weight × cost of equity) before dividing by the debt weight.');
      add('kd-sign', 'D3', `=(${W}+D1*${re})/D2`,
        'You added the equity part to the WACC instead of taking it off. To find what is left for debt, the equity part must be subtracted.',
        'Use (WACC − equity weight × cost of equity) / debt weight.');
      add('pretax-no-gross-up', 'D4', '=D3',
        'You stopped at the after-tax cost of debt. The WACC uses the cost of debt after tax, so to get the pre-tax cost you must undo the tax.',
        'Divide the after-tax cost of debt by (1 − tax rate).');
      add('pretax-times-one-minus-t', 'D4', `=D3*(1-${t})`,
        'You took the tax off once more instead of undoing it. The number from the WACC is already after tax; the pre-tax cost is higher.',
        'Divide by (1 − tax rate) instead of multiplying.');
      add('pretax-times-one-plus-t', 'D4', `=D3*(1+${t})`,
        'You multiplied by (1 + tax rate). Undoing "times (1 − tax rate)" means dividing by (1 − tax rate), which is not the same.',
        'Divide the after-tax cost of debt by (1 − tax rate).');
      add('pretax-divide-t', 'D4', `=D3/${t}`,
        'You divided by the tax rate instead of by (1 − tax rate).',
        'Divide the after-tax cost of debt by (1 − tax rate).');
      return L.filter((e) => ref.cells[e.step] !== undefined);
    }
    const pre = d.has(/Pre-tax cost of debt/);
    const kd = pre ? d.at(/Pre-tax cost of debt/) : d.at(/After-tax cost of debt/);
    const nkd = num(kd), nt = num(t);
    // the after-tax cost of debt
    if (pre) {
      add('no-tax', 'D3', `=${kd}`,
        'You did not take the tax off the cost of debt. Interest is tax deductible, so the WACC uses the cost of debt AFTER tax: the pre-tax cost times (1 − tax rate).',
        'Multiply the pre-tax cost of debt by (1 − tax rate).');
      add('tax-twice', 'D3', `=${kd}*(1-${t})*(1-${t})`,
        'You took the tax off the cost of debt two times. The tax saving is counted only once.',
        'Multiply the pre-tax cost of debt by (1 − tax rate) once.');
      add('tax-brackets', 'D3', `=${kd}*1-${t}`,
        'The brackets are missing: Excel multiplies by 1 and then subtracts the whole tax rate, so the cost of debt turns negative.',
        'Write it with brackets: =pre-tax cost*(1-tax rate).');
      add('tax-not-one-minus', 'D3', `=${kd}*${t}`,
        'You multiplied the cost of debt by the tax rate. That is the tax saving, not what the debt costs after tax.',
        'Multiply by (1 − tax rate).');
      add('tax-whole-number', 'D3', `=${kd}*(1-${r6(nt * 100)})`,
        'You typed the tax rate as a whole number (like 30 instead of 30%), so (1 − tax) becomes a big negative number.',
        'Point to the tax rate cell, so (1 − tax rate) is a number below 1.');
      add('kd-whole-number', 'D3', `=${r6(nkd * 100)}*(1-${t})`,
        'You typed the cost of debt as a whole number (like 5 instead of 5%), so it is 100 times too big.',
        'Point to the cell with the cost of debt, or type it with a % sign.');
      if (Math.abs(Math.round(nkd * (1 - nt) * 100) / 100 - nkd * (1 - nt)) > 1e-9) add('rounded-kd', 'D3', `=${Math.round(nkd * (1 - nt) * 100) / 100}`,
        'You typed a rounded after-tax cost of debt. Rounding a middle step moves the cost of equity away from the right answer.',
        'Let Excel keep the full number: =pre-tax cost*(1-tax rate).');
      add('tax-after-division', 'D4', `=(${W}-D2*${kd})/D1*(1-${t})`,
        'You put the (1 − tax rate) on the cost of equity at the end instead of on the cost of debt. The tax only lowers the cost of debt; the cost of equity is never taxed.',
        'Use the after-tax cost of debt inside: (WACC − debt weight × pre-tax cost × (1 − tax rate)) / equity weight.');
      add('tax-rate-in-debt-part', 'D4', `=(${W}-D2*${kd}*${t})/D1`,
        'In the debt part you multiplied by the tax rate instead of by (1 − tax rate), so you took off only the tax saving, not the cost of debt.',
        'Use pre-tax cost × (1 − tax rate) in the debt part.');
      add('wacc-minus-tax-shield', 'D4', `=${W}-${kd}*${t}`,
        'You took only the tax saving on debt off the WACC, with no weights. The debt part is debt weight × cost of debt after tax, and what is left must be divided by the equity weight.',
        'Cost of equity = (WACC − debt weight × after-tax cost of debt) / equity weight.');
      add('three-slips', 'D4', `=${W}-${de}*${kd}`,
        'Three things went wrong together: the debt-equity ratio was used as the debt weight, the tax was not taken off the cost of debt, and the result was not divided by the equity weight.',
        'Cost of equity = (WACC − debt weight × pre-tax cost × (1 − tax rate)) / equity weight, with debt weight = ratio / (1 + ratio).');
      add('swapped-pretax-debt-weight', 'D4', `=(${W}-D1*${kd})/D2`,
        'Several slips together: the weights are swapped (the debt part uses the equity weight and you divide by the debt weight), and the cost of debt is not after tax.',
        'Cost of equity = (WACC − debt weight × pre-tax cost × (1 − tax rate)) / equity weight.');
    } else {
      add('taxed-again', 'D3', `=${kd}*(1-${t})`,
        'The cost of debt in the question is already AFTER tax, but you took the tax off again. The tax saving is counted only once.',
        'Use the after-tax cost of debt as it is given.');
      add('grossed-up', 'D3', `=${kd}/(1-${t})`,
        'You turned the after-tax cost of debt back into a pre-tax cost. The WACC uses the cost of debt AFTER tax, which the question already gives you.',
        'Use the after-tax cost of debt as it is given.');
    }
    // the cost of equity
    add('weights-swapped', 'D4', `=(${W}-1/(1+${de})*D3)/(${de}/(1+${de}))`,
      'You swapped the two weights: the debt part uses the equity share and you divide by the debt share. Each cost must go with its own weight.',
      'Debt weight = ratio / (1 + ratio) goes with the cost of debt; divide by the equity weight 1 / (1 + ratio).',
      { D1: `=${de}/(1+${de})`, D2: `=1/(1+${de})` });
    add('weights-not-converted', 'D4', `=${W}-${de}*D3`,
      'Your answer is the WACC minus the debt-equity ratio times the cost of debt. That counts equity as 1 whole part and debt as the ratio on top of it, so the parts add up to more than 1. The weights must be parts of the WHOLE firm, and then the whole difference is divided by the equity weight.',
      'Use debt weight = ratio / (1 + ratio) and equity weight = 1 / (1 + ratio), and put brackets around the top: =(WACC-debt weight*cost of debt)/equity weight.',
      { D1: '=1', D2: `=${de}` });
    add('no-weights', 'D4', `=${W}-D3`,
      'You took the cost of debt straight off the WACC with no weights. The WACC is a weighted average, so only debt weight × cost of debt is taken off, and the rest is divided by the equity weight.',
      'Cost of equity = (WACC − debt weight × after-tax cost of debt) / equity weight.');
    add('re-is-wacc', 'D4', `=${W}`,
      'You took the WACC as the cost of equity. The WACC mixes equity and the cheaper debt, so the cost of equity must be higher than the WACC.',
      'Take the debt part off the WACC and divide by the equity weight.');
    add('wacc-over-one-plus-de', 'D4', `=${W}/(1+${de})`,
      'You divided the WACC by (1 + debt-equity ratio). That only multiplies the WACC by the equity weight; the debt part is never taken off.',
      'Cost of equity = (WACC − debt weight × after-tax cost of debt) / equity weight.');
    add('de-in-debt-part', 'D4', `=(${W}-${de}*D3)/D1`,
      'In the debt part you multiplied the cost of debt by the debt-equity ratio instead of the debt weight. The ratio is debt per unit of equity, not debt\'s share of the firm.',
      'Use the debt weight: ratio / (1 + ratio).');
    add('divide-debt-weight', 'D4', `=(${W}-D2*D3)/D2`,
      'You divided by the debt weight at the end. What is left after the debt part is the EQUITY part, so you must divide by the equity weight.',
      'Divide by the equity weight 1 / (1 + ratio).');
    add('equity-weight-in-debt-part', 'D4', `=(${W}-D1*D3)/D1`,
      'In the debt part you multiplied the cost of debt by the equity weight. The cost of debt goes with the debt weight.',
      'Use the debt weight in the debt part.');
    add('no-division', 'D4', `=${W}-D2*D3`,
      'You took the debt part off the WACC but did not divide by the equity weight. What is left is equity weight × cost of equity, not the cost of equity itself.',
      'Divide (WACC − debt weight × after-tax cost of debt) by the equity weight.');
    add('no-subtraction', 'D4', `=${W}/D1`,
      'You divided the WACC by the equity weight but never took the debt part off. Part of the WACC comes from debt, and that part must go first.',
      'Subtract debt weight × after-tax cost of debt from the WACC before dividing.');
    add('debt-not-weighted', 'D4', `=(${W}-D3)/D1`,
      'You took the whole after-tax cost of debt off the WACC instead of only the debt weight times it. Debt is only part of the firm.',
      'Take off debt weight × after-tax cost of debt, then divide by the equity weight.');
    add('divide-before-subtract', 'D4', `=${W}/D1-D2*D3`,
      'You divided only the WACC by the equity weight and then took off the debt part, which is not divided. The whole difference must be divided.',
      'Put brackets around (WACC − debt weight × cost of debt), then divide by the equity weight.');
    add('extra-tax', 'D4', `=(${W}-D2*D3)/D1*(1-${t})`,
      'After dividing by the equity weight you multiplied by (1 − tax rate) once more. The cost of equity is not taxed: only the cost of debt gets the tax saving.',
      'Stop at (WACC − debt weight × after-tax cost of debt) / equity weight.');
    add('divided-twice', 'D4', `=(${W}-D2*D3)/D1/D1`,
      'You divided by the equity weight two times. One division is enough to turn the equity part into the cost of equity.',
      'Divide by the equity weight once.');
    add('sign', 'D4', `=(${W}+D2*D3)/D1`,
      'You added the debt part to the WACC instead of taking it off. The debt part must be removed to leave only the equity part.',
      'Use (WACC − debt weight × after-tax cost of debt) / equity weight.');
    return L.filter((e) => ref.cells[e.step] !== undefined);
  },
  // END wacc-solve
  // BEGIN cost-of-debt
  'cost-of-debt': function lib(ex, d, ref) {
    const c = d.at(/^Coupon rate$/), T = d.at(/^Years left$/), q = d.at(/^Bond price/), face = d.at(/^Face value$/), t = d.at(/^Tax rate$/);
    const dp = d.at(/^Preference dividend$/), pp = d.at(/^Preference share price$/);
    const L = [];
    const num = (x) => { const r = String(d.raw[x] ?? ''); const v = parseFloat(r.replace(/[%,]/g, '')); return /%\s*$/.test(r) ? v / 100 : v; };
    // the half-year yield, worked out here (bisection) to get the rounded number a student types
    const n = { c: num(c), T: num(T), q: num(q), F: num(face) };
    const pv = (y) => { let s = 0; for (let k = 1; k <= 2 * n.T; k++) s += n.c * n.F / 2 / (1 + y) ** k; return s + n.F / (1 + y) ** (2 * n.T); };
    let lo = 0.000001, hi = 1; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (pv(m) > n.q / 100 * n.F) lo = m; else hi = m; }
    const yR = Math.round(lo * 1000) / 1000;
    const add = (id, step, wrong, why, fix, over) => L.push(over ? { id, step, wrong, over, why, fix } : { id, step, wrong, why, fix });
    // (a) the inputs of RATE
    add('full-coupon', 'D3', `=RATE(2*${T},${c}*${face},-D2,${face})`,
      'You used the whole yearly coupon for each half-year. The bond pays twice a year, so each payment is only half of the yearly coupon.',
      'Divide the yearly coupon by 2: coupon rate × face value / 2.', { D1: `=${c}*${face}` });
    add('coupon-after-tax', 'D3', `=RATE(2*${T},${c}*${face}/2*(1-${t}),-D2,${face})`,
      'You took the tax off the coupon before finding the yield. RATE must find the yield the bond really pays BEFORE tax; the tax is taken off afterwards, in the after-tax step.',
      'Use the plain half-year coupon in RATE, and multiply the yearly yield by (1 − tax rate) only at the end.', { D1: `=${c}*${face}/2*(1-${t})` });
    add('price-at-face', 'D3', `=RATE(2*${T},D1,-${face},${face})`,
      'You used the face value as the bond price. The bond trades at a different price (a percent of face value), and the yield depends on what you pay for it today.',
      'Bond price = price in percent / 100 × face value.', { D2: `=${face}` });
    add('price-no-face', 'D3', `=RATE(2*${T},D1,-${q},${face})`,
      'You used the price in percent as if it were money. The price is a percent of the face value, so it must be turned into money first.',
      'Bond price = price in percent / 100 × face value.', { D2: `=${q}` });
    add('price-pref-price', 'D3', `=RATE(2*${T},D1,-${pp}/100*${face},${face})`,
      'You took the preference share price instead of the bond price. The bond yield must use the bond\'s own price.',
      'Use the bond price (percent of face) / 100 × face value.', { D2: `=${pp}/100*${face}` });
    add('price-not-percent', 'D3', `=RATE(2*${T},D1,-${q}*${face},${face})`,
      'You typed the price as a whole number instead of a percent: the price became 100 times the real price, so RATE gives an error or a nonsense rate.',
      'Divide the price by 100 (or type it with %): price / 100 × face value.', { D2: `=${q}*${face}` });
    // (b) RATE itself
    add('years-not-half', 'D3', `=RATE(${T},D1,-D2,${face})`,
      'You used the number of years in RATE, but the coupons are paid every half-year. With a half-year coupon the number of periods must be half-years too: twice the years.',
      'Use 2 × years as the number of periods in RATE.');
    add('rate-price-positive', 'D3', `=RATE(2*${T},D1,D2,${face})`,
      'The price in RATE has the wrong sign. You pay the price today (money out, a minus) and get the coupons and face value later (money in, a plus); with all signs the same RATE gives a nonsense rate.',
      'Put a minus in front of the price: RATE(periods, coupon, -price, face value).');
    add('rate-no-fv', 'D3', `=RATE(2*${T},D1,-D2)`,
      'The face value is missing in RATE, so the bond is treated as if it paid nothing back at the end. A bond repays its face value at maturity.',
      'Add the face value as the last part: RATE(periods, coupon, -price, face value).');
    add('rate-type-1', 'D3', `=RATE(2*${T},D1,-D2,${face},1)`,
      'You added type 1 in RATE, which means payments at the START of each period. Bond coupons are paid at the END of each half-year.',
      'Leave out the type (or use 0): RATE(periods, coupon, -price, face value).');
    add('rate-fv-price', 'D3', `=RATE(2*${T},D1,-D2,D2)`,
      'You put the bond price as the amount repaid at the end. At maturity the bond repays its face value, not today\'s price.',
      'Use the face value as the last part of RATE.');
    add('rounded-yield', 'D3', `=${yR}`,
      'You typed a rounded half-year yield instead of using the RATE result. The cost of debt is sensitive to small changes, so the rounded number gives wrong answers.',
      'Point to the RATE cell instead of typing the number.');
    // (c) half-year to year
    add('not-annualised', 'D4', '=D3',
      'You used the half-year yield as the yearly cost of debt. RATE gives the yield for one period, which is half a year here.',
      'Multiply the half-year yield by 2.');
    add('annualised-twice', 'D4', '=D3*4',
      'You multiplied the half-year yield by 4. A year has two half-years, so it is times 2.',
      'Multiply the half-year yield by 2 only once.');
    add('effective-annual', 'D4', '=(1+D3)^2-1',
      'You compounded the half-year yield to an effective yearly rate. The cost of debt of a bond is quoted as the half-year yield times 2 (the yearly yield to maturity), not compounded.',
      'Use half-year yield × 2.');
    add('coupon-as-yield', 'D4', `=${c}`,
      'Your cost of debt equals the coupon rate: you used the coupon rate itself, or put the face value in RATE as the price (which always gives back the coupon rate). The coupon only fixes the payments; the bond trades at a different price, so investors earn a different yield.',
      'Find the yield to maturity with RATE using the bond\'s price, then multiply by 2.');
    add('current-yield', 'D4', `=${c}*${face}/D2`,
      'Your cost of debt is the current yield (yearly coupon divided by the price). That ignores the gain or loss when the bond is repaid at face value, so it is not the yield to maturity. (RATE also gives this number if the price is put in as the amount repaid at the end.)',
      'Use RATE with the half-year coupon, the price and the face value, then multiply by 2.');
    add('approx-ytm', 'D4', `=(${c}*${face}+(${face}-D2)/${T})/((${face}+D2)/2)`,
      'You used the rule-of-thumb formula for the yield. It is only an approximation; the exercise wants the exact yield from RATE.',
      'Use RATE(2 × years, half-year coupon, -price, face value) and multiply by 2.');
    add('premium-current-yield', 'D4', `=(${c}*${face}-(D2-${face})/${T})/${face}`,
      'You took the premium per year off the coupon and divided by the face value. That is a rough shortcut, not the yield to maturity, and it ignores the timing of the payments.',
      'Use RATE(2 × years, half-year coupon, -price, face value) and multiply by 2.');
    // (d) after tax
    add('no-tax', 'D5', '=D4',
      'You did not take the tax off. Interest is tax deductible, so the firm\'s real cost of debt is the pre-tax cost times (1 − tax rate).',
      'Multiply the pre-tax cost of debt by (1 − tax rate).');
    add('tax-not-one-minus', 'D5', `=D4*${t}`,
      'You multiplied by the tax rate. That gives the tax saving, not the cost of debt after tax.',
      'Multiply by (1 − tax rate).');
    add('tax-twice', 'D5', `=D4*(1-${t})*(1-${t})`,
      'You took the tax off two times. The tax saving is counted only once.',
      'Multiply the pre-tax cost by (1 − tax rate) once.');
    add('tax-as-points', 'D5', `=D4-${t}`,
      'You subtracted the tax rate from the cost of debt. The tax takes away a PART of the interest, so you multiply by (1 − tax rate), not subtract percentage points.',
      'Use pre-tax cost × (1 − tax rate).');
    add('tax-brackets', 'D5', `=D4*1-${t}`,
      'The brackets are missing: Excel multiplies by 1 and then subtracts the whole tax rate.',
      'Write it with brackets: =pre-tax cost*(1-tax rate).');
    add('tax-divided', 'D5', `=D4/(1-${t})`,
      'You divided by (1 − tax rate), which makes the cost higher. The tax saving makes debt cheaper, so multiply instead.',
      'Multiply the pre-tax cost by (1 − tax rate).');
    add('tax-on-coupon-rate', 'D5', `=${c}*(1-${t})`,
      'In the after-tax step you used the coupon rate instead of the yield you found. The after-tax cost must start from the pre-tax cost of debt (the yield).',
      'Multiply the pre-tax cost of debt (the yearly yield) by (1 − tax rate).');
    add('tax-on-pref-cost', 'D5', '=D6*(1-${t})'.replace('${t}', t),
      'In the after-tax step you pointed to the cost of preference shares instead of the cost of debt.',
      'Multiply the pre-tax cost of debt (the yearly yield) by (1 − tax rate).');
    // (e) preference shares
    add('pref-taxed', 'D6', `=${dp}/${pp}*(1-${t})`,
      'You took the tax off the cost of preference shares. Preference dividends are paid out of profit after tax and are not tax deductible, so there is no tax saving.',
      'Cost of preference shares = dividend / price, with no tax.');
    add('pref-over-face', 'D6', `=${dp}/${face}`,
      'You divided the preference dividend by the bond\'s face value. The cost of preference shares uses the preference share price.',
      'Divide the dividend by the preference share price.');
    add('pref-over-bond-price', 'D6', `=${dp}/${q}`,
      'You divided the preference dividend by the bond price. The cost of preference shares uses the preference share price.',
      'Divide the dividend by the preference share price.');
    add('pref-halved', 'D6', `=${dp}/2/${pp}`,
      'You halved the preference dividend as if it were paid twice a year like the bond. The dividend given is per year, and we want a yearly cost.',
      'Divide the full yearly dividend by the preference share price.');
    add('pref-inverted', 'D6', `=${pp}/${dp}`,
      'You divided the price by the dividend. The cost is what you get per unit of money paid: dividend divided by price.',
      'Use dividend / preference share price.');
    // a bond that trades at face value: its yield is the coupon rate, so these mistakes give the right number
    const drop = new Set(Math.abs(n.q - 100) < 1e-9 ? ['price-at-face', 'years-not-half', 'rate-fv-price', 'coupon-as-yield', 'current-yield', 'approx-ytm', 'premium-current-yield', 'tax-on-coupon-rate'] : []);
    if (Math.abs(yR - lo) < 1e-9) drop.add('rounded-yield');
    return L.filter((e) => ref.cells[e.step] !== undefined && !drop.has(e.id));
  },
  // END cost-of-debt
  // BEGIN flotation
  'flotation': function lib(ex, d, ref) {
    const I = d.at(/Amount needed/), de = d.at(/Debt-equity/), fe = d.at(/Issue cost, shares/), fd = d.at(/Issue cost, bonds/), re = d.at(/Cost of equity/), rd = d.at(/coupon/), t = d.at(/Tax rate/), cf = d.at(/cash flow/i);
    const num = (x) => { const r = String(d.raw[x] ?? ''); const v = parseFloat(r.replace(/[%,]/g, '')); return /%\s*$/.test(r) ? v / 100 : v; };
    const r6 = (x) => Math.round(x * 1e6) / 1e6;
    const L = [];
    const add = (id, step, wrong, why, fix, over) => L.push(over ? { id, step, wrong, over, why, fix } : { id, step, wrong, why, fix });
    // (a) the weights
    add('de-as-equity-weight', 'D3', `=${de}*${fe}+(1-${de})*${fd}`,
      'You used the debt-equity ratio as the equity weight. The ratio is debt divided by equity, not a share of the whole firm; the equity weight is 1 / (1 + ratio).',
      'Take equity as 1 and debt as the ratio: equity weight = 1 / (1 + ratio), debt weight = 1 − equity weight.',
      { D1: `=${de}` });
    add('weights-swapped', 'D3', `=${de}/(1+${de})*${fe}+1/(1+${de})*${fd}`,
      'You swapped the two weights: the equity weight got the debt share and the debt weight got the equity share. So the share fee and the bond fee (and later the two costs in the WACC) are weighted the wrong way round.',
      'Equity weight = 1 / (1 + ratio) goes with the share fee and the cost of equity; debt weight = ratio / (1 + ratio) goes with the bond fee and the bond cost.',
      { D1: `=${de}/(1+${de})`, D2: '=1-D1' });
    add('de-as-debt-weight', 'D3', `=D1*${fe}+${de}*${fd}`,
      'You used the debt-equity ratio itself as the debt weight. The ratio compares debt with equity, not with the whole firm, so the two weights add up to more than 100%.',
      'Debt weight = ratio / (1 + ratio), or 1 minus the equity weight.',
      { D2: `=${de}` });
    add('one-minus-de-equity', 'D3', `=(1-${de})*${fe}+${de}*${fd}`,
      'You took the equity weight as 1 minus the debt-equity ratio. The ratio is debt divided by EQUITY, not by the whole firm.',
      'Equity weight = 1 / (1 + ratio).',
      { D1: `=1-${de}` });
    // (b) the weighted flotation cost
    add('fee-plain-average', 'D3', `=(${fe}+${fd})/2`,
      'You took the plain average of the two issue costs. The firm raises more of one kind of money than the other, so each fee must count with its weight.',
      'Weighted fee = equity weight × share fee + debt weight × bond fee.');
    add('fee-equity-only', 'D3', `=${fe}`,
      'You used only the share issue cost. Part of the money comes from new bonds, which have their own (lower) fee.',
      'Weighted fee = equity weight × share fee + debt weight × bond fee.');
    add('fee-bond-term-missing', 'D3', `=D1*${fe}`,
      'The bond part is missing: you only have equity weight × share fee. The debt part of the money also costs a fee.',
      'Add debt weight × bond fee.');
    add('fee-whole-numbers', 'D3', `=D1*${r6(num(fe) * 100)}+D2*${r6(num(fd) * 100)}`,
      'You typed the fees as whole numbers (like 11 instead of 11%), so the flotation cost is 100 times too big.',
      'Point to the fee cells (or type the fees with a % sign).');
    add('fee-weights-unweighted-sum', 'D3', `=${fe}+${fd}`,
      'You added the two fees without weights. Each fee only applies to its part of the money.',
      'Weighted fee = equity weight × share fee + debt weight × bond fee.');
    // (c) the amount to raise
    add('no-gross-up', 'D4', `=${I}`,
      'You raised only the amount needed. The fees are paid out of the money raised, so the firm must raise MORE to have the amount it needs left after fees.',
      'Amount to raise = amount needed / (1 − weighted flotation cost).');
    add('gross-up-multiply', 'D4', `=${I}*(1+D3)`,
      'You multiplied the amount by (1 + fee). The fee is a share of the amount RAISED, not of the amount needed, so this is a little too small.',
      'Divide instead: amount needed / (1 − weighted flotation cost).');
    add('gross-up-times-one-minus', 'D4', `=${I}*(1-D3)`,
      'You multiplied the amount by (1 − fee). That is what is left after paying fees on the amount needed, so it is less than the firm needs.',
      'Divide instead: amount needed / (1 − weighted flotation cost).');
    add('gross-up-bond-fee', 'D4', `=${I}/(1-${fd})`,
      'You grossed up with the bond fee only. The money comes from both shares and bonds, so you must use the weighted fee.',
      'Divide by (1 − weighted flotation cost).');
    add('gross-up-share-fee', 'D4', `=${I}/(1-${fe})`,
      'You grossed up with the share fee only. The money comes from both shares and bonds, so you must use the weighted fee.',
      'Divide by (1 − weighted flotation cost).');
    add('gross-up-twice', 'D4', `=${I}/(1-D3)/(1-D3)`,
      'You divided by (1 − fee) two times, so the fees are counted twice.',
      'Divide by (1 − weighted flotation cost) once.');
    add('gross-up-brackets', 'D4', `=${I}/1-D3`,
      'The brackets are missing: Excel divides by 1 and then subtracts the fee, so you get the amount minus a small percent.',
      'Write =amount/(1-fee) with brackets.');
    add('fee-added-as-money', 'D4', `=${I}+D3`,
      'You added the fee rate to the amount as if it were money. The fee is a percent of the amount raised, so it must gross the amount up by dividing.',
      'Amount to raise = amount needed / (1 − weighted flotation cost).');
    add('divide-by-fee', 'D4', `=${I}/D3`,
      'You divided the amount by the fee itself. You must divide by the part that is LEFT after the fee: 1 − fee.',
      'Amount to raise = amount needed / (1 − weighted flotation cost).');
    // (d) the WACC
    add('wacc-plain-average', 'D5', `=(${re}+${rd}*(1-${t}))/2`,
      'You took the plain average of the cost of equity and the after-tax bond cost. The WACC is a WEIGHTED average: each cost counts with its share of the firm.',
      'WACC = equity weight × cost of equity + debt weight × coupon × (1 − tax rate).');
    add('wacc-no-weights', 'D5', `=${re}+${rd}*(1-${t})`,
      'You added the two costs without weights. Each cost must be multiplied by its share of the firm.',
      'WACC = equity weight × cost of equity + debt weight × coupon × (1 − tax rate).');
    add('wacc-no-tax', 'D5', `=D1*${re}+D2*${rd}`,
      'The tax saving on debt is missing. Interest is tax deductible, so the bond really costs the coupon times (1 − tax rate).',
      'Multiply the bond coupon by (1 − tax rate) in the WACC.');
    add('wacc-tax-not-one-minus', 'D5', `=D1*${re}+D2*${rd}*${t}`,
      'You multiplied the bond cost by the tax rate. That is the tax saving, not the cost after tax.',
      'Multiply by (1 − tax rate).');
    add('wacc-tax-everything', 'D5', `=(D1*${re}+D2*${rd})*(1-${t})`,
      'You took the tax off the whole WACC, so the cost of equity is taxed too. Only interest on debt is tax deductible.',
      'Put (1 − tax rate) only on the bond coupon.');
    add('wacc-tax-twice', 'D5', `=D1*${re}+D2*${rd}*(1-${t})*(1-${t})`,
      'You took the tax off the bond cost two times. The tax saving counts only once.',
      'Multiply the coupon by (1 − tax rate) once.');
    add('wacc-equity-cost-for-debt', 'D5', `=D1*${re}+D2*${re}*(1-${t})`,
      'You used the cost of equity in the debt part. Bonds issued at par cost their coupon rate, which is lower.',
      'Use the bond coupon in the debt part: debt weight × coupon × (1 − tax rate).');
    add('wacc-fee-in-cost', 'D5', `=D1*${re}+D2*(${rd}*(1-${t})+${fd})`,
      'You added the bond issue cost into the cost of debt. In this method the fees are handled by raising more money (the amount to raise), so putting them in the discount rate counts them twice.',
      'Leave the fees out of the WACC: equity weight × cost of equity + debt weight × coupon × (1 − tax rate).');
    add('wacc-coupon-whole-number', 'D5', `=D1*${re}+D2*${r6(num(rd) * 100)}*(1-${t})`,
      'You typed the coupon as a whole number (like 5.5 instead of 5.5%), so the debt part is 100 times too big.',
      'Point to the coupon cell (or type it with a % sign).');
    add('wacc-brackets', 'D5', `=D1*${re}+D2*${rd}*1-${t}`,
      'The brackets are missing: Excel multiplies by 1 and then subtracts the whole tax rate from the WACC.',
      'Write the debt part as debt weight*coupon*(1-tax rate) with brackets.');
    // (e) the NPV
    add('npv-cost-of-equity', 'D6', `=${cf}/${re}-D4`,
      'You discounted the cash flow at the cost of equity. The plant is paid for with both shares and bonds, so the right rate is the WACC.',
      'Value of the plant = yearly cash flow / WACC; then subtract the amount raised.');
    add('npv-after-tax-coupon', 'D6', `=${cf}/(${rd}*(1-${t}))-D4`,
      'You discounted the cash flow at the after-tax bond cost. The plant is paid for with both shares and bonds, so the right rate is the WACC.',
      'Divide the yearly cash flow by the WACC.');
    add('npv-by-fee', 'D6', `=${cf}/D3-D4`,
      'You divided the cash flow by the flotation cost. The value of a cash flow for ever is cash flow divided by the discount rate, the WACC.',
      'Divide the yearly cash flow by the WACC.');
    add('npv-annuity', 'D6', `=PV(D5,20,-${cf})-D4`,
      'You valued the cash flow as an annuity for a fixed number of years. The plant gives the cash flow for ever, so its value is a perpetuity: cash flow divided by the WACC.',
      'Value of the plant = yearly cash flow / WACC.');
    add('npv-needed-not-raised', 'D6', `=${cf}/D5-${I}`,
      'You subtracted only the amount needed. The firm must really pay out the amount RAISED (needed plus fees), so that is the cost of the plant.',
      'Subtract the amount to raise (the grossed-up amount).');
    add('npv-subtract-before', 'D6', `=(${cf}-D4)/D5`,
      'You subtracted the amount raised from the yearly cash flow before dividing by the WACC. The amount raised is paid once, today; only the yearly cash flow is turned into a value by dividing by the WACC.',
      'NPV = yearly cash flow / WACC − amount to raise.');
    add('npv-extra-discount', 'D6', `=(${cf}/D5-D4)/(1+D5)`,
      'You discounted the NPV one more year. Cash flow / WACC is already the value today, and the amount raised is paid today too.',
      'NPV = yearly cash flow / WACC − amount to raise, with no extra discounting.');
    add('npv-taxed-cf', 'D6', `=${cf}*(1-${t})/D5-D4`,
      'You took tax off the cash flow, but the question already gives the AFTER-tax cash flow.',
      'Use the yearly cash flow as given.');
    add('npv-no-investment', 'D6', `=${cf}/D5`,
      'You found the value of the plant but did not subtract what it costs. NPV is the value minus the money paid today.',
      'Subtract the amount to raise.');
    // when the weighted fee happens to equal the WACC, dividing by the fee gives the right NPV
    const wE = 1 / (1 + num(de)), fee = wE * num(fe) + (1 - wE) * num(fd), wacc = wE * num(re) + (1 - wE) * num(rd) * (1 - num(t));
    const drop = new Set(Math.abs(fee - wacc) < 1e-9 ? ['npv-by-fee'] : []);
    return L.filter((e) => ref.cells[e.step] !== undefined && !drop.has(e.id));
  },
  // END flotation
  // BEGIN wacc-market
  'wacc-market': function lib(ex, d, ref) {
    const nb = d.at(/^Number of bonds/), c = d.at(/^Coupon rate/), T = d.at(/^Years to maturity/), q = d.at(/^Bond price/);
    const ns = d.at(/^Number of shares/), ps0 = d.at(/^Share price/), beta = d.at(/^Beta/);
    const np = d.at(/^Preference shares/), pp = d.at(/^Preference share price/), dp = d.at(/^Preference dividend/);
    const rf = d.at(/^Risk-free rate/), mrp = d.at(/^Market risk premium/), t = d.at(/^Tax rate/);
    const L = [];
    const add = (id, step, wrong, why, fix, over) => L.push(over ? { id, step, wrong, over, why, fix } : { id, step, wrong, why, fix });
    const rate = (n, pmt, pv) => `RATE(${n},${pmt},${pv},D1)`;
    // (a) market values
    add('debt-at-face', 'D2', `=${nb}*D1`,
      'You valued the bonds at their face value. The WACC weights use MARKET values, and the bonds trade at a percent of face value, not at face value.',
      'Market value of debt = number of bonds × face value × price in percent / 100.');
    add('debt-count-only', 'D2', `=${nb}`,
      'You used the number of bonds as their value. Each bond is worth its price, so the count must be multiplied by the price of one bond.',
      'Market value of debt = number of bonds × face value × price in percent / 100.');
    add('debt-no-face', 'D2', `=${nb}*${q}/100`,
      'You forgot the face value of one bond: the price in percent / 100 is only a fraction, it must be multiplied by the face value to get money.',
      'Market value of debt = number of bonds × face value × price in percent / 100.');
    add('debt-percent-by-10', 'D2', `=${nb}*D1*${q}/10`,
      'You divided the price in percent by 10 instead of 100, so the bonds are worth ten times too much.',
      'Divide the price in percent by 100.');
    add('debt-doubled', 'D2', `=${nb}*D1*${q}/100*2`,
      'You doubled the value of the bonds. Paying the coupon twice a year changes how often interest comes, not what the bonds are worth today; their value is just number × price.',
      'Market value of debt = number of bonds × face value × price in percent / 100, with no × 2.');
    add('pref-value-dividend', 'D4', `=${np}*${dp}`,
      'You multiplied the number of preference shares by their dividend. The market value uses their PRICE: number of shares × price.',
      'Market value of preference shares = number of preference shares × their price.');
    add('pref-value-share-price', 'D4', `=${np}*${ps0}`,
      'You used the price of the ordinary shares for the preference shares. Preference shares have their own price.',
      'Market value of preference shares = number × preference share price.');
    add('v-no-pref', 'D5', '=D2+D3',
      'You left the preference shares out of the total value. They are a third source of money, so V is debt + ordinary shares + preference shares, and the weights only add up to 1 with all three.',
      'Add the market value of the preference shares to V.');
    add('v-no-debt', 'D5', '=D3+D4',
      'You left the bonds out of the total value. Debt is a source of money too, so it must be in V and in the WACC.',
      'V = debt + ordinary shares + preference shares.');
    add('v-debt-twice', 'D5', '=D2+D3+D4+D2',
      'The bonds count two times in your total value: either you added them to V twice, or the value of the bonds itself was doubled. Each source belongs in V once, at its market value.',
      'V = debt + ordinary shares + preference shares, each once.');
    // (b) cost of equity (CAPM)
    add('capm-no-beta', 'D9', `=${rf}+${mrp}`,
      'You forgot the beta: risk-free rate + market risk premium is the return of the whole market. The CAPM multiplies the premium by the firm\'s own beta.',
      'Cost of equity = risk-free rate + beta × market risk premium.');
    add('capm-no-rf', 'D9', `=${beta}*${mrp}`,
      'The risk-free rate is missing. The CAPM starts from the risk-free rate and adds beta times the market risk premium.',
      'Cost of equity = risk-free rate + beta × market risk premium.');
    add('capm-mrp-twice', 'D9', `=${rf}+${beta}*${mrp}+${mrp}`,
      'You added the market risk premium one more time. The premium already is inside beta × market risk premium; it is not added again (it is a premium, not the market return).',
      'Cost of equity = risk-free rate + beta × market risk premium.');
    add('capm-brackets', 'D9', `=(${rf}+${beta})*${mrp}`,
      'The brackets are in the wrong place: the risk-free rate is multiplied by the premium too. Only beta multiplies the premium.',
      'Write =risk-free rate+beta*market risk premium.');
    add('capm-beta-added', 'D9', `=${rf}+${beta}+${mrp}`,
      'You added beta instead of multiplying the market risk premium by it.',
      'Cost of equity = risk-free rate + beta × market risk premium.');
    // (c) pre-tax cost of debt
    add('kd-coupon-rate', 'D13', `=${c}`,
      'You used the coupon rate as the cost of debt. The bonds do not trade at face value, so investors earn a different yield; the cost of debt is the yield to maturity.',
      'Find the half-year yield with RATE (coupon, price, face value) and multiply by 2.');
    add('kd-after-tax-coupon', 'D13', `=${c}*(1-${t})`,
      'You used the coupon after tax as the pre-tax cost of debt, and the WACC then takes the tax off a second time. The pre-tax cost is the bond\'s yield to maturity, with no tax yet.',
      'Use the yield to maturity from RATE × 2 here; the tax is taken off only once, in the WACC.');
    add('kd-current-yield', 'D13', `=${c}/(${q}/100)`,
      'You used the current yield (coupon divided by the price). That ignores the gain or loss when the bond is repaid at face value, so it is not the yield to maturity.',
      'Use RATE with the half-year coupon, the price and the face value, then multiply by 2.');
    add('kd-not-doubled', 'D13', '=D12',
      'You used the half-year yield from RATE as the yearly cost of debt. The coupons are paid every half-year, so RATE gives a half-year rate.',
      'Multiply the half-year yield by 2.');
    add('kd-effective', 'D13', '=(1+D12)^2-1',
      'You compounded the half-year yield. The cost of debt of a bond is quoted as half-year yield × 2, not compounded.',
      'Use 2 × the half-year yield.');
    add('kd-years-not-half', 'D13', `=2*${rate(T, 'D10', `-${q}*D1/100`)}`,
      'You used the number of years as the number of periods in RATE. The coupon is paid twice a year, so the periods are half-years: twice the years.',
      'Use 2 × years to maturity as the number of periods.',
      { D11: `=${T}` });
    add('kd-full-coupon', 'D13', `=2*${rate(`${T}*2`, `${c}*D1`, `-${q}*D1/100`)}`,
      'You put the whole yearly coupon in each half-year period of RATE. With half-year periods the coupon is half of the yearly coupon.',
      'Use coupon rate × face value / 2 as the payment in RATE.',
      { D10: `=${c}*D1` });
    add('kd-price-percent', 'D13', `=2*${rate('D11', 'D10', `-${q}`)}`,
      'In RATE you used the price in percent as if it were money. With a face value of 1,000 the price in money is the percent / 100 × 1,000.',
      'Use -price in percent / 100 × face value as the price in RATE.');
    add('kd-price-positive', 'D13', `=2*${rate('D11', 'D10', `${q}*D1/100`)}`,
      'The price in RATE has the wrong sign. You pay the price today (a minus) and get the coupons and face value later (a plus).',
      'Put a minus in front of the price in RATE.');
    add('kd-no-fv', 'D13', `=2*RATE(D11,D10,-${q}*D1/100)`,
      'The face value is missing in RATE, so the bond is treated as if it paid nothing back at the end.',
      'Add the face value as the last part of RATE.');
    // (d) preference shares
    add('kp-share-price', 'D14', `=${dp}/${ps0}`,
      'You divided the preference dividend by the ordinary share price. It must be divided by the preference share price.',
      'Cost of preference shares = preference dividend / preference share price.');
    add('kp-taxed', 'D14', `=${dp}/${pp}*(1-${t})`,
      'You took tax off the cost of preference shares. Preference dividends are not tax deductible, so there is no tax saving.',
      'Cost of preference shares = dividend / price, with no tax.');
    add('kp-inverted', 'D14', `=${pp}/${dp}`,
      'You divided the price by the dividend. The cost is dividend divided by price.',
      'Use dividend / preference share price.');
    // (e) WACC
    add('wacc-no-tax', 'D15', '=D6*D9+D7*D14+D8*D13',
      'The debt cost is used before tax. Interest is tax deductible, so in the WACC the cost of debt is multiplied by (1 − tax rate).',
      'Multiply the debt part by (1 − tax rate).');
    add('wacc-tax-everything', 'D15', `=(D6*D9+D7*D14+D8*D13)*(1-${t})`,
      'You took the tax off the whole WACC, so the costs of ordinary and preference shares are taxed too. Only interest on debt is tax deductible.',
      'Put (1 − tax rate) only on the debt part.');
    add('wacc-tax-twice', 'D15', `=D6*D9+D7*D14+D8*D13*(1-${t})*(1-${t})`,
      'You took the tax off the cost of debt two times. The tax saving counts only once.',
      'Multiply the cost of debt by (1 − tax rate) once.');
    add('wacc-plain-average', 'D15', `=(D9+D14+D13*(1-${t}))/3`,
      'You took the plain average of the three costs. The WACC is a WEIGHTED average: each cost counts with its market value share of the firm.',
      'Multiply each cost by its weight (its market value / V) and add them.');
    add('wacc-no-pref', 'D15', `=D6*D9+D8*D13*(1-${t})`,
      'The preference shares are missing from the WACC, so the weights do not add up to 1.',
      'Add preference weight × cost of preference shares.');
    add('wacc-no-pref-no-tax', 'D15', '=D6*D9+D8*D13',
      'Two things are missing in the WACC: the preference shares (so the weights do not add up to 1) and the tax on the cost of debt.',
      'Add preference weight × cost of preference shares, and multiply the debt cost by (1 − tax rate).');
    add('wacc-re-for-debt', 'D15', `=D6*D9+D7*D14+D8*D9*(1-${t})`,
      'In the debt part of the WACC you used the cost of equity instead of the pre-tax cost of debt.',
      'Use the cost of debt (the bond\'s yield) in the debt part.');
    add('wacc-equity-weight-two-sources', 'D15', `=D3/(D2+D3)*D9+D7*D14+D8*D13*(1-${t})`,
      'For the weight of ordinary shares you divided by debt + ordinary shares only. Every weight must divide by the same total V, which includes the preference shares.',
      'Weight of ordinary shares = their value / V.');
    add('wacc-weights-swapped', 'D15', `=D8*D9+D7*D14+D6*D13*(1-${t})`,
      'You swapped the weights of debt and ordinary shares: the cost of equity got the debt weight and the cost of debt got the equity weight.',
      'Multiply each cost by its own weight.');
    // a bond that trades at face value: its yield is the coupon rate, so these mistakes give the right number
    const atPar = Math.abs(parseFloat(String(d.raw[q] ?? '').replace(/[%,]/g, '')) - 100) < 1e-9;
    const drop = new Set(atPar ? ['debt-at-face', 'kd-coupon-rate', 'kd-current-yield', 'kd-years-not-half', 'kd-price-percent'] : []);
    return L.filter((e) => ref.cells[e.step] !== undefined && !drop.has(e.id));
  },
  // END wacc-market
  // BEGIN risk-adjusted
  'risk-adjusted': function lib(ex, d, ref) {
    const C = d.at(/First-year saving/), g = d.at(/^Growth/), de = d.at(/Debt-equity/), re = d.at(/Cost of equity/), rd = d.at(/After-tax cost of debt/), adj = d.at(/Risk adjustment/);
    const whole = (c) => parseFloat(String(d.raw[c] ?? '').replace(/[%,]/g, ''));
    const L = [
      { id: 'we-is-de', step: 'D1', wrong: `=${de}`,
        why: 'You used the debt-equity ratio itself as the equity weight. The ratio compares debt with equity; it is not the share of equity in the whole firm, so your two weights no longer add up to 1.',
        fix: 'Equity weight = 1 divided by (1 plus the debt-equity ratio).' },
      { id: 'wd-is-de', step: 'D2', wrong: `=${de}`,
        why: 'You used the debt-equity ratio itself as the debt weight. The ratio is debt divided by equity, not debt divided by the whole firm (debt plus equity), so the weights do not add up to 1.',
        fix: 'Debt weight = the debt-equity ratio divided by (1 plus the debt-equity ratio).' },
      { id: 'we-no-brackets', step: 'D1', wrong: `=1/1+${de}`,
        why: 'The brackets around (1 + debt-equity ratio) are missing. Excel divides first, so it works out 1/1 and then adds the ratio, which gives a weight above 1.',
        fix: 'Put brackets around the bottom: 1/(1 + debt-equity ratio).' },
      { id: 'wd-no-brackets', step: 'D2', wrong: `=${de}/1+${de}`,
        why: 'The brackets around (1 + debt-equity ratio) are missing. Excel divides the ratio by 1 first and then adds the ratio again, so the debt weight is far too big.',
        fix: 'Put brackets around the bottom: ratio/(1 + ratio).' },
      { id: 'wacc-is-re', step: 'D3', wrong: `=${re}`,
        why: 'You took the cost of equity as the whole WACC. The firm also uses debt, which is cheaper, so the WACC must mix both costs by their weights.',
        fix: 'WACC = equity weight × cost of equity + debt weight × after-tax cost of debt.' },
      { id: 'wacc-no-weights', step: 'D3', wrong: `=${re}+${rd}`,
        why: 'You added the cost of equity and the cost of debt without weights. The WACC is a weighted AVERAGE: each cost counts only for its share of the firm.',
        fix: 'Multiply each cost by its weight before adding: equity weight × cost of equity + debt weight × cost of debt.' },
      { id: 'wacc-no-debt-weight', step: 'D3', wrong: `=D1*${re}+${rd}`,
        why: 'You weighted the cost of equity but added the cost of debt in full. The cost of debt must also be multiplied by its weight.',
        fix: 'Multiply the after-tax cost of debt by the debt weight too.' },
      { id: 'wacc-weights-swapped', step: 'D3', wrong: `=D2*${re}+D1*${rd}`,
        why: 'You swapped the weights: the cost of equity got the debt weight and the cost of debt got the equity weight.',
        fix: 'Cost of equity goes with the equity weight, cost of debt with the debt weight.' },
      { id: 'wacc-plus-adj', step: 'D3', wrong: `=D1*${re}+D2*${rd}+${adj}`,
        why: 'You added the risk adjustment already inside the WACC. The WACC is the firm\'s normal rate; the extra percent belongs only to the project\'s discount rate in the next step.',
        fix: 'Leave the risk adjustment out of the WACC and add it only to get the project\'s discount rate.' },
      { id: 'adj-on-re', step: 'D3', wrong: `=D1*(${re}+${adj})+D2*${rd}`,
        why: 'You added the risk adjustment to the cost of equity before weighting. The question adds it to the WACC itself, and only once, for the project\'s rate.',
        fix: 'Work out the plain WACC first, then add the risk adjustment to it in the next step.' },
      { id: 'no-adj', step: 'D4', wrong: '=D3',
        why: 'Your project rate is only the WACC: the risk adjustment is not in it. The project is riskier than the firm\'s normal business, so its discount rate must be higher than the WACC.',
        fix: 'Keep the WACC as it is, and add the risk adjustment to it to get the project rate.' },
      { id: 'adj-as-whole', step: 'D4', wrong: '=D3+1',
        why: 'You typed the risk adjustment as a whole number, so Excel added 100% instead of one percent. A percent must be typed with the % sign.',
        fix: 'Click the risk adjustment cell instead of typing the number.' },
      { id: 'adj-plus-growth', step: 'D4', wrong: `=D3+${adj}+${g}`,
        why: 'You also added the growth rate to the discount rate. The growth belongs in the price formula, where it is subtracted from the rate; it is not part of the rate itself.',
        fix: 'Discount rate = WACC + risk adjustment only.' },
      { id: 'price-no-growth', step: 'D5', wrong: `=${C}/D4`,
        why: 'You used a plain perpetuity, which assumes the savings stay the same for ever. The savings grow every year, so the formula must take the growth into account.',
        fix: 'For savings that grow for ever: first-year saving / (discount rate − growth).' },
      { id: 'price-one-year', step: 'D5', wrong: `=${C}/(1+D4)`,
        why: 'You discounted only one payment of the saving. The saving comes every year for ever and keeps growing, so you need the growing-perpetuity formula.',
        fix: 'Use first-year saving / (discount rate − growth).' },
      { id: 'price-no-disc', step: 'D5', wrong: `=${C}`,
        why: 'You took the first-year saving as the value of the project. The project gives a saving every year for ever, and future money must be discounted to today.',
        fix: 'Value today = first-year saving / (discount rate − growth).' },
      { id: 'price-plus-g', step: 'D5', wrong: `=${C}/(D4+${g})`,
        why: 'You added the growth in the bottom of the formula. Growth makes the future savings bigger, so it must be SUBTRACTED from the discount rate.',
        fix: 'Use (discount rate − growth) in the bottom.' },
      { id: 'price-grow-value', step: 'D5', wrong: `=${C}/D4*(1+${g})`,
        why: 'You valued the savings as a flat perpetuity and then grew the result by one year. That grows the value instead of the cash flow; the growth must be inside the formula, as (rate − growth).',
        fix: 'Use first-year saving / (discount rate − growth).' },
      { id: 'price-grow-twice', step: 'D5', wrong: `=${C}*(1+${g})/(D4-${g})`,
        why: 'You grew the first saving one more year. The given saving already is the first year\'s saving, which is what the growing-perpetuity formula needs on top.',
        fix: 'Use the first-year saving as it is: saving / (discount rate − growth).' },
      { id: 'price-grow-wacc', step: 'D5', wrong: `=${C}*(1+D4)/(D4-${g})`,
        why: 'You grew the saving with the discount rate. The saving grows with the growth rate, and the first-year saving should not be grown at all.',
        fix: 'Use the first-year saving as it is: saving / (discount rate − growth).' },
      { id: 'price-shrink-g', step: 'D5', wrong: `=${C}/(1+${g})/(D4-${g})`,
        why: 'You shrank the first saving by one year of growth. The saving given is already next year\'s, which is exactly what the formula needs.',
        fix: 'Use the first-year saving as it is: saving / (discount rate − growth).' },
      { id: 'price-disc-twice', step: 'D5', wrong: `=${C}/(D4-${g})/(1+D4)`,
        why: 'You discounted one year too many. The growing-perpetuity formula already gives the value today when the first saving comes in one year.',
        fix: 'Stop at saving / (discount rate − growth); do not divide again by (1 + rate).' },
      { id: 'price-at-re', step: 'D5', wrong: `=${C}/(${re}-${g})`,
        why: 'You discounted at the cost of equity. The project is paid for with both debt and equity, so its rate is the WACC plus the risk adjustment.',
        fix: 'Use the project\'s discount rate in the price formula.' },
      { id: 'price-at-wacc', step: 'D5', wrong: `=${C}/(D3-${g})`,
        why: 'The risk adjustment has no effect on your price: the number is the saving divided by (plain WACC − growth). The project is riskier than normal, so its rate must be higher than the WACC, and the growth stays as it is.',
        fix: 'Use the WACC plus the risk adjustment in the price formula.' },
      { id: 'adj-on-growth', step: 'D5', wrong: `=${C}/(D3-(${g}+${adj}))`, over: { D4: '=D3', D5: `=${C}/(D3-(${g}+${adj}))` },
        why: 'You put the risk adjustment on the growth rate instead of on the discount rate. Extra risk makes the discount rate higher; it does not change how fast the savings grow.',
        fix: 'Add the risk adjustment to the WACC to get the discount rate, and subtract only the growth in the price formula.' },
      { id: 'price-round-rate', step: 'D5', wrong: `=${C}/(ROUND(D4,2)-${g})`,
        why: 'You rounded the discount rate inside the price formula. The price divides by (rate − growth), a small number, so even a small rounding changes the price a lot.',
        fix: 'Use the exact discount rate cell, without ROUND.' },
      { id: 'price-times-adj', step: 'D5', wrong: `=${C}/(D4-${g})*(1-${adj})`,
        why: 'You cut the price by the risk adjustment at the end. The risk is already taken into account through the higher discount rate, so it must not be applied again to the price.',
        fix: 'Price = first-year saving / (discount rate − growth), with nothing more.' },
      { id: 'price-minus-adj', step: 'D5', wrong: `=${C}/(D4-${adj})`,
        why: 'You subtracted the risk adjustment in the bottom of the formula instead of the growth rate.',
        fix: 'Subtract the growth rate: saving / (discount rate − growth).' },
      { id: 'price-no-brackets', step: 'D5', wrong: `=${C}/D4-${g}`,
        why: 'The brackets are missing. Excel divides first and then subtracts the growth from the result, instead of subtracting the growth from the rate.',
        fix: 'Put brackets around the bottom: saving/(rate − growth).' },
      { id: 'growth-as-whole', step: 'D5', wrong: `=${C}/(D4-${whole(g)})`,
        why: 'You typed the growth rate as a whole number without the % sign, so Excel subtracts it as many hundreds of percent and the price turns negative.',
        fix: 'Click the growth cell instead of typing the number.' },
    ];
    // with a debt-equity ratio of 1 the two weights are equal, so swapping them changes nothing
    return L.filter((e) => ref.cells[e.step] !== undefined && !(e.id === 'wacc-weights-swapped' && whole(de) === 1));
  },
  // END risk-adjusted
  // BEGIN cost-of-equity
  'cost-of-equity': function lib(ex, d, ref) {
    const price = d.at(/Share price/), div = d.at(/Latest dividend/), g = d.at(/Dividend growth/), beta = d.at(/Beta/), rf = d.at(/Treasury bill yield/), rm = d.at(/Expected market return/);
    const whole = (c) => parseFloat(String(d.raw[c] ?? '').replace(/[%,]/g, ''));
    const L = [
      { id: 'div-not-grown', step: 'D2', wrong: `=${div}/${price}+${g}`,
        why: 'The year of growth has no effect on your dividend yield: the number is the latest dividend divided by the share price. The model needs NEXT year\'s dividend (one year of growth) divided by the price TODAY (no growth).',
        fix: 'Next year\'s dividend = latest dividend × (1 + growth).' },
      { id: 'div-grown-twice', step: 'D2', wrong: `=${div}*(1+${g})^2/${price}+${g}`,
        why: 'You grew the dividend two years. Next year\'s dividend is only one year away from the latest one, so grow it once.',
        fix: 'Next year\'s dividend = latest dividend × (1 + growth), only once.' },
      { id: 'grow-with-rm', step: 'D2', wrong: `=${div}*(1+${rm})/${price}+${rm}`,
        why: 'You used the expected market return as the growth rate, both to grow the dividend and as the growth added at the end. The dividend grows at the dividend growth rate given in the question; the market return belongs only in CAPM.',
        fix: 'Use the dividend growth rate in both places: next dividend = latest × (1 + growth), then / price + growth.' },
      { id: 'grow-with-rf', step: 'D2', wrong: `=${div}*(1+${rf})/${price}+${rf}`,
        why: 'You used the treasury bill yield as the growth rate, both to grow the dividend and as the growth added at the end. The dividend grows at the dividend growth rate given in the question; the treasury bill yield belongs only in CAPM.',
        fix: 'Use the dividend growth rate in both places: next dividend = latest × (1 + growth), then / price + growth.' },
      { id: 'ddm-no-g', step: 'D2', wrong: `=D1/${price}`,
        why: 'You stopped at the dividend yield (next dividend divided by the price). Shareholders also expect the dividend, and the share price, to grow, so the growth rate must be added.',
        fix: 'Cost of equity = next dividend / price + growth.' },
      { id: 'ddm-minus-g', step: 'D2', wrong: `=D1/${price}-${g}`,
        why: 'You subtracted the growth rate. Growth is part of what shareholders earn, so it must be ADDED to the dividend yield.',
        fix: 'Cost of equity = next dividend / price + growth.' },
      { id: 'ddm-g-whole', step: 'D2', wrong: `=D1/${price}+${whole(g)}`,
        why: 'You typed the growth rate as a whole number without the % sign, so Excel adds hundreds of percent.',
        fix: 'Click the growth cell instead of typing the number.' },
      { id: 'ddm-price-plus-g', step: 'D2', wrong: `=D1/(${price}+${g})`,
        why: 'You added the growth to the share price in the bottom of the fraction. The growth rate is added AFTER dividing the dividend by the price.',
        fix: 'Cost of equity = next dividend / price, and then + growth.' },
      { id: 'ddm-price-minus-g', step: 'D2', wrong: `=D1/(${price}-${g})`,
        why: 'You subtracted the growth from the share price in the bottom of the fraction. A rate cannot be taken from a price; the growth rate is added after dividing.',
        fix: 'Cost of equity = next dividend / price, and then + growth.' },
      { id: 'ddm-wrong-g', step: 'D2', wrong: `=D1/${price}+${rm}`,
        why: 'You added the expected market return instead of the dividend growth rate. In the dividend growth model the added part is how fast the dividend grows.',
        fix: 'Add the dividend growth rate after dividing.' },
      { id: 'ddm-rf-as-g', step: 'D2', wrong: `=D1/${price}+${rf}`,
        why: 'You added the treasury bill yield instead of the dividend growth rate. In the dividend growth model the added part is how fast the dividend grows.',
        fix: 'Add the dividend growth rate after dividing.' },
      { id: 'mrp-reversed', step: 'D3', wrong: `=${rf}-${rm}`,
        why: 'You subtracted the wrong way round. The market risk premium is how much MORE the market returns than safe treasury bills, so it is market return minus treasury bill yield.',
        fix: 'Market risk premium = expected market return − treasury bill yield.' },
      { id: 'capm-is-rm', step: 'D4', wrong: `=${rm}`,
        why: 'Your CAPM cost of equity is just the market return: beta is missing (treasury bill yield + premium, or the market return typed directly). That is only right for a share with beta 1; CAPM adjusts for how risky this share is through its beta.',
        fix: 'Multiply the premium by beta: treasury bill yield + beta × (market return − treasury bill yield).' },
      { id: 'capm-beta-rm-only', step: 'D4', wrong: `=${beta}*${rm}`,
        why: 'You multiplied beta by the whole market return and left out the safe rate. Beta only scales the EXTRA return above the safe rate, and the safe rate itself is earned on top.',
        fix: 'CAPM: treasury bill yield + beta × (market return − treasury bill yield).' },
      { id: 'capm-beta-rm', step: 'D4', wrong: `=${rf}+${beta}*${rm}`,
        why: 'You multiplied beta by the whole market return instead of the market risk premium. Beta scales only the extra return above the safe rate, so take the treasury bill yield off the market return first.',
        fix: 'CAPM: treasury bill yield + beta × (market return − treasury bill yield).' },
      { id: 'capm-beta-on-rf', step: 'D4', wrong: `=${rf}*${beta}+D3`,
        why: 'You multiplied the safe rate by beta and left the premium as it is. It is the other way round: the safe rate is the same for all shares, and beta scales the market risk premium.',
        fix: 'CAPM: treasury bill yield + beta × market risk premium.' },
      { id: 'capm-no-beta', step: 'D4', wrong: `=${rf}+D3`,
        why: 'You left beta out. Without beta you just get the market return; beta says how risky this share is compared with the market.',
        fix: 'Multiply the market risk premium by beta: treasury bill yield + beta × premium.' },
      { id: 'capm-no-rf', step: 'D4', wrong: `=${beta}*D3`,
        why: 'You left out the treasury bill yield. Beta × premium is only the extra return for risk; shareholders also earn the safe rate on top.',
        fix: 'Add the treasury bill yield: treasury bill yield + beta × premium.' },
      { id: 'capm-minus', step: 'D4', wrong: `=${rf}-${beta}*D3`,
        why: 'You subtracted the risk part. Taking risk must give a HIGHER expected return, so beta × premium is added to the safe rate.',
        fix: 'CAPM: treasury bill yield + beta × premium.' },
      { id: 'capm-beta-twice', step: 'D4', wrong: `=${rf}+${beta}*D3*${beta}`,
        why: 'You multiplied by beta twice. Beta scales the market risk premium only once.',
        fix: 'CAPM: treasury bill yield + beta × premium.' },
      { id: 'capm-g-as-beta', step: 'D4', wrong: `=${rf}+${g}*D3`,
        why: 'You used the dividend growth rate where beta belongs. Beta is the share\'s risk compared with the market and is given as its own number.',
        fix: 'Multiply the market premium by the beta of the share.' },
      { id: 'capm-rf-as-beta', step: 'D4', wrong: `=${rf}+${rf}*D3`,
        why: 'You used the treasury bill yield where beta belongs. Beta is the share\'s risk compared with the market and is given as its own number.',
        fix: 'Multiply the market premium by the beta of the share.' },
      { id: 'capm-div-as-beta', step: 'D4', wrong: `=${rf}+${div}*D3`,
        why: 'You used the dividend where beta belongs. Beta is the share\'s risk compared with the market and is given as its own number.',
        fix: 'Multiply the market premium by the beta of the share.' },
      { id: 'avg-sum', step: 'D5', wrong: '=D2+D4',
        why: 'You added the two costs but did not divide. An average of two numbers is their sum divided by 2.',
        fix: 'Average = (dividend model cost + CAPM cost) / 2.' },
      { id: 'avg-by-3', step: 'D5', wrong: '=(D2+D4)/3',
        why: 'You divided by 3, but there are only two costs to average, so divide by 2.',
        fix: 'Average = (dividend model cost + CAPM cost) / 2.' },
      { id: 'avg-no-brackets', step: 'D5', wrong: '=D2+D4/2',
        why: 'The brackets are missing, so Excel halves only the CAPM cost and then adds the full dividend-model cost.',
        fix: 'Add the two costs of equity first (in brackets), and then divide the total by 2.' },
      { id: 'avg-copy-capm', step: 'D5', wrong: '=D4',
        why: 'You did not take the average: the cell just repeats the CAPM answer. The question asks for the average of both estimates.',
        fix: 'Average = (dividend model cost + CAPM cost) / 2.' },
      { id: 'avg-copy-ddm', step: 'D5', wrong: '=D2',
        why: 'You did not take the average: the cell just repeats the dividend-model answer. The question asks for the average of both estimates.',
        fix: 'Average = (dividend model cost + CAPM cost) / 2.' },
      { id: 'avg-plus-g', step: 'D5', wrong: `=(D2+D4)/2+${g}`,
        why: 'You added the growth rate again to the average. The growth is already inside the dividend-model cost, so it would be counted twice.',
        fix: 'Average = (dividend model cost + CAPM cost) / 2, with nothing added.' },
      { id: 'avg-capm-twice', step: 'D5', wrong: '=(D2+D4+D4)/3',
        why: 'You put the CAPM cost into the average twice, which gives it double weight. Each of the two estimates should count once.',
        fix: 'Average = (dividend model cost + CAPM cost) / 2.' },
      { id: 'avg-rounded', step: 'D5', wrong: '=ROUND((D2+D4)/2,2)',
        why: 'You rounded the average to 2 decimals. For a rate that cuts it to whole percents, which loses most of the answer.',
        fix: 'Do not round inside the formula; change only the number format if you want fewer decimals.' },
      { id: 'avg-with-rm', step: 'D5', wrong: `=(D2+${rm})/2`,
        why: 'You averaged with the expected market return instead of the CAPM cost of equity. The market return is only an input to CAPM, not this share\'s cost.',
        fix: 'Average the dividend-model cost and the CAPM cost.' },
    ];
    return L.filter((e) => ref.cells[e.step] !== undefined);
  },
  // END cost-of-equity
};
// ---- more typical mistakes and other good layouts (each list is added to the list of the same exercise above) ----
const m1 = (id, step, w, why, fix) => (typeof w === 'string' ? { id, step, wrong: w, why, fix } : { id, step, over: w, why, fix });
const pn = (x) => parseFloat(x) / (/%/.test(x) ? 100 : 1);
const MORE = {
  'cost-of-debt': (ex, d) => {
    const c = d.at(/^Coupon rate$/), T = d.at(/^Years left$/), q = d.at(/^Bond price/), F = d.at(/^Face value$/), t = d.at(/^Tax rate$/), dp = d.at(/^Preference dividend$/), pp = d.at(/^Preference share price$/);
    const Y = 'Pre-tax cost of debt = 2 × RATE(2 × years, half-year coupon, −bond price, face value).', A = 'After-tax cost of debt = pre-tax cost of debt × (1 − tax rate).', P = 'Cost of preference shares = yearly dividend / share price.', C = 'Half-year coupon = coupon rate × face value / 2.', B = 'Bond price in money = price in percent × face value.';
    return [
      m1('yearly-doubled', 'D4', `=2*RATE(${T},${c}*${F},-D2,${F})`, 'You worked with whole-year coupons, so the yield you found is already a rate per YEAR. Then you multiplied it by 2 anyway. Times 2 is only right for a half-year yield.', 'Use half-year steps: twice as many periods and half the coupon. Then multiply the yield by 2.'),
      m1('yearly-coupons', 'D4', `=RATE(${T},${c}*${F},-D2,${F})`, 'You worked with one coupon a year. This bond pays a coupon twice a year, so the steps must be half-years.', Y),
      m1('coupon-quarter', 'D1', `=${c}*${F}/4`, 'You divided the yearly coupon by 4. The bond pays twice a year, so each payment is half of the yearly coupon.', C),
      m1('coupon-month', 'D1', `=${c}*${F}/12`, 'You divided the yearly coupon by 12. The bond pays twice a year, so each payment is half of the yearly coupon.', C),
      m1('coupon-on-price', 'D1', `=${c}*${q}/100*${F}/2`, 'You took the coupon on the bond price today. The coupon is always paid on the face value.', C),
      m1('coupon-doubled', 'D1', `=${c}*${F}*2`, 'You multiplied the yearly coupon by 2. Each half-year pays HALF of the yearly coupon.', C),
      m1('price-discount', 'D2', `=${F}-${q}`, 'You took the price number off the face value. The price is a percentage of the face value, so multiply.', B),
      m1('rate-pv-fv-swapped', 'D3', `=RATE(2*${T},D1,-${F},D2)`, 'You swapped the bond price and the face value in RATE. The price is what you pay today; the face value is what you get back at the end.', 'RATE(2 × years, half-year coupon, −bond price, face value).'),
      m1('rate-coupon-minus', 'D3', `=RATE(2*${T},-D1,D2,-${F})*-1`, 'The sign of the yield is turned around. The yield is a positive rate: money you pay gets a minus, money you receive does not.', 'RATE(2 × years, half-year coupon, −bond price, face value).'),
      m1('rate-years-times-4', 'D3', `=RATE(4*${T},D1,-D2,${F})`, 'You used four periods a year. The bond pays twice a year, so the number of periods is 2 × years.', 'RATE(2 × years, half-year coupon, −bond price, face value).'),
      m1('rate-one-period-less', 'D3', `=RATE(2*${T}-1,D1,-D2,${F})`, 'You used one half-year too few. The bond pays in every half-year that is left, 2 × years in all.', 'RATE(2 × years, half-year coupon, −bond price, face value).'),
      m1('halved-yield', 'D4', '=D3/2', 'You divided the half-year yield by 2. A year has two half-years, so multiply by 2.', Y),
      m1('times-12', 'D4', '=D3*12', 'You multiplied by 12, as if the yield were for one month. It is for one half-year, so multiply by 2.', Y),
      m1('half-coupon-current', 'D4', `=D1/D2`, 'You divided one half-year coupon by the bond price. That leaves out the second coupon of the year and the face value you get back at the end.', Y),
      m1('price-as-cost', 'D4', `=${c}*${q}/100`, 'You multiplied the coupon rate by the price. The cost of debt is the yield that makes the coupons and the face value worth the price today.', Y),
      m1('tax-on-half-year', 'D5', `=D3*(1-${t})`, 'You took the tax off the half-year yield. The cost of debt must be per year, so use 2 × the half-year yield.', A),
      m1('tax-plus', 'D5', `=D4*(1+${t})`, 'You multiplied by (1 + tax rate). Interest saves tax, so the cost of debt goes DOWN: multiply by (1 − tax rate).', A),
      m1('tax-divided-plus', 'D5', `=D4/(1+${t})`, 'You divided by (1 + tax rate). The tax saving is a part of the interest, so multiply by (1 − tax rate).', A),
      m1('tax-on-effective', 'D5', `=((1+D3)^2-1)*(1-${t})`, 'You took the tax off the compounded yearly yield. The question wants 2 × the half-year yield.', A),
      m1('tax-saving-coupon', 'D5', `=D4-${c}*${t}`, 'You worked out the tax saving on the coupon rate. Take the tax off the cost of debt itself.', A),
      m1('tax-is-pref', 'D5', `=${c}*2*(1-${t})`, 'You started from two times the coupon rate. The coupon rate is already per year, and the cost of debt is the yield, not the coupon.', A),
      m1('pref-percent-of-face', 'D6', `=${dp}/(${pp}/100*${F})`, 'You read the preference share price as a percent of a face value. Bonds are quoted that way; the price of a share is already in money.', P),
      m1('pref-doubled', 'D6', `=2*${dp}/${pp}`, 'You multiplied the dividend by 2. The dividend in the question is already for the whole year.', P),
      m1('pref-grossed', 'D6', `=${dp}/${pp}/(1-${t})`, 'You divided by (1 − tax rate). Tax plays no part in the cost of preference shares.', P),
      m1('pref-over-bond', 'D6', `=${dp}/D2`, 'You divided the dividend by the price of the bond. Use the price of the preference share.', P),
      m1('pref-times-price', 'D6', `=${dp}*${pp}/${F}`, 'You multiplied by the share price. A return is what you get divided by what you pay.', P),
      m1('pref-effective', 'D6', `=(1+${dp}/${pp}/2)^2-1`, 'You split the dividend in two half-years and compounded it. The dividend is paid per year, so there is nothing to compound.', P),
      m1('pref-tax-share', 'D6', `=${dp}/${pp}*${t}`, 'You multiplied by the tax rate. Tax plays no part in the cost of preference shares.', P),
      { alt: { H1: `=2*${T}`, H2: `=${c}*${F}`, D1: '=H2/2', D3: `=RATE(H1,D1,-D2,${F})` }, names: { H1: 'Number of half-years: twice the years left', H2: 'Coupon for a whole year: coupon rate times face value', D1: 'Coupon each half-year: the yearly coupon divided by 2' },
        lib: [m1('n-years', 'H1', `=${T}`, 'You counted years. The bond pays twice a year, so the number of payments is 2 × years.', 'Number of half-years = 2 × years.'), m1('n-half', 'H1', `=${T}/2`, 'You divided the years by 2. There are two half-years in every year, so multiply by 2.', 'Number of half-years = 2 × years.')] },
      { alt: { D1: `=${+(pn(d.raw[c]) * +d.raw[F] / 2).toFixed(8)}`, D2: `=${+(+d.raw[q] / 100 * +d.raw[F]).toFixed(8)}`, D3: `=RATE(${2 * +d.raw[T]},D1,-D2,${d.raw[F]})` }, names: {}, lib: [m1('coupon-on-price-typed', 'D1', `=${c}*${+(+d.raw[q] / 100 * +d.raw[F]).toFixed(8)}/2`, 'You took the coupon on the bond price today. The coupon is always paid on the FACE value, the amount printed on the bond. The price only decides what you pay for it.', C)] },
      { alt: { H1: `=1-${t}`, D5: '=D4*H1' }, names: { H1: 'Part that is left after tax: 1 minus the tax rate' }, lib: [] },
    ];
  },
  'cost-of-equity': (ex, d) => {
    const P = d.at(/Share price/), D0 = d.at(/Latest dividend/), g = d.at(/Dividend growth/), b = d.at(/Beta/), rf = d.at(/Treasury bill yield/), rm = d.at(/Expected market return/);
    const G = 'Cost of equity = latest dividend × (1 + growth) / share price + growth.', C = 'Cost of equity = Treasury bill yield + beta × (market return − Treasury bill yield).', M = 'Market risk premium = market return − Treasury bill yield.', A = 'Average = (dividend model cost + CAPM cost) / 2.';
    return [
      m1('next-times-g', 'D1', `=${D0}*${g}`, 'You multiplied the dividend by the growth rate alone. That is only the increase; next year\'s dividend is the latest dividend PLUS the increase.', 'Next dividend = latest dividend × (1 + growth).'),
      m1('next-plus-g', 'D1', `=${D0}+${g}`, 'You added the growth rate to the dividend as if it were money. A growth rate must be multiplied.', 'Next dividend = latest dividend × (1 + growth).'),
      m1('next-divided', 'D1', `=${D0}/(1+${g})`, 'You divided by (1 + growth). The dividend grows, so multiply.', 'Next dividend = latest dividend × (1 + growth).'),
      m1('next-times-rm', 'D1', `=${D0}*(1+${rm})`, 'You let the dividend grow with the market return. It grows with its own growth rate.', 'Next dividend = latest dividend × (1 + growth).'),
      m1('next-minus-g', 'D1', `=${D0}*(1-${g})`, 'You made the dividend smaller. It grows, so multiply by (1 + growth).', 'Next dividend = latest dividend × (1 + growth).'),
      m1('ddm-inverted', 'D2', `=${P}/D1+${g}`, 'Your division is upside down. The dividend belongs on top and the share price below.', G),
      m1('ddm-times-growth', 'D2', `=D1/${P}*(1+${g})`, 'You multiplied by (1 + growth) at the end. The growth rate must be ADDED to the dividend yield.', G),
      m1('ddm-bracket', 'D2', `=(D1+${g})/${P}`, 'You added the growth rate before dividing by the price. Divide the dividend by the price first, then add the growth rate.', G),
      m1('ddm-growth-twice', 'D2', `=D1/${P}+2*${g}`, 'You added the growth rate twice. It is added once.', G),
      m1('ddm-yield-times-g', 'D2', `=D1/${P}*${g}`, 'You multiplied by the growth rate. It must be ADDED to the dividend yield.', G),
      m1('ddm-price-formula', 'D2', `=D1/(${rm}-${g})/${P}`, 'You used the formula for a share price. Here the price is known and the return is asked: dividend yield plus growth.', G),
      m1('ddm-latest-no-g', 'D2', `=${D0}/${P}`, 'You gave only the latest dividend divided by the price. The dividend must grow by one year first, and the growth rate must be added at the end.', G),
      m1('ddm-with-rf', 'D2', `=D1/${P}+${g}+${rf}`, 'You also added the Treasury bill yield. That belongs to the CAPM; the dividend model only uses the dividend yield and the growth.', G),
      m1('mrp-minus-g', 'D3', `=${rm}-${g}`, 'You took the dividend growth off the market return. The premium is what the market gives above the safe Treasury bill yield.', M),
      m1('mrp-minus-ddm', 'D3', `=${rm}-D2`, 'You took your dividend model answer off the market return. The premium is what the market gives above the safe Treasury bill yield.', M),
      m1('mrp-plus', 'D3', `=${rm}+${rf}`, 'You added the Treasury bill yield to the market return. The premium is what the market gives ABOVE the safe rate, so subtract it.', M),
      m1('mrp-growth-ratio', 'D3', `=(1+${rm})/(1+${rf})-1`, 'You divided growth factors, as for a real return. The premium is a plain difference.', M),
      m1('mrp-half', 'D3', `=(${rm}+${rf})/2`, 'You took the average of the two rates. The premium is the difference between them.', M),
      m1('capm-starts-with-g', 'D4', `=${g}+${b}*D3`, 'You started from the dividend growth. The CAPM starts from the safe rate, the Treasury bill yield.', C),
      m1('capm-starts-with-rm', 'D4', `=${rm}+${b}*D3`, 'You started from the market return. The CAPM starts from the safe rate, the Treasury bill yield.', C),
      m1('capm-starts-with-ddm', 'D4', `=D2+${b}*D3`, 'You started from the dividend model answer. The CAPM is a method of its own and starts from the Treasury bill yield.', C),
      m1('capm-all-times-beta', 'D4', `=(${rf}+D3)*${b}`, 'You multiplied the safe rate by beta as well. Beta only belongs to the premium.', C),
      m1('capm-divided', 'D4', `=${rf}+D3/${b}`, 'You divided the premium by beta. A riskier share needs MORE return, so multiply.', C),
      m1('capm-beta-added', 'D4', `=${rf}+${b}+D3`, 'You added beta. Beta says how many times the premium counts, so multiply.', C),
      m1('capm-plus-g', 'D4', `=${rf}+${b}*D3+${g}`, 'You also added the dividend growth. That belongs to the dividend model, not to the CAPM.', C),
      m1('capm-rf-twice', 'D4', `=2*${rf}+${b}*D3`, 'You added the Treasury bill yield twice.', C),
      m1('capm-beta-minus-one', 'D4', `=${rf}+(${b}-1)*D3`, 'You used beta minus 1. The CAPM multiplies the premium by the whole beta.', C),
      m1('capm-minus-rf', 'D4', `=${b}*D3-${rf}`, 'You took the Treasury bill yield off. It must be added to the pay for risk.', C),
      m1('avg-difference', 'D5', '=(D4-D2)/2', 'You took half of the difference. For an average you ADD the two and divide by 2.', A),
      m1('avg-difference-2', 'D5', '=(D2-D4)/2', 'You took half of the difference. For an average you ADD the two and divide by 2.', A),
      m1('avg-product-root', 'D5', '=SQRT(D2*D4)', 'You multiplied the two and took the root (a geometric average). The question wants the plain average.', A),
      m1('avg-growth-root', 'D5', '=((1+D2)*(1+D4))^(1/2)-1', 'You used the compound (geometric) average. The question wants the plain average.', A),
      m1('avg-with-premium', 'D5', '=(D2+D3+D4)/3', 'Your average also takes in the market risk premium. Only the two costs of equity belong in it.', A),
      m1('avg-with-yield', 'D5', `=(D1/${P}+D2+D4)/3`, 'Your average also takes in the dividend yield. Only the two costs of equity belong in it.', A),
      m1('avg-weighted', 'D5', '=D2*D4', 'You multiplied the two costs. For an average you add them and divide by 2.', A),
      { alt: { H1: `=${P}`, H2: '=D1/H1', D2: `=H2+${g}`, H3: `=${b}*D3`, D4: `=${rf}+H3` }, names: { H1: 'Share price today, as given', H2: 'Dividend yield: next year\'s dividend divided by the share price today', D2: 'Cost of equity, dividend growth model: the dividend yield plus the growth rate', H3: 'Pay for risk: beta times the market risk premium', D4: 'Cost of equity, CAPM: the treasury bill yield plus the pay for risk' },
        lib: [m1('price-grown', 'H1', `=${P}*(1+${g})`, 'You let the share price grow as well. The dividend of next year is compared with the price you pay TODAY.', 'Use the share price as it is given.'), m1('price-back', 'H1', `=${P}/(1+${g})`, 'You moved the share price one year back. The dividend of next year is compared with the price you pay TODAY.', 'Use the share price as it is given.')] },
    ];
  },
  'flotation': (ex, d) => {
    const I = d.at(/Amount needed/), de = d.at(/Debt-equity/), fe = d.at(/Issue cost, shares/), fd = d.at(/Issue cost, bonds/), re = d.at(/Cost of equity/), rd = d.at(/coupon/), t = d.at(/Tax rate/), cf = d.at(/cash flow/i);
    const F = 'Weighted flotation cost = equity weight × share fee + debt weight × bond fee.', R = 'Amount to raise = amount needed / (1 − weighted flotation cost).', W = 'WACC = equity weight × cost of equity + debt weight × coupon × (1 − tax rate).', N = 'NPV = yearly cash flow / WACC − amount to raise.', E = 'Equity weight = 1 / (1 + debt-equity ratio); debt weight = 1 − equity weight.';
    return [
      m1('we-inverted', 'D1', `=1/${de}`, 'You divided 1 by the debt-equity ratio. That compares equity with debt, not with the whole firm.', E),
      m1('we-brackets', 'D1', `=1/1+${de}`, 'The brackets around (1 + ratio) are missing, so the spreadsheet divides by 1 and then adds the ratio.', E),
      m1('we-half', 'D1', '=0.5', 'You gave shares and bonds the same weight. The weights follow from the debt-equity ratio.', E),
      m1('wd-brackets', 'D2', `=${de}/1+${de}`, 'The brackets around (1 + ratio) are missing, so the spreadsheet divides by 1 and then adds the ratio.', 'Debt weight = ratio / (1 + ratio), or 1 − equity weight.'),
      m1('fee-bond-taxed', 'D3', `=D1*${fe}+D2*${fd}*(1-${t})`, 'You took tax off the bond fee. The tax rate belongs only to the interest in the WACC; the fees are used as they are given.', F),
      m1('fee-both-taxed', 'D3', `=(D1*${fe}+D2*${fd})*(1-${t})`, 'You took tax off the fees. The tax rate belongs only to the interest in the WACC; the fees are used as they are given.', F),
      m1('fee-swapped', 'D3', `=D1*${fd}+D2*${fe}`, 'You swapped the two fees. The share fee goes with the equity weight and the bond fee with the debt weight.', F),
      m1('fee-ratio-weight', 'D3', `=${fe}+${de}*${fd}`, 'You used 1 and the debt-equity ratio as weights. Weights must add up to 1, so divide both by (1 + ratio).', F),
      m1('fee-ratio-debt', 'D3', `=D1*${fe}+${de}*${fd}`, 'You used the debt-equity ratio as the weight of debt. The ratio compares debt with equity, not with the whole firm.', F),
      m1('fee-product', 'D3', `=${fe}*${fd}`, 'You multiplied the two fees. The average fee is each fee times its weight, added up.', F),
      m1('fee-bond-only', 'D3', `=D2*${fd}`, 'You only counted the bond fee. New shares are issued too, so their fee must be added.', F),
      m1('fee-half', 'D3', `=(D1*${fe}+D2*${fd})/2`, 'You divided by 2 at the end. The weights already add up to 1.', F),
      m1('fee-costs-of-capital', 'D3', `=D1*${re}+D2*${rd}`, 'You used the cost of equity and the coupon. The flotation cost is about the issue fees.', F),
      m1('raise-only-fee', 'D4', `=${I}*D3`, 'This is only the fee on the amount needed. The firm must raise the amount needed plus the fees.', R),
      m1('raise-plus-divide', 'D4', `=${I}/(1+D3)`, 'You divided by (1 + fee). After the fees only (1 − fee) of the money is left, so divide by that.', R),
      m1('raise-both-fees', 'D4', `=${I}/(1-${fe}-${fd})`, 'You took off both fees in full. Only a part of the money comes from shares and a part from bonds, so use the weighted fee.', R),
      m1('raise-minus-fee', 'D4', `=${I}-D3`, 'You subtracted the fee as if it were money. It is a percentage of the amount raised.', R),
      m1('raise-average-fee', 'D4', `=${I}/(1-(${fe}+${fd})/2)`, 'You used the plain average of the two fees. Use the weighted flotation cost.', R),
      m1('raise-fee-on-fee', 'D4', `=${I}*(1+D3)^2`, 'You added the fee two times. Divide the amount needed once by (1 − fee).', R),
      m1('raise-equity-part', 'D4', `=${I}*D1/(1-${fe})`, 'You only worked out the money from the shares. The bonds must be raised as well.', R),
      m1('wacc-rates-swapped', 'D5', `=D2*${re}+D1*${rd}*(1-${t})`, 'You swapped the two weights in the WACC. The cost of equity goes with the equity weight.', W),
      m1('wacc-tax-on-equity', 'D5', `=D1*${re}*(1-${t})+D2*${rd}`, 'You took the tax off the equity part. Only interest saves tax, so (1 − tax rate) belongs to the debt part.', W),
      m1('wacc-half-coupon', 'D5', `=D1*${re}+D2*${rd}/2*(1-${t})`, 'You halved the coupon. The WACC works with the cost for a whole year.', W),
      m1('wacc-plus-fee', 'D5', `=D1*${re}+D2*${rd}*(1-${t})+D3`, 'You added the flotation cost to the WACC. The fees are paid once, at the start; they belong in the amount to raise.', W),
      m1('wacc-grossed-by-fee', 'D5', `=(D1*${re}+D2*${rd}*(1-${t}))/(1-D3)`, 'You changed the WACC for the fees. The fees are paid once, at the start; they belong in the amount to raise.', W),
      m1('wacc-ratio-weight', 'D5', `=D1*${re}+${de}*${rd}*(1-${t})`, 'You used the debt-equity ratio as the weight of debt. The ratio compares debt with equity, not with the whole firm.', W),
      m1('wacc-ratio-both', 'D5', `=${re}+${de}*${rd}*(1-${t})`, 'You used 1 and the debt-equity ratio as weights. Weights must add up to 1, so divide by (1 + ratio).', W),
      m1('wacc-tax-divided', 'D5', `=D1*${re}+D2*${rd}/(1-${t})`, 'You divided by (1 − tax rate). Interest saves tax, so the debt gets cheaper: multiply.', W),
      m1('wacc-equity-only', 'D5', `=D1*${re}`, 'The debt part is missing. Bonds cost money too.', W),
      m1('npv-fees-twice', 'D6', `=${cf}/D5-D4-(D4-${I})`, 'You subtracted the fees as an extra cost. They are already inside the amount to raise, so they are counted twice.', N),
      m1('npv-fees-plus-needed', 'D6', `=${cf}/D5-${I}-D3`, 'You subtracted the fee percentage as if it were money. Subtract the whole amount to raise.', N),
      m1('npv-both-amounts', 'D6', `=${cf}/D5-D4-${I}`, 'You subtracted the amount needed as well as the amount raised. The amount raised already pays for the plant.', N),
      m1('npv-reversed', 'D6', `=D4-${cf}/D5`, 'You subtracted the wrong way round. NPV is what you get minus what you pay.', N),
      m1('npv-one-year', 'D6', `=${cf}/(1+D5)-D4`, 'You counted the cash flow of only one year. It comes every year for ever, so divide it by the WACC.', N),
      m1('npv-first-year-only', 'D6', `=${cf}-D4`, 'You took only one year of cash flow. It comes every year for ever, so divide it by the WACC.', N),
      m1('npv-times-wacc', 'D6', `=${cf}*D5-D4`, 'You multiplied the cash flow by the WACC. For a payment that goes on for ever you divide by the rate.', N),
      m1('npv-taxed-end', 'D6', `=(${cf}/D5-D4)*(1-${t})`, 'You took tax off the NPV. The cash flow in the question is already after tax.', N),
      m1('npv-value-less-fee', 'D6', `=${cf}/D5*(1-D3)-D4`, 'You took the fee off the value of the cash flows as well. The fees are already inside the amount to raise.', N),
      m1('npv-value-less-fee-needed', 'D6', `=${cf}/D5*(1-D3)-${I}`, 'You took the fee off the value of the cash flows. The fees are paid on the money that is raised.', N),
      m1('npv-perpetuity-due', 'D6', `=${cf}/D5*(1+D5)-D4`, 'You counted one cash flow too many, one that comes today. The first one comes in a year.', N),
      m1('npv-pretax-wacc', 'D6', `=${cf}/(D1*${re}+D2*${rd})-D4`, 'You used a WACC without the tax saving on interest here. Use the WACC from the step before.', N),
      { alt: { H1: `=${cf}`, H2: '=H1/D5', H3: `=D4-${I}`, D6: '=H2-D4' }, names: { H1: 'Yearly cash flow in millions, already after tax', H2: 'Value of all the future cash flows: the yearly cash flow divided by the WACC', H3: 'Fees in millions: the amount raised minus the amount needed', D6: 'NPV in millions: the value of the future cash flows minus the amount to raise' },
        lib: [
          m1('cf-taxed-again', 'H1', `=${cf}*(1-${t})`, 'You took tax off the yearly cash flow. The question already gives it after tax.', 'Use the yearly cash flow as it is given.'),
          m1('cf-less-fee', 'H1', `=${cf}*(1-D3)`, 'You took the fees off the yearly cash flow. The fees are paid once, at the start, and are inside the amount to raise.', 'Use the yearly cash flow as it is given.'),
          m1('n-fees-twice', 'D6', '=H2-D4-H3', 'You subtracted the fees as an extra cost. They are already inside the amount to raise, so they are counted twice.', N),
          m1('n-fees-added', 'D6', '=H2-D4+H3', 'You added the fees back. The firm really pays them, so they must stay inside the amount to raise.', N),
        ] },
      { alt: { H1: `=1+${de}`, D1: '=1/H1', D2: `=${de}/H1`, H2: `=${rd}*(1-${t})`, D5: `=D1*${re}+D2*H2` }, names: { H1: 'Parts of the whole firm: 1 part equity plus the debt-equity ratio', D1: 'Equity weight: 1 divided by all the parts', D2: 'Debt weight: the debt-equity ratio divided by all the parts', H2: 'After-tax cost of debt: the coupon times (1 minus the tax rate)', D5: 'WACC: equity weight times the cost of equity plus debt weight times the after-tax cost of debt' }, lib: [] },
    ];
  },
  'project-hurdle': (ex, d) => {
    const rf = d.at(/Risk-free/), p = d.at(/Market risk/), wacc = d.at(/WACC/), R = ['W', 'X', 'Y', 'Z'].map((q) => { const b = d.at(new RegExp('^' + q + '$')), r = +b.slice(1); return { r, b, e: 'C' + r }; });
    const W = R[0], Z = R[3], C = 'Required return = risk-free rate + beta × market risk premium, with the project\'s own beta.', col = rf[0], a = +rf.slice(1), m = +p.slice(1);
    const all = (f) => Object.fromEntries(R.map((q, i) => [`D${q.r}`, f(q, i)])), both = (id, f, why, fix = C) => [m1(id, `D${W.r}`, all(f), why, fix), m1(id + '-z', `D${Z.r}`, { [`D${Z.r}`]: f(Z, 3) }, why, fix)];
    return [
      ...both('capm-all-times-beta', (q) => `=${q.b}*(${rf}+${p})`, 'You multiplied the risk-free rate by beta as well. Beta only belongs to the premium.'),
      ...both('capm-bracket-beta', (q) => `=(${rf}+${q.b})*${p}`, 'You added beta to the risk-free rate before multiplying. Beta × premium comes first, then the risk-free rate is added.'),
      ...both('capm-market-return', (q) => `=${rf}+${q.b}*(${rf}+${p})`, 'You multiplied beta by the whole market return (risk-free rate + premium). Beta only works on the premium.'),
      ...both('capm-minus', (q) => `=${rf}-${q.b}*${p}`, 'You subtracted the pay for risk. Risk is paid extra, so it must be added.'),
      ...both('capm-beta-minus-one', (q) => `=${rf}+(${q.b}-1)*${p}`, 'You used beta minus 1. The CAPM multiplies the premium by the whole beta.'),
      ...both('capm-average-wacc', (q) => `=(${wacc}+${rf}+${q.b}*${p})/2`, 'You took the average of the CAPM return and the firm WACC. The project is judged by its own risk alone, so the WACC plays no part here.'),
      ...both('capm-wacc-premium', (q) => `=${rf}+${q.b}*(${wacc}-${rf})`, 'You used the firm WACC as if it were the market return. The market risk premium is given in the question, so use that.'),
      ...both('capm-compound', (q) => `=(1+${rf})*(1+${q.b}*${p})-1`, 'You multiplied growth factors. In the CAPM the safe rate and the pay for risk are simply added.'),
      ...both('capm-is-wacc', () => `=${wacc}`, 'You used the firm WACC as the required return. That is the rate for the firm\'s average risk; this project has its own risk, its beta.'),
      ...both('capm-is-gap', (q) => `=${q.e}-${rf}`, 'You took the risk-free rate off the expected return. The required return does not use the expected return at all; it comes from beta.'),
      ...both('capm-expected-over-beta', (q) => `=${q.e}/${q.b}`, 'You divided the expected return by beta. The required return does not use the expected return at all; it comes from the risk-free rate, beta and the premium.'),
      m1('capm-slid-z', `D${Z.r}`, Object.fromEntries(R.slice(1).map((q, i) => [`D${q.r}`, `=${col}${a + i + 1}+${q.b}*${col}${m + i + 1}`])), 'You copied the CAPM formula down without $ signs, so the links to the risk-free rate and the premium moved down with it and now point to other cells.', 'Lock the two cells with $ signs (like $B$6) before you copy the formula down.'),
      m1('capm-slid-rf', `D${Z.r}`, { [`D${Z.r}`]: `=${Z.b}*${p}` }, 'The risk-free rate is missing for this project. If you copied the formula down, check that its link did not move to an empty cell.', C),
      m1('capm-slid-premium', `D${Z.r}`, { [`D${Z.r}`]: `=${rf}` }, 'Only the risk-free rate is left for this project: the pay for risk is missing. If you copied the formula down, check that the link to the premium did not move to an empty cell.', C),
      m1('capm-w-beta-for-z', `D${Z.r}`, all(() => `=${rf}+${W.b}*${p}`), 'You used the beta of project W for this project. Each project has its own beta, in its own row.', C),
      m1('capm-y-beta-for-z', `D${Z.r}`, { [`D${Z.r}`]: `=${rf}+${R[2].b}*${p}` }, 'You used the beta of project Y for project Z. Each project has its own beta, in its own row.', C),
      m1('capm-x-beta-for-w', `D${W.r}`, { [`D${W.r}`]: `=${rf}+${R[1].b}*${p}` }, 'You used the beta of project X for project W. Each project has its own beta, in its own row.', C),
      m1('capm-z-beta-for-w', `D${W.r}`, { [`D${W.r}`]: `=${rf}+${Z.b}*${p}`, [`D${Z.r}`]: `=${rf}+${W.b}*${p}` }, 'You used the beta of project Z for project W. Each project has its own beta, in its own row.', C),
      m1('capm-w-plus-one', `D${W.r}`, all((q) => `=1+${rf}+${q.b}*${p}`), 'You added 1. The required return is the rate itself, not a growth factor.', C),
      { alt: Object.fromEntries(R.flatMap((q) => [[`H${q.r}`, `=${q.b}*${p}`], [`D${q.r}`, `=${rf}+H${q.r}`]])), names: Object.fromEntries(R.map((q, i) => [`H${q.r}`, `Pay for risk, project ${'WXYZ'[i]}: its beta times the market risk premium`])), lib: [] },
      { alt: Object.fromEntries(R.flatMap((q) => [[`H${q.r}`, `=${q.e}-D${q.r}`], [`I${q.r}`, `=${q.e}-${wacc}`], [`E${q.r}`, `=IF(H${q.r}>0,1,0)`], [`F${q.r}`, `=IF(I${q.r}>0,1,0)`]])), names: Object.fromEntries(R.flatMap((q, i) => [[`H${q.r}`, `Project ${'WXYZ'[i]}: expected return minus its own required return`], [`I${q.r}`, `Project ${'WXYZ'[i]}: expected return minus the firm WACC`]])), lib: [] },
    ];
  },
  'risk-adjusted': (ex, d) => {
    const C = d.at(/First-year saving/), g = d.at(/^Growth/), de = d.at(/Debt-equity/), re = d.at(/Cost of equity/), rd = d.at(/After-tax cost of debt/), adj = d.at(/Risk adjustment/);
    const E = 'Equity weight = 1 / (1 + ratio); debt weight = ratio / (1 + ratio).', W = 'WACC = equity weight × cost of equity + debt weight × after-tax cost of debt.', A = 'Project rate = WACC + risk adjustment.', P = 'Maximum price = first-year saving / (project rate − growth).';
    return [
      m1('we-one-minus', 'D1', { D1: `=1-${de}`, D2: `=${de}` }, 'You used the debt-equity ratio as the weight of debt and the rest as the weight of equity. The ratio compares debt with EQUITY, not with the whole firm.', E),
      m1('we-inverted', 'D1', `=1/${de}`, 'You divided 1 by the ratio. That compares equity with debt, not with the whole firm.', E),
      m1('weights-swapped', 'D1', { D1: `=${de}/(1+${de})`, D2: `=1/(1+${de})` }, 'You swapped the two weights: equity got the weight of debt.', E),
      m1('weights-half', 'D1', { D1: '=0.5', D2: '=0.5' }, 'You gave equity and debt the same weight. The weights follow from the debt-equity ratio.', E),
      m1('wacc-ratio-raw', 'D3', `=${re}+${de}*${rd}`, 'You used 1 and the debt-equity ratio as weights. Weights must add up to 1, so divide both by (1 + ratio).', W),
      m1('wacc-one-minus-ratio', 'D3', `=(1-${de})*${re}+${de}*${rd}`, 'You used the debt-equity ratio itself as the weight of debt. The ratio compares debt with EQUITY, not with the whole firm.', W),
      m1('wacc-plain-average', 'D3', `=(${re}+${rd})/2`, 'You took the plain average of the two costs. Each cost must be multiplied by its weight.', W),
      m1('wacc-equity-only', 'D3', `=D1*${re}`, 'The debt part is missing in the WACC. Debt costs money too.', W),
      m1('wacc-debt-minus', 'D3', `=D1*${re}-D2*${rd}`, 'You subtracted the debt part. The two parts of the WACC are added.', W),
      m1('wacc-re-twice', 'D3', `=D1*${re}+D2*${re}`, 'You used the cost of equity for the debt too. The debt has its own, lower cost.', W),
      m1('wacc-adj-debt', 'D3', `=D1*${re}+D2*(${rd}+${adj})`, 'You added the risk adjustment to the cost of debt before weighting. The question adds it to the WACC itself, for the project\'s rate.', W),
      m1('wacc-adj-both', 'D3', `=(D1*${re}+D2*${rd})*(1+${adj})`, 'You already raised the WACC for the risk of the project. The WACC is the rate of the whole firm; the risk adjustment comes in the next step.', W),
      m1('adj-as-percent-of', 'D4', `=D3*(1+${adj})`, 'You raised the WACC BY that percentage of itself. The risk adjustment is in percentage points: it is added to the WACC, not multiplied.', A),
      m1('adj-minus', 'D4', `=D3-${adj}`, 'You subtracted the risk adjustment. The project is riskier than normal, so its rate must be higher.', A),
      m1('adj-times', 'D4', `=D3*${adj}`, 'You multiplied the WACC by the risk adjustment. It must be added.', A),
      m1('adj-divide', 'D4', `=D3/(1-${adj})`, 'You divided by (1 − risk adjustment). The risk adjustment is in percentage points: it is added to the WACC.', A),
      m1('adj-compound', 'D4', `=(1+D3)*(1+${adj})-1`, 'You multiplied growth factors. The risk adjustment is simply added to the WACC.', A),
      m1('adj-twice', 'D4', `=D3+2*${adj}`, 'You added the risk adjustment twice.', A),
      m1('adj-on-equity-cost', 'D4', `=${re}+${adj}`, 'You added the risk adjustment to the cost of equity. It must be added to the WACC.', A),
      m1('adj-equity-part', 'D4', `=D3+D1*${adj}`, 'Only the equity part got the risk adjustment. The question adds it in full to the WACC.', A),
      m1('adj-minus-growth', 'D4', `=D3+${adj}-${g}`, 'You already took the growth off here. The project rate is the WACC plus the risk adjustment; the growth comes in the price formula.', A),
      m1('adj-only', 'D4', `=${adj}`, 'This is only the risk adjustment. It must be added to the WACC.', A),
      m1('price-reversed', 'D5', `=${C}/(${g}-D4)`, 'You subtracted the wrong way round below, so the price is negative.', P),
      m1('price-times', 'D5', `=${C}*(D4-${g})`, 'You multiplied by (rate − growth). For a saving that goes on for ever you divide.', P),
      m1('price-grown-wacc', 'D5', `=${C}*(1+${g})/(D3-${g})`, 'You let the first saving grow by a year, and the risk adjustment is missing in the rate. The first-year saving is already the amount of year 1.', P),
      m1('price-due', 'D5', `=${C}+${C}*(1+${g})/(D4-${g})`, 'You counted the first saving as if it came today. It comes at the end of the first year.', P),
      m1('price-risk-off-growth', 'D5', `=${C}/(D4-${g}+${adj})`, 'You counted the risk adjustment twice: once in the rate and once more in the price formula.', P),
      m1('price-growth-twice', 'D5', `=${C}/(D4-2*${g})`, 'You took the growth off twice.', P),
      m1('price-over-factor', 'D5', `=${C}/(1+D4-${g})`, 'You divided by 1 + (rate − growth). That counts only one year; the savings go on for ever, so leave out the 1.', P),
      m1('price-wacc-no-growth', 'D5', `=${C}/D3`, 'You divided by the plain WACC. The rate must include the risk adjustment, and the growth must be taken off.', P),
      m1('price-round-2', 'D5', `=${C}/ROUND(D4-${g},2)`, 'You rounded the number below the line. A small rounding there moves the price a lot.', P + ' Keep all decimals.'),
      { alt: { H1: `=${g}`, H2: '=D4-H1', D5: `=${C}/H2` }, names: { H1: 'Growth of the savings per year, as given', H2: 'Project rate minus growth', D5: 'Maximum price: first-year saving divided by the step above' },
        lib: [
          m1('growth-plus-adj', 'H1', `=${g}+${adj}`, 'You added the risk adjustment to the growth rate as well. More risk does not make the savings grow faster; it only raises the discount rate.', 'Use the growth rate as it is given.'),
          m1('growth-minus-adj', 'H1', `=${g}-${adj}`, 'You took the risk adjustment off the growth rate. The risk is already in the discount rate.', 'Use the growth rate as it is given.'),
          m1('spread-copy', 'H2', '=D4', 'This is still the whole project rate. The savings grow every year, so the growth must be taken off here, and that step is missing.', 'Project rate − growth.'), m1('spread-swap', 'H2', '=H1-D4', 'You subtracted the wrong way round, so the number is negative. Start with the project rate.', 'Project rate − growth.'), m1('spread-wacc', 'H2', '=D3-H1', 'You used the WACC of the firm. This project has more risk, so use the project rate: the WACC plus the risk adjustment.', 'Project rate − growth.'),
          m1('spread-plus', 'H2', '=D4+H1', 'You added the growth. Growing savings are worth MORE, so the growth is taken off the rate.', 'Project rate − growth.'),
        ] },
      { alt: { H1: `=1+${de}`, D1: '=1/H1', D2: '=1-D1', H2: `=D1*${re}`, H3: `=D2*${rd}`, D3: '=H2+H3' }, names: { H1: 'Parts of the whole firm: 1 part equity plus the debt-equity ratio', D1: 'Equity weight: 1 divided by all the parts', D2: 'Debt weight: 1 minus the equity weight', H2: 'Equity part of the WACC: equity weight times cost of equity', H3: 'Debt part of the WACC: debt weight times after-tax cost of debt', D3: 'WACC: the equity part plus the debt part' }, lib: [
          m1('s1-ratio', 'H1', `=1-${de}`, 'You took the debt-equity ratio off 1. The whole firm is 1 part equity PLUS the debt.', 'Parts of the whole firm = 1 + debt-equity ratio.'),
          m1('s2-debt-weight', 'H2', `=D2*${re}`, 'You multiplied the cost of equity by the debt weight. It needs the equity weight.', 'Equity part = equity weight × cost of equity.'),
          m1('s2-whole', 'H2', `=${re}`, 'You used the whole cost of equity. Only a part of the money comes from equity, so multiply by the equity weight.', 'Equity part = equity weight × cost of equity.'),
          m1('s3-equity-weight', 'H3', `=D1*${rd}`, 'You multiplied the cost of debt by the equity weight. It needs the debt weight.', 'Debt part = debt weight × after-tax cost of debt.'),
          m1('s3-whole', 'H3', `=${rd}`, 'You used the whole cost of debt. Only a part of the money is debt, so multiply by the debt weight.', 'Debt part = debt weight × after-tax cost of debt.'),
          m1('s3-ratio', 'H3', `=${de}*${rd}`, 'You used the debt-equity ratio as the debt weight. The weight is the part of the WHOLE firm.', 'Debt part = debt weight × after-tax cost of debt.')] },
    ];
  },
  'wacc-market': (ex, d) => {
    const nb = d.at(/^Number of bonds/), c = d.at(/^Coupon rate/), T = d.at(/^Years to maturity/), q = d.at(/^Bond price/), ns = d.at(/^Number of shares/), ps = d.at(/^Share price/), b = d.at(/^Beta/), np = d.at(/^Preference shares/), pp = d.at(/^Preference share price/), dp = d.at(/^Preference dividend/), rf = d.at(/^Risk-free rate/), p = d.at(/^Market risk premium/), t = d.at(/^Tax rate/);
    const VB = 'Value of the bonds = number of bonds × face value × price in percent.', E = 'Cost of equity = risk-free rate + beta × market risk premium.', K = 'Pre-tax cost of debt = 2 × RATE(2 × years, half-year coupon, −bond price, face value).', Q = 'Cost of preference shares = yearly dividend / price.', W = 'WACC = each cost × its weight, added up, with only the debt part × (1 − tax rate).', G = 'Weight = market value of the source / total market value V.';
    const CN = `(${nb}+${ns}+${np})`, SL = 'You copied the weight formula down without $ signs, so the total below the line moved down with it. Every weight must be divided by the same total.', SF = 'Lock the total with $ signs, or point every weight to the one cell with V.';
    return [
      m1('debt-price-as-money', 'D2', `=${nb}*${q}`, 'You read the bond price as money. It is a percentage of the face value of 1,000, so one bond is worth much more than that number.', VB),
      m1('debt-price-times-face', 'D2', `=${nb}*D1*${q}`, 'You used the price number without dividing by 100. It is a percentage of the face value, so the bonds came out 100 times too big.', VB),
      m1('debt-discount', 'D2', `=${nb}*D1/(${q}/100)`, 'You divided by the price in percent. The bonds trade at that percentage of the face value, so multiply.', VB),
      m1('debt-coupons', 'D2', `=${nb}*D1*${c}`, 'You worked out the coupons of one year. The market value of the debt is the number of bonds times what one bond is worth.', VB),
      m1('debt-after-tax', 'D2', `=${nb}*D1*${q}/100*(1-${t})`, 'You took tax off the value of the bonds. The tax saving belongs to the interest, in the last step.', VB),
      m1('equity-times-beta', 'D3', `=${ns}*${ps}*${b}`, 'You multiplied the value of the shares by beta. Beta belongs to the cost of equity.', 'Value of the ordinary shares = number of shares × share price.'),
      m1('equity-pref-price', 'D3', `=${ns}*${pp}`, 'You used the price of the preference shares for the ordinary shares.', 'Value of the ordinary shares = number of shares × share price.'),
      m1('equity-no-price', 'D3', `=${ns}`, 'You used the number of shares without the price. A market value is number × price.', 'Value of the ordinary shares = number of shares × share price.'),
      m1('pref-at-100', 'D4', `=${np}*100`, 'You counted the preference shares at 100 each. Use their price in the market.', 'Value of the preference shares = number × price.'),
      m1('pref-percent-price', 'D4', `=${np}*D1*${pp}/100`, 'You read the price of the preference shares as a percentage of 1,000. Bonds are quoted that way; the price of a share is already in money.', 'Value of the preference shares = number × price.'),
      m1('pref-no-price', 'D4', `=${np}`, 'You used the number of preference shares without the price. A market value is number × price.', 'Value of the preference shares = number × price.'),
      m1('v-only-equity', 'D5', '=D3', 'You only counted the ordinary shares. The bonds and the preference shares belong in the total as well.', 'V = bonds + ordinary shares + preference shares.'),
      m1('v-minus-debt', 'D5', '=D3+D4-D2', 'You subtracted the bonds. The total value is everything that finances the firm, so the bonds are added.', 'V = bonds + ordinary shares + preference shares.'),
      m1('w-slid', 'D6', { D6: '=D3/(D3+D4)', D7: '=D4/D4' }, SL, SF),
      m1('w-slid-total', 'D6', { D6: '=D3/(D3+D4+D5)', D7: '=D4/(D4+D5)' }, SL, SF),
      m1('w-slid-pref', 'D7', '=D4/D4', SL, SF),
      m1('w-slid-equity-first', 'D7', { D7: '=D4/(D4+D2)', D8: '=D2/D2' }, SL, SF),
      m1('w-slid-debt-second', 'D8', { D8: '=D2/(D2+D4)', D7: '=D4/D4' }, SL, SF),
      m1('w-from-counts', 'D6', { D6: `=${ns}/${CN}`, D7: `=${np}/${CN}`, D8: `=${nb}/${CN}` }, 'You worked out the weights from the NUMBER of bonds and shares. A bond is worth much more than a share, so the weights must come from the market values.', G),
      m1('w-equal', 'D6', { D6: '=1/3', D7: '=1/3', D8: '=1/3' }, 'You gave the three sources the same weight. The weight depends on the market value of each source.', G),
      m1('w-debt-over-equity', 'D8', '=D2/D3', 'You divided the bonds by the value of the shares. That is a debt-equity ratio; a weight is a part of the total value V.', G),
      m1('w-without-pref', 'D6', { D6: '=D3/(D2+D3)', D8: '=D2/(D2+D3)' }, 'You left the preference shares out of the total when you worked out the weights. All three sources belong in it.', G),
      m1('w-debt-face', 'D8', `=${nb}*D1/D5`, 'You used the face value of the bonds in the weight. Use their market value.', G),
      m1('ke-premium-minus-rf', 'D9', `=${rf}+${b}*(${p}-${rf})`, 'You took the risk-free rate off the premium. The premium is already without the safe rate.', E),
      m1('ke-swapped', 'D9', `=${p}+${b}*${rf}`, 'You swapped the risk-free rate and the premium. Beta multiplies the premium.', E),
      m1('ke-market-times-beta', 'D9', `=${b}*(${rf}+${p})`, 'You multiplied the risk-free rate by beta as well. Beta only belongs to the premium.', E),
      m1('ke-rf-beta-market', 'D9', `=${rf}+${b}*(${rf}+${p})`, 'You multiplied beta by the whole market return. Beta only works on the premium.', E),
      m1('ke-taxed', 'D9', `=(${rf}+${b}*${p})*(1-${t})`, 'You took tax off the cost of equity. Only interest saves tax.', E),
      m1('kd-yearly', 'D13', `=RATE(${T},${c}*D1,-${q}*D1/100,D1)`, 'You worked with one coupon a year. This bond pays twice a year, so the steps must be half-years.', K),
      m1('kd-yearly-doubled', 'D13', `=2*RATE(${T},${c}*D1,-${q}*D1/100,D1)`, 'You worked with whole-year coupons, so the yield you found is already per year. Then you multiplied it by 2 anyway.', 'Use half-year steps: twice as many periods and half the coupon. Then multiply the yield by 2.'),
      m1('kd-fv-price', 'D13', `=2*RATE(D11,D10,-${q}*D1/100,${q}*D1/100)`, 'You used the bond price as the amount paid back at the end. At the end the bond pays back its face value.', K),
      m1('kd-swapped', 'D13', `=2*RATE(D11,D10,-D1,${q}*D1/100)`, 'You swapped the bond price and the face value in RATE. The price is paid today, the face value comes back at the end.', K),
      m1('kd-after-tax', 'D13', `=2*D12*(1-${t})`, 'You already took the tax off here. The question first wants the cost of debt BEFORE tax; the tax comes in the WACC.', K),
      m1('kd-times-4', 'D13', '=4*D12', 'You multiplied by 4. A year has two half-years, so multiply by 2.', K),
      m1('kp-face', 'D14', `=${dp}/100`, 'You divided the dividend by 100. Divide it by the price of the preference share.', Q),
      m1('kp-face-1000', 'D14', `=${dp}/D1`, 'You divided the dividend by 1,000. That is the face value of a bond; use the price of the preference share.', Q),
      m1('kp-doubled', 'D14', `=2*${dp}/${pp}`, 'You multiplied the dividend by 2. It is already for a whole year.', Q),
      m1('kp-halved', 'D14', `=${dp}/2/${pp}`, 'You halved the dividend. Only the bond pays twice a year; the dividend is for a whole year.', Q),
      m1('kp-capm', 'D14', `=${dp}/${pp}+${rf}`, 'You added the risk-free rate. The cost of preference shares is only the dividend divided by the price.', Q),
      m1('wacc-pref-taxed', 'D15', `=D6*D9+D7*D14*(1-${t})+D8*D13*(1-${t})`, 'You also took tax off the preference dividend. Only interest on debt saves tax.', W),
      m1('wacc-equity-taxed', 'D15', `=D6*D9*(1-${t})+D7*D14+D8*D13`, 'You took tax off the equity part. Only interest on debt saves tax, so (1 − tax rate) belongs to the debt part.', W),
      m1('wacc-tax-rate-itself', 'D15', `=D6*D9+D7*D14+D8*D13*${t}`, 'You multiplied the debt cost by the tax rate. The firm keeps the tax as a saving, so multiply by (1 − tax rate).', W),
      m1('wacc-tax-divided', 'D15', `=D6*D9+D7*D14+D8*D13/(1-${t})`, 'You divided the debt cost by (1 − tax rate). Interest saves tax, so the debt gets cheaper: multiply.', W),
      m1('wacc-coupon-rate', 'D15', `=D6*D9+D7*D14+D8*${c}*(1-${t})`, 'You used the coupon rate for the debt here. The cost of debt is the yield you found from the bond price.', W),
      m1('wacc-half-year-kd', 'D15', `=D6*D9+D7*D14+D8*D12*(1-${t})`, 'You used the half-year yield for the debt here. The WACC is per year, so use 2 × the half-year yield.', W),
      m1('wacc-no-debt', 'D15', '=D6*D9+D7*D14', 'The debt part is missing in your WACC.', W),
      m1('wacc-pref-equity-swapped', 'D15', `=D7*D9+D6*D14+D8*D13*(1-${t})`, 'You swapped the weights of the ordinary shares and the preference shares.', W),
      m1('wacc-pref-debt-swapped', 'D15', `=D6*D9+D8*D14+D7*D13*(1-${t})`, 'You swapped the weights of the bonds and the preference shares.', W),
      m1('wacc-pref-unweighted', 'D15', `=D6*D9+D14+D8*D13*(1-${t})`, 'The cost of the preference shares is not multiplied by its weight.', W),
      m1('wacc-divided-3', 'D15', `=(D6*D9+D7*D14+D8*D13*(1-${t}))/3`, 'You divided by 3 at the end. The weights already add up to 1.', W),
      m1('wacc-sum-costs', 'D15', `=D9+D14+D13*(1-${t})`, 'You added the three costs without weights. Each cost must be multiplied by its part of the total value.', W),
      m1('wacc-pref-in-equity', 'D15', `=(D6+D7)*D9+D8*D13*(1-${t})`, 'You used the cost of equity for the preference shares too. They have their own cost, the dividend divided by the price.', W),
      { alt: { H1: '=D6*D9', H2: '=D7*D14', H4: `=D13*(1-${t})`, H3: '=D8*H4', D15: '=H1+H2+H3' }, names: { H1: 'Part of the ordinary shares: their weight times the cost of equity', H2: 'Part of the preference shares: their weight times their cost', H4: 'After-tax cost of debt: the pre-tax cost times (1 minus the tax rate)', H3: 'Part of the debt: its weight times the after-tax cost of debt', D15: 'WACC: the three parts added up' }, lib: [
          m1('p4-only', 'H4', `=D13*${t}`, 'You multiplied by the tax rate. That is the tax the firm saves, not what the debt still costs. The cost after tax is what is left.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('p4-none', 'H4', `=D13`, 'You did not take the tax saving off. Interest lowers the tax bill, so the debt costs the firm less than its interest rate.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('p4-over', 'H4', `=D13/(1-${t})`, 'You divided by (1 − tax rate). That makes the debt dearer, but the tax saving makes it cheaper.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('p4-plus', 'H4', `=D13*(1+${t})`, 'You multiplied by (1 + tax rate). The tax saving makes the debt cheaper, so it must be 1 MINUS the tax rate.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('p4-straight', 'H4', `=D13-${t}`, 'You took the tax rate straight off the interest rate. The tax saving is only a part of the interest: interest rate times tax rate.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('p1-debt-weight', 'H1', `=D8*D9`, 'You used the weight of the debt for the ordinary shares. Every cost needs the weight of its own source.', 'Part of the WACC = weight of the source × its own cost.'),
          m1('p1-pref-weight', 'H1', `=D7*D9`, 'You used the weight of the preference shares for the ordinary shares. Every cost needs the weight of its own source.', 'Part of the WACC = weight of the source × its own cost.'),
          m1('p1-taxed', 'H1', `=D6*D9*(1-${t})`, 'You took tax off the cost of the ordinary shares. Only interest on debt lowers the tax bill.', 'Part of the WACC = weight of the source × its own cost.'),
          m1('p2-taxed', 'H2', `=D7*D14*(1-${t})`, 'You took tax off the cost of the preference shares. Their dividend is paid from money after tax, so it saves no tax.', 'Part of the WACC = weight of the source × its own cost.'),
          m1('p2-debt-weight', 'H2', `=D8*D14`, 'You used the weight of the debt for the preference shares. Every cost needs the weight of its own source.', 'Part of the WACC = weight of the source × its own cost.'),
          m1('p3-equity-weight', 'H3', `=D6*H4`, 'You used the weight of the ordinary shares for the debt. Every cost needs the weight of its own source.', 'Part of the WACC = weight of the source × its own cost.'),
          m1('p3-pref-weight', 'H3', `=D7*H4`, 'You used the weight of the preference shares for the debt. Every cost needs the weight of its own source.', 'Part of the WACC = weight of the source × its own cost.')] },
      { alt: { H1: '=D3*D9', H2: '=D4*D14', H3: `=D2*D13*(1-${t})`, H5: '=H1+H2+H3', D15: '=H5/D5' }, names: { H1: 'Cost of the ordinary shares in money: their value times the cost of equity', H2: 'Cost of the preference shares in money: their value times their cost', H3: 'Cost of the debt in money after tax: its value times its cost times (1 minus the tax rate)', H5: 'All the costs in money added up', D15: 'WACC: all the costs in money divided by the total market value' }, lib: [
          m1('m3-no-tax', 'H3', `=D2*D13`, 'You used the cost of debt before tax. Interest lowers the tax bill, so the debt costs the firm less than this.', 'Value of the debt × cost of debt × (1 − tax rate).'),
          m1('m3-tax-only', 'H3', `=D2*D13*${t}`, 'You multiplied by the tax rate. That is the tax the firm saves, not what the debt still costs.', 'Value of the debt × cost of debt × (1 − tax rate).'),
          m1('m2-taxed', 'H2', `=D4*D14*(1-${t})`, 'You took tax off the preference dividend. It is paid from money after tax, so it saves no tax.', 'Value of the preference shares × their cost.'),
          m1('m1-taxed', 'H1', `=D3*D9*(1-${t})`, 'You took tax off the cost of the ordinary shares. Only interest on debt lowers the tax bill.', 'Value of the ordinary shares × their cost.')] },
      { alt: { D10: `=${c}*1000/2`, D11: `=${T}*2`, D12: `=RATE(D11,D10,-${+(+d.raw[q] * 10).toFixed(8)},1000)` }, names: {}, lib: [] }, // only the bond price typed as a number
      { alt: { D10: `=${+(pn(d.raw[c]) * 500).toFixed(8)}`, D11: `=${2 * +d.raw[T]}`, D12: `=RATE(D11,D10,-${+(+d.raw[q] * 10).toFixed(8)},1000)` }, names: {}, lib: [] },
      { alt: { H1: `=D1*${q}/100`, D2: `=${nb}*H1`, D12: '=RATE(D11,D10,-H1,D1)' }, names: { H1: 'Price of one bond in money: face value times the price in percent', D2: 'Market value of debt: number of bonds times the price of one bond' }, lib: [m1('bond-price-raw', 'H1', `=${q}`, 'You read the bond price as money. It is a percentage of the face value of 1,000.', 'Price of one bond = face value × price in percent.')] },
    ];
  },
  'wacc-solve': (ex, d) => {
    const w = d.at(/WACC/), de = d.at(/Debt-equity/), t = d.at(/Tax rate/), X = 'Equity weight = 1 / (1 + ratio); debt weight = ratio / (1 + ratio).';
    const wt = [
      m1('we-inverted', 'D1', `=1/${de}`, 'You divided 1 by the ratio. That compares equity with debt, not with the whole firm.', X),
      m1('we-brackets', 'D1', `=1/1+${de}`, 'The brackets around (1 + ratio) are missing, so the spreadsheet divides by 1 and then adds the ratio.', X),
      m1('wd-brackets', 'D2', `=${de}/1+${de}`, 'The brackets around (1 + ratio) are missing, so the spreadsheet divides by 1 and then adds the ratio.', X),
      m1('weights-half', 'D1', { D1: '=1/2', D2: '=1/2' }, 'You put 0.5 as a weight. But debt and equity only have the same weight when the debt-equity ratio is 1. Work both weights out from the ratio: the whole firm is 1 + the ratio, equity is 1 of those parts, and debt is the ratio of those parts.', 'Equity weight = 1 ÷ (1 + ratio). Debt weight = ratio ÷ (1 + ratio).'),
      m1('weights-one-minus', 'D1', { D1: `=1-${de}`, D2: `=${de}` }, 'You used the debt-equity ratio as the weight of debt and the rest as equity. The ratio compares debt with EQUITY, not with the whole firm.', X),
    ];
    if (d.has(/Cost of equity/)) {
      const re = d.at(/Cost of equity/), A = 'After-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight.', B = 'Pre-tax cost of debt = after-tax cost of debt / (1 − tax rate).';
      return [...wt,
        m1('kd-ratio-below', 'D3', `=(${w}-D1*${re})/${de}`, 'You divided by the debt-equity ratio. The debt part of the WACC must be divided by the WEIGHT of debt, ratio / (1 + ratio).', A),
        m1('kd-no-equity-weight', 'D3', `=(${w}-${re})/D2`, 'You took off the whole cost of equity. Only the equity part, equity weight × cost of equity, is inside the WACC.', A),
        m1('kd-multiply', 'D3', `=(${w}-D1*${re})*D2`, 'You multiplied by the debt weight. The debt part already contains that weight, so you must divide to take it out.', A),
        m1('kd-reversed', 'D3', `=(D1*${re}-${w})/D2`, 'You subtracted the wrong way round: start from the WACC and take the equity part off.', A),
        m1('kd-only-wacc', 'D3', `=${w}/D2`, 'You divided the whole WACC by the debt weight. The equity part must be taken off first.', A),
        m1('kd-equity-taxed', 'D3', `=(${w}-D1*${re}*(1-${t}))/D2`, 'You took tax off the equity part. Only interest saves tax.', A),
        m1('kd-is-wacc', 'D4', `=${w}`, 'Your number is the WACC itself. The WACC mixes the cost of equity and the cost of debt, so the equity part must be taken off first.', 'Pre-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight / (1 − tax rate).'),
        m1('pretax-times', 'D4', '=D3*D2', 'You multiplied by the debt weight at the end. The weight is already taken out.', B),
        m1('pretax-plus-divide', 'D4', `=D3/(1+${t})`, 'You divided by (1 + tax rate). After tax only (1 − tax rate) of the interest is left, so divide by that.', B),
        m1('pretax-add', 'D4', `=D3+${t}`, 'You added the tax rate. The after-tax cost is a PART of the cost before tax, so divide by (1 − tax rate).', B),
        m1('pretax-minus', 'D4', `=D3-${t}`, 'You subtracted the tax rate. The after-tax cost is a part of the cost before tax, so divide by (1 − tax rate).', B),
        m1('pretax-wacc-first', 'D4', `=(${w}/(1-${t})-D1*${re})/D2`, 'You divided the whole WACC by (1 − tax rate) at the start. Only the debt part is after tax, so take the equity part off FIRST and divide by (1 − tax rate) at the end.', 'Pre-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight / (1 − tax rate).'),
        m1('pretax-both-first', 'D4', `=(${w}/(1-${t})-D1*${re}/(1-${t}))/D2/(1-${t})`, 'You divided by (1 − tax rate) twice. The tax is taken out only once, at the end.', B),
        m1('pretax-twice', 'D4', `=D3/(1-${t})/(1-${t})`, 'You divided by (1 − tax rate) twice. The tax is taken out only once.', B),
        m1('mm-turned', 'D4', `=${w}-(${re}-${w})/(${de}*(1-${t}))`, 'You used the formula for how the cost of equity rises with debt (Modigliani and Miller), and put the WACC where that formula needs the cost of capital of a firm WITHOUT debt. This firm has debt, so use the WACC formula and solve it.', 'Pre-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight / (1 − tax rate).'),
        m1('mm-turned-no-tax', 'D4', `=${w}-(${re}-${w})/${de}`, 'You took the gap between the cost of equity and the WACC, divided by the debt-equity ratio. That gives the AFTER-tax cost of debt, so the tax is still missing.', B),
        m1('mm-turned-tax-times', 'D4', `=${w}-(${re}-${w})/${de}*(1-${t})`, 'You put the tax on the wrong part. First find the whole after-tax cost of debt, then divide all of it by (1 − tax rate).', B),
        { alt: { H1: `=D1*${re}`, H2: `=${w}-H1`, D3: '=H2/D2' }, names: { H1: 'Equity part of the WACC: equity weight times cost of equity', H2: 'Debt part of the WACC: the WACC minus the equity part', D3: 'After-tax cost of debt: the debt part divided by the debt weight' }, lib: [
          m1('q1-debt-weight', 'H1', `=D2*${re}`, 'You multiplied the cost of equity by the debt weight. It needs the equity weight.', 'Equity part = equity weight × cost of equity.'),
          m1('q1-taxed', 'H1', `=D1*${re}*(1-${t})`, 'You took tax off the cost of equity. Only interest on debt lowers the tax bill.', 'Equity part = equity weight × cost of equity.'),
          m1('q1-whole', 'H1', `=${re}`, 'You used the whole cost of equity. Only a part of the money comes from equity, so multiply by the equity weight.', 'Equity part = equity weight × cost of equity.'),
          m1('q1-ratio', 'H1', `=${re}/${de}`, 'You divided the cost of equity by the debt-equity ratio. Multiply it by the equity weight.', 'Equity part = equity weight × cost of equity.'),
          m1('q2-turned', 'H2', `=H1-${w}`, 'You subtracted the wrong way round. The WACC is the whole. Take the equity part off it to see what comes from the debt.', 'Debt part = WACC − equity part.'),
          m1('q2-plus', 'H2', `=${w}+H1`, 'You added the equity part to the WACC. The WACC already contains it, so take it off.', 'Debt part = WACC − equity part.')] },
        { alt: { H1: `=D1*${re}`, H2: `=${w}-H1`, H3: `=H2/(1-${t})`, D4: '=H3/D2' }, names: { H1: 'Equity part of the WACC: equity weight times cost of equity', H2: 'Debt part of the WACC: the WACC minus the equity part', H3: 'Debt part before tax: divided by (1 minus the tax rate)', D4: 'Pre-tax cost of debt: the debt part before tax divided by the debt weight' }, lib: [m1('h3-times', 'H3', `=H2*(1-${t})`, 'You multiplied by (1 − tax rate). The WACC already contains the cost of debt AFTER tax, so you must divide to get back to before tax.', B), m1('h4-ratio', 'D4', `=H3/${de}`, 'You divided by the debt-equity ratio. Divide by the WEIGHT of debt, ratio / (1 + ratio).', A)] },
      ];
    }
    const pre = d.has(/Pre-tax cost of debt/), kd = d.at(pre ? /Pre-tax cost of debt/ : /After-tax cost of debt/), R = 'Cost of equity = (WACC − debt weight × after-tax cost of debt) / equity weight.';
    return [...wt,
      ...(pre ? [
        m1('tax-plus', 'D3', `=${kd}*(1+${t})`, 'You multiplied by (1 + tax rate). Interest saves tax, so the debt gets cheaper: multiply by (1 − tax rate).', 'After-tax cost of debt = pre-tax cost × (1 − tax rate).'),
        m1('tax-grossed', 'D3', `=${kd}/(1-${t})`, 'You divided by (1 − tax rate). Interest saves tax, so the debt gets cheaper: multiply.', 'After-tax cost of debt = pre-tax cost × (1 − tax rate).'),
        m1('tax-minus', 'D3', `=${kd}-${t}`, 'You subtracted the tax rate. The saving is a part of the interest, so multiply by (1 − tax rate).', 'After-tax cost of debt = pre-tax cost × (1 − tax rate).'),
        m1('mm-pretax', 'D4', `=${w}+(${w}-${kd})*${de}*(1-${t})`, 'You used the formula for how the cost of equity rises with debt (Modigliani and Miller). It starts from the cost of capital of a firm WITHOUT debt, but the WACC here belongs to a firm with debt.', R),
      ] : []),
      m1('re-ratio-below', 'D4', `=(${w}-D2*D3)/${de}`, 'You divided by the debt-equity ratio. The equity part of the WACC must be divided by the WEIGHT of equity, 1 / (1 + ratio).', R),
      m1('re-multiply', 'D4', `=(${w}-D2*D3)*D1`, 'You multiplied by the equity weight. The equity part already contains that weight, so you must divide to take it out.', R),
      m1('re-reversed', 'D4', `=(D2*D3-${w})/D1`, 'You subtracted the wrong way round: start from the WACC and take the debt part off.', R),
      m1('re-grossed', 'D4', `=(${w}-D2*D3)/D1/(1-${t})`, 'You divided by (1 − tax rate) at the end. Tax only plays a part in the cost of debt.', R),
      m1('re-ratio-no-weight', 'D4', `=${w}*(1+${de})-D3`, 'You multiplied the WACC by (1 + ratio), but took the cost of debt off only once. Then it must be multiplied by the debt-equity ratio too.', R),
      m1('re-brackets', 'D4', `=${w}-D2*D3/D1`, 'The brackets around the subtraction are missing, so only the debt part is divided by the equity weight.', R),
      m1('re-wacc-taxed', 'D4', `=(${w}*(1-${t})-D2*D3)/D1`, 'You took tax off the whole WACC. Tax only plays a part in the cost of debt.', R),
      m1('re-forward', 'D4', `=D1*${w}+D2*D3`, 'You used the WACC formula with the WACC in the place of the cost of equity. The WACC is known; the formula must be solved for the cost of equity.', R),
      m1('re-plus-gap', 'D4', `=${w}+(${w}-D3)`, 'You left out the debt-equity ratio. The gap between the WACC and the cost of debt must be multiplied by the ratio.', R),
      m1('re-gap-weight', 'D4', `=${w}+(${w}-D3)*D2`, 'You multiplied the gap between the WACC and the cost of debt by the debt WEIGHT. In this form it must be the debt-equity ratio.', R),
      { alt: { H1: '=D2*D3', H2: `=${w}-H1`, D4: '=H2/D1' }, names: { H1: 'Debt part of the WACC: debt weight times after-tax cost of debt', H2: 'Equity part of the WACC: the WACC minus the debt part', D4: 'Cost of equity: the equity part divided by the equity weight' }, lib: [
          m1('q3-equity-weight', 'H1', `=D1*D3`, 'You multiplied the cost of debt by the equity weight. It needs the debt weight.', 'Debt part = debt weight × after-tax cost of debt.'),
          m1('q3-whole', 'H1', `=D3`, 'You used the whole cost of debt. Only a part of the money is debt, so multiply by the debt weight.', 'Debt part = debt weight × after-tax cost of debt.'),
          m1('q3-turned', 'H2', `=H1-${w}`, 'You subtracted the wrong way round. The WACC is the whole. Take the debt part off it to see what comes from the equity.', 'Equity part = WACC − debt part.'),
          m1('q3-plus', 'H2', `=${w}+H1`, 'You added the debt part to the WACC. The WACC already contains it, so take it off.', 'Equity part = WACC − debt part.'),
          m1('q3-times', 'D4', `=H2*D1`, 'You multiplied by the equity weight. The equity part is weight times cost, so you divide to get the cost.', 'Cost of equity = equity part / equity weight.'),
          m1('q3-over-debt', 'D4', `=H2/D2`, 'You divided by the debt weight. What is left of the WACC comes from the equity.', 'Cost of equity = equity part / equity weight.')] },
    ];
  },
  'wacc': (ex, d, ref) => {
    const re = d.at(/Required return/), rd = d.at(/Borrowing rate/), t = d.at(/Tax rate/), W = 'WACC = equity weight × cost of equity + debt weight × borrowing rate × (1 − tax rate).';
    const L = [
      m1('equity-grossed', 'D3', `=D1*${re}/(1-${t})+D2*${rd}*(1-${t})`, 'You also changed the cost of equity for tax. Shareholders are paid out of profit after tax, so their return is used as it is given. Only the interest gets (1 − tax rate).', W),
      m1('equity-grossed-only', 'D3', `=D1*${re}/(1-${t})+D2*${rd}`, 'You changed the cost of equity for tax instead of the cost of debt. Only the interest saves tax, so (1 − tax rate) belongs to the borrowing rate.', W),
      m1('debt-grossed', 'D3', `=D1*${re}+D2*${rd}/(1-${t})`, 'You divided the borrowing rate by (1 − tax rate). Interest saves tax, so the debt gets cheaper: multiply.', W),
      m1('tax-plus', 'D3', `=D1*${re}+D2*${rd}*(1+${t})`, 'You multiplied by (1 + tax rate). Interest saves tax, so the debt gets cheaper: multiply by (1 − tax rate).', W),
      m1('tax-on-all-divided', 'D3', `=(D1*${re}+D2*${rd})/(1-${t})`, 'You divided the whole sum by (1 − tax rate). Tax only makes the interest cheaper: multiply the debt part by (1 − tax rate).', W),
      m1('no-weights', 'D3', `=${re}+${rd}*(1-${t})`, 'You added the two costs without weights. Each cost must be multiplied by its part of the financing.', W),
      m1('plain-average-no-tax', 'D3', `=(${re}+${rd})/2`, 'You took the plain average of the two costs. Each cost must be multiplied by its weight, and the borrowing rate gets (1 − tax rate).', W),
      m1('equity-part-only', 'D3', `=D1*${re}`, 'The debt part is missing. The debt costs money too.', W),
      m1('debt-part-only', 'D3', `=D2*${rd}*(1-${t})`, 'The equity part is missing. Shareholders want a return too.', W),
      m1('halved', 'D3', `=(D1*${re}+D2*${rd}*(1-${t}))/2`, 'You divided by 2 at the end. The weights already add up to 1.', W),
      m1('weights-swapped-in-wacc', 'D3', `=D2*${re}+D1*${rd}*(1-${t})`, 'You swapped the two weights in the WACC. The cost of equity goes with the equity weight.', W),
      m1('tax-both-separately', 'D3', `=D1*${re}*(1-${t})+D2*${rd}*(1-${t})`, 'You took tax off the equity part as well. Only the interest saves tax.', W),
      m1('brackets-tax', 'D3', `=D1*${re}+D2*${rd}*1-${t}`, 'The brackets around (1 − tax rate) are missing, so the tax rate is taken off the whole sum.', W),
      m1('debt-tax-only', 'D3', `=D1*${re}+D2*${rd}-${t}*D2`, 'You subtracted the tax rate times the debt weight. The saving is a part of the interest, so multiply the borrowing rate by (1 − tax rate).', W),
    ];
    if (d.has(/Debt share/)) { const dv = d.at(/Debt share/), S = 'Equity weight = 1 − debt share; debt weight = the debt share as given.';
      L.push(m1('share-is-not-ratio', 'D1', { D1: `=1/(1+${dv})`, D2: `=${dv}/(1+${dv})` }, 'You treated the debt share as a debt-equity ratio and divided by (1 + share). The question already gives debt as a part of ALL the financing, so it is the weight of debt itself.', S),
        m1('we-minus-tax', 'D1', `=1-${dv}-${t}`, 'You also took the tax rate off. A tax rate is not a source of money; the firm has only debt and equity.', S),
        m1('wd-taxed', 'D2', `=${dv}*(1-${t})`, 'You took tax off the debt weight. The tax saving belongs to the borrowing rate, in the WACC.', S),
        m1('we-ratio', 'D1', `=1/${dv}`, 'You divided 1 by the debt share. The equity is what is left when the debt is taken off the whole.', S),
        m1('wd-ratio', 'D2', `=${dv}/(1-${dv})`, 'You divided the debt by the equity. That is the debt-equity ratio; the debt share in the question is already the weight.', S),
        m1('we-inverse-ratio', 'D1', `=(1-${dv})/${dv}`, 'You divided the equity by the debt. A weight is a part of the whole firm, so it is simply what is left after the debt share.', S)); }
    else if (d.has(/Equity \(market/)) { const e = d.at(/Equity \(market/), b = d.at(/Debt \(market/), S = 'Weight = value of the source / (equity + debt).';
      L.push(m1('v-minus', 'E1', `=${e}-${b}`, 'You subtracted the debt from the equity. The whole firm is equity PLUS debt.', S),
        m1('v-equity', 'D2', `=${b}/${e}`, 'You divided the debt by the equity. That is the debt-equity ratio; a weight is a part of the whole firm.', S),
        m1('v-taxed', 'E1', `=${e}+${b}*(1-${t})`, 'You took tax off the debt in the total. The tax saving belongs to the borrowing rate, in the WACC.', S),
        m1('v-equity-debt-minus', 'D1', `=(${e}-${b})/E1`, 'You took the debt off the equity first. The market value of the equity is already only the shareholders\' part.', S),
        m1('w-halves', 'D1', { D1: '=1/2', D2: '=1/2' }, 'You gave equity and debt the same weight. The weights follow from the two market values.', S),
        m1('v-inverse', 'D1', { D1: `=E1/${e}`, D2: `=E1/${b}` }, 'Your division is upside down. The source belongs on top, the whole firm below.', S)); }
    else { const de = d.at(/Debt-equity ratio/), S = 'Equity weight = 1 / (1 + ratio); debt weight = ratio / (1 + ratio).';
      L.push(m1('two-plus', 'E1', `=2+${de}`, 'You counted the equity twice. The whole firm is 1 part equity plus the debt-equity ratio.', S),
        m1('one-minus-total', 'E1', `=1-${de}`, 'You subtracted the ratio from 1. The whole firm is equity PLUS debt: 1 plus the ratio.', S),
        m1('w-halves', 'D1', { D1: '=1/2', D2: '=1/2' }, 'You gave equity and debt the same weight. The weights follow from the debt-equity ratio.', S),
        m1('ratio-taxed', 'D2', `=${de}*(1-${t})/E1`, 'You took tax off the debt weight. The tax saving belongs to the borrowing rate, in the WACC.', S)); }
    L.push({ alt: { H1: `=${rd}*(1-${t})`, H2: `=D1*${re}`, H3: '=D2*H1', D3: '=H2+H3' }, names: { H1: 'After-tax cost of debt: the borrowing rate times (1 minus the tax rate)', H2: 'Equity part: equity weight times the cost of equity', H3: 'Debt part: debt weight times the after-tax cost of debt', D3: 'WACC: the equity part plus the debt part' }, lib: [
          m1('r1-only', 'H1', `=${rd}*${t}`, 'You multiplied by the tax rate. That is the tax the firm saves, not what the debt still costs. The cost after tax is what is left.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('r1-none', 'H1', `=${rd}`, 'You did not take the tax saving off. Interest lowers the tax bill, so the debt costs the firm less than its interest rate.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('r1-over', 'H1', `=${rd}/(1-${t})`, 'You divided by (1 − tax rate). That makes the debt dearer, but the tax saving makes it cheaper.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('r1-plus', 'H1', `=${rd}*(1+${t})`, 'You multiplied by (1 + tax rate). The tax saving makes the debt cheaper, so it must be 1 MINUS the tax rate.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('r1-straight', 'H1', `=${rd}-${t}`, 'You took the tax rate straight off the interest rate. The tax saving is only a part of the interest: interest rate times tax rate.', 'After-tax cost of debt = cost before tax × (1 − tax rate).'),
          m1('r2-debt-weight', 'H2', `=D2*${re}`, 'You multiplied the cost of equity by the debt weight. It needs the equity weight.', 'Equity part = equity weight × cost of equity.'),
          m1('r2-taxed', 'H2', `=D1*${re}*(1-${t})`, 'You took tax off the cost of equity. Only interest on debt lowers the tax bill.', 'Equity part = equity weight × cost of equity.'),
          m1('r3-equity-weight', 'H3', `=D1*H1`, 'You multiplied the cost of debt by the equity weight. It needs the debt weight.', 'Debt part = debt weight × after-tax cost of debt.'),
          m1('r3-whole', 'H3', `=H1`, 'You used the whole cost of debt. Only a part of the money is debt, so multiply by the debt weight.', 'Debt part = debt weight × after-tax cost of debt.')] },
      { alt: { H4: `=${re}`, H1: `=${rd}*(1-${t})`, D3: '=D1*H4+D2*H1' }, names: { H4: 'Cost of equity: the return that shareholders require, as given, without any tax', H1: 'After-tax cost of debt: the borrowing rate times (1 minus the tax rate)' }, lib: [
        m1('re-grossed-cell', 'H4', `=${re}/(1-${t})`, 'You divided the cost of equity by (1 − tax rate). Shareholders are paid out of profit after tax, so their return is used as it is given.', 'Use the required return as it is. Only the borrowing rate gets (1 − tax rate).'),
        m1('re-taxed-cell', 'H4', `=${re}*(1-${t})`, 'You took tax off the cost of equity. Only interest saves tax; shareholders are paid out of profit after tax.', 'Use the required return as it is. Only the borrowing rate gets (1 − tax rate).'),
      ] });
    return L;
  },
};
// ---- more mistakes (second round). They are left out of the pairs below, so that the lists stay short; `pair: 1` keeps one in ----
const m2 = (...a) => ({ ...m1(...a), solo: 1 });
const MORE2 = {
  'cost-of-debt': (ex, d) => {
    const c = d.at(/^Coupon rate$/), T = d.at(/^Years left$/), q = d.at(/^Bond price/), F = d.at(/^Face value$/), t = d.at(/^Tax rate$/), dp = d.at(/^Preference dividend$/), pp = d.at(/^Preference share price$/);
    const Y = 'Pre-tax cost of debt = 2 × RATE(2 × years, half-year coupon, −bond price, face value).', A = 'After-tax cost of debt = pre-tax cost of debt × (1 − tax rate).', P = 'Cost of preference shares = yearly dividend / share price.', C = 'Half-year coupon = coupon rate × face value / 2.', K = `${c}*${F}`;
    const X = 'You used a home-made formula for the yield: the coupon and the gap between face value and price, divided by a price. ';
    return [
      m2('h9-part-full-coupon', 'D1', `=${c}*${F}`, 'This is the coupon of a whole year. The bond pays two times a year, so each payment is only half of it.', 'Coupon rate times face value, divided by 2.'),
      m2('h9-part-price-percent', 'D2', `=${q}`, 'This is the price in percent of the face value. It is not yet an amount of money.', 'Multiply the face value by the price in percent, divided by 100.'),
      m2('y2-gap-not-spread', 'D4', `=(${K}+${F}-D2)/((${F}+D2)/2)`, X + 'But the whole gap was counted in ONE year. You only get it at the end, after all the years that are left. RATE works this out exactly.', Y),
      m2('y2-gap-not-spread-price', 'D4', `=(${K}+${F}-D2)/D2`, X + 'But the whole gap was counted in ONE year. You only get it at the end, after all the years that are left. RATE works this out exactly.', Y),
      m2('y2-approx-reversed', 'D4', `=(${K}-(${F}-D2)/${T})/((${F}+D2)/2)`, 'You used the rule of thumb for a yield, but with the gap the wrong way round. When the price is above face value you LOSE the gap, when it is below you gain it. RATE handles this by itself.', Y),
      m2('y2-over-average', 'D4', `=${K}/((${F}+D2)/2)`, 'You divided the yearly coupon by the average of price and face value. That leaves out that you get the face value back at the end, not the price you pay today.', Y),
      m2('y2-total-per-year', 'D4', `=(${K}*${T}+${F}-D2)/D2/${T}`, 'You added up all the money you gain and divided by the years. A yield must also count that later money is worth less, and RATE does that.', Y),
      m2('y2-coupon-minus-price', 'D4', `=${c}-(${q}/100-1)`, 'You took the premium in the price off the coupon rate. The premium is lost over ALL the years that are left, so the yield lies only a little below the coupon rate.', Y),
      m2('y2-face-plus-coupon', 'D3', `=RATE(2*${T},D1,-D2,${F}+D1)`, 'You added the last coupon to the face value. RATE already counts a coupon in every period, so the last one is counted twice.', 'RATE(2 × years, half-year coupon, −bond price, face value).'),
      m2('y2-power-years', 'D4', `=(1+D3)^${T}-1`, 'You let the half-year yield grow for as many periods as there are years. That gives the growth over a long time, not a cost per year.', Y),
      { ...m2('c2-taxed', 'D1', `=${K}/2*(1-${t})`, 'You took tax off the coupon before you worked out the yield. The first cost must be BEFORE tax: use the full coupon here, and take the tax off once, at the end.', C), pair: 1 },
      m2('c2-pref', 'D1', `=${c}*${F}/2+${dp}`, 'You added the preference dividend to the coupon. The bond and the preference shares are two sources of money, each with its own cost.', C),
      m2('a2-tax-half', 'D5', `=D4*(1-${t}/2)`, 'You used only half of the tax rate. The coupons come twice a year, but the tax rate is the same for each of them.', A),
      m2('a2-after-price', 'D5', `=${c}/(${q}/100)*(1-${t})`, 'You took the tax off coupon divided by price. The cost of debt is the yield, which also counts the face value paid back at the end.', A),
      m2('p2-net-price', 'D6', `=${dp}/(${pp}-${dp})`, 'You took the dividend off the share price. What you pay for the share today is its full price.', P),
      m2('p2-gross-price', 'D6', `=${dp}/(${pp}+${dp})`, 'You added the dividend to the share price. What you pay for the share today is its price alone.', P),
      m2('p2-plus-yield', 'D6', `=${dp}/${pp}+D4`, 'You added the cost of debt. The cost of preference shares stands on its own: dividend divided by price.', P),
      m2('p2-quarter', 'D6', `=4*${dp}/${pp}`, 'You multiplied the dividend by 4. The dividend in the question is already for the whole year.', P),
    ];
  },
  'cost-of-equity': (ex, d) => {
    const P = d.at(/Share price/), D0 = d.at(/Latest dividend/), g = d.at(/Dividend growth/), b = d.at(/Beta/), rf = d.at(/Treasury bill yield/), rm = d.at(/Expected market return/);
    const G = 'Cost of equity = latest dividend × (1 + growth) / share price + growth.', C = 'Cost of equity = Treasury bill yield + beta × (market return − Treasury bill yield).', A = 'Average = (dividend model cost + CAPM cost) / 2.', M = 'Market risk premium = market return − Treasury bill yield.';
    return [
      m2('g2-all-grown', 'D2', `=(${D0}/${P}+${g})*(1+${g})`, 'You multiplied the whole sum by (1 + growth), so the growth rate itself was made larger too. Only the DIVIDEND grows by one year. The growth rate is then added as it is.', G),
      m2('g2-monthly-dividend', 'D2', `=12*D1/${P}+${g}`, 'You multiplied the dividend by 12. The dividend in the question is paid per year.', G),
      m2('g2-half', 'D2', `=(D1/${P}+${g})/2`, 'You divided by 2, as for an average. Shareholders get both parts, the dividend yield AND the growth, so they are added in full.', G),
      m2('g2-cum-price', 'D2', `=D1/(${P}-D1)+${g}`, 'You took the dividend off the share price. The return is measured on the full price you pay today.', G),
      m2('g2-price-plus', 'D2', `=D1/(${P}+D1)+${g}`, 'You added the dividend to the share price. The return is measured on the price you pay today.', G),
      m2('g2-growth-over-price', 'D2', `=D1/${P}+${g}/(1+${g})`, 'You divided the growth rate by (1 + growth). The growth rate is added as it is.', G),
      m2('g2-times-beta', 'D2', `=D1/${P}+${b}*${g}`, 'You multiplied the growth rate by beta. Beta belongs to the CAPM; the dividend model uses only dividend, price and growth.', G),
      { ...m2('k2-rf-off-again', 'D4', `=${rf}+${b}*(D3-${rf})`, 'You took the Treasury bill yield off twice. The market risk premium is already the market return WITHOUT the safe rate, so it goes into the formula as it is.', C), pair: 1 },
      m2('k2-average-rates', 'D4', `=${b}*(${rf}+${rm})/2`, 'You multiplied beta by the average of the safe rate and the market return. Beta belongs to the DIFFERENCE between them, and the safe rate is added on its own.', C),
      m2('k2-grown', 'D4', `=(${rf}+${b}*D3)*(1+${g})`, 'You let the CAPM result grow with the dividend growth. The CAPM uses only the safe rate, beta and the market return.', C),
      m2('k2-growth-as-premium', 'D4', `=${rf}+${b}*${g}`, 'You multiplied beta by the dividend growth. Beta belongs to the market risk premium, market return minus Treasury bill yield.', C),
      m2('k2-over-beta-all', 'D4', `=(${rf}+D3)/${b}`, 'You divided the market return by beta. A riskier share needs MORE return, and only the premium is multiplied by beta.', C),
      m2('k2-compound', 'D4', `=(1+${rf})*(1+${b}*D3)-1`, 'You multiplied growth factors. In the CAPM the safe rate and the pay for risk are simply added.', C),
      m2('m2-relative', 'D3', `=(${rm}-${rf})/${rf}`, 'You worked out by how many percent the market return is larger than the safe rate. The premium is the plain difference between them.', M),
      m2('m2-one-off', 'D3', `=${rm}*(1-${rf})`, 'You took the safe rate off as a percentage OF the market return. The premium is the plain difference between them.', M),
      m2('a2-difference', 'D5', '=D4-D2', 'You subtracted one cost from the other. For an average you add the two and divide by 2.', A),
      m2('a2-with-rf', 'D5', `=(D2+D4+${rf})/3`, 'Your average also takes in the Treasury bill yield. Only the two costs of equity belong in it.', A),
      m2('a2-beta-weights', 'D5', `=(D2+${b}*D4)/(1+${b})`, 'You used beta as a weight. In a plain average both numbers count the same.', A),
    ];
  },
  'flotation': (ex, d) => {
    const I = d.at(/Amount needed/), de = d.at(/Debt-equity/), fe = d.at(/Issue cost, shares/), fd = d.at(/Issue cost, bonds/), re = d.at(/Cost of equity/), rd = d.at(/coupon/), t = d.at(/Tax rate/), cf = d.at(/cash flow/i);
    const F = 'Weighted flotation cost = equity weight × share fee + debt weight × bond fee.', R = 'Amount to raise = amount needed / (1 − weighted flotation cost).', W = 'WACC = equity weight × cost of equity + debt weight × coupon × (1 − tax rate).', N = 'NPV = yearly cash flow / WACC − amount to raise.';
    const FE = 'The issue fees are paid ONCE, at the start, and they are already inside the amount to raise. The WACC is the cost per YEAR, so the fees do not belong in it. ';
    return [
      m2('h9-part-de-as-weight', 'D2', `=${de}`, 'You used the debt-equity ratio as the debt weight. The ratio compares debt with equity. The weight is the part of the WHOLE firm.', 'Debt weight = ratio divided by (1 plus the ratio), which is 1 minus the equity weight.'),
      m2('h9-part-eq-one-minus', 'D1', { D1: `=1-${de}`, D2: `=${de}` }, 'You used the debt-equity ratio as the debt share, and took it off 1 for the equity. The ratio compares debt with equity, not with the whole firm.', 'Equity weight = 1 divided by (1 plus the ratio). Debt weight = ratio divided by (1 plus the ratio).'),
      { ...m2('w2-fees-both', 'D5', `=D1*${re}/(1-${fe})+D2*${rd}/(1-${fd})*(1-${t})`, 'You raised the cost of equity and the cost of the bonds for the issue fees. ' + FE.trim(), W), pair: 1 },
      m2('w2-fee-equity', 'D5', `=D1*${re}/(1-${fe})+D2*${rd}*(1-${t})`, 'You raised the cost of equity for the share fee. ' + FE.trim(), W),
      m2('w2-fee-debt', 'D5', `=D1*${re}+D2*${rd}/(1-${fd})*(1-${t})`, 'You raised the cost of the bonds for the bond fee. ' + FE.trim(), W),
      m2('w2-fees-added', 'D5', `=D1*(${re}+${fe})+D2*(${rd}+${fd})*(1-${t})`, 'You added the fees to the yearly costs. ' + FE.trim(), W),
      m2('w2-fee-added-equity', 'D5', `=D1*(${re}+${fe})+D2*${rd}*(1-${t})`, 'You added the share fee to the cost of equity. ' + FE.trim(), W),
      m2('n2-ten-years', 'D6', `=${cf}*(1-(1+D5)^-10)/D5-D4`, 'You counted the cash flow for only ten years. The question says it comes for ever, so its value is the yearly cash flow divided by the WACC.', N),
      m2('n2-thirty-years', 'D6', `=${cf}*(1-(1+D5)^-30)/D5-D4`, 'You counted the cash flow for only thirty years. The question says it comes for ever, so its value is the yearly cash flow divided by the WACC.', N),
      m2('n2-fee-in-rate', 'D6', `=${cf}/(D5+D3)-D4`, 'You added the flotation cost to the discount rate. ' + FE.trim(), N),
      m2('n2-coupon-off', 'D6', `=(${cf}-D2*D4*${rd})/D5-D4`, 'You took the interest off the cash flow. The interest is already counted in the WACC, so it would be paid twice.', N),
      m2('r2-tax', 'D4', `=${I}/(1-D3*(1-${t}))`, 'You took tax off the fee. Here the fees are used as they are given; tax only matters for the interest in the WACC.', R),
      m2('f2-times-costs', 'D3', `=D1*${fe}*${re}+D2*${fd}*${rd}`, 'You also multiplied by the yearly costs of the money. The flotation cost is only about the fees: weight × fee.', F),
      { alt: { D1: `=1/(1+${pn(d.raw[de])})`, D2: `=${pn(d.raw[de])}/(1+${pn(d.raw[de])})` }, names: {}, lib: [] }, // only the weights typed as numbers
    ];
  },
  'project-hurdle': (ex, d) => {
    const rf = d.at(/Risk-free/), p = d.at(/Market risk/), wacc = d.at(/WACC/), R = ['W', 'X', 'Y', 'Z'].map((q) => { const b = d.at(new RegExp('^' + q + '$')), r = +b.slice(1); return { r, b, e: 'C' + r, n: q }; }), W = R[0], Z = R[3];
    const C = 'Required return = risk-free rate + beta × market risk premium, with the project\'s own beta.', all = (f) => Object.fromEntries(R.map((q) => [`D${q.r}`, f(q)]));
    const both = (id, f, why) => [m2(id, `D${W.r}`, all(f), why, C), m2(id + '-z', `D${Z.r}`, { [`D${Z.r}`]: f(Z) }, why, C)];
    const T = 'You divided the expected return by beta and compared it with the premium, but the risk-free rate is still inside the expected return. Take it off first: only the return ABOVE the safe rate is pay for risk.', TF = 'Test (expected return − risk-free rate) / beta against the premium, or the expected return against the required return.';
    const o = (f) => Object.fromEntries(R.map((q) => [`E${q.r}`, f(q)])), of = (f) => Object.fromEntries(R.map((q) => [`F${q.r}`, f(q)]));
    return [
      ...both('c2-expected-plus', (q) => `=${q.e}+${q.b}*${p}`, 'You added the pay for risk to the expected return. The required return does not use the expected return at all: it starts from the risk-free rate.'),
      ...[['E', 'their own CAPM rates'], ['F', 'the WACC of the firm']].flatMap(([k, t]) => { const sum = `SUM(${k}${W.r}:${k}${Z.r})`, fx = 'Add up the 1s: one for every project that is accepted.'; return [
        m2(`cnt-rejected-${k}`, `${k}10`, `=4-${sum}`, `You counted the REJECTED projects. The question asks how many are accepted with ${t}, so count the projects that pass the test.`, fx),
      ]; }),
      ...both('c2-half', (q) => `=(${rf}+${q.b}*${p})/2`, 'You divided by 2, as for an average. The safe rate and the pay for risk are both needed in full.'),
      // the test done with return for each unit of beta
      { alt: Object.fromEntries(R.flatMap((q) => [[`H${q.r}`, `=(${q.e}-${rf})/${q.b}`], [`E${q.r}`, `=IF(H${q.r}>${p},1,0)`]])), names: Object.fromEntries(R.map((q) => [`H${q.r}`, `Project ${q.n}: extra return above the risk-free rate for each unit of beta`])),
        lib: [
          m2('h2-no-rf', `H${Z.r}`, Object.fromEntries(R.map((q) => [`H${q.r}`, `=${q.e}/${q.b}`])), T, TF),
          m2('h2-no-rf-test', 'E10', o((q) => `=IF(${q.e}/${q.b}>${p},1,0)`), T, TF),
          m2('h2-times', `H${Z.r}`, Object.fromEntries(R.map((q) => [`H${q.r}`, `=(${q.e}-${rf})*${q.b}`])), 'You multiplied the extra return by beta. To see how much a project pays for each unit of beta, divide.', TF),
        ] },
    ];
  },
  'risk-adjusted': (ex, d) => {
    const C = d.at(/First-year saving/), g = d.at(/^Growth/), de = d.at(/Debt-equity/), re = d.at(/Cost of equity/), rd = d.at(/After-tax cost of debt/), adj = d.at(/Risk adjustment/);
    const E = 'Equity weight = 1 / (1 + ratio); debt weight = ratio / (1 + ratio).', W = 'WACC = equity weight × cost of equity + debt weight × after-tax cost of debt.', A = 'Project rate = WACC + risk adjustment.', P = 'Maximum price = first-year saving / (project rate − growth).';
    const N = { 5: 'five', 10: 'ten', 15: 'fifteen', 20: 'twenty', 25: 'twenty-five', 30: 'thirty', 50: 'fifty' }, lim = Object.keys(N);
    return [
      ...lim.map((n) => m2(`p2-first-${n}-years`, 'D5', `=${C}*(1-((1+${g})/(1+D4))^${n})/(D4-${g})`, `You counted the savings of only the first ${N[n]} years. The question says they go on for ever, and the later years together are worth a lot, so stopping gives a price that is too low.`, P)),
      ...lim.map((n) => m2(`p2-flat-${n}-years`, 'D5', `=${C}*(1-(1+D4)^-${n})/D4`, `You counted the same saving for ${N[n]} years. The savings go on for ever, and they grow every year.`, P)),
      m2('p2-minus-first', 'D5', `=${C}/(D4-${g})-${C}`, 'You took the first saving off at the end. The price formula already gives the value today of all the savings, with nothing more to take off.', P),
      m2('p2-extra-year', 'D5', `=${C}/(D4-${g})+${C}`, 'You added the first saving once more. It comes in one year and is already the first payment in the price formula.', P),
      m2('p2-spread-product', 'D5', `=${C}/(D4*(1-${g}))`, 'You took the growth off as a percentage OF the rate. The growth is taken off in percentage points: rate minus growth.', P),
      m2('p2-over-growth', 'D5', `=${C}/${g}`, 'You divided by the growth rate alone. Divide by the project rate minus the growth.', P),
      m2('p2-adj-off-price', 'D5', `=${C}/(D3-${g})*(1-${adj})`, 'You took the risk adjustment off the price as a percentage. The question adds it to the RATE, and that lowers the price much more.', P),
      m2('p2-debt-cost', 'D5', `=${C}/(${re}+${adj}-${g})`, 'You used the cost of equity plus the risk adjustment as the rate. The project is paid with equity and debt, so start from the WACC.', P),
      m2('r2-average', 'D4', `=(D3+${adj})/2`, 'You divided by 2, as for an average. The risk adjustment comes on top of the WACC in full.', A),
      m2('r2-debt-part', 'D4', `=D3+D2*${adj}`, 'Only the debt part got the risk adjustment. The question adds it in full to the WACC.', A),
      m2('r2-plus-growth-only', 'D4', `=D3+${g}`, 'You added the growth of the savings instead of the risk adjustment. The growth belongs in the price formula.', A),
      m2('r2-whole', 'D4', `=D3+${adj}*100`, 'You wrote the risk adjustment as a whole number, without the % sign, while the WACC is a real percentage. The two do not fit together.', A),
      m2('w2-halved', 'D3', `=(D1*${re}+D2*${rd})/2`, 'You divided by 2 at the end. The weights already add up to 1, so nothing more has to be divided.', W),
      m2('w2-ratio-debt', 'D3', `=D1*${re}+${de}*${rd}`, 'You used the debt-equity ratio as the weight of debt. The ratio compares debt with equity, not with the whole firm.', W),
      m2('w2-product', 'D3', `=D1*${re}*D2*${rd}`, 'You multiplied the two parts with each other. The two parts of the WACC are added.', W),
      { alt: { D1: `=1/(1+${pn(d.raw[de])})`, D2: `=${pn(d.raw[de])}/(1+${pn(d.raw[de])})` }, names: {}, lib: [] }, // only the weights typed as numbers
    ];
  },
  'wacc-market': (ex, d) => {
    const nb = d.at(/^Number of bonds/), c = d.at(/^Coupon rate/), T = d.at(/^Years to maturity/), q = d.at(/^Bond price/), ps = d.at(/^Share price/), b = d.at(/^Beta/), np = d.at(/^Preference shares/), pp = d.at(/^Preference share price/), dp = d.at(/^Preference dividend/), rf = d.at(/^Risk-free rate/), p = d.at(/^Market risk premium/), t = d.at(/^Tax rate/);
    const E = 'Cost of equity = risk-free rate + beta × market risk premium.', K = 'Pre-tax cost of debt = 2 × RATE(2 × years, half-year coupon, −bond price, face value).', Q = 'Cost of preference shares = yearly dividend / price.', W = 'WACC = each cost × its weight, added up, with only the debt part × (1 − tax rate).', V = 'V = bonds + ordinary shares + preference shares, each at its market value.', H = 'Half-year coupon = coupon rate × face value / 2, without any tax.', PR = `(D1*${q}/100)`;
    const TX = 'You took the tax off the COUPON before finding the yield. The first cost must be before tax, so RATE needs the full coupon. The tax is taken off once, later, in the debt part of the WACC.';
    return [
      { ...m2('k2-coupon-taxed', 'D10', `=${c}*D1/2*(1-${t})`, TX, H), pair: 1 },
      m2('k2-taxed-coupon-yield', 'D13', `=2*RATE(D11,D10*(1-${t}),-${q}*D1/100,D1)`, TX, K),
      m2('k2-gap-not-spread', 'D13', `=(${c}*D1+D1-${PR})/((D1+${PR})/2)`, 'You used a home-made yield: the coupon plus the whole gap between face value and price, divided by the average price. The gap comes only at the end, not in one year. RATE works this out exactly.', K),
      m2('k2-approx', 'D13', `=(${c}*D1+(D1-${PR})/${T})/((D1+${PR})/2)`, 'You used the rule of thumb for a yield. That is only an estimate, because it ignores WHEN the money comes. RATE gives the exact yield.', K),
      m2('k2-no-face', 'D12', `=RATE(D11,D10,-${q}*D1/100)`, 'You left the face value out of RATE. At the end the bond pays back its face value, and that is the largest payment of all.', K),
      m2('e2-divided', 'D9', `=${rf}+${p}/${b}`, 'You divided the premium by beta. Beta says how many times the premium counts, so multiply.', E),
      m2('q2-total', 'D14', `=${dp}/D4`, 'You divided the dividend of ONE share by the value of ALL the preference shares. Both parts must be for one share.', Q),
      m2('q2-times-number', 'D14', `=${dp}*${np}/${pp}`, 'You divided the dividends of ALL the preference shares by the price of ONE. Both parts must be for one share.', Q),
    ];
  },
  'wacc-solve': (ex, d) => {
    const w = d.at(/WACC/), de = d.at(/Debt-equity/), t = d.at(/Tax rate/), X = 'Equity weight = 1 / (1 + ratio); debt weight = ratio / (1 + ratio).';
    const raw = m2('w2-raw-parts', 'D2', { D1: '=1', D2: `=${de}` }, 'You used 1 and the debt-equity ratio straight as the weights. They say how many PARTS of equity and debt there are, but weights must add up to 1. Divide both by the sum of the parts, 1 + ratio.', X);
    const n4 = (o, c, k) => { try { return +new SheetModel({ ...d.raw, ...o }).value(c).toFixed(k); } catch (_) { return NaN; } }, W1 = { X1: `=1/(1+${de})`, X2: `=${de}/(1+${de})` };
    if (d.has(/Cost of equity/)) {
      const re = d.at(/Cost of equity/), A = 'After-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight.', B = 'Pre-tax cost of debt = after-tax cost of debt / (1 − tax rate).';
      const TT = 'Your number is about the cost of debt AFTER tax. If you tested guesses, your test left the tax out: the debt part of the WACC is weight × cost × (1 − tax rate). The question wants the cost before tax, which is higher.', at = (k) => n4({ ...W1, X3: `=(${w}-X1*${re})/X2` }, 'X3', k);
      return [raw,
        ...[4, 3].map((k) => m2(`t2-guess-after-tax-${k}`, 'D4', `=${at(k)}`, TT, B)),
        ...[`(${w}-D1*${re})`, `${n4({ ...W1, X3: `=${w}-X1*${re}` }, 'X3', 12)}`].map((top, i) => m2(`t2-ratio-plus${i ? '-typed-top' : ''}`, 'D4', `=${top}/${de}*(1+${t})`, 'Two things go wrong here. You divided by the debt-equity ratio, but the debt part must be divided by the WEIGHT of debt, ratio / (1 + ratio). And you multiplied by (1 + tax rate); to undo the tax you divide by (1 − tax rate).', 'Pre-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight / (1 − tax rate).')),
        m2('k2-plain-average', 'D3', `=2*${w}-${re}`, 'You treated the WACC as the plain average of the two costs. Each cost counts by its weight, and the weights follow from the debt-equity ratio.', A),
        m2('k2-wacc-below', 'D3', `=(D1*${re})/D2`, 'The WACC is missing here. Start from the WACC and take the equity part off it, then divide by the debt weight.', A),
        m2('t2-tax-of-wacc', 'D4', `=${w}/(1-${t})`, 'You only divided the WACC by (1 − tax rate). The WACC also holds the cost of equity, so take the equity part off first and divide by the debt weight.', B),
        m2('t2-is-gap', 'D4', `=${re}-${w}`, 'You took the WACC off the cost of equity. That gap says how much cheaper the mix is than equity, not what the debt costs.', B),
        { alt: { D1: `=1/(1+${pn(d.raw[de])})`, D2: `=${pn(d.raw[de])}/(1+${pn(d.raw[de])})` }, names: {}, lib: [] }, // only the weights typed as numbers
      ];
    }
    const pre = d.has(/Pre-tax cost of debt/), kd = d.at(pre ? /Pre-tax cost of debt/ : /After-tax cost of debt/), R = 'Cost of equity = (WACC − debt weight × after-tax cost of debt) / equity weight.', kk = pre ? `${kd}*(1-${t})` : kd;
    return [raw,
      { alt: { D1: `=1/(1+${pn(d.raw[de])})`, D2: `=${pn(d.raw[de])}/(1+${pn(d.raw[de])})` }, names: {}, lib: [] }, // only the weights typed as numbers
    ];
  },
  'wacc': (ex, d) => {
    const re = d.at(/Required return/), rd = d.at(/Borrowing rate/), t = d.at(/Tax rate/), W = 'WACC = equity weight × cost of equity + debt weight × borrowing rate × (1 − tax rate).', KD = 'After-tax cost of debt = borrowing rate × (1 − tax rate).';
    const TI = 'You multiplied the borrowing rate by the tax rate. That is only the part the firm SAVES in tax. It still pays the rest of the interest, 1 minus the tax rate.', CR = 'You crossed the weights: the cost of equity was multiplied by the weight of debt, and the cost of debt by the weight of equity.';
    return [
      m2('w2-crossed-tax-itself', 'D3', `=D2*${re}+D1*${rd}*${t}`, 'Two things go wrong here. ' + CR + ' And the borrowing rate was multiplied by the tax rate, which is only the part the firm SAVES; it still pays 1 minus the tax rate.', W),
      m2('w2-product', 'D3', `=D1*${re}*D2*${rd}*(1-${t})`, 'You multiplied the two parts with each other. The two parts of the WACC are added.', W),
      m2('w2-rounded', 'D3', `=ROUND(D1*${re}+D2*${rd}*(1-${t}),2)`, 'You rounded the WACC to whole percent. Keep all decimals.', W),
      m2('w2-divide-weights', 'D3', `=${re}/D1+${rd}*(1-${t})/D2`, 'You divided each cost by its weight. A weighted average multiplies each cost by its weight.', W),
      m2('w2-difference', 'D3', `=${re}-${rd}*(1-${t})`, 'You subtracted one cost from the other. The WACC is a weighted average of the two.', W),
      { alt: { H4: `=${re}`, H1: `=${rd}*(1-${t})`, D3: '=D1*H4+D2*H1' }, names: { H4: 'Cost of equity: the return that shareholders require, as given, without any tax', H1: 'After-tax cost of debt: the borrowing rate times (1 minus the tax rate)' },
        lib: [
          m2('h2-tax-itself', 'H1', `=${rd}*${t}`, TI, KD),
          m2('h2-tax-plus', 'H1', `=${rd}*(1+${t})`, 'You raised the borrowing rate by the tax rate. Interest SAVES tax, so debt gets cheaper: multiply by (1 − tax rate).', KD),
          m2('h2-tax-divided', 'H1', `=${rd}/(1-${t})`, 'You divided by (1 − tax rate). Interest SAVES tax, so debt gets cheaper: multiply.', KD),
          m2('h2-tax-points', 'H1', `=${rd}-${t}`, 'You took the tax rate off the borrowing rate in percentage points. Tax is saved only on the interest, so it is a PART of the borrowing rate.', KD),
          m2('h2-crossed', 'D3', '=D2*H4+D1*H1', CR, W),
        ] },
      // worked out in money for a firm of 100
      { alt: { K1: '=100*D1', K2: '=100*D2', K3: `=K1*${re}`, K4: `=K2*${rd}`, K5: `=K4*${t}`, D3: '=(K3+K4-K5)/100' }, names: { K1: 'Equity in a firm of 100: 100 times the equity weight', K2: 'Debt in a firm of 100: 100 times the debt weight', K3: 'Return for the shareholders in money: the equity times the return they require', K4: 'Interest in money: the debt times the borrowing rate', K5: 'Tax saving in money: the interest times the tax rate', D3: 'WACC: all the costs in money after the tax saving, divided by the 100 of the whole firm' },
        lib: [
          m2('k2-tax-on-loan', 'K5', `=K2*${t}`, 'You took the tax saving on the whole loan. Paying back a loan saves no tax; only the INTEREST does. So the saving is the tax rate times the interest.', 'Tax saving = interest × tax rate.'),
          m2('k2-tax-on-all', 'K5', `=(K3+K4)*${t}`, 'You took the tax saving on the shareholders\' return as well. Only the interest saves tax.', 'Tax saving = interest × tax rate.'),
          m2('k2-tax-added', 'D3', '=(K3+K4+K5)/100', 'You added the tax saving. A saving makes the financing cheaper, so take it off.', 'WACC = (return for shareholders + interest − tax saving) / whole firm.'),
          m2('k2-tax-forgotten', 'D3', '=(K3+K4)/100', 'You did not take the tax saving off. Interest lowers the tax bill, so the debt costs less than the interest itself.', 'WACC = (return for shareholders + interest − tax saving) / whole firm.'),
          m2('k2-over-equity', 'D3', '=(K3+K4-K5)/K1', 'You divided by the equity alone. The costs are for the money of the whole firm, equity and debt together.', 'WACC = (return for shareholders + interest − tax saving) / whole firm.'),
        ] },
    ];
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'cost-of-equity': (d) => [
    ['D1', d.at(/[Dd]ividend(?!.*growth)/), 'You used the latest dividend. The model needs the dividend of NEXT year, and that one has grown.', 'Next dividend = latest dividend times (1 plus the growth).'],
  ],
  'cost-of-debt': (d) => [
    ['D2', d.at(/^Face value$/), 'You used the face value as the price. The bond trades at another price, which is given in percent of the face value.', 'Multiply the face value by the price in percent, divided by 100.'],
  ],
  'flotation': (d) => [
    ['D1', d.at(/Debt-equity/), 'You used the debt-equity ratio as the equity weight. The ratio compares debt with equity. The weight is the part of the WHOLE firm.', 'Equity weight = 1 divided by (1 plus the ratio).'],
  ],
  'wacc-solve': (d) => [
    ['D1', d.at(/Debt-equity/), 'You used the debt-equity ratio as the equity weight. The ratio compares debt with equity. The weight is the part of the WHOLE firm.', 'Equity weight = 1 divided by (1 plus the ratio).'],
  ],
};
Object.entries(helper).forEach(([id, h]) => { const f = MORE2[id]; MORE2[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });
// ---- layouts for students who give a middle step its own cell, so that the mistake is shown in that cell ----
const MORE3 = {
  'cost-of-debt': (ex, d) => {
    const c = d.at(/Coupon rate/), T = d.at(/Years/), q = d.at(/Bond price/), F = d.at(/^Face value$/);
    const C = 'Coupon each half-year = coupon rate × face value / 2.', N = 'Number of half-years = 2 × years left.', P = 'Bond price in money = price in percent × face value.', Y = 'Use RATE with the half-years, the half-year coupon, minus the bond price and the face value. Then multiply by 2.';
    // (price in percent times 10: the same as percent of a face value of 1,000)
    return [{ alt: { D2: `=${q}*10`, H1: `=2*${T}`, D1: `=${c}*${F}/2`, D3: `=RATE(H1,D1,-D2,${F})` }, names: { D2: 'Bond price in money: price in percent times 10, because the face value is 1,000', H1: 'Number of half-years: twice the years left', D1: 'Coupon each half-year: coupon rate times face value, divided by 2' }, lib: [
      m2('x-current-yield', 'D4', `=${c}*${F}/D2`, 'You divided the yearly coupon by the bond price. That is the current yield. It leaves out that the bond is paid back at face value and not at the price of today, so it is not the return a buyer gets until the end.', Y),
      m2('x-current-yield-taxed', 'D5', `=${c}*${F}/D2*(1-${d.at(/Tax rate/)})`, 'You started from the yearly coupon divided by the bond price. That is the current yield. It leaves out that the bond is paid back at face value and not at the price of today.', Y),
      m2('x-coupon-year', 'D1', `=${c}*${F}`, 'You used the coupon of a whole year. The bond pays twice a year, so each payment is only half of it.', C),
      m2('x-coupon-quarter', 'D1', `=${c}*${F}/4`, 'You divided the yearly coupon by 4. The bond pays twice a year, not four times.', C),
      m2('x-coupon-month', 'D1', `=${c}*${F}/12`, 'You divided the yearly coupon by 12. The bond pays twice a year, not every month.', C),
      m2('x-coupon-double', 'D1', `=${c}*${F}*2`, 'You multiplied the yearly coupon by 2. Two payments a year means that each payment is HALF of the yearly coupon.', C),
      m2('x-coupon-price', 'D1', `=${c}*D2/2`, 'You worked out the coupon from the bond price. The coupon is always a part of the face value.', C),
      m2('x-n-years', 'H1', `=${T}`, 'You used the number of years. The bond pays every half-year, so there are twice as many payments as years.', N),
      m2('x-n-half', 'H1', `=${T}/2`, 'You divided the years by 2. A year has two half-years, so there are MORE half-years than years.', N),
      m2('x-n-months', 'H1', `=${T}*12`, 'You counted months. The bond pays every half-year.', N),
      m2('x-price-hundred', 'D2', `=${q}`, 'You used the price in percent as if it were money. It is a percentage of the face value.', P),
      m2('x-price-tenth', 'D2', `=${q}/10`, 'You divided the percent price by 10. One percent of a face value of 1,000 is 10, so you multiply by 10.', P),
      m2('x-price-hundred-times', 'D2', `=${q}*100`, 'You multiplied the percent price by 100. One percent of a face value of 1,000 is 10, so you multiply by 10.', P),
    ] }];
  },
  'flotation': (ex, d) => {
    const de = d.at(/Debt-equity/), re = d.at(/Cost of equity/), rd = d.at(/coupon/), t = d.at(/Tax rate/), fs = d.at(/Issue cost, shares/), fb = d.at(/Issue cost, bonds/);
    const F = 'After-tax cost of debt = coupon × (1 − tax rate).', W = 'Flotation cost = equity weight × fee for shares + debt weight × fee for bonds.', X = 'WACC = equity weight × cost of equity + debt weight × after-tax cost of debt.';
    return [{ alt: { N1: `=${rd}*(1-${t})`, D5: `=D1*${re}+D2*N1`, N2: `=D1*${fs}`, N3: `=D2*${fb}`, D3: '=N2+N3' }, names: { N1: 'After-tax cost of debt: the coupon times (1 minus the tax rate)', D5: 'WACC: equity weight times the cost of equity plus debt weight times the after-tax cost of debt', N2: 'Fee part of the shares: equity weight times the share fee', N3: 'Fee part of the bonds: debt weight times the bond fee', D3: 'Weighted flotation cost: the two fee parts added up' }, lib: [
      m2('n-tax-only', 'N1', `=${rd}*${t}`, 'You multiplied the coupon by the tax rate. That is the tax the firm saves, not what the debt still costs. The cost after tax is what is left.', F),
      m2('n-no-tax', 'N1', `=${rd}`, 'You used the coupon before tax. Interest lowers the tax bill, so the debt costs the firm less than the coupon.', F),
      m2('n-tax-divided', 'N1', `=${rd}/(1-${t})`, 'You divided by (1 − tax rate). That makes the debt dearer, but the tax saving makes it cheaper.', F),
      m2('n-tax-plus', 'N1', `=${rd}*(1+${t})`, 'You multiplied by (1 + tax rate). The tax saving makes the debt cheaper, so it must be 1 MINUS the tax rate.', F),
      m2('n-tax-minus', 'N1', `=${rd}-${t}`, 'You took the tax rate straight off the coupon. The tax saving is only a part of the coupon: coupon times tax rate.', F),
      m2('n-tax-equity', 'N1', `=${re}*(1-${t})`, 'You used the cost of equity for the debt. The lenders get the coupon of the bond.', F),
      m2('n-fee', 'N1', `=(${rd}+${fb})*(1-${t})`, 'You added the issue cost of the bonds to the coupon. The issue cost is paid once and is already counted in the amount to raise.', F),
      m2('n-share-debt', 'N2', `=D2*${fs}`, 'You multiplied the fee for shares by the debt weight. Shares are the equity part of the money.', W),
      m2('n-bond-equity', 'N3', `=D1*${fb}`, 'You multiplied the fee for bonds by the equity weight. Bonds are the debt part of the money.', W),
      m2('n-share-whole', 'N2', `=${fs}`, 'You used the whole fee for shares. Only a part of the money comes from shares, so multiply by the equity weight.', W),
      m2('n-bond-whole', 'N3', `=${fb}`, 'You used the whole fee for bonds. Only a part of the money comes from bonds, so multiply by the debt weight.', W),
      m2('n-bond-ratio', 'N3', `=${de}*${fb}`, 'You used the debt-equity ratio as the debt weight. The weight is the part of the WHOLE money: ratio / (1 + ratio).', W),
      m2('n-wacc-swapped', 'D5', `=D2*${re}+D1*N1`, 'You swapped the two weights. The equity weight belongs to the cost of equity and the debt weight to the cost of debt.', X),
    ] }];
  },
  'wacc-market': (ex, d) => {
    const c = d.at(/Coupon rate/), T = d.at(/Years/), q = d.at(/Bond price/), C = 'Coupon per half-year = coupon rate × face value / 2.', N = 'Number of half-years = 2 × years to maturity.';
    return [
      m2('hc-year', 'D10', `=${c}*D1`, 'You used the coupon of a whole year. The bond pays twice a year, so each payment is only half of the yearly coupon.', C),
      m2('hc-quarter', 'D10', `=${c}*D1/4`, 'You divided the yearly coupon by 4. The bond pays twice a year, not four times.', C),
      m2('hc-double', 'D10', `=${c}*D1*2`, 'You multiplied the yearly coupon by 2. Two payments a year means that each payment is HALF of the yearly coupon.', C),
      m2('hc-month', 'D10', `=${c}*D1/12`, 'You divided the yearly coupon by 12. The bond pays twice a year, not every month.', C),
      m2('hc-price', 'D10', `=${c}*D1*${q}/100/2`, 'You worked out the coupon from the bond price. The coupon is always a part of the face value.', C),
      m2('hc-hundred', 'D10', `=${c}*100/2`, 'You used a face value of 100. The face value of one bond is 1,000.', C),
      m2('hn-years', 'D11', `=${T}`, 'You used the number of years. The bond pays every half-year, so there are twice as many payments as years.', N),
      m2('hn-half', 'D11', `=${T}/2`, 'You divided the years by 2. A year has two half-years, so there are MORE half-years than years.', N),
      m2('hn-months', 'D11', `=${T}*12`, 'You counted months. The bond pays every half-year.', N),
    ];
  },
  'wacc-solve': (ex, d, ref) => {
    if (!d.has(/^WACC/) || !d.has(/Debt-equity/) || !d.has(/Cost of equity/) || !d.has(/Tax rate/) || ref.answers[0] !== 'D4' || !/^=D3\/\(1-/.test(ref.cells.D4)) return [];
    const w = d.at(/^WACC/), de = d.at(/Debt-equity/), re = d.at(/Cost of equity/), t = d.at(/Tax rate/), E = 'Equity weight = 1 / (1 + debt-equity ratio).', D = 'Debt weight = 1 − equity weight.', B = 'Divide the after-tax cost of debt by (1 − tax rate).', A = 'After-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight.';
    return [{ alt: { D2: '=1-D1' }, names: { D2: 'Debt weight: 1 minus the equity weight' }, lib: [
      m2('y-ratio', 'D1', `=${de}`, 'You used the debt-equity ratio as the equity weight. The ratio compares debt with equity. The weight is the part of the WHOLE firm that belongs to the shareholders.', E),
      m2('y-debt', 'D1', `=${de}/(1+${de})`, 'You worked out the weight of the debt. For the equity weight there is a 1 on top.', E),
      m2('y-one-minus', 'D1', { D1: `=1-${de}`, D2: `=${de}` }, 'You used the debt-equity ratio as if it were the debt weight, and 1 − the ratio as the equity weight. But the ratio compares debt with EQUITY, not with the whole firm. The whole firm is 1 + the ratio, so both weights must be worked out again.', 'Equity weight = 1 ÷ (1 + ratio). Debt weight = ratio ÷ (1 + ratio).'),
      m2('y-inverse', 'D1', `=1/${de}`, 'You turned the ratio upside down. That compares equity with debt, but the weight compares equity with the whole firm.', E),
      m2('y-same', 'D2', '=D1', 'You used the equity weight for the debt too. The two weights add up to 1.', D),
      m2('y-ratio-debt', 'D2', `=${de}`, 'You used the debt-equity ratio as the debt weight. The weight is the part of the WHOLE firm.', D),
      m2('y-times', 'D4', `=D3*(1-${t})`, 'You multiplied by (1 − tax rate). That takes the tax off, but this cost of debt already is after tax. To go back to before tax you divide.', B),
      m2('y-times-t', 'D4', `=D3*(1+${t})`, 'You multiplied by (1 + tax rate). To go back to before tax you divide by (1 − tax rate).', B),
      m2('y-over-t', 'D4', `=D3/${t}`, 'You divided by the tax rate itself. What is left after tax is (1 − tax rate), so divide by that.', B),
      m2('y-stop', 'D4', '=D3', 'You stopped at the cost of debt after tax. The question asks for the cost before tax.', B),
      m2('y-no-divide', 'D3', `=${w}-D1*${re}`, 'You did not divide by the debt weight. This is only the part of the WACC that comes from the debt, not the rate of the debt.', A),
      m2('y-over-equity', 'D3', `=(${w}-D1*${re})/D1`, 'You divided by the equity weight. What is left of the WACC comes from the debt, so divide by the debt weight.', A),
      m2('y-debt-times', 'D3', `=(${w}-D1*${re})*D2`, 'You multiplied by the debt weight. The debt part of the WACC is weight times rate, so you divide to get the rate.', A),
    ] }];
  },
  'project-hurdle': (ex, d, ref) => {
    const wacc = d.at(/Firm WACC/), R = [2, 3, 4, 5], F = 'Count a project when its EXPECTED return is above the WACC of the firm.', G = 'Count a project when its EXPECTED return is above its own required return.';
    const col = (c, f) => ({ ...Object.fromEntries(R.map((r) => [c + r, `=IF(${f(r)},1,0)`])), [c + 10]: `=SUM(${c}2:${c}5)` });
    return [
      m2('req-against-wacc', 'F10', col('F', (r) => `D${r}<=${wacc}`), 'You compared the required return of each project with the WACC. The firm looks at what a project is EXPECTED to earn, and compares that with the WACC.', F),
      m2('req-above-wacc', 'F10', col('F', (r) => `D${r}>${wacc}`), 'You counted the projects whose required return is above the WACC. The firm looks at what a project is EXPECTED to earn, and compares that with the WACC.', F),
      m2('req-wacc-capm', 'E10', col('E', (r) => `D${r}<=${wacc}`), 'You compared the required return of each project with the WACC. Here each project is judged by its own risk: its expected return against its own required return.', G),
    ];
  },
};
Object.entries(MORE3).forEach(([id, g]) => { const f = MORE2[id]; MORE2[id] = (ex, d, ref) => [...(f ? f(ex, d, ref) : []), ...g(ex, d, ref)]; });
// ---- added to every list above ----
// 0. MORE: more mistakes and layouts.
// 1. Two mistakes on one path: a mistake in a later step, worked out on top of a mistake in an earlier step (the later cell
//    then shows a number that neither mistake gives alone).
// 2. The same mistake in a sheet where all numbers of the question are typed into the formulas instead of clicked.
// pairs whose two mistakes cancel out
const SAME = new Set(['v8-gap-minus/after/v8-gap-turned', 'avg-plus-g/after/v8-y-minus', 'K1/in/y-debt', 'D2/in/next-divided', 'pretax-divide-t/after/weights-one-minus', 's5-tax-copy/after/weights-one-minus', 'pretax-times-one-minus-t/after/weights-one-minus', 's5-left-d2/after/y-debt', 'q3-times/after/we-brackets', 'p4-none/after/kd-after-tax', 's2-debt-weight/after/weights-swapped', 's3-equity-weight/after/weights-swapped', 'y-same/after/y-debt', 'h2-crossed/after/share-weights-swapped', 'h2-crossed/after/mv-weights-swapped', 'h2-crossed/after/weights-swapped', 'k2-tax-forgotten/after/wd-taxed', 'k2-tax-forgotten/after/ratio-taxed', 'avg-plus-g/after/ddm-minus-g', 'capm-minus/after/mrp-reversed', 'wacc-no-tax/after/kd-after-tax', 'wacc-weights-swapped/after/weights-swapped', 'weights-swapped-in-wacc/after/mv-weights-swapped']);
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
      if (SAME.has(`${b.id}/after/${a.id}`) || (b.step === 'D4' && /^(weights-one-minus|y-one-minus|one-minus-de-equity|v6-ratio)$/.test(a.id))) continue;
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
// too rare to be combined with every other mistake (keeps the list short)
const RARE = { 'wacc-market': /^wacc-(pref-equity-swapped|pref-debt-swapped|pref-unweighted|divided-3|no-debt|half-year-kd|tax-divided|sum-costs|pref-in-equity|coupon-rate)$/ };
// ---- round 5 ----
const FIVE = {
  'cost-of-equity': (ex, d) => {
    const b = d.at(/Beta/), f = 'Average = (dividend model cost + CAPM cost) ÷ 2.', w = 'Beta says how risky the share is. It does not say how much each method counts. The question asks for the plain average, so both methods count for one half.';
    return [m2('a5-beta-capm', 'D5', `=${b}*D4+(1-${b})*D2`, 'You used beta as the weight of the CAPM number. ' + w, f), m2('a5-beta-ddm', 'D5', `=${b}*D2+(1-${b})*D4`, 'You used beta as the weight of the dividend model number. ' + w, f), ...[[0.6, 0.4], [0.4, 0.6], [0.7, 0.3], [0.3, 0.7], [0.75, 0.25], [0.25, 0.75]].map(([x, y]) => m2('a5-w-' + x, 'D5', `=${x}*D2+${y}*D4`, 'You gave one method more weight than the other. The question asks for the plain average, so both count for one half.', f)),
      m2('a5-root', 'D5', '=SQRT(D2*D4)', 'You multiplied the two costs and took the root. The question asks for the plain average: add them and divide by 2.', f), m2('a5-half-one', 'D5', '=D2+D4/2', 'Only the second number is divided by 2, because the brackets around the sum are missing.', f)];
  },
  'wacc': (ex, d) => {
    const re = d.at(/Required return/), rd = d.at(/Borrowing rate/), t = d.at(/Tax rate/), L = [], W3 = 'WACC = equity weight × cost of equity + debt weight × borrowing rate × (1 − tax rate).';
    if (d.has(/Debt-equity ratio/)) {
      const de = d.at(/Debt-equity ratio/), v = pn(d.raw[de]), w = 'You took 1 off the debt-equity ratio. That is not the weight of equity. The ratio says how much debt there is for every 1 of equity, so the whole firm is 1 + the ratio, and equity is 1 of those parts.', f = 'Weight of equity = 1 ÷ (1 + debt-equity ratio).';
      L.push(v > 1 && m2('w5-ratio-minus-1-typed', 'D1', `=${r12(v - 1)}`, w, f), m2('w5-ratio-minus-1', 'D1', `=${de}-1`, w, f), m2('w5-one-minus-ratio', 'D1', `=1-${de}`, 'You took the debt-equity ratio off 1. That works only with a debt SHARE. The ratio compares debt with equity, so the whole firm is 1 + the ratio.', f),
        m2('w5-whole-is-ratio', 'E1', `=${de}`, 'Here you have only the debt-equity ratio. That is the debt for every 1 of equity. The whole firm also has that 1 of equity.', 'Whole firm = 1 + debt-equity ratio.'), m2('w5-whole-minus', 'E1', `=1-${de}`, 'You subtracted the ratio. The whole firm is equity PLUS debt, so 1 + the ratio.', 'Whole firm = 1 + debt-equity ratio.'), m2('w5-whole-two', 'E1', `=2+${de}`, 'You added one part too many. Equity is 1 part and debt is the ratio.', 'Whole firm = 1 + debt-equity ratio.'));
    }
    L.push(m2('w5-debt-is-equity', 'D2', '=D1', 'You used the equity weight again for the debt. The two weights together must be 100%.', 'Weight of debt = 1 − weight of equity.'), m2('w5-debt-plus', 'D2', '=1+D1', 'You added the equity weight to 1. The two weights together must be 100%, so take it off.', 'Weight of debt = 1 − weight of equity.'),
      m2('w5-tax-divided', 'D3', `=D1*${re}+D2*${rd}/(1-${t})`, 'You divided the borrowing rate by (1 − tax rate). That makes the debt more expensive. Interest lowers the tax the firm pays, so debt becomes cheaper and you multiply.', W3));
    return L;
  },
  'wacc-solve': (ex, d) => {
    const w = d.at(/WACC/), de = d.at(/Debt-equity/), t = d.at(/Tax rate/), v = pn(d.raw[de]), e1 = 1 / (1 + v), L = [], rnd = (x, n) => +x.toFixed(n), off = (x, y) => Math.abs(x - y) > 1e-6;
    const kd = d.has(/Cost of equity/), re = kd ? d.at(/Cost of equity/) : '', D = 'Divide this part by the debt weight.', E = 'Divide this part by the equity weight.';
    for (const n of [1, 2]) { if (off(rnd(e1, n), e1) && rnd(e1, n) < 1 && rnd(e1, n) !== 0.5 && Math.abs(rnd(e1, n) - pn(d.raw[de])) > 1e-9) L.push(m2('s5-round-e' + n, 'D1', `=${rnd(e1, n)}`, 'You typed the equity weight here and rounded it. The rest of the sheet divides by a small number, so a small rounding here makes a big error in the answer.', 'Let the sheet work it out: 1 ÷ (1 + debt-equity ratio).')); if (off(rnd(1 - e1, n), 1 - e1) && rnd(1 - e1, n) > 0 && Math.abs(rnd(1 - e1, n) - pn(d.raw[de])) > 1e-9) L.push(m2('s5-round-d' + n, 'D2', `=${rnd(1 - e1, n)}`, 'You typed the debt weight here and rounded it. The answer reacts strongly to this weight, so a small rounding makes a big error.', 'Let the sheet work it out: ratio ÷ (1 + ratio).')); }
    if (kd) {
      L.push(m2('s5-left-plus', 'K1', `=${w}+D1*${re}`, 'You added the equity part to the WACC. The WACC is the total of both parts, so to find the debt part you take the equity part OFF.', 'WACC − equity weight × cost of equity.'), m2('s5-left-re', 'K1', `=${w}-${re}`, 'You took the whole cost of equity off the WACC. Only a part of the money comes from equity, so multiply it by the equity weight first.', 'WACC − equity weight × cost of equity.'), m2('s5-left-swap', 'K1', `=D1*${re}-${w}`, 'You subtracted the other way round. Start with the WACC and take the equity part off.', 'WACC − equity weight × cost of equity.'), m2('s5-left-d2', 'K1', `=${w}-D2*${re}`, 'You multiplied the cost of equity by the DEBT weight. The equity weight belongs to the cost of equity.', 'WACC − equity weight × cost of equity.'), m2('s5-left-none', 'K1', `=${w}`, 'This is still the whole WACC. The part that goes to the owners must be taken off first.', 'WACC − equity weight × cost of equity.'), m2('s5-left-only', 'K1', `=D1*${re}`, 'This is the part of the owners. You need the other part: the WACC minus this number.', 'WACC − equity weight × cost of equity.'),
        m2('s5-copy', 'D3', '=K1', 'This is still the debt PART of the WACC: debt weight × cost of debt. It is not yet the cost of the debt itself. The step that divides by the debt weight is missing.', D), m2('s5-times', 'D3', '=K1*D2', 'You multiplied by the debt weight. The number already contains this weight, so divide to take it out.', D), m2('s5-by-e', 'D3', '=K1/D1', 'You divided by the EQUITY weight. This is the part of the debt, so divide it by the debt weight.', D), m2('s5-by-ratio', 'D3', `=K1/${de}`, 'You divided by the debt-equity ratio. The ratio is not the debt weight: the weight is the ratio ÷ (1 + ratio).', D),
        m2('s5-tax-copy', 'D4', '=D3', 'This is still the cost of debt AFTER tax. The question asks for the rate before tax, so the last step is missing.', 'Divide by (1 − tax rate).'));
    } else {
      L.push(m2('s5-left-plus', 'K1', `=${w}+D2*D3`, 'You added the debt part to the WACC. The WACC is the total of both parts, so to find the equity part you take the debt part OFF.', 'WACC − debt weight × after-tax cost of debt.'), m2('s5-left-kd', 'K1', `=${w}-D3`, 'You took the whole cost of debt off the WACC. Only a part of the money comes from debt, so multiply it by the debt weight first.', 'WACC − debt weight × after-tax cost of debt.'), m2('s5-left-swap', 'K1', `=D2*D3-${w}`, 'You subtracted the other way round. Start with the WACC and take the debt part off.', 'WACC − debt weight × after-tax cost of debt.'), m2('s5-left-e', 'K1', `=${w}-D1*D3`, 'You multiplied the cost of debt by the EQUITY weight. The debt weight belongs to the cost of debt.', 'WACC − debt weight × after-tax cost of debt.'), m2('s5-left-none', 'K1', `=${w}`, 'This is still the whole WACC. The part that goes to the lenders must be taken off first.', 'WACC − debt weight × after-tax cost of debt.'), m2('s5-left-only', 'K1', '=D2*D3', 'This is the part of the lenders. You need the other part: the WACC minus this number.', 'WACC − debt weight × after-tax cost of debt.'),
        m2('s5-copy', 'D4', '=K1', 'This is still the equity PART of the WACC: equity weight × cost of equity. It is not yet the cost of equity itself. The step that divides by the equity weight is missing.', E), m2('s5-times', 'D4', '=K1*D1', 'You multiplied by the equity weight. The number already contains this weight, so divide to take it out.', E), m2('s5-by-d', 'D4', '=K1/D2', 'You divided by the DEBT weight. This is the part of the equity, so divide it by the equity weight.', E));
    }
    return L;
  },
  'project-hurdle': (ex, d, ref) => {
    const rf = d.at(/Risk-free/), p = d.at(/Market risk/), wacc = d.at(/WACC/), S = Object.keys(ref.cells).filter((c) => /^[EF]/.test(c) && +c.slice(1) > 5), sE = S.find((c) => c[0] === 'E'), sF = S.find((c) => c[0] === 'F'), R = [2, 3, 4, 5], b = R.map((r) => pn(d.raw['B' + r])), e = R.map((r) => pn(d.raw['C' + r])), req = b.map((x) => pn(d.raw[rf]) + x * pn(d.raw[p]));
    const nE = e.filter((x, i) => x > req[i] + 1e-12).length, nF = e.filter((x) => x > pn(d.raw[wacc]) + 1e-12).length, dif = Math.abs(nF - nE), rej = 4 - nF, FF = 'Count every project whose expected return is higher than the WACC of the firm.', FE = 'Count every project whose expected return is higher than its own required return.';
    const col = (c, s, f) => ({ ...Object.fromEntries(R.map((r) => [c + r, `=IF(${f(r)},1,0)`])), [s]: `=SUM(${c}2:${c}5)` }), T = [];
    if (dif && dif !== nF) T.push(m2('c5-difference', sF, `=${dif}`, dif === rej ? 'This is not the number of accepted projects. It is only the difference between the two counts, and it is also the number of rejected projects. The question asks how many projects pass the test with the WACC.' : 'This is only the difference between the two counts. The question asks how many projects pass the test with the WACC, so give the whole count.', FF));
    const why = 'You tested the BETA of each project. A low beta means little risk, but it does not say if the project earns enough. Compare what the project is expected to earn with what its own risk requires.';
    T.push(m2('c5-beta-low', sE, col('E', sE, (r) => `B${r}<1`), why, FE), m2('c5-beta-high', sE, col('E', sE, (r) => `B${r}>1`), why, FE), m2('c5-beta-le', sE, col('E', sE, (r) => `B${r}<=1`), why, FE), m2('c5-rf', sE, col('E', sE, (r) => `C${r}>${rf}`), 'You compared the expected return with the risk-free rate only. A project with risk must earn more than that: the required return of its own beta.', FE), m2('c5-prem', sE, col('E', sE, (r) => `C${r}>${p}`), 'You compared the expected return with the market risk premium. The premium is only one part of the required return.', FE),
      m2('c5-mkt', sE, col('E', sE, (r) => `C${r}>${rf}+${p}`), 'You compared every project with the return of the whole market. Each project has its own beta, so each one has its own required return.', FE), m2('c5-f-beta', sF, col('F', sF, (r) => `B${r}<1`), 'You tested the BETA of each project. With the WACC rule the firm looks only at the expected return and compares it with the WACC.', FF), m2('c5-f-rf', sF, col('F', sF, (r) => `C${r}>${rf}`), 'You compared the expected return with the risk-free rate. This rule uses the WACC of the firm.', FF));
    return T;
  },
  'risk-adjusted': (ex, d) => {
    const C = d.at(/First-year saving/), g = d.at(/^Growth/), de = d.at(/Debt-equity/), re = d.at(/Cost of equity/), rd = d.at(/After-tax cost of debt/), v = pn(d.raw[de]), f = 'WACC = equity weight × cost of equity + debt weight × after-tax cost of debt.';
    const L = [20, 21, 22, 23, 24, 25, 26, 28, 30, 35, 40].map((x) => m2('t5-tax-' + x, 'D3', `=D1*${re}+D2*${rd}*(1-${x / 100})`, 'You took tax off the cost of debt once more. The question gives the cost of debt AFTER tax, so the tax is already in that number. That is also why no tax rate is given.', f));
    L.push(m2('t5-d2-ratio', 'D2', `=${de}`, 'You used the debt-equity ratio as the debt weight. The ratio compares debt with equity. The weight is debt as a part of the whole firm.', 'Debt weight = ratio ÷ (1 + ratio).'), m2('t5-d2-same', 'D2', '=D1', 'You used the equity weight again for the debt. The two weights together must be 100%.', 'Debt weight = 1 − equity weight.'), m2('t5-d2-one-minus', 'D2', `=1-${de}`, 'You took the ratio off 1. The debt weight is debt as a part of the whole firm, and the whole firm is 1 + the ratio.', 'Debt weight = ratio ÷ (1 + ratio).'), m2('t5-d2-inverse', 'D2', `=(1+${de})/${de}`, 'You divided the wrong way round. A weight is a part of the whole, so it is below 100%.', 'Debt weight = ratio ÷ (1 + ratio).'));
    if (v > 1) L.push(m2('t5-ratio-minus', 'D1', `=${r12(v - 1)}`, 'You took 1 off the debt-equity ratio. That is not the equity weight: the whole firm is 1 + the ratio, and equity is 1 of those parts.', 'Equity weight = 1 ÷ (1 + ratio).'));
    return L;
  },
};
// ---- round 6 ----
const SIX = {
  'wacc': (ex, d, ref) => {
    if (!d.has(/^Equity/)) { if (!d.has(/^Debt-equity/)) return []; const de = d.at(/^Debt-equity/), v = pn(d.raw[de]), F = 'Equity weight = 1 ÷ (1 + ratio).'; return v > 1 ? [m2('w6-ratio-minus', 'D1', `=${r12(v - 1)}`, 'You took 1 off the debt-equity ratio. That is not the equity weight. The ratio says how much debt there is for each 1 of equity, so the whole firm is 1 + the ratio, and equity is 1 of those parts.', F), m2('w6-ratio-minus-c', 'D1', `=${de}-1`, 'You took 1 off the debt-equity ratio. That is not the equity weight. The ratio says how much debt there is for each 1 of equity, so the whole firm is 1 + the ratio, and equity is 1 of those parts.', F)] : [m2('w6-one-minus', 'D1', `=1-${de}`, 'You took the ratio off 1. That is not the equity weight. The ratio compares debt with equity, not with the whole firm. The whole firm is 1 + the ratio.', F)]; }
    const E = d.at(/^Equity/), D = d.at(/^Debt/), re = d.at(/Required return/), rd = d.at(/Borrowing/), t = d.at(/^Tax/), V = r12(pn(d.raw[E]) + pn(d.raw[D])), F = 'WACC = equity weight × cost of equity + debt weight × borrowing rate × (1 − tax rate).', lib = [];
    const e = (i, s, f, w, x = F) => lib.push(m2('w6-' + i, s, '=' + f, w, x));
    e('no-tax', 'D3', `D1*${re}+D2*${rd}`, 'The tax is missing. The firm pays less tax because of the interest, so debt really costs only the borrowing rate × (1 − tax rate).'); e('amounts', 'D3', `${E}*${re}+${D}*${rd}*(1-${t})`, 'You multiplied by the amounts of money. The result is then an amount of money and not a rate. Use the two weights.'); e('amounts-nt', 'D3', `${E}*${re}+${D}*${rd}`, 'You multiplied by the amounts of money. The result is then an amount of money and not a rate. Use the two weights. The debt part also needs × (1 − tax rate).');
    e('tax-rate', 'D3', `D1*${re}+D2*${rd}*${t}`, 'You multiplied by the tax rate. That is the tax the firm saves. What the debt still costs is × (1 − tax rate).'); e('all-tax', 'D3', `(D1*${re}+D2*${rd})*(1-${t})`, 'You took the tax off both parts. Only interest saves tax. The money for the shareholders does not.'); e('eq-tax', 'D3', `D1*${re}*(1-${t})+D2*${rd}`, 'You put (1 − tax rate) at the equity part. Only interest saves tax, so it belongs to the debt part.'); e('eq-only', 'D3', `D1*${re}`, 'The debt part is missing. The debt costs money too.'); e('debt-only', 'D3', `D2*${rd}*(1-${t})`, 'The equity part is missing. The shareholders want a return too.'); e('avg', 'D3', `(${re}+${rd}*(1-${t}))/2`, 'You took the plain average of the two costs. Each cost must count with its own weight.');
    return [...lib, { alt: { D1: `=${E}/${V}`, D2: `=${D}/${V}` }, names: {}, lib }];
  },
  'cost-of-equity': (ex, d) => {
    const P = d.at(/Share price/), D0 = d.at(/Latest dividend/), g = d.at(/Dividend growth/), b = d.at(/^Beta/), rf = d.at(/Treasury/), rm = d.at(/market return/), F = 'Cost of equity = Treasury bill yield + beta × (market return − Treasury bill yield).', G = 'Cost of equity = next dividend ÷ price of today + growth.';
    return [m2('c6-bracket', 'D4', `=(${rf}+${b})*(${rm}-${rf})`, 'You added the Treasury bill yield to the beta first. Beta multiplies only the premium. The Treasury bill yield is added on its own.', F), m2('c6-both', 'D4', `=${b}*(${rf}+${rm}-${rf})`, 'You multiplied the whole market return by beta. Beta multiplies only the part above the safe rate.', F), m2('c6-minus', 'D4', `=${b}*(${rm}-${rf})-${rf}`, 'You subtracted the Treasury bill yield at the end. The shareholders want the safe rate PLUS the extra for the risk.', F),
      { alt: { H1: `=${P}`, D2: `=D1/H1+${g}` }, names: { H1: 'Share price of today' }, lib: [m2('p6-grown', 'D2', { H1: `=${P}*(1+${g})`, D2: `=${D0}/H1+${g}` }, 'You let the share PRICE grow. The model uses the price of today as it is. It is the dividend that grows for one year.', G), m2('p6-grown-both', 'H1', `=${P}*(1+${g})`, 'You let the share PRICE grow. The model uses the price of today as it is. Only the dividend grows for one year.', 'Use the share price of today.')] }];
  },
  'wacc-solve': (ex, d, ref) => {
    const w = d.at(/^WACC/), de = d.at(/^Debt-equity/), t = d.at(/^Tax/), v = pn(d.raw[de]); if (!d.has(/^Cost of equity/)) return [];
    const re = d.at(/^Cost of equity/), K = 'After-tax cost of debt = (WACC − equity weight × cost of equity) ÷ debt weight.', T = 'Cost of debt before tax = cost after tax ÷ (1 − tax rate).', W1 = 'Equity weight = 1 ÷ (1 + ratio).', W2 = 'Debt weight = ratio ÷ (1 + ratio).', whole = 'You took off the WHOLE cost of equity. Only a part of the money comes from the shareholders, so multiply the cost of equity by the equity weight first.', turned = ' You also subtracted the wrong way round. Start with the WACC.';
    const one = 'You used 1 and the ratio as the two weights. These are parts, not percentages. The whole firm is 1 + the ratio, so both must be divided by 1 + the ratio.';
    const L = [m2('v6-no-weight', 'D4', `=K1/(1-${t})`, 'You did not divide by the debt weight. WACC minus the equity part is only the PART that comes from debt. To get the cost of debt itself, divide this part by the debt weight.', K), m2('v6-part', 'D3', '=K1', 'This is only the part of the WACC that comes from debt. To get the cost of debt itself, divide it by the debt weight.', K), m2('v6-ones', 'D3', `=(${w}-1*${re})/${de}`, one, K), m2('v6-ones-t', 'D3', `=(${w}-1*${re})/(${r12(2 * v)}/2)`, one, K), m2('v6-forward', 'D4', `=D1*${re}+D2*${w}*(1-${t})`, 'You used the normal WACC formula and put the WACC in the place of the cost of debt. But the WACC is already the RESULT of that formula. Here you work backwards: take the equity part off the WACC, divide by the debt weight, and then divide by (1 − tax rate).', T)];
    const alt = { D1: `=1/(1+${de})`, D2: '=1-D1', K1: `=${w}-D1*${re}`, D3: '=K1/D2', D4: `=D3/(1-${t})` }, lib = [];
    const tx = 'You used the debt-equity ratio as if it were the debt weight, and 1 − the ratio as the equity weight. But the ratio compares debt with EQUITY, not with the whole firm. The whole firm is 1 + the ratio.', oth = { D1: `=1-${de}`, D2: `=${de}` };
lib.push(m2('v6-ratio', 'D1', oth, tx, 'Equity weight = 1 ÷ (1 + ratio). Debt weight = ratio ÷ (1 + ratio).'), m2('v6-divt', 'D4', `=D3/${t}`, 'You divided by the tax rate. Divide by what is LEFT after tax: 1 − the tax rate.', T), m2('v6-notax', 'D4', '=D3', 'This is still the cost of debt AFTER tax. The question asks for the rate before tax.', T), m2('v6-times', 'D4', `=D3*(1-${t})`, 'You took the tax off once more. The number from the WACC is already after tax, so going back means dividing.', T));
    return [...L, { alt, no: /^weights-half|^k2-plain/, names: { K1: 'Part of the WACC that comes from debt: WACC minus equity weight times cost of equity' }, lib: [...lib, ...L, m2('v6-whole', 'K1', `=${w}-${re}`, whole, 'Debt part = WACC − equity weight × cost of equity.'), m2('v6-whole-turned', 'K1', `=${re}-${w}`, whole + turned, 'Debt part = WACC − equity weight × cost of equity.'), m2('v6-half', 'D2', '=0.5', 'You put 0.5 as a weight. But debt and equity only have the same weight when the debt-equity ratio is 1. Work both weights out from the ratio: the whole firm is 1 + the ratio, equity is 1 of those parts, and debt is the ratio of those parts.', 'Equity weight = 1 ÷ (1 + ratio). Debt weight = ratio ÷ (1 + ratio).')] }];
  },
  'wacc-market': (ex, d, ref) => {
    const F = 'Total market value = bonds + ordinary shares + preference shares, all at market prices.', n = d.at(/^Preference shares/), p = d.at(/^Preference share price/);
    const nb = d.at(/^Number of bonds/), bp = d.at(/^Bond price/), lb = [
      m2('x6-no-pref', 'D5', '=D2+D3', 'The preference shares are missing. They are the third source of money, so their market value belongs in the total.', F), m2('x6-no-debt', 'D5', '=D3+D4', 'The bonds are missing. Debt is a source of money too, so its market value belongs in the total.', F), m2('x6-no-eq', 'D5', '=D2+D4', 'The ordinary shares are missing. Their market value belongs in the total.', F)];
    return [...lb, { alt: { D2: `=${nb}*${r12(pn(d.raw[bp]) * 10)}` }, names: {}, lib: lb }];
  },
  'project-hurdle': (ex, d, ref) => {
    const rf = d.at(/Risk-free/), p = d.at(/Market risk/), wacc = d.at(/WACC/), R = [2, 3, 4, 5], S = Object.keys(ref.cells).filter((c) => /^[EF]/.test(c) && +c.slice(1) > 5), sE = S.find((c) => c[0] === 'E'), sF = S.find((c) => c[0] === 'F'), FE = 'Count every project whose expected return is higher than its own required return.', FF = 'Count every project whose expected return is higher than the WACC of the firm.';
    const col = (c, s, f) => ({ ...Object.fromEntries(R.map((r) => [c + r, `=IF(${f(r)},1,0)`])), [s]: `=SUM(${c}2:${c}5)` }), T = [], cnt = (f) => '=' + R.map((r) => `IF(${f(r)},1,0)`).join('+');
    const rev = 'You compared the wrong way round. Now you count the projects whose required return is HIGHER than the expected return. Those are the projects to say no to.';
    const revF = 'You compared the wrong way round. Now you count the projects that earn LESS than the WACC. Those are the projects to say no to.';
    T.push(m2('h6-rev', sE, col('E', sE, (r) => `D${r}>C${r}`), rev, FE), m2('h6-rev-f', sF, col('F', sF, (r) => `${wacc}>C${r}`), revF, FF));
    T.push(m2('h6-req-f', sF, cnt((r) => `D${r}<${wacc}`), 'You compared the REQUIRED return of each project with the WACC. That does not say how much a project earns. With this rule the firm compares the EXPECTED return with its WACC.', FF), m2('h6-req-f2', sF, cnt((r) => `D${r}>${wacc}`), 'You compared the REQUIRED return of each project with the WACC. That does not say how much a project earns. With this rule the firm compares the EXPECTED return with its WACC.', FF), m2('h6-all', sF, '=4', 'You counted all four projects. A project only counts when its expected return is higher than the WACC of the firm.', FF), m2('h6-all-e', sE, '=4', 'You counted all four projects. A project only counts when its expected return is higher than its own required return. (COUNT counts every number, also the zeros. To count only the ones you need SUM.)', FE));
    R.forEach((q, i) => { const w = ['W', 'X', 'Y', 'Z'][i], x = `You compared all four expected returns with the required return of project ${w}. Each project has its own risk, so each one must be compared with its OWN required return.`; T.push(m2('h6-one-' + w, sE, cnt((r) => `C${r}>D${q}`), x, 'Compare each row on its own: expected return > required return. Then count the projects that pass.')); });
    const sm = m2('h6-gaps', sE, { ...Object.fromEntries(R.map((r) => ['E' + r, `=C${r}-D${r}`])), [sE]: '=SUM(E2:E5)' }, 'You added up the differences between the expected and the required return. The question asks HOW MANY projects pass, so you must count the positive differences and not add them.', FE);
    const gap = { alt: { ...Object.fromEntries(R.map((r) => ['H' + r, `=C${r}-D${r}`])), [sE]: cnt((r) => `H${r}>0`) }, names: Object.fromEntries(R.map((r, i) => ['H' + r, `Expected return minus required return, project ${['W', 'X', 'Y', 'Z'][i]}`])), lib: [m2('h6-gaps-s', sE, '=SUM(H2:H5)', 'You added up the differences between the expected and the required return. The question asks HOW MANY projects pass, so you must count the positive differences and not add them.', 'Count the positive differences: =COUNTIF(range,">0").'), m2('h6-gaps-n', sE, cnt((r) => `H${r}<0`), 'You counted the NEGATIVE differences. A negative difference means that the project earns less than it must earn. Count the positive ones.', FE), ...R.map((r) => m2('h6-turn-' + r, 'H' + r, `=D${r}-C${r}`, 'You subtracted the wrong way round. A good project earns MORE than it must earn, so take the expected return minus the required return.', 'Expected return − required return.'))] };
    return [...T, sm, gap];
  },
  'risk-adjusted': (ex, d) => {
    const de = d.at(/Debt-equity/), re = d.at(/Cost of equity/), rd = d.at(/After-tax cost of debt/), v = pn(d.raw[de]), a = 1 / (1 + v), L = [], F = 'WACC = equity weight × cost of equity + debt weight × after-tax cost of debt.', y = 'You swapped the two weights. The cost of equity got the debt weight, and the cost of debt got the equity weight. Equity is 1 of the 1 + ratio parts. Debt is the ratio of those parts.';
    [2, 3, 4, 5].forEach((k) => { const r = (x) => +x.toFixed(k); if (Math.abs(r(a) - a) > 1e-9) { L.push(m2('z6-swap-' + k, 'D3', `=${r(1 - a)}*${re}+${r(a)}*${rd}`, y + ' Your weights are also typed and rounded. Let Excel work them out.', F)); } });
    L.push(m2('z6-ratio', 'D3', `=(1-${de})*${re}+${de}*${rd}`, 'You used the debt-equity ratio as if it were the debt weight. The ratio compares debt with EQUITY, not with the whole firm. The whole firm is 1 + the ratio.', F));
    return L;
  },
  'flotation': (ex, d) => {
    const de = d.at(/Debt-equity/), fs = d.at(/Issue cost, shares/), fb = d.at(/Issue cost, bonds/), v = pn(d.raw[de]), tx = 'You used the debt-equity ratio as the weight of debt and the rest as the weight of equity. The ratio compares debt with EQUITY, not with the whole firm. The whole firm is 1 + the ratio.', F = 'Equity weight = 1 ÷ (1 + ratio); debt weight = ratio ÷ (1 + ratio).';
    if (!(v < 1)) return [];
    return [{ alt: { D1: `=1/(1+${de})`, D2: `=${de}/(1+${de})` }, names: {}, lib: [m2('f6-ratio', 'D1', { D1: `=${r12(1 - v)}`, D2: `=${r12(2 * v)}/2` }, tx, F), m2('f6-ratio-c', 'D1', { D1: `=1-${de}`, D2: `=${de}` }, tx, F), m2('f6-ratio-t', 'D1', { D1: `=${r12(1 - v)}`, D2: `=${de}` }, tx, F)] }];
  },
};
// ---- round 7 ----
const SEVEN = {
  'project-hurdle': (ex, d, ref) => {
    const wacc = d.at(/WACC/), R = [2, 3, 4, 5], S = Object.keys(ref.cells).filter((c) => /^[EF]/.test(c) && +c.slice(1) > 5), sE = S.find((c) => c[0] === 'E'), sF = S.find((c) => c[0] === 'F'), FF = 'Count every project whose expected return is higher than the WACC of the firm.', FE = 'Count every project whose expected return is higher than its own required return.';
    const col = (c, s, f) => ({ ...Object.fromEntries(R.map((r) => [c + r, '=' + f(r)])), [s]: `=SUM(${c}2:${c}5)` }), M = new SheetModel({ ...d.raw, ...ref.cells }), nE = M.value(sE), nF = M.value(sF), dif = Math.abs(nF - nE), L = [];
    if (nE < 4) L.push(m2('j7-all-e', sE, '=4', 'You counted all four projects. A project only counts when its expected return is higher than its own required return. (COUNT counts every number, also the zeros. To count only the ones you need SUM.)', FE));
    if (nF < 2 || R.filter((r) => M.value('E' + r) === 1 && M.value('F' + r) === 1).length !== 1) L.push(m2('j7-both', sF, col('F', sF, (r) => `IF(C${r}>${wacc},E${r},0)`), 'You counted only the projects that pass BOTH tests: the one with the WACC and the one with the own required return. But this question asks what happens when the firm uses its WACC for all projects. Then only the test with the WACC counts, so a project that passes it always gets a 1.', 'Give every project a 1 when its expected return is higher than the WACC, else 0. Do not look at the first test.'));
    L.push(m2('j7-both-e', sE, col('E', sE, (r) => `IF(C${r}>D${r},IF(C${r}>${wacc},1,0),0)`), 'You counted only the projects that pass BOTH tests: the one with their own required return and the one with the WACC. This question judges each project by its own risk, so the WACC does not count here.', FE));
    L.push(m2('j7-either', sF, col('F', sF, (r) => `IF(C${r}>${wacc},1,E${r})`), 'You also counted projects that pass only the first test (their own required return). When the firm uses its WACC for all projects, only the test with the WACC counts.', FF));
    // a count of 4 is also the number of projects above the risk-free rate, and the difference can be the number of projects with a low beta: these texts are true for both
    if (R.length === 4 && R.every((r) => pn(d.raw['C' + r]) > pn(d.raw[d.at(/Risk-free rate/)]))) L.push({ patch: 'c5-rf', why: 'Your count says that all projects pass. Every project does earn more than the risk-free rate, but that is not enough. A project with risk must earn more than that: the required return of its own beta.', fix: FE });
    if (dif && R.filter((r) => pn(d.raw['B' + r]) < 1).length === dif) L.push({ patch: 'c5-f-beta', why: 'With the WACC rule only one thing counts: is the expected return of the project higher than the WACC of the firm? The beta of a project and the result of the first test do not matter here.', fix: FF });
    // the difference between the two counts can be the same number as another wrong count: then the text must be true for both
    if (dif && dif !== nF) ['h6-rev-f', 'c5-difference'].forEach((id) => { if (4 - nF === dif) L.push({ patch: id, why: 'This is not how many projects the firm accepts with its WACC. It is the number of projects that the WACC rule says NO to, and here it is also the difference between the two counts. The question asks for the whole number of projects that earn more than the WACC.', fix: FF }); });
    // the same number as the difference between the two counts: that text comes first (a formula with the tests in it is told apart by its form)
    const both = R.filter((r) => pn(d.raw['C' + r]) > pn(d.raw[wacc]) && M.value('E' + r) === 1).length;
    if (dif && dif !== nF && both === dif) L.unshift(m2('j7-difference', sF, `=${dif}`, 'This is not the whole number of projects that the firm accepts with its WACC. It is the difference between the two counts. The question asks for ALL projects that earn more than the WACC. The result of the first test does not matter here.', FF));
    return L;
  },
  'wacc-solve': (ex, d) => { const de = d.at(/Debt-equity/), w = d.at(/WACC/), t = d.at(/Tax rate/), v = pn(d.raw[de]), kd = d.has(/Cost of equity/), L = [], RW = 'You used the debt-equity ratio as if it were the debt weight, and 1 − the ratio as the equity weight. But the ratio compares debt with EQUITY, not with the whole firm. The whole firm is 1 + the ratio, so both weights are wrong.', FW = 'Equity weight = 1 ÷ (1 + ratio). Debt weight = ratio ÷ (1 + ratio).';
    if (kd && v !== 1) { const re = d.at(/Cost of equity/); [[`(1-${de})`, de], [String(r12(1 - v)), String(r12(2 * v)) + '/2']].forEach(([e, b], i) => { const p = `(${w}-${e}*${re})/(${b})`; L.push(m2('j7-in-k' + i, 'D3', '=' + p, RW, FW), m2('j7-in' + i, 'D4', `=${p}/(1-${t})`, RW, FW), m2('j7-in-notax' + i, 'D4', `=${p}`, 'There are two mistakes here. One: ' + RW[0].toLowerCase() + RW.slice(1) + ' Two: the last step is missing. This is the cost of debt AFTER tax, so divide by (1 − tax rate).', FW)); });
      L.push(m2('j7-tax-equity', 'D4', `=(${w}-D1*${re}*(1-${t}))/D2`, 'You put (1 − tax rate) at the cost of equity. But only the interest on debt saves tax. The money for the shareholders does not. So use the whole cost of equity, and divide the cost of debt by (1 − tax rate) at the end.', 'Cost of debt before tax = (WACC − equity weight × cost of equity) ÷ debt weight ÷ (1 − tax rate).')); }
    return [...L, m2('j7-ratio', 'D1', { D1: `=1-${de}`, D2: `=${de}` }, 'You used the debt-equity ratio as if it were the debt weight, and 1 − the ratio as the equity weight. But the ratio compares debt with EQUITY, not with the whole firm. The whole firm is 1 + the ratio, so both weights must be worked out again.', 'Equity weight = 1 ÷ (1 + ratio). Debt weight = ratio ÷ (1 + ratio).')]; },
};
Object.keys(SEVEN).forEach((id) => { const f = SIX[id]; SIX[id] = (ex, d, ref) => [...SEVEN[id](ex, d, ref), ...(f ? f(ex, d, ref) : [])]; });
// round 8: these come before the entries of round 7
const EIGHT = {
  'wacc': (ex, d) => {
    const re = d.at(/Required return/), rd = d.at(/Borrowing rate/), t = d.at(/Tax rate/), v = d.has(/Debt-equity ratio/) ? 1 / (1 + pn(d.raw[d.at(/Debt-equity ratio/)])) : d.has(/Debt share/) ? 1 - pn(d.raw[d.at(/Debt share/)]) : pn(d.raw[d.at(/Equity \(market/)]) / (pn(d.raw[d.at(/Equity \(market/)]) + pn(d.raw[d.at(/Debt \(market/)]));
    const F = 'WACC = equity weight × cost of equity + debt weight × borrowing rate × (1 − tax rate).', own = Array.from({ length: 19 }, (_, i) => r12((i + 1) / 20)).filter((x) => [v, 1 - v, 0.5].every((y) => Math.abs(x - y) > 0.004));
    const we = 'The weight in front of the cost of equity is typed in, and it is not the equity weight of this firm. ', wd = 'The weight in front of the cost of debt is typed in, and it is not the debt weight of this firm. ', E = 'Use the cell with the equity weight instead of a typed number.', D = 'Use the cell with the debt weight instead of a typed number.', why = 'The weights follow from the numbers in the question, and together they are 100%.';
    const typ = (b) => own.flatMap((x) => [m2('v8-we-' + x, 'D3', `=${x}*${re}+D2*${b}`, we + why, E), ...(Math.abs(x * (1 - pn(d.raw[t])) - (1 - v) * pn(d.raw[t])) < 1e-9 ? [] : [m2('v8-wd-' + x, 'D3', `=D1*${re}+${x}*${b}`, wd + why, D)])]);
    const S = 'Cost of debt after tax = borrowing rate × (1 − tax rate).';
    return [{ alt: { H1: `=${rd}*(1-${t})`, D3: `=D1*${re}+D2*H1` }, names: { H1: 'After-tax cost of debt: the borrowing rate times (1 minus the tax rate)' }, lib: [...typ('H1'),
      m2('v8-points', 'H1', `=${rd}-${t}`, 'You took the whole tax rate off the interest rate, as if both were points of interest. But the tax rate is a part OF the interest: the firm saves interest rate × tax rate. So multiply, do not subtract.', S), m2('v8-points-turned', 'H1', `=${t}-${rd}`, 'You subtracted the interest rate from the tax rate. The tax rate is a part OF the interest: the firm saves interest rate × tax rate. So multiply the interest rate by what is left after tax.', S),
      m2('v8-saving', 'H1', `=${rd}*${t}`, 'This is only the tax that the firm saves on the interest. What the debt still costs is the other part: interest rate × (1 − tax rate).', S), m2('v8-divided', 'H1', `=${rd}/(1-${t})`, 'You divided by (1 − tax rate). That makes the debt more expensive. Interest lowers the tax bill, so the debt gets cheaper: multiply.', S), m2('v8-over-t', 'H1', `=${rd}/${t}`, 'You divided the interest rate by the tax rate. The firm pays the interest and saves a part of it in tax, so multiply by the part that is left: 1 − tax rate.', S)] }, ...typ(`${rd}*(1-${t})`)];
  },
  'cost-of-equity': (ex, d) => {
    const P = d.at(/Share price/), D0 = d.at(/Latest dividend/), g = d.at(/Dividend growth/), G = 'Dividend yield = next dividend ÷ share price of today. Then add the growth.';
    const w = 'Your division is upside down: you divided the share price by the dividend. The model asks which part of the price you get back as a dividend each year, so the dividend stands on top and the price below.', y = ' Dividing by 100 does not repair that.', z = ' The dividend also has to grow one year first: next dividend = latest dividend × (1 + growth).';
    return [m2('v8-up', 'D2', `=${P}/D1+${g}`, w, G), m2('v8-up-100', 'D2', `=${P}/D1/100+${g}`, w + y, G), m2('v8-up-0', 'D2', `=${P}/${D0}+${g}`, w + z, G), m2('v8-up-0-100', 'D2', `=${P}/${D0}/100+${g}`, w + y + z, G),
      { alt: { H1: `=D1/${P}`, D2: `=H1+${g}` }, names: { H1: 'Dividend yield: next year\'s dividend divided by the share price of today' }, lib: [m2('v8-y-up', 'H1', `=${P}/D1`, w, 'Dividend yield = next dividend ÷ share price of today.'), m2('v8-y-up-100', 'H1', `=${P}/D1/100`, w + y, 'Dividend yield = next dividend ÷ share price of today.'), m2('v8-y-old', 'H1', `=${D0}/${P}`, 'You used the LATEST dividend. It is already paid. The buyer of the share gets the next one, and it is one year of growth higher.', 'Dividend yield = latest dividend × (1 + growth) ÷ share price.'),
        m2('v8-y-gross', 'D2', `=H1*(1+${g})`, 'You multiplied by (1 + growth). In this model the growth is ADDED to the dividend yield.', 'Cost of equity = dividend yield + growth.'), m2('v8-y-only', 'D2', '=H1', 'This is only the dividend yield. The owners also gain because the dividend, and with it the share price, grows each year. The growth is missing.', 'Cost of equity = dividend yield + growth.'), m2('v8-y-minus', 'D2', `=H1-${g}`, 'You took the growth off. Growth is an extra gain for the owners, so it is added.', 'Cost of equity = dividend yield + growth.')] }];
  },
  'cost-of-debt': (ex, d) => {
    const c = d.at(/^Coupon rate$/), q = d.at(/^Bond price/), f = d.at(/^Face value$/), p = String(d.raw[q]).trim(), n = parseFloat(p);
    if (n === 100) return [];
    const w = 'You divided the yearly coupon by the bond price. That is only the interest for one year, compared with the price. A buyer also gets the face value back at the end, and that is not the price they pay today. RATE counts this difference too.', F = 'Half-year yield with RATE (half-year coupons, price of today, face value at the end), then times 2.';
    return [`${c}*${f}/(${f}*${n}%)`, `${c}*${f}/(${f}*${r12(n / 100)})`, `${c}/${n}%`, `${c}/(${q}/100)`, `(${c}*${f}/2)/(${q}/100*${f})*2`].map((x, i) => m2('v8-cy-' + i, 'D4', '=' + x, w, F));
  },
  'wacc-solve': (ex, d) => {
    const w = d.at(/WACC/), de = d.at(/Debt-equity/), t = d.at(/Tax rate/), W = pn(d.raw[w]), kd = d.has(/Cost of equity/), near = [Math.floor(W * 100) / 100, Math.ceil(W * 100) / 100].filter((x) => Math.abs(x - W) > 1e-9), nr = 'The WACC in this formula is a rounded number that you typed. A small difference here grows, because the next step works with it again.', N = 'Use the cell with the WACC.';
    if (kd) { const re = d.at(/Cost of equity/), B = 'After-tax cost of debt = WACC − (cost of equity − WACC) ÷ debt-equity ratio.';
      return [{ no: /^(weights-swapped|weights-not-converted)$/, alt: { H1: `=${re}-${w}`, D3: `=${w}-H1/${de}` }, names: { H1: 'How much more the equity costs than the average: cost of equity minus WACC', D3: 'After-tax cost of debt: the WACC minus that gap divided by the debt-equity ratio' }, lib: [...near.map((x) => m2('v8-gap-' + x, 'H1', `=${re}-${x}`, nr, N)), m2('v8-gap-times', 'D3', `=${w}-H1*${de}`, 'You multiplied the gap by the debt-equity ratio. With this method you go from the WACC down to the cost of debt, so the gap is divided by the ratio.', B), m2('v8-gap-plus', 'D3', `=${w}+H1/${de}`, 'You added the gap. Debt costs less than the average, so take it off the WACC.', B), m2('v8-gap-re', 'D3', `=${re}-H1/${de}`, 'You started from the cost of equity. This gap is measured from the WACC, so start from the WACC.', B)] }]; }
    const q8 = +d.raw[de], k8 = d.has(/After-tax cost of debt/) ? d.at(/After-tax cost of debt/) : '', top8 = q8 > 0 && q8 < 1 && k8 ? [m2('v8-ratio-typed', 'D4', `=(${w}-${q8}*${k8})/${r12(1 - q8)}`, 'You used the debt-equity ratio itself as the weight of the debt. But the ratio compares the debt with the EQUITY, not with the whole firm.', 'Debt weight = ratio ÷ (1 + ratio). Equity weight = 1 ÷ (1 + ratio).')] : [];
    const R = 'Cost of equity = WACC + debt-equity ratio × (WACC − after-tax cost of debt).', kd0 = 'You started from the cost of debt. The gap (WACC − cost of debt) times the debt-equity ratio says how much MORE than the WACC the shareholders want. So it must be added to the WACC.';
    return [...top8, { no: /^(weights-swapped|weights-not-converted)$/, alt: { H1: `=${w}-D3`, D4: `=${w}+${de}*H1` }, names: { H1: 'How much less the debt costs than the average: WACC minus after-tax cost of debt', D4: 'Cost of equity: the WACC plus the debt-equity ratio times that gap' }, lib: [...near.map((x) => m2('v8-gap-' + x, 'H1', `=${x}-D3`, nr, N)), m2('v8-gap-kd', 'D4', `=D3+${de}*H1`, kd0, R), m2('v8-gap-only', 'D4', `=${de}*H1`, 'This is only the extra above the WACC. Add the WACC itself.', R), m2('v8-gap-1', 'D4', `=${w}+H1`, 'You left the debt-equity ratio out. The gap must be multiplied by the ratio first.', R), m2('v8-gap-w', 'D4', `=${w}+D2*H1`, 'You multiplied the gap by the debt WEIGHT. This method needs the debt-equity ratio.', R), m2('v8-gap-div', 'D4', `=${w}+H1/${de}`, 'You divided the gap by the debt-equity ratio. The more debt there is for each 1 of equity, the more the shareholders want, so multiply.', R), m2('v8-gap-minus', 'D4', `=${w}-${de}*H1`, 'You took the gap off the WACC. Shareholders carry more risk than the bank, so they want MORE than the average: add it.', R), m2('v8-gap-turned', 'H1', `=D3-${w}`, 'You subtracted the wrong way round. The debt costs less than the WACC, so take the WACC minus the cost of debt.', 'Gap = WACC − after-tax cost of debt.')] }];
  },
  'risk-adjusted': (ex, d) => {
    const q = +d.raw[d.at(/Debt-equity/)], re = d.at(/^Cost of equity/), kd = d.at(/After-tax cost of debt/), w = 'You used the debt-equity ratio itself as the weight of the debt. But the ratio compares the debt with the EQUITY, not with the whole firm.', F = 'Equity weight = 1 ÷ (1 + ratio). Debt weight = ratio ÷ (1 + ratio).';
    return q > 0 && q < 1 ? [m2('v8-ratio-typed', 'D3', `=${r12(1 - q)}*${re}+${q}*${kd}`, w, F)] : [];
  },
  'project-hurdle': (ex, d, ref) => {
    const wacc = d.at(/WACC/), R = [2, 3, 4, 5], S = Object.keys(ref.cells).filter((c) => /^[EF]/.test(c) && +c.slice(1) > 5), sE = S.find((c) => c[0] === 'E'), sF = S.find((c) => c[0] === 'F'), M = new SheetModel({ ...d.raw, ...ref.cells }), nE = M.value(sE), nF = M.value(sF), both = R.filter((r) => M.value('E' + r) === 1 && M.value('F' + r) === 1).length, L = [];
    const F = 'Count EVERY project whose expected return is higher than the WACC of the firm.', one = 'Your count is 1, but more than one project passes. The question does not look for the one best project. When the firm uses its WACC, it accepts EVERY project that is expected to earn more than the WACC. The result of the first test does not matter here.';
    const top = nF > 1 ? [m2('v8-one', sF, `=COUNT(MAX(C2:C5))`, one, F), both === 1 && m2('v8-both', sF, '=' + R.map((r) => `IF(C${r}>${wacc},E${r},0)`).join('+'), 'You counted only the projects that pass BOTH tests: the one with the WACC and the one with the own required return. But this question asks what happens when the firm uses its WACC for all projects. Then only the test with the WACC counts, so a project that passes it always gets a 1.', F)].filter(Boolean) : [];
    if (nE > 1) L.push(m2('v8-one-e', sE, `=COUNT(MAX(C2:C5))`, 'Your count is 1, but more than one project passes. The question does not look for the one best project. Accept EVERY project that is expected to earn more than its own required return.', 'Count every project whose expected return is higher than its own required return.'));
    const rf = d.at(/Risk-free/), pr = d.at(/premium/), C = 'Required return = risk-free rate + beta of the project × market risk premium.';
    [2, 5].forEach((r) => L.push(m2('v8-from-wacc-' + r, 'D' + r, `=${wacc}+B${r}*${pr}`, 'You started from the WACC of the firm. The CAPM starts from the risk-free rate and adds the pay for the risk of this project. The WACC already contains pay for risk, so risk is counted twice.', C)));
    L.push(m2('v8-prem-rf-5', 'D5', `=${rf}+B5*(${pr}-${rf})`, 'You took the risk-free rate off the market risk premium. The premium already is what the market earns ABOVE the risk-free rate, so use it as it is.', C));
    return [...L.filter(Boolean), { alt: { [sF]: `=COUNTIF(C2:C5,">"&${wacc})` }, names: {}, lib: top }];
  },
};
Object.keys(EIGHT).forEach((id) => { const f = SIX[id]; SIX[id] = (ex, d, ref) => [...EIGHT[id](ex, d, ref), ...(f ? f(ex, d, ref) : [])]; });
Object.keys(SIX).forEach((id) => { const f = FIVE[id]; FIVE[id] = (ex, d, ref) => [...SIX[id](ex, d, ref), ...(f ? f(ex, d, ref) : [])]; });
// round 5: these mistakes come first in the list. { patch: id, why, fix } gives an older entry a better text
const withFive = (id, ex, d, ref, own0) => { const l = (FIVE[id] ? FIVE[id](ex, d, ref) : []).filter(Boolean), P = l.filter((e) => e.patch); return { own: [...l.filter((e) => !e.patch && !e.alt), ...own0], alts: l.filter((e) => e.alt), txt: (e) => { const p = P.find((q) => q.patch === e.id); return p ? { ...e, why: p.why, fix: p.fix } : e; } }; };
const r12 = (x) => +x.toPrecision(12);
const extend = (id, f) => (ex, d, ref) => {
  const five = withFive(id, ex, d, ref, f(ex, d, ref) || []), own0 = five.own, more = MORE[id] ? MORE[id](ex, d, ref) : [], ids = new Set();
  const L = [...own0, ...more, ...(MORE2[id] ? MORE2[id](ex, d, ref) : [])].filter((e) => e.alt || (!/^(rate|kd)-price-positive$/.test(e.id) && !ids.has(e.id) && ids.add(e.id))).concat(five.alts).map((e) => (e.alt ? e : five.txt(e))), own = L.filter((e) => !e.alt), alts = L.filter((e) => e.alt), skip = NOPAIR[id];
  const lt = later(own, ref.cells, skip);
  const ty = typed([...own, ...lt], ref.cells, d.raw, skip);
  // the first layout is the model itself: it holds the mistakes made here, so that they do not mix with the other layouts;
  // the second one is the model with all numbers typed in
  // the last of the three is the model with the later steps first: one wrong number can belong to two steps, and then the later step gets its turn
  const all0 = [...own, ...lt, ...pairs(own.filter((e) => (!e.solo || e.pair) && !(RARE[id] && RARE[id].test(e.id))), ref.cells, skip, d.raw), ...ty.mixed], back = Object.fromEntries(Object.entries(ref.cells).reverse());
  // (the list outside the layouts stays empty: it would be added to every layout, also to the typed one, where it does not fit)
  return [{ alt: { ...ref.cells }, names: {}, lib: all0 },
    ...(ty.all ? [{ alt: ty.all, names: {}, lib: ty.full }] : []), { alt: back, names: {}, lib: all0 },
    ...(ty.all ? [{ alt: Object.fromEntries(Object.entries(ty.all).reverse()), names: {}, lib: ty.full }] : []),
    ...alts.map((a) => { const cells = { ...a.alt }, al = a.lib || []; Object.keys(ref.cells).forEach((c) => { if (cells[c] === undefined) cells[c] = ref.cells[c]; });
      // here a cell can stand before the one it follows in the model: a mistake written with a later cell does not fit then
      const fit = own.filter((e) => { if (a.no && a.no.test(e.id)) return false; const o = over1(e), w = { ...cells, ...o }; return !upsOf(w, e.step).has(e.step); });
      return { ...a, lib: [...al, ...fit, ...later([...al, ...fit], cells, skip), ...pairs([...al, ...fit.filter((e) => !e.solo || e.pair)], cells, skip, d.raw, new Set(al.map((e) => e.id)))] }; })];
};
// ---- round 9: these come first ----
const NINE_IN = (nine, all) => Object.fromEntries(Object.entries(all).map(([id, f]) => [id, !nine[id] ? f : (ex, d, ref) => { const L = f(ex, d, ref); let N = []; try { N = nine[id](ex, d, ref, L).filter(Boolean); } catch (x) { if (globalThis.__XP_STRICT) throw x; N = []; } return [...N, ...L]; }]));
const LAST = Object.fromEntries(Object.entries(LIB).map(([id, f]) => [id, extend(id, f)]));
const NINE = {
  // 1 minus the ratio of the two values
  'wacc': (ex, d) => {
    if (!d.has(/^Equity \(market/)) return []; const E = d.at(/^Equity \(market/), D = d.at(/^Debt \(market/), F = (a) => `${a} weight = ${a.toLowerCase()} ÷ (equity + debt).`;
    const w = (a, b) => `You divided ${a} by ${b} and took this off 1. But a weight is a part of the WHOLE firm, so you must divide by equity PLUS debt, and not by ${b} alone.`;
    return [m2('n9-1de', 'D1', `=1-${D}/${E}`, w('debt', 'equity'), F('Equity')), m2('n9-1ed', 'D1', `=1-${E}/${D}`, w('equity', 'debt'), F('Equity')), m2('n9-2ed', 'D2', `=1-${E}/${D}`, w('equity', 'debt'), F('Debt')), m2('n9-2de', 'D2', `=1-${D}/${E}`, w('debt', 'equity'), F('Debt'))];
  },
  // years x bond price can be 1,000 too: then the app writes these two cells for the face value. So the right formula is given here, without the 1,000
  'wacc-market': (ex, d) => {
    const n = d.at(/^Number of bonds/), y = d.at(/^Years to maturity/), q = d.at(/^Bond price/); if (parseFloat(d.raw[y]) * parseFloat(d.raw[q]) !== 1000) return [];
    const F = 'One percent of the face value of 1,000 is 10. So the value of the bonds = number of bonds × price in percent × 10.', raw = `=${n}*${q}*10`;
    return [{ ...m2('n9-money', 'D2', `=${n}*${q}`, 'You read the bond price as money. It is a percentage of the face value of 1,000, so one bond is worth much more than that number.', F), raw }, { ...m2('n9-face', 'D2', `=${n}*1000*${q}`, 'You used the price number without dividing by 100. It is a percentage of the face value, so the bonds came out 100 times too big.', F), raw }];
  },
  'project-hurdle': (ex, d, ref) => {
    const S = Object.keys(ref.cells).filter((c) => /^[EF]/.test(c) && +c.slice(1) > 5), sE = S.find((c) => c[0] === 'E'), sF = S.find((c) => c[0] === 'F'), M = new SheetModel({ ...d.raw, ...ref.cells }), nE = M.value(sE), nF = M.value(sF);
    if (nE === nF) return [];
    return [m2('n9-copy', sF, `=${sE}`, 'You gave the result of the first test again. There each project was compared with its OWN required return. Now the firm uses one number for all projects: its WACC. So every project must be tested once more, against the WACC.', 'Count every project whose expected return is higher than the WACC of the firm.')];
  },
};
// ==== round 11 (see last.js) ====
const ELEVEN = {
  'cost-of-debt': (ex, d, ref) => { const c = d.at(/^Coupon rate/), p = d.at(/^Bond price/), f = d.at(/^Face value/); return String(ref.cells.D2) !== `=${p}/100*${f}` ? [] : [e11('price-plus-coupon', 'D2', `=${p}/100*${f}+${c}*${f}/2`, 'You added a coupon to the price. The price is what an investor pays for the bond today. The coupons come later, and RATE already gets them as its own part (the payment).', 'Bond price in money = price in % / 100 × face value.')]; },
  'wacc': (ex, d, ref) => {
    if (!d.has(/^Debt share/)) return [];
    const b = d.at(/^Debt share/), F = 'Debt weight = the debt share from the question, as it is.';
    return [e11('wd-of-equity', 'D2', `=${b}*(1-${b})`, 'You multiplied the debt share by the equity weight. But the debt share is not a part of the equity. It already is the part of ALL the financing that comes from debt, so it is the debt weight itself.', F), e11('we-of-debt', 'D1', `=(1-${b})*${b}`, 'You multiplied the two shares. The equity weight is simply what is left after the debt: 1 minus the debt share.', 'Equity weight = 1 − debt share.')];
  },
  'project-hurdle': (ex, d, ref) => [
    e11('both-tests-added', ref.answers[3], `=${ref.answers[2]}+${String(ref.cells[ref.answers[3]]).slice(1)}`, 'You added the result of the first test to the result of the second one, so some projects count twice. The question asks only how many projects pass the test against the WACC.', 'Count only the projects with an expected return above the WACC.'),
    // the number of the first test again: copied, or every project tested against the WACC and its own rate together
    { sub: ['You gave the result of the first test again. There each project was compared with its OWN required return. Now the firm uses one number for all projects: its WACC. So every project must be tested once more, against the WACC.', 'This is the same number as in the first test, where every project had to beat its OWN required return. Now the firm uses only ONE number for all projects: its WACC. The own required returns do not count any more. So test every project once more, against the WACC alone. If you have a column for this test, its formulas must compare with the WACC and with nothing else. A formula like MAX(own required return, WACC) still uses the own required return.'] },
  ],
  'wacc-solve': (ex, d, ref) => {
    const W = d.at(/^WACC/), q = d.at(/^Debt-equity ratio/), t = d.at(/^Tax rate/);
    if (d.has(/^Cost of equity/)) {
      const Re = d.at(/^Cost of equity/), F = 'After-tax cost of debt = (WACC − equity weight × cost of equity) / debt weight. Then divide by (1 − tax rate).', A = ref.answers[0];
      // everything in one cell: the new formula then has the same order as the text (equity part off, divide by the debt weight, divide by 1 − tax)
      const we = `1/(1+${q})`, wd = `(${q}/(1+${q}))`, top = `(${W}-${we}*${Re})`, full = `=${top}/${wd}/(1-${t})`, cell = (i, f, w) => e11(`cell-${i}`, A, `=${f}`, w, F, { raw: full });
      const single = { alt: { D3: `=${top}/${wd}`, [A]: `=(D3)/(1-${t})` }, names: { D3: 'After-tax cost of debt: (WACC minus equity weight times cost of equity), divided by the debt weight' }, lib: [
        cell('stop', `${top}/${wd}`, 'This is the cost of debt AFTER tax. The question asks for the cost before tax, so you still have to divide by (1 − tax rate).'), cell('by-tax', `${top}/${wd}/${t}`, 'You divided by the tax rate. The after-tax cost is the part that is LEFT, (1 − tax rate), so divide by that.'), cell('times-tax', `${top}/${wd}*(1-${t})`, 'You took the tax off once more. The cost in the WACC is already after tax. To get the cost BEFORE tax you go back, so divide by (1 − tax rate).'), cell('no-weight', `${top}/(1-${t})`, 'You did not divide by the debt weight. WACC minus the equity part is only the PART that the debt adds to the WACC, not the cost of the debt itself.')] };
      return [single, e11('kd-wacc-taxed', 'D3', `=(${W}*(1-${t})-D1*${Re})/D2`, 'You took tax off the whole WACC. The WACC is already the cost after tax. Tax only plays a part in the cost of debt.', F), e11('kd-times-tax', A, `=D3*(1-${t})`, 'You took the tax off once more. The cost in the WACC is already after tax. To get the cost BEFORE tax you go back, so divide by (1 − tax rate).', F), e11('kd-by-tax', A, `=D3/${t}`, 'You divided by the tax rate. The after-tax cost is the part that is LEFT, (1 − tax rate), so divide by that.', F), e11('kd-plus-tax', A, `=D3*(1+${t})`, 'You added the tax as a percent of the after-tax cost. But the tax is a part of the bigger number before tax. So divide by (1 − tax rate).', F), e11('kd-stop', A, '=D3', 'This is the cost of debt AFTER tax. The question asks for the cost before tax, so you still have to divide by (1 − tax rate).', F), e11('kd-part', 'D3', '=K1', 'This is only the part that the debt adds to the WACC. Divide it by the debt weight to get the cost of the debt itself.', F), e11('kd-wrong-weight', 'D3', '=K1/D1', 'You divided the debt part by the EQUITY weight. What is left after taking off the equity part belongs to the debt.', F), e11('kd-all-equity', 'K1', `=${W}-${Re}`, 'You took off the whole cost of equity. In the WACC it only counts with its weight.', 'Debt part of the WACC = WACC − equity weight × cost of equity.')];
    }
    const F = 'Cost of equity = (WACC − debt weight × after-tax cost of debt) / equity weight.', A = ref.answers[0];
    return [e11('ke-part', A, '=K1', 'This is only the part that the equity adds to the WACC. Divide it by the equity weight to get the cost of the equity itself.', F), e11('ke-wrong-weight', A, '=K1/D2', 'You divided by the DEBT weight. What is left after taking off the debt part belongs to the equity, so divide by the equity weight.', F), e11('ke-times', A, '=K1*D1', 'You multiplied by the equity weight. In the WACC the cost is multiplied by its weight, so to get the cost back you must divide.', F),
      e11('ke-whole-debt', 'K1', `=${W}-D3`, 'You took off the whole cost of debt. In the WACC it only counts with its weight.', 'Equity part of the WACC = WACC − debt weight × after-tax cost of debt.'), e11('ke-debt-added', 'K1', `=${W}+D2*D3`, 'You added the debt part. The WACC is the sum of both parts, so to find the equity part you take the debt part OFF.', 'Equity part of the WACC = WACC − debt weight × after-tax cost of debt.'), e11('ke-weights-swapped', 'K1', `=${W}-D1*D3`, 'You multiplied the cost of debt by the EQUITY weight. Each cost goes with its own weight.', 'Equity part of the WACC = WACC − debt weight × after-tax cost of debt.'),
      e11('ke-mm', A, `=${W}+(${W}-D3)`, 'You left out the debt-equity ratio. The gap between WACC and after-tax cost of debt must be multiplied by it.', F), parseFloat(d.raw[q]) !== 1 && e11('ke-ratio-as-weight', A, `=(${W}-${q}*D3)/(1-${q})`, 'You used the debt-equity ratio as if it were the debt weight. The ratio compares debt with EQUITY. The weight compares debt with the whole firm: ratio / (1 + ratio).', F)];
  },
};
// ---- round 12 ----
before(ELEVEN, {
  // the premium in a cell of its own, used for all the projects
  'project-hurdle': (ex, d, ref) => {
    const rf = d.at(/^Risk-free rate/), p = d.at(/^Market risk premium/), rows = [2, 3, 4, 5], F = 'Use the market risk premium as it is in the question.';
    return [{ alt: { ...ref.cells, H9: `=${p}`, ...Object.fromEntries(rows.map((r) => [`D${r}`, `=${rf}+B${r}*H9`])) }, names: { H9: 'Market risk premium, as it is in the question' }, lib: [
      e11('own-premium-less', 'H9', `=${p}-${rf}`, 'You took the risk-free rate off the market risk premium. But the premium is already the market return MINUS the risk-free rate. Now it is taken off twice.', F),
      e11('own-premium-plus', 'H9', `=${p}+${rf}`, 'You added the risk-free rate to the premium. That gives the return of the market. Beta must be multiplied by the premium alone.', F)] }];
  },
  'cost-of-equity': (ex, d) => (d.has(/^Latest dividend/) ? [e11('own-div-two', 'D1', `=${d.at(/^Latest dividend/)}*(1+${d.at(/^Dividend growth/)})^2`, 'You let the dividend grow for two years. The model needs the dividend of NEXT year, and that is only one year after the latest one.', 'Next dividend = latest dividend × (1 + growth), once.')] : []),
  'wacc-solve': (ex, d) => { const q = d.at(/^Debt-equity ratio/); return parseFloat(d.raw[q]) === 1 ? [] : [{ drop: /^j7-ratio$/ }, e11('own-ratio-both', 'D2', { D1: `=1-${q}`, D2: `=${q}` }, 'You used the debt-equity ratio as if it were the debt weight, and 1 − the ratio as the equity weight. But the ratio compares debt with EQUITY, not with the whole firm. The whole firm is 1 + the ratio.', 'Debt weight = ratio / (1 + ratio). Equity weight = 1 − debt weight, or 1 / (1 + ratio).')]; },
  'risk-adjusted': () => [{ sub: ['Weights must add up to 1, so divide both by (1 + ratio).', 'Weights must add up to 1, so divide both by (1 + ratio). If the two weights stand in cells of their own, the mistake is in those two cells: the equity weight is 1 / (1 + ratio) and the debt weight is ratio / (1 + ratio).'] }],
});
export default last(NINE_IN(NINE, LAST), ELEVEN);
