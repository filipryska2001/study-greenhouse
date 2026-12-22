// Typical mistakes for lecture 4 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l4.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { last, e11, two } from './last.js';
import { SheetModel } from '../sheet.js';
const base = {
  // <lib payback>
'payback': function lib(ex, d, ref) {
    const k = d.at(/Required return/), last = d.rows - 2;
    const cf = (i) => d.at(new RegExp('^Year ' + i + '$'));
    const row = (i) => parseInt(cf(i).slice(1), 10);
    const num = (c) => { const r = String(d.raw[c]); return parseFloat(r) / (/%/.test(r) ? 100 : 1); };
    const kv = num(k);
    let cum = 0, dcum = 0, ty = -1, tdy = -1;
    for (let i = 0; i <= last; i++) {
      const pc = cum, pd = dcum; cum += num(cf(i)); dcum += num(cf(i)) / (1 + kv) ** i;
      if (i >= 1 && pc < 0 && cum >= 0 && ty < 0) ty = i;
      if (i >= 1 && pd < 0 && dcum >= 0 && tdy < 0) tdy = i;
    }
    const r1 = row(1), rN = row(last), r0 = row(0);
    const Esum = `SUM(E${r1}:E${rN})`, Hsum = `SUM(H${r1}:H${rN})`;
    const L = [];
    const add = (e) => { if (ref.cells[e.step] !== undefined) L.push(e); };
    // The help columns E and H hold one number: the payback, in the year where the running total turns positive.
    // Students write that year's formula straight into one cell, so a mistake keeps the payback year of the question
    // even when the mistake (or a small change of the numbers) moves the year in which the total turns positive.
    // pinE / pinH write the help column that way: the formula in the payback year, 0 in the other years.
    const pinE = (inner) => { const o = {}; if (ty < 1) return o; for (let i = 1; i <= last; i++) o['E' + row(i)] = i === ty ? `=${inner(ty, row(ty), row(ty) - 1)}` : '=0'; return o; };
    const pinH = (inner) => { const o = {}; if (tdy < 1) return o; for (let i = 1; i <= last; i++) o['H' + row(i)] = i === tdy ? `=${inner(tdy, row(tdy), row(tdy) - 1)}` : '=0'; return o; };
    const eOK = (i, r, p) => `${i - 1}+(-D${p})/${cf(i)}`, hOK = (i, r, p) => `${i - 1}+(-G${p})/F${r}`;
    const E = (inner) => { const s = 'E' + row(ty), o = pinE(inner); return { step: s, over: o, wrong: o[s] }; };
    const H = (inner) => { const s = 'H' + row(tdy), o = pinH(inner); return { step: s, over: o, wrong: o[s] }; };
    const J2 = (w) => ({ step: 'J2', over: { ...pinE(eOK), J2: w }, wrong: w });
    const J3 = (w) => ({ step: 'J3', over: { ...pinE(eOK), ...pinH(hOK), J3: w }, wrong: w });
    // a mistake in the cash flows or running totals: the help column keeps the payback year
    const withE = (o, s) => ({ step: s, over: { ...o, ...pinE(eOK) }, wrong: o[s] });
    const withH = (o, s) => ({ step: s, over: { ...o, ...pinH(hOK) }, wrong: o[s] });
    const fx = 'Find the last year in which the running total is still negative. Payback = the number of full years up to that year + (minus that running total ÷ the cash flow of the next year).';
    const fxd = 'Do the same with the discounted numbers: discounted payback = the full years up to the last negative discounted running total + (minus that discounted running total ÷ the discounted cash flow of the next year).';
    // ---- the payback rule itself (answer cells)
    const dec = 'You turned the part of the year into months and wrote the months behind the decimal point. A year has 12 months, so 6 months is 0.5 year and not 0.6.', fde = 'Do not multiply by 12: the amount still missing divided by the cash flow of that year already is the part of the year.';
    if (ty > 0) add({ id: 'months-as-decimal', ...E((i, r, p) => `${i - 1}+(-D${p})/${cf(i)}*12/10`), why: dec, fix: fde });
    if (ty > 0) add({ id: 'months-as-cents', ...E((i, r, p) => `${i - 1}+(-D${p})/${cf(i)}*12/100`), why: dec, fix: fde });
    if (tdy > 0) add({ id: 'disc-months-as-decimal', ...H((i, r, p) => `${i - 1}+(-G${p})/F${r}*12/10`), why: dec, fix: fde });
    if (tdy > 0) add({ id: 'disc-months-as-cents', ...H((i, r, p) => `${i - 1}+(-G${p})/F${r}*12/100`), why: dec, fix: fde });
    if (ty > 0) { // every year, year 0 too, divided once: then the payback year is the one without discounting
      const o = { ['F' + r0]: `=${cf(0)}/(1+${k})` }; for (let i = 1; i <= last; i++) { o['F' + row(i)] = `=${cf(i)}/(1+${k})`; o['H' + row(i)] = i === ty ? '=' + hOK(i, row(i), row(i) - 1) : '=0'; }
      add({ id: 'disc-one-power-cost-too', step: 'F' + row(Math.min(2, last)), over: o,
        why: 'You divided every cash flow, and the cost too, by (1 + required return) only once. The cost is paid today, so it is not discounted at all. Each later cash flow needs its own year as the power.',
        fix: 'Divide the cash flow of each year by (1 + required return)^year. Year 0 is today and stays as it is.' });
    }
    add({ id: 'avg-cash-flow', ...J2(`=-${cf(0)}/AVERAGE(${cf(1)}:${cf(last)})`),
      why: 'You divided the cost by the average yearly cash flow. That shortcut only works when every year brings the same cash; here the cash flows differ, so you must add them up year by year.',
      fix: 'Build a running total (cost plus each year\'s cash flow) and see in which year it turns positive. ' + fx });
    add({ id: 'first-year-only', ...J2(`=-${cf(0)}/${cf(1)}`),
      why: 'You divided the cost by the first year\'s cash flow, as if every year brought that much. The cash flows change from year to year, so you have to follow the running total.',
      fix: 'Build a running total (cost plus each year\'s cash flow) and see in which year it turns positive. ' + fx });
    if (ty > 0) add({ id: 'payback-round-up', ...J2(`=${ty}`),
      why: 'You gave the payback in whole years (the year in which the running total turns positive). The question says the cash arrives evenly through the year, so only the part of that last year that is needed counts.',
      fix: 'Do not round and do not count the whole last year. ' + fx });
    add({ id: 'payback-months', ...J2(`=${Esum}*12`),
      why: 'You multiplied the payback by 12, so your answer is in months. The question asks for the payback in years.',
      fix: 'Leave the answer in years: take away the *12.' });
    add({ id: 'disc-avg-cash-flow', ...J3(`=-${cf(0)}/AVERAGE(F${r1}:F${rN})`),
      why: 'You divided the cost by the average discounted cash flow. The discounted cash flows are different every year, so the average does not tell you when the discounted total turns positive.',
      fix: 'Add the discounted cash flows up year by year (a discounted running total) and see in which year it turns positive. ' + fxd });
    add({ id: 'disc-nper-avg', ...J3(`=NPER(${k},AVERAGE(${cf(1)}:${cf(last)}),${cf(0)})`),
      why: 'You used NPER with the average cash flow. NPER treats the cash flows as the same amount every year (an annuity). They are not equal, so you must add up the discounted cash flows year by year.',
      fix: 'Add the discounted cash flows up year by year (a discounted running total) and see in which year it turns positive. ' + fxd });
    add({ id: 'disc-payback-grown', ...J3(`=${Esum}*(1+${k})`),
      why: 'You made the discounted payback by growing the normal payback with the required return. There is no such shortcut: you must discount each cash flow and build a running total of the discounted cash flows.',
      fix: 'Do not refer to the normal payback. ' + fxd });
    add({ id: 'disc-is-payback', ...J3(`=${Esum}`),
      why: 'Your discounted payback is the same number as the normal payback. That happens when you copy the normal payback, or when every cash flow, the cost too, is divided by the same factor. The discounted payback must use each cash flow discounted with its own year (the cost not at all), so it is longer.',
      fix: 'Do not refer to the normal payback. ' + fxd });
    if (tdy > 0) add({ id: 'disc-round-up', ...J3(`=${tdy}`),
      why: 'You gave the discounted payback in whole years (the year in which the discounted total turns positive). The cash arrives evenly through the year, so only the part of that last year that is needed counts.',
      fix: 'Do not round and do not count the whole last year. ' + fxd });
    // ---- payback: the fraction of the last year
    if (ty > 0) {
      add({ id: 'gap-over-cost', ...E((i, r, p) => `${i - 1}+(-D${p})/(-${cf(0)})`),
        why: 'You divided the amount still missing by the cost. The missing amount is earned by the cash flow of the next year, so that cash flow tells you how long it takes.',
        fix: fx });
      add({ id: 'gap-over-average', ...E((i, r, p) => `${i - 1}+(-D${p})/AVERAGE(${cf(1)}:${cf(last)})`),
        why: 'You divided the amount still missing by the average cash flow. The missing amount is earned in the next year, so use the cash flow of exactly that year.',
        fix: fx });
      add({ id: 'gap-upside-down', ...E((i, r, p) => `${i - 1}+${cf(i)}/(-D${p})`),
        why: 'You turned the fraction upside down: you divided the cash flow by the amount still missing. The part of the year is the missing amount divided by the cash flow of that year.',
        fix: fx });
      add({ id: 'shortfall-after-year', ...E((i, r, p) => `${i - 1}+(-D${r})/${cf(i)}`),
        why: 'For the amount still missing you used the running total of the year in which it turns positive. The amount still missing is the negative running total at the end of the year BEFORE that.',
        fix: fx });
      if (num(cf(ty - 1)) !== num(cf(ty)) && ty >= 2) add({ id: 'divide-by-year-before', ...E((i, r, p) => `${i - 1}+(-D${p})/${cf(i - 1)}`),
        why: 'You divided the amount still missing by the cash flow of the year before. The missing amount is earned during the next year (the year in which the total turns positive), so divide by that year\'s cash flow.',
        fix: fx });
      if (ty < last && num(cf(ty + 1)) !== num(cf(ty))) add({ id: 'divide-by-year-after', ...E((i, r, p) => `${i - 1}+(-D${p})/${cf(i + 1)}`),
        why: 'You divided the amount still missing by the cash flow of the year after payback. Divide by the cash flow of the year in which the total turns positive.',
        fix: fx });
      add({ id: 'one-year-too-many', ...E((i, r, p) => `${i}+(-D${p})/${cf(i)}`),
        why: 'You counted one full year too many. The full years are only the years before the one in which the running total turns positive; that year itself only counts with its fraction.',
        fix: fx });
      add({ id: 'fraction-from-wrong-end', ...E((i, r, p) => `${i}-(-D${p})/${cf(i)}`),
        why: 'You counted the fraction from the wrong end of the payback year: you took it away from the end of that year, or (the same number) you used the positive running total of that year as the amount still missing. The missing amount is earned at the START of that year.',
        fix: fx });
      add({ id: 'fraction-only', ...E((i, r, p) => `(-D${p})/${cf(i)}`),
        why: 'You only kept the part of the last year (amount still missing ÷ cash flow) and forgot to add the full years before it.',
        fix: 'Add the number of full years in front of the fraction. ' + fx });
      add({ id: 'minus-sign-fraction', ...E((i, r, p) => `${i - 1}+D${p}/${cf(i)}`),
        why: 'The sign of the fraction is wrong. The running total before payback is negative, so adding it makes the payback smaller; you must add minus that total (the amount still missing).',
        fix: fx });
      if (ty >= 2) add({ id: 'shortfall-year-early', ...E((i, r, p) => `${i - 1}+(-D${p - 1})/${cf(i)}`),
        why: 'You took the amount still missing one year too early (your sum of cash flows stops a year short). The missing amount is the running total at the end of the year just before payback.',
        fix: fx });
    }
    // ---- discounted payback: the fraction of the last year
    if (tdy > 0) {
      add({ id: 'disc-gap-upside-down', ...H((i, r, p) => `${i - 1}+F${r}/(-G${p})`),
        why: 'You turned the fraction upside down: you divided the discounted cash flow by the amount still missing. The part of the year is the missing amount divided by the discounted cash flow of that year.',
        fix: fxd });
      add({ id: 'disc-full-years-only', ...H((i) => `${i - 1}`),
        why: 'You stopped at the full years and did not add the part of the last year that is needed. Cash arrives evenly through the year, so add the discounted amount still missing divided by that year\'s discounted cash flow.',
        fix: fxd });
      add({ id: 'disc-fraction-only', ...H((i, r, p) => `(-G${p})/F${r}`),
        why: 'You only kept the part of the last year (discounted amount still missing ÷ discounted cash flow) and forgot to add the full years before it.',
        fix: 'Add the number of full years in front of the fraction. ' + fxd });
      add({ id: 'disc-one-year-too-many', ...H((i, r, p) => `${i}+(-G${p})/F${r}`),
        why: 'You counted one full year too many. The full years are only the years before the one in which the discounted total turns positive.',
        fix: fxd });
      add({ id: 'disc-fraction-from-wrong-end', ...H((i, r, p) => `${i}-(-G${p})/F${r}`),
        why: 'You counted the fraction from the wrong end of the payback year: you took it away from the end of that year, or (the same number) you used the positive discounted running total of that year as the amount still missing. The missing amount is earned at the START of that year.',
        fix: fxd });
      add({ id: 'disc-undiscounted-total', ...H((i, r, p) => `${i - 1}+(-D${p})/F${r}`),
        why: 'In the discounted payback you used the normal (not discounted) running total as the amount still missing. Both numbers of the fraction must be discounted: use the discounted running total.',
        fix: fxd });
      add({ id: 'disc-total-discounted-at-end', ...H((i, r, p) => `${i - 1}+(-D${p}/(1+${k})^${i - 1})/F${r}`),
        why: 'You discounted the normal running total in one go instead of discounting each cash flow. Each cash flow must be discounted with its own year before you add them up, so use the discounted running total.',
        fix: fxd });
      add({ id: 'disc-cf-not-total', ...H((i, r, p) => `${i - 1}+(-F${p})/F${r}`),
        why: 'As the amount still missing you used only the discounted cash flow of one year, not the discounted running total. The amount still missing is the cost minus ALL the discounted cash flows so far.',
        fix: 'First build the discounted running total (cost + discounted cash flows added up year by year). ' + fxd });
      add({ id: 'disc-undiscounted-cf', ...H((i, r, p) => `${i - 1}+(-G${p})/${cf(i)}`),
        why: 'You divided the discounted amount still missing by the normal cash flow. Divide by the discounted cash flow of that year, so both numbers are in today\'s money.',
        fix: fxd });
      if (tdy >= 2) add({ id: 'disc-divide-year-before', ...H((i, r, p) => `${i - 1}+(-G${p})/F${p}`),
        why: 'You divided by the discounted cash flow of the year before. The missing amount is earned during the next year (the year in which the discounted total turns positive), so divide by that year\'s discounted cash flow.',
        fix: fxd });
      if (tdy >= 2) add({ id: 'disc-one-row-up', ...H((i, r, p) => `${i - 1}+(-G${p - 1})/F${p}`),
        why: 'You took both numbers of the fraction one year too early: the discounted running total of two years before payback and the discounted cash flow of the year before. Use the last negative discounted total and the next year\'s discounted cash flow.',
        fix: fxd });
      if (tdy >= 2) add({ id: 'disc-one-row-up-sign', ...H((i, r, p) => `${i - 1}+G${p - 1}/F${p}`),
        why: 'You took both numbers of the fraction one year too early, and you added the negative running total, which makes the payback smaller. Use minus the last negative discounted total, divided by the next year\'s discounted cash flow.',
        fix: fxd });
      add({ id: 'disc-divide-running-total', ...H((i, r, p) => `${i - 1}+(-G${p})/G${r}`),
        why: 'You divided by the discounted running total instead of the discounted cash flow of the year. The missing amount is earned out of that year\'s discounted cash flow.',
        fix: fxd });
      add({ id: 'disc-plus-sign', ...H((i, r, p) => `${i - 1}+G${p}/F${r}`),
        why: 'The sign of the fraction is wrong. The discounted running total before payback is negative, so adding it makes the payback smaller; you must add minus that total (the amount still missing).',
        fix: fxd });
      add({ id: 'disc-shortfall-after-year', ...H((i, r, p) => `${i - 1}+(-G${r})/F${r}`),
        why: 'For the amount still missing you used the discounted running total of the year in which it turns positive. The amount still missing is the negative discounted total at the end of the year BEFORE that.',
        fix: fxd });
      add({ id: 'disc-divisor-exponent-short', ...H((i, r, p) => `${i - 1}+(-G${p})/(${cf(i)}/(1+${k})^${i - 1})`),
        why: 'Your fraction is one discount year off: the amount still missing is discounted one year more than the cash flow you divide by. This happens when the cash flow you divide by is discounted with the power of the year before (or multiplied by 1 + required return again), or when NPV is used with the year-0 cost inside its range, because NPV then discounts everything one year too many.',
        fix: 'Divide minus the last negative discounted running total by the discounted cash flow of the next year, both taken from your discounted columns (keep the year-0 cost out of NPV).' });
      if (tdy < last) add({ id: 'disc-divide-next-year', ...H((i, r, p) => `${i - 1}+(-G${p})/F${r + 1}`),
        why: 'You divided by the discounted cash flow of the year after payback. Divide by the discounted cash flow of the year in which the discounted total turns positive.',
        fix: fxd });
    }
    // ---- discounting (column F): the cash flows up to the payback year
    if (tdy > 0) {
      const allF = (f) => { const o = {}; for (let i = 1; i <= tdy; i++) o['F' + row(i)] = `=${f(i)}`; return o; };
      const fT = 'F' + row(tdy);
      const ov = (f, e) => add({ ...e, ...withH(allF(f), 'F' + row(Math.min(tdy, e.id === 'no-exponent' ? 3 : /simple-discount|power-on-rate/.test(e.id) ? 2 : 1))) }); // step = the first year that shows the slip
      ov((i) => `${cf(i)}*(1+${k})^${i}`, { id: 'compound-not-discount',
        why: 'You multiplied the cash flows by (1 + required return) instead of dividing. Discounting brings future cash back to today, so it makes the numbers smaller, not bigger.',
        fix: 'In every year, divide the cash flow by (1 + required return) to the power of its year.' });
      ov((i) => `${cf(i)}/(1+${k}*${i})`, { id: 'simple-discount',
        why: 'In every year you discounted with simple interest (required return times the year). Money is discounted with compound interest: (1 + required return) to the power of the year.',
        fix: 'In every year, divide the cash flow by (1 + required return)^year, not by (1 + required return × year).' });
      ov((i) => `${cf(i)}/(1+${k})`, { id: 'no-exponent',
        why: 'You divided every cash flow by (1 + required return) only once. A cash flow that comes later must be discounted once for every year: use the year as the power.',
        fix: 'In every year, divide the cash flow by (1 + required return)^year.' });
      ov((i) => `${cf(i)}/(1+${k})^${i + 1}`, { id: 'exponent-one-too-many',
        why: 'You discounted every cash flow one year too many (the power is the year + 1). A cash flow of year t is divided by (1 + required return) to the power t.',
        fix: 'In every year, use the year of the cash flow as the power.' });
      ov((i) => `${cf(i)}/(1+${k})^${i - 1}`, { id: 'exponent-one-too-few',
        why: 'You discounted every cash flow one year too little: the cash flow of year 1 is not discounted at all. The cash of year 1 comes at the end of that year, so it is one year away from today.',
        fix: 'In every year, use the year of the cash flow as the power.' });
      ov((i) => `${cf(i)}/(1+${k}^${i})`, { id: 'power-on-rate',
        why: 'You put the power on the required return only. The power belongs to the whole bracket (1 + required return).',
        fix: 'Divide by (1 + required return)^year, with the power behind the bracket.' });
      ov((i) => `${cf(i)}*(1-${k})^${i}`, { id: 'minus-rate',
        why: 'You took the required return off the cash flow as a percent for every year. Discounting is not the same as taking a percent off: it means dividing by (1 + required return).',
        fix: 'In every year, divide the cash flow by (1 + required return)^year.' });
      if (tdy >= 2) add({ ...withH(allF((i) => `${cf(i)}/(1+${k})^${tdy}`), 'F' + r1), id: 'one-power-for-all',
        why: 'You discounted all the cash flows over the same number of years. Each cash flow comes in its own year, so each one needs its own power.',
        fix: 'In every year, use the year of the cash flow as the power.' });
      ov((i) => `${cf(i)}/(1+${+(kv * 100).toFixed(6)})^${i}`, { id: 'percent-as-whole',
        why: 'You typed the required return as a whole number (for example 12 instead of 12%), so the discount factor is far too big and the discounted cash flows almost vanish.',
        fix: 'Use the rate cell, or type the rate with a % sign.' });
      add({ id: 'disc-twice', ...withH({ [fT]: `=${cf(tdy)}/(1+${k})^${tdy}/(1+${k})^${tdy}` }, fT),
        why: 'You discounted the cash flow of this year twice (you divided by the discount factor two times). Divide by (1 + required return) to the power of the year only once.',
        fix: 'Divide the cash flow once by (1 + required return)^year.' });
      for (let i = 1; i <= tdy; i++) add({ id: 'no-brackets-y' + i, ...withH({ ['F' + row(i)]: `=${cf(i)}/1+${k}^${i}` }, 'F' + row(i)),
        why: 'This cash flow is not discounted: your number is the cash flow itself. Money of a later year is worth less today, so divide it by the whole (1 + required return), with brackets, once for every year.',
        fix: 'Write the cash flow / (1 + required return)^year, with the brackets.' });
      if (tdy >= 2) add({ id: 'disc-year2-exponent-one', ...withH({ ['F' + row(2)]: `=${cf(2)}/(1+${k})^1` }, 'F' + row(2)),
        why: 'You discounted the year-2 cash flow only one year (power 1). A cash flow of year t is divided by (1 + required return) to the power t, so here the power is 2.',
        fix: 'Use the year of the cash flow as the power.' });
      add({ id: 'discount-cost', ...withH({ ['F' + r0]: `=${cf(0)}/(1+${k})` }, 'F' + r0),
        why: 'You discounted the year-0 cost too. The cost is paid today, so it is already in today\'s money and is not discounted.',
        fix: 'Keep the year-0 cost as it is (divide by nothing, or by (1 + required return)^0).' });
      // ---- discounted running total (column G)
      const gT = 'G' + row(tdy - 1);
      if (tdy >= 2) add({ id: 'disc-running-of-totals', ...withH((() => { const o = {}; for (let i = 1; i <= tdy; i++) o['G' + row(i)] = `=D${row(i)}/(1+${k})^${i}`; return o; })(), gT),
        why: 'You discounted the running total instead of each cash flow. Every cash flow must be discounted with its own year first; then add the discounted cash flows up.',
        fix: 'Discounted running total = last year\'s discounted running total + this year\'s discounted cash flow.' });
      add({ id: 'disc-cost-left-out', ...withH({ ['G' + r0]: '=0' }, 'G' + r0),
        why: 'You started the discounted running total at zero and left out the cost. It must start with the (negative) cost.',
        fix: 'Start the discounted running total with the year-0 cash flow.' });
      if (tdy >= 2) add({ id: 'disc-cf-twice', ...withH({ ['G' + row(2)]: `=G${r1}+F${row(2)}+F${r1}` }, 'G' + row(2)),
        why: 'You added a discounted cash flow a second time in the discounted running total. Each year only adds its own discounted cash flow to last year\'s total.',
        fix: 'Discounted running total = last year\'s discounted running total + this year\'s discounted cash flow.' });
    }
    // ---- running total (column D)
    if (ty > 0) {
      add({ id: 'cost-left-out', ...withE({ ['D' + r0]: '=0' }, 'D' + r0),
        why: 'You started the running total at zero and left out the cost. The running total must start with the (negative) cost of the investment.',
        fix: 'Start the running total with the year-0 cash flow.' });
      add({ id: 'cost-positive', ...withE({ ['D' + r0]: `=-${cf(0)}` }, 'D' + r0),
        why: 'You entered the cost as a positive number. The cost is cash going out, so the running total must start negative.',
        fix: 'Start the running total with the year-0 cash flow as it is (negative).' });
      add({ id: 'cost-twice', ...withE({ ['D' + r1]: `=D${r0}+${cf(1)}+${cf(0)}` }, 'D' + r1),
        why: 'You added the cost a second time in the running total. The cost is in the year-0 total already; each later year only adds its own cash flow.',
        fix: 'Running total = last year\'s running total + this year\'s cash flow.' });
      if (last >= 3 && num(cf(3)) !== num(cf(2))) add({ id: 'running-total-wrong-row', ...withE({ ['D' + row(2)]: `=D${r1}+${cf(3)}` }, 'D' + row(2)),
        why: 'In the running total of year 2 you added the cash flow of year 3. Each year must add its own cash flow, from the same row.',
        fix: 'Running total = last year\'s running total + this year\'s cash flow (same row).' });
    }
    return L;
  },
  // </lib payback>
  // <lib mirr>
'mirr': function lib(ex, d, ref) {
    const k = d.at(/^Discount rate/), re = d.at(/^Reinvestment rate/);
    const a = [], sg = [];
    for (let t = 0; d.has(new RegExp('^Year ' + t + '$')); t++) { a.push(d.at(new RegExp('^Year ' + t + '$'))); sg.push(Math.sign(Number(String(d.raw[a[t]]).replace('%', '')))); }
    const N = a.length, T = N - 1;
    const negs = [], pos = [];
    for (let t = 1; t <= T; t++) (sg[t] < 0 ? negs : pos).push(t);
    const L = [];
    const fixC0 = 'Combination MIRR = (forward amount of the positive cash flows ÷ −backward amount of the negative ones)^(1/T) − 1.';
    const FIN = { H3: 'H4', H5: 'H7', H6: 'H7' };
    const finalOf = (c) => (c[0] === 'E' ? 'H4' : (c[0] === 'F' || c[0] === 'G') ? 'H7' : FIN[c]);
    const add = (e0) => {
      let e = e0; const fin = finalOf(e0.step);
      if (fin && ref.cells[e0.step] !== undefined) { const over = { ...(e0.over || { [e0.step]: e0.wrong }) }; if (fin === 'H7' && e0.step[0] === 'F') over.H5 = ref.cells.H5; if (fin === 'H7' && e0.step[0] === 'G') over.H6 = ref.cells.H6; if (fin === 'H4' && e0.step[0] === 'E') over.H3 = ref.cells.H3; over[fin] = ref.cells[fin]; const orig = e0.over || { [e0.step]: e0.wrong }; const w0 = Object.keys(orig).find((c) => orig[c] !== ref.cells[c]); e = { ...e0, step: fin, over, wrong: w0 ? orig[w0] : orig[e0.step] }; }
      const st = e.step; if (ref.cells[st] !== undefined && (e.wrong !== undefined || e.over)) L.push(e); };
    const ovr = (id, cells, why, fix) => { const keys = Object.keys(cells); if (!keys.length) return; const step = keys[keys.length - 1]; add({ id, step, over: cells, wrong: cells[step], why, fix }); };
    const d1 = (f) => `=${a[0]}${negs.map((t) => '+' + f(t)).join('')}`;
    const fixD = 'Move each negative later cash flow back to year 0 with the discount rate: cash flow ÷ (1 + discount rate)^year, and add it to the cost.';
    if (negs.length) {
      add({ id: 'plain-irr', step: 'H2', wrong: `=IRR(${a[0]}:${a[T]})`,
        why: 'You took the normal IRR of the original cash flows. Because a later cash flow is negative, the MIRR first moves that negative cash flow back to year 0 and only then takes the IRR.',
        fix: 'Build the new cash flows (negative later ones moved to year 0) and take the IRR of those.' });
      add({ id: 'neg-not-moved', step: 'D1', wrong: `=${a[0]}`,
        why: 'You did not move the negative later cash flow to year 0, so it is lost from the discounting approach.',
        fix: fixD });
      add({ id: 'neg-not-discounted', step: 'D1', wrong: d1((t) => a[t]),
        why: 'You added the negative later cash flow to year 0 without discounting it. Money paid later is worth less today, so it must be divided by (1 + discount rate)^year.',
        fix: fixD });
      add({ id: 'neg-one-year-too-many', step: 'D1', wrong: d1((t) => `${a[t]}/(1+${k})^${t + 1}`),
        why: 'You discounted the negative cash flow one year too many. A cash flow of year t is divided by (1 + discount rate) to the power t.',
        fix: fixD });
      add({ id: 'neg-one-year-too-few', step: 'D1', wrong: d1((t) => `${a[t]}/(1+${k})^${t - 1}`),
        why: 'You discounted the negative cash flow one year too few. A cash flow of year t is divided by (1 + discount rate) to the power t.',
        fix: fixD });
      add({ id: 'neg-power-no-bracket', step: 'D1', wrong: d1((t) => `${a[t]}/(1+${k}^${t})`),
        why: 'The power is on the rate only, not on the whole bracket. It must be (1 + discount rate)^year, with the bracket around 1 + rate.',
        fix: fixD });
      add({ id: 'neg-reinvest-rate', step: 'D1', wrong: d1((t) => `${a[t]}/(1+${re})^${t}`),
        why: 'You discounted the negative cash flow with the reinvestment rate. Negative cash flows are moved back with the discount rate; the reinvestment rate is only for moving positive cash flows forward.',
        fix: fixD });
      add({ id: 'neg-percent-whole', step: 'D1', wrong: d1((t) => `${a[t]}/(1+${k}*100)^${t}`),
        why: 'You typed the discount rate as a whole number instead of a percent, so the negative cash flow almost disappears.',
        fix: 'Use the rate as a percent (e.g. 0.12), from the rate cell.' });
      if (negs.length === 1) add({ id: 'cost-also-discounted', step: 'D1', wrong: `=(${a[0]}+${a[negs[0]]})/(1+${k})^${negs[0]}`,
        why: 'The bracket is around the cost and the negative cash flow together, so the year-0 cost is discounted too. The cost is paid today and must stay as it is.',
        fix: fixD });
      for (const t of negs) add({ id: 'neg-counted-twice-y' + t, step: 'D' + (t + 1), wrong: `=${a[t]}`,
        why: 'You moved the negative cash flow to year 0 but also left it in its own year, so it is counted twice.',
        fix: 'After moving a negative cash flow to year 0, put 0 in its own year.' });
      for (const t of negs) if (t >= 2 && sg[t - 1] > 0) ovr('neg-netted-year-before-y' + t, { D1: `=${a[0]}${negs.filter((u) => u !== t).map((u) => `+${a[u]}/(1+${k})^${u}`).join('')}`, ['D' + t]: `=${a[t - 1]}+${a[t]}/(1+${k})` },
        'You moved the negative cash flow back only one year and netted it with the year before. In the discounting approach it must go all the way back to year 0.', fixD);
      if (sg[T] < 0 && sg[T - 1] > 0) add({ id: 'neg-added-to-year-before', step: 'D' + T, wrong: `=${a[T - 1]}+${a[T]}`,
        why: 'You moved the negative cash flow to year 0 and also added it to the year before, so it is counted twice.',
        fix: 'Move the negative cash flow only to year 0 and leave the other years as they are.' });
      add({ id: 'discount-rate-as-mirr', step: 'H2', wrong: `=${k}`,
        why: 'You wrote down the discount rate as the answer. The MIRR has to be worked out from the cash flows; it is not equal to the discount rate.',
        fix: 'Take the IRR of the new cash flows in the discounting approach.' });
      ovr('all-discounted', Object.fromEntries(pos.map((t) => ['D' + (t + 1), `=${a[t]}/(1+${k})^${t}`])),
        'You discounted the positive cash flows too. In the discounting approach only the negative later cash flows are moved to year 0; the positive ones stay as they are, and the IRR does the rest.', 'Leave the positive cash flows unchanged in the discounting approach.');
    }
    // reinvestment approach
    const fixE = 'Move each cash flow forward to the last year: cash flow × (1 + reinvestment rate)^(T − year).';
    const E = (f) => Object.fromEntries(Array.from({ length: T }, (_, i) => ['E' + (i + 2), f(i + 1)]));
    const G = (f) => Object.fromEntries(pos.map((t) => ['G' + (t + 1), f(t)]));
    ovr('fv-discount-rate', E((t) => `=${a[t]}*(1+${k})^(H1-${t})`), 'You moved the cash flows forward with the discount rate. The money that comes in is put to work again until the last year, and the return it earns there is the reinvestment rate.', fixE);
    ovr('fv-one-year-too-many', E((t) => `=${a[t]}*(1+${re})^(H1-${t}+1)`), 'You compounded every cash flow one year too many. A cash flow of year t grows for T − t years until the last year.', fixE);
    ovr('fv-no-compounding', E((t) => `=${a[t]}`), 'You added the cash flows without moving them forward. Each cash flow must first be grown to the last year with the reinvestment rate.', fixE);
    ovr('fv-discounted-back', E((t) => `=${a[t]}/(1+${re})^${t}`), 'You moved the cash flows back to today. This method asks how much money you have in the LAST year when all the cash is put to work again on the way. So each cash flow must grow forward to the last year.', fixE);
    ovr('fv-percent-whole', E((t) => `=${a[t]}*(1+${re}*100)^(H1-${t})`), 'You typed the reinvestment rate as a whole number instead of a percent, so the amounts become huge.', 'Use the rate as a percent, from the rate cell.');
    add({ id: 'fv-last-year-compounded', step: 'E' + N, wrong: `=${a[T]}*(1+${re})`,
      why: 'You compounded the last year\'s cash flow once more. It is already in the last year, so it does not grow.', fix: fixE });
    if (sg[T] < 0) add({ id: 'fv-last-sign-flipped', step: 'E' + N, wrong: `=-${a[T]}`,
      why: 'You flipped the sign of the negative last cash flow, so a cost is counted as income.', fix: 'Keep the negative cash flow negative.' });
    add({ id: 'fv-y1-short', step: 'E2', wrong: `=${a[1]}*(1+${re})^(H1-2)`,
      why: 'You compounded the year-1 cash flow one year too few. A cash flow of year 1 grows for T − 1 years until the last year.', fix: fixE });
    if (sg[1] > 0) add({ id: 'comb-y1-short', step: 'G2', wrong: `=${a[1]}*(1+${re})^(H1-2)`,
      why: 'You compounded the year-1 cash flow one year too few. A cash flow of year 1 grows for T − 1 years until the last year.', fix: fixC0 });
    if (T >= 2) add({ id: 'fv-sum-misses-last', step: 'H3', wrong: `=SUM(E2:E${N - 1})`,
      why: 'Your sum leaves out the last year. All cash flows of years 1 to T belong in the sum.', fix: 'Sum the moved cash flows of all years 1 to T.' });
    const fixR = 'MIRR = (forward amount ÷ cost)^(1/T) − 1.';
    add({ id: 'root-no-bracket', step: 'H4', wrong: `=(H3/(-${a[0]}))^1/H1-1`,
      why: 'Without brackets around 1/T, Excel first raises to the power 1 and then divides by T. Put the 1/T in brackets.', fix: fixR });
    add({ id: 'no-minus-one', step: 'H4', wrong: `=(H3/(-${a[0]}))^(1/H1)`,
      why: 'You forgot to subtract 1 at the end. Your number says how many times bigger the money gets in a year, with the money itself still in it. The return is only the part above 1.', fix: fixR });
    add({ id: 'no-root', step: 'H4', wrong: `=H3/(-${a[0]})-1`,
      why: 'You forgot to take the T-th root. Without it you get the total growth over all years, not the yearly rate.', fix: fixR });
    add({ id: 'root-T-plus-one', step: 'H4', wrong: `=(H3/(-${a[0]}))^(1/(H1+1))-1`,
      why: 'You counted the cash flows instead of the years: there is one more cash flow than years, because year 0 is not a year of growth.', fix: fixR });
    if (negs.length) add({ id: 'reinv-uses-discounted-cost', step: 'H4', wrong: '=(H3/(-D1))^(1/H1)-1',
      why: 'The negative later cash flow counts twice in your number. It is already in the sum of the last year, which holds ALL the cash flows after year 0. You also added it to the cost of year 0. This method divides by the original cost only.', fix: fixR });
    add({ id: 'count-cash-flows', step: 'H1', wrong: `=COUNT(${a[0]}:${a[T]})`,
      why: 'You counted the cash flows as years. Year 0 is the start, so the number of years is the number of cash flows minus one.', fix: 'T = number of cash flows − 1.' });
    // combination approach
    const fixC = 'Combination MIRR = (forward amount of the positive cash flows ÷ −backward amount of the negative ones)^(1/T) − 1.';
    ovr('comb-fv-discount-rate', G((t) => `=${a[t]}*(1+${k})^(H1-${t})`), 'You moved the positive cash flows forward with the discount rate. Positive cash flows are reinvested, so use the reinvestment rate.', fixC);
    ovr('comb-fv-one-year-too-many', G((t) => `=${a[t]}*(1+${re})^(H1-${t}+1)`), 'You compounded every positive cash flow one year too many. A cash flow of year t grows for T − t years.', fixC);
    ovr('comb-no-compounding', G((t) => `=${a[t]}`), 'You used the positive cash flows without moving them forward to the last year with the reinvestment rate.', fixC);
    ovr('comb-fv-percent-whole', G((t) => `=${a[t]}*(1+${re}*100)^(H1-${t})`), 'You typed the reinvestment rate as a whole number instead of a percent, so the amounts become huge.', 'Use the rate as a percent, from the rate cell.');
    if (negs.length) {
      ovr('comb-neg-reinvest-rate', Object.fromEntries(negs.map((t) => ['F' + (t + 1), `=${a[t]}/(1+${re})^${t}`])), 'You moved the negative cash flow back with the reinvestment rate. Negative cash flows are moved back with the discount rate.', fixC);
      add({ id: 'comb-cost-not-discounted', step: 'H7', wrong: `=(H6/(-${a[0]}))^(1/H1)-1`,
        why: 'You divided by the original cost only. The negative later cash flow must be moved back to year 0 and added to the cost first.', fix: fixC });
      add({ id: 'comb-pool-includes-neg', step: 'H6', wrong: `=SUM(E2:E${N})`,
        why: 'Your forward amount also contains the negative cash flow. In the combination approach negative cash flows go back to year 0, so the forward amount holds only the positive ones.', fix: fixC });
      add({ id: 'comb-is-irr', step: 'H7', wrong: '=H2',
        why: 'You copied the discounting approach. The combination approach is a different formula: forward amount of the positives divided by the backward amount of the negatives, then the T-th root.', fix: fixC });
    }
    if (pos.length >= 2) add({ id: 'comb-pool-misses-year', step: 'H6', wrong: `=SUM(G1:G${pos[pos.length - 1]})`,
      why: 'Your forward amount leaves out the last positive cash flow. All positive cash flows belong in it.', fix: fixC });
    add({ id: 'comb-root-first', step: 'H7', wrong: '=H6^(1/H1)/(-H5)-1',
      why: 'You took the root before dividing. Divide the forward amount by the backward amount first, then take the T-th root of the result.', fix: fixC });
    add({ id: 'comb-root-years-short', step: 'H7', wrong: '=(H6/(-H5))^(1/(H1-1))-1',
      why: 'The root uses one year too few. T is the number of years from year 0 to the last year.', fix: fixC });
    add({ id: 'comb-root-T-plus-one', step: 'H7', wrong: '=(H6/(-H5))^(1/(H1+1))-1',
      why: 'You counted the cash flows instead of the years: there is one more cash flow than years.', fix: fixC });
    add({ id: 'comb-no-root', step: 'H7', wrong: '=H6/(-H5)-1',
      why: 'You forgot the T-th root, so you got the total growth over all years, not the yearly rate.', fix: fixC });
    add({ id: 'comb-minus-one-inside', step: 'H7', wrong: '=(H6/(-H5)-1)^(1/H1)',
      why: 'You subtracted 1 before taking the root. Take the root of the ratio first, then subtract 1.', fix: fixC });
    add({ id: 'comb-no-minus-one', step: 'H7', wrong: '=(H6/(-H5))^(1/H1)',
      why: 'You forgot to subtract 1 at the end. Your number says how many times bigger the money gets in a year, with the money itself still in it. The return is only the part above 1.', fix: fixC });
    return L;
  },
  // </lib mirr>
  // <lib npv-operating>
'npv-operating': function lib(ex, d, ref) {
    const cost = d.at(/Equipment cost/), rev = d.at(/Revenue per year/), cc = d.at(/Cash costs/), yrs = d.at(/Years/), resale = d.at(/Resale value/), r = d.at(/Return on similar/);
    const pv = `-PV(${r},${yrs},D1,${resale})`;
    const fxPV = 'Discount every yearly cash flow and the resale value back to today with the return on similar businesses, and add them up.';
    const fxIRR = 'Use RATE with the number of years, the yearly cash flow, minus the equipment cost (money you pay out today) and the resale value at the end.';
    const rv = parseFloat(String(d.raw[r])) / (/%/.test(String(d.raw[r])) ? 100 : 1);
    const L = [];
    const add = (e) => { if (ref.cells[e.step] !== undefined) L.push(e); };
    // ---- D1: the yearly cash flow
    add({ id: 'revenue-as-cash-flow', step: 'D1', wrong: `=${rev}`,
      why: 'You used the revenue as the yearly cash flow. The business also has to pay its cash costs every year, so only revenue minus cash costs is money you really get.',
      fix: 'Yearly cash flow = revenue per year − cash costs per year.' });
    add({ id: 'revenue-plus-costs', step: 'D1', wrong: `=${rev}+${cc}`,
      why: 'You added the cash costs to the revenue. Costs are money going out, so they must be taken away from the revenue.',
      fix: 'Yearly cash flow = revenue per year − cash costs per year.' });
    add({ id: 'cash-flow-grown', step: 'D1', wrong: `=(${rev}-${cc})*(1+${r})`,
      why: 'You grew the yearly cash flow with the return on similar businesses. The question gives the yearly revenue and costs as they are; the return is only for discounting, not for making the cash flow bigger.',
      fix: 'Just take revenue per year − cash costs per year, with no growth factor.' });
    // ---- D2: present value of the business
    add({ id: 'no-discounting', step: 'D2', wrong: `=D1*${yrs}+${resale}`,
      why: 'You added up all the yearly cash flows and the resale value without discounting them. Money that comes in later is worth less today, so each amount must be discounted to today.',
      fix: fxPV });
    add({ id: 'perpetuity', step: 'D2', wrong: `=D1/${r}+${resale}/(1+${r})^${yrs}`,
      why: 'You divided the yearly cash flow by the return, which is the formula for a cash flow that goes on forever (a perpetuity). This business only runs for a limited number of years, so that overstates its value.',
      fix: 'Value the cash flows as an annuity for the given number of years. ' + fxPV });
    add({ id: 'fv-not-pv', step: 'D2', wrong: `=FV(${r},${yrs},-D1,-${resale})`,
      why: 'You used FV, which moves the cash flows forward to the end of the last year. For the NPV you need their value today, so you must move them back (discount) with PV.',
      fix: fxPV });
    add({ id: 'discount-once', step: 'D2', wrong: `=(D1*${yrs}+${resale})/(1+${r})`,
      why: 'You added all cash flows up first and then discounted the total for only one year. Each cash flow must be discounted for the number of years until it arrives, the later ones more.',
      fix: fxPV });
    add({ id: 'resale-left-out', step: 'D2', wrong: `=-PV(${r},${yrs},D1)`,
      why: 'The resale value is not counted in this present value. Selling the equipment at the end brings in money, so it belongs in the value of the business once, as a plus.',
      fix: 'Bring the resale value back to today over all the years, and add it to the value of the yearly cash flows.' });
    add({ id: 'resale-not-discounted', step: 'D2', wrong: `=-PV(${r},${yrs},D1)+${resale}`,
      why: 'You added the resale value as it is, without discounting it. It only comes in at the end of the last year, so it is worth less today.',
      fix: 'Bring the resale value back to today over all the years before you add it.' });
    add({ id: 'resale-twice', step: 'D2', wrong: `=${pv}+${resale}`,
      why: 'The resale value is already inside PV (the last argument). Adding it once more counts it twice.',
      fix: 'Count the resale value once, brought back to today over all the years.' });
    add({ id: 'resale-wrong-sign', step: 'D2', wrong: `=-PV(${r},${yrs},D1,-${resale})`,
      why: 'You gave the resale value a minus sign inside PV, so it is treated as money you pay at the end. The yearly cash flow and the resale value are both money you get, so they need the same sign.',
      fix: 'Give the yearly cash flow and the resale value the same sign, so both make the business worth more.' });
    add({ id: 'cost-as-resale', step: 'D2', wrong: `=-PV(${r},${yrs},D1,${cost})`,
      why: 'You put the equipment cost where the resale value belongs. At the end you get only the resale value, not the price you paid.',
      fix: 'At the end of the last year, count only the resale value.' });
    add({ id: 'cost-in-fv', step: 'D3', wrong: '=D2', over: { D2: `=-PV(${r},${yrs},D1,${resale}-${cost})`, D3: '=D2' },
      why: 'You took the equipment cost away from the resale value inside PV. Then the cost is discounted as if you paid it at the end, but you pay it today, so it must not be discounted.',
      fix: 'Discount only the yearly cash flows and the resale value. Then subtract the full equipment cost.' });
    add({ id: 'extra-year-discount', step: 'D2', wrong: `=${pv}/(1+${r})`,
      why: 'You divided by (1 + return) once more. PV already discounts every cash flow to today, so this discounts them one year too many.',
      fix: 'Discount each cash flow for its own number of years only, with no extra division.' });
    add({ id: 'one-year-short', step: 'D2', wrong: `=-PV(${r},${yrs}-1,D1,${resale})`,
      why: 'You used one year less than the life of the business. The business brings cash flows in every year of its life, and the resale value comes at the end of the last year.',
      fix: 'Use the number of years from the question.' });
    add({ id: 'pv-type-begin', step: 'D2', wrong: `=-PV(${r},${yrs},D1,${resale},1)`,
      why: 'You added type 1 to PV, which means the cash flows arrive at the start of each year. Here they come at the end of each year, which is what PV assumes when you leave the type out.',
      fix: 'Count every cash flow at the end of its year, so the first one is one year away.' });
    add({ id: 'rate-whole-number', step: 'D2', wrong: `=-PV(${+(rv * 100).toFixed(6)},${yrs},D1,${resale})`,
      why: 'You typed the return as a whole number (10 instead of 10%). PV then discounts with 1000% per year, so the present value is almost nothing.',
      fix: 'Use the return cell itself (a percentage), or type it with the % sign.' });
    add({ id: 'pv-sign', step: 'D2', wrong: `=PV(${r},${yrs},D1,${resale})`,
      why: 'You left out the minus in front of PV. Excel gives the present value of money you receive as a negative number, so without the minus your value of the business is negative.',
      fix: 'The value of the business must be positive. If you use PV, put a minus in front of it.' });
    // ---- D3: NPV
    add({ id: 'cost-not-subtracted', step: 'D3', wrong: '=D2',
      why: 'You stopped at the present value of the business. NPV also takes away what you pay today for the equipment.',
      fix: 'NPV = present value of the business − equipment cost.' });
    add({ id: 'cost-twice', step: 'D3', wrong: `=D2-${cost}-${cost}`,
      why: 'You subtracted the equipment cost twice. You pay for the equipment only once, today.',
      fix: 'Subtract the equipment cost once: NPV = present value − equipment cost.' });
    add({ id: 'cost-added', step: 'D3', wrong: `=D2+${cost}`,
      why: 'Your formula adds the equipment cost. The cost is money you pay out, so it must make the NPV smaller. When a cell already shows the cost with a minus, one more minus in front of it makes it a plus.',
      fix: 'NPV = present value − equipment cost.' });
    // ---- D4: IRR
    add({ id: 'irr-simple-return', step: 'D4', wrong: `=(D1*${yrs}+${resale}-${cost})/${cost}`,
      why: 'You worked out the total profit divided by the cost. That is a return over the whole life, not per year, and it ignores when the money comes in. The IRR is the yearly rate at which the NPV is zero.',
      fix: fxIRR });
    add({ id: 'irr-is-required-return', step: 'D4', wrong: `=${r}`,
      why: 'Your IRR is exactly the return on similar businesses. You get that rate back when the price in RATE is the PRESENT VALUE, because the present value was worked out with that same rate. The IRR compares the cash flows with what you really pay: the equipment cost.',
      fix: fxIRR });
    add({ id: 'irr-npv-over-cost', step: 'D4', wrong: `=D3/${cost}`,
      why: 'You divided the NPV by the cost. That is a profitability measure, not the IRR. The IRR is the discount rate at which the NPV is exactly zero.',
      fix: fxIRR });
    add({ id: 'irr-no-resale', step: 'D4', wrong: `=RATE(${yrs},D1,-${cost})`,
      why: 'You left the resale value out of RATE. The money you get from selling the equipment at the end is part of what the project earns, so the IRR must include it.',
      fix: 'Add the resale value as the fv argument: =RATE(years, yearly cash flow, −equipment cost, resale value).' });
    add({ id: 'irr-resale-sign', step: 'D4', wrong: `=RATE(${yrs},D1,-${cost},-${resale})`,
      why: 'You gave the resale value a minus sign in RATE, so it is treated as money you pay at the end. It is money you get, like the yearly cash flow, so it needs the same (positive) sign.',
      fix: fxIRR });
    add({ id: 'irr-no-payment', step: 'D4', wrong: `=RATE(${yrs},0,-${cost},${resale})`,
      why: 'You put 0 as the yearly payment in RATE, so the yearly cash flows are missing and only the resale value is compared with the cost.',
      fix: 'Put the yearly cash flow as pmt: =RATE(years, yearly cash flow, −equipment cost, resale value).' });
    return L;
  },
  // </lib npv-operating>
  // <lib npv-irr>
'npv-irr': function lib(ex, d, ref) {
    const yrs = ex.data.map((r, i) => [String(r[0]), i + 1]).filter(([l]) => /^Year \d+$/.test(l)).map(([, i]) => 'B' + i);
    const k = d.at(/Required return/), cf0 = yrs[0], cf1 = yrs[1], last = yrs[yrs.length - 1], T = yrs.length - 1;
    const kRaw = String(d.raw[k]), kv = parseFloat(kRaw) / (/%/.test(kRaw) ? 100 : 1);
    const npv = `NPV(${k},${cf1}:${last})`;
    const term = (t, p = t) => `${yrs[t]}/(1+${k})^${p}`;
    const fxN = 'Use =NPV(required return, year 1 cash flow : last cash flow) + the year 0 cash flow. NPV discounts each cash flow by its own number of years; the year 0 cost is already today\'s money, so add it outside NPV.';
    const fxI = 'Use =IRR(year 0 cash flow : last cash flow), with the cost (negative) and all later cash flows in the range.';
    const L = [];
    const add = (e) => { if (ref.cells[e.step] !== undefined) L.push(e); };
    // ---- D1: NPV
    add({ id: 'no-discounting', step: 'D1', wrong: `=SUM(${cf1}:${last})+${cf0}`,
      why: 'You added the cash flows up without discounting them. Money that comes in later is worth less than money today, so each cash flow must be discounted to today before you add them.',
      fix: fxN });
    add({ id: 'cost-sign', step: 'D1', wrong: `=${npv}-${cf0}`,
      why: 'You subtracted the year 0 cash flow, but it is already a negative number. Minus a negative number adds it, so the cost is counted as money you get.',
      fix: 'Add the year 0 cash flow as it is (it is negative): =NPV(...) + year 0 cash flow.' });
    add({ id: 'cost-left-out', step: 'D1', wrong: `=${npv}`,
      why: 'You stopped at the present value of the later cash flows. The NPV must also include the cost you pay today (the year 0 cash flow).',
      fix: 'Add the year 0 cash flow after the NPV function: =NPV(...) + year 0 cash flow.' });
    add({ id: 'cost-inside-npv', step: 'D1', wrong: `=NPV(${k},${cf0}:${last})`,
      why: 'You put the year 0 cost inside the NPV range. Excel\'s NPV treats the first number in the range as coming after one year, so the cost is discounted one year and all other cash flows one year too many.',
      fix: 'Start the NPV range at year 1 and add the year 0 cash flow outside: =NPV(rate, year 1 : last year) + year 0.' });
    add({ id: 'cost-discounted', step: 'D1', wrong: `=${npv}+${cf0}/(1+${k})`,
      why: 'You discounted the year 0 cost. It is paid today, so it is already worth its full amount today and must not be discounted.',
      fix: 'Add the year 0 cash flow as it is: =NPV(...) + year 0 cash flow.' });
    add({ id: 'cost-grown', step: 'D1', wrong: `=${npv}+${cf0}*(1+${k})`,
      why: 'You multiplied the year 0 cost by (1 + required return). The cost is paid today, so it neither grows nor gets discounted.',
      fix: 'Add the year 0 cash flow as it is: =NPV(...) + year 0 cash flow.' });
    add({ id: 'annuity-average', step: 'D1', wrong: `=PV(${k},${T},-AVERAGE(${cf1}:${last}))+${cf0}`,
      why: 'You used PV with the average cash flow, as if every year brought the same amount. The cash flows are different each year, and big early cash flows are worth more than big late ones, so the average gives a wrong value.',
      fix: 'Discount each year\'s own cash flow. ' + fxN });
    add({ id: 'perpetuity', step: 'D1', wrong: `=${cf1}/${k}+${cf0}`,
      why: 'You divided the first cash flow by the required return, which is the value of a cash flow that goes on forever (a perpetuity). This project ends after a few years and its cash flows change, so that formula does not fit.',
      fix: fxN });
    add({ id: 'discount-once', step: 'D1', wrong: `=SUM(${cf1}:${last})/(1+${k})+${cf0}`,
      why: 'You added up all later cash flows and discounted the total for one year only, as if all of it came in year 1. Each cash flow must be discounted for the number of years until it arrives.',
      fix: fxN });
    add({ id: 'simple-interest', step: 'D1', wrong: `=${cf0}${yrs.slice(1).map((c, i) => `+${c}/(1+${i + 1}*${k})`).join('')}`,
      why: 'You discounted with simple interest: (1 + years × rate). Discounting must be compound: each year the money is divided by (1 + rate) again, so use (1 + rate) to the power of the year.',
      fix: 'Divide each cash flow by (1 + rate)^year, or use NPV. ' + fxN });
    if (T >= 2) add({ id: 'last-not-discounted', step: 'D1', wrong: `=NPV(${k},${cf1}:${yrs[T - 1]})+${last}+${cf0}`,
      why: 'You added the last cash flow at its full amount without discounting it. It comes in the last year, so it must be discounted for all those years like the others.',
      fix: 'Keep the last year inside the NPV range. ' + fxN });
    if (T >= 2) add({ id: 'last-power-short', step: 'D1', wrong: `=${cf0}${yrs.slice(1).map((c, i) => `+${c}/(1+${k})^${i + 1 === T ? T - 1 : i + 1}`).join('')}`,
      why: 'You discounted the last cash flow with the power of the year before. A cash flow in year t must be divided by (1 + rate) to the power t.',
      fix: 'Give each cash flow the power of its own year, or use NPV. ' + fxN });
    if (T >= 2) add({ id: 'power-bracket', step: 'D1', wrong: `=${cf0}${yrs.slice(1).map((c, i) => i + 1 === 2 ? `+${c}/(1+${k}^2)` : `+${term(i + 1)}`).join('')}`,
      why: 'In the year 2 term the bracket is in the wrong place: you wrote 1+rate^2, so only the rate is squared. The whole (1 + rate) must be raised to the power.',
      fix: 'Write the discount as (1+rate)^2, with the brackets around 1+rate, or use NPV. ' + fxN });
    if (T >= 2) add({ id: 'first-year-left-out', step: 'D1', wrong: `=NPV(${k},${yrs[2]}:${last})+${cf0}`,
      why: 'Your NPV range starts at year 2, so the year 1 cash flow is missing. Excel also treats the first cell in the range as year 1, so all the other years are discounted one year too little.',
      fix: 'The NPV range must start at year 1 and end at the last year. ' + fxN });
    add({ id: 'extra-discount', step: 'D1', wrong: `=${npv}/(1+${k})+${cf0}`,
      why: 'You divided the result of NPV by (1 + rate) once more. NPV already discounts each cash flow to today, so this discounts everything one year too many.',
      fix: fxN });
    add({ id: 'last-twice', step: 'D1', wrong: `=${npv}+${cf0}+${term(T)}`,
      why: 'You added the discounted last cash flow again after the NPV. It is already inside the NPV range, so now it counts twice.',
      fix: fxN });
    add({ id: 'rate-whole-number', step: 'D1', wrong: `=NPV(${+(kv * 100).toFixed(6)},${cf1}:${last})+${cf0}`,
      why: 'You typed the required return as a whole number (13 instead of 13%). NPV then discounts with 1300% per year, so the later cash flows are worth almost nothing.',
      fix: 'Use the required return cell (a percentage), or type the rate with the % sign.' });
    add({ id: 'rounded-factors', step: 'D1', wrong: `=${cf0}${yrs.slice(1).map((c, i) => `+${c}*ROUND(1/(1+${k})^${i + 1},2)`).join('')}`,
      why: 'You rounded the discount factors to two decimals before multiplying. Each factor is multiplied by a large cash flow, so the small rounding errors become a noticeable error in the NPV.',
      fix: 'Do not round in between: use the full discount factor 1/(1+rate)^year, or ' + fxN });
    // ---- D2: IRR
    add({ id: 'irr-is-required-return', step: 'D2', wrong: `=${k}`,
      why: 'You gave the required return as the IRR. The required return is what the project must earn; the IRR is what it really earns: the rate at which its NPV is zero. You compare the two to decide.',
      fix: fxI });
    add({ id: 'irr-accounting-return', step: 'D2', wrong: `=AVERAGE(${cf1}:${last})/(-${cf0})`,
      why: 'You divided the average cash flow by the cost. That rule of thumb ignores when the money comes in and that the cost must be paid back. The IRR is the discount rate at which the NPV is zero.',
      fix: fxI });
    add({ id: 'irr-payback', step: 'D2', wrong: `=-${cf0}/AVERAGE(${cf1}:${last})`,
      why: 'You divided the cost by the average cash flow. That gives a number of years (a payback time), not a rate of return.',
      fix: fxI });
    add({ id: 'irr-rate-average', step: 'D2', wrong: `=RATE(${T},AVERAGE(${cf1}:${last}),${cf0})`,
      why: 'You used RATE with the average cash flow. RATE assumes the same payment every year; here the cash flows differ, and when the big ones come matters for the IRR.',
      fix: 'IRR works with uneven cash flows. ' + fxI });
    add({ id: 'irr-is-npv', step: 'D2', wrong: '=D1',
      why: 'You copied the NPV into the IRR cell. The NPV is an amount of money; the IRR is a rate (a percentage): the discount rate at which the NPV becomes zero.',
      fix: fxI });
    if (T >= 2) add({ id: 'irr-last-left-out', step: 'D2', wrong: `=IRR(${cf0}:${yrs[T - 1]})`,
      why: 'Your IRR range stops one year early, so the last cash flow is missing. The IRR must use all cash flows of the project.',
      fix: fxI });
    add({ id: 'irr-plus-required', step: 'D2', wrong: `=IRR(${cf0}:${last})+${k}`,
      why: 'You added the required return to the IRR. The IRR is already the project\'s own rate of return; you only compare it with the required return, you do not add them.',
      fix: fxI });
    add({ id: 'irr-minus-required', step: 'D2', wrong: `=IRR(${cf0}:${last})-${k}`,
      why: 'You subtracted the required return from the IRR. That difference is not asked; the IRR itself is the answer, and you compare it with the required return to decide.',
      fix: fxI });
    return L;
  },
  // </lib npv-irr>
  // <lib npv-capm>
'npv-capm': function lib(ex, d, ref) {
    const beta = d.at(/Beta/), rf = d.at(/Risk-free/);
    const hasRm = d.has(/Expected market return/), Rm = hasRm ? d.at(/Expected market/) : null;
    const P = hasRm ? `(${Rm}-${rf})` : d.at(/Market risk premium/);
    const num = (c) => { const r = String(d.raw[c]); return parseFloat(r) / (/%/.test(r) ? 100 : 1); };
    const kv = num(rf) + num(beta) * (hasRm ? num(Rm) - num(rf) : num(P));
    const ys = [];
    for (let i = 1; i <= d.rows; i++) if (/^Year \d+$/.test(d.label('B' + i))) ys.push('B' + i);
    const y0 = ys[0], y1 = ys[1], yN = ys[ys.length - 1], T = ys.length - 1;
    const npv = `NPV(D1,${y1}:${yN})`;
    const prem = hasRm ? 'the market risk premium (expected market return minus the risk-free rate)' : 'the market risk premium';
    const fxR = hasRm
      ? 'Discount rate (CAPM) = risk-free rate + beta × (expected market return − risk-free rate).'
      : 'Discount rate (CAPM) = risk-free rate + beta × market risk premium.';
    const fxN = 'Use =NPV(discount rate, year 1 cash flow : last cash flow) + the year 0 cash flow. The year 0 cost is paid today, so it goes outside NPV and is not discounted.';
    const pw = (f) => `=${y0}${ys.slice(1).map((c, i) => `+${c}/${f(i + 1)}`).join('')}`;
    const L = [];
    const add = (e) => { if (ref.cells[e.step] !== undefined) L.push(e); };
    // ---- D1: the CAPM discount rate
    add({ id: 'rf-only', step: 'D1', wrong: `=${rf}`,
      why: 'You used the risk-free rate as the discount rate. The project is risky, so the owners want more than a safe return: CAPM adds a risk premium of beta times ' + prem + '.',
      fix: fxR });
    if (!hasRm) add({ id: 'premium-only', step: 'D1', wrong: `=${P}`,
      why: 'You used only the market risk premium. CAPM starts from the risk-free rate and adds beta times the premium; the premium alone is neither.',
      fix: fxR });
    if (hasRm) add({ id: 'market-return-only', step: 'D1', wrong: `=${Rm}`,
      why: 'You used the expected market return as the discount rate. That fits only a project with beta 1. CAPM adjusts for this project\'s own risk with its beta.',
      fix: fxR });
    if (hasRm) add({ id: 'market-not-minus-rf', step: 'D1', wrong: `=${rf}+${beta}*${Rm}`,
      why: 'You multiplied beta by the expected market return. Beta must multiply the market risk PREMIUM, which is the market return minus the risk-free rate; otherwise the risk-free rate is counted twice.',
      fix: fxR });
    if (hasRm) add({ id: 'premium-reversed', step: 'D1', wrong: `=${rf}+${beta}*(${rf}-${Rm})`,
      why: 'You took the risk-free rate minus the market return, so the risk premium turns negative. The premium is the expected market return minus the risk-free rate.',
      fix: fxR });
    add({ id: 'no-beta', step: 'D1', wrong: `=${rf}+${P}`,
      why: 'You added the full market risk premium without multiplying it by beta. Beta says how risky these shares are compared with the market, so the premium must be scaled by beta.',
      fix: fxR });
    add({ id: 'no-rf', step: 'D1', wrong: `=${beta}*${P}`,
      why: 'You left out the risk-free rate. Beta times the premium is only the extra return for risk; it comes on top of the risk-free rate.',
      fix: fxR });
    add({ id: 'beta-times-rf', step: 'D1', wrong: `=${beta}*${rf}`,
      why: 'You multiplied beta by the risk-free rate. Beta belongs to the risk premium, not to the safe rate; the risk-free rate is added as it is.',
      fix: fxR });
    add({ id: 'divide-by-beta', step: 'D1', wrong: `=${rf}+${P}/${beta}`,
      why: 'You divided the premium by beta. Beta tells how many times the market risk the shares carry, so you must MULTIPLY the premium by beta.',
      fix: fxR });
    add({ id: 'beta-times-all', step: 'D1', wrong: `=(${rf}+${P})*${beta}`,
      why: 'You multiplied the risk-free rate by beta too. Only the risk premium is scaled by beta; the risk-free rate is added on its own.',
      fix: fxR });
    add({ id: 'bracket-rf-beta', step: 'D1', wrong: `=(${rf}+${beta})*${P}`,
      why: 'Your bracket adds the risk-free rate to beta before multiplying by the premium. Beta must multiply only the premium; then add the risk-free rate.',
      fix: 'Write it without that bracket: risk-free rate + beta*premium (Excel multiplies before it adds). ' + fxR });
    add({ id: 'beta-as-premium', step: 'D1', wrong: `=${rf}+${beta}`,
      why: 'You added beta to the risk-free rate. Beta is not a rate, it is a risk measure that multiplies the market risk premium.',
      fix: fxR });
    if (!hasRm) add({ id: 'rf-premium-swapped', step: 'D1', wrong: `=${P}+${beta}*${rf}`,
      why: 'You swapped the risk-free rate and the market risk premium. Beta multiplies the premium, and the risk-free rate is added on its own.',
      fix: fxR });
    add({ id: 'rf-twice', step: 'D1', wrong: `=${rf}+${rf}+${beta}*${P}`,
      why: 'You added the risk-free rate twice. CAPM has it only once: risk-free rate plus beta times the premium.',
      fix: fxR });
    add({ id: 'rate-rounded', step: 'D1', wrong: `=ROUND(${rf}+${beta}*${P},2)`,
      why: 'You rounded the discount rate to a whole percent. The NPV is sensitive to the rate, so the rounding changes the NPV; keep the full rate.',
      fix: 'Do not round the rate. ' + fxR });
    add({ id: 'rate-whole-number', step: 'D1', wrong: `=${+(kv * 100).toFixed(6)}`,
      why: 'You typed the discount rate as a whole number of percent. Excel then reads it as that many times 100%, so the NPV discounts the cash flows almost to nothing.',
      fix: 'Let Excel compute the rate from the cells, or type it with the % sign. ' + fxR });
    // ---- D2: the NPV
    add({ id: 'no-discounting', step: 'D2', wrong: `=${ys.join('+')}`,
      why: 'You added the cash flows without discounting them. Money that comes later is worth less today, so each later cash flow must be divided by (1 + discount rate) for each year until it comes.',
      fix: fxN });
    add({ id: 'cost-sign', step: 'D2', wrong: `=${npv}-${y0}`,
      why: 'You subtracted the year 0 cash flow, but it is already negative. Minus a negative number adds it, so the cost becomes money you get.',
      fix: 'Add the year 0 cash flow as it is (it is negative). ' + fxN });
    add({ id: 'cost-left-out', step: 'D2', wrong: `=${npv}`,
      why: 'You only have the present value of the later cash flows. The NPV must also include the cost paid today (the year 0 cash flow).',
      fix: fxN });
    add({ id: 'cost-twice', step: 'D2', wrong: `=${npv}+${y0}+${y0}`,
      why: 'You added the year 0 cost twice. The project costs that amount only once.',
      fix: fxN });
    add({ id: 'rf-as-discount', step: 'D2', wrong: `=NPV(${rf},${y1}:${yN})+${y0}`,
      why: 'You discounted with the risk-free rate instead of the CAPM rate you worked out. The project is as risky as the firm, so it must be discounted with the return the owners require.',
      fix: 'Use your discount rate cell inside NPV. ' + fxN });
    add({ id: 'simple-interest', step: 'D2', wrong: pw((t) => `(1+D1*${t})`),
      why: 'You discounted with simple interest (1 + rate × years). Discounting is compound: a cash flow in year t is divided by (1 + rate) to the power t.',
      fix: fxN });
    add({ id: 'perpetuity', step: 'D2', wrong: `=${y0}+${y1}/D1`,
      why: 'You divided the first cash flow by the rate, which is the value of a cash flow that goes on forever (a perpetuity). This project only has a few cash flows, each discounted for its own year.',
      fix: fxN });
    if (T >= 2) add({ id: 'last-not-discounted', step: 'D2', wrong: `=${y0}+NPV(D1,${y1}:${ys[T - 1]})+${yN}`,
      why: 'You added the last cash flow at its full amount. It comes years from now, so it must be discounted like the others.',
      fix: fxN });
    if (T >= 2) add({ id: 'last-left-out', step: 'D2', wrong: `=${y0}+NPV(D1,${y1}:${ys[T - 1]})`,
      why: 'You left the last cash flow out. The NPV must include every cash flow of the project, up to the last year.',
      fix: fxN });
    if (T >= 2) add({ id: 'cost-with-year1', step: 'D2', wrong: `=(${y0}+${y1})/(1+D1)${ys.slice(2).map((c, i) => `+${c}/(1+D1)^${i + 2}`).join('')}`,
      why: 'You added the year 0 cost to the year 1 cash flow and discounted them together. The cost is paid today, so it must not be discounted.',
      fix: fxN });
    add({ id: 'range-starts-at-cost', step: 'D2', wrong: `=NPV(D1,${y0}:${ys[T - 1]})+${y0}`,
      why: 'Your NPV range starts at year 0 and stops one year early. The range must hold the later cash flows only (year 1 to the last year); the cost is added outside.',
      fix: fxN });
    add({ id: 'cost-inside-npv', step: 'D2', wrong: `=NPV(D1,${y0}:${yN})`,
      why: 'You put the year 0 cost inside the NPV range. Excel\'s NPV treats the first cell as coming after one year, so the cost is discounted and every other cash flow is discounted one year too many.',
      fix: fxN });
    add({ id: 'cost-inside-and-added', step: 'D2', wrong: `=NPV(D1,${y0}:${yN})+${y0}`,
      why: 'Your NPV range starts at year 0, so the cost is inside NPV (discounted, and every cash flow is pushed one year later) and you added it once more outside.',
      fix: 'Start the NPV range at year 1. ' + fxN });
    add({ id: 'extra-discount', step: 'D2', wrong: `=${npv}/(1+D1)+${y0}`,
      why: 'You divided the result of NPV by (1 + rate) once more. NPV already discounts every cash flow to today, so this is one year too many.',
      fix: fxN });
    if (T >= 2) add({ id: 'last-power-too-high', step: 'D2', wrong: pw((t) => `(1+D1)^${t === T ? T + 1 : t}`),
      why: 'You discounted the last cash flow with one power too many. A cash flow in year t is divided by (1 + rate) to the power t.',
      fix: fxN });
    if (T >= 2) add({ id: 'last-power-short', step: 'D2', wrong: pw((t) => `(1+D1)^${t === T ? T - 1 : t}`),
      why: 'You discounted the last cash flow for one year too few. A cash flow in year t is divided by (1 + rate) to the power t.',
      fix: fxN });
    if (T >= 2) add({ id: 'same-power-all', step: 'D2', wrong: pw(() => `(1+D1)^${T}`),
      why: 'You discounted every cash flow with the power of the last year. Earlier cash flows come sooner, so each one gets the power of its own year.',
      fix: fxN });
    add({ id: 'rounded-factor', step: 'D2', wrong: `=${y0}${ys.slice(1).map((c, i) => `+${c}*ROUND(1/(1+D1),2)^${i + 1}`).join('')}`,
      why: 'You rounded the discount factor 1/(1 + rate) to two decimals. It multiplies large cash flows, and is raised to a power, so the small rounding grows into a clear error in the NPV.',
      fix: 'Do not round in between. ' + fxN });
    return L;
  },
  // </lib npv-capm>
  // <lib aar>
'aar': function lib(ex, d, ref) {
    const inv = d.at(/Investment/), life = d.at(/Life/), profit = d.at(/Profit before/), tax = d.at(/Tax rate/);
    const num = (c) => { const r = String(d.raw[c]); return parseFloat(r) / (/%/.test(r) ? 100 : 1); };
    const tv = num(tax);
    const fxD = 'Straight-line depreciation to zero: yearly depreciation = investment ÷ life in years.';
    const fxN = 'Net income per year = (profit before depreciation and tax − yearly depreciation) × (1 − tax rate).';
    const fxB = 'The book value falls in a straight line from the investment to 0, so the average book value = (investment + 0) ÷ 2.';
    const fxA = 'AAR = net income per year ÷ average book value.';
    const L = [];
    const add = (e) => { if (ref.cells[e.step] !== undefined) L.push(e); };
    // ---- D1: depreciation
    // step D2: the whole cost written off shows in the net income (the D1 number alone is also the investment itself)
    add({ id: 'dep-whole-cost', step: 'D2', wrong: `=(${profit}-${inv})*(1-${tax})`, over: { D1: `=${inv}`, D2: `=(${profit}-D1)*(1-${tax})` },
      why: 'You wrote the whole investment off in one year. Straight-line depreciation spreads it evenly over every year of its life.',
      fix: fxD });
    add({ id: 'dep-after-tax', step: 'D1', wrong: `=${inv}*(1-${tax})/${life}`,
      why: 'You took tax off the depreciation. Depreciation is just the investment spread over the years; tax comes later, on the profit after depreciation.',
      fix: fxD });
    add({ id: 'dep-by-profit', step: 'D1', wrong: `=${inv}/${profit}`,
      why: 'You divided the investment by the profit. Depreciation spreads the investment over the number of years of its life.',
      fix: fxD });
    add({ id: 'dep-one-year-short', step: 'D1', wrong: `=${inv}/(${life}-1)`,
      why: 'You spread the investment over one year less than its life. It is depreciated over all the years of its life, down to zero at the end of the last year.',
      fix: fxD });
    add({ id: 'dep-percent', step: 'D1', wrong: `=${inv}*${+tv.toFixed(6)}`,
      why: 'You took a fixed percentage of the investment as depreciation (like a reducing-balance method). The question says straight-line to zero: the same amount every year, the investment divided by the life.',
      fix: fxD });
    // ---- D2: net income
    add({ id: 'no-tax', step: 'D2', wrong: `=${profit}-D1`,
      why: 'You did not take the tax off. Net income is the profit after depreciation AND after tax.',
      fix: fxN });
    add({ id: 'no-depreciation', step: 'D2', wrong: `=${profit}*(1-${tax})`,
      why: 'You did not subtract the depreciation. In accounting, the cost of the shop is charged as depreciation every year, so it lowers the profit before tax is worked out.',
      fix: fxN });
    add({ id: 'profit-as-income', step: 'D2', wrong: `=${profit}`,
      why: 'You used the profit before depreciation and tax as the net income. The AAR uses the accounting net income, so depreciation and tax must still come off.',
      fix: fxN });
    add({ id: 'tax-before-dep', step: 'D2', wrong: `=${profit}*(1-${tax})-D1`,
      why: 'You took the tax off before subtracting the depreciation. Depreciation is subtracted first, because tax is paid only on the profit that is left after depreciation.',
      fix: fxN });
    add({ id: 'income-times-tax', step: 'D2', wrong: `=(${profit}-D1)*${tax}`,
      why: 'You multiplied the profit by the tax rate, which gives the tax paid, not what is left. The net income is the profit times (1 − tax rate).',
      fix: fxN });
    add({ id: 'income-all-years', step: 'D2', wrong: `=(${profit}-D1)*(1-${tax})*${life}`,
      why: 'You added the net income of all years together. The question asks for the yearly net income, and the AAR uses the average yearly income.',
      fix: 'Do not multiply by the life. ' + fxN });
    add({ id: 'income-per-life', step: 'D2', wrong: `=(${profit}-D1)*(1-${tax})/${life}`,
      why: 'You divided the net income by the life. The profit given is already per year, so the net income is already a yearly amount.',
      fix: 'Do not divide by the life. ' + fxN });
    add({ id: 'dep-twice', step: 'D2', wrong: `=(${profit}-2*D1)*(1-${tax})`,
      why: 'You subtracted the depreciation twice. Each year only one year\'s depreciation is charged.',
      fix: fxN });
    add({ id: 'tax-twice', step: 'D2', wrong: `=(${profit}-D1)*(1-${tax})*(1-${tax})`,
      why: 'You took the tax off twice. The profit is taxed only once.',
      fix: fxN });
    add({ id: 'investment-subtracted', step: 'D2', wrong: `=(${profit}-D1-${inv})*(1-${tax})`,
      why: 'You subtracted the whole investment as well as the depreciation. In accounting, the investment is charged only through the yearly depreciation; subtracting it again counts it twice.',
      fix: fxN });
    add({ id: 'tax-bracket', step: 'D2', wrong: `=(${profit}-D1)*1-${tax}`,
      why: 'Your number is still the profit BEFORE tax. The tax takes a part of it, so multiply the profit by the whole (1 − tax rate), with brackets.',
      fix: 'Put brackets around 1 − tax rate. ' + fxN });
    add({ id: 'tax-whole-number', step: 'D2', wrong: `=(${profit}-D1)*(1-${+(tv * 100).toFixed(6)})`,
      why: 'You typed the tax rate as a whole number (30 instead of 30%), so (1 − tax) becomes a large negative number and the net income is far too negative.',
      fix: 'Use the tax rate cell, or type the rate with the % sign. ' + fxN });
    add({ id: 'subtraction-reversed', step: 'D2', wrong: `=(D1-${profit})*(1-${tax})`,
      why: 'You subtracted the profit from the depreciation, the wrong way round, so the net income has the wrong sign.',
      fix: 'Start from the profit and take the depreciation away. ' + fxN });
    // ---- D3: average book value
    add({ id: 'book-is-dep', step: 'D3', wrong: `=${inv}/${life}`,
      why: 'You divided the investment by the life, which is the yearly depreciation, not the average book value. The book value starts at the investment and falls to 0, so its average is half the investment.',
      fix: fxB });
    add({ id: 'book-full-cost', step: 'D3', wrong: `=${inv}`,
      why: 'You used the full investment as the book value. The book value goes down every year to 0, so on average it is only half of the investment.',
      fix: fxB });
    add({ id: 'book-end-year1', step: 'D3', wrong: `=(${inv}+(${inv}-D1))/2`,
      why: 'You averaged the start value and the value after one year. The average book value is over the whole life: from the investment at the start to 0 at the end.',
      fix: fxB });
    add({ id: 'book-plus-dep', step: 'D3', wrong: `=(${inv}+D1)/2`,
      why: 'You averaged the investment with the yearly depreciation. The two values to average are the book value at the start (the investment) and at the end (0).',
      fix: fxB });
    add({ id: 'book-minus-dep', step: 'D3', wrong: `=(${inv}-D1)/2`,
      why: 'You started from the book value after one year. The average is between the book value at the very start (the full investment) and 0 at the end.',
      fix: fxB });
    add({ id: 'book-after-tax', step: 'D3', wrong: `=${inv}*(1-${tax})/2`,
      why: 'You took tax off the investment. The book value is the investment as it is, minus the depreciation so far; tax plays no part in it.',
      fix: fxB });
    // ---- D4: AAR
    add({ id: 'aar-over-cost', step: 'D4', wrong: `=D2/${inv}`,
      why: 'You divided by the investment. The AAR divides by the AVERAGE book value, which is only half of the investment because it is depreciated to 0.',
      fix: fxA });
    add({ id: 'aar-over-dep', step: 'D4', wrong: '=D2/D1',
      why: 'You did not divide by the average book value. Your number is the net income divided by one year of depreciation. That is the same as the income of all the years divided by the full cost.',
      fix: fxA });
    add({ id: 'aar-over-profit', step: 'D4', wrong: `=D2/${profit}`,
      why: 'You divided the net income by the profit before depreciation and tax. That is a profit margin; the AAR compares the net income with the average book value.',
      fix: fxA });
    add({ id: 'aar-pretax', step: 'D4', wrong: `=(${profit}-D1)/D3`,
      why: 'You used the profit before tax in the AAR. The AAR uses the net income, which is after tax.',
      fix: 'Use your net income cell. ' + fxA });
    add({ id: 'aar-dep-added-back', step: 'D4', wrong: '=(D2+D1)/D3',
      why: 'You added the depreciation back to the net income, which makes it a cash flow. The AAR is an accounting measure and uses the net income itself.',
      fix: fxA });
    add({ id: 'aar-over-cost-minus-dep', step: 'D4', wrong: `=D2/(${inv}-D1)`,
      why: 'You divided by the book value after one year. The AAR divides by the average book value over the whole life: (investment + 0) ÷ 2.',
      fix: fxA });
    add({ id: 'aar-inverted', step: 'D4', wrong: '=D3/D2',
      why: 'You divided the book value by the net income, the wrong way round. The AAR is the income as a share of the average book value.',
      fix: fxA });
    return L;
  },
  // </lib aar>
  // <lib crossover>
'crossover': function lib(ex, d, ref) {
    const N = d.rows; // rows 2..N are years 0..N-2
    const num = (c) => { const r = String(d.raw[c]); return parseFloat(r) / (/%/.test(r) ? 100 : 1); };
    const A = (i) => `B${i}`, B = (i) => `C${i}`;
    const rA = `B2:B${N}`, rB = `C2:C${N}`, rD = `D2:D${N}`, rA1 = `B3:B${N}`;
    // the crossover rate in numbers (for a rate a student types in by hand)
    const diff = []; for (let i = 2; i <= N; i++) diff.push(num(A(i)) - num(B(i)));
    const npvAt = (r) => diff.reduce((s, x, t) => s + x / (1 + r) ** t, 0);
    let lo = -0.9, hi = 10, x = NaN;
    if (Math.sign(npvAt(lo)) !== Math.sign(npvAt(hi))) { for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (Math.sign(npvAt(m)) === Math.sign(npvAt(lo))) lo = m; else hi = m; } x = (lo + hi) / 2; }
    const fxR = 'Make a column with the difference of the two plans for every year (plan A − plan B), and find the IRR of that whole column, year 0 to the last year. At that rate the two plans have the same NPV.';
    const fxN = 'NPV of plan A at the crossover rate = plan A\'s year 0 cash flow + the value today of plan A\'s later cash flows, each discounted with the crossover rate.';
    const L = [];
    const add = (e) => { if (ref.cells[e.step] !== undefined) L.push(e); };
    const overD = (f) => { const o = {}; for (let i = 2; i <= N; i++) o['D' + i] = f(i); return { step: 'D' + N, over: o, wrong: o['D' + N] }; };
    // ---- the difference column
    add({ id: 'running-total-diff', ...overD((i) => i === 2 ? `=B2-C2` : `=D${i - 1}+B${i}-C${i}`),
      why: 'You made a running total of the differences. The crossover rate needs the difference of each single year (plan A − plan B in that year), not the total so far.',
      fix: 'In each row take only that year\'s plan A cash flow minus that year\'s plan B cash flow. ' + fxR });
    if (N >= 4) add({ id: 'diff-wrong-year', step: 'D4', wrong: '=B4-C3',
      why: 'In one row you subtracted plan B\'s cash flow of the year before. Both cash flows in a row must be from the same year.',
      fix: 'Plan A minus plan B of the same year in every row. ' + fxR });
    if (N >= 4) add({ id: 'diff-adds-previous', step: 'D4', wrong: '=(B4-C4)+(B3-C3)',
      why: 'You added the year before\'s difference to this year\'s difference, so it is counted twice. Each row is only the difference of its own year.',
      fix: 'Plan A minus plan B of that year only. ' + fxR });
    add({ id: 'diff-plus', step: 'D' + N, wrong: `=B${N}+C${N}`,
      why: 'In the last year you added the two plans\' cash flows instead of subtracting them. The crossover rate is the IRR of the DIFFERENCE between the plans.',
      fix: 'Use plan A − plan B in every row. ' + fxR });
    // ---- the crossover rate
    add({ id: 'irr-plan-a', step: 'F2', wrong: `=IRR(${rA})`,
      why: 'You took the IRR of plan A alone. That is the rate where plan A\'s NPV is zero, not the rate where both plans have the SAME NPV. That rate comes from the difference of the two plans.',
      fix: fxR });
    add({ id: 'irr-plan-b', step: 'F2', wrong: `=IRR(${rB})`,
      why: 'You took the IRR of plan B alone. That is where plan B\'s NPV is zero, not where the two plans have the same NPV. The crossover rate is the IRR of the yearly differences between the plans.',
      fix: fxR });
    add({ id: 'average-irrs', step: 'F2', wrong: `=(IRR(${rA})+IRR(${rB}))/2`,
      why: 'You averaged the two plans\' IRRs. There is no reason the crossover rate lies halfway; it is the rate where the NPV of plan A equals the NPV of plan B, which is the IRR of their yearly differences.',
      fix: fxR });
    add({ id: 'irr-minus-irr', step: 'F2', wrong: `=IRR(${rA})-IRR(${rB})`,
      why: 'You subtracted the two IRRs. The subtraction must be done on the cash flows, year by year, before you take the IRR, not on the rates afterwards.',
      fix: fxR });
    const short = diff.slice(0, -1);
    if (N >= 3 && short.some((v) => v > 0) && short.some((v) => v < 0)) add({ id: 'diff-last-left-out', step: 'F2', wrong: `=IRR(D2:D${N - 1})`,
      why: 'Your IRR range stops one year early, so the last year\'s difference is missing. The IRR must use the differences of all years, year 0 to the last year.',
      fix: fxR });
    add({ id: 'irr-both-plans', step: 'F2', wrong: `=IRR(B2:C${N})`,
      why: 'You took the IRR of both plans\' cash flows in one range. That mixes the two plans into one list of cash flows that belongs to no project. The crossover rate is the IRR of the yearly differences, plan A − plan B.',
      fix: fxR });
    add({ id: 'total-return-rule', step: 'F2', wrong: `=SUM(${rA1})/-B2-1`,
      why: 'You divided plan A\'s total cash by its cost and subtracted 1. That is a total return without timing, and it ignores plan B. The crossover rate is the IRR of the yearly differences between the plans.',
      fix: fxR });
    if (isFinite(x)) add({ id: 'rate-rounded', step: 'F2', wrong: `=${Math.round(x * 100) / 100}`,
      why: 'You typed the crossover rate in by hand, rounded. The NPV at the crossover rate is sensitive to the rate, so the rounding makes the NPV wrong; let Excel compute the rate.',
      fix: 'Use the formula, do not type the result: ' + fxR });
    // ---- the NPV at the crossover rate
    add({ id: 'npv-not-discounted', step: 'F3', wrong: `=B2+SUM(${rA1})`,
      why: 'You added plan A\'s later cash flows without discounting them. The NPV at the crossover rate must discount each cash flow with that rate.',
      fix: fxN });
    add({ id: 'npv-cost-left-out', step: 'F3', wrong: `=NPV(F2,${rA1})`,
      why: 'You left out plan A\'s year 0 cost. The NPV is the present value of the later cash flows plus the year 0 cash flow (negative).',
      fix: fxN });
    add({ id: 'npv-cost-sign', step: 'F3', wrong: `=-B2+NPV(F2,${rA1})`,
      why: 'You put a minus in front of the year 0 cash flow, but it is already negative, so the cost became money you get.',
      fix: 'Add the year 0 cash flow as it is. ' + fxN });
    add({ id: 'npv-of-difference', step: 'F3', wrong: `=D2+NPV(F2,D3:D${N})`,
      why: 'You took the NPV of the difference column. At the crossover rate that is always zero, by definition. The question asks for the NPV of a plan itself at that rate.',
      fix: fxN });
    add({ id: 'npv-diff-flows-a-cost', step: 'F3', wrong: `=B2+NPV(F2,D3:D${N})`,
      why: 'Your number is only plan A\'s cost: the value of plan A\'s later cash flows is not in it. (The differences of the two plans add up to zero at this rate, so they give nothing here.)',
      fix: fxN });
    if (N >= 3) add({ id: 'npv-b-year1', step: 'F3', wrong: `=B2+NPV(F2,C3${N >= 4 ? ',B4:B' + N : ''})`,
      why: 'For year 1 you took plan B\'s cash flow while the rest is plan A. All the cash flows must come from the same plan.',
      fix: fxN });
    add({ id: 'npv-extra-factor', step: 'F3', wrong: `=(B2+NPV(F2,${rA1}))*(1+F2)`,
      why: 'You multiplied the NPV by (1 + rate). The NPV is already the value today; multiplying moves it one year into the future.',
      fix: fxN });
    add({ id: 'npv-both-costs', step: 'F3', wrong: `=B2+C2+NPV(F2,${rA1})`,
      why: 'You added the year 0 cost of both plans. The NPV of plan A only has plan A\'s own cost.',
      fix: fxN });
    add({ id: 'npv-range-from-0', step: 'F3', wrong: `=B2+NPV(F2,${rA})`,
      why: 'Your NPV range starts at year 0. Excel\'s NPV treats the first cell as year 1, so the cost is discounted and counted twice, and every other year is discounted one year too many.',
      fix: 'Start the NPV range at year 1. ' + fxN });
    if (N >= 4) add({ id: 'npv-last-left-out', step: 'F3', wrong: `=B2+NPV(F2,B3:B${N - 1})`,
      why: 'Your NPV range stops one year early, so plan A\'s last cash flow is missing.',
      fix: 'The range must go to the last year. ' + fxN });
    add({ id: 'npv-rate-whole', step: 'F3', wrong: `=B2+NPV(F2*100,${rA1})`,
      why: 'You multiplied the rate by 100, so NPV discounts with thousands of percent and the later cash flows almost vanish. Excel needs the rate as a decimal (a percentage).',
      fix: 'Use the rate cell as it is. ' + fxN });
    if (isFinite(x)) add({ id: 'npv-rate-typed', step: 'F3', wrong: `=B2+NPV(${Math.round(x * 1000) / 1000},${rA1})`,
      why: 'You typed the crossover rate by hand, rounded, instead of using the rate cell. The small rounding changes the NPV.',
      fix: 'Refer to the crossover rate cell. ' + fxN });
    return L;
  },
  // </lib crossover>
  // <lib pi>
'pi': function lib(ex, d, ref) {
    const k = d.at(/Required return/), y0 = d.at(/^Year 0$/);
    const T = ex.data.filter((r) => /^Year \d+$/.test(String(r[0]))).length - 1;
    const cf = (i) => d.at(new RegExp('^Year ' + i + '$'));
    const first = cf(1), last = cf(T), rng = `${first}:${last}`;
    const kn = parseFloat(String(d.raw[k])) * (/%/.test(String(d.raw[k])) ? 1 : 100);
    // long PV formula with the exponent of year j replaced by p(j)
    const longPV = (p) => '=' + Array.from({ length: T }, (_, i) => i + 1).map((j) => p(j) === 0 ? cf(j) : `${cf(j)}/(1+${k})^${p(j)}`).join('+');
    const L = [
      // ---- D1: PV of future cash flows
      { id: 'perpetuity', step: 'D1', wrong: `=${first}/${k}`,
        why: 'You divided the year 1 cash flow by the rate. That is the formula for a perpetuity: the same cash flow every year forever. This project pays different amounts and stops after a few years.',
        fix: 'Discount each cash flow on its own, for its own number of years, and add them up.' },
      { id: 'annuity-year1', step: 'D1', wrong: `=PV(${k},${T},-${first})`,
        why: 'You used PV() as if the year 1 cash flow came every year. That is an annuity, but the cash flows here are different each year, so the later ones are valued wrong.',
        fix: 'Discount each cash flow on its own, for its own number of years, and add them up.' },
      { id: 'pv-rate-nper-swapped', step: 'D1', wrong: `=PV(${T},${k},-${first})`,
        why: 'In PV() the rate comes first and the number of years second. You swapped them, so the number of years was used as the rate. Also PV() only fits equal cash flows, and these differ every year.',
        fix: 'Discount each cash flow with the required return for its own number of years, and add them up.' },
      { id: 'simple-disc', step: 'D1', wrong: '=' + Array.from({ length: T }, (_, i) => i + 1).map((j) => `${cf(j)}/(1+${j}*${k})`).join('+'),
        why: 'You discounted with simple interest (1 + years × rate). Discounting must be compound: the return is earned on top of earlier returns, so you divide by (1 + rate) to the power of the years.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year, and add them up.' },
      { id: 'rate-whole', step: 'D1', wrong: `=NPV(${kn},${rng})`,
        why: 'You typed the required return as a whole number instead of a percent, so the cash flows were discounted at a rate a hundred times too high.',
        fix: 'Point to the required return cell (it already holds the percent) instead of typing the number.' },
      { id: 'no-discount', step: 'D1', wrong: `=SUM(${rng})`,
        why: 'You added the future cash flows without discounting them. Money that comes later is worth less today, so each cash flow must be discounted back to today.',
        fix: 'Discount every cash flow from year 1 to the last year with the required return before you add them.' },
      { id: 'drop-year1', step: 'D1', wrong: `=NPV(${k},${cf(2)}:${last})`,
        why: 'Your NPV range starts at year 2, so the year 1 cash flow is left out. NPV() also then treats year 2 as if it came in year 1.',
        fix: 'Start the range at the year 1 cash flow and end it at the last year.' },
      { id: 'drop-last', step: 'D1', wrong: `=NPV(${k},${first}:${cf(T - 1)})`,
        why: 'Your NPV range stops one year early, so the last cash flow is left out.',
        fix: 'Make the range run from year 1 down to the last year.' },
      { id: 'cost-in-year1', step: 'D1', wrong: `=NPV(${k},${first}+${y0}${T > 1 ? ',' + Array.from({ length: T - 1 }, (_, i) => cf(i + 2)).join(',') : ''})`,
        why: 'You took the cost off the year 1 cash flow before discounting. The cost is paid today (year 0), so it is not discounted, and it is not part of the present value of the future cash flows at all.',
        fix: 'Discount and add only the future cash flows, from year 1 to the last year, without the cost.' },
      { id: 'cost-inside-npv', step: 'D1', wrong: `=NPV(${k},${y0}:${last})`,
        why: 'You put the year 0 cost inside NPV(). NPV() treats its first value as coming in one year, so the cost is discounted by one year and every later cash flow by one year too many. The PV of the future cash flows should not hold the cost anyway.',
        fix: 'Discount and add only the future cash flows, from year 1 to the last year.' },
      { id: 'cost-in-pv', step: 'D1', wrong: `=NPV(${k},${rng})+${y0}`,
        why: 'You took the cost off inside the present value. This step is only the present value of the future cash flows; the cost is used later, to divide by (index) and to subtract (NPV).',
        fix: 'Leave the cost out here: discount and add only the cash flows from year 1 to the last year.' },
      { id: 'year1-undiscounted', step: 'D1', wrong: longPV((j) => (j === 1 ? 0 : j)),
        why: 'In your long formula the year 1 cash flow is not discounted. It comes one year from now, so it must be divided by (1 + rate) once.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year.' },
      { id: 'pv-one-more-year', step: 'D1', wrong: `=NPV(${k},${rng})/(1+${k})`,
        why: 'You discounted the present value one more year. NPV() already brings the year 1 cash flow back to today, so dividing by (1 + rate) again goes one year too far.',
        fix: 'Discount the cash flow of year 1 for one year, the one of year 2 for two years, and so on, and nothing more.' },
      { id: 'pv-grown', step: 'D1', wrong: `=NPV(${k},${rng})*(1+${k})`,
        why: 'You multiplied the present value by (1 + rate). That moves the value one year into the future, but the present value must be today\'s value.',
        fix: 'Discount the cash flow of year 1 for one year, the one of year 2 for two years, and so on, and do not multiply the total.' },
      // ---- D3: profitability index
      { id: 'pi-npv-over-cost', step: 'D3', wrong: '=D4/D2',
        why: 'You divided the NPV by the cost. The profitability index is the present value of the future cash flows divided by the cost, not the NPV.',
        fix: 'Divide the PV of the future cash flows (before the cost is taken off) by the cost.' },
      { id: 'pi-upside-down', step: 'D3', wrong: '=D2/D1',
        why: 'You divided the cost by the present value, so the index is upside down. The index tells how much value you get per krone invested: value on top, cost below.',
        fix: 'Divide the PV of the future cash flows by the cost.' },
      { id: 'pi-is-npv', step: 'D3', wrong: '=D1-D2',
        why: 'You subtracted the cost from the present value. That gives the NPV, an amount of money. The profitability index is a ratio: PV divided by the cost.',
        fix: 'Divide the PV of the future cash flows by the cost instead of subtracting.' },
      { id: 'pi-irr', step: 'D3', wrong: `=IRR(${y0}:${last})`,
        why: 'You used the IRR as the profitability index. The IRR is the rate that makes the NPV zero; the profitability index is the PV of the future cash flows divided by the cost. They are different measures.',
        fix: 'Divide the PV of the future cash flows by the cost.' },
      { id: 'pi-negative', step: 'D3', wrong: `=D1/${y0}`,
        why: 'You divided by the year 0 cash flow, which has a minus sign because it is money paid out. The cost must be positive, otherwise the index comes out negative.',
        fix: 'Divide by the cost made positive: put a minus sign in front of the year 0 cash flow.' },
      { id: 'pi-no-divide', step: 'D3', wrong: '=D1',
        why: 'You repeated the present value but did not divide it by the cost. The index is the value per krone invested, so the cost must be below the line.',
        fix: 'Divide the PV of the future cash flows by the cost.' },
      { id: 'pi-plus-one', step: 'D3', wrong: '=D1/D2+1',
        why: 'You added 1 to PV divided by the cost. The cost is already in the comparison: an index above 1 already means the project earns back more than it costs. Nothing has to be added.',
        fix: 'Use just PV of the future cash flows divided by the cost.' },
      { id: 'pi-by-year1', step: 'D3', wrong: `=D1/${first}`,
        why: 'You divided by the year 1 cash flow. The index divides by the cost, the money paid today in year 0.',
        fix: 'Divide the PV of the future cash flows by the year 0 cost, made positive.' },
      { id: 'pi-by-sum', step: 'D3', wrong: `=D1/SUM(${rng})`,
        why: 'You divided by the sum of the future cash flows. The index divides by the cost, the money paid today in year 0.',
        fix: 'Divide the PV of the future cash flows by the year 0 cost, made positive.' },
      { id: 'pi-percent', step: 'D3', wrong: '=D1/D2*100',
        why: 'You multiplied the index by 100. The profitability index is a plain ratio (around 1), not a percent.',
        fix: 'Leave out the ×100: just PV divided by the cost.' },
      // ---- D4: NPV
      { id: 'npv-wrong-sign-cost', step: 'D4', wrong: `=D1-${y0}`,
        why: 'The year 0 cash flow already has a minus sign. Subtracting it adds the cost instead of taking it off.',
        fix: 'Add the year 0 cash flow (or subtract the cost made positive).' },
      { id: 'npv-minus-pv', step: 'D4', wrong: `=-D1+${y0}`,
        why: 'You put a minus in front of the present value. The future cash flows are money coming in, so their PV is added; only the cost is taken off.',
        fix: 'NPV = PV of the future cash flows minus the cost.' },
      { id: 'npv-no-cost', step: 'D4', wrong: '=D1',
        why: 'You did not take off the cost. The NPV is the present value of the future cash flows minus what you pay today.',
        fix: 'Subtract the cost from the PV of the future cash flows.' },
      { id: 'npv-wrong-cell', step: 'D4', wrong: `=D1+${cf(2)}`,
        why: 'You added the year 2 cash flow where the year 0 cost belongs. The NPV takes off the cost paid today.',
        fix: 'Add the year 0 cash flow (the cost, with its minus sign) to the PV.' },
      { id: 'npv-from-pi', step: 'D4', wrong: `=D3+${y0}`,
        why: 'You used the profitability index where the present value belongs. The index is a ratio; the NPV needs the PV in money, minus the cost.',
        fix: 'Use the PV of the future cash flows minus the cost.' },
    ];
    if (T >= 2) {
      L.push({ id: 'year2-once', step: 'D1', wrong: longPV((j) => (j === 2 ? 1 : j)),
        why: 'In your long formula the year 2 cash flow is discounted for one year only. It comes two years from now, so it must be divided by (1 + rate) squared.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year.' });
      L.push({ id: 'last-short', step: 'D1', wrong: longPV((j) => (j === T ? T - 1 : j)),
        why: 'In your long formula the last cash flow is discounted one year too few. Its power must be equal to its year.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year.' });
      L.push({ id: 'last-once', step: 'D1', wrong: longPV((j) => (j === T ? 1 : j)),
        why: 'In your long formula the last cash flow is discounted for one year only. Its power must be equal to its year.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year.' });
    }
    return L;
  },
  // </lib pi>
  // <lib multiple-irr>
'multiple-irr': function lib(ex, d, ref) {
    const k = d.at(/Required return/);
    const y0 = d.at(/^Year 0$/), y1 = d.at(/^Year 1$/), y2 = d.at(/^Year 2$/);
    const kn = parseFloat(String(d.raw[k])) * (/%/.test(String(d.raw[k])) ? 1 : 100);
    const fx1 = 'Subtract 1 from the root: the root is 1 + IRR, not the IRR itself.';
    return [
      // ---- D1 / D2: the two IRRs
      { id: 'one-irr-default', step: 'D2', wrong: `=IRR(${y0}:${y2})`,
        why: 'You gave the lower IRR again as the higher one. Here the cash flows change sign twice, so there are two different IRRs. IRR() finds the one closest to its starting guess, and without a guess that is the lower one.',
        fix: 'Give IRR() a high starting guess for the higher IRR, for example IRR(year 0 to year 2, 0.8).' },
      { id: 'higher-is-lower', step: 'D2', wrong: '=D1',
        why: 'You pointed the higher IRR at the lower IRR, so both answers are the same rate. The cash flows change sign twice, so there are two different IRRs.',
        fix: 'Find the second IRR with a high starting guess: IRR(year 0 to year 2, 0.8).' },
      { id: 'simple-return', step: 'D1', wrong: `=(${y1}+${y0})/-${y0}`,
        why: 'You worked out the return of the first year only: the gain divided by the investment (IRR of year 0 and year 1 alone gives the same). That leaves out the payment in year 2, so it is not the IRR of this project. The IRR is the rate that makes the NPV of all three cash flows zero.',
        fix: 'Use IRR(year 0 to year 2, 0) for the lower IRR.' },
      { id: 'irr-no-cost', step: 'D2', wrong: `=IRR(${y1}:${y2})`,
        why: 'Your rate only compares the cash flow of year 1 with the one of year 2. The cost of year 0 is not in it. An IRR is the discount rate at which ALL the cash flows together have an NPV of zero.',
        fix: 'Start the range at year 0: IRR(year 0 to year 2, 0.8).' },
      { id: 'rate-as-irr', step: 'D1', wrong: `=${k}`,
        why: 'You used the required return as the IRR. The required return is what investors ask for; the IRR is the rate that makes this project\'s NPV zero, worked out from its cash flows.',
        fix: 'Use IRR(year 0 to year 2, 0) for the lower IRR.' },
      { id: 'root-not-minus1-low', step: 'D1', wrong: '=D5',
        why: 'You typed the root of the quadratic as the IRR. In the quadratic, x stands for (1 + IRR), so the root is one more than the IRR.',
        fix: fx1 },
      { id: 'root-not-minus1-high', step: 'D2', wrong: '=D6',
        why: 'You typed the root of the quadratic as the higher IRR. In the quadratic, x stands for (1 + IRR), so the root is one more than the IRR.',
        fix: fx1 },
      { id: 'sqrt-sign-swapped', step: 'D2', wrong: '=D5-1', over: { D1: '=D6-1', D2: '=D5-1' },
        why: 'You swapped the plus and minus in front of the square root, so the two IRRs came out the wrong way round: the lower answer holds the higher IRR and the other way round. Because the year 0 cash flow (a) is negative, the plus sign gives the smaller root.',
        fix: 'Put the smaller IRR in the lower IRR cell and the larger in the higher IRR cell.' },
      { id: 'disc-plus', step: 'D1', wrong: `=(-${y1}+SQRT(${y1}^2+4*${y0}*${y2}))/(2*${y0})-1`,
        why: 'Under the square root you added 4·a·c instead of subtracting it. The discriminant is b² − 4·a·c (b = year 1 cash flow, a = year 0, c = year 2), keeping the cash flows\' own signs.',
        fix: 'Use (year 1)² − 4 × (year 0) × (year 2) under the square root.' },
      { id: 'no-2a', step: 'D1', wrong: `=(-${y1}+SQRT(${y1}^2-4*${y0}*${y2}))/${y0}-1`,
        why: 'You divided by a (the year 0 cash flow) instead of 2·a. The quadratic formula divides by 2 times a, so your root is twice too big.',
        fix: 'Divide by 2 × the year 0 cash flow, then subtract 1.' },
      { id: 'no-4ac', step: 'D1', wrong: `=(-${y1}+SQRT(${y1}^2))/(2*${y0})-1`,
        why: 'Under the square root you left out the 4·a·c part. The discriminant is b² − 4·a·c, so the year 0 and year 2 cash flows must be in it too.',
        fix: 'Use (year 1)² − 4 × (year 0) × (year 2) under the square root.' },
      // ---- D7: NPV at the required return
      { id: 'npv-at-low-irr', step: 'D7', wrong: `=NPV(D1,${y1}:${y2})+${y0}`,
        why: 'You discounted at the lower IRR instead of the required return. At an IRR the NPV is zero by definition, so this tells you nothing new.',
        fix: 'Discount at the required return.' },
      { id: 'npv-at-high-irr', step: 'D7', wrong: `=NPV(D2,${y1}:${y2})+${y0}`,
        why: 'You discounted at the higher IRR instead of the required return. At an IRR the NPV is zero by definition, so this tells you nothing new.',
        fix: 'Discount at the required return.' },
      { id: 'rate-whole', step: 'D7', wrong: `=NPV(${kn},${y1}:${y2})+${y0}`,
        why: 'You typed the required return as a whole number instead of a percent, so the cash flows were discounted at a rate a hundred times too high.',
        fix: 'Point to the required return cell (it already holds the percent).' },
      { id: 'npv-no-cost', step: 'D7', wrong: `=NPV(${k},${y1}:${y2})`,
        why: 'You did not add the year 0 cash flow. NPV() only discounts the later cash flows; the money paid today must be added outside it.',
        fix: 'Add the year 0 cash flow after the NPV() part.' },
      { id: 'cost-inside-npv', step: 'D7', wrong: `=NPV(${k},${y0}:${y2})`,
        why: 'You put the year 0 cash flow inside NPV(). NPV() treats its first value as coming in one year, so everything is discounted one year too many.',
        fix: 'Use NPV(rate, year 1 to year 2) and add the year 0 cash flow outside.' },
      { id: 'cost-grown', step: 'D7', wrong: `=NPV(${k},${y1}:${y2})+${y0}*(1+${k})`,
        why: 'You grew the year 0 cash flow by one year of return. It happens today, so it is already in today\'s money and is added as it is.',
        fix: 'Add the year 0 cash flow without multiplying it.' },
      { id: 'npv-grown', step: 'D7', wrong: `=(NPV(${k},${y1}:${y2})+${y0})*(1+${k})`,
        why: 'You multiplied the whole NPV by (1 + rate). That moves it one year into the future, but the NPV must be today\'s value.',
        fix: 'Leave out the ×(1 + rate).' },
      { id: 'year2-once', step: 'D7', wrong: `=${y0}+${y1}/(1+${k})+${y2}/(1+${k})`,
        why: 'The year 2 cash flow is discounted for one year only. It comes two years from now, so divide it by (1 + rate) squared.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year.' },
      { id: 'year2-cubed', step: 'D7', wrong: `=${y0}+${y1}/(1+${k})+${y2}/(1+${k})^3`,
        why: 'The year 2 cash flow is discounted for three years. It comes two years from now, so the power must be 2.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year.' },
      { id: 'year1-squared', step: 'D7', wrong: `=${y0}+${y1}/(1+${k})^2+${y2}/(1+${k})^2`,
        why: 'The year 1 cash flow is discounted for two years. It comes one year from now, so divide it by (1 + rate) once.',
        fix: 'Divide each cash flow by (1 + rate) to the power of its year.' },
      { id: 'cost-sign', step: 'D7', wrong: `=NPV(${k},${y1}:${y2})-${y0}`,
        why: 'The year 0 cash flow already has a minus sign. Subtracting it adds the money paid instead of taking it off.',
        fix: 'Add the year 0 cash flow as it is.' },
      { id: 'no-discount', step: 'D7', wrong: `=${y0}+${y1}+${y2}`,
        why: 'You added the cash flows without discounting. Money in later years is worth less today, so the year 1 and year 2 cash flows must be discounted at the required return.',
        fix: 'Use NPV(required return, year 1 to year 2) plus the year 0 cash flow.' },
      { id: 'drop-year2', step: 'D7', wrong: `=NPV(${k},${y1})+${y0}`,
        why: 'You left the year 2 payment out of the NPV. Every cash flow counts, also the money paid at the end.',
        fix: 'Use the range year 1 to year 2 in NPV().' },
      { id: 'drop-year1', step: 'D7', wrong: `=NPV(${k},${y2})+${y0}`,
        why: 'You left the year 1 cash flow out of the NPV, and NPV() then treats the year 2 cash flow as if it came in year 1.',
        fix: 'Use the range year 1 to year 2 in NPV().' },
      { id: 'cost-wrong-cell', step: 'D7', wrong: `=NPV(${k},${y1}:${y2})+${y1}`,
        why: 'You added the year 1 cash flow where the year 0 cash flow belongs.',
        fix: 'Add the year 0 cash flow after the NPV() part.' },
      { id: 'net-over-cost', step: 'D2', wrong: `=(${y0}+${y1}+${y2})/-${y0}`,
        why: 'You divided the undiscounted net cash by the investment. That is not an IRR: the IRR is the rate that makes the NPV of the cash flows zero.',
        fix: 'Use IRR(year 0 to year 2, 0.8) for the higher IRR.' },
    ];
  },
  // </lib multiple-irr>
  // <lib mutually-exclusive>
'mutually-exclusive': function lib(ex, d, ref) {
    const k = d.at(/Discount rate/);
    const f = parseInt(d.at(/^1$/).slice(1), 10), l = d.rows, N = l - f + 1;
    const kn = parseFloat(String(d.raw[k])) * (/%/.test(String(d.raw[k])) ? 1 : 100);
    const c0 = (C) => `${C}${f - 1}`, rg = (C, a = f, b = l) => `${C}${a}:${C}${b}`;
    const npv = (C) => `NPV(${k},${rg(C)})+${c0(C)}`;
    const longNPV = (C, p) => '=' + c0(C) + Array.from({ length: N }, (_, i) => i + 1).map((j) => `+${C}${f + j - 1}/(1+${k})${p(j) === 1 ? '' : '^' + p(j)}`).join('');
    const num = (c) => { const r = String(d.raw[c]); return parseFloat(r) / (/%/.test(r) ? 100 : 1); };
    const cfs = (C) => Array.from({ length: N + 1 }, (_, i) => num(`${C}${f - 1 + i}`));
    const npvAt = (x, r) => x.reduce((s, v, i) => s + v / (1 + r) ** i, 0);
    const irrOf = (x) => { let lo = -0.99, hi = 10; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (npvAt(x, m) > 0) lo = m; else hi = m; } return lo; };
    const kv = num(k), A = cfs('B'), B = cfs('C');
    const irrConflict = (irrOf(A) > irrOf(B)) !== (npvAt(A, kv) > npvAt(B, kv));
    const L = [
      { id: 'choose-min', step: 'D5', wrong: '=MIN(D1,D2)',
        why: 'You ended up with the LOWER of the two NPVs. The machine to buy is the one that adds the most value today, and that is the one with the higher NPV. The total cash without discounting does not decide this.',
        fix: 'Use MAX of the two NPVs.' },
      { id: 'npv-difference', step: 'D5', wrong: '=MAX(D1,D2)-MIN(D1,D2)',
        why: 'You gave the difference between the two NPVs. The question asks for the NPV of the machine the firm should buy, which is the higher NPV itself.',
        fix: 'Use MAX of the two NPVs.' },
      { id: 'irr-as-answer', step: 'D5', wrong: '=IF(D2>D1,D4,D3)',
        why: 'You gave the IRR of the chosen machine. The answer asked for is its NPV, an amount of money, not a rate.',
        fix: 'Use MAX of the two NPVs.' },
      ...(irrConflict ? [{ id: 'choose-by-irr', step: 'D5', wrong: '=IF(D3>D4,D1,D2)',
        why: 'You chose the machine with the higher IRR. When only one project can be taken, the IRR can rank them wrongly (it ignores size and timing of the cash flows). The right choice is the higher NPV.',
        fix: 'Use MAX of the two NPVs.' }] : []),
      { id: 'sum-of-chosen', step: 'D5', wrong: `=IF(D2>D1,SUM(${c0('C')}:C${l}),SUM(${c0('B')}:B${l}))`,
        why: 'You picked the right machine but gave its plain total cash instead of its NPV. The answer must be the discounted value, the NPV you worked out above.',
        fix: 'Use MAX of the two NPVs.' },
    ];
    const mach = (C, n, nc, ic) => {
      L.push(
        { id: `sum-undiscounted-${n}`, step: nc, wrong: `=SUM(${c0(C)}:${C}${l})`,
          why: `The cash flows of machine ${n} are not discounted: your number is just their total. Money that comes later is worth less today. Look at the rate in your formula: it must be there and point to the cell with the discount rate.${n === 'B' ? ' When you copy the formula of machine A without $ signs, this address moves to the empty cell next to the rate.' : ''}`,
          fix: 'Use NPV() with the discount rate on year 1 to the last year, then add the year 0 cost. Put $ signs in the address of the rate before you copy the formula.' },
        { id: `pi-not-npv-${n}`, step: nc, wrong: `=NPV(${k},${rg(C)})/-${c0(C)}`,
          why: `You worked out the profitability index of machine ${n} (PV of the inflows divided by the cost) instead of its NPV. The NPV is an amount of money: PV of the inflows minus the cost.`,
          fix: 'Add the year 0 cost to the NPV() of the inflows instead of dividing by it.' },
        { id: `annuity-avg-${n}`, step: nc, wrong: `=PV(${k},${N},-AVERAGE(${rg(C)}))+${c0(C)}`,
          why: `You treated machine ${n} as an annuity of its average yearly cash flow. Its cash flows are different each year, and the timing matters: money that comes earlier is worth more. Using the average moves cash between years and gives the wrong value.`,
          fix: 'Discount each yearly cash flow with NPV(rate, year 1 to the last year) and add the year 0 cost.' },
        { id: `cost-inside-${n}`, step: nc, wrong: `=NPV(${k},${c0(C)}:${C}${l})`,
          why: `You put the year 0 cost of machine ${n} inside NPV(). NPV() treats its first value as coming in one year, so the cost and every later cash flow are discounted one year too many.`,
          fix: 'Use NPV(rate, year 1 to the last year) and add the year 0 cost outside it.' },
        { id: `no-cost-${n}`, step: nc, wrong: `=NPV(${k},${rg(C)})`,
          why: `You did not add the year 0 cost of machine ${n}. NPV() only discounts the later cash flows; the money paid today must be added outside it.`,
          fix: 'Add the year 0 cost after the NPV() part.' },
        { id: `cost-twice-${n}`, step: nc, wrong: `=${npv(C)}+${c0(C)}`,
          why: `You added the year 0 cost of machine ${n} twice. The machine is bought once.`,
          fix: 'Add the year 0 cost only once.' },
        { id: `cost-sign-${n}`, step: nc, wrong: `=NPV(${k},${rg(C)})-${c0(C)}`,
          why: 'The year 0 cash flow already has a minus sign. Subtracting it adds the cost instead of taking it off.',
          fix: 'Add the year 0 cash flow as it is.' },
        { id: `cost-grown-${n}`, step: nc, wrong: `=NPV(${k},${rg(C)})+${c0(C)}*(1+${k})`,
          why: 'You grew the year 0 cost by one year of return. It is paid today, so it is already in today\'s money.',
          fix: 'Add the year 0 cost without multiplying it.' },
        { id: `pv-grown-${n}`, step: nc, wrong: `=NPV(${k},${rg(C)})*(1+${k})+${c0(C)}`,
          why: 'You multiplied the PV of the inflows by (1 + rate). NPV() already gives today\'s value; multiplying moves it one year into the future.',
          fix: 'Use NPV(rate, year 1 to the last year) as it is, plus the year 0 cost.' },
        { id: `pv-extra-disc-${n}`, step: nc, wrong: `=NPV(${k},${rg(C)})/(1+${k})+${c0(C)}`,
          why: 'You discounted the PV of the inflows one more year. NPV() already brings the year 1 cash flow back to today, so dividing again goes one year too far.',
          fix: 'Use NPV(rate, year 1 to the last year) as it is, plus the year 0 cost.' },
        { id: `rate-whole-${n}`, step: nc, wrong: `=NPV(${kn},${rg(C)})+${c0(C)}`,
          why: 'You typed the discount rate as a whole number instead of a percent, so the cash flows were discounted at a rate a hundred times too high.',
          fix: 'Point to the discount rate cell (it already holds the percent).' },
        { id: `rate-tenth-${n}`, step: nc, wrong: `=NPV(${k}/10,${rg(C)})+${c0(C)}`,
          why: 'You typed the discount rate with the decimal point in the wrong place, so it is ten times too small.',
          fix: 'Point to the discount rate cell instead of typing it.' },
        { id: `drop-last-${n}`, step: nc, wrong: `=NPV(${k},${rg(C, f, l - 1)})+${c0(C)}`,
          why: `Your NPV range for machine ${n} stops one year early, so the last inflow is left out. Every year of the machine's life counts.`,
          fix: 'Make the range run from year 1 to the last year.' },
        { id: `last-short-${n}`, step: nc, wrong: longNPV(C, (j) => (j === N ? N - 1 : j)),
          why: 'In your long formula the last inflow is discounted one year too few. The power of (1 + rate) must equal the year of the cash flow.',
          fix: 'Divide each cash flow by (1 + rate) to the power of its year, or use NPV().' },
        { id: `year2-once-${n}`, step: nc, wrong: longNPV(C, (j) => (j === 2 ? 1 : j)),
          why: 'In your long formula the year 2 inflow is discounted for one year only. It comes two years from now, so divide it by (1 + rate) squared.',
          fix: 'Divide each cash flow by (1 + rate) to the power of its year, or use NPV().' },
        { id: `rate-as-irr-${n}`, step: ic, wrong: `=${k}`,
          why: 'You used the discount rate as the IRR. The discount rate is what the firm asks for; the IRR is the rate that makes this machine\'s NPV zero, worked out from its cash flows.',
          fix: 'Use IRR(year 0 to the last year) of this machine.' },
        { id: `avg-return-${n}`, step: ic, wrong: `=AVERAGE(${rg(C)})/-${c0(C)}`,
          why: 'You divided the average yearly cash flow by the cost. That is not the IRR: it ignores when the cash comes and that the cost must be paid back. The IRR is the rate that makes the NPV zero.',
          fix: 'Use IRR(year 0 to the last year) of this machine.' },
        { id: `payback-ratio-${n}`, step: ic, wrong: `=-${c0(C)}/AVERAGE(${rg(C)})`,
          why: 'You divided the cost by the average yearly cash flow. That is a payback time in years, not a rate of return. The IRR is the rate that makes the NPV zero.',
          fix: 'Use IRR(year 0 to the last year) of this machine.' },
        { id: `year1-over-cost-${n}`, step: ic, wrong: `=${C}${f}/-${c0(C)}`,
          why: 'You divided the year 1 cash flow by the cost. That is only the first year\'s return and ignores the later years. The IRR is the rate that makes the NPV of all the cash flows zero.',
          fix: 'Use IRR(year 0 to the last year) of this machine.' },
        { id: `irr-rounded-${n}`, step: ic, wrong: `=ROUND(IRR(${c0(C)}:${C}${l}),2)`,
          why: 'You typed the IRR rounded to a whole percent. That is too rough for the answer.',
          fix: 'Point to IRR(year 0 to the last year) instead of typing a rounded number.' },
      );
      if (N >= 4) L.push({ id: `drop-last-two-${n}`, step: nc, wrong: `=NPV(${k},${rg(C, f, l - 2)})+${c0(C)}`,
        why: `Your NPV range for machine ${n} stops two years early, so the last inflows are left out. Every year of the machine's life counts.`,
        fix: 'Make the range run from year 1 to the last year.' });
    };
    mach('B', 'A', 'D1', 'D3');
    mach('C', 'B', 'D2', 'D4');
    return L;
  },
  // </lib mutually-exclusive>
};
// ==== more: other layouts and more mistakes ====
// ---- helpers for the extra part below (other layouts and mistakes that come together)
// rows [id, formula, why, fix] -> library entries of one step
const at = (step, rows, pre = '') => rows.map(([id, f, why, fix]) => ({ id: pre + id, step, wrong: '=' + f, why, fix }));
// pairs that cancel each other: together they give the right number again
const CANCEL = new Set(`revenue-as-cash-flow+rate-whole-number~D3 revenue-as-cash-flow+rate-whole-number resale-left-out+resale-spread resale-left-out+resale-spread~D2 resale-left-out+resale-spread~D3 resale-spread+resale-left-out~D3 aar-all-years+income-per-life aar-minus-dep+cash-flow-as-income aar-net-of-tax-again+book-after-tax aar-net-of-tax-again+no-tax aar-over-cost-minus-dep+dep-whole-cost aar-spread-again+income-all-years aar-spread-again+total-minus-cost cost-discounted-n+return-each-year cost-in-fv+return-each-year d1-cost-plus~H2 dep-after-tax+tax-before-dep~D4 dep-twice+dep-of-average~D4 dep-whole-cost+book-minus-dep~D4 high-minus+q-no-square high-plus-required+q-no-square higher-is-lower+q-no-square irr-root+cost-each-year irr-root+equipment-as-cost irr-root+reversed m1-inverse+q-no-square m1-inverse+q-square-only m1-plus-one+q-no-square m1-reversed+q-no-square m2-inverse+q-no-square m2-plus-one+q-no-square m2-reversed+q-no-square npv-cost-twice+cost-added npv-no-cost+cost-in-pv pi-discounted+pv-grown pi-minus-one+cost-added pi-npv-over-cost+cost-added pi-plus-one+cost-in-pv q-no-square+r1-b-sign~D1 q-no-square+r1-by-c~D1 q-no-square+r1-no-bracket-bottom~D1 q-no-square+r1-no-bracket-top~D1 q-no-square+r1-no-two~D1 q-no-square+r1-plus-cost~D1 q-no-square+r2-b-sign~D2 q-no-square+r2-by-c~D2 q-no-square+r2-no-bracket-bottom~D2 q-no-square+r2-no-bracket-top~D2 q-no-square+r2-no-two~D2 q-no-square+r2-plus-cost~D2 q-no-square~D1 q-no-square~D2 resale-off-cost+resale-twice reward-as-rate+rf-twice root-not-minus1-high+q-no-square root-not-minus1-low+q-no-square sqrt-sign-swapped+q-no-square tax-on-gross+dep-after-tax~D4 tax-twice+book-after-tax~D4`.split(' '));
// not shown in a later cell: there another mistake with the same number is more likely
const NOLIFT = new Set(['next-r', 'd1-grown-at-r', 'flat-dividends']);
// the first sentence of a reason: enough when a second mistake is explained next to it
const brief = (w) => (/^.*?[.!?](?=\s|$)/.exec(w) || [w])[0];
const overOf = (e) => e.over || { [e.step]: e.wrong };
// A student often writes several steps in one cell. grow: the same mistakes of the steps `ups`, seen in the later cell t,
// and two mistakes together in t.
const grow = (cells, lib, t, ups, own = true) => {
  const U = lib.filter((e) => ups.includes(e.step) && !(e.over && e.over[t])), T = own ? lib.filter((e) => e.step === t && !e.nopair) : [], out = [];
  // write the formula of t with data cells only, so it does not change when another mistake is found in an earlier cell
  const flat = (over) => { const all = { ...cells, ...over }; let bad = false;
    const go = (f, k) => { if (k > 12 || f.length > 900) bad = true; return bad ? '0' : f.replace(/[A-Z]\d+:[A-Z]\d+|[A-Z]\d+/g, (r) => { if (r.includes(':')) { if (r.split(':').some((q) => all[q] !== undefined)) bad = true; return r; } return all[r] === undefined ? r : `(${go(String(all[r]).slice(1), k + 1)})`; }); };
    const f = go(String(over[t]).slice(1), 0); return bad ? over : { ...over, [t]: '=' + f }; };
  const put = (id, over0, why, fix) => { if (CANCEL.has(id)) return; const over = flat(over0); out.push({ id, step: t, wrong: over[t], over, why, fix }); };
  if (own !== 'pairs') U.forEach((a) => NOLIFT.has(a.id) || put(`${a.id}~${t}`, { ...overOf(a), [t]: cells[t] }, a.why, a.fix));
  U.forEach((a) => T.forEach((b) => { const o = overOf(a), p = overOf(b); if (!Object.keys(o).some((c) => p[c])) put(`${b.id}+${a.id}`, { ...o, ...p }, `${b.why} An earlier step is wrong too: ${brief(a.why)}`, `${a.fix} ${b.fix}`); }));
  if (own === 0 || own === 'pairs') return out; // no two mistakes that both come before t
  U.forEach((a, i) => U.slice(i + 1).forEach((b) => { const o = overOf(a), p = overOf(b); if (a.step !== b.step && !Object.keys(o).some((c) => p[c])) put(`${a.id}+${b.id}~${t}`, { ...o, ...p, [t]: cells[t] }, `Two things are wrong on the way to this number. First: ${brief(a.why)} Second: ${brief(b.why)}`, `${a.fix} ${b.fix}`); }));
  return out;
};
// the cells in the order of the work: a cell comes after the cells it uses
const inOrder = (cells) => {
  const out = {}, uses = (f) => { const s = new Set(); String(f).replace(/([A-Z])(\d+)(?::([A-Z])(\d+))?/g, (_, a, b, c, d) => { if (!c) s.add(a + b); else for (let x = a.charCodeAt(0); x <= c.charCodeAt(0); x++) for (let y = +b; y <= +d; y++) s.add(String.fromCharCode(x) + y); return ''; }); return s; };
  const go = (c, up) => { if (out[c] !== undefined || up.includes(c)) return; uses(cells[c]).forEach((q) => { if (cells[q] !== undefined) go(q, [...up, c]); }); out[c] = cells[c]; };
  Object.keys(cells).forEach((c) => go(c, [])); return out;
};
// one other layout. plan: [[t, [earlier steps], own, from], ...] for grow. own: false = no pairs with t's own mistakes,
// 0 = single mistakes only, 'pairs' = no single ones; from = another list of mistakes
const layout = (ref, base, alt, names, lib, plan = []) => {
  const cells = inOrder({ ...ref.cells, ...alt }), all = [...lib, ...base];
  return { alt: cells, names, lib: [...lib, ...plan.flatMap(([t, ups, own, from]) => grow(cells, from || all, t, ups, own))] };
};
// order of the entries of one step. Plain mistakes come before the same mistake seen in a later cell and before two
// mistakes together. In the other layouts a mistake from an earlier cell comes first: then a sheet that carries one
// mistake through several cells is not read as a new mistake in the later cell.
const rank = (list, first) => { const k = (e) => (/\+/.test(e.id) ? 2 : /~/.test(e.id) ? (first ? 0 : 1) : first ? 1 : 0); return [0, 1, 2].flatMap((r) => list.filter((e) => k(e) === r)); };
// place: { alt: ids that stand only in the first other layout (there they do not hide a mistake with the same number in a
// later answer), top: ids that come first in their step, drop: ids that are replaced by a better text }
const join = (L, M, place = {}) => {
  const has = (k) => { const S = new Set((place[k] || '').split(' ')); return (e) => e.id.split(/[+~]/).some((p) => S.has(p)); }, inAlt = has('alt'), top = has('top'), drop = has('drop');
  const own = (e) => !/from-two$/.test(e.id); // this one is only for a sheet that does everything in one cell
  const later = (e) => e.id.includes('+') || inAlt(e); // two mistakes together also stand only in the first other layout
  const E0 = [...L, ...M.filter((e) => !e.alt)].filter((e) => !drop(e)), E = [...E0.filter(top), ...E0.filter((e) => !top(e))], A = M.filter((e) => e.alt);
  if (!A.length) return rank(E, false);
  return [...rank(E.filter((e) => !later(e)), false), ...A.map((a, i) => ({ ...a, lib: rank([...a.lib.filter((e) => !drop(e)), ...(a.bare ? [] : E.filter((e) => own(e) && (!i || !later(e))))], true) }))];
};
// ---- a table with a discount factor and a present value for every year. c = [year 0, year 1, ...] data cells
// fc / vc: columns for the factors and the present values, first year in row 21
const table = (r, c, ans, fc, vc, who = '', ownF = true) => { // lib: the same slip in every year, single: a slip in one year
  const T = c.length - 1, F = (t) => `${fc}${20 + t}`, V = (t) => `${vc}${20 + t}`, ys = Array.from({ length: T }, (_, i) => i + 1);
  const cells = {}, names = {}, lib = [], single = [];
  ys.forEach((t) => {
    if (ownF) { cells[F(t)] = `=1/(1+${r})^${t}`; names[F(t)] = `Discount factor of year ${t}: 1 divided by (1 + rate) to the power of ${t}`; }
    cells[V(t)] = `=${c[t]}*${F(t)}`; names[V(t)] = `Present value of the year ${t} cash flow${who}: the cash flow times the discount factor`;
  });
  const fixT = 'Divide each cash flow by (1 + rate)^year. The power is the year of that cash flow.';
  const all = (id, f, why, fix = fixT, S = 1) => { // S: the first year that shows the slip
    if (ownF && !/less|once|from/.test(id)) lib.push({ id, step: F(S), over: Object.fromEntries(ys.map((t) => [F(t), '=' + f(t)])), why, fix });
    lib.push({ id: id + '-pv' + who.slice(-1), step: V(S), over: Object.fromEntries(ys.map((t) => [V(t), `=${c[t]}*(${f(t)})`])), why, fix });
  };
  if (T > 1) all('tab-simple', (t) => `1/(1+${r}*${t})`, 'You multiplied the rate by the year. That is simple interest. Discounting works with compound interest: each year you divide by (1 + rate) once more.', fixT, 2);
  if (T > 1) all('tab-once', () => `1/(1+${r})`, 'You divided every cash flow by (1 + rate) only once. Money that comes later must be discounted once for every year.', fixT, 2);
  all('tab-power-more', (t) => `1/(1+${r})^${t + 1}`, 'You discounted every cash flow one year too much. The cash flow of year 1 is one year away from today, so its power is 1.');
  all('tab-power-less', (t) => `1/(1+${r})^${t - 1}`, 'You discounted every cash flow one year too little, so the cash flow of year 1 is not discounted at all. It is one year away from today, so its power is 1.');
  all('tab-grown', (t) => `(1+${r})^${t}`, 'You multiplied by (1 + rate) to the power of the year. That moves money forward in time. To bring later money back to today you divide.');
  if (T > 1) all('tab-power-on-rate', (t) => `1/(1+${r}^${t})`, 'You put the power on the rate only. The power belongs to the whole bracket (1 + rate).', fixT, 2);
  all('tab-minus-rate', (t) => `(1-${r})^${t}`, 'You took the rate off as a percent for every year. Discounting is not the same as taking a percent off: it means dividing by (1 + rate).');
  all('tab-whole', (t) => `1/(1+${r}*100)^${t}`, 'You used the rate as a whole number and not as a percent, so almost nothing is left of the cash flows.', 'Use the rate as a percent, from its cell.');
  if (T > 2) all('tab-last-power', () => `1/(1+${r})^${T}`, 'You discounted all the cash flows over all the years, as if all the money came in the last year. Each cash flow has its own year.');
  lib.push({ id: 'tab-no-brackets' + who.slice(-1), step: V(1), over: Object.fromEntries(ys.map((t) => [V(t), `=${c[t]}/1+${r}^${t}`])), why: 'The cash flows are not discounted: your numbers are the cash flows themselves. Money of a later year is worth less today, so each one must be divided by the whole (1 + rate), with brackets, once for every year.', fix: 'Write cash flow / (1 + rate)^year, with the brackets.' });
  // the address of the rate had no $ signs, so it moved down with every row
  if (T > 1) {
    const say = 'You copied the formula down, but the address of the rate has no $ signs. So it moved down in every row, and the later years no longer use the rate.', fx = 'Put $ signs in the address of the rate, so that every row uses the same cell. Then copy the formula down.';
    const all2 = (id, g, S = 2, why = say) => lib.push({ id: id + who.slice(-1), step: V(S), over: Object.fromEntries(ys.filter((t) => t >= S).map((t) => [V(t), '=' + g(t)])), why, fix: fx });
    if (T > 2) all2('tab-rate-empty', (t) => c[t], 2, 'Only year 1 is discounted. From year 2 on your cells still show the full cash flows, because the rate is missing there. This happens when a formula is copied down and the address of the rate has no $ signs: then it moves on to empty cells.');
    const below = (t, k) => { const q = r[0] + (+r.slice(1) + t - k); return c.includes(q) ? `${c[t]}/(1+${q})^${t}` : c[t]; };
    if (c[0] === r[0] + (+r.slice(1) + 1)) { all2('tab-rate-slides', (t) => below(t, 1)); all2('tab-rate-slides-early', (t) => below(t, 0), 1); }
  }
  ys.forEach((t) => {
    const one = (id, f, why, fix = fixT) => single.push({ id: `${id}-y${t}${who.slice(-1)}`, step: V(t), wrong: '=' + f, why, fix, nopair: true });
    if (t > 1) one('one-less', `${c[t]}/(1+${r})^${t - 1}`, `You discounted the cash flow of year ${t} one year too little. Its power is the number of its year.`);
    if (t > 2) one('one-once', `${c[t]}/(1+${r})`, `You discounted the cash flow of year ${t} for one year only. Its power is the number of its year.`);
    one('one-more', `${c[t]}/(1+${r})^${t + 1}`, `You discounted the cash flow of year ${t} one year too much. Its power is the number of its year.`);
    one('one-raw', c[t], `The cash flow of year ${t} is not discounted: your cell still shows the full amount. Look at the rate in this formula: it must be there, and it must point to the cell that holds the rate. When you copy a formula down without $ signs, this address moves on to an empty cell.`, 'Divide by (1 + rate)^year, with $ signs in the address of the rate cell.');
    one('one-bracket', `${c[t]}/1+${r}${t > 1 ? '^' + t : ''}`, `The brackets around (1 + rate) are missing in year ${t}. Without them you divide by 1, so this cash flow is not discounted.`, 'Write cash flow / (1 + rate)^year, with the brackets.');
    one('one-grown', `${c[t]}*(1+${r})^${t}`, `You multiplied the cash flow of year ${t} by (1 + rate). To bring later money back to today you divide.`);
    if (t > 1) one('one-simple', `${c[t]}/(1+${r}*${t})`, `In year ${t} you multiplied the rate by the year. That is simple interest. Use the year as the power.`);
  });
  // one more layout with the same cells: only one year has the slip
  const again = (ref, base, cs, nm) => layout(ref, base, cs, nm, single, [[ans, [V(1), V(2)], 0, lib]]);
  return { cells, names, lib, single, V, T, sum: `SUM(${V(1)}:${V(T)})`, plan: [[ans, [V(1), V(2)], 'pairs'], [ans, ys.map(V), 0, single]], again };
};
// ---- a column with the cash flows that go into the NPV and the IRR (year 0 in row 41). Students change them there.
const used = (r, c, ans, col, who = '') => {
  const T = c.length - 1, Z = (t) => `${col}${41 + t}`, ys = Array.from({ length: T }, (_, i) => i + 1), id2 = who.slice(-1);
  const cells = {}, names = {}, lib = [], now = [];
  c.forEach((q, t) => { cells[Z(t)] = `=${q}`; names[Z(t)] = `Cash flow of year ${t}${who} that goes into the NPV: the same as in the question`; });
  const rng = `${Z(1)}:${Z(T)}`;
  cells[ans] = `=NPV(${r},${rng})+${Z(0)}`;
  const all = (id, f, why, fix, S = 1) => {
    const o = Object.fromEntries(ys.map((t) => [Z(t), '=' + f(t)]));
    if (S === 1) lib.push({ id: id + id2, step: Z(S), over: o, why, fix }); // else year 1 looks right: only the total shows it
    if (id === 'average-flows') lib.splice(lib.findIndex((e) => e.id === id + id2), 1); // seen in the NPV itself
    const zs = ys.map((t) => `(${f(t)})/(1+${r})^${t}`).join('+');
    now.push({ id: `${id}${id2}~now`, step: ans, wrong: `=${zs}+${c[0]}`, why, fix, nopair: true });
    lib.push({ id: `${id}-nocost${id2}`, step: ans, over: { ...o, [ans]: `=NPV(${r},${rng})` }, why: `${why} And in year 0 the cost itself is not subtracted.`, fix: `${fix} Then add the year 0 cost as it is.` });
    lib.push({ id: `${id}-raw${id2}`, step: ans, over: { ...o, [ans]: `=SUM(${rng})+${Z(0)}` }, why: `${why} And you added the years without discounting them.`, fix: `${fix} Then use NPV on them and add the year 0 cost.` });
  };
  const keep = 'Leave the yearly cash flows as they are.';
  all('spread-cost', (t) => `${c[t]}+${c[0]}/${T}`, 'You took an equal part of the cost off every yearly cash flow. The cost is paid today, all at once, so it belongs in year 0 only.', keep);
  all('take-return', (t) => `${c[t]}+${c[0]}*${r}`, 'You took a yearly required return on the cost off every cash flow. Discounting already takes care of the required return, so it is counted twice.', keep);
  all('take-both', (t) => `${c[t]}+${c[0]}*${r}+${c[0]}/${T}`, 'You took a part of the cost and a yearly return on the cost off every cash flow. The NPV already does both: it subtracts the cost in year 0 and it discounts.', keep);
  all('take-percent', (t) => `${c[t]}*(1-${r})`, 'You took the rate off every cash flow as a percent before discounting. The rate belongs only in the discounting.', keep);
  if (T > 1) all('average-flows', () => `AVERAGE(${c[1]}:${c[T]})`, 'You used the average cash flow for every year. The cash flows differ, and money that comes early is worth more, so each year needs its own cash flow.', keep);
  if (T > 1) { all('all-year1', () => c[1], 'You used the cash flow of year 1 for every year. Each year has its own cash flow.', 'Use the cash flow of each year. When you copy a formula, do not lock the cell with $ signs.', 2);
    all('running', (t) => ys.slice(0, t).map((j) => c[j]).join('+'), 'You used the total of all the cash flows so far in every year. Then the early cash flows are counted again and again.', 'Use only the cash flow of the year itself.', 2);
    lib.push({ id: 'running-with-cost' + id2, step: ans, wrong: `=${c[0]}+${ys.map((t) => `(${c.slice(0, t + 1).join('+')})/(1+${r})^${t}`).join('+')}`, why: 'You discounted the running totals with the cost in them. An NPV discounts the cash flow of each year alone, so here the cost is counted many times.', fix: 'Use only the cash flow of the year itself.' }); }
  ys.forEach((t) => { for (const [q, w] of [[t - 1, 'the year before'], [t + 1, 'the next year']]) if (q > 0 && q <= T) lib.push({ id: `row-${q < t ? 'up' : 'down'}-y${t}${id2}`, step: ans, over: { [Z(t)]: `=${c[q]}`, [ans]: cells[ans] }, why: `In year ${t} you used the cash flow of ${w}. Each year needs its own cash flow.`, fix: 'Use the cash flow from the same row.' }); });
  return { cells, names, lib, now, Z, rng, T };
};
// the rate from a straight line between two trial rates: r = lists of rate pairs
const lines = (step, npv, own) => {
  const P = [[0, 0.05], [0, 0.1], [0, 0.2], [0, 0.25], [0, 0.3], [0.05, 0.1], [0.05, 0.15], [0.05, 0.2], [0.05, 0.25], [0.05, 0.3], [0.1, 0.15], [0.1, 0.2], [0.1, 0.25], [0.1, 0.3], [0.1, 0.4], [0.1, 0.5], [0.15, 0.2], [0.15, 0.25], [0.15, 0.3], [0.2, 0.25], [0.2, 0.3], ...(own ? [[own, 0.15], [own, 0.2], [own, 0.25], [own, 0.3], [own, 0.4], [own, 0.5], [0, own]] : [])];
  return P.map(([a, b], i) => ({ id: `line-${i + 1}`, step, wrong: `=${a}+(${npv(a)})/((${npv(a)})-(${npv(b)}))*(${b}-${a})`, nopair: true,
    why: 'You tried two rates and drew a straight line between their NPVs. The NPV does not change in a straight line when the rate changes, so this is only an estimate.', fix: 'Use IRR on the cash flows from year 0 to the last year. It finds the exact rate.' }));
};
const yearCells = (d) => { const c = []; for (let t = 0; d.has(new RegExp('^Year ' + t + '$')); t++) c.push(d.at(new RegExp('^Year ' + t + '$'))); return c; };
const more = {
  'aar': (ex, d, ref, base) => {
    const I = d.at(/Investment/), n = d.at(/Life/), P = d.at(/Profit before/), t = d.at(/Tax rate/), N = +d.raw[n];
    const f1 = 'Divide the investment by its life in years.', f2 = 'First take depreciation off the profit. Then keep (1 minus tax rate) of what is left.', f3 = 'The value starts at the cost and ends at 0, so the average is the cost divided by 2.', f4 = 'Divide the net income of one year by the average book value.';
    const list = [
      ...at('D1', [
        ['dep-year-more', `${I}/(${n}+1)`, 'You divided the investment by one year more than its life. The value falls to 0 over the years of its life.', f1],
        ['dep-of-average', `${I}/2/${n}`, 'You spread only half of the investment over the years. Depreciation is spread over the full cost; only the average book value uses half of it.', f1],
        ['dep-tax-part', `${I}*${t}/${n}`, 'You multiplied the depreciation by the tax rate. That is only the tax that depreciation saves. The full depreciation comes off the profit.', f1],
        ['dep-minus-profit', `(${I}-${P})/${n}`, 'You took the profit off the investment before you spread it. Depreciation spreads the full cost of the investment.', f1],
      ]),
      ...at('D2', [
        ['cash-flow-as-income', `(${P}-D1)*(1-${t})+D1`, 'Your number is the cash flow after tax: depreciation is added back. The net income is the profit after depreciation and after tax, so depreciation stays subtracted.', f2],
        ['tax-on-dep-only', `${P}-D1*(1-${t})`, 'The brackets around profit minus depreciation are missing, so only the depreciation is multiplied by (1 minus tax rate). The tax must come off the whole profit after depreciation.', 'Put brackets around profit minus depreciation, then multiply by (1 minus tax rate).'],
        ['dep-added', `(${P}+D1)*(1-${t})`, 'You added depreciation to the profit. Depreciation is a cost: the investment loses value every year. It makes the income smaller.', f2],
        ['tax-divided', `(${P}-D1)/(1-${t})`, 'You divided by (1 minus tax rate). That makes the income bigger than before tax. After tax only (1 minus tax rate) of it is left, so you multiply.', f2],
        ['tax-added', `(${P}-D1)*(1+${t})`, 'You added the tax to the profit. Tax is money the company pays, so it makes the income smaller.', f2],
        ['total-minus-cost', `(${P}*${n}-${I})*(1-${t})`, 'You worked out the net income of all the years together. The question asks for one year.', f2],
      ]),
      ...at('D3', [
        ['book-after-one', `${I}-D1`, 'You used the book value after the first year. The return needs the average value over the whole life.', f3],
        ['book-minus-income', `(${I}-D2)/2`, 'You took the net income off the investment. The book value falls by depreciation, not by the income, and it ends at 0.', f3],
        ['book-plus-income', `(${I}+D2)/2`, 'You averaged the investment and the net income. The average book value is the average of the start value and the end value, which is 0.', f3],
      ]),
      ...at('D4', [
        ['aar-all-years', `D2*${n}/D3`, 'You divided the net income of all the years together by the average book value. The accounting return is a return per year, so it needs the income of one year.', f4],
        ['aar-spread-again', `D2/D3/${n}`, 'You divided the return by the number of years. The net income is already the income of one year.', f4],
        ['aar-percent', 'D2/D3*100', 'You multiplied by 100. The sheet reads the number as a share, so the return is then 100 times too big.', 'Leave out the times 100. Use the percent format if you want to see a percent.'],
        ['aar-minus-dep', '(D2-D1)/D3', 'You took depreciation off the net income. It is already taken off in the net income, so it is counted twice.', f4],
        ['aar-minus-one', 'D2/D3-1', 'You subtracted 1. That is for a price at the end compared with a price at the start. Here income divided by value is already the return.', f4],
        ['aar-net-of-tax-again', `D2*(1-${t})/D3`, 'You took the tax off a second time. The net income is already after tax.', f4],
      ]),
    ];
    const all = [...base, ...list], out = [...list];
    out.push(layout(ref, all, { H1: `=${P}-D1`, H2: `=H1*${t}`, D2: '=H1-H2' }, { H1: 'Profit after depreciation, before tax: profit minus the yearly depreciation', H2: 'Tax: the tax rate times the profit after depreciation' }, [
      ...at('H1', [
        ['ebit-whole-cost', `${P}-${I}`, 'You took the whole investment off the profit of one year. One year only carries its part of the cost: the yearly depreciation.', 'Subtract the yearly depreciation.'],
        ['ebit-plus', `${P}+D1`, 'You added depreciation to the profit. Depreciation is a cost, so it makes the profit smaller.', 'Subtract the yearly depreciation.'],
        ['ebit-reversed', `D1-${P}`, 'You subtracted the other way round. Start from the profit and take depreciation off.', 'Use profit minus depreciation.'],
      ]),
      ...at('H2', [
        ['tax-on-gross', `${P}*${t}`, 'You took the tax on the profit before depreciation. Depreciation is a cost, so the company only pays tax on what is left after it.', 'Use the tax rate times the profit after depreciation.'],
        ['tax-on-dep', `D1*${t}`, 'You took the tax on the depreciation. The company pays tax on its profit after depreciation.', 'Use the tax rate times the profit after depreciation.'],
        ['tax-on-cost', `${I}*${t}`, 'You took the tax on the investment. The company pays tax on its profit, not on what it buys.', 'Use the tax rate times the profit after depreciation.'],
        ['tax-is-rate', `${t}`, 'You subtracted the tax rate itself. The tax is an amount of money: the rate times the profit.', 'Use the tax rate times the profit after depreciation.'],
      ]),
    ], [['D2', ['H1', 'H2'], false], ['D4', ['D1', 'D2', 'D3', 'H1', 'H2']]]));
    if (N > 1 && N < 15) {
      const c = { H20: `=${I}` }, nm = { H20: 'Book value today: the cost of the investment' };
      for (let y = 1; y <= N; y++) { c[`H${20 + y}`] = `=H${19 + y}-D1`; nm[`H${20 + y}`] = `Book value at the end of year ${y}: the value one year earlier minus depreciation`; }
      const L = `H${20 + N}`, B = `H${19 + N}`, ys = Array.from({ length: N }, (_, i) => i + 1); c.D3 = `=AVERAGE(H20:${L})`; nm.D3 = 'Average book value: the average of the book values from today to the end of the life';
      const f = 'Average all the book values, from the cost today to 0 at the end.', col = (g) => Object.fromEntries(ys.map((y) => [`H${20 + y}`, '=' + g(y)]));
      out.push(layout(ref, all, c, nm, [
        ...at('D3', [
          ['book-ends-only', `AVERAGE(H21:${L})`, 'You averaged only the book values at the END of each year. The start value, the full cost, is missing, so the average is too low.', f],
          ['book-starts-only', `AVERAGE(H20:${B})`, 'You averaged only the book values at the START of each year. The value at the end of the life, 0, is missing, so the average is too high.', f],
          ['book-sum', `SUM(H20:${L})`, 'You added the book values. The return needs their average.', f],
          ['book-sum-life', `SUM(H20:${L})/${n}`, 'You divided the total of the book values by the number of years. There is one value more than there are years, because the value today counts too.', f],
        ]),
        ...at('D4', [
          ['aar-year-by-year', `(${ys.map((y) => `D2/H${19 + y}`).join('+')})/${n}`, 'You divided the income by the book value at the start of each year and averaged those yearly returns. The average accounting return is one division: net income divided by the average book value.', f4],
          ['aar-year-by-mid', `(${ys.map((y) => `D2/AVERAGE(H${19 + y},H${20 + y})`).join('+')})/${n}`, 'You worked out a return for each year and averaged those. The average accounting return is one division: net income divided by the average book value.', f4],
        ]),
        // the return itself is right, it only carries the wrong average
        ...[['ends', `AVERAGE(H21:${L})`, 'low'], ['starts', `AVERAGE(H20:${B})`, 'high']].map(([q, f0, w]) => ({ id: `carries-${q}`, step: 'D4', over: { D3: '=' + f0, D4: '=D2/D3' }, why: `This return is wrong because it uses the average book value, and that average is too ${w}.`, fix: 'Correct the average book value first. Then this return is net income divided by it.' })),
        { id: 'book-percent-off', step: L, over: col((y) => `H${19 + y}*(1-1/${n})`), why: 'You took the same percent off the book value each year. The investment is depreciated in a straight line: the same amount of money every year.', fix: 'Subtract the yearly depreciation from the value one year earlier.' },
        { id: 'book-falls-by-income', step: L, over: col((y) => `H${19 + y}-D2`), why: 'You took the net income off the book value each year. The book value falls by depreciation.', fix: 'Subtract the yearly depreciation from the value one year earlier.' },
      ], [['D4', ['D3', L], 'pairs']]));
    }
    return out;
  },
  'crossover': (ex, d, ref, base) => {
    const N = d.rows, T = N - 2, A = [], B = []; for (let i = 2; i <= N; i++) { A.push('B' + i); B.push('C' + i); }
    const ys = A.map((_, i) => i), D = (t) => 'D' + (t + 2), rA = `B3:B${N}`, rB = `C3:C${N}`;
    const fD = 'In every row: plan A cash flow minus plan B cash flow of the same year.', f2 = 'Take the IRR of all the yearly differences, from year 0 to the last year.', f3 = 'Discount the cash flows of year 1 to the last year with the crossover rate, then add the year 0 cash flow as it is.';
    const row = (S, sg) => ys.flatMap((t) => at(S(t), [
      ['plus-y' + t, sg > 0 ? `${A[t]}+${B[t]}` : `${B[t]}+${A[t]}`, `In year ${t} you added the two plans. The crossover rate needs the difference between them.`, fD],
      ...(t ? [['b-row-up-y' + t, sg > 0 ? `${A[t]}-${B[t - 1]}` : `${B[t - 1]}-${A[t]}`, `In year ${t} you used plan B of the year before. Both cash flows must come from the same year.`, fD],
        ['a-row-up-y' + t, sg > 0 ? `${A[t - 1]}-${B[t]}` : `${B[t]}-${A[t - 1]}`, `In year ${t} you used plan A of the year before. Both cash flows must come from the same year.`, fD]] : []),
      ...(t < T ? [['b-row-down-y' + t, sg > 0 ? `${A[t]}-${B[t + 1]}` : `${B[t + 1]}-${A[t]}`, `In year ${t} you used plan B of the next year. Both cash flows must come from the same year.`, fD]] : []),
      ...(t ? [['only-a-y' + t, sg > 0 ? A[t] : `-${A[t]}`, `In year ${t} you used plan A alone. You forgot to subtract plan B.`, fD],
        ['only-b-y' + t, sg > 0 ? `-${B[t]}` : B[t], `In year ${t} you used plan B alone. The difference needs both plans.`, fD],
        ['flipped-y' + t, sg > 0 ? `${B[t]}-${A[t]}` : `${A[t]}-${B[t]}`, `In year ${t} you subtracted the other way round than in the other years. Keep the same direction in every row.`, fD]] : []),
    ]));
    const cols = (S, sg) => { const L = S(T), o = (g) => Object.fromEntries(ys.map((t) => [S(t), '=' + g(t)])), s = sg > 0 ? '' : '-'; const x = sg > 0 ? (t) => `(${A[t]}-${B[t]})` : (t) => `(${B[t]}-${A[t]})`; return [
      { id: 'col-plus', step: L, over: o((t) => `${A[t]}+${B[t]}`), why: 'You added the two plans in every year. The crossover rate is about the difference between them.', fix: fD },
      { id: 'col-locked', step: L, over: Object.fromEntries(ys.slice(1).map((t) => [S(t), '=' + x(1)])), why: 'Every row uses the cash flows of year 1. The cells were locked when you copied the formula down.', fix: 'Leave out the $ signs, so each row uses its own year.' },
      { id: 'col-discounted-10', step: L, over: o((t) => `${x(t)}/1.1^${t}`), why: 'You discounted the differences before you took the IRR. The IRR finds the rate itself, so it needs the differences as they are.', fix: fD },
      { id: 'col-running', step: L, over: o((t) => ys.slice(0, t + 1).map(x).join('+')), why: 'You used running totals of the differences. The IRR needs the difference of each single year.', fix: fD },
    ]; };
    const npv = (r) => `${D(0)}+NPV(${r},${D(1)}:${D(T)})`;
    const list = [
      ...row(D, 1), ...cols(D, 1),
      ...at('F2', [
        ['cross-year0-out', T > 2 ? `IRR(${D(2)}:${D(T)})` : `IRR(${D(1)}:${D(T)})`, 'Your IRR range starts too late. It leaves out the difference of year 1. All the differences from year 0 on belong in it.', f2],
        ['cross-rate-a', `RATE(${T},B3,B2)`, 'You used RATE with the first cash flow of plan A. RATE thinks that every year brings the same amount, and it says nothing about plan B.', f2],
        ['cross-rate-avg', `RATE(${T},AVERAGE(${rA}),B2)`, 'You used RATE with the average cash flow of plan A. The crossover rate compares both plans year by year.', f2],
        ['cross-totals', `(SUM(${rB})/SUM(${rA}))^(1/${T})-1`, 'You turned the totals of the two plans into a yearly growth rate. The totals do not show WHEN the money comes, and the timing decides the crossover rate.', f2],
        ['cross-totals-a', `(SUM(${rA})/SUM(${rB}))^(1/${T})-1`, 'You turned the totals of the two plans into a yearly growth rate. The totals do not show WHEN the money comes, and the timing decides the crossover rate.', f2],
        ['cross-growth-a', `(SUM(${rA})/(-B2))^(1/${T})-1`, 'You used the yearly growth from the cost of plan A to its total cash. That is about one plan only, and it treats all the money as if it came at the end.', f2],
        ['cross-irr-gap', `IRR(C2:C${N})-IRR(B2:B${N})`, 'You subtracted the IRRs of the two plans. The crossover rate is the IRR of the yearly differences.', f2],
        ['cross-irr-sum', `IRR(B2:B${N})+IRR(C2:C${N})`, 'You added the IRRs of the two plans. The crossover rate is the IRR of the yearly differences.', f2],
      ]),
      ...lines('F2', npv),
      ...at('F3', [
        ['npv-inside', `NPV(F2,B2:B${N})`, 'You put year 0 inside NPV. NPV treats its first number as money that comes after one year, so everything is discounted one year too much.', f3],
        ['npv-lump', `B2+SUM(${rA})/(1+F2)^${T}`, 'You added the cash flows and discounted the total over all the years. Each cash flow must be discounted for its own year.', f3],
        ['npv-lump-one', `B2+SUM(${rA})/(1+F2)`, 'You added the cash flows and discounted the total for one year only. Each cash flow must be discounted for its own year.', f3],
        ['npv-at-10', `B2+NPV(10%,${rA})`, 'You discounted with 10%. The question asks for the NPV at the crossover rate.', f3],
        ['npv-extra-year', `B2+NPV(F2,${rA})/(1+F2)`, 'You discounted once more after NPV. NPV already gives the value today.', f3],
        ['npv-plus-year', `B2+NPV(F2,${rA})*(1+F2)`, 'You multiplied NPV by (1 + rate), so every cash flow is discounted one year too little.', f3],
        ['npv-first-out', T > 1 ? `B2+NPV(F2,B4:B${N})` : 'B2', 'You left out the cash flow of year 1. That also moves the later cash flows one year too early.', f3],
        ['npv-b-first-out', T > 1 ? `C2+NPV(F2,C4:C${N})` : 'C2', 'You left out the cash flow of year 1. That also moves the later cash flows one year too early.', f3],
        ['npv-b-no-cost', `NPV(F2,${rB})`, 'You left out the year 0 cost. Without it you have the value of the later cash flows and not the NPV.', f3],
        ['npv-average', `B2+PV(F2,${T},-AVERAGE(${rA}))`, 'You used the average cash flow for every year. The cash flows differ, so each year must be discounted by itself.', f3],
        ['npv-sum-both', `B2+C2+NPV(F2,${rA})+NPV(F2,${rB})`, 'You added the NPVs of both plans. The question asks for one plan.', f3],
      ]),
    ];
    const all = [...base, ...list], out = [...list], R = {}, rn = {}, r = (t) => 'K' + (t + 2);
    ys.forEach((t) => { R[r(t)] = `=${B[t]}-${A[t]}`; rn[r(t)] = `Difference in year ${t}: plan B cash flow minus plan A cash flow`; }); R.F2 = `=IRR(K2:K${N})`;
    const tb = table('F2', A, 'F3', 'M', 'N', ' of plan A'); R.F3 = `=${tb.sum}+B2`;
    out.push(layout(ref, all, { ...R, ...tb.cells }, { ...rn, ...tb.names }, [...row(r, -1), ...cols(r, -1), ...tb.lib], tb.plan), tb.again(ref, all, { ...tb.cells, F3: `=${tb.sum}+B2` }, tb.names));
    return out;
  },
  'mirr': (ex, d, ref, base) => {
    const k = d.at(/^Discount rate/), re = d.at(/^Reinvestment rate/), a = yearCells(d), T = a.length - 1, sg = a.map((c) => Math.sign(Number(d.raw[c])));
    const ys = Array.from({ length: T }, (_, i) => i + 1), neg = ys.filter((t) => sg[t] < 0), pos = ys.filter((t) => sg[t] > 0), out = [];
    const fD = 'Year 0 is the cost plus the negative later cash flow divided by (1 + discount rate)^year.', fE = 'Move each cash flow forward to the last year: times (1 + reinvestment rate)^(last year minus its year).';
    const f4 = 'Divide the sum of the moved cash flows by the cost, take the power 1 divided by the number of years, then subtract 1.', f7 = 'Divide the money received (moved forward) by the money paid (moved back), take the power 1 divided by the number of years, then subtract 1.';
    const pv = (g) => neg.map(g).join('+'), Y = (S, f) => Object.fromEntries(S.map(f));
    const later = [
      ['mult', (t) => `${a[t]}*(1+${k})^${t}`, 'You multiplied the later payment by (1 + discount rate). That moves it forward in time. To bring it back to today you divide.'],
      ['simple', (t) => `${a[t]}/(1+${k}*${t})`, 'You multiplied the rate by the year. That is simple interest. Discounting uses the year as the power.'],
      ['once', (t) => `${a[t]}/(1+${k})`, 'You discounted the later payment for one year only. Its power is the number of its year.'],
      ['minus', (t) => `-${a[t]}/(1+${k})^${t}`, 'You subtracted the later payment, and it is a negative number already. Minus and minus makes plus, so the cost becomes smaller. It must become bigger.'],
      ['reduced', (t) => `${a[t]}*(1-${k}*${t})`, 'You took the rate times the year off the later payment. Discounting is not a straight line: divide by (1 + rate) once for every year.'],
    ];
    if (neg.length) out.push(...at('D1', [
      ...later.map(([id, g, w]) => ['d1-' + id, `${a[0]}+${pv(g)}`, w, fD]),
      ['d1-cost-out', pv((t) => `${a[t]}/(1+${k})^${t}`), 'You left the cost out of year 0. Year 0 holds the cost AND the later payment that you moved back.', fD],
      ['d1-cost-plus', `-${a[0]}+${pv((t) => `${a[t]}/(1+${k})^${t}`)}`, 'You turned the cost into a positive number. It is money that you pay, so it stays negative.', fD],
    ]), ...at('H5', [
      ...later.map(([id, g, w]) => ['h5-' + id, `${a[0]}+${pv(g)}`, w, fD]),
      ['h5-cost-out', pv((t) => `${a[t]}/(1+${k})^${t}`), 'You left out the cost of year 0. The money paid is the cost AND the later payment moved back to today.', fD],
      ['h5-raw', `${a[0]}+${pv((t) => a[t])}`, 'You added the later payment without discounting it. Money that is paid later is worth less today.', fD],
      ['h5-short', `${a[0]}+${pv((t) => `${a[t]}/(1+${k})^${t - 1}`)}`, 'You discounted the later payment one year too little. Its power is the number of its year.', fD],
      ['h5-long', `${a[0]}+${pv((t) => `${a[t]}/(1+${k})^${t + 1}`)}`, 'You discounted the later payment one year too much. Its power is the number of its year.', fD],
    ]));
    for (const t of pos) out.push(...at('D' + (t + 1), [
      ...(t > 1 ? [['slot-up-y' + t, a[t - 1], `In year ${t} you used the cash flow of the year before. Each year keeps its own cash flow.`, 'Use the cash flow of the same year.']] : []),
      ...(t < T ? [['slot-down-y' + t, a[t + 1], `In year ${t} you used the cash flow of the next year. Each year keeps its own cash flow.`, 'Use the cash flow of the same year.']] : []),
      ['slot-empty-y' + t, '0', `You left out the cash flow of year ${t}. Only the negative later cash flow is moved away; the others stay in their year.`, 'Use the cash flow of the same year.'],
      ['slot-forward-y' + t, `${a[t]}*(1+${re})^(H1-${t})${t === T ? '*(1+' + re + ')' : ''}`, `You moved the cash flow of year ${t} forward. In the discounting approach the positive cash flows stay in their own year.`, 'Use the cash flow as it is.'],
    ]));
    const S3 = `SUM(E2:E${T + 1})`, cost = `(-${a[0]})`;
    out.push(...at('H2', [
      ['h2-year1-out', T > 2 ? `IRR(D1:D${T - 1})` : 'IRR(D1:D2)', 'The last positive cash flow is missing in your IRR. All the new cash flows from year 0 on belong in it.', 'Take the IRR of all the new cash flows, from year 0 to the last year.'],
      ['h2-root-of-sum', `(SUM(D2:D${T + 1})/(-D1))^(1/H1)-1`, 'You added the cash flows and took the root. That treats all the money as if it came in the last year. The discounting approach uses the IRR of the new cash flows.', 'Use IRR on the new cash flows from year 0 to the last year.'],
      ['h2-average-rates', `(${k}+${re})/2`, 'You averaged the two rates. The MIRR comes from the cash flows; the rates only move the cash flows in time.', 'Use IRR on the new cash flows from year 0 to the last year.'],
    ]), ...at('H4', [
      ['h4-root-short', `(H3/${cost})^(1/(H1-1))-1`, 'You took the root with one year too few. The money grows from year 0 to the last year, so all the years count.', f4],
      ['h4-per-year', `(H3/${cost}-1)/H1`, 'You divided the total growth by the number of years. That is simple interest. Growth per year needs the root: the power 1 divided by the number of years.', f4],
      ['h4-upside-down', `(${cost}/H3)^(1/H1)-1`, 'You divided the cost by the sum. Growth is the end amount divided by the start amount.', f4],
      ['h4-only-positive', `(H6/${cost})^(1/H1)-1`, 'You left the negative cash flow out of the sum. The sum must show how much money is left in the last year, and money that you pay on the way makes it smaller. So ALL the cash flows after year 0 are moved to the last year, the negative one too.', f4],
      ['h4-power-t', `(H3/${cost})^H1-1`, 'You used the number of years as the power. To go from the total growth to one year you need the root: the power 1 divided by the number of years.', f4],
      ['h4-average', '(H2+H7)/2', 'You averaged the other two answers. Each approach has its own calculation.', f4],
      ['h4-cost-in-sum', `((H3+${a[0]})/${cost})^(1/H1)-1`, 'You put the cost into the sum of the moved cash flows as well. The cost stands only below the division line.', f4],
      ['h4-irr-moved', `IRR(E2:E${T + 1})`, 'You took the IRR of the moved cash flows. After the move all the money stands in the last year, so you compare its sum with the cost and take the root.', f4],
      ['h4-square-root', `(H3/${cost})^(1/2)-1`, 'You took the square root. The power must be 1 divided by the number of years.', f4],
    ]).filter((e) => !(T === 2 && e.id === 'h4-square-root')), ...at('H7', [
      ['h7-per-year', '(H6/(-H5)-1)/H1', 'You divided the total growth by the number of years. That is simple interest. Growth per year needs the root: the power 1 divided by the number of years.', f7],
      ['h7-upside-down', '((-H5)/H6)^(1/H1)-1', 'You divided the money paid by the money received. Growth is the end amount divided by the start amount.', f7],
      ['h7-power-t', '(H6/(-H5))^H1-1', 'You used the number of years as the power. To go from the total growth to one year you need the root: the power 1 divided by the number of years.', f7],
      ['h7-average', '(H2+H4)/2', 'You averaged the other two answers. The combination approach has its own calculation: negative cash flows go back, positive ones go forward.', f7],
      ['h7-net', `((H6+H5)/(-H5))^(1/H1)-1`, 'You took the money paid off the money received first. The combination approach divides the two amounts as they are.', f7],
      ['h7-neg-twice', '(H3/(-H5))^(1/H1)-1', 'The negative later cash flow is in both amounts: moved back into the money paid and also in the money received. It may count only once.', f7],
    ]));
    const both = (id, f, why, fix = fE) => { const E = Y(ys, (t) => ['E' + (t + 1), '=' + f(t)]), G = Y(pos, (t) => ['G' + (t + 1), '=' + f(t)]);
      out.push({ id: id, step: 'E2', over: E, why, fix }, ...(pos[0] === 1 ? [{ id: 'c-' + id, step: 'G2', over: G, why, fix }] : []));
      out.push({ id: id + '-sum', step: 'H3', over: { ...E, H3: ref.cells.H3 }, why, fix }, { id: 'c-' + id + '-sum', step: 'H6', over: { ...G, H6: ref.cells.H6 }, why, fix }); };
    both('mv-simple', (t) => `${a[t]}*(1+${re}*(H1-${t}))`, 'You multiplied the rate by the number of years. That is simple interest. Money that is reinvested earns interest on interest, so use the power.');
    both('mv-year-power', (t) => `${a[t]}*(1+${re})^${t}`, 'You used the year of the cash flow as the power. A cash flow only grows for the years that are LEFT until the last year.');
    both('mv-full', (t) => `${a[t]}*(1+${re})^H1`, 'You moved every cash flow over all the years. A cash flow only grows from its own year to the last year.');
    both('mv-once', (t) => `${a[t]}*(1+${re})${t === T ? '^0' : ''}`, 'You moved the cash flows forward for one year only. Each one grows for all the years that are left until the last year.');
    both('mv-divided', (t) => `${a[t]}/(1+${re})^(H1-${t})`, 'You divided by (1 + reinvestment rate). That moves money back in time. To move it forward to the last year you multiply.');
    if (T > 1) both('mv-year-short', (t) => `${a[t]}*(1+${re})^${Math.max(T - t - 1, 0)}`, 'You moved the cash flows forward to the year BEFORE the last one. The last year is the end point, so every cash flow before it grows one year more.');
    // the mistakes of the list above that stand in every year: name the first cell of the column too
    base.forEach((e) => { if (!e.over || !/^H[47]$/.test(e.step)) return; const col = e.step === 'H4' ? 'E' : 'G', o = Object.fromEntries(Object.entries(e.over).filter(([s]) => s[0] === col)); if (Object.keys(o).length > 1 && o[col + 2] && o[col + 2] !== ref.cells[col + 2]) out.push({ id: 'col-' + e.id, step: col + 2, over: o, why: e.why, fix: e.fix }); });
    const single = [];
    for (const t of ys) for (const [S, ok] of [['E', true], ['G', sg[t] > 0]]) if (ok) single.push(...at(S + (t + 1), [
      ...(t < T ? [['mvy-raw', a[t], `You did not move the cash flow of year ${t} forward. It is reinvested until the last year, so it grows.`, fE],
        ['mvy-short', `${a[t]}*(1+${re})^${T - t - 1}`, `You moved the cash flow of year ${t} forward one year too little. Count the years from its own year to the last year.`, fE]].slice(t === T - 1 ? 1 : 0) : []),
      ['mvy-long', `${a[t]}*(1+${re})^${T - t + 1}`, `You moved the cash flow of year ${t} forward one year too much. Count the years from its own year to the last year.`, fE],
    ], `${S.toLowerCase()}${t}-`).map((e) => ({ ...e, nopair: true })));
    const list = [...out], all = [...base, ...list], ds = ['D1', ...pos.map((t) => 'D' + (t + 1))], es = ys.map((t) => 'E' + (t + 1)), gs = pos.map((t) => 'G' + (t + 1));
    if (neg.length) {
      const c = {}, nm = {}; let s = `=${a[0]}`; const L = [];
      neg.forEach((t) => { const q = 'K' + (t + 1); s += `+${q}`; c[q] = `=${a[t]}/(1+${k})^${t}`; nm[q] = `Present value of the negative cash flow of year ${t}: divided by (1 + discount rate) to the power of ${t}`;
        L.push(...at(q, [...later.filter((x) => x[0] !== 'minus').map(([id, g, w]) => ['pv-' + id, g(t), w, 'Divide the payment by (1 + discount rate)^year.']),
          ['pv-short', `${a[t]}/(1+${k})^${t - 1}`, 'You discounted the later payment one year too little. Its power is the number of its year.', 'Divide the payment by (1 + discount rate)^year.'],
          ['pv-long', `${a[t]}/(1+${k})^${t + 1}`, 'You discounted the later payment one year too much. Its power is the number of its year.', 'Divide the payment by (1 + discount rate)^year.'],
          ['pv-raw', a[t], 'You did not discount the later payment. Money that is paid later is worth less today.', 'Divide the payment by (1 + discount rate)^year.'],
          ['pv-re', `${a[t]}/(1+${re})^${t}`, 'You used the reinvestment rate. Money that you pay is moved back with the discount rate.', 'Divide the payment by (1 + discount rate)^year.'],
        ], neg.length > 1 ? `y${t}-` : '')); });
      out.push(layout(ref, all, { ...c, D1: s, H5: '=D1' }, { ...nm, H5: 'Money paid, all in today\'s value: the cost plus the present value of the negative later cash flow' }, L, [['H4', ['H3']], ['H7', ['H6', 'H5']], ['H4', ['E2'], 0], ['H7', ['G2'], 0], ['H2', ds, 0]]));
    } else out.push(layout(ref, all, { K1: '=H3/(-' + a[0] + ')', H4: '=K1^(1/H1)-1' }, { K1: 'Growth factor over all the years: the moved cash flows divided by the cost' }, [], [['H4', ['H3']], ['H7', ['H6']], ['H2', ds, 0]]));
    out.push(layout(ref, [...all, ...single], { K9: '=H3/(-' + a[0] + ')', H4: '=K9^(1/H1)-1' }, { K9: 'Growth factor over all the years: the moved cash flows divided by the cost' }, single, [['H4', es, 0], ['H7', gs, 0]]));
    return out;
  },
  'multiple-irr': (ex, d, ref, base) => {
    const k = d.at(/Required return/), c = yearCells(d), [y0, y1, y2] = c;
    const fi = 'Use IRR on the three cash flows with a starting guess: a low guess for the lower IRR, a high guess for the higher one.', fn = 'Discount year 1 and year 2 at the required return with NPV, then add the year 0 cash flow.';
    const one = (st, p) => at(st, [
      ['pay-back-first', `-${y1}/(${y0}+${y2}/(1+${k})^2)-1`, 'You moved the payment of year 2 back to year 0 with the required return and then took the return. That gives a MODIFIED return. The IRR uses the cash flows as they are.', fi],
      ['pay-net-now', `-${y1}/(${y0}+${y2})-1`, 'You put the payment of year 2 together with the cost of year 0. It is paid two years later, so it must stay in its own year.', fi],
      ['pay-back-one', `-${y1}/(${y0}+${y2}/(1+${k}))-1`, 'You moved the payment of year 2 to year 0. The IRR uses the cash flows as they are, each in its own year.', fi],
      ['net-year1', `-(${y1}+${y2}/(1+${k}))/${y0}-1`, 'You moved the payment of year 2 back to year 1 with the required return. The IRR uses the cash flows as they are, each in its own year.', fi],
      ['both-average', `(IRR(${y0}:${y2},0)+IRR(${y0}:${y2},0.8))/2`, 'You averaged the two IRRs. The average is not an IRR: the NPV is not zero at that rate. The question asks for each one by itself.', fi],
      ['root-total', `SQRT((${y1}+${y2})/-${y0})-1`, 'You added years 1 and 2 and turned the total into a growth per year. The IRR must see each cash flow in its own year.', fi],
    ], p);
    const list = [...one('D1', 'low-'), ...one('D2', 'high-'),
      ...at('D1', [['low-net-over-cost', `(${y0}+${y1}+${y2})/-${y0}`, 'You divided the total of the cash flows by the cost. That ignores when the money comes. The IRR is the rate where the NPV is zero.', fi]]),
      ...at('D2', [['high-minus', '-D1', 'You turned the sign of the lower IRR around. The second IRR is another rate where the NPV is zero, and it must be found from the cash flows.', fi],
        ['high-first-year', `-${y1}/${y0}-1`, 'You used only the first two cash flows. The payment of year 2 belongs in the IRR too.', fi],
        ['high-plus-required', `D1+${k}`, 'You added the required return to the lower IRR. The second IRR is another rate where the NPV is zero, and it must be found from the cash flows.', fi]]),
      ...at('D7', [
        ['npv-at-both', `NPV((D1+D2)/2,${y1}:${y2})+${y0}`, 'You discounted with the average of the two IRRs. The question asks for the NPV at the required return.', fn],
        ['npv-simple', `${y0}+${y1}/(1+${k})+${y2}/(1+2*${k})`, 'In year 2 you multiplied the rate by the year. That is simple interest. Use the year as the power.', fn],
        ['npv-extra', `(NPV(${k},${y1}:${y2})+${y0})/(1+${k})`, 'You discounted everything one year too much. Year 0 is today and is not discounted.', fn],
        ['npv-pay-plus', `NPV(${k},${y1},-${y2})+${y0}`, 'You counted the cash flow of year 2 as money you receive. It is a payment, so it stays negative.', fn],
        ['npv-both-added', `NPV(${k},${y0}:${y2})+${y0}`, 'You put year 0 inside NPV and also added it afterwards, so the cost is counted twice.', fn],
        ['npv-lump', `(${y1}+${y2})/(1+${k})^2+${y0}`, 'You added years 1 and 2 and discounted the total two years. Year 1 is only one year away.', fn],
      ]),
    ];
    const all = [...base, ...list], out = [...list];
    const f3 = 'Use b^2 - 4*a*c: a is year 0, b is year 1, c is year 2.', f5 = 'Use (-b + root) / (2*a) for one root and (-b - root) / (2*a) for the other, with brackets around the top and the bottom.', f1 = 'The root is 1 + IRR, so subtract 1.';
    const tb = table(k, c, 'D7', 'M', 'N');
    out.push(layout(ref, all, { D1: '=D5-1', D2: '=D6-1', ...tb.cells, D7: `=${tb.sum}+${y0}` }, { D1: 'Lower IRR: the first root minus 1', D2: 'Higher IRR: the second root minus 1', ...tb.names }, [
      ...at('D3', [
        ['q-plus', `${y1}^2+4*${y0}*${y2}`, 'You added 4*a*c. Under the root the formula has a minus.', f3],
        ['q-no-square', `${y1}-4*${y0}*${y2}`, 'You did not square the cash flow of year 1. The formula starts with b squared.', f3],
        ['q-two', `${y1}^2-2*${y0}*${y2}`, 'You used 2 in place of 4. Under the root the formula has 4 times a times c.', f3],
        ['q-no-four', `${y1}^2-${y0}*${y2}`, 'You left out the 4. Under the root the formula has 4 times a times c.', f3],
        ['q-square-only', `${y1}^2`, 'You left out the part with a and c. Then the cash flows of year 0 and year 2 are missing under the root.', f3],
        ['q-minus-pay', `${y1}^2-4*${y0}*(-${y2})`, 'You used the payment of year 2 as a positive number. Keep the minus of every cash flow that is a payment.', f3],
      ]),
      ...at('D4', [['q-no-root', 'D3', 'You forgot the square root. The formula needs the root of b^2 - 4*a*c.', 'Use SQRT.'], ['q-half', 'D3/2', 'You halved the number. The formula needs its square root.', 'Use SQRT.']]),
      ...[['D5', '+', 'r1-'], ['D6', '-', 'r2-']].flatMap(([s, o, p]) => at(s, [
        ['b-sign', `(${y1}${o}D4)/(2*${y0})`, 'You forgot the minus in front of b, the cash flow of year 1.', f5],
        ['no-bracket-top', `-${y1}${o}D4/(2*${y0})`, 'The brackets around the top part are missing, so only the root is divided by 2*a.', f5],
        ['no-bracket-bottom', `(-${y1}${o}D4)/2*${y0}`, 'The brackets around 2*a are missing. The sheet then divides by 2 and MULTIPLIES by a.', f5],
        ['by-c', `(-${y1}${o}D4)/(2*${y2})`, 'You divided by 2 times the cash flow of year 2. The bottom part is 2 times a, and a is the cash flow of year 0.', f5],
        ['no-two', `(-${y1}${o}D4)/${y0}`, 'You divided by a and left out the 2. The bottom part is 2 times a.', f5],
        ['plus-cost', `(-${y1}${o}D4)/(-2*${y0})`, 'You divided by a positive number. a is the cash flow of year 0 and it is negative.', f5],
      ], p)),
      ...[['D1', 'D5', 'm1-'], ['D2', 'D6', 'm2-']].flatMap(([s, r, p]) => at(s, [
        ['reversed', `1-${r}`, 'You subtracted the root from 1. The root is 1 + IRR, so the IRR is the root minus 1.', f1],
        ['inverse', `1/${r}-1`, 'You turned the root upside down. The root is already 1 + IRR.', f1],
        ['plus-one', `${r}+1`, 'You added 1. The root is 1 + IRR, so you must subtract 1.', f1],
      ], p)), ...tb.lib,
    ], [['D1', ['D3', 'D4', 'D5'], true], ['D2', ['D3', 'D4', 'D6'], true], ...tb.plan]), tb.again(ref, all, { ...tb.cells, D7: `=${tb.sum}+${y0}` }, tb.names));
    return out;
  },
  'mutually-exclusive': (ex, d, ref, base) => {
    const r = d.at(/Discount rate/), i0 = +d.at(/^0$/).slice(1), R = [], c = {}; for (let i = i0; i <= d.rows; i++) R.push(i);
    c.A = R.map((i) => 'B' + i); c.B = R.map((i) => 'C' + i); const T = R.length - 1, list = [];
    const fn = 'Use NPV with the rate on years 1 to the last of this machine, then add its year 0 cost.', fi = 'Use IRR on all the cash flows of this machine, from year 0 to the last year.';
    for (const [w, o, s, q] of [['A', 'B', 'D1', 'D3'], ['B', 'A', 'D2', 'D4']]) {
      const x = c[w], y = c[o], rg = `${x[1]}:${x[T]}`, ro = `${y[1]}:${y[T]}`;
      list.push(...at(s, [
        ['flows-of-other', `NPV(${r},${ro})+${x[0]}`, `You used the yearly cash flows of machine ${o} for machine ${w}. The cost and the yearly cash flows must both come from the column of machine ${w}.`, fn],
        ['first-out', `NPV(${r},${x[2] || x[1]}:${x[T]})+${x[0]}`, 'You left out the cash flow of year 1. That also moves the later cash flows one year too early.', fn],
        ['inside-and-added', `NPV(${r},${x[0]}:${x[T]})+${x[0]}`, 'You put the cost inside NPV and also added it afterwards, so it is counted twice.', fn],
        ...(T > 2 ? [['from-two', `${x[0]}+${x.slice(1).map((q, i) => `${q}/(1+${r})^${Math.max(1, i)}`).join('+')}`, 'From year 2 on you discounted one year too little. The power is the number of the year of the cash flow.', fn]] : []),
        ['lump', `SUM(${rg})/(1+${r})^${T}+${x[0]}`, 'You added the cash flows and discounted the total over all the years. Each cash flow must be discounted for its own year.', fn],
        ['lump-one', `SUM(${rg})/(1+${r})+${x[0]}`, 'You added the cash flows and discounted the total for one year only. Each cash flow must be discounted for its own year.', fn],
        ['raw-sum', `SUM(${rg})`, 'You added the yearly cash flows only. They must be discounted, and the cost must be subtracted.', fn],
        ['total-discounted', `SUM(${x[0]}:${x[T]})/(1+${r})^${T}`, 'You added everything first, the cost too, and discounted the total. The cost is paid today, and each cash flow has its own year.', fn],
        ['total-less-rate', `SUM(${x[0]}:${x[T]})*(1-${r})`, 'You added everything and took the rate off the total. Each cash flow must be discounted for its own year.', fn],
        ['perpetual', `${x[1]}/${r}+${x[0]}`, 'You divided the first cash flow by the rate. That is for money that comes forever. This machine only pays for a few years.', fn],
        ['difference-flows', `NPV(${r},${rg})-NPV(${r},${ro})+${x[0]}`, `You took the value of machine ${o} off. Each machine gets its own NPV, without the other one.`, fn],
        ['at-irr-other', `NPV(IRR(${y[0]}:${y[T]}),${rg})+${x[0]}`, `You discounted with the IRR of machine ${o}. The NPV uses the discount rate of the question.`, fn],
        ['both-costs', `NPV(${r},${rg})+${x[0]}+${y[0]}`, `You subtracted the costs of both machines. Machine ${w} only has its own cost.`, fn],
      ], w + '-'), ...at(q, [
        ['irr-last-out', `IRR(${x[0]}:${x[T - 1]})`, 'Your IRR range stops too early, so the cash flow of the last year is missing.', fi],
        ['irr-rate-avg', `RATE(${T},AVERAGE(${rg}),${x[0]})`, 'You used RATE with the average cash flow. RATE thinks that every year brings the same amount, and here the years differ.', fi],
        ['irr-rate-first', `RATE(${T},${x[1]},${x[0]})`, 'You used RATE with the cash flow of year 1. RATE thinks that every year brings the same amount, and here the years differ.', fi],
        ['irr-root', `(SUM(${rg})/-${x[0]})^(1/${T})-1`, 'You took the growth per year from the cost to the total cash. That treats all the money as if it came in the last year.', fi],
        ['irr-total', `SUM(${x[0]}:${x[T]})/-${x[0]}`, 'You divided the total profit by the cost. That is the return over all the years together, and it ignores when the money comes.', fi],
        ['irr-total-year', `SUM(${x[0]}:${x[T]})/-${x[0]}/${T}`, 'You divided the total profit by the cost and by the years. That ignores when the money comes.', fi],
        ['irr-npv-cost', `${s}/-${x[0]}`, 'You divided the NPV by the cost. The IRR is the rate where the NPV becomes zero.', fi],
        ['irr-both-columns', `IRR(${c.A[0]}:${c.B[T]})`, 'Your IRR range covers both machines. Each machine needs its own IRR.', fi],
        ['irr-of-difference', `IRR(${c.A[0]}:${c.A[T]})-IRR(${c.B[0]}:${c.B[T]})`, 'You subtracted the two IRRs. The question asks for the IRR of one machine.', fi],
        ['irr-minus-rate', `IRR(${x[0]}:${x[T]})-${r}`, 'You took the discount rate off the IRR. The IRR does not depend on the discount rate.', fi],
      ], w + '-'));
    }
    list.push(...at('D5', [
      ['buy-sum', 'D1+D2', 'You added the two NPVs. You can only buy ONE of the machines, so only the better one counts.', 'Take the higher of the two NPVs.'],
      ['buy-average', '(D1+D2)/2', 'You averaged the two NPVs. You buy one machine and get the NPV of that one.', 'Take the higher of the two NPVs.'],
      ['buy-irr-max', 'MAX(D3,D4)', 'You gave the higher IRR. The question asks for the NPV of the machine you buy.', 'Take the higher of the two NPVs.'],
      ['buy-minus-cost', `MAX(D1,D2)+${c.A[0]}`, 'You subtracted the cost once more. The cost is already in the NPV.', 'Take the higher of the two NPVs as it is.'],
    ]));
    const all = [...base, ...list], out = [...list], ta = table(r, c.A, 'D1', 'M', 'N', ' of machine A'), tb = table(r, c.B, 'D2', 'M', 'O', ' of machine B', false);
    out.push(layout(ref, all, { ...ta.cells, ...tb.cells, D1: `=${ta.sum}+${c.A[0]}`, D2: `=${tb.sum}+${c.B[0]}` }, { ...ta.names, ...tb.names }, [...ta.lib, ...tb.lib], [...ta.plan, ...tb.plan]),
      layout(ref, all, { ...ta.cells, ...tb.cells, D1: `=${ta.sum}+${c.A[0]}`, D2: `=${tb.sum}+${c.B[0]}` }, { ...ta.names, ...tb.names }, [...ta.single, ...tb.single], [['D1', [ta.V(1), ta.V(2)], 0, ta.lib], ['D2', [tb.V(1), tb.V(2)], 0, tb.lib]]));
    const ua = used(r, c.A, 'D1', 'P', ' of machine A'), ub = used(r, c.B, 'D2', 'Q', ' of machine B');
    out.push(...ua.now, ...ub.now, layout(ref, all, { ...ua.cells, ...ub.cells, D3: `=IRR(${ua.Z(0)}:${ua.Z(T)})`, D4: `=IRR(${ub.Z(0)}:${ub.Z(T)})` }, { ...ua.names, ...ub.names }, [...ua.lib, ...ub.lib]));
    return out;
  },
  'npv-capm': (ex, d, ref, base) => {
    const b = d.at(/Beta/), rf = d.at(/Risk-free/), mk = d.has(/Expected market return/), m = mk ? d.at(/Expected market/) : d.at(/Market risk premium/), prem = mk ? `(${m}-${rf})` : m;
    const c = yearCells(d), T = c.length - 1, rg = `${c[1]}:${c[T]}`, full = `(${rf}+${b}*${prem})`;
    const f1 = mk ? 'Use risk-free rate + beta × (market return minus risk-free rate).' : 'Use risk-free rate + beta × market risk premium. The premium is already the market return minus the risk-free rate.', f2 = 'Use NPV with the discount rate on the cash flows from year 1 on, then add the year 0 cost.';
    const list = [
      ...at('D1', [
        ['mix-half', `0.5*${full}+0.5*${rf}`, 'You averaged the required return with the risk-free rate, as if half of the money were debt. The question gives no debt, so the required return from beta IS the discount rate.', f1],
        ['mix-60', `0.6*${full}+0.4*${rf}`, 'You mixed the required return with the risk-free rate, as if a part of the money were debt. The question gives no debt, so the required return from beta IS the discount rate.', f1],
        ['mix-70', `0.7*${full}+0.3*${rf}`, 'You mixed the required return with the risk-free rate, as if a part of the money were debt. The question gives no debt, so the required return from beta IS the discount rate.', f1],
        ['add-beta', `${rf}+${b}+${prem}`, 'You added beta. Beta is not a percent: it says how strongly the investment moves with the market, so you multiply the premium by it.', f1],
        ['minus-premium', `${rf}-${b}*${prem}`, 'You subtracted the reward for risk. A risky investment must pay MORE than the risk-free rate, so you add it.', f1],
        ['average-rates', `AVERAGE(${rf},${m})`, 'You averaged the two rates. Then beta plays no role, and beta is what tells you how risky this investment is.', f1],
        ['beta-average', `${b}*AVERAGE(${rf},${m})`, 'You multiplied beta by the average of the two rates. Beta belongs to the market risk premium, and the risk-free rate is added on top.', f1],
        ['rf-average-premium', `${rf}+${b}*AVERAGE(${rf},${m})`, 'You used an average of the two rates as the premium. The premium is what the market pays ABOVE the risk-free rate.', f1],
        ['capm-minus-rf', `${b}*${prem}-${rf}`, 'You subtracted the risk-free rate at the end. The owners want the risk-free rate AND the reward for risk.', f1],
        ['one-plus-beta', `${rf}+(1+${b})*${prem}`, 'Your rate counts the market risk premium one time too many: once by itself and once times beta. It is only counted times beta.', f1],
        ['beta-less-one', `${rf}+(${b}-1)*${prem}`, 'You used beta minus 1. The full beta counts, because the premium is measured from the risk-free rate.', f1],
        ['capm-times', `(1+${rf})*(1+${b}*${prem})-1`, 'You multiplied the two parts like growth factors. In this formula the risk-free rate and the reward for risk are simply added.', f1],
        ...(mk ? [['premium-sum', `${rf}+${b}*(${m}+${rf})`, 'You ADDED the risk-free rate to the market return. The premium is what the market pays above the risk-free rate, so subtract.', f1],
          ['brackets-premium', `${rf}+${b}*${m}-${rf}`, 'Your number is only beta times the market return. The risk-free rate must be added at the front, and it must be taken off the market return inside brackets.', f1],
          ['beta-less-one-market', `${m}+${b}*${rf}`, 'You swapped the two rates. Beta belongs to the premium of the market.', f1]]
          : [['premium-minus-rf', `${rf}+${b}*(${m}-${rf})`, 'You subtracted the risk-free rate from the market risk premium. The premium is already the market return minus the risk-free rate, so it is taken off twice.', f1],
            ['premium-plus-rf', `${rf}+${b}*(${m}+${rf})`, 'You added the risk-free rate to the premium before multiplying by beta. The risk-free rate is added once, at the end.', f1],
            ['swap-rates', `${m}+${b}*${rf}`, 'You swapped the two rates. Beta multiplies the market risk premium, and the risk-free rate is added.', f1]]),
      ]),
      ...at('D2', [
        ['beta-as-rate', `NPV(${b},${rg})+${c[0]}`, 'You used beta as the discount rate. Beta is not a rate: it is only one part of the formula that gives the discount rate.', f2],
        ['market-as-rate', `NPV(${m},${rg})+${c[0]}`, 'You discounted with a market rate from the question. This investment has its own risk, so use the discount rate you worked out with beta.', f2],
        ...(mk ? [['premium-as-rate', `NPV(${prem},${rg})+${c[0]}`, 'You discounted with the market risk premium. The discount rate is the risk-free rate plus beta times the premium.', f2]] : []),
        ['reward-as-rate', `NPV(D1-${rf},${rg})+${c[0]}`, 'You discounted with the reward for risk only. The risk-free rate must be in the discount rate too.', f2],
        ['npv-rate-whole', `NPV(D1*100,${rg})+${c[0]}`, 'You used the rate as a whole number and not as a percent, so almost nothing is left of the cash flows.', f2],
        ...(T > 2 ? [['from-two', `${c[0]}+${c.slice(1).map((q, i) => `${q}/(1+D1)^${Math.max(1, i)}`).join('+')}`, 'From year 2 on you discounted one year too little. The power is the number of the year of the cash flow.', f2]] : []),
        ['npv-lump', `SUM(${rg})/(1+D1)^${T}+${c[0]}`, 'You added the cash flows and discounted the total over all the years. Each cash flow must be discounted for its own year.', f2],
        ['npv-lump-one', `SUM(${rg})/(1+D1)+${c[0]}`, 'You added the cash flows and discounted the total for one year only. Each cash flow must be discounted for its own year.', f2],
        ['npv-average', `PV(D1,${T},-AVERAGE(${rg}))+${c[0]}`, 'You used the average cash flow for every year. The cash flows differ, so each year must be discounted by itself.', f2],
        ['npv-first-out', T > 1 ? `NPV(D1,${c[2]}:${c[T]})+${c[0]}` : c[0], 'You left out the cash flow of year 1. That also moves the later cash flows one year too early.', f2],
        ['npv-plus-year', `NPV(D1,${rg})*(1+D1)+${c[0]}`, 'You multiplied NPV by (1 + rate), so every cash flow is discounted one year too little.', f2],
        ['npv-index', `NPV(D1,${rg})/-${c[0]}`, 'You divided the present value by the cost. That is the profitability index. For the NPV you subtract the cost.', f2],
        ['npv-raw-future', `SUM(${rg})`, 'You added the yearly cash flows only. They must be discounted, and the cost must be subtracted.', f2],
        ['npv-times-rate', `SUM(${c[0]}:${c[T]})*(1-D1)`, 'You added everything and took the rate off the total. Each cash flow must be discounted for its own year.', f2],
      ].filter((x) => !(T === 1 && /lump|average/.test(x[0])))),
    ];
    const all = [...base, ...list], out = [...list], tb = table('D1', c, 'D2', 'M', 'N');
    out.push(tb.again(ref, all, { ...tb.cells, D2: `=${tb.sum}+${c[0]}` }, tb.names), layout(ref, all, { ...(mk ? { H1: `=${m}-${rf}` } : {}), H2: `=${b}*${mk ? 'H1' : m}`, D1: `=${rf}+H2`, ...tb.cells, D2: `=${tb.sum}+${c[0]}` }, { H1: 'Market risk premium: the market return minus the risk-free rate', H2: 'Reward for the risk of this investment: beta times the market risk premium', ...tb.names }, [
      ...(mk ? at('H1', [
        ['prem-average', `AVERAGE(${rf},${m})`, 'You averaged the risk-free rate and the market return. The premium is what the market pays ABOVE the risk-free rate, so it is a difference.', 'Use market return minus risk-free rate.'],
        ['prem-sum', `${m}+${rf}`, 'You added the two rates. The premium is what the market pays ABOVE the risk-free rate, so it is a difference.', 'Use market return minus risk-free rate.'],
        ['prem-reversed', `${rf}-${m}`, 'You subtracted the other way round. The premium is the market return minus the risk-free rate.', 'Use market return minus risk-free rate.'],
        ['prem-ratio', `(1+${m})/(1+${rf})-1`, 'You divided the two growth factors. The market risk premium is a simple difference of the two rates.', 'Use market return minus risk-free rate.'],
      ]) : []),
      ...at('H2', [
        ['reward-divided', `${mk ? 'H1' : m}/${b}`, 'You divided the premium by beta. A higher beta means more risk and a higher reward, so you multiply.', 'Use beta times the market risk premium.'],
        ['reward-plus', `${mk ? 'H1' : m}+${b}`, 'You added beta to the premium. Beta is a factor, so you multiply.', 'Use beta times the market risk premium.'],
        ['reward-average', `${b}*AVERAGE(${rf},${m})`, 'You multiplied beta by the average of the two rates. Beta belongs to the market risk premium.', 'Use beta times the market risk premium.'],
        ['reward-sum', `${b}*(${m}+${rf})`, 'You multiplied beta by the sum of the two rates. Beta belongs to the market risk premium alone.', 'Use beta times the market risk premium.'],
      ]), ...tb.lib,
    ], [['D1', ['H2'].concat(mk ? ['H1'] : []), false], ['D2', ['D1']], ...tb.plan]));
    const u = used('D1', c, 'D2', 'P'); out.push(...u.now, layout(ref, all, u.cells, u.names, u.lib));
    return out;
  },
  'npv-irr': (ex, d, ref, base) => {
    const r = d.at(/Required return/), c = yearCells(d), T = c.length - 1, rg = `${c[1]}:${c[T]}`, w = `${c[0]}:${c[T]}`;
    const f1 = 'Use NPV with the required return on years 1 to the last, then add the year 0 cost.', f2 = 'Use IRR on all the cash flows, from year 0 to the last year.';
    const list = [
      ...at('D1', [
        ...(T > 2 ? [['from-two', `${c[0]}+${c.slice(1).map((q, i) => `${q}/(1+${r})^${Math.max(1, i)}`).join('+')}`, 'From year 2 on you discounted one year too little. The power is the number of the year of the cash flow.', f1]] : []),
        ['lump', `SUM(${rg})/(1+${r})^${T}+${c[0]}`, 'You added the cash flows and discounted the total over all the years, as if all the money came at the end. Each cash flow must be discounted for its own year.', f1],
        ['total-lump', `SUM(${w})/(1+${r})^${T}`, 'You added everything first, the cost too, and discounted the total. The cost is paid today, and each cash flow has its own year.', f1],
        ['total-percent', `SUM(${w})*(1-${r})`, 'You added everything and took the required return off the total. Each cash flow must be discounted for its own year.', f1],
        ['raw-flows', `SUM(${rg})`, 'You added the yearly cash flows only. They must be discounted, and the cost must be subtracted.', f1],
        ['inside-and-added', `NPV(${r},${w})+${c[0]}`, 'You put the cost inside NPV and also added it afterwards, so it is counted twice.', f1],
        ['grown', `NPV(${r},${rg})*(1+${r})+${c[0]}`, 'You multiplied NPV by (1 + required return), so every cash flow is discounted one year too little.', f1],
        ['future', `${c[0]}+${c.slice(1).map((q, i) => `${q}*(1+${r})^${i + 1}`).join('+')}`, 'You multiplied by (1 + required return) to the power of the year. That moves money forward. To bring later money back to today you divide.', f1],
        ['index', `NPV(${r},${rg})/-${c[0]}`, 'You divided the present value by the cost. That is the profitability index. For the NPV you subtract the cost.', f1],
        ['cost-two', `NPV(${r},${rg})+2*${c[0]}`, 'You subtracted the cost twice.', f1],
        ['row-late', `NPV(${r},${c[0]}:${c[T - 1]})`, 'Your NPV range is one row too high: it starts at the cost and leaves out the last cash flow.', f1],
        ['return-off', `SUM(${w})+${c[0]}*${r}*${T}`, 'You took a yearly return on the cost off the total. The NPV works differently: each cash flow is discounted for its own year.', f1],
      ]),
      ...at('D2', [
        ['irr-root', `(SUM(${rg})/-${c[0]})^(1/${T})-1`, 'You took the growth per year from the cost to the total cash. That treats all the money as if it came in the last year. Most of it comes earlier.', f2],
        ['irr-total', `SUM(${w})/-${c[0]}`, 'You divided the total profit by the cost. That is the return over all the years together, and it ignores when the money comes.', f2],
        ['irr-total-year', `SUM(${w})/-${c[0]}/${T}`, 'You divided the total profit by the cost and by the number of years. That ignores when the money comes.', f2],
        ['irr-npv-cost', `D1/-${c[0]}`, 'You divided the NPV by the cost. The IRR is the rate where the NPV becomes zero.', f2],
        ['irr-npv-cost-plus', `D1/-${c[0]}+${r}`, 'You added the NPV per unit of cost to the required return. The IRR is the rate where the NPV becomes zero, and it must be found from the cash flows.', f2],
        ['irr-rate-first', `RATE(${T},${c[1]},${c[0]})`, 'You used RATE with the cash flow of year 1. RATE thinks that every year brings the same amount, and here the years differ.', f2],
        ['irr-year1', `${c[1]}/-${c[0]}`, 'You divided the cash flow of year 1 by the cost. The IRR needs the cash flows of all the years.', f2],
        ['irr-npv-root', `(NPV(${r},${rg})/-${c[0]})^(1/${T})-1`, 'You compared the present value with the cost and took the root. The present value is already discounted, so this is not the return of the project.', f2],
        ['irr-mirr', `(${c.slice(1).map((q, i) => `${q}*(1+${r})^${T - i - 1}`).join('+')})^(1/${T})/(-${c[0]})^(1/${T})-1`, 'You moved the cash flows forward with the required return and took the root. That is the MODIFIED return. The IRR uses the cash flows as they are.', f2],
      ]),
      ...lines('D2', (x) => `NPV(${x},${rg})+${c[0]}`, r),
    ];
    const all = [...base, ...list], out = [...list], tb = table(r, c, 'D1', 'M', 'N');
    out.push(layout(ref, all, { ...tb.cells, D1: `=${tb.sum}+${c[0]}` }, tb.names, tb.lib, tb.plan), tb.again(ref, all, { ...tb.cells, D1: `=${tb.sum}+${c[0]}` }, tb.names));
    const u = used(r, c, 'D1', 'P'); out.push(...u.now, layout(ref, all, { ...u.cells, D2: `=IRR(${u.Z(0)}:${u.Z(T)})` }, u.names, u.lib));
    return out;
  },
  'npv-operating': (ex, d, ref, base) => {
    const C = d.at(/Equipment cost/), rv = d.at(/Revenue per year/), cc = d.at(/Cash costs/), n = d.at(/Years/), S = d.at(/Resale value/), r = d.at(/Return on similar/), N = +d.raw[n];
    const f1 = 'Use revenue minus cash costs. The equipment cost comes in later, once, in year 0.', f2 = 'Bring every yearly cash flow and the resale value back to today with the return on similar businesses, and add them up.', f3 = 'Subtract the equipment cost once from the present value.', f4 = 'Use RATE(years, yearly cash flow, -equipment cost, resale value).';
    const list = [
      ...at('D1', [
        ['dep-net', `${rv}-${cc}-(${C}-${S})/${n}`, 'You took depreciation off the yearly cash flow: the loss in value of the equipment spread over the years. Depreciation is not a payment. The cost is paid once, in year 0, and the NPV already subtracts it there.', f1],
        ['dep-full', `${rv}-${cc}-${C}/${n}`, 'You took a yearly part of the equipment cost off the cash flow. The cost is paid once, in year 0, and the NPV already subtracts it there.', f1],
        ['cost-each-year', `${rv}-${cc}-${C}`, 'You took the equipment cost off every yearly cash flow. It is paid only once, in year 0.', f1],
        ['equipment-as-cost', `${rv}-${C}`, 'You took the equipment cost off the revenue. The yearly cash flow needs the CASH COSTS per year.', f1],
        ['costs-only', cc, 'You used the cash costs as the yearly cash flow. The cash flow is what is left of the revenue after these costs.', f1],
        ['reversed', `${cc}-${rv}`, 'You subtracted the other way round. The cash flow is revenue minus cash costs.', f1],
        ['return-each-year', `${rv}-${cc}-${C}*${r}`, 'You took a yearly return on the equipment cost off the cash flow. Discounting already takes care of the return, so it is counted twice.', f1],
        ['resale-spread', `${rv}-${cc}+${S}/${n}`, 'You spread the resale value over the years. All of it comes in the last year.', f1],
      ]),
      ...at('D2', [
        ['swap-args', `-PV(${n},${r},D1,${S})`, 'You swapped the rate and the years in PV. The rate comes first, then the number of years.', f2],
        ['years-more', `-PV(${r},${n}+1,D1,${S})`, 'You counted one year too many. The cash flows come at the end of each year of the business.', f2],
        ['resale-one-year', `-PV(${r},${n},D1)+${S}/(1+${r})`, 'You discounted the resale value for one year only. The equipment is sold in the last year.', 'Discount the resale value over all the years.'],
        ['resale-later', `-PV(${r},${n},D1)+${S}/(1+${r})^(${n}+1)`, 'You discounted the resale value one year too much. The equipment is sold at the end of the last year.', 'Discount the resale value over the years of the business.'],
        ['resale-earlier', `-PV(${r},${n},D1)+${S}/(1+${r})^(${n}-1)`, 'You discounted the resale value one year too little. The equipment is sold at the end of the last year.', 'Discount the resale value over the years of the business.'],
        ['net-resale-fv', `-PV(${r},${n},D1,${S}-${C})`, 'You put the equipment cost into the last part of PV, together with the resale value. The cost is paid today, not in the last year.', f2],
        ['resale-each-year', `-PV(${r},${n},D1+${S})`, 'You added the resale value to every yearly cash flow. The equipment is sold only once, in the last year.', f2],
        ['raw-flows', `D1*${n}`, 'You added the yearly cash flows without discounting, and the resale value is missing.', f2],
        ['raw-plus-pv', `D1*${n}+${S}/(1+${r})^${n}`, 'You did not discount the yearly cash flows. Money that comes later is worth less today.', f2],
        ['perp-only', `D1/${r}`, 'You divided the cash flow by the rate. That is for money that comes forever. This business runs for a fixed number of years.', f2],
        ['lump-all', `(D1*${n}+${S})/(1+${r})^${n}`, 'You added all the money and discounted the total over all the years. The yearly cash flows come earlier, each in its own year.', f2],
        ['resale-pv-only', `${S}/(1+${r})^${n}`, 'You only have the value of the resale. The yearly cash flows belong in the present value too.', f2],
        ['one-flow', `D1/(1+${r})+${S}/(1+${r})^${n}`, 'You counted the yearly cash flow for one year only. It comes every year.', f2],
      ]),
      ...at('D3', [
        ['net-price-off', `-PV(${r},${n},D1)-(${C}-${S})`, 'The resale value is counted at its full amount today. It comes only in the last year, so it must be discounted.', 'Discount the resale value to today before you add it.'],
        ['reversed-npv', `${C}-D2`, 'You subtracted the other way round. The NPV is the present value minus the cost.', f3],
        ['npv-ratio', `D2/${C}`, 'You divided the present value by the cost. For the NPV you subtract the cost.', f3],
        ['npv-spread', `D2-${C}*(1+${r})`, 'You let the cost grow with the rate. The cost is paid today, so it stays as it is.', f3],
        ['cost-discounted', `D2-${C}/(1+${r})`, 'You discounted the equipment cost. It is paid today, so it stays as it is.', f3],
        ['cost-discounted-n', `D2-${C}/(1+${r})^${n}`, 'You discounted the equipment cost over all the years. It is paid today, so it stays as it is.', f3],
        ['resale-again', `D2-${C}+${S}`, 'You added the resale value on top. It is already in the present value, so it is counted twice.', f3],
        ['resale-off-cost', `D2-(${C}+${S})`, 'You subtracted the resale value together with the cost. The resale value is money you receive.', f3],
        ['cost-over-years', `D2-${C}/${n}`, 'You subtracted only one yearly part of the cost. The whole cost is paid today.', f3],
      ]),
      ...at('D4', [
        ['irr-no-rate', `RATE(${n},D1,${C},${S})`, 'Your RATE could not find a real rate: it shows about minus 100%. RATE compares the money you pay at the start with the money you get later. So its third place needs the equipment cost with a minus sign, and your formula does not have that there.', 'Give RATE the years, the yearly cash flow, minus the equipment cost, and the resale value at the end.'],
        ['irr-over-net-price', `D1/(${C}-${S})`, 'You divided the yearly cash flow by the cost minus the resale value. That ignores the years. The IRR is the rate where the NPV becomes zero.', f4],
        ['irr-over-cost', `D1/${C}`, 'You divided the yearly cash flow by the cost. That ignores that the business ends after some years. The IRR is the rate where the NPV becomes zero.', f4],
        ['irr-revenue', `RATE(${n},${rv},-${C},${S})`, 'You used the revenue in RATE. The cash costs must come off first.', f4],
        ['irr-pv-as-price', `RATE(${n},D1,-D2,${S})`, 'You used the present value as the price in RATE. Then you only get the rate back that you put in. The price you pay is the equipment cost.', f4],
        ['irr-net-price', `RATE(${n},D1,-(${C}-${S}))`, 'You took the resale value off the cost today. It comes only in the last year, so it belongs in the last part of RATE.', f4],
        ['irr-net-price-both', `RATE(${n},D1,-(${C}-${S}),${S})`, 'You took the resale value off the cost and also used it at the end, so it is counted twice.', f4],
        ['irr-resale-each-year', `RATE(${n},D1+${S},-${C})`, 'You added the resale value to every yearly cash flow. The equipment is sold only once, in the last year.', f4],
        ['irr-short', `RATE(${n}-1,D1,-${C},${S})`, 'You used one year too few in RATE.', f4],
        ['irr-long', `RATE(${n}+1,D1,-${C},${S})`, 'You used one year too many in RATE.', f4],
        ['irr-begin', `RATE(${n},D1,-${C},${S},1)`, 'You set RATE to money at the START of each year. The cash flows come at the end of each year.', 'Leave out the last part (type) of RATE.'],
        ['irr-total-year', `(D1*${n}+${S}-${C})/${C}/${n}`, 'You divided the total profit by the cost and by the years. That ignores when the money comes.', f4],
        ['irr-root', `((D1*${n}+${S})/${C})^(1/${n})-1`, 'You took the growth per year from the cost to the total cash. That treats all the money as if it came in the last year.', f4],
        ['irr-extra', `RATE(${n},D1,-${C},${S})-${r}`, 'You took the required return off the IRR. The IRR does not depend on it.', f4],
      ]),
    ];
    const all = [...base, ...list], out = [...list];
    out.push(layout(ref, all, { H1: `=-PV(${r},${n},D1)`, H2: `=${S}/(1+${r})^${n}`, D2: '=H1+H2' }, { H1: 'Present value of the yearly cash flows', H2: 'Present value of the resale value: divided by (1 + rate) to the power of the years' }, [
      ...at('H1', [
        ['ann-raw', `D1*${n}`, 'You added the yearly cash flows without discounting. Money that comes later is worth less today.', 'Use -PV(rate, years, yearly cash flow).'],
        ['ann-forever', `D1/${r}`, 'You divided the cash flow by the rate. That is for money that comes forever.', 'Use -PV(rate, years, yearly cash flow).'],
        ['ann-lump', `D1*${n}/(1+${r})^${n}`, 'You discounted the total as if all the money came in the last year. The cash flows come every year.', 'Use -PV(rate, years, yearly cash flow).'],
        ['ann-future', `-FV(${r},${n},D1)`, 'You used FV. That is the value in the last year. The NPV needs the value today.', 'Use -PV(rate, years, yearly cash flow).'],
        ['ann-begin', `-PV(${r},${n},D1,0,1)`, 'You set PV to money at the START of each year. The cash flows come at the end of each year.', 'Leave out the last part (type) of PV.'],
        ['ann-swap', `-PV(${n},${r},D1)`, 'You swapped the rate and the years in PV. The rate comes first.', 'Use -PV(rate, years, yearly cash flow).'],
        ['ann-short', `-PV(${r},${n}-1,D1)`, 'You counted one year too few.', 'Use -PV(rate, years, yearly cash flow).'],
        ['ann-revenue', `-PV(${r},${n},${rv})`, 'You used the revenue. The cash costs must come off first.', 'Use the yearly cash flow: revenue minus cash costs.'],
      ]),
      ...at('H2', [
        ['sale-once', `${S}/(1+${r})`, 'You discounted the resale value for one year only. It comes in the last year.', 'Divide the resale value by (1 + rate)^years.'],
        ['sale-simple', `${S}/(1+${r}*${n})`, 'You multiplied the rate by the years. That is simple interest. Use the years as the power.', 'Divide the resale value by (1 + rate)^years.'],
        ['sale-grown', `${S}*(1+${r})^${n}`, 'You multiplied by (1 + rate). That moves money forward. To bring it back to today you divide.', 'Divide the resale value by (1 + rate)^years.'],
        ['sale-annuity', `-PV(${r},${n},${S})`, 'You treated the resale value as money that comes every year. The equipment is sold once.', 'Divide the resale value by (1 + rate)^years.'],
        ['sale-long', `${S}/(1+${r})^(${n}+1)`, 'The resale value is discounted one year too much, as if the equipment was sold one year AFTER the last yearly cash flow. It is sold at the end of the last year. In a table it must stand in the same row as the last yearly cash flow, not in an extra row below it.', 'Add the resale value to the cash flow of the last year.'],
        ['sale-short', `${S}/(1+${r})^(${n}-1)`, 'You discounted the resale value one year too little.', 'Divide the resale value by (1 + rate)^years.'],
        ['sale-minus', `-${S}/(1+${r})^${n}`, 'You subtracted the resale value. It is money you receive, so it makes the business worth more.', 'Add the present value of the resale value.'],
      ]),
    ], [['D2', ['H1', 'H2']], ['D3', ['D1', 'D2', 'H1', 'H2']], ['D4', ['D1'], true]]));
    if (N > 1 && N < 15) {
      const c = { L20: `=-${C}` }, nm = { L20: 'Cash flow of year 0: minus the equipment cost' };
      for (let t = 1; t <= N; t++) { c[`L${20 + t}`] = t === N ? `=D1+${S}` : '=D1'; nm[`L${20 + t}`] = t === N ? 'Cash flow of the last year: the yearly cash flow plus the resale value' : `Cash flow of year ${t}: revenue minus cash costs`; }
      const L = `L${20 + N}`, fL = 'In the last year use the yearly cash flow plus the resale value.';
      c.D2 = `=NPV(${r},L21:${L})`; c.D3 = '=D2+L20'; c.D4 = `=IRR(L20:${L})`;
      out.push(layout(ref, all, c, nm, [
        ...at(L, [
          ['last-only-sale', S, 'In the last year you counted only the resale value. The business also earns its yearly cash flow in that year.', fL],
          ['last-minus-sale', `D1-${S}`, 'You subtracted the resale value. It is money you receive.', fL],
        ]),
        ...at('D2', [
          ['yr-cost-inside', `NPV(${r},L20:${L})`, 'You put year 0 inside NPV. NPV treats its first number as money that comes after one year, so everything is discounted one year too much.', 'Use NPV from year 1 on and add year 0 afterwards.'],
          ['yr-sale-next', `NPV(${r},L21:L${19 + N},D1,${S})`, 'You put the resale value one year after the last cash flow. The equipment is sold at the end of the last year.', fL],
        ]),
        ...at('D3', [['yr-all-inside', `NPV(${r},L20:${L})`, 'You put year 0 inside NPV. NPV treats its first number as money that comes after one year, so everything is discounted one year too much.', 'Use NPV from year 1 on and add year 0 afterwards.'],
          ['yr-raw', `SUM(L20:${L})`, 'You added all the cash flows without discounting.', 'Use NPV from year 1 on and add year 0 afterwards.']]),
      ], [['D3', [L], false], ['D4', [L], false]]));
    }
    return out;
  },
  'payback': (ex, d, ref, base) => {
    const k = d.at(/Required return/), c = yearCells(d), al = {}, nm = {}, L = [];
    c.forEach((q, t) => { if (!t) return; const i = q.slice(1); al['L' + i] = `=1/(1+${k})^${t}`; nm['L' + i] = `Discount factor of year ${t}: 1 divided by (1 + required return) to the power of ${t}`; al['F' + i] = `=${q}*L${i}`; });
    // the same mistakes in a column of discount factors
    base.forEach((e) => { if (!e.over || !/^F\d+$/.test(e.step)) return; const o = {}; let ok = true;
      Object.entries(e.over).forEach(([s, f]) => { if (s[0] !== 'F') { o[s] = f; return; } const i = s.slice(1), m = String(f).match(new RegExp(`^=B${i}([*/])(.*)$`)); if (!m || !al['L' + i]) { ok = false; return; } o['L' + i] = m[1] === '*' ? `=${m[2]}` : `=1/${m[2]}`; });
      const s = 'L' + e.step.slice(1); if (ok && o[s] && !/no-brackets/.test(e.id)) L.push({ id: 'factor-' + e.id, step: s, over: o, why: e.why, fix: e.fix }); });
    return [layout(ref, base, al, nm, L)];
  },
  'pi': (ex, d, ref, base) => {
    const r = d.at(/Required return/), c = yearCells(d), T = c.length - 1, rg = `${c[1]}:${c[T]}`, w = `${c[0]}:${c[T]}`, avg = (T + 1) / 2;
    const f1 = 'Discount all the cash flows from year 1 to the last year with the required return, without the cost.', f3 = 'Divide the present value of the later cash flows by the cost.', f4 = 'Subtract the cost from the present value of the later cash flows.';
    const list = [
      ...at('D1', [
        ...(T > 2 ? [['from-two', c.slice(1).map((q, i) => `${q}/(1+${r})^${Math.max(1, i)}`).join('+'), 'From year 2 on you discounted one year too little. The power is the number of the year of the cash flow.', f1]] : []),
        ['lump', `SUM(${rg})/(1+${r})^${T}`, 'You added the cash flows and discounted the total over all the years, as if all the money came at the end. Each cash flow must be discounted for its own year.', f1],
        ['lump-one', `SUM(${rg})/(1+${r})`, 'You added the cash flows and discounted the total for one year only. Each cash flow must be discounted for its own year.', f1],
        ...(T > 1 ? [['lump-average', `SUM(${rg})/(1+${r})^${avg}`, 'You added the cash flows and discounted the total for the average number of years. That is only close. Each cash flow must be discounted for its own year.', f1],
          ['annuity-average', `PV(${r},${T},-AVERAGE(${rg}))`, 'You used the average cash flow for every year. The cash flows differ, and early money is worth more, so each year needs its own cash flow.', f1]] : []),
        ['percent-off', `SUM(${rg})*(1-${r})`, 'You took the required return off the total as a percent. Each cash flow must be discounted for its own year.', f1],
        ['future', c.slice(1).map((q, i) => `${q}*(1+${r})^${i + 1}`).join('+'), 'You multiplied by (1 + required return) to the power of the year. That moves money forward. To bring later money back to today you divide.', f1],
        ['net-raw', `SUM(${w})`, 'You added all the cash flows, the cost too, without discounting. This answer needs the present value of the later cash flows only.', f1],
        ['at-irr', `NPV(IRR(${w}),${rg})`, 'You discounted with the IRR. The present value uses the required return.', f1],
        ['cost-added', `NPV(${r},${rg})-${c[0]}`, 'You added the cost to the present value. This answer holds only the later cash flows.', f1],
      ]),
      ...at('D3', [
        ['pi-minus-one', 'D1/D2-1', 'You subtracted 1. That is the NPV per unit of cost. The profitability index is present value divided by cost.', f3],
        ['pi-raw', `SUM(${rg})/D2`, 'You divided the cash flows without discounting them. The index uses their PRESENT value.', f3],
        ['pi-sum-cost', 'D1/(D1+D2)', 'You divided by the present value and the cost together. The index divides by the cost alone.', f3],
        ['pi-per-year', `D1/D2/${T}`, 'You divided by the number of years as well. The index looks at the whole project.', f3],
        ['pi-npv-pv', 'D4/D1', 'You divided the NPV by the present value. The index is the present value divided by the cost.', f3],
        ['pi-cost-npv', 'D2/D4', 'You divided the cost by the NPV. The index is the present value divided by the cost.', f3],
        ['pi-discounted', `D1/D2/(1+${r})`, 'You discounted once more. The present value is already in today\'s money.', f3],
        ['pi-raw-minus-cost', `SUM(${w})/D2`, 'You divided the total profit by the cost, without discounting. The index uses the PRESENT value of the later cash flows.', f3],
      ]),
      ...at('D4', [
        ['npv-discounted', `(D1-D2)/(1+${r})`, 'You discounted the NPV once more. The present value and the cost are both in today\'s money already.', f4],
        ['npv-discounted-end', `(D1-D2)/(1+${r})^${T}`, 'You discounted the NPV once more. The present value and the cost are both in today\'s money already.', f4],
        ['npv-raw', `SUM(${w})`, 'You added all the cash flows without discounting. The NPV uses the PRESENT value of the later cash flows.', f4],
        ['npv-cost-twice', 'D1-2*D2', 'You subtracted the cost twice.', f4],
        ['npv-cost-discounted', `D1-D2/(1+${r})`, 'You discounted the cost. It is paid today, so it stays as it is.', f4],
        ['npv-cost-grown', `D1-D2*(1+${r})`, 'You let the cost grow with the rate. It is paid today, so it stays as it is.', f4],
        ['npv-index', 'D1/D2', 'You divided the present value by the cost. That is the profitability index. For the NPV you subtract.', f4],
        ['npv-index-minus', 'D3-1', 'You subtracted 1 from the index. That is the NPV per unit of cost. The NPV itself is an amount of money.', f4],
      ]),
    ];
    const all = [...base, ...list], out = [...list], tb = table(r, c, 'D1', 'M', 'N'), pl = [...tb.plan, ['D3', ['D1']], ['D4', ['D1']]];
    out.push(layout(ref, all, { ...tb.cells, D1: `=${tb.sum}` }, tb.names, tb.lib, pl), tb.again(ref, all, { ...tb.cells, D1: `=${tb.sum}` }, tb.names));
    // PV with the discounted cost in one table: the NPV is the total of the whole column
    const u = used(r, c, 'D4', 'P');
    out.push(...u.now.map((e) => ({ ...e })), layout(ref, all, { ...u.cells, D1: `=NPV(${r},${u.rng})`, D4: '=D1-D2' }, u.names, u.lib.filter((e) => e.step !== 'D4').flatMap((e) => [e, { ...e, id: e.id + '-pv', step: 'D1', over: { ...e.over, D1: `=NPV(${r},${u.rng})` } }])));
    return out;
  },
};
const place = {
  'mutually-exclusive': { alt: 'now' },
  'npv-irr': { alt: 'now' },
  'npv-capm': { alt: 'now rf-only market-return-only no-rf average-rates beta-times-rf' },
  'aar': { alt: 'aar-pretax', drop: 'book-is-dep book-full-cost book-after-one' },
  'npv-operating': { top: 'irr-no-rate' },
  'crossover': { alt: 'irr-plan-a irr-plan-b' },
  'pi': { alt: 'no-discount cost-inside-npv cost-in-year1 net-raw cost-added now' },
  'mirr': { alt: 'mv-full c-mv-full mv-full-sum c-mv-full-sum mv-once c-mv-once mv-once-sum c-mv-once-sum', top: 'mv-full c-mv-full mv-once c-mv-once' },
  'payback': { alt: 'disc-year2-exponent-one' },
};

// ==== round 2: more mistakes: (ex, d, ref, all the lists above, the "more" list) => list
// too many pairs make the search slow: then only pairs with at least one of the most typical mistakes stay
const trim = (list, L, max = 1300) => {
  const ids = new Set(L.map((e) => e.id)), size = (l) => l.length + l.reduce((s, e) => s + (e.alt ? e.lib.length : 0), 0), cut = (l, k) => l.map((e) => (e.alt ? { ...e, lib: cut(e.lib, k) } : e)).filter((e) => e.alt || e.keep || !e.id.includes('+') || e.id.replace(/~.*$/, '').split('+').filter((p) => ids.has(p)).length >= k);
  let out = list; for (const k of [1, 2, 3]) if (size(out) > max) out = cut(out, k); return out;
};
// a present value worked out in a wrong way. r: rate, c: [year 0, year 1, ...] cells, c0: what is added for year 0 ('' = nothing)
const pvMore = (step, r, c, c0, fix, pre = '') => {
  const T = c.length - 1, ys = Array.from({ length: T }, (_, i) => i + 1), rg = `${c[1]}:${c[T]}`, S = (g) => ys.map(g).join('+') + c0;
  return at(step, [
    ['cont', `NPV(EXP(${r})-1,${rg})${c0}`, 'You discounted with EXP, so with interest that is added at every moment. The rate here is a normal rate per year, so you divide by (1 + rate) once for every year.', fix],
    ['monthly', `NPV((1+${r}/12)^12-1,${rg})${c0}`, 'You split the rate over 12 months and discounted month by month. The rate is per year and the cash flows come once a year, so you discount per year.', fix],
    ['mid-year', `NPV(${r},${rg})*(1+${r})^0.5${c0}`, 'You discounted as if the money came in the middle of each year. Here each cash flow comes at the END of its year, so the power is the whole number of the year.', fix],
    ['years-backwards', S((t) => `${c[t]}/(1+${r})^${T + 1 - t}`), 'You counted the years backwards: the first cash flow is discounted the longest and the last one the shortest. Money that comes later must be discounted more.', fix],
    ['middle-year', `SUM(${rg})/(1+${r})^${(T + 1) / 2}${c0}`, 'You added all the cash flows and discounted the total once with the average number of years. Each cash flow must be discounted with its own year.', fix],
    ['simple-back', `SUM(${rg})/(1+${r}*${T})${c0}`, 'You added all the cash flows and divided the total once by 1 plus rate times years. That is simple interest, and it treats all the money as if it came at the end.', fix],
    ['simple-off', S((t) => `${c[t]}*(1-${r}*${t})`), 'You took the rate times the year off each cash flow. Discounting is not a straight line: divide by (1 + rate) once for every year.', fix],
    ['half-discounted', S((t) => (t === 1 ? c[t] : `${c[t]}/(1+${r})^${t}`)), 'You did not discount the cash flow of year 1. It comes after one year, so it is worth less today, just like the later ones.', fix],
  ], pre);
};
// a wrong whole-project number that forgets what an NPV is
const npvMore = (step, r, c, own, fix, pre = '') => { const T = c.length - 1, rg = `${c[1]}:${c[T]}`; return at(step, [
  ['return-in-money', `SUM(${rg})+${c[0]}+${c[0]}*${r}*${T}`, 'You added up the cash flows and took a yearly return on the cost off. That treats all years the same. In an NPV each cash flow is discounted with its own year.', fix],
  ['cost-with-interest', `SUM(${rg})+${c[0]}*(1+${r})^${T}`, 'You let the cost grow until the last year and compared it with the plain cash flows. The early cash flows would grow too. An NPV brings every cash flow back to today.', fix],
  ['npv-per-year', `(${own})/${T}`, 'You divided the NPV by the number of years. The NPV is one amount for the whole project, in money of today.', 'Do not divide by the years.'],
  ['npv-flipped', `-(${own})`, 'Your NPV has the wrong sign. The cost is money you pay, so it is minus, and the later cash flows count as plus.', fix],
], pre); };
// a rate that is not an IRR
const irrMore = (step, r, c, pre = '') => { const T = c.length - 1, rg = `${c[1]}:${c[T]}`, w = `${c[0]}:${c[T]}`, C = `(-${c[0]})`, f = 'Use IRR on the cash flows as they are in the question, from year 0 to the last year.'; return at(step, [
  ['irr-of-discounted', `(1+IRR(${w}))/(1+${r})-1`, 'You took the IRR of cash flows that were discounted already. IRR does the discounting itself, so now the time is counted twice and your rate is too low.', f],
  ['irr-margin', `(SUM(${rg})+${c[0]})/SUM(${rg})`, 'You divided the total profit by the total cash that comes in. That is a share of the cash, not a yearly rate. The IRR is the discount rate that makes the NPV zero.', f],
  ['irr-profit-per-year', `(AVERAGE(${rg})+${c[0]}/${T})/${C}*2`, 'You divided the average yearly profit by half of the cost. That is an accounting return, and it ignores when the money comes in. The IRR is the discount rate that makes the NPV zero.', f],
  ['irr-flow-growth', `(${c[T]}/${c[1]})^(1/${T - 1})-1`, 'You worked out how fast the yearly cash flows change. That says nothing about the cost. The IRR is the discount rate that makes the NPV zero, with the cost included.', f],
  ['irr-cost-spread', `IRR(${w})/${T}`, 'You divided the IRR by the number of years. The IRR is a rate per year already.', 'Use the IRR as it is.'],
  ['irr-monthly', `(1+IRR(${w}))^(1/12)-1`, 'You turned the IRR into a rate per month. The cash flows come once a year, so IRR gives the yearly rate that the question asks for.', 'Use the IRR as it is.'],
  ['irr-log', `LN(1+IRR(${w}))`, 'You took the logarithm of the IRR. That gives a rate for interest that is added at every moment. The question asks for the normal yearly rate.', 'Use the IRR as it is.'],
].filter((e) => T > 2 || e[0] !== 'irr-flow-growth'), pre); };
const more2 = {
  'payback': (ex, d) => {
    const k = d.at(/Required return/), c = yearCells(d), T = c.length - 1, rg = `${c[1]}:${c[T]}`, C = `(-${c[0]})`, raw = Math.abs(+d.raw[c[0]]), F = (t) => 'F' + c[t].slice(1), L = [];
    const col = (id, S, g, why, fix) => L.push({ id, step: F(S), over: Object.fromEntries(c.map((_, t) => [F(t), '=' + g(t)])), why, fix });
    const fx = 'Divide the cash flow of each year by (1 + required return)^year. Year 0 is today and stays as it is.';
    col('disc-cont', 1, (t) => `${c[t]}*EXP(-${k}*${t})`, 'You discounted with EXP, so with interest that is added at every moment. The required return is a normal rate per year.', fx);
    col('disc-mid-year', 1, (t) => (t ? `${c[t]}/(1+${k})^${t - 0.5}` : c[0]), 'You discounted as if the money came in the middle of each year. Here the power is the whole number of the year.', fx);
    col('disc-backwards', 1, (t) => (t ? `${c[t]}/(1+${k})^${T + 1 - t}` : c[0]), 'You counted the years backwards: the first cash flow is discounted the longest. Money that comes later must be discounted more.', fx);
    col('disc-simple-off', 2, (t) => (t ? `${c[t]}*(1-${k}*${t})` : c[0]), 'You took the required return times the year off each cash flow. Discounting is not a straight line: divide by (1 + rate) once for every year.', fx);
    const f2 = 'Add up the cash flows year by year. Payback = full years while the total is still negative + (the amount still missing ÷ the cash flow of the next year).';
    L.push(...at('J2', [
      ['avg-cash-flow-typed', `${raw}/AVERAGE(${rg})`, 'You divided the cost by the average yearly cash flow. That shortcut only works when every year brings the same cash. Here the cash flows differ, so you must add them up year by year.', f2],
      ['times-back', `SUM(${rg})/${C}`, 'You divided all the cash by the cost. That tells how many TIMES you get the cost back, not how many years it takes.', f2],
      ['last-year-cash', `${C}/${c[T]}`, 'You divided the cost by the cash flow of the last year only. Each year brings a different amount, so you must add them up year by year.', f2],
      ['share-of-life', `${C}/SUM(${rg})`, 'You divided the cost by all the cash together. That is a share of the cash, not a number of years.', f2],
      ['biggest-year', `${C}/MAX(${rg})`, 'You divided the cost by the biggest yearly cash flow. Each year brings a different amount, so you must add them up year by year.', f2],
      ['pay-and-return', `(${C}*(1+${k}))/AVERAGE(${rg})`, 'You put the required return on top of the cost and divided by the average cash flow. The normal payback uses no rate at all, and the cash flows must be added up year by year.', f2],
    ]), ...at('J3', [
      ['disc-avg-typed', `${raw}/AVERAGE(F${c[1].slice(1)}:F${c[T].slice(1)})`, 'You divided the cost by the average DISCOUNTED cash flow. The discounted cash flows differ from year to year, so you must add them up year by year.', 'Do the same as for the payback, but with the discounted cash flows.'],
      ['disc-times-power', `J2*(1+${k})^J2`, 'You let the payback TIME grow with the required return. The rate works on money, not on years.', 'Discount each cash flow first, then find the payback with the discounted numbers.'],
      ['disc-plus-rate', `J2+${k}`, 'You added the required return to the payback time. One is a rate and the other a number of years.', 'Discount each cash flow first, then find the payback with the discounted numbers.'],
    ]));
    return L;
  },
  'npv-irr': (ex, d) => {
    const r = d.at(/Required return/), c = yearCells(d), f = 'Use NPV with the required return on the cash flows from year 1 on, then add the year 0 cost.';
    return [...pvMore('D1', r, c, '+' + c[0], f), ...npvMore('D1', r, c, 'D1'.replace('D1', `NPV(${r},${c[1]}:${c[c.length - 1]})+${c[0]}`), f), ...irrMore('D2', r, c)];
  },
  'npv-capm': (ex, d) => {
    const b = d.at(/Beta/), rf = d.at(/Risk-free/), mk = d.has(/Expected market return/), m = mk ? d.at(/Expected market/) : d.at(/Market risk premium/), p = mk ? `(${m}-${rf})` : m, M = mk ? m : `(${rf}+${m})`;
    const c = yearCells(d), f1 = 'Use risk-free rate + beta × (extra return of the market above the risk-free rate).', f = 'Use NPV with the discount rate on the cash flows from year 1 on, then add the year 0 cost.';
    return [...at('D1', [
      ['capm-beta-percent', `${rf}+${b}/100`, 'You added beta to the risk-free rate as if it were a percent. Beta is not a rate. It tells how many times the extra return of the market you need.', f1],
      ['capm-beta-power', `(1+${M})^${b}-1`, 'You used beta as a power. In the CAPM beta multiplies the extra return of the market.', f1],
      ['capm-real-premium', `${rf}+${b}*((1+${M})/(1+${rf})-1)`, 'You divided (1 + market return) by (1 + risk-free rate) to get the extra return. That is how you take out inflation. In the CAPM you simply subtract the two rates.', f1],
      ['capm-beta-squared', `${rf}+${b}^2*${p}`, 'Beta is in your rate two times. It multiplies the extra return of the market once.', f1],
    ]), ...pvMore('D2', 'D1', c, '+' + c[0], f), ...npvMore('D2', 'D1', c, `NPV(D1,${c[1]}:${c[c.length - 1]})+${c[0]}`, f)];
  },
  'pi': (ex, d) => {
    const r = d.at(/Required return/), c = yearCells(d), T = c.length - 1, rg = `${c[1]}:${c[T]}`, f1 = 'Discount all the cash flows from year 1 to the last year with the required return, without the cost.', f3 = 'Divide the present value of the later cash flows by the cost.', f4 = 'Subtract the cost from the present value of the later cash flows.';
    return [...pvMore('D1', r, c, '', f1).filter((e) => !/middle-year|half-disc/.test(e.id)), ...at('D3', [
      ['pi-root', `(D1/D2)^(1/${T})-1`, 'You turned the index into a yearly growth rate with a root. The index is one simple division, without the years.', f3],
      ['pi-raw-share', `(SUM(${rg})-D2)/SUM(${rg})`, 'You divided the total profit by the total cash. The index uses the PRESENT value of the later cash flows, divided by the cost.', f3],
      ['pi-average', 'D1/D2/2', 'You divided by two as well. The index is one division: present value by cost.', f3],
    ]), ...at('D4', [
      ['npv-times-index', '(D1-D2)*D1/D2', 'You multiplied the NPV by the index. The two are separate answers. The NPV is only a subtraction.', f4],
      ['npv-per-year', `(D1-D2)/${T}`, 'You divided the NPV by the number of years. The NPV is one amount for the whole project.', 'Do not divide by the years.'],
      ['npv-cost-interest', `SUM(${rg})-D2*(1+${r})^${T}`, 'You let the cost grow until the last year and compared it with the plain cash flows. An NPV brings every cash flow back to today.', f4],
    ])];
  },
  'npv-operating': (ex, d) => {
    const C = d.at(/Equipment cost/), rv = d.at(/Revenue per year/), cc = d.at(/Cash costs/), n = d.at(/Years/), S = d.at(/Resale value/), r = d.at(/Return on similar/), w = 'You spread the resale value over the years and added a part to every yearly cash flow. All of it comes at the end of the last year, so your value is too high.';
    const f2 = 'Bring every yearly cash flow and the resale value back to today with the return on similar businesses, and add them up.', f3 = 'Use -PV(rate, years, yearly cash flow, resale value) and subtract the equipment cost once.', f4 = 'Use RATE(years, yearly cash flow, -equipment cost, resale value).';
    const both = [
      ['cont', `-PV(EXP(${r})-1,${n},D1,${S})`, 'You discounted with EXP, so with interest that is added at every moment. The return here is a normal rate per year.'],
      ['monthly-rate', `-PV((1+${r}/12)^12-1,${n},D1,${S})`, 'You split the return over 12 months and discounted month by month. The return is per year and the cash flows come once a year.'],
      ['middle-year', `D1*${n}/(1+${r})^((${n}+1)/2)+${S}/(1+${r})^${n}`, 'You added the yearly cash flows and discounted the total once with the average number of years. Each cash flow must be discounted with its own year.'],
      ['resale-half', `-PV(${r},${n},D1)+${S}/2/(1+${r})^${n}`, 'You counted only half of the resale value. You get the whole amount when you sell the equipment.'],
      ['tax-like-costs', `-PV(${r},${n},D1-${r}*${C},${S})`, 'You took a yearly return on the equipment cost off the cash flow. Discounting already takes care of the required return, so it is counted twice.'],
      ['costs-not-discounted', `-PV(${r},${n},${rv},${S})-${cc}*${n}`, 'You discounted the revenue but not the cash costs. The costs are paid in the same years, so they are discounted too.'],
      ['simple-total', `(D1*${n}+${S})/(1+${r}*${n})`, 'You added all the money and divided once by 1 plus rate times years. That is simple interest, and it treats all the money as if it came at the end.'],
    ];
    return [...at('D2', [...both, ['resale-spread', `-PV(${r},${n},D1+${S}/${n})`, w]].map((e) => [...e, f2]), 'pv-'),
      ...at('D3', [...both.map(([i, g, y]) => [i, `${g}-${C}`, y]), ['resale-spread', `-PV(${r},${n},D1+${S}/${n})-${C}`, w]].map((e) => [...e, f3]), 'npv-'),
      ...at('D3', [
        ['npv-per-year', `(D2-${C})/${n}`, 'You divided the NPV by the number of years. The NPV is one amount for the whole business, in money of today.', 'Do not divide by the years.'],
      ]),
      ...at('D4', [
        ['irr-resale-spread', `RATE(${n},D1+${S}/${n},-${C})`, 'You spread the resale value over the years and added a part to every yearly cash flow. All of it comes at the end of the last year, so your rate is too high.', f4],
        ['irr-resale-discounted', `RATE(${n},D1,-${C},${S}/(1+${r})^${n})`, 'You discounted the resale value before you used RATE. RATE does the discounting itself, so give it the amount that comes in at the end.', f4],
        ['irr-npv-per-year', `D3/${n}/${C}`, 'You divided the NPV per year by the cost. The IRR is the discount rate that makes the NPV zero.', f4],
        ['irr-dep-return-half', `(D1-${C}/${n})/(${C}/2)`, 'You worked out an average accounting return. The IRR is another number: the discount rate that makes the NPV zero.', f4],
        ['irr-margin', `D1/${rv}`, 'You divided the cash flow by the revenue. That is a profit margin. The IRR compares the cash flows with the cost of the equipment.', f4],
        ['irr-log', `LN(1+RATE(${n},D1,-${C},${S}))`, 'You took the logarithm of the IRR. The question asks for the normal yearly rate.', 'Use the result of RATE as it is.'],
      ])];
  },
  'aar': (ex, d) => {
    const I = d.at(/Investment/), n = d.at(/Life/), P = d.at(/Profit before/), t = d.at(/Tax rate/), N = +d.raw[n], ys = Array.from({ length: N }, (_, i) => i + 1);
    const f1 = 'Depreciation per year = investment divided by the years of its life, the same amount every year.', f2 = 'Use (profit minus yearly depreciation) times (1 minus tax rate). Every year pays the tax. When you copy a formula, write the tax rate with $ signs.', f3 = 'The average book value is the investment divided by 2.', f4 = 'Divide the net income of one year by the average book value.';
    return [...at('D1', [
      ['dep-declining', `${I}*(1-(1-1/${n})^${n})/${n}`, 'You took the same share of the book value that is LEFT each year. Then depreciation becomes smaller every year and the cost is never written off completely. Straight-line depreciation takes the same amount of money every year.', f1],
      ['dep-declining-double', `${I}*(1-(1-2/${n})^${n})/${n}`, 'You took double the share of the book value that is LEFT each year. Straight-line depreciation takes the same amount of money every year.', f1],
      ['dep-as-loan', `-PMT(${t},${n},${I})`, 'You worked out a yearly loan payment. Depreciation is not a payment and has no interest: it is the cost spread evenly over the years.', f1],
    ]), ...at('D2', [
      ['tax-one-year', `(${P}-D1)-(${P}-D1)*${t}/${n}`, 'In this average only ONE year pays tax and the other years keep the whole profit. This happens when the tax cell moves along to an empty cell while you copy. Every year pays the same tax rate.', f2],
      ['tax-all-but-one', `(${P}-D1)*(1-${t}*(${n}-1)/${n})`, 'In this average one year pays no tax. Every year pays the same tax rate.', f2],
      ['dep-first-year', `(${P}-D1/${n})*(1-${t})`, 'In this average the depreciation is far too small: only one year of it is in there. Every year carries its own depreciation.', f2],
      ['income-interest', `(${P}-D1)*(1-${t})/(1+${t})`, 'The tax is taken off two times: once with (1 minus tax rate) and once with a division by (1 plus tax rate). Once is enough.', f2],
      ['tax-on-each', `${P}*(1-${t})-D1*(1+${t})`, 'You put the tax on top of the depreciation. Depreciation is a cost, so it LOWERS the profit that is taxed.', f2],
    ]), ...at('D3', [
      ['book-per-year', `${I}/${n}`, 'You divided the investment by the years. That is the yearly depreciation, not the average value of the investment in the books.', f3],
      ['book-n-plus', `${I}/(${n}+1)`, 'You divided the starting value by the number of book values. For an average you first add ALL the book values and then divide.', f3],
      ['book-declining', `${I}*(1-(1-1/${n})^${N + 1})/(1-(1-1/${n}))/${N + 1}`, 'Your book value falls by the same share every year, so it never reaches 0. In a straight line it falls by the same amount of money every year.', f3],
    ]), ...at('D4', [
      ['aar-yearly-root', `(1+D2*${n}/D3)^(1/${n})-1`, 'You turned a total return into yearly growth with a root. The average accounting return is one simple division.', f4],
      ['aar-share', 'D2/(D2+D3)', 'You divided the income by income and book value together. The return divides by the average book value alone.', f4],
      ['aar-cost-minus-income', `(D2*${n}-${I})/${I}`, 'You worked out the total income minus the cost, divided by the cost. The average accounting return uses the income of ONE year and the average book value.', f4],
    ])].filter((e) => N > 1 && !(N === 2 && /double|half|all-but/.test(e.id)));
  },
  'mirr': (ex, d, ref) => {
    const k = d.at(/^Discount rate/), re = d.at(/^Reinvestment rate/), a = yearCells(d), T = a.length - 1, ys = Array.from({ length: T }, (_, i) => i + 1), C = `(-${a[0]})`;
    const sg = a.map((c) => Math.sign(Number(d.raw[c]))), pos = ys.filter((t) => sg[t] > 0), neg = ys.filter((t) => sg[t] < 0);
    const f4 = 'Move ALL the cash flows after year 0 to the LAST year, add them, divide by the cost and take the power 1 divided by the number of years. Then subtract 1.', f7 = 'Divide the money received (moved to the last year) by the money paid (moved to today), take the power 1 divided by the number of years, then subtract 1.', f2 = 'Move the negative later cash flow back to year 0 with the discount rate, then take the IRR of the new cash flows.';
    const mv = (S, g) => S.map((t) => `${a[t]}*(1+${re})^(${g(t)})`).join('+'), stop = [...ys.slice(0, -1).map((t) => `${a[t]}*(1+${re})^${T - 1 - t}`), a[T]].join('+');
    const wy = 'You moved the earlier cash flows only to the year BEFORE the last one, while the last cash flow stands in the last year. All the amounts must be in the same year before you add them.';
    // a column with the years that are left until the last year
    const W = (t) => 'W' + (20 + t), wc = {}, wn = {}, ov = (g) => Object.fromEntries(ys.map((t) => [W(t), '=' + g(t)]));
    ys.forEach((t) => { wc[W(t)] = `=H1-${t}`; wn[W(t)] = `Years from year ${t} until the last year: number of years minus ${t}`; wc['E' + (t + 1)] = `=${a[t]}*(1+${re})^${W(t)}`; if (sg[t] > 0) wc['G' + (t + 1)] = `=${a[t]}*(1+${re})^${W(t)}`; });
    const fw = 'Years left = number of years minus the year of the cash flow. The last cash flow has 0 years left.';
    return [...at('H3', []), ...at('H4', [
      ['sum-not-moved', `((${ys.map((t) => a[t]).join('+')})/${C})^(1/${T})-1`, 'You added the cash flows of the different years as they are. In this approach the money that comes early is invested again until the last year, so it must first grow with the reinvestment rate.', f4],
      ['sum-not-moved-numbers', `((${ys.map((t) => `(${d.raw[a[t]]})`).join('+')})/(-(${d.raw[a[0]]})))^(1/${T})-1`, 'You added the cash flows of the different years as they are. In this approach the money that comes early is invested again until the last year, so it must first grow with the reinvestment rate.', f4],
      ['sum-year-before-too', `((${stop})/${C})^(1/${T})-1`, wy, f4],
      ['year-before-and-root', `((${stop})/${C})^(1/${T - 1})-1`, `Two things are wrong. First: ${wy} Second: you took the root with one year too few. The money grows from today to the last year, so all the years count.`, f4],
      ['h4-log', `LN(H3/${C})/${T}`, 'You used the logarithm to get the growth per year. That gives a rate for interest that is added at every moment. The MIRR is a normal yearly rate: use the root.', f4],
      ['h4-pv-cost', `(H3/(${C}*(1+${k})^${T}))`, 'You let the cost grow and divided the sum by it. That gives a ratio. The MIRR is the yearly growth from the cost to the sum.', f4],
    ]).map((e) => ({ ...e, typed: true })), ...at('H7', [
      ['h7-year-before', `((${mv(pos, (t) => T - 1 - t)})/(-H5))^(1/${T})-1`, 'You moved the positive cash flows only to the year before the last one. They must stand in the LAST year, because the money grows over all the years.', f7],
      ['h7-log', `LN(H6/(-H5))/${T}`, 'You used the logarithm to get the growth per year. The MIRR is a normal yearly rate: use the root.', f7],
      ['h7-pv-over-pv', `(H6/(1+${re})^${T}/(-H5))-1`, 'You brought the money received back to today as well and divided. That gives a ratio of present values. The MIRR is the yearly growth from the money paid to the money received.', f7],
    ]), ...at('H2', [
      ['h2-log', 'LN(1+H2)'.replace('H2', `IRR(D1:D${T + 1})`), 'You took the logarithm of the rate. The question asks for the normal yearly rate.', 'Use the IRR as it is.'],
      ['h2-sum-over-cost', `SUM(D2:D${T + 1})/(-D1)/${T}`, 'You divided the cash flows by the cost and by the years. That ignores when the money comes. The discounting approach uses the IRR.', f2],
    ]).filter((e) => neg.length || e.id !== 'h2-re-later'),
    { alt: inOrder({ ...ref.cells, ...wc }), names: wn, lib: [
      { id: 'left-one-more', step: W(1), over: ov((t) => `${T + 1 - t}`), why: 'You counted one year too many for every cash flow. The last cash flow stands in the last year already, so it has 0 years left and earns nothing more.', fix: fw },
      { id: 'left-one-less', step: W(1), over: ov((t) => `${T - 1 - t}`), why: 'You counted one year too few for every cash flow. The last cash flow has 0 years left, the one before it has 1.', fix: fw },
      { id: 'left-is-year', step: W(1), over: ov((t) => `${t}`), why: 'You used the year itself. A cash flow of year 1 waits for all the years AFTER year 1, so it grows the longest and not the shortest.', fix: fw },
    ] }];
  },
  'multiple-irr': (ex, d) => {
    const c = yearCells(d), [a, b, e] = c, w = `${a}:${e}`, r = d.at(/Required return/), g = 'You worked out how much one cash flow grows into the next one. That compares only two of the cash flows. An IRR is the discount rate at which ALL the cash flows together have an NPV of zero.';
    const f1 = 'Use IRR(year 0 to year 2, 0).', f2 = 'Use IRR(year 0 to year 2, 0.8), with a high starting guess.', f7 = 'Use NPV with the required return on years 1 and 2, then add the year 0 cost.', x = `SQRT(${b}^2-4*${a}*${e})`;
    return [...at('D1', [
      ['low-flow-growth', `-${e}/${b}-1`, g, f1], 
      ['low-is-high', `IRR(${w},0.8)`, 'This is the HIGHER of the two IRRs, so the two answers have changed places. IRR gives the rate that lies near the starting guess: a low guess finds the lower one. In the square root formula the cost of year 0 is negative and you divide by it, so PLUS the root gives the lower rate.', f1],
      ['low-gap', `IRR(${w},0.8)-IRR(${w},0)`, 'You subtracted the two IRRs. Each of them is an answer by itself.', f1],
      ['low-over-sum', `(${a}+${b}+${e})/(${b})`, 'You divided the total profit by the cash of year 1. That is no yearly rate, and it ignores the years.', f1],
    ]), ...at('D2', [
      ['high-last-growth', `(-${e}/(-${a}))^0.5-1`, 'You worked out the yearly growth from the cost to the last cash flow. That leaves out year 1, and the last cash flow is money you pay. An IRR is the rate at which ALL the cash flows together have an NPV of zero.', f2],
      ['high-low-doubled', `2*IRR(${w},0)`, 'You doubled the lower IRR. The second IRR is not a multiple of the first one. It is a different rate at which the NPV is zero too.', f2],
      ['high-sum', `IRR(${w},0)+IRR(${w},0.8)`, 'You added the two IRRs. Each of them is an answer by itself.', f2],
      ['high-squared', `(1+IRR(${w},0))^2-1`, 'You let the lower IRR work for two years. That is the growth over two years. The second IRR is a different YEARLY rate at which the NPV is zero too.', f2],
    ]), ...pvMore('D7', r, c, '+' + a, f7, 'n-'), ...npvMore('D7', r, c, `NPV(${r},${b}:${e})+${a}`, f7, 'n-')];
  },
  'crossover': (ex, d) => {
    const N = d.rows, T = N - 2, A = [], B = []; for (let i = 2; i <= N; i++) { A.push('B' + i); B.push('C' + i); }
    const f2 = 'Take the IRR of all the yearly differences, from year 0 to the last year.', f3 = 'Discount the cash flows of year 1 to the last year with the crossover rate, then add the year 0 cash flow as it is.', iA = `IRR(B2:B${N})`, iB = `IRR(C2:C${N})`;
    return [...at('F2', [
      ['cross-ratio', `(1+${iA})/(1+${iB})-1`, 'You compared the IRRs of the two plans with a division. The crossover rate is the IRR of the yearly DIFFERENCES between the plans.', f2],
      ['cross-product', `SQRT(${iA}*${iB})`, 'You multiplied the two IRRs and took the root. That is an average of the IRRs. At the crossover rate both plans have the same NPV, so you need the yearly differences.', f2],
      ['cross-sum-plans', `(SUM(B2:B${N})-SUM(C2:C${N}))/(-B2)`, 'You divided the difference in total profit by the cost. That ignores when the money comes. The timing decides the crossover rate.', f2],
      ['cross-first-gap', `-(D${N}/D3)-1`, 'You compared the last difference with the first one. That leaves out the years between them. The IRR uses the difference of every year and its time.', f2],
      ['cross-log', `LN(1+IRR(D2:D${N}))`, 'You took the logarithm of the rate. The question asks for the normal yearly rate.', 'Use the IRR of the differences as it is.'],
      ['cross-average-flows', `RATE(${T},AVERAGE(C3:C${N}),C2)`, 'You used RATE with the average cash flow of plan B. The crossover rate compares both plans year by year.', f2],
      ['cross-both-totals', `IRR(B2:B${N})*SUM(B3:B${N})/SUM(B3:C${N})+IRR(C2:C${N})*SUM(C3:C${N})/SUM(B3:C${N})`, 'You averaged the two IRRs with the total cash as weights. An average of IRRs is not the rate where both NPVs are equal.', f2],
    ]), ...pvMore('F3', 'F2', A, '+B2', f3, 'n-'), ...npvMore('F3', 'F2', A, `NPV(F2,B3:B${N})+B2`, f3, 'n-')];
  },
  'mutually-exclusive': (ex, d) => {
    const r = d.at(/Discount rate/), i0 = +d.at(/^0$/).slice(1), R = []; for (let i = i0; i <= d.rows; i++) R.push(i);
    const fn = 'Use NPV with the rate on years 1 to the last of this machine, then add its year 0 cost.', f5 = 'Take the higher of the two NPVs.', out = [];
    for (const [w, x, s, q] of [['A', 'B', 'D1', 'D3'], ['B', 'C', 'D2', 'D4']]) { const c = R.map((i) => x + i); out.push(...pvMore(s, r, c, '+' + c[0], fn, w + '-'), ...npvMore(s, r, c, `NPV(${r},${c[1]}:${c[c.length - 1]})+${c[0]}`, fn, w + '-'), ...irrMore(q, r, c, w + '-')); }
    return [...out, ...at('D5', [
      ['buy-ratio', 'MAX(D1,D2)/MIN(D1,D2)', 'You divided the two NPVs. The question asks for an amount: the NPV of the machine you buy.', f5],
      ['buy-irr-min', 'MIN(D3,D4)', 'You gave the lower IRR. The question asks for the NPV of the machine you buy, and that is an amount of money.', f5],
      ['buy-with-cost', `MAX(D1,D2)-B${i0}`, 'You added the cost back. That is the present value of the later cash flows. The NPV has the cost taken off.', 'Take the higher of the two NPVs as it is.'],
      ['buy-index', `MAX(D1,D2)/(-B${i0})`, 'You divided the NPV by the cost. The question asks for the NPV itself, as an amount of money.', f5],
      ['buy-per-year', `MAX(D1,D2)/${R.length - 1}`, 'You divided the NPV by the number of years. The NPV is one amount for the whole life of the machine.', f5],
    ])];
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'mirr': (d, ref) => { const m = (c) => (/\b([A-Z]\d+)\*\(/.exec(ref.cells[c] || '') || [])[1], out = [];
    for (let i = 2; i < 9; i++) ['E', 'G'].forEach((k) => { const c = m(k + i); if (c && ref.cells[k + (i + 1)]) out.push([k + i, c, 'This cash flow did not grow: you used it as it is. The money is invested again until the last year, so it must be moved forward.', 'Multiply the cash flow by (1 + reinvestment rate), once for every year until the last year.']); });
    Object.keys(ref.cells).filter((c) => /^F\d$/.test(c)).forEach((c) => { const x = /^=([A-Z]\d+)\/\(1/.exec(ref.cells[c]); if (x) out.push([c, x[1], 'This later payment is not discounted: you used it as it is. Money that is paid later is worth less today.', 'Divide it by (1 + discount rate), once for every year.']); });
    return out; },
};
Object.entries(helper).forEach(([id, h]) => { const f = more2[id]; more2[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });

// ==== round 3: more mistakes of beginners, above all in helper cells
const three = {
  'mutually-exclusive': (ex, d, ref) => {
    const i0 = +d.at(/^0$/).slice(1), n = d.rows, r = d.at(/Discount rate/), A = `B${i0}:B${n}`, B = `C${i0}:C${n}`, a = `B${i0 + 1}:B${n}`, b = `C${i0 + 1}:C${n}`, f = 'Compare the two NPVs and take the higher one: MAX(NPV of A, NPV of B).';
    const by = (id, x, y, why) => ({ id: `by-${id}`, step: 'D5', over: { S1: '=' + x, S2: '=' + y, D5: '=IF(S1>S2,D1,D2)' }, why, fix: f });
    return [{ bare: 1, alt: { ...ref.cells, S1: '=D1', S2: '=D2', D5: '=MAX(S1,S2)' }, names: { S1: 'The number of machine A that decides: its NPV', S2: 'The number of machine B that decides: its NPV' }, lib: [
      by('total', `SUM(${A})`, `SUM(${B})`, 'You ended up with the machine that has the LOWER NPV. It brings more cash in total, but much of that cash comes late, and money that comes later is worth less today. So the total cash without discounting must not decide. The higher NPV decides.'),
      by('irr', `IRR(${A})`, `IRR(${B})`, 'You ended up with the machine that has the LOWER NPV. Its IRR is higher, but the IRR is a percent and does not show how much value a machine adds. When you can buy only one machine, the higher NPV decides.'),
      by('late', `C${n}`, `B${n}`, 'You ended up with the NPV of the other machine. The machine with the higher NPV is the one to buy.'),
    ] }, ...at('D5', [
      ['buy-total', `MAX(SUM(${A}),SUM(${B}))`, 'You gave the higher total cash, without discounting. The question asks for the NPV of the machine you buy.', f],
      ['buy-pv', `MAX(NPV(${r},${a}),NPV(${r},${b}))`, 'You gave the present value of the later cash flows. The cost of the machine is not subtracted yet, so this is not the NPV.', f],
      ['buy-product', 'D1*D2', 'You multiplied the two NPVs. You buy only one machine, so only one of the two numbers is the answer.', f],
      ['buy-turned', 'MIN(D1,D2)-MAX(D1,D2)', 'You subtracted the higher NPV from the lower one. You buy one machine, so the answer is the NPV of that machine alone.', f],
    ])];
  },
  'npv-irr': (ex, d) => {
    const c = yearCells(d), T = c.length - 1, r = d.at(/Required return/), f = 'Use IRR on all the cash flows, from year 0 to the last year.', g = 'Use NPV with the required return on year 1 to the last year, then add the year 0 cost.';
    return [...at('D2', [
      ['r3-irr-plus-one', `1+IRR(${c[0]}:${c[T]})`, 'You added 1 to the IRR. The IRR is already the rate itself.', 'Use the result of IRR as it is.'],
      ['r3-irr-over-years', `IRR(${c[0]}:${c[T]})/${T}`, 'You divided the IRR by the years. The IRR is already a rate per year.', 'Use the result of IRR as it is.'],
      ['r3-irr-times-years', `IRR(${c[0]}:${c[T]})*${T}`, 'You multiplied the IRR by the years. The question asks for the rate per year, and that is the IRR itself.', 'Use the result of IRR as it is.'],
    ]), ...at('D1', [
      ['r3-cost-minus', `NPV(${r},${c[1]}:${c[T]})-${c[0]}`, 'You subtracted the cost, but it already has a minus sign in the question. Minus a minus number is a plus, so the cost was added.', g],
      ['r3-over-years', `(NPV(${r},${c[1]}:${c[T]})+${c[0]})/${T}`, 'You divided the NPV by the years. The NPV is one amount for the whole project.', g],
    ])];
  },
  'multiple-irr': (ex, d) => {
    const c = yearCells(d), w = `${c[0]}:${c[2]}`, k = d.at(/Required return/), f = 'Use NPV with the required return on year 1 and year 2, then add the year 0 cash flow.';
    return [...at('D2', [
      ['r3-gap', `IRR(${w},0.8)-IRR(${w},0)`, 'You subtracted the lower IRR from the higher one. The question asks for the higher IRR itself.', 'Use IRR on the three cash flows with a high starting guess, for example 0.8.'],
      ['r3-as-factor', `1+IRR(${w},0.8)`, 'You added 1 to the IRR. The IRR is already the rate itself.', 'Use the result of IRR as it is.'],
      ['r3-over-two', `IRR(${w},0.8)/2`, 'You divided the IRR by the two years. The IRR is already a rate per year.', 'Use the result of IRR as it is.'],
    ]), ...at('D1', [
      ['r3-low-factor', `1+IRR(${w},0)`, 'You added 1 to the IRR. The IRR is already the rate itself.', 'Use the result of IRR as it is.'],
      ['r3-low-over-two', `IRR(${w},0)/2`, 'You divided the IRR by the two years. The IRR is already a rate per year.', 'Use the result of IRR as it is.'],
    ]), ...at('D7', [
      ['r3-cost-minus', `NPV(${k},${c[1]}:${c[2]})-${c[0]}`, 'You subtracted the year 0 cash flow, but it already has a minus sign in the question. Minus a minus number is a plus, so the cost was added.', f],
    ])];
  },
  'aar': (ex, d) => {
    const I = d.at(/Investment/), n = d.at(/Life/), P = d.at(/Profit before/), t = d.at(/Tax rate/), f1 = 'Yearly depreciation = investment / life in years.', f3 = 'The value starts at the cost and ends at 0, so the average is the cost divided by 2.', f2 = 'First take depreciation off the profit. Then keep (1 minus tax rate) of what is left.';
    return [...at('D1', [
      ['r3-dep-times', `${I}*${n}`, 'You multiplied the investment by the years. Depreciation spreads the cost over the years, so divide.', f1],
      ['r3-dep-month', `${I}/${n}/12`, 'You worked out the depreciation of one month. The profit is for a year, so use the depreciation of a whole year.', f1],
      ['r3-dep-profit', `${P}/${n}`, 'You divided the profit by the years. Depreciation spreads the cost of the INVESTMENT over the years.', f1],
      ['r3-dep-less', `${I}/(${n}-1)`, 'You divided by one year too few. The investment loses value in every year of its life.', f1],
    ]), ...at('D2', [
      ['r3-tax-amount', `(${P}-D1)*${t}`, 'This is the tax itself. The net income is what is left AFTER the tax.', f2],
      ['r3-tax-off-plain', `${P}-D1-${t}`, 'You subtracted the tax rate as if it was money. The tax is the rate times the profit after depreciation.', f2],
    ]), ...at('D3', [
      ['r3-book-over-life', `${I}/${n}`, 'You divided the investment by the years. That is the depreciation of one year. The average book value lies halfway between the cost and 0.', f3],
      ['r3-book-dep-half', 'D1/2', 'You halved the yearly depreciation. The average book value is half of the INVESTMENT.', f3],
      ['r3-book-times', `${I}*2`, 'You multiplied by 2. The value falls from the cost to 0, so the average is smaller than the cost: half of it.', f3],
      ['r3-book-with-dep', `(${I}+D1)/2`, 'You used the yearly depreciation as the last value. That is the book value one year before the end. At the end of the life the book value is 0.', f3],
    ])];
  },
  'npv-operating': (ex, d) => {
    const rv = d.at(/Revenue per year/), cc = d.at(/Cash costs/), n = d.at(/Years/), S = d.at(/Resale value/), r = d.at(/Return on similar/), f = 'Yearly cash flow = revenue − cash costs.', f2 = 'Bring every yearly cash flow and the resale value back to today, and add them up.';
    return [...at('D1', [
      ['r3-cf-sum', `${rv}+${cc}`, 'You added the cash costs. They are money that you pay, so they make the cash flow smaller.', f],
      ['r3-cf-with-resale', `${rv}-${cc}+${S}`, 'You added the resale value to the yearly cash flow. The equipment is sold only once, at the end of the last year.', f],
      ['r3-cf-total', `(${rv}-${cc})*${n}`, 'You added up all the years in this step. The next step needs the cash flow of ONE year.', f],
      ['r3-cf-after-return', `(${rv}-${cc})*(1-${r})`, 'You took the required return off the cash flow. Discounting in the next step already does this.', f],
    ]), ...at('D2', [
      ['r3-pv-years-less', `-PV(${r},${n}-1,D1,${S})`, 'You counted one year too few. The business earns money in every one of its years.', f2],
      ['r3-pv-resale-off', `-PV(${r},${n},D1,-${S})`, 'You counted the resale value as money that you pay. You receive it when you sell the equipment.', f2],
      ['r3-pv-simple', `D1*${n}/(1+${r}*${n})+${S}/(1+${r}*${n})`, 'You added up the money and divided by simple interest. Every cash flow must be discounted for its own year, with the year as the power.', f2],
    ])];
  },
};
Object.entries(three).forEach(([id, f]) => { const g = more2[id]; more2[id] = (ex, d, ref, ...x) => [...(g ? g(ex, d, ref, ...x) : []), ...f(ex, d, ref).filter((e) => e.alt || ref.cells[e.step] !== undefined)]; });
// ---- end of round 3 ----

// the same mistakes in a sheet with typed numbers: 1.06 instead of 1 + the rate cell, 600000 instead of minus the cost cell
const typed = (list, d, ref, L) => {
  const raw = d.raw, cells = Object.keys(raw), rate = {}, minus = {}, out = [], ids = new Set(L.map((e) => e.id));
  cells.forEach((c) => { const r = String(raw[c]).trim(), v = parseFloat(r); if (/^-?[\d.]+\s*%$/.test(r)) rate[c] = +(1 + v / 100).toPrecision(12); else if (/^-[\d.]+$/.test(r) && !Object.keys(minus).length) minus[c] = -v; });
  const flat = (over, t) => { const all = { ...ref.cells, ...over }; let bad = false;
    const go = (f, k) => { if (k > 10 || f.length > 1200) bad = true; return bad ? '0' : f.replace(/[A-Z]\d+:[A-Z]\d+|[A-Z]\d+/g, (r) => { if (r.includes(':')) { if (r.split(':').some((q) => all[q] !== undefined)) bad = true; return r; } return all[r] === undefined ? r : `(${go(String(all[r]).slice(1), k + 1)})`; }); };
    const f = go(String(all[t]).slice(1), 0); return bad ? null : f; };
  const answers = Object.values(ref.answers || {});
  for (const e of list) {
    if (e.alt || e.nopair || !(e.typed || ids.has(e.id)) || /[+~]/.test(e.id) || !answers.includes(e.step)) continue;
    const f = flat(e.over || { [e.step]: e.wrong }, e.step); if (!f) continue;
    const g = Object.keys(rate).reduce((x, c) => x.replace(new RegExp(`\\(1\\+${c}\\)`, 'g'), rate[c]).replace(new RegExp(`(NPV|PV|RATE|FV)\\(${c},`, 'g'), `$1(${rate[c]}-1,`), f);
    const h = (x) => Object.keys(minus).reduce((y, c) => y.replace(new RegExp(`(^|[^A-Z:\\d.])${c}(?![\\d:])`, 'g'), `$1(-${minus[c]})`), x);
    [...new Set([g, h(f), h(g)])].forEach((x, i) => { if (x !== f) out.push({ ...e, id: `${e.id}-typed${i + 1}`, wrong: '=' + x, over: { [e.step]: '=' + x } }); });
  }
  return out;
};
// ==== round 5: ideas that had no name yet, and layouts for helper cells. These entries come first in their list.
// { patch: id, why, fix } gives the entries with this id (alone, not in a pair) a better text
const five = {
  'npv-irr': (ex, d) => {
    const r = String(d.raw[d.at(/Required return/)]).trim(), rr = +(parseFloat(r) / 100).toPrecision(12), c = yearCells(d).map((q) => `${+d.raw[q]}`), tb = table(String(rr), c, 'D1', 'M', 'N');
    // the same table with all the numbers typed in
    return [{ alt: { ...tb.cells, D1: `=${tb.sum}+(${c[0]})` }, names: tb.names, lib: tb.lib }];
  },
  'pi': (ex, d) => {
    const r = d.at(/Required return/), rr = +(parseFloat(d.raw[r]) / 100).toPrecision(12), c = yearCells(d), T = c.length - 1, rg = `${c[1]}:${c[T]}`, v = c.map((q) => `${+d.raw[q]}`), tb = table(String(rr), v, 'D1', 'M', 'N'), f = 'Use NPV with the required return on the cash flows of year 1 to the last year.';
    const lump = `You added up all the cash flows and discounted the total for ${T} years, as if all the money came in the last year. But the money comes year by year. The cash flow of year 1 waits only one year, so it must be discounted for one year only, that of year 2 for two years, and so on.`;
    return [...at('D1', [['lump5', `SUM(${rg})/(1+${r})^${T}`, lump, f], ['lump5-typed', `SUM(${rg})/${1 + rr}^${T}`, lump, f], ['lump5-one', `SUM(${rg})/(1+${r})`, 'You added up all the cash flows and discounted the total for one year only. Each cash flow must be discounted for its own year: year 1 once, year 2 twice, and so on.', f], ['pv-average', `AVERAGE(${rg})/(1+${r})^${T}`, 'You discounted the average cash flow for all the years. Each cash flow must be discounted for its own year, and then they are added.', f]]).map((e) => ({ ...e, nopair: true })),
      ...['npv-discounted', 'cost-inside-npv'].map((id) => ({ patch: id, only: 'D4', why: 'Your NPV is discounted one year too much. This happens when year 0 stands inside the NPV range: NPV thinks that its first number comes after one year. But the cost of year 0 is paid today and must not be discounted.', fix: 'Discount only year 1 to the last year, and then take off the cost of year 0 as it is.' })),
      { alt: { ...tb.cells, D1: `=${tb.sum}` }, names: tb.names, lib: tb.lib }];
  },
  'mutually-exclusive': (ex, d) => {
    const i0 = +d.at(/^0$/).slice(1), n = d.rows, A = `B${i0}:B${n}`, B = `C${i0}:C${n}`, why = 'These are the plain totals of the cash flows: nothing is discounted. Money that comes later is worth less today, so the total cash is not the NPV, and it can point to the wrong machine.', fix = 'Use the NPV of each machine: discount year 1 to the last year with NPV(), then add the year 0 cost. When you choose a machine, compare the two NPVs.';
    return [{ id: 'both-totals', step: 'D2', over: { D1: `=SUM(${A})`, D2: `=SUM(${B})` }, why, fix, nopair: true }];
  },
  'aar': (ex, d) => {
    const I = d.at(/Investment/), n = d.at(/Life/), P = d.at(/Profit before/), f = 'Average book value = investment divided by 2. (With a table: average ALL the values, from the full cost today down to 0.)';
    return at('D3', [['book5-ends', `${I}*(${n}-1)/(2*${n})`, 'Your average is too low. It is the average of the book values at the END of each year, and the starting value (the full cost, before any depreciation) is missing. The value falls from the full cost to 0, so the average lies exactly in the middle.', f],
      ['book5-starts', `${I}*(${n}+1)/(2*${n})`, 'Your average is too high. It is the average of the book values at the START of each year, and the last value (0, at the end of the life) is missing. The value falls from the full cost to 0, so the average lies exactly in the middle.', f],
      ['book5-profit', `${P}/2`, 'You halved the profit. The book value is what the investment is worth in the books, so halve the investment.', f]]).map((e) => ({ ...e, nopair: true }));
  },
  'crossover': (ex, d) => {
    const n = d.rows, why = (p) => `This is the IRR of plan ${p} alone: the rate where the NPV of plan ${p} is zero. The question asks for the rate where BOTH plans have the same NPV. At that rate the DIFFERENCE between the plans is worth zero, so you need the IRR of the differences.`, fix = 'Use IRR on the yearly differences (plan A minus plan B), from year 0 to the last year.';
    return [{ patch: 'irr-plan-a', why: why('A'), fix }, { patch: 'irr-plan-b', why: why('B'), fix },
      ...at('F2', [['x-irr-a', `IRR(B2:B${n})`, why('A'), fix], ['x-irr-b', `IRR(C2:C${n})`, why('B'), fix], ['x-avg-irr', `(IRR(B2:B${n})+IRR(C2:C${n}))/2`, 'You took the average of the two IRRs. The rate where both plans have the same NPV does not lie in the middle. It must be found from the yearly differences between the plans.', fix], ['x-gap-irr', `IRR(B2:B${n})-IRR(C2:C${n})`, 'You subtracted the two IRRs from each other. First take the difference of the CASH FLOWS of each year, and then find the IRR of those differences.', fix], ['x-sum-irr', `IRR(B2:B${n})+IRR(C2:C${n})`, 'You added the two IRRs. The crossover rate comes from the yearly differences between the plans.', fix]]).map((e) => ({ ...e, nopair: true }))];
  },
  'npv-operating': (ex, d) => {
    const I = d.at(/Equipment cost/), rv = d.at(/Revenue per year/), cc = d.at(/Cash costs/), n = d.at(/Years/), S = d.at(/Resale value/), r = d.at(/Return on similar/), N = +d.raw[n], Z = (t) => `K${40 + t}`, ys = Array.from({ length: N }, (_, i) => i + 1), rg = `${Z(1)}:${Z(N)}`, all = `${Z(0)}:${Z(N)}`;
    const y0 = 'Year 0 stands inside your NPV range. NPV thinks that its first number comes after one year, so it discounts everything one year too much, also the cost, which is paid today.', f0 = 'Use NPV on year 1 to the last year only. Then add the cost of year 0 as it is.', no = 'The resale value is missing in the last year. At the end the equipment is sold, and that money comes in on top of the normal cash flow of that year.', fS = 'Last year = yearly cash flow + resale value.', every = 'You added the resale value to the cash flow of EVERY year. The equipment is sold only once, at the end of the last year.';
    const cells = { D1: `=${rv}-${cc}`, [Z(0)]: `=-${I}` }, names = { [Z(0)]: 'Cash flow of year 0: minus the equipment cost' };
    ys.forEach((t) => { cells[Z(t)] = t === N ? `=D1+${S}` : '=D1'; names[Z(t)] = t === N ? 'Cash flow of the last year: the yearly cash flow plus the resale value' : `Cash flow of year ${t}: revenue minus cash costs`; });
    cells.D3 = `=NPV(${r},${rg})+${Z(0)}`; cells.D4 = `=IRR(${all})`;
    names.D3 = 'NPV: year 1 to the last year discounted at the return of similar businesses, plus the cost of year 0'; names.D4 = 'IRR: the rate of return that makes the NPV zero, from the cash flows of year 0 to the last year';
    const o = (id, step, over, why, fix) => ({ id, step, over, why, fix }), yr = (g) => Object.fromEntries(ys.map((t) => [Z(t), '=' + g(t)]));
    return [{ alt: cells, names, lib: [
      o('z-no-resale', Z(N), { [Z(N)]: '=D1' }, no, fS), o('z-resale-off', Z(N), { [Z(N)]: `=D1-${S}` }, 'You took the resale value off. You GET this money when you sell the equipment, so it is added.', fS), o('z-resale-alone', Z(N), { [Z(N)]: `=${S}` }, 'In the last year you count only the resale value. The business also earns its normal cash flow in that year.', fS),
      o('z-resale-disc', Z(N), { [Z(N)]: `=D1+${S}/(1+${r})^${n}` }, 'You already discounted the resale value here, and NPV does it again. In this column all amounts stay as they are.', fS), N > 1 && o('z-resale-early', Z(N - 1), { [Z(N - 1)]: `=D1+${S}`, [Z(N)]: '=D1' }, 'You put the resale value one year too early. The equipment is sold at the end of the LAST year.', fS),
      N > 1 && o('z-resale-each', Z(1), yr(() => `D1+${S}`), every, fS), N > 1 && o('z-revenue', Z(1), yr((t) => (t === N ? `${rv}+${S}` : rv)), 'You used the whole revenue as the cash flow. The cash costs must be paid out of it first.', 'Yearly cash flow = revenue − cash costs.'),
      o('z-y0-inside', 'D3', { D3: `=NPV(${r},${all})` }, y0, f0), o('z-y0-out', 'D3', { D3: `=NPV(${r},${rg})` }, 'The cost of year 0 is missing. The NPV is what the business is worth minus what you pay for it.', 'Add the year 0 cell, which is negative.'), o('z-y0-minus', 'D3', { D3: `=NPV(${r},${rg})-${Z(0)}` }, 'You subtracted the year 0 cell. This cell is already negative, and minus a negative number is plus. So the cost was added.', 'Add the year 0 cell, which is already negative.'), o('z-sum', 'D3', { D3: `=SUM(${all})` }, 'You added up all the cash flows without discounting them. Money that comes later is worth less today.', f0),
      o('z-irr-no0', 'D4', { D4: `=IRR(${Z(0)}:${Z(N - 1)})` }, 'Your IRR range is one row too short: the last year is missing, with the resale value in it.', 'Use IRR on year 0 to the last year.'),
      o('z-two', 'D3', { [Z(N)]: '=D1', D3: `=NPV(${r},${all})` }, `There are two mistakes here. One: ${y0[0].toLowerCase()}${y0.slice(1)} Two: ${no[0].toLowerCase()}${no.slice(1)}`, `${f0} ${fS}`),
    ].filter(Boolean) },
    { alt: { D1: `=${rv}-${cc}`, K39: '=D1', D2: `=-PV(${r},${n},K39,${S})` }, names: { K39: 'Cash flow of one normal year: revenue minus cash costs, without the resale value' }, lib: [
      o('k-each-no-fv', 'K39', { K39: `=D1+${S}`, D2: `=-PV(${r},${n},K39)` }, `${every}`, 'Use the yearly cash flow without the resale value in all normal years. Count the resale value only once: in the last row of your table, or in PV as the fourth number (FV).'), o('k-each', 'K39', { K39: `=D1+${S}` }, `${every} And in PV it is counted once more, as the fourth number.`, 'Use the yearly cash flow without the resale value.'),
      o('k-spread', 'K39', { K39: `=D1+${S}/${n}` }, 'You spread the resale value over all the years. The money comes in once, at the end of the last year.', 'Use the yearly cash flow without the resale value.'), o('k-spread-no-fv', 'K39', { K39: `=D1+${S}/${n}`, D2: `=-PV(${r},${n},K39)` }, 'You spread the resale value over all the years. The money comes in once, at the end of the last year.', 'Give the resale value to PV as the fourth number (FV).'),
      o('k-dep', 'K39', { K39: `=D1-${I}/${n}` }, 'You took a part of the equipment cost off every year (depreciation). No money leaves the firm for that. The cost is paid today, all at once, and is subtracted at the end.', 'Yearly cash flow = revenue − cash costs.'), o('k-dep-resale', 'K39', { K39: `=D1-(${I}-${S})/${n}` }, 'You took depreciation off every year. No money leaves the firm for that. The cost is paid today, all at once.', 'Yearly cash flow = revenue − cash costs.'),
    ] }];
  },
  'payback': (ex, d, ref) => {
    const k = d.at(/Required return/), c = yearCells(d), v = c.map((q) => +d.raw[q]), r = parseFloat(d.raw[k]) / 100, out = [];
    [[v, 'J2', 'E', '', c], [v.map((x, t) => x / (1 + r) ** t), 'J3', 'H', 'discounted ', c.map((q) => 'F' + q.slice(1))]].forEach(([w, step, col, dis, cf]) => {
      let s = 0, y = -1; const run = w.map((x) => (s += x)); y = run.findIndex((x) => x >= -1e-9); if (y < 1) return;
      const fix = `Payback = ${y - 1} full year${y === 2 ? '' : 's'} + the ${dis}amount still missing ÷ the ${dis}cash flow of year ${y}.`, less = `You counted only the full years before the money is back: ${y - 1}. After ${y - 1} year${y === 2 ? '' : 's'} some of the ${dis}money is still missing. You get it during year ${y}, so a part of year ${y} must be added.`;
      out.push(...at(step, [[`whole-less-${step}`, `${y - 1}+0*${c[y]}`, less, fix], [`whole-more-${step}`, `${y}+0*${c[y]}`, `You gave the number of the year in which the money is back: year ${y}. But the money comes in evenly during the year, so only a part of year ${y} is needed.`, fix], [`only-part-${step}`, `(-${step === 'J2' ? 'D' : 'G'}${c[y - 1].slice(1)})/${cf[y]}`, `This is only the part of year ${y}. The ${y - 1} full year${y === 2 ? '' : 's'} before it must be added.`, fix], [`left-over-${step}`, `${y - 1}+(${step === 'J2' ? 'D' : 'G'}${c[y].slice(1)})/${cf[y]}`, `You used the running total at the END of year ${y}. That is money left over. You need the amount that is still missing at the START of year ${y}.`, fix]]).map((e) => ({ ...e, nopair: true })));
      // the money is back exactly at the end of a year: several mistakes then give the same whole number
      if (Math.abs(run[y]) < 1e-6) out.push(...['shortfall-after-year', 'fraction-from-wrong-end', `left-over-${step}`].map((id) => ({ patch: id, only: [step, col + c[y].slice(1)], why: `${less} (Here all of year ${y} is needed, because the missing amount is as big as its cash flow.)`, fix })), { patch: `whole-less-${step}`, why: `${less} (Here all of year ${y} is needed, because the missing amount is as big as its cash flow.)`, fix });
    });
    return out;
  },
  'mirr': (ex, d, ref) => {
    const k = d.at(/^Discount rate/), re = d.at(/^Reinvestment rate/), a = yearCells(d), T = a.length - 1, sg = a.map((q) => Math.sign(+d.raw[q])), neg = a.map((_, t) => t).filter((t) => t && sg[t] < 0); if (neg.length !== 1) return [];
    const t = neg[0], x = a[t], P = 'F' + (t + 1), fP = `Divide it by (1 + discount rate)^${t}.`, o = (id, step, over, why, fix) => ({ id, step, over: typeof over === 'string' ? { [step]: over } : over, why, fix }), nm = `the negative cash flow of year ${t}`;
    const pv = [['copy', x, `This is ${nm} as it is, not discounted. It is paid ${t} years from now, and money paid later is worth less today.`], ['up', `${x}*(1+${k})^${t}`, 'You multiplied by (1 + rate). That moves money FORWARD in time. To bring it back to today you divide.'], ['re', `${x}/(1+${re})^${t}`, 'You used the reinvestment rate. That rate is for money you RECEIVE and invest again. Money that must be paid later is brought back with the discount rate.'],
      ['once', `${x}/(1+${k})`, `You discounted for one year only. The money is paid in year ${t}, so the power is ${t}.`], ['simple', `${x}/(1+${k}*${t})`, 'You used simple interest: rate times years. Discounting works with compound interest, so the year is a power.'], ['less', `${x}/(1+${k})^${t - 1}`, `You discounted one year too little. The money is paid in year ${t}.`], ['more', `${x}/(1+${k})^${t + 1}`, `You discounted one year too much. The money is paid in year ${t}.`], ['sign', `-${x}/(1+${k})^${t}`, 'You turned the sign. This is money that must be PAID, so it stays negative.']];
    const fD = 'Year 0 of the new cash flows = cost + the value today of the negative later cash flow.', gone = `Here you have only the original cost. But you took ${nm} out of its own year, because it is moved to year 0. So its value today must be added to the cost here. Now it is counted nowhere.`;
    const fC = `Take ${nm} out of the sum: only the positive cash flows are moved forward here.`, inIt = `Your sum still contains ${nm}. In the combination approach this cash flow is moved back to year 0, where you already added it to the cost. So here it must be left out, or it counts twice.`.replace(', or it', '. If not, it');
    const H6a = t === T ? `=H3-${x}` : `=H3-${x}*(1+${re})^(H1-${t})`;
    return [
      o('five-h6', 'H6', '=H3', inIt, fC),
      { alt: { [P]: ref.cells[P], K1: `=${a[0]}+${P}`, D1: '=K1', H5: '=K1', F1: '=0', H6: H6a }, names: { [P]: `Value today of ${nm}: divided by (1 + discount rate) to the power of ${t}`, K1: 'Year 0 of the new cash flows: the cost plus the value today of the negative later cash flow', H6: 'Sum of the positive cash flows, moved forward to the last year: the sum of all cash flows without the negative one' }, lib: [
        ...pv.map(([id, w, why]) => o(`five-pv-${id}`, P, '=' + w, why, fP)),
        o('five-year0-cost', 'D1', `=${a[0]}`, gone, fD), o('five-year0-minus', 'K1', `=${a[0]}-${P}`, 'You subtracted a number that is already negative, so the cost got smaller. The later payment is an extra cost. Both numbers are negative, so add them.', fD), o('five-year0-only', 'K1', `=${P}`, 'This is only the value today of the later payment. The cost of year 0 must be added.', fD),
        o('five-h6', 'H6', '=H3', inIt, fC), o('five-h6-plus', 'H6', t === T ? `=H3+${x}` : `=H3+${x}*(1+${re})^(H1-${t})`, `You added ${nm} once more. It is negative and already in the sum, so to take it out you must SUBTRACT it (minus a minus makes plus).`, fC),
        o('five-h5-cost', 'H5', `=${a[0]}`, `You used only the original cost. In the combination approach ${nm} also moves to year 0, so its value today is part of what you pay.`, fD),
      ] }];
  },
};
const withFive = (id, all, L5) => {
  const P = L5.filter((e) => e.patch), own = L5.filter((e) => !e.patch && !e.alt), alts = L5.filter((e) => e.alt), txt = (e) => { const p = P.find((q) => q.patch === e.id.replace(/~.*$/, '').replace(/-typed\d$/, '') && (!q.only || [].concat(q.only).includes(e.step))); return p ? { ...e, why: p.why, fix: p.fix } : e; }, fixAll = (l) => l.map((e) => (e.alt ? { ...e, lib: fixAll(e.lib) } : txt(e)));
  // (the new layouts come last: with the same fit, the older ones keep their place)
  // (a wrong formula that only gives an error is never a wrong number, so it can never be found: left out)
  const dead = id === 'npv-operating' ? (l) => l.filter((e) => !/^irr-no-rate|^cost-each-year~D4/.test(e.id || '')).map((e) => (e.alt ? { ...e, lib: dead(e.lib) } : e)) : (l) => l; all = dead(all);
  return fixAll([...own, ...all.map((e) => (e.alt ? { ...e, lib: [...own.filter((q) => e.alt[q.step] !== undefined), ...e.lib] } : e)), ...alts]);
};
// ---- round 6: a present value for every year in its own cell (no factor cells), missing amounts, forward values, and the
// same sheets with 1.09 typed for 1 + the rate and 150000 typed for the cost ----
const o6 = (id, step, over, why, fix) => ({ id, step, over: typeof over === 'string' ? { [step]: '=' + over } : over, why, fix, nopair: true });
const rows6 = (r, c, col, who = '') => {
  const T = c.length - 1, V = (t) => `${col}${60 + t}`, ys = Array.from({ length: T }, (_, i) => i + 1), cells = {}, names = {}, lib = [], w = who.slice(-1);
  ys.forEach((t) => { cells[V(t)] = `=${c[t]}/(1+${r})^${t}`; names[V(t)] = `Present value of the year ${t} cash flow${who}: the cash flow divided by (1 + rate) to the power of ${t}`; });
  const F = 'Divide each cash flow by (1 + rate)^year. The power is the number of its own year.';
  const all = (id, f, why, S = 1) => { if (S <= T) lib.push(o6(`s6-${id}${w}`, V(S), Object.fromEntries(ys.map((t) => [V(t), '=' + f(c[t], t)])), why, F)); };
  all('simple', (x, t) => `${x}/(1+${r}*${t})`, 'You multiplied the rate by the number of years. That is simple interest. Discounting works with compound interest: you divide by (1 + rate) once more for every year, so the year is a power.', 2);
  all('once', (x) => `${x}/(1+${r})`, 'You divided every cash flow by (1 + rate) only once, as if all the money came after one year. Money of year 2 waits two years, money of year 3 waits three years, and so on.', 2);
  all('times-year', (x, t) => `${x}/((1+${r})*${t})`, 'You multiplied (1 + rate) by the year. The year must be a power: (1 + rate)^year.', 2);
  all('less', (x, t) => `${x}/(1+${r})^${t - 1}`, 'All your powers are one too low, so the cash flow of year 1 is not discounted at all. It comes one year from today, so its power is 1.');
  all('more', (x, t) => `${x}/(1+${r})^${t + 1}`, 'All your powers are one too high. The cash flow of year 1 comes one year from today, so its power is 1 and not 2.');
  all('grown', (x, t) => `${x}*(1+${r})^${t}`, 'You multiplied by (1 + rate)^year. That moves money FORWARD in time. To bring later money back to today you divide.');
  all('minus-pct', (x, t) => `${x}*(1-${r})^${t}`, 'You took the rate off as a percentage every year: times (1 − rate). Discounting means dividing by (1 + rate), and that is not the same.');
  all('minus-simple', (x, t) => `${x}*(1-${r}*${t})`, 'You took the rate times the years off as a percentage. Discounting means dividing by (1 + rate)^year.');
  all('last', (x) => `${x}/(1+${r})^${T}`, `You discounted every cash flow over ${T} years, as if all the money came in the last year. Each cash flow has its own year.`);
  all('by-rate', (x, t) => `${x}/${r}^${t}`, 'You divided by the rate itself. The 1 is missing: divide by (1 + rate).');
  ys.forEach((t) => { const one = (id, f, why) => lib.push(o6(`s6-${id}-${t}${w}`, V(t), f, why, F));
    if (t > 1) one('y-less', `${c[t]}/(1+${r})^${t - 1}`, `The power is one too low in year ${t}. Money of year ${t} waits ${t} years, so its power is ${t}.`);
    if (t > 2) one('y-once', `${c[t]}/(1+${r})`, `The cash flow of year ${t} is discounted for one year only. It waits ${t} years, so its power is ${t}.`);
    one('y-more', `${c[t]}/(1+${r})^${t + 1}`, `The power is one too high in year ${t}. Money of year ${t} waits ${t} year${t > 1 ? 's' : ''}, so its power is ${t}.`);
    one('y-raw', c[t], `The cash flow of year ${t} is not discounted. Money that comes later is worth less today.`);
    one('y-grown', `${c[t]}*(1+${r})^${t}`, `You multiplied the cash flow of year ${t}. To bring later money back to today you divide.`);
    if (t > 1) one('y-simple', `${c[t]}/(1+${r}*${t})`, `In year ${t} you multiplied the rate by the years. That is simple interest. The year must be a power.`);
    if (t > 1) one('y-cf-before', `${c[t - 1]}/(1+${r})^${t}`, `This row uses the cash flow of year ${t - 1}. It must use the cash flow of its own year, year ${t}.`);
    if (t < T) one('y-cf-next', `${c[t + 1]}/(1+${r})^${t}`, `This row uses the cash flow of year ${t + 1}. It must use the cash flow of its own year, year ${t}.`); });
  // the same mistakes for a student who writes all the years in one cell
  const inline = (ans, c0) => lib.map((e) => ({ ...e, id: `${e.id}-in`, step: ans, over: { [ans]: `=${c0}+${ys.map((t) => String(e.over[V(t)] || cells[V(t)]).slice(1)).join('+')}` } }));
  return { cells, names, lib, V, T, inline, sum: `SUM(${V(1)}:${V(T)})` };
};
const npv6 = (step, R, c0, r, w = '') => { const { sum, V, T } = R, F = 'NPV = the sum of all present values (year 1 to the last year) + the cash flow of year 0, which is negative.'; return [
  o6('n6-nocost' + w, step, sum, 'You added up the present values, but you did not take off the cost that is paid today. The NPV is what the project is worth minus what it costs.', F),
  o6('n6-minus' + w, step, `${sum}-${c0}`, 'You subtracted the cash flow of year 0. It is already negative, and minus a negative number makes plus. So the cost was ADDED.', F),
  o6('n6-twice' + w, step, `${sum}+2*${c0}`, 'You took the cost off twice. It is paid only once.', F),
  o6('n6-cost-disc' + w, step, `${sum}+${c0}/(1+${r})`, 'You also discounted the cost. It is paid today, so it is already worth its full amount.', F),
  o6('n6-again' + w, step, `${sum}/(1+${r})^${T}+${c0}`, 'You discounted the sum once more. The present values are already the values of today, so just add them.', F),
  o6('n6-turned' + w, step, `-${c0}-${sum}`, 'You subtracted the wrong way round: cost minus value. The NPV is value minus cost.', F),
  T > 2 && o6('n6-short' + w, step, `SUM(${V(1)}:${V(T - 1)})+${c0}`, 'Your sum stops one row too early, so the last year is missing.', F),
  T > 2 && o6('n6-late' + w, step, `SUM(${V(2)}:${V(T)})+${c0}`, 'Your sum starts one row too late, so year 1 is missing.', F),
  o6('n6-average' + w, step, `AVERAGE(${V(1)}:${V(T)})+${c0}`, 'You took the average of the present values. All of them belong to the project, so add them up.', F)].filter(Boolean); };
const irr6 = (step, npv, c, w = '') => { const T = c.length - 1, rg = `${c[1]}:${c[T]}`, C = `(-${c[0]})`, F = `Use IRR on the cash flows from year 0 to the last year.`, tail = 'The IRR is the yearly rate at which the NPV is zero, so it must look at the year of every cash flow.'; return [
  o6('i6-npv' + w, step, `${npv}/${C}`, `You divided the NPV by the cost. That says how much value you get for each krone of cost. It is not a rate per year. ${tail}`, F),
  o6('i6-pv' + w, step, `(${npv}+${C})/${C}`, `You divided the present value by the cost. That is the profitability index, not a rate per year. ${tail}`, F),
  o6('i6-avg' + w, step, `AVERAGE(${rg})/${C}`, `You divided the average cash flow by the cost. That ignores that the cost itself must be earned back, and when the money comes. ${tail}`, F),
  o6('i6-total' + w, step, `(SUM(${rg})-${C})/${C}`, `You divided the total profit by the cost. That is the profit of all the years together, not a rate per year. ${tail}`, F),
  o6('i6-total-year' + w, step, `(SUM(${rg})-${C})/${C}/${T}`, `You divided the total profit by the cost and by the years. That is a simple average and ignores when the money comes. ${tail}`, F),
  o6('i6-cash' + w, step, `SUM(${rg})/${C}`, `You divided all the cash by the cost. That says how many times the cost comes back, not a rate per year. ${tail}`, F),
  o6('i6-root' + w, step, `(SUM(${rg})/${C})^(1/${T})-1`, `You turned total cash ÷ cost into a yearly growth rate. That would be right if all the money came at the end of the last year. ${tail}`, F)]; };
const six = {
  'npv-irr': (ex, d) => { const r = d.at(/Required return/), c = yearCells(d), R = rows6(r, c, 'N'); return [...irr6('D2', 'D1', c), ...R.inline('D1', c[0]), { alt: { ...R.cells, D1: `=${R.sum}+${c[0]}` }, names: R.names, lib: [...R.lib, ...npv6('D1', R, c[0], r)] }]; },
  'pi': (ex, d) => { const r = d.at(/Required return/), c = yearCells(d), T = c.length - 1, R = rows6(r, c, 'N'), rg = `${c[1]}:${c[T]}`, F3 = 'Profitability index = present value of the future cash flows ÷ cost.', F4 = 'NPV = present value of the future cash flows − cost.';
    return [o6('p6-npv', 'D3', '(D1-D2)/D2', 'You divided the NPV by the cost. Your number is exactly 1 too low, because the cost is already taken off in the NPV. The index compares the whole present value with the cost.', F3),
      o6('p6-raw', 'D3', `SUM(${rg})/D2`, 'You divided the plain cash flows by the cost. Nothing is discounted there. The index uses the PRESENT value.', F3), o6('p6-turned', 'D3', 'D2/D1', 'You divided the wrong way round: cost by value. The index says how much value you get for each krone of cost.', F3), o6('p6-cost', 'D3', 'D1-D2', 'This is the NPV. The index is a division: present value by cost.', F3),
      o6('p6-npv-turned', 'D4', 'D2-D1', 'You subtracted the wrong way round: cost minus value. So a good project looks like a loss.', F4), o6('p6-npv-index', 'D4', 'D1/D2-1', 'You took 1 off the index. That is the NPV for each krone of cost, not the NPV in money.', F4), o6('p6-npv-again', 'D4', `D1/(1+${r})-D2`, 'You discounted the present value once more. It is already the value of today.', F4), o6('p6-npv-raw', 'D4', `SUM(${rg})-D2`, 'You used the plain cash flows. Nothing is discounted there. The NPV starts from the PRESENT value.', F4), o6('p6-npv-plus', 'D4', 'D1+D2', 'You added the cost. The cost is money you pay, so it is taken off.', F4),
      { alt: { ...R.cells, D1: `=${R.sum}` }, names: R.names, lib: [...R.lib, ...npv6('D1', R, c[0], r).filter((e) => /short|late|average/.test(e.id)).map((e) => ({ ...e, over: { D1: e.over.D1.replace(`+${c[0]}`, '') }, fix: 'Add up the present values of all the years.' }))] }]; },
  'npv-capm': (ex, d) => { const c = yearCells(d), R = rows6('D1', c, 'N'), rf = d.at(/Risk-free/), b = d.at(/Beta/), p = d.has(/premium/) ? d.at(/premium/) : `(${d.at(/Expected market/)}-${rf})`, T = c.length - 1, rg = `${c[1]}:${c[T]}`, F = 'Discount with the whole CAPM rate: risk-free rate + beta × market risk premium.';
    return [o6('c6-only-risk', 'D2', `NPV(${b}*${p},${rg})+${c[0]}`, 'You discounted with beta times the premium only. That is just the extra return for the risk. The risk-free rate must be in the discount rate too.', F), o6('c6-prem', 'D2', `NPV(${p},${rg})+${c[0]}`, 'You discounted with the market risk premium. That is only one part of the CAPM rate.', F), o6('c6-mkt', 'D2', `NPV(${rf}+${p},${rg})+${c[0]}`, 'You discounted with the return of the whole market. This firm has its own beta, so it has its own rate.', F), ...R.inline('D2', c[0]),
      { alt: { ...R.cells, D2: `=${R.sum}+${c[0]}` }, names: R.names, lib: [...R.lib, ...npv6('D2', R, c[0], 'D1')] }]; },
  'crossover': (ex, d, ref) => { const n = d.rows, c = (q) => Array.from({ length: n - 1 }, (_, i) => `${q}${i + 2}`), A = rows6('F2', c('B'), 'N', ' of plan A'), B = rows6('F2', c('C'), 'O', ' of plan B'), F = 'NPV of a plan = NPV(crossover rate, year 1 to the last year) + its year 0 cash flow, which is negative.', m = 'You subtracted the cash flow of year 0. It is already negative, and minus a negative number makes plus. So the cost was ADDED.';
    return [o6('x6-minus-a', 'F3', `NPV(F2,B3:B${n})-B2`, m, F), o6('x6-minus-b', 'F3', `NPV(F2,C3:C${n})-C2`, m, F), o6('x6-b-nocost', 'F3', `NPV(F2,C3:C${n})`, 'The cost of year 0 is missing. The NPV is what the plan is worth minus what you pay for it.', F),
      { alt: { ...A.cells, F3: `=${A.sum}+B2` }, names: A.names, lib: [...A.lib, ...npv6('F3', A, 'B2', 'F2')] }, { alt: { ...B.cells, F3: `=${B.sum}+C2` }, names: B.names, lib: [...B.lib, ...npv6('F3', B, 'C2', 'F2')] }]; },
  'mutually-exclusive': (ex, d) => { const i0 = +d.at(/^0$/).slice(1), n = d.rows, r = d.at(/Discount rate/), c = (q) => Array.from({ length: n - i0 + 1 }, (_, i) => `${q}${i0 + i}`), A = rows6(r, c('B'), 'N', ' of machine A'), B = rows6(r, c('C'), 'O', ' of machine B'), F = 'Take the higher of the two NPVs: MAX(NPV of A, NPV of B).';
    return [...irr6('D3', 'D1', c('B'), 'A'), ...irr6('D4', 'D2', c('C'), 'B'), o6('m6-irr-b-a', 'D4', `IRR(${c('B')[0]}:B${n})`, 'You used the cash flows of machine A again. This answer is the IRR of machine B, so the range must be in the column of machine B.', 'Use IRR on the column of machine B, year 0 to the last year.'), o6('m6-irr-a-b', 'D3', `IRR(${c('C')[0]}:C${n})`, 'You used the cash flows of machine B. This answer is the IRR of machine A, so the range must be in the column of machine A.', 'Use IRR on the column of machine A, year 0 to the last year.'),
      ...['D1-D2', 'D2-D1'].map((f, i) => o6('m6-gap' + i, 'D5', f, 'You took the difference between the two NPVs. That says how much better one machine is. The question asks for the NPV of the machine that you buy, the whole amount.', F)), o6('m6-average', 'D5', '(D1+D2)/2', 'You took the average of the two NPVs. The firm buys only one machine, so give the NPV of that machine.', F),
      { alt: { ...A.cells, ...B.cells, D1: `=${A.sum}+${c('B')[0]}`, D2: `=${B.sum}+${c('C')[0]}` }, names: { ...A.names, ...B.names }, lib: [...A.lib, ...B.lib, ...npv6('D1', A, c('B')[0], r, 'A'), ...npv6('D2', B, c('C')[0], r, 'B')] }]; },
  'aar': (ex, d) => { const I = d.at(/Investment/), n = d.at(/Life/), P = d.at(/Profit before/), t = d.at(/Tax rate/), F = 'AAR = yearly net income ÷ average book value (investment ÷ 2).', F2 = 'Net income of one year = (profit − yearly depreciation) × (1 − tax rate).';
    const cf = 'You added the depreciation back. Then you have the cash flow, not the net income. Net income is the profit in the accounts, and there depreciation is a cost.', L = [
      o6('a6-turned', 'D4', 'D3/D2', 'You divided the wrong way round: investment by income. A return is income divided by what you invested.', F), o6('a6-years', 'D4', `D2/D3/${n}`, 'You also divided by the number of years. The net income is already the income of ONE year.', F), o6('a6-cash', 'D4', '(D2+D1)/D3', `${cf} The AAR uses net income.`, F), o6('a6-dep', 'D4', 'D2/D1', 'You divided by the yearly depreciation. The AAR compares the income with the money that is tied up on average: half of the investment.', F), o6('a6-all', 'D4', `D2*${n}/${I}`, 'You divided the income of all the years by the whole investment. The AAR uses the income of ONE average year and the AVERAGE book value.', F), o6('a6-all-avg', 'D4', `D2*${n}/D3`, 'You used the income of all the years together. The AAR uses the income of ONE average year.', F), o6('a6-before-tax', 'D4', `(${P}-D1)/D3`, 'You used the profit before tax. The AAR uses the net income, which is the profit after tax.', F), o6('a6-ebitda', 'D4', `${P}/D3`, 'You used the profit before depreciation and tax. The AAR uses the net income: depreciation and tax are taken off first.', F),
      o6('a6-cf', 'D2', `(${P}-D1)*(1-${t})+D1`, cf, F2), o6('a6-total', 'D2', `(${P}-D1)*(1-${t})*${n}`, 'You multiplied by the number of years. The question asks for the net income of ONE year.', F2), o6('a6-minus-again', 'D2', `(${P}-D1)*(1-${t})-D1`, 'You took the depreciation off twice: once before tax and once after. It is a cost only once.', F2), o6('a6-shield', 'D2', `${P}*(1-${t})+D1*${t}`, 'This is the cash flow after tax. Net income is lower, because depreciation is a cost in the accounts.', F2)];
    const v = (q) => parseFloat(d.raw[q]), dep = v(I) / v(n), H = `=${v(I) / 2}`;
    const fixed = Number.isInteger(dep) ? [{ alt: { D1: `=${dep}`, D2: `=(${P}-D1)*(1-${t})`, D3: H, D4: '=D2/D3' }, names: {}, lib: L }, { alt: { D3: H }, names: {}, lib: L }] : [];
    return [...L, ...fixed]; },
  'npv-operating': (ex, d) => { const I = d.at(/Equipment cost/), rv = d.at(/Revenue per year/), cc = d.at(/Cash costs/), n = d.at(/Years/), S = d.at(/Resale value/), r = d.at(/Return on similar/), A = 'Value today of the yearly cash flows = −PV(rate, years, yearly cash flow).', B = 'Resale value today = resale value ÷ (1 + rate)^years.', N = 'NPV = value today of the yearly cash flows + value today of the resale value − equipment cost.', R = 'Use RATE(years, yearly cash flow, −equipment cost, resale value).', tail = 'The IRR is the yearly rate at which the NPV is zero, so it must look at all the years and at the time of the money.';
    return [...[['i6-npv', `D3/${I}`, 'You divided the NPV by the cost. That is not a rate per year.'], ['i6-year', `D1/${I}`, 'You divided the cash flow of one year by the cost. That forgets that the cost must first be earned back, and it forgets the resale value.'], ['i6-total', `(D1*${n}-${I})/${I}`, 'You divided the total profit by the cost. That is the profit of all the years together, not a rate per year.'], ['i6-total-s', `(D1*${n}+${S}-${I})/${I}`, 'You divided the total profit by the cost. That is the profit of all the years together, not a rate per year.'], ['i6-total-y', `(D1*${n}+${S}-${I})/${I}/${n}`, 'You divided the total profit by the cost and by the years. That is a simple average and ignores when the money comes.'], ['i6-pv', `D2/${I}`, 'You divided the present value by the cost. That is the profitability index, not a rate per year.']].map(([i, f, w]) => o6(i, 'D4', f, `${w} ${tail}`, R)),
      o6('i6-minus-s', 'D4', `RATE(${n},D1,-${I},-${S})`, 'You gave the resale value a minus sign. The firm GETS this money at the end, just like the yearly cash flows, so it is positive.', R), o6('i6-rev', 'D4', `RATE(${n},${rv},-${I},${S})`, 'You used the whole revenue. The cash costs must be paid out of it first.', R),
      { alt: { D1: `=${rv}-${cc}`, H1: `=-PV(${r},${n},D1)`, H2: `=${S}/(1+${r})^${n}`, D3: `=H1+H2-${I}` }, names: { H1: 'Value today of the yearly cash flows: PV with the rate, the years and the yearly cash flow', H2: 'Value today of the resale value: the resale value divided by (1 + rate) to the power of the years' }, lib: [
        ...[['total', `D1*${n}`, 'You multiplied the yearly cash flow by the years. Nothing is discounted there. Money of later years is worth less today.'], ['single', `D1/(1+${r})^${n}`, 'You discounted only ONE cash flow, as if the business earned money only in the last year. It earns this amount every year, so use PV with the yearly amount.'], ['lump', `D1*${n}/(1+${r})^${n}`, 'You added up all the years and discounted the total over all the years, as if all the money came at the end. It comes year by year.'], ['revenue', `-PV(${r},${n},${rv})`, 'You used the whole revenue. The cash costs must be paid out of it first.'], ['costs', `-PV(${r},${n},${cc})`, 'You used the cash costs. The business earns the revenue minus these costs.'], ['sign', `PV(${r},${n},D1)`, 'Your number is negative. PV turns the sign: money you receive gives a negative result. Put a minus in front.'], ['forever', `D1/${r}`, 'You divided by the rate. That is for money that comes for ever. This business ends after some years.'], ['less', `-PV(${r},${n}-1,D1)`, 'You counted one year too few.'], ['more', `-PV(${r},${n}+1,D1)`, 'You counted one year too many.'], ['once', `D1/(1+${r})`, 'You counted only the cash flow of year 1. The business earns this amount every year.'], ['raw', 'D1', 'This is the cash flow of one year. It comes every year, and it must be discounted.'], ['fv', `-FV(${r},${n},D1)`, 'You used FV. That gives the value at the END of the last year. The NPV needs the value today.']].map(([i, f, w]) => o6('h6-' + i, 'H1', f, w, A)),
        ...[['raw', S, 'You used the resale value at its full amount. It comes only at the end of the last year, so it is worth less today.'], ['once', `${S}/(1+${r})`, 'You discounted the resale value for one year only. The equipment is sold at the end of the LAST year, so the power is the number of years.'], ['less', `${S}/(1+${r})^(${n}-1)`, 'You discounted the resale value one year too little. The equipment is sold at the END of the last year, so the power is the full number of years.'], ['more', `${S}/(1+${r})^(${n}+1)`, 'You discounted the resale value one year too much. The power is the number of years.'], ['simple', `${S}/(1+${r}*${n})`, 'You multiplied the rate by the years. That is simple interest. The years must be a power.'], ['grown', `${S}*(1+${r})^${n}`, 'You multiplied by (1 + rate)^years. That moves money forward in time. To bring it back to today you divide.'], ['minus', `-${S}/(1+${r})^${n}`, 'You gave the resale value a minus sign. The firm GETS this money when it sells the equipment, so it is a plus.'], ['yearly', `-PV(${r},${n},${S})`, 'You counted the resale value every year. The equipment is sold only once, at the end.'], ['pct', `${S}*(1-${r})^${n}`, 'You took the rate off as a percentage every year. Discounting means dividing by (1 + rate).'], ['share', `${S}/${n}`, 'You spread the resale value over the years. The money comes in once, at the end of the last year.']].map(([i, f, w]) => o6('r6-' + i, 'H2', f, w, B)),
        o6('n6-s-minus', 'D3', `H1-H2-${I}`, 'You subtracted the resale value. The firm GETS this money when it sells the equipment, so it is added.', N), o6('n6-nocost', 'D3', 'H1+H2', 'You did not take off the cost of the equipment. The NPV is what the business is worth minus what you pay for it.', N), o6('n6-plus', 'D3', `H1+H2+${I}`, 'You added the cost of the equipment. You PAY this money, so it is taken off.', N), o6('n6-turned', 'D3', `${I}-H1-H2`, 'You subtracted the wrong way round: cost minus value. The NPV is value minus cost.', N), o6('n6-no-s', 'D3', `H1-${I}`, 'The resale value is missing. At the end the equipment is sold, and that money belongs to the business too.', N), o6('n6-cost-disc', 'D3', `H1+H2-${I}/(1+${r})`, 'You discounted the equipment cost. It is paid today, so it counts in full.', N)] }]; },
  'multiple-irr': (ex, d, ref) => { const r = d.at(/Required return/), [a, b, c] = yearCells(d), R = rows6(r, [a, b, c], 'N'), F1 = 'IRR = (b − root) ÷ (2 × a) − 1 for the lower one, and with + root for the higher one. Here a is the cost and b is the cash flow of year 1, both without a minus.', A = `(-${a})`, C = `(-${c})`, m = 'You did not subtract 1 at the end. The formula gives 1 + the rate, for example 1.08. The rate itself is only the part above 1.';
    const L = [];[['D1', '-', 'lower'], ['D2', '+', 'higher']].forEach(([s, g, nm]) => { const x = g === '-' ? '+' : '-'; L.push(o6('q6-one-' + s, s, `(${b}${g}D4)/(2*${A})`, m, F1), o6('q6-a-' + s, s, `(${b}${g}D4)/${A}-1`, 'You divided by a only. The formula divides by 2 times a.', F1), o6('q6-a-one-' + s, s, `(${b}${g}D4)/${A}`, 'Two steps are missing: divide by 2 times a (not by a only), and subtract 1 at the end.', F1), o6('q6-br-' + s, s, `(${b}${g}D4)/2*${A}-1`, 'The brackets around 2 × a are missing. Excel then divides by 2 and MULTIPLIES by a.', F1), o6('q6-other-' + s, s, `(${b}${x}D4)/(2*${A})-1`, `This is the other one of the two IRRs. The question asks for the ${nm} one here. With minus the root you get the lower rate, with plus the root the higher one.`, F1), o6('q6-top-' + s, s, `${b}${g}D4/(2*${A})-1`, 'The brackets around the top are missing. Excel then divides only the root.', F1), o6('q6-nob-' + s, s, `D4/(2*${A})-1`, 'The cash flow of year 1 is missing in the top part.', F1), o6('q6-sq-' + s, s, `(${b}${g}D3)/(2*${A})-1`, 'You did not take the square root.', F1)); });
    return [...R.inline('D7', a), o6('q6-pos-in', 'D7', `${a}+${b}/(1+${r})-${c}/(1+${r})^2`, 'You added the payment of year 2. The firm PAYS this money, so it makes the NPV smaller.', 'Keep the minus of the year 2 cash flow.'), o6('q6-high-avg', 'D2', `(${b}+${c}-${a})/(-${a})`, 'You divided the sum of the cash flows by the cost. An IRR is the rate at which the NPV is zero, so it must look at the year of every cash flow.', 'Use IRR on year 0 to year 2, with a high starting guess like 0.8.'), { alt: { D3: `=${b}^2-4*${A}*${C}`, D4: '=SQRT(D3)', D1: `=(${b}-D4)/(2*${A})-1`, D2: `=(${b}+D4)/(2*${A})-1`, D7: `=${R.sum}+${a}`, ...R.cells }, names: R.names, lib: [...L, o6('q6-plus', 'D3', `${b}^2+4*${A}*${C}`, 'You added 4 × a × c. Under the root it is subtracted.', 'Use b^2 − 4 × a × c.'), o6('q6-no4', 'D3', `${b}^2-${A}*${C}`, 'The 4 is missing under the root.', 'Use b^2 − 4 × a × c.'), o6('q6-b', 'D3', `${b}-4*${A}*${C}`, 'You did not square the cash flow of year 1.', 'Use b^2 − 4 × a × c.'), o6('q6-copy', 'D4', 'D3', 'You did not take the square root.', 'Use SQRT.'), o6('q6-half', 'D4', 'D3/2', 'You divided by 2. A square root is not half of the number.', 'Use SQRT.'),
      ...R.lib, ...npv6('D7', R, a, r), o6('q6-pos', 'D7', `${a}+${R.V(1)}-${R.V(2)}`, 'You added the payment of year 2. The firm PAYS this money, so it makes the NPV smaller.', 'Keep the minus of the year 2 cash flow.')] }]; },
  'payback': (ex, d) => { const k = d.at(/Required return/), c = yearCells(d), v = c.map((q) => +d.raw[q]), r = parseFloat(d.raw[k]) / 100, R = rows6(k, c, 'F'), out = [], C = `(-${c[0]})`, map = (t) => 'F' + c[t].slice(1), ren = (o) => Object.fromEntries(Object.entries(o).map(([q, f]) => [/^F6\d$/.test(q) ? map(+q.slice(1) - 60) : q, f]));
    const alt = {}, names = {}, lib = [];
    [[v, 'J2', 'K71', '', (t) => c[t]], [v.map((x, t) => x / (1 + r) ** t), 'J3', 'K72', 'discounted ', map]].forEach(([w, step, K, dis, cf]) => { let s = 0; const y = w.map((x) => (s += x)).findIndex((x) => x >= -1e-9); if (y < 2) return; const m = y - 1, off = (n) => Array.from({ length: n }, (_, i) => '-' + cf(i + 1)).join(''), F = `Payback = ${m} full year${m > 1 ? 's' : ''} + the ${dis}amount still missing ÷ the ${dis}cash flow of year ${y}.`, FK = `Still missing = cost − the ${dis}cash flows of year 1 to year ${m}.`;
      alt[K] = `=${C}${off(m)}`; names[K] = `Amount still missing after year ${m}: the cost minus the ${dis}cash flows up to year ${m}`; alt[step] = `=${m}+${K}/${cf(y)}`;
      const L = (i, f, why) => lib.push(o6(`b6-${i}-${step}`, step, f, why, F));
      L('part', `${K}/${cf(y)}`, `This is only the part of year ${y}. The ${m} full year${m > 1 ? 's' : ''} before it must be added.`); if (m > 1) L('less', `${m - 1}+${K}/${cf(y)}`, `You counted ${m - 1} full year${m > 2 ? 's' : ''}. But the money is not back after ${m} years, so ${m} full years have passed.`); L('more', `${y}+${K}/${cf(y)}`, `You counted ${y} full years. The money is back DURING year ${y}, so only ${m} full year${m > 1 ? 's have' : ' has'} passed before it.`);
      L('cf-before', `${m}+${K}/${cf(m)}`, `You divided the missing amount by the cash flow of year ${m}. But the missing money comes in during year ${y}, so divide by the cash flow of year ${y}.`); if (y + 1 < v.length) L('cf-next', `${m}+${K}/${cf(y + 1)}`, `You divided the missing amount by the cash flow of year ${y + 1}. The missing money comes in during year ${y}.`); L('cf-turned', `${m}+${cf(y)}/${K}`, 'You divided the wrong way round. The part of the year is the missing amount divided by the cash flow of that year.'); L('end', `${y}-${K}/${cf(y)}`, `You counted back from the end of year ${y}. The missing amount is earned at the START of the year, so count from year ${m}.`); L('cost', `${m}+${C}/${cf(y)}`, 'You divided the whole cost. A part of it is already paid back, so use only the amount that is still missing.');
      if (step === 'J3') { L('raw-cf', `${m}+${K}/${c[y]}`, `You divided the discounted missing amount by the plain cash flow of year ${y}. Use the discounted cash flow of year ${y} here as well.`); lib.push(o6('b6-costdisc', K, `${C}/(1+${k})${off(m)}`, 'You discounted the cost as well. It is paid today, so it counts in full.', FK), o6('b6-rawmiss', K, `${C}${Array.from({ length: m }, (_, i) => '-' + c[i + 1]).join('')}`, 'This missing amount comes from the plain cash flows. The discounted payback needs the discounted cash flows here.', FK)); }
      if (m > 1) lib.push(o6(`b6-miss-less-${step}`, K, `${C}${off(m - 1)}`, `You did not take off the ${dis}cash flow of year ${m}. That year is over too, so its money is already back.`, FK)); lib.push(o6(`b6-miss-more-${step}`, K, `${C}${off(y)}`, `You also took off the ${dis}cash flow of year ${y}. That is the year in which the money comes back, so stop one year earlier.`, FK)); });
    const F = 'Discount every cash flow first. Then do the payback again with the discounted cash flows.', w = ' The discounted payback is not found from the normal payback. The cash flows are discounted, not the number of years.'; const J = (i, f, why) => out.push(o6('b6-' + i, 'J3', f, why + w, F));
    J('t-div', `J2/(1+${k})`, 'You discounted the payback time itself: you divided the years by (1 + rate).'); J('t-times', `J2*(1+${k})`, 'You multiplied the payback time by (1 + rate).'); J('t-pow', `J2/(1+${k})^J2`, 'You discounted the payback time itself: you divided the years by (1 + rate) to a power.'); J('t-pow-up', `J2*(1+${k})^J2`, 'You let the payback time grow with the rate.'); J('t-plus', `J2+${k}`, 'You added the rate to the payback time.'); J('t-less', `J2*(1-${k})`, 'You took the rate off the payback time as a percentage.');
    const T = c.length - 1, rg = `${c[1]}:${c[T]}`, F2 = 'Take off the cash flows year by year until the cost is back. Then add the part of the last year.';
    out.push(o6('b6-first', 'J2', `${C}/${c[1]}`, 'You divided the cost by the cash flow of year 1, as if every year brought that amount. The cash flows are different every year.', F2), o6('b6-last', 'J2', `${C}/${c[T]}`, 'You divided the cost by the cash flow of the last year, as if every year brought that amount.', F2), o6('b6-share', 'J2', `${C}/SUM(${rg})`, 'You divided the cost by all the cash together. That is a share, not a number of years.', F2), o6('b6-share-years', 'J2', `${C}/SUM(${rg})*${T}`, 'You used the average cash flow of all the years. The cash flows are different every year.', F2), o6('b6-npv', 'J3', `${C}/NPV(${k},${rg})`, 'You divided the cost by the present value of all the cash flows. That is a share, not a number of years.', F));
    if (Object.keys(alt).length) out.push({ alt: { ...ren(R.cells), ...alt }, names: { ...ren(R.names), ...names }, lib: [...R.lib.map((e) => ({ ...e, step: map(+e.step.slice(1) - 60), over: ren(e.over) })), ...lib] }); return out; },
  'mirr': (ex, d, ref) => { const k = d.at(/^Discount rate/), re = d.at(/^Reinvestment rate/), a = yearCells(d), T = a.length - 1, neg = a.map((_, t) => t).filter((t) => t && +d.raw[a[t]] < 0); if (neg.length !== 1) return [];
    const q = neg[0], pos = a.map((_, t) => t).filter((t) => t && t !== q), Z = (t) => 'W' + (60 + t), P = 'F' + (q + 1), nf = q === T ? a[q] : `${a[q]}*(1+${re})^${T - q}`, C = `(-${a[0]})`, sum = pos.map(Z).join('+'), F = `Multiply each positive cash flow by (1 + reinvestment rate)^(years left until year ${T}).`, alt = { [P]: `=${a[q]}/(1+${k})^${q}`, D1: `=${a[0]}+${P}` }, names = { [P]: `Value today of the negative cash flow of year ${q}: divided by (1 + discount rate) to the power of ${q}`, W70: 'Sum of the positive cash flows, moved forward to the last year' }, lib = [];
    pos.forEach((t) => { alt[Z(t)] = `=${a[t]}*(1+${re})^${T - t}`; names[Z(t)] = `Value of the year ${t} cash flow in year ${T}: times (1 + reinvestment rate) to the power of ${T - t}`; }); alt.W70 = '=' + sum; alt.H5 = `=${a[0]}+${P}`; alt.H4 = `=((W70+${nf})/${C})^(1/${T})-1`; alt.K5 = `=${C}-${P}`; names.K5 = `Total cost in money of today: the cost plus the value today of the negative cash flow of year ${q}, as a positive number`; alt.H7 = `=(W70/K5)^(1/${T})-1`;
    const all = (i, f, why, S = 0) => pos[S] && lib.push(o6('w6-' + i, Z(pos[S]), Object.fromEntries(pos.map((t) => [Z(t), '=' + f(a[t], t)])), why, F));
    all('more', (x, t) => `${x}*(1+${re})^${T - t + 1}`, `All your powers are one too high. Money of year 1 can earn interest from year 1 to year ${T}, that is ${T - 1} years.`); all('less', (x, t) => `${x}*(1+${re})^${T - t - 1}`, `All your powers are one too low. Money of year 1 can earn interest from year 1 to year ${T}, that is ${T - 1} years.`); all('turned', (x, t) => `${x}*(1+${re})^${t}`, `You used the number of the year as the power. But early money earns interest for the LONGEST time: money of year 1 has ${T - 1} years left until year ${T}.`); all('disc', (x, t) => `${x}*(1+${k})^${T - t}`, 'You used the discount rate. Money that you receive is invested again at the REINVESTMENT rate.'); all('raw', (x) => x, `You used the cash flows as they are. Each one is invested again until year ${T}, so it earns interest.`); all('simple', (x, t) => `${x}*(1+${re}*${T - t})`, 'You multiplied the rate by the years. That is simple interest. The years must be a power.'); all('back', (x, t) => `${x}/(1+${re})^${t}`, `You brought the cash flows back to today. In this approach they are moved FORWARD to year ${T}: multiply.`); all('once', (x) => `${x}*(1+${re})`, `Every cash flow earned interest for one year only. Each one is invested until year ${T}.`);
    pos.forEach((t) => { const one = (i, f, w) => lib.push(o6(`w6-${i}-${t}`, Z(t), f, w, F)); one('y-more', `${a[t]}*(1+${re})^${T - t + 1}`, `The power is one too high here. From year ${t} to year ${T} there are ${T - t} years.`); one('y-less', `${a[t]}*(1+${re})^${T - t - 1}`, `The power is one too low here. From year ${t} to year ${T} there are ${T - t} years.`); one('y-disc', `${a[t]}*(1+${k})^${T - t}`, 'You used the discount rate here. Money that you receive is invested again at the reinvestment rate.'); one('y-raw', a[t], `This cash flow is used as it is. It is invested again until year ${T}, so it earns interest.`); });
    const nm = `the negative cash flow of year ${q}`, F4 = `MIRR = (sum of all cash flows in year ${T} ÷ cost)^(1/${T}) − 1.`, F7 = `MIRR = (sum of the positive cash flows in year ${T} ÷ (cost + value today of ${nm}))^(1/${T}) − 1.`, S4 = `(W70+${nf})`, H = 'K5';
    [['H4', S4, C, F4, 'reinvestment'], ['H7', 'W70', H, F7, 'combination']].forEach(([s, top, bot, f]) => { const L = (i, g, w) => lib.push(o6(`m6-${i}-${s}`, s, g, w, f));
      L('no1', `(${top}/${bot})^(1/${T})`, 'You did not subtract 1 at the end. Now you have a growth factor, for example 1.05. The rate is only the part above 1.'); L('root-more', `(${top}/${bot})^(1/${T + 1})-1`, `You took the root for ${T + 1} years. There are ${T + 1} cash flows, but from year 0 to year ${T} only ${T} years pass.`); L('root-less', `(${top}/${bot})^(1/${T - 1})-1`, `You took the root for ${T - 1} years. From year 0 to year ${T} there are ${T} years.`); L('div', `(${top}/${bot}-1)/${T}`, 'You divided the total growth by the number of years. Growth works with interest on interest, so you need the root: to the power of (1 ÷ years).'); L('no-root', `${top}/${bot}-1`, 'This is the growth over all the years together. For the rate per year you still need the root: to the power of (1 ÷ years).'); L('bracket', `(${top}/${bot})^1/${T}-1`, 'The brackets around 1/years are missing. Excel then takes the power 1 and divides by the years.'); L('turned', `(${bot}/${top})^(1/${T})-1`, 'You divided the wrong way round. Growth is the end value divided by the start value.'); });
    lib.push(o6('m6-noneg', 'H4', `(W70/${C})^(1/${T})-1`, `You left out ${nm}. In the reinvestment approach every cash flow stays in the sum, also the negative one.`, F4), o6('m6-negplus', 'H4', `((W70-(${nf}))/${C})^(1/${T})-1`, `You added ${nm} as a plus. It is money the firm must pay, so it makes the sum smaller.`, F4), o6('m6-combi', 'H4', `(W70/${H})^(1/${T})-1`, 'This is the combination approach. The reinvestment approach only moves money forward: nothing is moved back to year 0.', F4),
      o6('m6-oldcost', 'H7', `(W70/${C})^(1/${T})-1`, `You divided by the first cost only. In the combination approach ${nm} is moved back to year 0, so its value today is part of the cost. Now it is counted nowhere.`, F7), o6('m6-still', 'H7', `(${S4}/${H})^(1/${T})-1`, `${nm[0].toUpperCase()}${nm.slice(1)} counts twice: it is in your sum, and its value today is already in the cost. In the combination approach only the positive cash flows are moved forward.`, F7), o6('m6-reinv', 'H7', `(${S4}/${C})^(1/${T})-1`, 'This is the reinvestment approach again. In the combination approach the negative cash flow is moved back to year 0 and leaves the sum.', F7), o6('m6-avg', 'H7', '(H2+H4)/2', 'You took the average of the first two answers. The combination approach is a method of its own: the negative cash flow goes back to year 0, and the positive ones go forward to the last year.', F7),
      o6('m6-h5cost', 'K5', C, `This is only the first cost. In the combination approach ${nm} is moved back to year 0, so its value today is part of the cost too.`, `Cost + value today of ${nm}.`), o6('m6-h5raw', 'K5', `${C}-${a[q]}`, `You added the later payment without discounting it. It is paid in year ${q}, so it is worth less today.`, `Cost + value today of ${nm}.`), o6('m6-h5minus', 'K5', `${C}+${P}`, 'You made the cost smaller. The later payment is an extra cost, so the two amounts are added together.', `Cost + value today of ${nm}.`));
    const neg0 = 'D' + (q + 1), Fd = `Discount ${nm} over ${q} years with the discount rate and add it to the cost of year 0.`; [['less', `${a[q]}/(1+${k})^${q - 1}`, `You discounted ${nm} one year too little. It is paid in year ${q}, so the power is ${q}.`], ['more', `${a[q]}/(1+${k})^${q + 1}`, `You discounted ${nm} one year too much. It is paid in year ${q}, so the power is ${q}.`], ['once', `${a[q]}/(1+${k})`, `You discounted ${nm} for one year only. It is paid in year ${q}, so the power is ${q}.`], ['simple', `${a[q]}/(1+${k}*${q})`, 'You multiplied the rate by the years. That is simple interest. The years must be a power.'], ['re', `${a[q]}/(1+${re})^${q}`, 'You used the reinvestment rate. A payment is brought back to today with the DISCOUNT rate.'], ['grown', `${a[q]}*(1+${k})^${q}`, 'You multiplied. To bring a later payment back to today you divide.']].forEach(([i, f, w]) => { lib.push(o6('d6-' + i, 'D1', `${a[0]}+${f}`, w, Fd)); });
    const twice = o6('d6-left', neg0, { [neg0]: `=${a[q]}`, H2: '=IRR(D1:D' + (T + 1) + ')' }, `You left ${nm} in its own year. But its value today is already in year 0, so now it counts twice. After you move it, this year becomes 0.`, `Put 0 in year ${q}.`);
    return [{ ...twice, step: 'H2' }, { alt, names, lib: [...lib, twice] }]; },
};
// 1.09 for (1 + the rate), 0.91 for (1 - the rate), 150000 for minus the cost: the sheets of students who type these
const lits = (id, list, d, ref) => {
  const raw = d.raw, val = (c) => { try { return new SheetModel({ ...raw, ...ref.cells }).value(c); } catch (_) { return NaN; } }, r12 = (x) => +x.toPrecision(12), R = [], N = [];
  Object.keys(raw).forEach((c) => { const r = String(raw[c]).trim(); if (/^[\d.]+\s*%$/.test(r)) R.push([c, parseFloat(r) / 100]); else if (/^-[\d.]+$/.test(r)) N.push([c, +r]); });
  if (id === 'npv-capm') R.push(['D1', val('D1')]);
  const rate = (f) => R.reduce((x, [c, v]) => x.split(`(1+${c})`).join(r12(1 + v)).split(`(1-${c})`).join(r12(1 - v)).replace(new RegExp(`\\(1\\+${c}\\*(\\d+)\\)`, 'g'), (m, t) => r12(1 + v * t)), f), cut = id === 'mutually-exclusive' || id === 'crossover' ? N.filter(([c]) => c === 'B' + N[0][0].slice(1) || c === 'C' + N[0][0].slice(1)) : N;
  // (0-150000: a plain -150000 would be read as the cell again)
  const negOf = (list) => (f) => list.reduce((x, [c, v]) => x.split(`(-${c})`).join(-v).replace(new RegExp(`([=(,*/^])-${c}(?![\\d:])`, 'g'), `$1${-v}`).replace(new RegExp(`([A-Z\\d)]\\s*)\\+\\s*${c}(?![\\d:])`, 'g'), `$1-${-v}`).replace(new RegExp(`(^|[^A-Z:\\d.$])${c}(?![\\d:])`, 'g'), `$1(0-${-v})`), f);
  const neg = negOf(cut), some = N.length > 1 && cut === N ? negOf(N.slice(0, 1)) : null, pos = Object.keys(raw).filter((c) => /^\s*\d[\d.]*\s*%?\s*$/.test(raw[c])), every = (f) => pos.reduce((x, c) => x.replace(new RegExp(`(^|[^A-Z:\\d.$])${c}(?![\\d:])`, 'g'), `$1${String(raw[c]).trim()}`), neg(rate(f)));
  const own = list.filter((e) => !e.alt && !/[+~]|-typed/.test(e.id)), lay = list.filter((e) => e.alt && e.six).map((e) => ({ cells: { ...e.alt, ...Object.fromEntries(Object.entries(ref.cells).filter(([c]) => e.alt[c] === undefined)) }, names: e.names, lib: e.lib })), out = [];
  const groups = id === 'payback' && lay.length ? lay.map((g) => ({ ...g, lib: [...g.lib, ...own.filter((e) => /^J/.test(e.step))] })) : [{ cells: ref.cells, names: {}, lib: own }, ...lay];
  const add = (alt, names, lib) => { if (lib.length) out.push({ alt, names, lib }); };
  for (const g of groups) { const base = JSON.stringify(g.cells), seen = new Set([base]), same = (e, o) => JSON.stringify(o) === JSON.stringify(overOf(e)), M = (h, o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, h(String(f), c)])), mk = (h) => g.lib.map((e) => ({ ...e, wrong: undefined, over: M(h, overOf(e)) }));
    for (const h of [...(id === 'multiple-irr' ? [(f, c) => (/^D[34]$/.test(c) ? f : neg(rate(f)))] : []), ...(id === 'mirr' ? [(f, c) => (/^H[47]$/.test(c) ? some(rate(f)) : rate(f))] : []), rate, some, some && ((f) => some(rate(f))), neg, (f) => neg(rate(f)), g === groups[0] && id !== 'payback' ? null : every, ...(id === 'multiple-irr' ? [(f, c) => (/^D[34]$/.test(c) ? f : every(f))] : id === 'mirr' ? [(f, c) => (/^H[47]$/.test(c) ? some(rate(f)) : rate(f)), (f, c) => (/^H[47]$/.test(c) ? some(rate(f)) : /^[KF]\d/.test(c) ? neg(rate(f)) : rate(f))] : [])]) { if (!h) continue; const alt = M(h, g.cells), key = JSON.stringify(alt), lib = mk(h), k2 = key + (key === base ? JSON.stringify(lib.map((e) => e.over)) : ''); if (seen.has(k2)) continue; seen.add(k2); add(alt, g.names, key === base ? lib.filter((e, i) => !same(g.lib[i], e.over)) : lib); }
    // only the wrong step itself has the typed cost
    add(g.cells, g.names, mk(neg).filter((e, i) => !same(g.lib[i], e.over))); if (id === 'multiple-irr') add(M(rate, g.cells), g.names, mk((f) => neg(rate(f)))); }
  return out;
};
// the yearly cash flow worked out in the head and typed (19000)
const typedYear = (l, d) => {
  const n = (re) => +String(d.raw[d.at(re)]).replace(/,/g, ''), v = +(n(/Revenue per year/) - n(/Cash costs/)).toPrecision(12), r = d.at(/Return on similar/), g = +(1 + parseFloat(d.raw[r]) / 100).toPrecision(12);
  const yr = (f) => String(f).replace(/(^|[^A-Z:])D1(?!\d)/g, `$1${v}`), all = (f) => Object.keys(d.raw).filter((c) => /^\s*\d[\d.]*\s*%?\s*$/.test(d.raw[c])).reduce((x, c) => x.replace(new RegExp(`(^|[^A-Z:\\d.$])${c}(?![\\d:])`, 'g'), `$1${String(d.raw[c]).trim()}`), f.split(`(1+${r})`).join(g));
  // a formula with one number of your own stays typed as a whole: the yearly amount, the resale value, or both
  return l.filter((e) => e && e.alt && e.alt.H1 && e.alt.D1).flatMap((a) => [[], ['H1'], ['H1', 'H2']].map((ty) => { const t = (o) => Object.fromEntries(Object.entries(o).filter(([c]) => c !== 'D1').map(([c, f]) => [c, ty.includes(c) ? all(yr(f)) : yr(f)])); return { alt: { D1: `=${v}`, ...t(a.alt) }, names: a.names, lib: a.lib.map((e) => ({ ...e, wrong: undefined, over: t(overOf(e)) })) }; }));
};
const withSix = (id, out, ex, d, ref) => { const S = [six[id] ? six[id](ex, d, ref) : []].flatMap((l) => (id === 'npv-operating' ? [...l, ...typedYear(l, d)] : l)).filter(Boolean).map((e) => (e.alt ? { ...e, six: true } : e)), all = withFive(id, out, S), good = (c, e) => overOf(e)[e.step] !== undefined; return [...all, ...lits(id, all.filter((e) => e.alt || good(null, e)), d, ref)]; };
// ---- round 7 ----
// a right number that is an answer of its own must stand in every layout (also with typed numbers), so that it is never taken for a mistake
const shadow = (list, cells, names) => list.map((e) => (e.alt ? { ...e, alt: { ...e.alt, ...cells }, names: { ...e.names, ...names } } : e));
const seven = {
  'pi': (l, ex, d) => { const r = d.at(/Required return/), c = yearCells(d), T = c.length - 1, S = {}, rr = parseFloat(d.raw[r]) / 100; [r, `${+(1 + rr).toPrecision(12)}-1`].forEach((x, i) => [`+${c[0]}`, `-${-d.raw[c[0]]}`].forEach((k, j) => { S['Q' + (6 + 2 * i + j)] = `=NPV(${x},${c[1]}:${c[T]})${k}`; }));
    return [o6('p7-minus-index', 'D4', 'D1-D3', 'You subtracted the profitability index. The index is only a ratio, not an amount of money. The NPV is the present value minus the COST.', 'NPV = present value of the future cash flows − cost.'), o6('p7-minus-index2', 'D4', 'D3-D2', 'You started with the profitability index. The index is only a ratio, not an amount of money. The NPV is the PRESENT VALUE minus the cost.', 'NPV = present value of the future cash flows − cost.'), ...shadow(l, S, Object.fromEntries(Object.keys(S).map((q) => [q, 'NPV: the present value of the future cash flows minus the cost'])))]; },
  'multiple-irr': (l, ex, d) => { const [a, b, c] = yearCells(d), g = `${a}:${c}`, A = `(-${a})`, C = `(-${c})`, F = 'Square root of: (year 1)^2 − 4 × year 0 × year 2.', o = (i, f, w) => ({ ...o6('q7-' + i, 'D4', `SQRT(${f})`, w, F) });
    const root = [o('no4', `${b}^2-${A}*${C}`, 'The 4 is missing under the root. The rule for a quadratic equation is: b^2 − 4 × a × c.'), o('plus', `${b}^2+4*${A}*${C}`, 'You added 4 × a × c under the root. It is subtracted there.'), o('two', `${b}^2-2*${A}*${C}`, 'You wrote 2 instead of 4 under the root. The rule for a quadratic equation is: b^2 − 4 × a × c.'), o('noc', `${b}^2-4*${A}`, 'The cash flow of year 2 is missing under the root.'), o('noa', `${b}^2-4*${C}`, 'The cash flow of year 0 is missing under the root.'), o('nosq', `ABS(${b}-4*${A}*${C})`, 'You did not square the cash flow of year 1 under the root.')];
    const low = { id: 'irr7-lower', step: 'D2', over: { D2: `=IRR(${g},0)` }, nopair: true, raw: `=IRR(${g},0.8)`, why: 'This is the lower IRR once more. The cash flows change sign twice, so there are two different IRRs. IRR() finds the one that is closest to its starting guess, and with a low guess (or no guess) that is always the lower one.', fix: 'Give IRR() a high starting guess, for example 0.8. Then it finds the higher IRR.' };
    // the formula for the two rates written in one cell or with typed numbers (50000 for minus year 0)
    const N = (q) => String(Math.abs(+d.raw[q])), bits = [0, 1], inl = [], r0 = d.at(/Required return/), g1 = +(1 + parseFloat(d.raw[r0]) / 100).toPrecision(12), FQ = 'Rate = (b ± root of (b^2 − 4 × a × c)) ÷ (2 × a) − 1. Here a is the cost, b is the cash flow of year 1 and c is the payment of year 2, all without a minus. Minus the root gives the lower rate, plus the root the higher one.';
    [['D1', '-'], ['D2', '+']].forEach(([st, sg]) => bits.forEach((ta) => bits.forEach((tc) => bits.forEach((t1) => bits.forEach((t2) => { const a1 = ta ? N(a) : A, c1 = tc ? N(c) : C, b1 = t1 ? N(b) : b, b2 = t2 ? N(b) : b, rt = (k) => `SQRT(${b2}^2-${k}${a1}*${c1})`, o1 = (i, f, w) => inl.push({ ...o6(`v7-${i}-${st}-${ta}${tc}${t1}${t2}`, st, f, w, FQ) });
      o1('no4', `(${b1}${sg}${rt('')})/(2*${a1})-1`, 'The 4 is missing under the root. The rule for a quadratic equation is: b^2 − 4 × a × c.'); o1('no1', `(${b1}${sg}${rt('4*')})/(2*${a1})`, 'You did not subtract 1 at the end. The formula gives 1 + the rate, for example 1.08. The rate itself is only the part above 1.'); o1('a', `(${b1}${sg}${rt('4*')})/${a1}-1`, 'You divided by a only. The formula divides by 2 times a.'); o1('no4no1', `(${b1}${sg}${rt('')})/(2*${a1})`, 'There are two mistakes here. One: the 4 is missing under the root (b^2 − 4 × a × c). Two: you did not subtract 1 at the end. The formula gives 1 + the rate.'); o1('ano1', `(${b1}${sg}${rt('4*')})/${a1}`, 'There are two mistakes here. One: you divided by a only, but the formula divides by 2 times a. Two: you did not subtract 1 at the end. The formula gives 1 + the rate.'); })))));
    [r0, 0].forEach((x, i) => [c, 0].forEach((y, j) => inl.push(o6(`v7-pos-${i}${j}`, 'D7', `${a}+${b}/${x ? `(1+${x})` : g1}${y ? `-${y}` : `+${N(c)}`}/${x ? `(1+${x})` : g1}^2`, 'You added the payment of year 2. The firm PAYS this money, so it makes the NPV smaller.', 'Keep the minus of the year 2 cash flow.'))));
    const inA = { D1: `=(${b}-SQRT(${b}^2-4*${A}*${C}))/(2*${A})-1`, D2: `=(${b}+SQRT(${b}^2-4*${A}*${C}))/(2*${A})-1`, D7: `=${a}+${b}/(1+${r0})+${c}/(1+${r0})^2` };
    low.fix = 'Give IRR() a high starting guess, for example 0.8. Then it finds the higher IRR.'; root.push({ ...o6('q7-neg', 'D2', `-IRR(${g},0)`, 'You put a minus in front of the lower IRR. The two IRRs are not each other with another sign. The higher one is a different rate at which the NPV is zero too.', low.fix) });
    return [low, ...root, { alt: inA, names: {}, lib: inl }, ...shadow(l, { Q1: `=IRR(${g}, 0)`, Q2: `=IRR(${g}, 0.8)` }, { Q1: 'Lower IRR', Q2: 'Higher IRR' }).map((e) => (e.alt ? { ...e, lib: [low, ...root, ...e.lib] } : e))]; },
  // the missing amount worked out in the head and typed (=2+120000/B5)
  'payback': (l, ex, d) => { const c = yearCells(d), v = c.map((q) => +d.raw[q]); let s = 0; const y = v.map((x) => (s += x)).findIndex((x) => x >= -1e-9); if (y < 1) return l;
    const m = y - 1, miss = -v.slice(0, y).reduce((p, x) => p + x, 0), left = v[y] - miss, yr = (n) => `${n} full year${n === 1 ? '' : 's'}`, F = `Payback = ${yr(m)} + the amount still missing after year ${m} ÷ the cash flow of year ${y}. Still missing = the cost minus the cash flow${m === 1 ? '' : 's'} of year 1${m === 1 ? '' : m === 2 ? ' and year 2' : ` to year ${m}`}.`;
    const E = (cf) => { const o = (i, f, w) => ({ ...o6('p7-' + i, 'J2', f, w, F) }), x = (t) => cf(t); return [
      o('more', `${y}+${miss}/${x(y)}`, `You counted ${yr(y)}. But the money is back DURING year ${y}, so only ${yr(m)} ${m === 1 ? 'has' : 'have'} passed before it.`), m > 0 && o('less', `${m - 1}+${miss}/${x(y)}`, `You counted ${yr(m - 1)}. But after year ${m} the money is still not back, so ${yr(m)} ${m === 1 ? 'has' : 'have'} passed.`),
      o('part', `${miss}/${x(y)}`, `This is only the part of year ${y}. The ${yr(m)} before it must be added.`), left > 0 && left !== miss && o('left', `${m}+${left}/${x(y)}`, `You used the amount that is LEFT OVER at the end of year ${y}. The payback needs the amount that is still MISSING at the start of year ${y}. Only this part of the year is needed to get the money back.`), left > 0 && left !== miss && o('left-more', `${y}+${left}/${x(y)}`, `You added the amount that is LEFT OVER at the end of year ${y} to ${yr(y)}. Count ${yr(m)}, and add the part of year ${y} in which the amount that is still MISSING comes in.`),
      left > 0 && o('minus-left', `${y}+${miss}/${x(y)}-1+${left}/${x(y)}`, `This is ${yr(y)}. The money is back during year ${y}, so only a part of that year is needed.`), y > 1 && o('before', `${m}+${miss}/${x(y - 1)}`, `You divided the missing amount by the cash flow of year ${y - 1}. The missing money comes in during year ${y}, so divide by the cash flow of year ${y}.`), y + 1 < c.length && o('next', `${m}+${miss}/${x(y + 1)}`, `You divided the missing amount by the cash flow of year ${y + 1}. The missing money comes in during year ${y}, so divide by the cash flow of year ${y}.`),
      o('turned', `${m}+${x(y)}/${miss}`, 'You divided the wrong way round. The part of the year is the missing amount divided by the cash flow of that year.'), o('end', `${y}-${miss}/${x(y)}`, `You counted back from the end of year ${y}. The missing amount comes in at the START of the year, so count forward from year ${m}.`), y > 1 && o('cost', `${m}+${-v[0]}/${x(y)}`, 'You divided the whole cost. A part of it is already paid back, so use only the amount that is still missing.')].filter(Boolean); };
    const nm = {}, A = (cf) => ({ alt: { J2: `=${m}+${miss}/${cf(y)}` }, names: nm, lib: E(cf) });
    // the missing amount is as big as the cash flow of that year: a typed amount would be read as that cash flow (2+B5/B5). So these
    // mistakes stand in a layout whose right formula is written with cells
    const cl = l.find((e) => e.alt && e.alt.K71 && !/\d{3}/.test(e.alt.K71)), l2 = miss !== v[y] || !cl ? l : l.flatMap((e) => { if (!e.alt || !e.alt.K71 || /[A-Z]/.test(e.alt.K71)) return [e]; const k = `(${e.alt.K71.slice(1)})`, J = (x) => x.step === 'J2'; return [{ ...e, lib: e.lib.filter((x) => !J(x)) }, { alt: cl.alt, names: cl.names, lib: e.lib.filter((x) => J(x) && !/turned/.test(x.id)).map((x) => ({ ...x, wrong: undefined, over: { J2: String(overOf(x).J2).split('K71').join(k) } })) }]; });
    return miss === v[y] ? l2 : [...l, A((t) => c[t]), A((t) => v[t])]; },
};
// 1.7 typed for (1 + 7%)
seven['npv-capm'] = (l, ex, d, ref) => { const c = yearCells(d), T = c.length - 1, R = new SheetModel({ ...d.raw, ...ref.cells }).value('D1'), g = +(1 + 10 * R).toPrecision(12); if (!(R > 0 && R < 0.1)) return l; const f = (x) => `=${c.slice(1).map((q, i) => `${q}/${x}^${i + 1}`).join('+')}+${c[0]}`;
  return [{ ...o6('g7-ten', 'D2', f(g).slice(1), `You wrote ${g} for 1 + the rate. That would be a rate of ${+(1000 * R).toPrecision(6)}%. Your rate is ${+(100 * R).toPrecision(6)}%, and that is ${+R.toPrecision(6)}. So 1 + the rate is ${+(1 + R).toPrecision(7)}.`, 'Use the cell with the rate instead of typing the number. Then the point cannot go to the wrong place.') }, ...l]; };
// ---- round 8 ----
// CAPM as a plain sum, with the beta read as a percentage (1.4 as 1.4%)
const eight = {
  'npv-operating': (l, ex, d) => { const a = d.at(/Revenue per year/), b = d.at(/Cash costs/), n = d.at(/^Years/), E = o6('c8-per-year', 'D1', `(${a}-${b})/${n}`, 'You divided by the number of years. But the revenue and the cash costs in the question already are the amounts of ONE year, and this money comes in every year.', 'Yearly cash flow = revenue per year − cash costs per year.');
    return [E, ...l.map((e) => (e.alt && /^=[A-Z]\d+-[A-Z]\d+$/.test(String(e.alt.D1)) ? { ...e, lib: [...e.lib, E] } : e))]; },
  // minus year 0 in a cell of its own, and the root written in one cell
  'multiple-irr': (l, ex, d) => { const [a, b, c] = yearCells(d), r = d.at(/Required return/), F = 'Square root of: (year 1)^2 − 4 × year 0 × year 2.', rule = 'The rule for a quadratic equation is: b^2 − 4 × a × c.';
    const root = [['two', `${b}^2-2*H1*-${c}`, `You wrote 2 instead of 4 under the root. ${rule}`], ['no4', `${b}^2-H1*-${c}`, `The 4 is missing under the root. ${rule}`], ['plus', `${b}^2+4*H1*-${c}`, 'You added 4 × a × c under the root. It is subtracted there.'], ['noc', `${b}^2-4*H1`, 'The cash flow of year 2 is missing under the root.'], ['noa', `${b}^2-4*-${c}`, 'The cash flow of year 0 is missing under the root.']].map(([i, f, w]) => o6('h8-' + i, 'D4', `SQRT(${f})`, w, F));
    const one = [['D1', '-', 'lower'], ['D2', '+', 'higher']].flatMap(([st, sg, nm]) => [o6('h8-no1-' + st, st, `(${b}${sg}D4)/(2*H1)`, 'You did not subtract 1 at the end. The formula gives 1 + the rate, for example 1.08. The rate itself is only the part above 1.', 'Subtract 1 at the end.'), o6('h8-a-' + st, st, `(${b}${sg}D4)/H1-1`, 'You divided by a only. The formula divides by 2 times a.', `The ${nm} rate = (b ${sg === '-' ? '−' : '+'} root) ÷ (2 × a) − 1.`)]);
    return [...l, { alt: { H1: `=-${a}`, D4: `=SQRT(${b}^2-4*H1*-${c})`, D1: `=(${b}-D4)/(2*H1)-1`, D2: `=(${b}+D4)/(2*H1)-1`, D7: `=${a}+${b}/(1+${r})+${c}/(1+${r})^2` }, names: { H1: 'The cost of year 0 without its minus' }, lib: [...root, ...one] }]; },
  'npv-capm': (l, ex, d) => { const b = d.at(/^Beta/), f = d.at(/^Risk-free/), p = d.has(/premium/) ? d.at(/premium/) : `(${d.at(/Expected market/)}-${f})`, F = 'Discount rate = risk-free rate + beta × market risk premium.', w = 'Beta is not a percentage and it is not added. It says how strongly the share moves with the market, so you multiply the premium by it.';
    const E = [o6('b8-sum-pct', 'D1', `${f}+${b}/100+${p}`, `You added beta as if it was a percentage. ${w}`, F), o6('b8-pct', 'D1', `${f}+${b}/100*${p}`, 'You divided beta by 100. Beta is a plain number and not a percentage, so with your formula almost nothing is added for risk.', F), o6('b8-rf-pct', 'D1', `${f}+${b}/100`, `You added beta as if it was a percentage, and the market risk premium is missing. ${w}`, F)];
    // beta times the premium in a cell of its own is a right number: it must not be named as the mistake when only the NPV uses the wrong rate
    const T = (e) => (e.alt.M21 && !e.alt.H2 ? { H2: `=${b}*${p}`, ...e.alt } : e.alt), nm = { H2: 'Reward for the risk of this investment: beta times the market risk premium' };
    return [...E, ...l.map((e) => (e.alt && e.alt.D1 ? { ...e, alt: T(e), names: { ...nm, ...e.names }, lib: [...e.lib, ...E] } : e))]; },
};
const withSeven = (id, l0, ex, d, ref) => { const l = seven[id] ? seven[id](l0, ex, d, ref) : l0; return eight[id] ? eight[id](l, ex, d, ref) : l; };
// both lists together
// ---- round 9: these come first ----
const NINE_IN = (nine, all) => Object.fromEntries(Object.entries(all).map(([id, f]) => [id, !nine[id] ? f : (ex, d, ref) => { const L = f(ex, d, ref); let N = []; try { N = nine[id](ex, d, ref, L).filter(Boolean); } catch (x) { if (globalThis.__XP_STRICT) throw x; N = []; } return id === 'payback' ? [...L, ...N] : [...N, ...L]; }]));
const LAST = Object.fromEntries(Object.keys(base).map((id) => [id, (ex, d, ref) => { const L = base[id](ex, d, ref), M = more[id] ? more[id](ex, d, ref, L) : [], X = more2[id] ? more2[id](ex, d, ref, [...L, ...M.filter((e) => !e.alt)], M) : []; const all = trim(join(L, [...M, ...X], place[id]), L); const out = [...all, ...typed(all, d, ref, L)]; return withSeven(id, withSix(id, five[id] ? withFive(id, out, five[id](ex, d, ref).filter(Boolean)) : out, ex, d, ref), ex, d, ref); }]));
// the same layout with the numbers of the question typed into the formulas
const typedLay = (a, raw) => { const t = (f) => String(f).replace(/(^|[^A-Z$\d:])([A-Z]\d+)(?![\d:])/g, (m, p, c) => (/^\s*-?[\d.]+\s*%?\s*$/.test(raw[c] ?? '') ? p + (raw[c].trim()[0] === '-' ? `(${raw[c].trim()})` : raw[c].trim()) : m)), o = (x) => Object.fromEntries(Object.entries(x).map(([c, f]) => [c, t(f)])); return { alt: o(a.alt), names: a.names, lib: a.lib.map((e) => ({ ...e, ...(e.over ? { over: o(e.over) } : { wrong: t(e.wrong) }) })) }; };
const yn = (n) => `year ${n}`;
const NINE = {
  // the positive cash flows moved forward and added up in ONE cell, the negative one added in the next cell
  'mirr': (ex, d) => {
    const r = d.at(/^Discount rate/), g = d.at(/^Reinvestment rate/), c = yearCells(d), T = c.length - 1, neg = c[T], pos = c.slice(1, T), pw = (f) => '=' + pos.map((q, i) => f(q, i + 1)).join('+');
    const F = 'Move each cash flow forward to the last year: times (1 + reinvestment rate)^(last year − its own year).', w = (i, f, why) => ({ id: 'n9-' + i, step: 'H8', wrong: pw(f), why, fix: F });
    const lib = [w('more', (q, t) => `${q}*(1+${g})^${T - t + 1}`, `You let every cash flow grow one year too many. The money of year 1 comes at the END of year 1. From there to year ${T} it grows only ${T - 1} years, not ${T}. The other years are one year too long in the same way.`),
      w('two-more', (q, t) => `${q}*(1+${g})^${T - t + 2}`, `You let every cash flow grow two years too many. The money of year 1 comes at the end of year 1, so it grows ${T - 1} years until year ${T}.`),
      w('own', (q, t) => `${q}*(1+${g})^${t}`, `You used the number of its own year as the power. But the power is the number of years that are LEFT until year ${T}. The money of year 1 has the longest time to grow, not the shortest.`),
      w('full', (q) => `${q}*(1+${g})^${T}`, `You let every cash flow grow for all ${T} years. Money that comes later has less time to grow until year ${T}.`)];
    const lay = { alt: { H8: pw((q, t) => `${q}*(1+${g})^${T - t}`), H3: `=H8+${neg}`, D1: `=${c[0]}+${neg}/(1+${r})^${T}`, H5: '=D1', H4: `=(H3/-${c[0]})^(1/${T})-1`, H7: `=(H8/-H5)^(1/${T})-1` }, names: { H8: `Value in ${yn(T)} of the money that comes in: each cash flow of year 1 to ${T - 1}, moved forward with the reinvestment rate, all added up`, H3: `Value in ${yn(T)} of all the cash flows after year 0: the money that comes in, plus the negative cash flow of ${yn(T)}`, H5: 'Money paid, in the value of today: the cost plus the value today of the last cash flow' }, lib }; return [lay, typedLay(lay, d.raw)];
  },
  // one range over both machines
  'mutually-exclusive': (ex, d, ref) => {
    const m = (c) => /([A-Z]\d+):[A-Z](\d+)/.exec(ref.cells[c]), k = d.at(/Discount rate/), a = m('D1'), t = m('D3'); if (!a || !t) return [];
    const why = 'Your range covers two columns, so it takes in the cash flows of both machines. Each machine has its own column, and its own NPV and IRR.', x = (s, f) => ({ id: 'n9-both-' + s, step: s, wrong: f, why, fix: 'Use only the column of this machine.' }), r1 = a[1], r2 = 'C' + a[2], q1 = t[1], q2 = 'C' + t[2];
    return [x('D1', `=NPV(${k},${r1}:${r2})+${q1}`), x('D2', `=NPV(${k},${r1}:${r2})+C${q1.slice(1)}`), x('D3', `=IRR(${q1}:${q2})`), x('D4', `=IRR(${q1}:${q2})`)];
  },
  // whole years only
  'payback': (ex, d, ref) => ['J2', 'J3'].flatMap((s) => { const f = String(ref.cells[s]).slice(1), w = 'Your answer is a whole number of years. But the cash comes in evenly during the year, so the money is back before the year is over. Then only a part of that year counts.', F = 'Full years before the money is back + the amount still missing ÷ the cash flow of the next year.'; return ['UP', 'DOWN'].map((u) => ({ id: `n9-${u}-${s}`, step: s, wrong: `=ROUND${u}(${f},0)`, why: w, fix: F })); }),
};
// ==== round 11 (see last.js) ====
// a table with a factor for every year in a cell of its own (and perhaps the growth factor 1 + rate too): the slip is made in the factor, not in the present value
const facRows = (r, c, ans, end, o = {}) => {
  const T = c.length - 1, ys = Array.from({ length: T }, (_, i) => i + 1), M = (t) => `M${70 + t}`, N = (t) => `N${70 + t}`, F = 'Discount factor of a year = 1 / (1 + rate)^year. The power is the number of the year.', cells = {}, names = {}, lib = [];
  ys.forEach((t) => { cells[M(t)] = `=1/(1+${r})^${t}`; names[M(t)] = `Discount factor of year ${t}: 1 divided by (1 + rate) to the power of ${t}`; cells[N(t)] = `=${c[t]}*${M(t)}`; names[N(t)] = `Present value of the year ${t} cash flow: the cash flow times the discount factor`;
    const one = (i, f, w) => lib.push(e11(`fac-${i}-${t}`, M(t), `=${f}`, w, F));
    one('more', `1/(1+${r})^${t + 1}`, `The power in this factor is one too high. The money comes after ${t} year${t > 1 ? 's' : ''}, so the power is ${t}.`);
    one('grown', `(1+${r})^${t}`, `This factor makes the money of year ${t} bigger. Later money is worth LESS today, so the factor is 1 divided by (1 + rate)^${t}.`);
    if (t > 1) one('simple', `1/(1+${r}*${t})`, `You multiplied the rate by the year. That is simple interest. The year must be the power.`); });
  cells[ans] = `=SUM(${N(1)}:${N(T)})${end}`;
  return { alt: { ...cells, ...(o.alt || {}) }, names: { ...names, ...(o.names || {}) }, lib };
};
const growCell = (r, c, ans, end, o = {}) => {
  const T = c.length - 1, ys = Array.from({ length: T }, (_, i) => i + 1), N = o.N || ((t) => `N${80 + t}`), G = 'L80', F = 'Growth factor of one year = 1 + rate.', cells = { [G]: `=1+${r}` }, names = { [G]: 'Growth factor of one year: 1 plus the rate' };
  ys.forEach((t) => { cells[N(t)] = `=${c[t]}/${G}^${t}`; names[N(t)] = `Present value of the year ${t} cash flow: the cash flow divided by the growth factor to the power of ${t}`; });
  if (ans) cells[ans] = `=SUM(${N(1)}:${N(T)})${end}`;
  return { alt: { ...cells, ...(o.alt || {}) }, names: { ...names, ...(o.names || {}) }, lib: [
    e11('grow-minus', G, `=1-${r}`, 'You took the rate off. Money grows with the rate, so the growth factor is 1 PLUS the rate. To discount, you then divide by this factor.', F),
    e11('grow-rate', G, `=${r}`, 'This is only the rate. The growth factor needs the 1 too: 1 is the money itself, the rate is what comes on top.', F),
    e11('grow-inverse', G, `=1/(1+${r})`, 'This is already the discount factor. If you divide by it, the money gets bigger instead of smaller.', F) ] };
};
// the text about one year of the table: also right when the power stands in a factor cell
const lateSub = (c) => c.slice(2).map((_, i) => { const t = i + 2, old = `You discounted the cash flow of year ${t} one year too little. Its power is the number of its year.`; return { sub: [old, `You discounted the cash flow of year ${t} one year too little, with the discount factor of year ${t - 1}. The power must be the number of its own year: ${t}. If your discount factors stand in cells of their own, look at the factor of year ${t}: the power is wrong there.`] }; });
const ELEVEN = {
  'npv-irr': (ex, d) => { const r = d.at(/Required return/), c = yearCells(d); return [...lateSub(c), facRows(r, c, 'D1', `+${c[0]}`), growCell(r, c, 'D1', `+${c[0]}`)]; },
  'multiple-irr': (ex, d) => { const r = d.at(/Required return/), c = yearCells(d); return [...lateSub(c), facRows(r, c, 'D7', `+${c[0]}`), growCell(r, c, 'D7', `+${c[0]}`)]; },
  'mutually-exclusive': (ex, d) => {
    const i0 = +d.at(/^0$/).slice(1), n = d.rows, r = d.at(/Discount rate/), c = (q) => Array.from({ length: n - i0 + 1 }, (_, i) => `${q}${i0 + i}`), A = c('B'), B = c('C'), T = A.length - 1, npv = (x) => `=NPV(${r},${x[1]}:${x[T]})`, F = 'Each machine has only its own cost. You buy one machine, not two.';
    return [e11('gap-added', 'D5', '=D1+D1-D2', 'You added the difference between the two machines to the NPV of machine A, but the difference is taken the wrong way round (A minus B). You do not need it: the firm buys the machine with the HIGHER NPV, so just take the higher number.', 'Use MAX of the two NPVs.'),
      ...lateSub(A), facRows(r, A, 'D1', `+${A[0]}`), facRows(r, B, 'D2', `+${B[0]}`), growCell(r, A, 'D1', `+${A[0]}`), growCell(r, B, 'D2', `+${B[0]}`),
      { alt: { R81: npv(A), R82: npv(B), R83: `=-${A[0]}`, R84: `=-${B[0]}`, D1: '=R81-R83', D2: '=R82-R84' }, names: { R81: 'Present value of the later cash flows of machine A', R82: 'Present value of the later cash flows of machine B', R83: 'Cost of one machine: the year 0 cash flow, made positive', R84: 'Cost of machine B: the year 0 cash flow, made positive' }, lib: [e11('cost-of-both', 'R83', { R83: `=-${A[0]}-${B[0]}`, R84: `=-${A[0]}-${B[0]}` }, 'You added the costs of both machines. The firm buys only one of them, so each NPV gets only the cost of its own machine.', F)] }];
  },
  'payback': (ex, d, ref) => {
    const r = d.at(/Required return/), c = yearCells(d), v = c.map((q) => +d.raw[q]), rr = parseFloat(d.raw[r]) / 100, out = [growCell(r, c, '', '', { N: (t) => `F${t + 2}` })];
    let s = v[0], y = 0; const run = [s]; for (let t = 1; t < v.length; t++) { s += v[t]; run.push(s); if (!y && s >= 0) y = t; }
    if (y > 1) out.push(e11('disc-mixed', 'J3', `=${y - 1}+(-D${y + 1})/F${y + 2}`, 'You mixed two kinds of money. The amount still missing comes from the NORMAL cash flows, but you divided it by a DISCOUNTED cash flow. Discounted cash flows are smaller, so more money is still missing, and the payback comes later.', 'Discount every cash flow first. Then add up the discounted ones until the cost is paid back, and use only discounted numbers in the division.'));
    return out;
  },
  'crossover': (ex, d) => {
    const n = d.rows, w = 'You left out the cost of year 0. NPV() only gives the value of the later cash flows.', q = 'You rounded the crossover rate. Click the cell with the rate, so that all its decimals are used.', F = 'NPV of the plan = its year 0 cash flow + NPV(crossover rate, year 1 to the last year).', X = 'Use IRR on the yearly differences (plan A minus plan B), from year 0 to the last year.';
    const df = Array.from({ length: n - 1 }, (_, i) => +d.raw[`B${i + 2}`] - +d.raw[`C${i + 2}`]), g = (x) => df.reduce((s, v, t) => s + v / (1 + x) ** t, 0); let lo = 0.0001, hi = 3; const s0 = Math.sign(g(lo)); for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Math.sign(g(m)) === s0) lo = m; else hi = m; }
    const rates = Math.sign(g(3)) === s0 && lo > 2.9 ? [] : [...new Set([2, 3, 4].map((k) => +lo.toFixed(k)))];
    return [...['B', 'C'].flatMap((p) => rates.map((x, k) => e11(`x-round-nocost-${p}${k}`, 'F3', `=NPV(${x},${p}3:${p}${n})`, two(w, q), F))), { sub: [X, `${X} If you have no column with these differences yet, make it first: one cell for each year.`] }];
  },
  'npv-operating': (ex, d) => {
    const S = d.at(/Resale value/), r = d.at(/Return on si/), n = d.at(/^Years/), I = d.at(/Equipment cost/), F = 'Annuity factor = (1 − 1 / (1 + rate)^years) / rate.', K = 'R91', f = (i, x, w) => e11(`af-${i}`, K, `=${x}`, w, F);
    return [{ alt: { [K]: `=(1-(1+${r})^-${n})/${r}`, R92: `=D1*${K}`, R93: `=${S}/(1+${r})^${n}`, D3: `=R92+R93-${I}` }, names: { [K]: 'Annuity factor: the value today of 1 krone every year', R92: 'Present value of the yearly cash flows: yearly cash flow times the annuity factor', R93: 'Present value of the resale value: divided by (1 + rate) to the power of the years' }, lib: [
      f('no-one', `(1+${r})^-${n}/${r}`, 'The "1 −" at the start is missing in this annuity factor. You take the discount factor of the last year off 1 first, and then divide by the rate.'), f('no-minus', `(1-(1+${r})^${n})/${r}`, 'The minus sign in the power is missing. The factor needs 1 / (1 + rate)^years, and that is the same as the power −years.'), f('single', `1/(1+${r})^${n}`, 'This is the discount factor for ONE payment at the end. The money comes every year, so you need the annuity factor.'), f('no-divide', `1-(1+${r})^-${n}`, 'You did not divide by the rate. That last step is missing in the annuity factor.'), f('years', n, 'You used the number of years, so the money of later years is not discounted.'), f('forever', `1/${r}`, 'This is the factor for money that comes for ever. Here it stops after some years.'), f('growth', `((1+${r})^${n}-1)/${r}`, 'This factor gives the value at the END of the last year. The NPV needs the value today.')] }];
  },
  'npv-capm': (ex, d) => {
    const b = d.at(/^Beta/), f = d.at(/^Risk-free/), prem = d.has(/premium/), M = prem ? d.at(/premium/) : d.at(/Expected market return/), F = prem ? 'Discount rate (CAPM) = risk-free rate + beta × market risk premium.' : 'Discount rate (CAPM) = risk-free rate + beta × (expected market return − risk-free rate).';
    const c = yearCells(d), T = c.length - 1, N = (t) => `N${90 + t}`, ys = Array.from({ length: T }, (_, i) => i + 1), P = prem ? M : `(${M}-${f})`, E = (g) => Object.fromEntries(ys.map((t) => [N(t), `=${c[t]}/(1+${g})^${t}`]));
    const own = [e11('beta-on-rf', 'D1', `=${b}*${f}+${P}`, 'You multiplied beta by the risk-free rate. The safe rate has no risk, so beta does not belong to it. Beta must be multiplied by the market risk premium.', F),
      ...[['near', 'ROUND(D1,2)'], ['down', 'ROUND(D1-0.005,2)'], ['near3', 'ROUND(D1,3)']].map(([i, g]) => ({ alt: { ...E('D1'), D2: `=SUM(${N(1)}:${N(T)})+${c[0]}` }, names: Object.fromEntries(ys.map((t) => [N(t), `Present value of the year ${t} cash flow: divided by (1 + discount rate) to the power of ${t}`])), lib: [e11(`pv-rounded-${i}`, N(1), E(g), 'You used a rounded discount rate here, not the exact one from your own cell. A small difference in the rate moves the NPV.', 'Click the cell with the discount rate instead of typing the rate.')] })),
      ...lateSub(c), facRows('D1', c, 'D2', `+${c[0]}`), growCell('D1', c, 'D2', `+${c[0]}`)];
    if (prem) return [e11('capm-no-rf', 'D1', `=${b}*${M}`, 'You left out the risk-free rate. Beta times the premium is only the EXTRA return for the risk. The owners want the safe return too.', F), ...own];
    return [...own,
      e11('all-added', 'D1', `=${f}+${b}+${M}`, two('You added beta. Beta is not a percent: it says how strongly the investment moves with the market, so you multiply by it.', 'You used the whole market return. The risk-free rate must be taken off it first.'), F), e11('beta-on-sum', 'D1', `=(${f}+${M})*${b}`, two('You added the risk-free rate to the market return. It must be taken off, because beta belongs only to the EXTRA return of the market.', 'You multiplied the risk-free rate by beta too. The safe rate is added by itself.'), F),
      e11('beta-times-market', 'D1', `=${b}*${M}`, 'You multiplied beta by the whole market return. A part of the market return is the safe rate, and beta has nothing to do with that part. Beta only belongs to the EXTRA return of the market: market return minus risk-free rate. The risk-free rate is then added.', F),
      e11('market-plus-rf', 'D1', `=${f}+${b}*${M}`, 'You multiplied beta by the whole market return. The risk-free rate is then counted twice: once by itself and once inside the market return. Beta belongs to the difference: market return minus risk-free rate.', F),
      e11('premium-only', 'D1', `=${b}*(${M}-${f})`, 'You left out the risk-free rate. Beta times (market return − risk-free rate) is only the EXTRA return for the risk. The owners want the safe return too.', F),
    ];
  },
  'pi': (ex, d) => {
    const r = d.at(/Required return/), c = yearCells(d), T = c.length - 1, rg = `${c[1]}:${c[T]}`, F = 'Profitability index = present value of the future cash flows / cost.', S = `SUM(${rg})`;
    return [
      e11('pi-npv-by-cost', 'D3', '=(D1-D2)/D2', 'You divided the NPV by the cost. The cost is then already taken off, so your number is exactly 1 too low. The index uses the present value BEFORE the cost is taken off.', F),
      e11('pi-sum-cost', 'D3', `=${S}/D2`, 'You used the plain sum of the cash flows. Money that comes later is worth less today, so the index uses the PRESENT value of the cash flows.', F),
      e11('pi-turned', 'D3', '=D2/D1', 'The fraction is upside down. The index says how much value you get for each krone invested, so the cost stands below the line.', F),
      e11('pi-minus-one', 'D3', '=D1/D2-1', 'You subtracted 1. Then you have the NPV for each krone invested. The index itself keeps the 1: it is the present value divided by the cost.', F),
      e11('pi-cost-in', 'D3', '=(D1+D2)/D2', 'You added the cost to the present value. The index only compares the two: present value divided by cost.', F),
      ...lateSub(c), facRows(r, c, 'D1', ''), growCell(r, c, 'D1', ''),
      { sub: ['Your NPV is discounted one year too much. This happens when year 0 stands inside the NPV range: NPV thinks that its first number comes after one year. But the cost of year 0 is paid today and must not be discounted.', 'Your NPV is discounted one year too much. If your formula ends with a division by (1 + rate), take this division out: the present value and the cost are both values of today already. If year 0 stands inside your NPV range, take it out of the range: NPV thinks that its first number comes after one year, but the cost is paid today.'] },
      e11('npv-added', 'D4', '=D1+D2', 'You added the cost. The cost is money that goes OUT, so it is taken off the present value.', 'NPV = present value of the future cash flows − cost.'),
      e11('npv-sum-cost', 'D4', `=${S}-D2`, 'You used the plain sum of the cash flows minus the cost. The NPV uses the PRESENT value of the cash flows.', 'NPV = present value of the future cash flows − cost.'),
      e11('npv-cost-back', 'D4', `=D1-D2/(1+${r})`, 'You discounted the cost. It is paid today, so it already is a value of today.', 'NPV = present value of the future cash flows − cost.'),
    ];
  },
};
export default last(NINE_IN(NINE, LAST), ELEVEN);
