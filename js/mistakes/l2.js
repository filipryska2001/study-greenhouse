// Typical mistakes for lecture 2 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l2.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { last, e11, two } from './last.js';
import { SheetModel } from '../sheet.js';
const LIB = {
  'growing': function lib(ex, d, ref) {
    const g = d.at(/increase/), r = d.at(/Discount rate/);
    if (!d.has(/Contract years/)) {
      // growing perpetuity: D1 = next year's rent, D2 = D1/(r-g)
      const C0 = d.at(/just paid/);
      return [
        { id: 'increase-only', step: 'D1', wrong: `=${C0}*${g}`,
          why: 'This is only the amount by which the rent goes up, not the whole rent of next year. The 1 in (1 + increase) keeps the rent itself.',
          fix: 'Use rent just paid * (1 + yearly increase).' },
        { id: 'not-grown', step: 'D2', wrong: `=${C0}/(${r}-${g})`,
          why: 'You put the rent just paid into the formula. That payment has already been received; the growing perpetuity formula needs the NEXT payment, one year from now.',
          fix: 'First grow the rent one year (times 1 + increase), then divide by (discount rate − increase).' },
        { id: 'plus-growth', step: 'D2', wrong: `=D1/(${r}+${g})`,
          why: 'You added the growth to the discount rate. Growth makes the payments bigger, so it makes the value higher: the formula divides by the discount rate MINUS the growth.',
          fix: 'Divide next year\'s rent by (discount rate − yearly increase).' },
        { id: 'no-growth-perpetuity', step: 'D2', wrong: `=D1/${r}`,
          why: 'You used the plain perpetuity (payment / rate), which assumes the rent stays the same for ever. Here the rent keeps rising, so the growth must be taken off the rate.',
          fix: 'Divide next year\'s rent by (discount rate − yearly increase).' },
        { id: 'added-paid-rent', step: 'D2', wrong: `=${C0}+D1/(${r}-${g})`,
          why: 'Your value counts one payment too much. Either you added the rent that was just paid (it is already received, so it is not part of the value today), or you grew the rent with the discount rate instead of the rent increase, which gives exactly the same number.',
          fix: 'Grow the rent just paid with the yearly increase, and use only next year\'s rent / (discount rate − increase).' },
        { id: 'one-growth-year-too-many', step: 'D2', wrong: `=D1*(1+${g})/(${r}-${g})`,
          why: 'Your value has one year of growth too many. This happens if you grew the rent twice (the first future payment comes in one year, so it grows only once), or if you divided by a "real" rate ((1+r)/(1+g) − 1) instead of (r − g): that gives the same extra year of growth.',
          fix: 'Grow the rent just paid once, then divide by (discount rate − yearly increase).' },
        { id: 'growth-subtracted-after', step: 'D2', wrong: `=D1/${r}-${g}`,
          why: 'You divided by the whole discount rate, so the growth does not make your value bigger. The growth must be taken off the discount rate first, in brackets, and then you divide.',
          fix: 'Write next year\'s rent/(discount rate − increase) with brackets.' },
        { id: 'extra-discount', step: 'D2', wrong: `=D1/(${r}-${g})/(1+${r})`,
          why: 'You discounted one year too many. Next year\'s payment divided by (rate − growth) is already the value TODAY.',
          fix: 'Leave out the extra division by (1 + discount rate).' },
        { id: 'one-payment-only', step: 'D2', wrong: `=D1/(1+${r})`,
          why: 'You valued only next year\'s rent. The lease pays every year for ever, and the growing perpetuity formula adds up all those payments.',
          fix: 'Divide next year\'s rent by (discount rate − yearly increase).' },
        { id: 'flat-annuity', step: 'D2', wrong: `=PV(${r},100,-${C0})`,
          why: 'You used a flat annuity with the same rent every year and a fixed end. The rent rises every year and runs for ever, which is a growing perpetuity.',
          fix: 'Use next year\'s rent / (discount rate − yearly increase).' },
        { id: 'not-grown-plus-growth', step: 'D2', wrong: `=${C0}/(${r}+${g})`,
          why: 'Two slips: you used the rent just paid instead of next year\'s rent, and you added the growth to the discount rate instead of subtracting it.',
          fix: 'Grow the rent one year, then divide by (discount rate − increase).' },
        { id: 'not-grown-extra-discount', step: 'D2', wrong: `=${C0}/(${r}-${g})/(1+${r})`,
          why: 'You moved the rent the wrong way in time: either you discounted the rent just paid one year instead of growing it, or you used the rent just paid and then discounted the whole value one extra year. Payment / (rate − growth) is already today\'s value, and it needs NEXT year\'s rent.',
          fix: 'Grow the rent just paid once (times 1 + increase), divide by (discount rate − increase), and do not discount again.' },
        { id: 'grow-no-brackets', step: 'D2', wrong: `=${C0}*1+${g}/(${r}-${g})`,
          why: 'Your number is still the old rent: the increase is not in it. The rent must be multiplied by the whole (1 + increase), with brackets.',
          fix: 'Write rent*(1+increase)/(discount rate − increase), with both brackets.' },
      ];
    }
    // growing annuity: D1 = first payment, D2 = D1/(r-g), D3 = ((1+g)/(1+r))^n, D4 = D2*(1-D3)
    const n = d.at(/Contract years/);
    return [
      { id: 'flat-annuity', step: 'D4', wrong: `=PV(${r},${n},-D1)`,
        why: 'You valued the payments as if they stay the same every year. The payment rises each year, so you need the growing annuity formula, which gives a higher value.',
        fix: 'Use first payment/(r − g) × (1 − ((1+g)/(1+r))^years).' },
      { id: 'flat-annuity-grown-pay', step: 'D4', wrong: `=PV(${r},${n},-D1*(1+${g}))`,
        why: 'You grew the first payment once and then kept it flat. The payment keeps rising every year, so a flat annuity cannot value it.',
        fix: 'Use the growing annuity formula with the first payment as it is.' },
      { id: 'flat-annuity-last-pay', step: 'D4', wrong: `=PV(${r},${n},-D1*(1+${g})^(${n}-1))`,
        why: 'You assumed every year pays as much as the last year. Early payments are smaller, so this value is too high; a flat annuity does not fit rising payments.',
        fix: 'Use the growing annuity formula with the first payment.' },
      { id: 'perpetuity-no-end', step: 'D4', wrong: '=D2',
        why: 'This is the growing perpetuity: payments for ever. The contract stops after a fixed number of years, so you must take off the part after the end, which is the (1 − ratio) bracket.',
        fix: 'Multiply the perpetuity value by (1 − ((1+g)/(1+r))^years).' },
      { id: 'plain-perpetuity', step: 'D4', wrong: `=D1/${r}`,
        why: 'Payment / rate is the value of the same payment for ever. Here the payment grows and stops after a fixed number of years, so neither fits.',
        fix: 'Use first payment/(r − g) × (1 − ((1+g)/(1+r))^years).' },
      { id: 'perpetuity-extra-discount', step: 'D4', wrong: '=D2/(1+' + r + ')',
        why: 'Two slips: you used the growing perpetuity (for ever) although the contract ends, and you discounted one extra year although payment / (r − g) is already today\'s value.',
        fix: 'Multiply payment/(r − g) by (1 − ((1+g)/(1+r))^years), with no extra discounting.' },
      { id: 'future-value', step: 'D4', wrong: `=D1*((1+${g})^${n}-1)/${g}`,
        why: 'You added the payments up going forward in time, using the growth rate like an interest rate. The question asks what the contract is worth TODAY, so the payments must be discounted with the discount rate.',
        fix: 'Use the present value formula: first payment/(r − g) × (1 − ((1+g)/(1+r))^years).' },
      { id: 'r-plus-g', step: 'D4', wrong: `=D1/(${r}+${g})*(1-D3)`,
        why: 'You added the growth to the discount rate. The formula divides by the discount rate MINUS the growth, because growth makes the payments bigger.',
        fix: 'Use (discount rate − increase) in the first part.' },
      { id: 'g-not-subtracted', step: 'D4', wrong: `=D1/${r}*(1-D3)`,
        why: 'You divided by the discount rate only. In the growing annuity formula the first part is first payment / (discount rate − growth).',
        fix: 'Divide the first payment by (discount rate − increase).' },
      { id: 'ratio-no-power', step: 'D4', wrong: `=D2*(1-(1+${g})/(1+${r}))`,
        why: 'You did not raise the ratio (1+g)/(1+r) to the number of years. The power is what makes the contract stop after that many years.',
        fix: 'Write (1 − ((1+g)/(1+r))^years).' },
      { id: 'power-on-bottom', step: 'D4', wrong: `=D2*(1-(1+${g})/(1+${r})^${n})`,
        why: 'Only (1 + discount rate) was raised to the power. The whole ratio (1+g)/(1+r) must be in brackets and raised to the number of years.',
        fix: 'Put brackets around the ratio: ((1+g)/(1+r))^years.' },
      { id: 'one-minus-power', step: 'D4', wrong: `=D2*(1-(1+${g})/(1+${r}))^${n}`,
        why: 'The power was put on the whole (1 − ratio). Only the ratio itself is raised to the number of years, and then it is taken from 1.',
        fix: 'Write 1 − ((1+g)/(1+r))^years.' },
      { id: 'ratio-inverted', step: 'D4', wrong: `=D2*(1-((1+${r})/(1+${g}))^${n})`,
        why: 'You turned the ratio upside down. It must be (1 + growth) divided by (1 + discount rate), so that it is smaller than 1.',
        fix: 'Use ((1+g)/(1+r))^years.' },
      { id: 'one-year-less', step: 'D4', wrong: `=D2*(1-((1+${g})/(1+${r}))^(${n}-1))`,
        why: 'The payment of the last year is missing. A payment comes at the end of every contract year, also of the last one, so all of them must be counted.',
        fix: 'Use the contract years as they are in the power.' },
      { id: 'missing-one-minus', step: 'D4', wrong: '=D2*D3',
        why: 'You left out the "1 −". The ratio part is the value of the payments AFTER the contract ends; it must be taken away from 1.',
        fix: 'Multiply by (1 − the ratio), not by the ratio.' },
      { id: 'bracket-missing', step: 'D4', wrong: '=D2-D3',
        why: 'Your number is still the value of payments that go on for ever: the years after the end are not taken off. The perpetuity value must be multiplied by the whole bracket.',
        fix: 'Write perpetuity value * (1 − ratio).' },
      { id: 'divided-not-times', step: 'D4', wrong: '=D2/(1-D3)',
        why: 'You divided by (1 − ratio) where the formula multiplies. The bracket is the share of the perpetuity that falls inside the contract years.',
        fix: 'Multiply by (1 − ratio).' },
      { id: 'ratio-no-brackets', step: 'D4', wrong: `=D2*(1-(1+${g}+${r})^${n})`,
        why: 'The brackets around 1 + rate are missing in the ratio, so Excel divides only the rate by 1. Each of (1+g) and (1+r) needs its own brackets.',
        fix: 'Write ((1+g)/(1+r))^years.' },
      { id: 'first-payment-grown', step: 'D4', wrong: `=D2*(1+${g})*(1-D3)`,
        why: 'You grew the money by one extra year, either the first payment before the formula or the finished value after it. The payment at the end of the first year is already the first future payment, and the formula already gives the value today.',
        fix: 'Use the first-year payment as it is and do not multiply the result by (1 + increase).' },
      { id: 'extra-discount', step: 'D4', wrong: '=D2*(1-D3)/(1+' + r + ')',
        why: 'You discounted one year too many. The growing annuity formula already gives today\'s value when the first payment comes in one year.',
        fix: 'Leave out the extra division by (1 + discount rate).' },
      { id: 'payment-left-out', step: 'D4', wrong: `=(1-D3)/(${r}-${g})`,
        why: 'You worked out the annuity factor but never multiplied it by the first payment, so the answer is not in money.',
        fix: 'Multiply by the first-year payment.' },
      { id: 'negative-value', step: 'D4', wrong: '=-D2*(1-D3)',
        why: 'You put a minus sign in front of the formula. The contract brings money in, so its value today is positive.',
        fix: 'Remove the minus sign.' },
    ];
  },
  'perpetuity': function lib(ex, d, ref) {
    const P = d.at(/Yearly payout/), r = d.at(/Return on the fund/), t = d.at(/First payout in year/);
    return [
      { id: 'pct-as-number', step: 'D1', wrong: `=${P}/(${r}*100)`,
        why: 'You typed the return as a whole number (like 10 instead of 10%). Excel then divides by a number a hundred times too big, so the value is far too small.',
        fix: 'Use the return as a percent: point to the return cell or type it with the % sign.' },
      { id: 'negative-payout', step: 'D1', wrong: `=-${P}/${r}`,
        why: 'You put a minus sign in front of the payout. The value of the fund is an amount of money you need, so it is positive here.',
        fix: 'Remove the minus sign: yearly payout / return.' },
      { id: 'one-plus-rate', step: 'D1', wrong: `=${P}/(1+${r})`,
        why: 'You divided the payout by (1 + return). That only moves ONE payment back one year. A payout that goes on for ever is worth payout / return (the perpetuity formula).',
        fix: 'Divide the yearly payout by the return alone, without the 1 +.' },
      { id: 'payment-taken-off', step: 'D1', wrong: `=${P}/${r}-${P}`,
        why: 'You took one payout away from payout / return. Nothing has been paid yet, so all payouts belong in the value.',
        fix: 'Use yearly payout / return as it is.' },
      { id: 'times-years', step: 'D2', wrong: `=${P}*(${t}-1)/${r}`,
        why: 'You multiplied the payout by the years of waiting and did not move the value back to today. The waiting does not make the payout bigger; it makes the value today smaller, because the money comes later.',
        fix: 'Use payout / return, then divide by (1 + return) once for each year of waiting.' },
      { id: 'year-too-many', step: 'D2', wrong: `=D1/(1+${r})^${t}`,
        why: 'You discounted one year too many. Payout / return gives the value ONE YEAR BEFORE the first payout, so it only needs to come back (first payout year − 1) years, not the full number. (Discounting the single payout back the full years first and then dividing by the return gives the same too-small number.)',
        fix: 'Move payout / return back to today by dividing it by (1 + return) once for each year of (first payout year − 1).' },
      { id: 'year-too-few', step: 'D2', wrong: `=D1/(1+${r})^(${t}-2)`,
        why: 'Your value is one year of interest too high. Either you discounted one year too few, or you counted one payout twice (adding a payout, or growing it a year, before or after discounting). Payout / return sits one year before the first payout and already holds every payout.',
        fix: 'Divide payout / return by (1 + return)^(first payout year − 1), and add nothing on top.' },
      { id: 'one-year-only', step: 'D2', wrong: `=D1/(1+${r})`,
        why: 'You discounted only one year. The value from payout / return is one year before the first payout, which is several years from now, so it must come back once for each of those years.',
        fix: 'Use the power (first payout year − 1).' },
      { id: 'simple-discount', step: 'D2', wrong: `=D1/(1+${r}*(${t}-1))`,
        why: 'You used simple interest: (1 + return × years). Money in the fund earns interest on interest, so discounting must be compound: (1 + return) to the power of the years.',
        fix: 'Divide by (1 + return)^(first payout year − 1).' },
      { id: 'simple-full-years', step: 'D2', wrong: `=D1/(1+${r}*${t})`,
        why: 'Two slips: you used simple interest (1 + return × years) instead of compound interest, and you used the full number of years. It should be (1 + return) to the power of (first payout year − 1), because payout / return is already one year before the first payout.',
        fix: 'Divide by (1 + return)^(first payout year − 1).' },
      { id: 'grew-forward', step: 'D2', wrong: `=D1*(1+${r})^(${t}-1)`,
        why: 'You multiplied by (1 + return)^years, which moves money into the future. To get the value TODAY of money that comes later you must divide.',
        fix: 'Divide by (1 + return)^(first payout year − 1) instead of multiplying.' },
      { id: 'minus-one-outside', step: 'D2', wrong: `=D1/(1+${r})^${t}-1`,
        why: 'You went back the full number of years, so one year too many. Payout / return is the value ONE YEAR BEFORE the first payout. So the power must be the first payout year minus 1, with brackets around it.',
        fix: 'Write ^(first payout year − 1), with brackets.' },
      { id: 'power-on-rate-only', step: 'D2', wrong: `=D1/(1+${r}^(${t}-1))`,
        why: 'The brackets around (1 + return) are missing, so only the return is raised to the power, which gives almost nothing. The whole (1 + return) must be raised to the power.',
        fix: 'Write (1+return)^(year − 1).' },
      { id: 'power-on-whole', step: 'D2', wrong: `=(D1/(1+${r}))^(${t}-1)`,
        why: 'Your brackets put the power on the whole value, so the money amount itself is raised to a power. Only (1 + return) should get the power.',
        fix: 'Raise only (1 + return) to the power of (year − 1), and then divide payout / return by it.' },
      { id: 'monthly-rate', step: 'D2', wrong: `=D1/(1+${r}/12)^(12*(${t}-1))`,
        why: 'You treated the return as if it were paid monthly (return / 12 each month, or the effective rate from that). The return here is already a yearly rate earned once a year, so you discount with it year by year.',
        fix: 'Divide by (1 + return)^(first payout year − 1), with no 12.' },
      { id: 'annuity-full-years', step: 'D2', wrong: `=PV(${r},${t},-${P})`,
        why: 'PV(rate, years, payout) values only a fixed number of payouts that start one year from now. Here the payouts start later and go on for ever, so you need payout / return, moved back to today.',
        fix: 'Use payout / return, then divide by (1 + return)^(first payout year − 1).' },
      { id: 'annuity-wait-years', step: 'D2', wrong: `=PV(${r},${t}-1,-${P})`,
        why: 'Your number is the value today of payouts in the WAITING years, the payouts that are not made. The fund pays nothing in those years. What you need is the rest: all the payouts for ever, minus these.',
        fix: 'Use payout / return, then divide by (1 + return)^(first payout year − 1).' },
      { id: 'annuity-due-wait', step: 'D2', wrong: `=PV(${r},${t}-1,-${P},0,1)`,
        why: 'You valued a fixed number of payouts starting today (type 1). Nothing is paid today or in the waiting years; the payouts start later and go on for ever.',
        fix: 'Use payout / return, then divide by (1 + return)^(first payout year − 1).' },
      { id: 'single-payout', step: 'D2', wrong: `=${P}/(1+${r})^(${t}-1)`,
        why: 'You moved one payout back to today and forgot that it is paid every year for ever. The perpetuity formula payout / return adds up all the payouts.',
        fix: 'First work out payout / return, then move that back to today.' },
      { id: 'payout-times-years', step: 'D2', wrong: `=${P}*${t}`,
        why: 'You multiplied the payout by the years. That ignores the interest the fund earns and that the payouts go on for ever.',
        fix: 'Use payout / return, then divide by (1 + return)^(first payout year − 1).' },
      { id: 'total-discounted', step: 'D2', wrong: `=${P}*${t}/(1+${r})^${t}`,
        why: 'You treated it as a fixed number of payouts added up and moved back in one go. The payouts go on for ever, each at a different time, which the perpetuity formula payout / return takes care of.',
        fix: 'Use payout / return, then divide by (1 + return)^(first payout year − 1).' },
    ];
  },
  'loan-pmt': function lib(ex, d, ref) {
    const L = d.at(/Amount borrowed/), r = d.at(/rate/), Y = d.at(/Years/), n = d.at(/per year/);
    return [
      // D1 monthly rate
      { id: 'yearly-rate-kept', step: 'D1', wrong: `=${r}`,
        why: 'You used the yearly rate as the rate for each payment. The loan is paid every month, so PMT needs the rate for ONE month.',
        fix: 'Divide the quoted yearly rate by the number of instalments per year.' },
      { id: 'rate-by-years', step: 'D1', wrong: `=${r}/${Y}`,
        why: 'You divided the yearly rate by the number of years. To get the rate for one month you divide by the number of payments in ONE year, not by the length of the loan.',
        fix: 'Divide the quoted yearly rate by the instalments per year.' },
      { id: 'rate-divided-twice', step: 'D1', wrong: `=${r}/${n}/${n}`,
        why: 'You divided the yearly rate by the instalments per year twice. Once is enough to get the monthly rate.',
        fix: 'Divide the quoted yearly rate by the instalments per year only once.' },
      { id: 'effect-then-divide', step: 'D1', wrong: `=EFFECT(${r},${n})/${n}`,
        why: 'You first turned the quoted rate into an effective yearly rate and then divided by the instalments per year. A rate "compounded monthly" already means: quoted rate / 12 is the true monthly rate, so EFFECT is not needed here.',
        fix: 'Use the quoted yearly rate divided by the instalments per year.' },
      { id: 'root-of-quoted', step: 'D1', wrong: `=(1+${r})^(1/${n})-1`,
        why: 'You took the monthly root of (1 + quoted rate). That would be right if the quoted rate were already an effective yearly rate. Here the bank quotes a rate compounded monthly, so the monthly rate is simply the quoted rate / 12.',
        fix: 'Divide the quoted yearly rate by the instalments per year.' },
      // D2 number of payments
      { id: 'years-as-periods', step: 'D2', wrong: `=${Y}`,
        why: 'You used the number of years as the number of payments. The loan is paid every month, so the number of payments is years times instalments per year.',
        fix: 'Multiply the years by the instalments per year.' },
      { id: 'one-payment-extra', step: 'D2', wrong: `=${Y}*${n}+1`,
        why: 'You added one payment too many. The first instalment is one month from now and the last one at the end of the loan, so there are exactly years × instalments per year payments.',
        fix: 'Use years × instalments per year, with no + 1.' },
      { id: 'years-plus-per-year', step: 'D2', wrong: `=${Y}+${n}`,
        why: 'You added the years and the instalments per year. The number of payments is the years TIMES the instalments in each year.',
        fix: 'Multiply the years by the instalments per year.' },
      // D3 payment
      { id: 'positive-loan', step: 'D3', wrong: `=PMT(D1,D2,${L})`,
        why: 'You gave PMT the loan as a positive number, so it shows the payment as a negative number (money going out). The question asks how much each instalment is, a positive amount.',
        fix: 'Put a minus in front of the loan inside PMT: PMT(monthly rate, number of payments, −loan).' },
      { id: 'pmt-years', step: 'D3', wrong: `=PMT(D1,${Y},-${L})`,
        why: 'You put the number of years into PMT instead of the number of monthly payments. With a monthly rate, PMT must count months.',
        fix: 'Use the number of payments (years × instalments per year) in PMT.' },
      { id: 'yearly-pmt-times-12', step: 'D3', wrong: `=PMT(${r},${Y},-${L})*${n}`, over: { D1: `=${r}`, D2: `=${Y}`, D3: `=PMT(D1,D2,-${L})*${n}` },
        why: 'You worked with years (yearly rate, number of years) and then multiplied the payment by 12. A yearly payment times 12 is not a monthly payment; the loan is paid monthly, so the rate and the count must be monthly from the start.',
        fix: 'Use PMT(yearly rate / 12, years × 12, −loan) and do not multiply the result.' },
      { id: 'interest-only', step: 'D3', wrong: `=${L}*D1`,
        why: 'Your payment is only the interest of one month on the whole loan, so the loan itself is never paid back. (Running PMT with the yearly rate and then dividing by 12 can give almost the same number on a long loan, and is wrong for the same reason: the rate inside PMT must be the monthly rate.) An instalment must pay the interest AND a part of the loan.',
        fix: 'Use PMT(monthly rate, number of payments, −loan), with the monthly rate inside PMT and no division afterwards.' },
      { id: 'yearly-rate-then-divide', step: 'D3', wrong: `=PMT(${r},D2,-${L})/${n}`,
        why: 'You ran PMT with the yearly rate for every month and then divided the payment by 12. Dividing afterwards does not fix the rate: PMT already used far too much interest each month.',
        fix: 'Put the monthly rate (yearly rate / 12) inside PMT and do not divide the result.' },
      { id: 'swapped-args', step: 'D3', wrong: `=PMT(D2,D1,-${L})`,
        why: 'You swapped the rate and the number of payments in PMT. The order is PMT(rate, number of payments, loan).',
        fix: 'Write PMT(monthly rate, number of payments, −loan).' },
      { id: 'start-of-month', step: 'D3', wrong: `=PMT(D1,D2,-${L},0,1)`,
        why: 'Your payment is one month of interest too small. This happens with type 1 in PMT (paying at the START of each month), or when you divide the payment by (1 + monthly rate) once more. The first instalment is one month from now, at the END of the month.',
        fix: 'Use PMT(monthly rate, number of payments, −loan) with no type 1 and no extra division.' },
      { id: 'extra-month-interest', step: 'D3', wrong: `=PMT(D1,D2,-${L})*(1+D1)`,
        why: 'You multiplied the payment by (1 + monthly rate). PMT already includes all the interest, so this adds one month of interest too much.',
        fix: 'Use the PMT result as it is.' },
      { id: 'no-interest', step: 'D3', wrong: `=${L}/D2`,
        why: 'You split the loan into equal parts and left out the interest. The bank charges interest every month, so each payment must be bigger; PMT works this out.',
        fix: 'Use PMT(monthly rate, number of payments, −loan).' },
      { id: 'simple-interest-total', step: 'D3', wrong: `=(${L}+${L}*${r}*${Y})/D2`,
        why: 'You added simple interest on the full loan for all the years and split it into equal parts. But you pay the loan down every month, so interest is charged on less and less money, and interest is compounded monthly. PMT handles this.',
        fix: 'Use PMT(monthly rate, number of payments, −loan).' },
      { id: 'grown-loan-split', step: 'D3', wrong: `=${L}*(1+D1)^D2/D2`,
        why: 'You grew the whole loan to the end and split it into equal parts. That charges interest on the full loan all the time, but each payment pays back part of the loan, so the interest falls. Also a payment made early is worth more than one made late.',
        fix: 'Use PMT(monthly rate, number of payments, −loan).' },
      { id: 'manual-no-brackets', step: 'D3', wrong: `=${L}*D1/1-1/(1+D1)^D2`,
        why: 'The brackets in the payment formula are missing, so Excel divides only by 1 and then takes a tiny number away. The whole (1 − 1/(1+rate)^n) must be below the division line.',
        fix: 'Write loan*rate/(1-1/(1+rate)^n), or simply use PMT.' },
      { id: 'manual-lost-minus', step: 'D3', wrong: `=${L}*D1/(1-(1+D1)^D2)`,
        why: 'The power in your payment formula has lost its minus sign, so you get a negative payment of the wrong size. It must be (1 + rate) to the power MINUS the number of payments, which is the same as 1/(1+rate)^n.',
        fix: 'Write loan*rate/(1-(1+rate)^-n), or simply use PMT.' },
      // D4 total interest
      { id: 'total-paid-not-interest', step: 'D4', wrong: '=D3*D2',
        why: 'This is everything you pay back, including the loan itself. The interest is only the part above the amount borrowed.',
        fix: 'Take the amount borrowed away: payment × number of payments − loan.' },
      { id: 'times-years', step: 'D4', wrong: `=D3*${Y}-${L}`,
        why: 'You multiplied the monthly payment by the number of years. The payment is made every month, so multiply by the number of payments.',
        fix: 'Use payment × number of payments − loan.' },
      { id: 'times-per-year', step: 'D4', wrong: `=D3*${n}-${L}`,
        why: 'You multiplied the payment by the instalments in ONE year. Over the whole loan there are years × instalments per year payments.',
        fix: 'Use payment × number of payments − loan.' },
      { id: 'loan-over-12', step: 'D4', wrong: `=D3*D2-${L}/${n}`,
        why: 'You took away only a twelfth of the loan. All the payments together pay back the WHOLE amount borrowed, so the whole loan must be taken away.',
        fix: 'Use payment × number of payments − loan.' },
      { id: 'took-rate-times-loan', step: 'D4', wrong: `=D3*D2-${L}*${r}`,
        why: 'You took away one year of interest instead of the loan. The interest is what you pay above the amount borrowed, so take away the amount borrowed itself.',
        fix: 'Use payment × number of payments − loan.' },
      { id: 'took-loan-plus-interest', step: 'D4', wrong: `=D3*D2-${L}*(1+${r})`,
        why: 'You took away the loan plus one year of interest. That year of interest is part of what you pay in interest, so it must stay in. Take away only the amount borrowed.',
        fix: 'Use payment × number of payments − loan.' },
      { id: 'took-month-interest-too', step: 'D4', wrong: `=D3*D2-${L}-${L}*D1`,
        why: 'You also took away the first month\'s interest. That interest is paid too, so it belongs in the total interest. Take away only the amount borrowed.',
        fix: 'Use payment × number of payments − loan.' },
      { id: 'subtract-before-times', step: 'D4', wrong: `=(D3-${L})*D2`,
        why: 'You took the loan away from ONE payment and then multiplied. First add up all the payments, then take the loan away once.',
        fix: 'Write payment × number of payments − loan (no brackets around payment − loan).' },
      { id: 'simple-interest', step: 'D4', wrong: `=${L}*${r}*${Y}`,
        why: 'This is simple interest on the full loan for all the years. But you pay part of the loan back every month, so you pay interest on less and less money.',
        fix: 'Add up all the payments and take away the loan: payment × number of payments − loan.' },
    ];
  },
  'changing-rate': function lib(ex, d, ref) {
    const R = d.at(/Monthly rent/), r1 = d.at(/rate, first/), y1 = d.at(/Years, first/), r2 = d.at(/rate, second/), y2 = d.at(/Years, second/);
    return [
      // counts and rates
      { id: 'years-not-months-1', step: 'D1', wrong: `=${y1}`,
        why: 'You used the years of the first period as the number of payments. The rent is paid every month, so the count is years × 12. This count is also used to move block 2 back to today, so both go wrong.',
        fix: 'Multiply the years of the first period by 12.' },
      { id: 'months-times-12-twice', step: 'D1', wrong: `=${y1}*12*12`,
        why: 'You multiplied by 12 twice. Years × 12 already gives the number of months.',
        fix: 'Multiply the years of the first period by 12 only once.' },
      { id: 'yearly-rate-1', step: 'D2', wrong: `=${r1}`,
        why: 'You used the yearly rate as the monthly rate. The rent is paid monthly and the rate is compounded monthly, so each month uses the yearly rate / 12.',
        fix: 'Divide the first yearly rate by 12.' },
      { id: 'years-not-months-2', step: 'D3', wrong: `=${y2}`,
        why: 'You used the years of the second period as the number of payments. The rent is paid every month, so the count is years × 12.',
        fix: 'Multiply the years of the second period by 12.' },
      { id: 'yearly-rate-2', step: 'D4', wrong: `=${r2}`,
        why: 'You used the second yearly rate as a monthly rate. Each month uses the yearly rate / 12.',
        fix: 'Divide the second yearly rate by 12.' },
      // block 1
      { id: 'block1-yearly-rate', step: 'D5', wrong: `=PV(${r1},D1,-${R})`,
        why: 'Block 1 is valued with the yearly rate as if it were charged every month. The payments are monthly, so PV needs the monthly rate: the yearly rate / 12.',
        fix: 'Use PV(first yearly rate / 12, months of the first period, −rent).' },
      { id: 'block1-rent-times-12', step: 'D5', wrong: `=PV(D2,D1,-${R}*12)`,
        why: 'You multiplied the rent by 12. The rent given is already the MONTHLY payment, and PV counts months, so it goes in as it is.',
        fix: 'Use the monthly rent as it is in PV.' },
      { id: 'block1-start-of-month', step: 'D5', wrong: `=PV(D2,D1,-${R},0,1)`,
        why: 'You used type 1 in PV, which means paying at the START of each month. The rent is paid at the END of every month, so leave the type out.',
        fix: 'Use PV(monthly rate, months, −rent) without the type 1.' },
      { id: 'block2-yearly-rate', step: 'D6', wrong: `=PV(${r2},D3,-${R})`,
        why: 'Block 2 is valued with the second yearly rate as if it were charged every month. PV needs the monthly rate: the yearly rate / 12.',
        fix: 'Use PV(second yearly rate / 12, months of the second period, −rent).' },
      { id: 'block2-rent-over-12', step: 'D6', wrong: `=PV(D4,D3,-${R}/12)`,
        why: 'You divided the rent by 12. The rent is already the monthly payment, so it goes into PV as it is.',
        fix: 'Use the monthly rent as it is in PV.' },
      { id: 'block2-perpetuity', step: 'D6', wrong: `=${R}/D4`,
        why: 'You used rent / rate, which values a rent paid for ever. The lease ends, so block 2 is a fixed number of monthly payments, which PV values.',
        fix: 'Use PV(second monthly rate, months of the second period, −rent).' },
      { id: 'rates-swapped-block2', step: 'D6', wrong: `=PV(D2,D3,-${R})`,
        why: 'You valued the second period with the FIRST rate. The second, lower rate is used for the later years.',
        fix: 'Use the second monthly rate for block 2.' },
      // block 2 back to today
      { id: 'rates-swapped', step: 'D7', wrong: `=PV(D4,D1,0,-PV(D2,D3,-${R}))`, over: { D5: `=PV(D4,D1,-${R})`, D6: `=PV(D2,D3,-${R})`, D7: `=PV(D4,D1,0,-D6)` },
        why: 'You swapped the two rates: the second rate is used for the first years and the first rate for the later years. The first rate belongs to the first years, both for block 1 and for moving block 2 back through those years.',
        fix: 'Use the first monthly rate for block 1 and for discounting block 2, and the second monthly rate only inside block 2.' },
      { id: 'block2-first-period-count', step: 'D7', wrong: `=PV(D2,D1,0,-PV(D4,D1,-${R}))`, over: { D6: `=PV(D4,D1,-${R})`, D7: '=PV(D2,D1,0,-D6)' },
        why: 'Block 2 uses the number of payments of the FIRST period. Block 2 has its own count: the years of the second period × 12. (Moving it back to today over the first period is right.)',
        fix: 'Use the months of the second period inside the PV of block 2.' },
      { id: 'discount-second-rate', step: 'D7', wrong: `=PV(D4,D1,0,-D6)`,
        why: 'You moved block 2 back to today with the second rate. On the way back it passes through the FIRST period, and in those years money is discounted at the first rate.',
        fix: 'Discount block 2 with the first monthly rate over the months of the first period.' },
      { id: 'all-yearly-rates', step: 'D7', wrong: `=PV(${r1},D1,0,-PV(${r2},D3,-${R}))`, over: { D5: `=PV(${r1},D1,-${R})`, D6: `=PV(${r2},D3,-${R})`, D7: `=PV(${r1},D1,0,-D6)` },
        why: 'You used the yearly rates everywhere as if they were charged every month: in block 1, in block 2 and when moving block 2 back to today. All counts here are months, so every PV needs a monthly rate: the yearly rate / 12.',
        fix: 'Use first yearly rate / 12 for block 1 and for discounting block 2, and second yearly rate / 12 inside block 2.' },
      { id: 'discount-yearly-rate', step: 'D7', wrong: `=PV(${r1},D1,0,-D6)`,
        why: 'You discounted block 2 with the yearly rate for every month. Over a count of months you need the monthly rate: the first yearly rate / 12.',
        fix: 'Use PV(first yearly rate / 12, months of the first period, 0, −block 2).' },
      { id: 'discount-second-count', step: 'D7', wrong: `=PV(D2,D3,0,-D6)`,
        why: 'You discounted block 2 over the months of the SECOND period. Block 2 is valued at the start of the second period, so it must come back over the months of the FIRST period.',
        fix: 'Use the months of the first period when you discount block 2.' },
      { id: 'compounded-forward', step: 'D7', wrong: `=FV(D2,D1,0,-D6)`,
        why: 'You used FV, which moves money into the future. Block 2 is worth that amount at the start of the second period and must be moved BACK to today, which PV (or dividing by (1 + rate)^months) does.',
        fix: 'Use PV(first monthly rate, months of the first period, 0, −block 2).' },
      { id: 'discount-sign', step: 'D7', wrong: `=PV(D2,D1,0,D6)`,
        why: 'The minus sign in front of block 2 is missing, so PV gives a negative number and block 2 is taken away instead of added.',
        fix: 'Write PV(first monthly rate, months of the first period, 0, −block 2).' },
      { id: 'discount-extra-month', step: 'D7', wrong: `=PV(D2,D1,0,-D6)*(1+D2)`,
        why: 'You multiplied the discounted block 2 by (1 + monthly rate), which adds one month of interest. Block 2 is already worth today what PV gives.',
        fix: 'Use the PV result as it is.' },
      // total
      { id: 'sum-discounted-again', step: 'D8', wrong: '=PV(D2,D1,0,-(D5+D6))',
        why: 'You added both blocks and then discounted the total. Block 1 is already in today\'s money, so it was discounted twice. Only block 2 must be moved back.',
        fix: 'Discount only block 2, then add block 1.' },
      { id: 'block2-not-discounted', step: 'D8', wrong: '=D5+D6',
        why: 'You added block 2 as it is worth at the START of the second period. That money comes years later, so it must first be moved back to today before you add it to block 1.',
        fix: 'Discount block 2 over the first period with the first rate, then add it to block 1.' },
      { id: 'discounted-twice', step: 'D8', wrong: '=D5+PV(D2,D1,0,-D7)',
        why: 'Block 2 is discounted twice. After moving it back over the first period once it is already in today\'s money.',
        fix: 'Add block 1 and block 2 after one discounting.' },
      { id: 'extra-rent', step: 'D8', wrong: `=D5+D7+${R}`,
        why: 'You added one more rent on top. The first rent is paid at the end of the first month and is already in block 1; nothing is paid today.',
        fix: 'Add only block 1 and block 2 today.' },
      { id: 'blocks-multiplied', step: 'D8', wrong: '=D5*D6',
        why: 'You multiplied the two blocks. Values of money are added up, not multiplied, and block 2 must first be moved back to today.',
        fix: 'Add block 1 and block 2 after discounting block 2.' },
      { id: 'block2-all-months', step: 'D8', wrong: `=D5+PV(D2,D1,0,-PV(D4,D1+D3,-${R}))`, over: { D6: `=PV(D4,D1+D3,-${R})`, D7: '=PV(D2,D1,0,-D6)', D8: '=D5+D7' },
        why: 'Block 2 counts all the months of the lease. Block 2 holds only the payments of the second period; the first period is already in block 1.',
        fix: 'Use only the months of the second period inside the PV of block 2.' },
      { id: 'second-rate-all', step: 'D8', wrong: `=PV(D4,D1+D3,-${R})`,
        why: 'You used the second rate for the whole lease. The first years must be discounted at the first rate, so split the lease into two blocks.',
        fix: 'Value the first period with the first rate, the second period with the second rate, discount block 2 back with the first rate, and add.' },
      { id: 'first-rate-all', step: 'D8', wrong: `=PV(D2,D1+D3,-${R})`,
        why: 'You used the first rate for the whole lease. After the first years the rate changes, so the later payments must be valued with the second rate.',
        fix: 'Value the first period with the first rate, the second period with the second rate, discount block 2 back with the first rate, and add.' },
      { id: 'average-rate', step: 'D8', wrong: `=PV((${r1}+${r2})/2/12,D1+D3,-${R})`,
        why: 'You averaged the two rates. One average rate does not give the right value, because each rate applies to its own years and discounting is not a straight line.',
        fix: 'Value each period with its own rate in two blocks, discount block 2 back with the first rate, and add.' },
      { id: 'weighted-average-rate', step: 'D8', wrong: `=PV((${r1}*${y1}+${r2}*${y2})/(${y1}+${y2})/12,D1+D3,-${R})`,
        why: 'You used an average of the two rates weighted by the years. Even a weighted average is not right: each rate applies to its own years, and the later payments are discounted first with the second rate and then with the first.',
        fix: 'Value each period with its own rate in two blocks, discount block 2 back with the first rate, and add.' },
      { id: 'yearly-second-rate-all', step: 'D8', wrong: `=PV(${r2},D1+D3,-${R})`,
        why: 'Two slips: you used the second yearly rate as a monthly rate, and for the whole lease. Each month needs the yearly rate / 12, and the first years need the first rate.',
        fix: 'Value the two periods in two blocks with their own monthly rates, discount block 2 back with the first rate, and add.' },
      { id: 'perpetuity-whole', step: 'D8', wrong: `=${R}/D2`,
        why: 'You used rent / rate, which values a rent paid for ever. The lease ends after a fixed number of years, and the rate changes, so you need two PV blocks.',
        fix: 'Value the two periods in two blocks with PV, discount block 2 back with the first rate, and add.' },
      { id: 'no-discounting', step: 'D8', wrong: `=${R}*(D1+D3)`,
        why: 'You added up all the rents without discounting. Money paid later is worth less today, so each payment must be discounted.',
        fix: 'Value the two periods with PV, discount block 2 back with the first rate, and add.' },
    ];
  },
  // <lib ear>
  'ear': function lib(ex, d, ref) {
    const qa = d.at(/Bank A quoted/), ma = d.at(/Bank A compounding/), qb = d.at(/Bank B quoted/), mb = d.at(/Bank B compounding/);
    const isCont = (m) => String(d.raw[m]).toLowerCase() === 'continuous';
    const num = (m) => (isCont(m) ? null : +d.raw[m]);
    const out = [];
    const bank = (cell, name, q, m, oq, om, oname) => {
      const add = (id, wrong, why, fix) => out.push({ id: `${name.toLowerCase()}-${id}`, step: cell, wrong, why, fix });
      const B = `Bank ${name}`, O = `Bank ${oname}`;
      if (isCont(m)) {
        const right = `=EXP(${q})-1`;
        add('quoted-as-ear', `=${q}`,
          `You used ${B}'s quoted rate as if it were the real yearly rate. With continuous compounding, interest is added all the time and earns interest itself, so you really earn a bit more than the quoted rate.`,
          'Turn the quoted rate into the effective rate: e to the power of the quoted rate, minus 1, so EXP(quoted rate)-1.');
        add('no-minus-one', `=EXP(${q})`,
          'EXP(quoted rate) is the growth factor: how many times bigger the money is after one year (it includes the 1 for the money you put in). The rate is only the part above 1.',
          'Subtract 1 at the end: EXP(quoted rate)-1.');
        add('ln-not-exp', `=LN(1+${q})`,
          'You used LN, which goes the other way: it turns a yearly rate into a continuous rate. Here the continuous rate is given and you need the yearly rate, so you need EXP, the opposite of LN.',
          'Use EXP(quoted rate)-1.');
        add('divided-by-12', `=EXP(${q}/12)-1`,
          'You divided the quoted rate by 12, which gives the growth over one month only. With continuous compounding the yearly rate goes into EXP as it is, because you want the growth over a full year.',
          'Do not divide: use EXP(quoted rate)-1.');
        if (num(om)) {
          add('other-count-in-exp', `=EXP(${q}/${om})-1`,
            `You divided ${B}'s rate by ${O}'s number of compoundings per year. ${B} compounds continuously, so its rate is not split into periods: the whole yearly rate goes into EXP. Dividing gives the growth over only part of the year.`,
            'Do not divide the rate: use EXP(quoted rate)-1.');
          add('periodic-formula', `=(1+${q}/${om})^${om}-1`,
            `You used the formula for interest added a fixed number of times a year, with ${O}'s number of times. ${B} adds interest continuously, so its formula is e to the power of the quoted rate, minus 1.`,
            'Use EXP(quoted rate)-1 for the continuously compounded account.');
        }
        add('minus-rate', `=EXP(${q})-${q}`,
          'At the end you subtracted the quoted rate instead of 1. EXP(quoted rate) is the growth factor, and the rate is what is left after taking away the 1 for the money you put in.',
          'Subtract 1, not the rate: EXP(quoted rate)-1.');
        add('negative-exponent', `=EXP(-${q})-1`,
          'You put a minus sign in front of the rate inside EXP. e to a negative power is used for discounting (going back in time), so you get a loss instead of a gain.',
          'Leave out the minus inside EXP: EXP(quoted rate)-1.');
        add('one-minus-exp-neg', `=1-EXP(-${q})`,
          'You worked out 1 − e to the minus rate. That is the discount over one year, not what the money earns. Growing money means e to the plus rate, and then you take away 1.',
          'Use EXP(quoted rate)-1.');
        add('divided-by-100', `=(EXP(${q})-1)/100`,
          'You divided the result by 100. The quoted rate in the sheet is already a percent (a decimal like 0.05), so the result is already a rate; dividing makes it 100 times too small.',
          'Leave out the /100 and format the cell as %.');
        add('times-100', `=(EXP(${q})-1)*100`,
          'You multiplied the result by 100. The cell should hold the rate as a decimal; the % format then shows it as a percent.',
          'Leave out the *100 and format the cell as %.');
        add('other-rate', `=EXP(${oq})-1`,
          `You used ${O}'s quoted rate in the formula for ${B}. Each bank's effective rate must be worked out from its own quoted rate.`,
          `Use ${B}'s quoted rate: EXP(quoted rate of ${B})-1.`);
        add('percent-as-whole', `=EXP(${q}*100)-1`,
          'You typed the rate as a whole number (for example 5 instead of 5%). EXP then grows the money as if the rate were hundreds of percent, so the result is absurdly large.',
          'Use the rate cell itself (it holds the percent), not the number without the % sign.');
        add('rounded-result', `=ROUND(EXP(${q})-1,2)`,
          'You rounded the rate to 2 decimals, which as a percent means to whole percents. That throws away exactly the small differences you need to compare the two banks.',
          'Do not round inside the formula: EXP(quoted rate)-1, and show more decimals with the cell format.');
        return;
      }
      const M = num(m);
      add('quoted-as-ear', `=${q}`,
        `You used ${B}'s quoted rate as if it were the real yearly rate. The bank adds interest several times a year, and later interest is also paid on earlier interest, so you really earn a bit more than the quoted rate.`,
        'Divide the quoted rate by the times per year, add 1, let it grow for all the periods of one year, and take 1 off.');
      add('continuous-used', `=EXP(${q})-1`,
        `You used the continuous formula (EXP) for ${B}. EXP is only for interest added all the time; ${B} adds interest a fixed number of times a year, so its own number of times must be used.`,
        'Divide the quoted rate by the times per year, add 1, let it grow for all the periods of one year, and take 1 off.');
      add('exp-of-period-rate', `=EXP(${q}/${m})-1`,
        'You used EXP on the rate for one period. That mixes two methods and gives only about one period of growth. EXP is only for continuous compounding, and the periods must be compounded over the whole year.',
        'Divide the quoted rate by the times per year, add 1, let it grow for all the periods of one year, and take 1 off.');
      add('root-not-power', `=(1+${q}/${m})^(1/${m})-1`,
        'You took a root (power 1 divided by the number of periods) instead of a power. To go from one period to a full year the growth of one period is multiplied by itself for every period, so the power is the number of periods.',
        'Let the growth of one period repeat for all the periods of the year (a power, not a root), then take 1 off.');
      add('rate-from-ear', `=(1+${q})^(1/${m})-1`,
        'You turned a yearly rate into a rate per period (the root). That goes the wrong way: here the quoted yearly rate must become the effective yearly rate, by compounding the rate per period over all periods of the year.',
        'Divide the quoted rate by the times per year, add 1, let it grow for all the periods of one year, and take 1 off.');
      if (M === 2) add('rule-of-thumb', `=${q}+${q}/${m}`,
        'You added one period\'s interest once more to the quoted rate. The extra from compounding is only the interest earned on interest, which is much smaller. Work it out with the compound formula, not with a shortcut.',
        'Divide the quoted rate by the times per year, add 1, let it grow for all the periods of one year, and take 1 off.');
      add('no-minus-one', `=(1+${q}/${m})^${m}`,
        'This is the growth factor: how many times bigger the money is after one year (it includes the 1 for the money you put in). The rate is only the part above 1.',
        'Take 1 off at the end, so only the interest is left.');
      add('minus-rate', `=(1+${q}/${m})^${m}-${q}`,
        'At the end you subtracted the quoted rate instead of 1. The growth factor includes 1 for the money you put in, and the rate is what is left when you take that 1 away.',
        'Take 1 off at the end (the money you started with), not the rate.');
      add('minus-in-base', `=(1-${q}/${m})^${m}-1`,
        'You wrote 1 minus the rate per period inside the bracket. That takes interest away each period instead of adding it, so you get a loss.',
        'The money grows, so the rate per period is added to 1.');
      add('other-rate', `=(1+${oq}/${m})^${m}-1`,
        `You used ${O}'s quoted rate in the formula for ${B}. Each bank's effective rate must be worked out from its own quoted rate.`,
        `Use ${B}'s quoted rate: (1 + quoted rate of ${B} / times per year)^(times per year) - 1.`);
      {
        add('rate-as-exponent', `=(1+${q}/${m})^${oq}-1`,
          'In the power you used a rate instead of the number of compoundings per year. The power must count how many times interest is added in a year.',
          'The number of periods in a year says how often the growth of one period is repeated.');
      }
      add('not-divided', `=(1+${q})^${m}-1`,
        'You did not divide the yearly rate by the number of periods. Each period the bank pays only its part of the yearly rate (the quoted rate divided by the number of times per year), so the full rate is added far too often.',
        'Divide the quoted rate by the times per year first: each period earns only its part of the rate.');
      if (M <= 12) add('power-one-short', `=(1+${q}/${m})^(${m}-1)-1`,
        M === 2 ? 'You compounded only one half-year: the power is one period short (or missing), so the second half-year\'s growth, with interest on the first half-year\'s interest, is left out. A year has two half-years, so the half-year growth is squared.'
          : 'Your power is one period short, so the growth of the last period of the year is missing. There are exactly as many periods in the year as the number of times interest is added.',
        'Count all the periods of the year, not one less.');
      if (M <= 12) add('precedence', `=(1+${q}/${m}^${m})^${m}-1`,
        'The brackets are missing around the rate per period: Excel does the power before the division, so you divided the rate by (times per year) to the power (times per year) instead of by the times per year.',
        'First work out the growth of one whole period (1 plus the rate per period), and only then repeat it for all the periods of the year.');
      if (M <= 12) add('multiplied-not-divided', `=(1+${q}*${m})^${m}-1`,
        'You multiplied the quoted rate by the number of periods. The rate per period is the yearly rate DIVIDED by the number of times per year, because each period is only a part of the year.',
        'Divide the quoted rate by the times per year: each period earns only its part of the rate.');
      if (M !== 2) add('one-period-only', `=(1+${q}/${m})-1`,
        'This is only the interest for one period. The year has several periods, and the growth of each period must be multiplied in (the power).',
        'Let the growth of one period repeat for all the periods of the year (a power, not a root), then take 1 off.');
      add('plus-quoted', `=(1+${q}/${m})^${m}-1+${q}`,
        'You added the quoted rate on top of the effective rate. The effective rate already contains all the interest of the year, so the interest is now counted twice.',
        'The growth over all the periods of the year, minus 1, is already the answer. Add nothing to it.');
      add('times-periods', `=((1+${q}/${m})^${m}-1)*${m}`,
        'You multiplied the effective yearly rate by the number of periods. The power already covers the whole year, so this counts the year several times.',
        'The growth over all the periods of the year, minus 1, is already the rate per year. Do not multiply it again.');
      if (num(om) && num(om) !== M) add('other-count', `=(1+${q}/${om})^${om}-1`,
        `You used ${O}'s number of compoundings per year for ${B}. Each bank adds interest as often as it says, so use ${B}'s own number of times per year.`,
        `Use ${B}'s times per year: (1 + quoted rate / times per year)^(times per year) - 1.`);
      for (const [k, w] of [[4, 'quarterly'], [12, 'monthly']]) {
        if (k !== M && num(om) !== k && M <= 12) add(`${w}-by-mistake`, `=(1+${q}/${k})^${k}-1`,
          `You compounded ${w} (${k} times a year), but ${B} adds interest a different number of times a year. The number of periods must be the one in the sheet.`,
          `Use ${B}'s compounding per year from the sheet in both places of the formula.`);
      }
      if (M === 2) add('quarterly-count', `=(1+${q}/${m})^(2*${m})-1`,
        'You raised the half-year growth to the power 4, as if there were four half-years in a year. There are only two.',
        'Repeat the growth of one period for all the periods of the year.');
      add('percent-as-whole', `=(1+${q}*100/${m})^${m}-1`,
        'You typed the rate as a whole number (for example 5 instead of 5%). The rate per period then becomes hundreds of percent, so the result is absurdly large.',
        'Use the rate cell itself (it holds the percent), not the number without the % sign.');
      add('divided-by-100', `=((1+${q}/${m})^${m}-1)/100`,
        'You divided the result by 100. The quoted rate in the sheet is already a percent (a decimal), so the result is already a rate; dividing makes it 100 times too small.',
        'Leave out the /100 and format the cell as %.');
      add('times-100', `=((1+${q}/${m})^${m}-1)*100`,
        'You multiplied the result by 100. The cell should hold the rate as a decimal; the % format then shows it as a percent.',
        'Leave out the *100 and format the cell as %.');
      const qn = parseFloat(String(d.raw[q])) / 100;
      if (Math.abs(Math.round(qn * 100) / 100 - qn) > 1e-9) add('rounded-rate', `=(1+ROUND(${q},2)/${m})^${m}-1`,
        'You rounded the quoted rate to a whole percent before using it. The banks differ only by small amounts, so rounding the rate can change which bank looks better.',
        'Use the quoted rate cell exactly as it is in the sheet.');
      add('rounded-result', `=ROUND((1+${q}/${m})^${m}-1,2)`,
        'You rounded the rate to 2 decimals, which as a percent means to whole percents. That throws away exactly the small differences you need to compare the two banks.',
        'Do not round inside the formula, and show more decimals with the cell format.');
    };
    bank('D1', 'A', qa, ma, qb, mb, 'B');
    bank('D2', 'B', qb, mb, qa, ma, 'A');
    const right = (c) => ref.cells[c];
    // keep only entries whose wrong formula differs from the model formula as text
    return out.filter((e) => e.wrong.replace(/\s/g, '') !== String(right(e.step)).replace(/\s/g, ''));
  },
  // </lib ear>
  // <lib missing-cf>
  'missing-cf': function lib(ex, d, ref) {
    const r = d.at(/Discount rate/), pv0 = d.at(/Value today/);
    const addr = [1, 2, 3, 4].map((y) => d.at(new RegExp('^Payment year ' + y + '$'), 'B'));
    const k = [1, 2, 3, 4].find((y) => !d.raw[addr[y - 1]]);
    const known = [1, 2, 3, 4].filter((y) => y !== k);
    const a = (y) => addr[y - 1];
    const npv = (slots) => `NPV(${r}, ${slots.join(', ')})`;
    const slots = [1, 2, 3, 4].map((y) => (y === k ? '0' : a(y)));
    const sum = known.map(a).join('+');
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D1: PV of the known payments
    if (k < 4) add('no-placeholder', 'D1', `=${npv(known.map(a))}`,
      'The payments after the missing year moved one year forward. NPV counts years only by the position in the list, so without a 0 for the missing year (or with the exponent of a later payment one year too small) a later payment is discounted one year too few.',
      'Put a 0 in the place of the missing year: NPV(rate, year 1, year 2, year 3, year 4) with 0 for the unknown one.');
    if (k !== 3 && k < 4) add('last-exponent-short', 'D1', `=${known.map((y) => `${a(y)}/(1+${r})^${y === 4 ? 3 : y}`).join('+')}`,
      'You discounted the last payment one year too few. A payment in year 4 must be divided by (1 + rate) to the power 4.',
      'Use the payment\'s own year as the power for every payment.');
    if (k > 2) add('swapped-years', 'D1', `=${npv(slots.map((s, i) => (i === 0 ? a(2) : i === 1 ? a(1) : s)))}`,
      'You put the year-1 and year-2 payments in each other\'s place in NPV. NPV discounts the first value in the list one year, the second value two years and so on, so the order must follow the years.',
      'List the payments in the order of their years, with 0 for the missing year.');
    if (k > 1) add('shifted-into-gap', 'D1', `=${npv(slots.map((s, i) => (i === k - 1 ? a(k - 1) : i === k - 2 ? '0' : s)))}`,
      'You put the payment of the year before the missing one into the missing year\'s place and left its own year empty. That payment is now discounted one year too much.',
      'Keep every known payment in its own year and put the 0 exactly in the missing year.');
    if (known.includes(1)) add('first-not-discounted', 'D1', `=${a(1)}+${npv(slots.map((s, i) => (i === 0 ? '0' : s)))}`,
      'You added the year-1 payment without discounting it, as if it were paid today. It is paid in one year, so it must be divided by (1 + rate) like the others.',
      'Put the year-1 payment inside NPV as the first value.');
    add('npv-times-1r', 'D1', `=${npv(slots)}*(1+${r})`,
      'You multiplied the NPV by (1 + rate), as if the payments came at the start of each year. Here each payment comes at the end of its year, and NPV already discounts them correctly.',
      'Use NPV as it is, without multiplying by (1 + rate).');
    add('undiscounted-known', 'D1', `=${sum}`,
      'You added the known payments without discounting them. They come in later years, so in today\'s money each is worth less: divide each by (1 + rate) to the power of its year.',
      'Use NPV(rate, ...) with the four years in order and 0 for the missing year.');
    add('compounded-forward', 'D1', `=${known.map((y) => (y === 4 ? a(y) : `${a(y)}*(1+${r})^${4 - y}`)).join('+')}`,
      'You moved the known payments forward to year 4 (compounding) instead of back to today (discounting). The contract value is a value today, so you must compare it with the payments\' value today.',
      'Discount each payment back to today: NPV(rate, ...) with 0 for the missing year.');
    if (k > 1 && k < 4) add('compounded-to-gap-year', 'D1', `=${known.map((y) => (y >= k ? a(y) : `${a(y)}*(1+${r})${k - y === 1 ? '' : '^' + (k - y)}`)).join('+')}`,
      'You moved the earlier payments forward to the missing year (and left the later ones as they were), but then subtracted that from the value TODAY. You can only subtract amounts that are at the same point in time.',
      'First take everything to today: NPV of the known payments, subtract it from the value today, and only at the end move the rest to the missing year.');
    add('simple-discount', 'D1', `=${known.map((y) => `${a(y)}/(1+${y === 1 ? '' : y + '*'}${r})`).join('+')}`,
      'You discounted with simple interest: (1 + rate × years). Money that waits several years is discounted with compound interest, (1 + rate) to the power of the years.',
      'Use NPV, or divide each payment by (1 + rate)^year.');
    add('equal-payments-annuity', 'D1', `=PV(${r}, 4, -(${sum})/3)`,
      'You treated the deal as four equal payments of the average known payment (an annuity). The payments are not equal and one of them is the unknown you are looking for, so only the three known payments can be valued.',
      'Discount only the known payments, each in its own year, with 0 for the missing year.');
    if (known.includes(4)) add('last-counted-twice', 'D1', `=${npv(slots)}+${a(4)}/(1+${r})^4`,
      'You counted the year-4 payment twice: it is already inside NPV, and you added its discounted value once more.',
      'Use only NPV of the four years (0 for the missing one), without anything added.');
    add('rate-as-whole', 'D1', `=NPV(${r}*100, ${slots.join(', ')})`,
      'You typed the rate as a whole number (for example 6 instead of 6%). NPV then discounts at hundreds of percent, so the known payments are worth almost nothing.',
      'Use the rate cell itself, which holds the percent.');
    // two mistakes that often come together: a wrong PV of the known payments, and no growth to the missing year
    L.push({ id: 'simple-throughout', step: 'D3', wrong: `=D2*(1+${k}*${r})`, over: { D1: L.find((e) => e.id === 'simple-discount').wrong, D3: `=D2*(1+${k}*${r})` },
      why: 'You used simple interest in both directions: (1 + rate × years) to discount the known payments and again to grow the missing amount. Over several years interest is also earned on interest, so compound interest, (1 + rate)^years, is needed both times.',
      fix: 'Use NPV for the known payments and (1 + rate)^year of the missing payment to grow the rest.' });
    // D2: missing value today
    add('reversed-subtraction', 'D2', `=D1-${pv0}`,
      'You subtracted the wrong way round: known PV minus the value today. The missing payment is what is LEFT of the value today after the known payments, so it is value today minus known PV; otherwise it comes out negative.',
      'Use value today minus the PV of the known payments.');
    add('value-discounted-once', 'D2', `=${pv0}/(1+${r})-D1`,
      'You discounted the value today one more year. The value today given in the question is already in today\'s money, so it must not be discounted again.',
      'Use the value today as it is: value today minus the PV of the known payments.');
    add('value-discounted-4', 'D2', `=${pv0}/(1+${r})^4-D1`,
      'You discounted the value today back 4 years. It is already a value today (at time 0), so it must not be discounted at all.',
      'Use value today minus the PV of the known payments.');
    add('difference-discounted', 'D2', `=(${pv0}-D1)/(1+${r})`,
      'You divided the difference by (1 + rate). The difference is already a value today; the only move still needed is forward to the missing year.',
      'Leave the difference as it is, and then grow it to the missing year.');
    const f = known[0];
    add('first-subtracted-again', 'D2', `=${pv0}-D1-${a(f)}`,
      'You subtracted a known payment a second time. The PV of the known payments already contains it.',
      'Use value today minus the PV of the known payments, nothing more.');
    add('undiscounted-gap', 'D2', `=${pv0}-(${sum})`,
      'You subtracted the known payments from the value today without discounting them. The value today is in today\'s money, but the payments come later, so they must first be discounted to today.',
      'Subtract the NPV of the known payments (with 0 for the missing year), not their plain sum.');
    // D3: the missing payment
    add('not-moved-forward', 'D3', '=D2',
      `This is the missing payment's value TODAY. The payment itself comes in year ${k}, and money paid later must be bigger to be worth the same, so it must grow with the rate for ${k} year${k > 1 ? 's' : ''}.`,
      `Multiply by (1 + rate)^${k}.`);
    add('whole-value-grown', 'D3', `=${pv0}*(1+${r})^${k}`,
      'You grew the whole contract value, as if there were no other payments. First take away the value today of the known payments; only the rest belongs to the missing payment.',
      'Value today minus NPV of the known payments, then times (1 + rate)^year of the missing payment.');
    add('moved-back', 'D3', `=D2/(1+${r})^${k}`,
      'You divided by (1 + rate)^years, which moves money back in time. The missing value is already a value today; to get the payment in its year you move it forward, so multiply.',
      `Multiply by (1 + rate)^${k} instead of dividing.`);
    add('one-year-too-many', 'D3', `=D2*(1+${r})^${k + 1}`,
      `You grew the amount one year too many. The payment is in year ${k}, so it grows exactly ${k} year${k > 1 ? 's' : ''} from today.`,
      'Use the year of the missing payment as the power.');
    if (k + 1 !== 4 && k !== 4) add('grown-to-end', 'D3', `=D2*(1+${r})^4`,
      'You grew the amount to the end of the contract (year 4). The missing payment is paid in its own year, so grow it only that many years.',
      'Use the year of the missing payment as the power.');
    if (k > 1) add('one-year-too-few', 'D3', `=D2*(1+${r})^${k - 1}`,
      `Your amount stands in year ${k - 1}, one year too early. The payment is made in year ${k}, and money that comes a year later must be bigger to be worth the same: by one more year of interest.`,
      `Move the missing value to exactly year ${k}: value today × (1 + rate)^${k}.`);
    add('power-on-rate', 'D3', `=D2*(1+${r}^${k})`,
      'The power is on the rate only, not on (1 + rate). Excel does the power before the plus, so you need brackets: (1 + rate)^years.',
      'Write the growth as (1 + rate)^years, with the bracket closed before the ^.');
    add('simple-growth', 'D3', `=D2*(1+${k}*${r})`,
      'You grew the amount with simple interest (1 + rate × years). Over several years interest is also earned on interest, so use (1 + rate)^years.',
      'Multiply by (1 + rate)^year of the missing payment.');
    add('known-pv-grown', 'D3', `=D1*(1+${r})^${k}`,
      'You grew the PV of the KNOWN payments. That is not the missing payment: first take it away from the value today; the rest is what the missing payment must be worth today.',
      'Grow (value today − PV of the known payments), not the PV of the known payments.');
    add('average-known', 'D3', `=AVERAGE(${known.map(a).join(', ')})`,
      'You assumed the missing payment is the average of the others. Nothing in the deal says that; the payment must be the amount that makes the payments worth exactly the stated value today.',
      'Find the missing value today (value today − PV of the known payments) and grow it to its year.');
    add('gap-not-moved', 'D3', `=${pv0}-(${sum})`,
      'You took the plain difference between the value today and the known payments. Two steps are missing: the known payments must be discounted to today first, and the rest must then be grown to the year of the missing payment.',
      'Value today − NPV of the known payments, then times (1 + rate)^year of the missing payment.');
    return L;
  },
  // </lib missing-cf>
  // <lib savings>
  'savings': function lib(ex, d, ref) {
    const C = d.at(/Yearly deposit/), r = d.at(/Return on the account/), n = d.at(/Number of years/);
    const due = ref.cells.D3 !== undefined;
    const fvc = due ? 'D2' : 'D1', pvc = due ? 'D3' : 'D2';
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D1: the normal (end-of-year) future value
    add('one-year-too-many', 'D1', `=FV(${r},${n}+1,-${C})`,
      'Your amount holds one deposit too many: one that grows for all the years on top of the yearly ones. There is exactly one deposit for each year.',
      'Use FV(return, years, −deposit): the number of years as it is, and nothing in the place for an amount today.' + (due ? ' The extra year for deposits at the start comes in the next step, by times (1 + return).' : ''));
    add('one-year-too-few', 'D1', `=FV(${r},${n}-1,-${C})`,
      'You used one year less than there are deposits, so the last deposit (and a year of interest) is missing. There is one deposit for every year.',
      'Use the number of years as it is in FV.');
    add('simple-interest', 'D1', `=${C}*(1+${r}*${n})`,
      'You grew only one deposit, and with simple interest (1 + return × years). There is a new deposit every year, and each one earns compound interest, so you need the annuity formula or FV.',
      'Use FV(return, years, -deposit).');
    add('no-interest', 'D1', `=${C}*${n}`,
      'This is only the total of the deposits, without any interest. The money in the account earns a return every year, and the return also earns a return.',
      'Use FV(return, years, -deposit), which adds all the interest.');
    add('lump-sum', 'D1', `=FV(${r},${n},0,-${C})`,
      'Only ONE deposit grows here, as if you paid in once and then waited. A new deposit comes every year, and each one grows for its own number of years.',
      'Use FV with the deposit in its third place, the payment of every year: FV(return, years, -deposit).');
    add('formula-no-minus-one', 'D1', `=${C}*(1+${r})^${n}/${r}`,
      'The minus 1 is missing in the annuity formula. (1 + return)^years holds the deposit itself and its interest, and the formula only wants the interest part, before it is divided by the return. The future value of a yearly deposit is deposit × ((1 + return)^years − 1) / return.',
      'Write deposit*((1+return)^years-1)/return, or use FV.');
    add('formula-not-divided', 'D1', `=${C}*((1+${r})^${n}-1)`,
      'You forgot to divide by the return in the annuity formula. Without that division the result is many times too big.',
      'Write deposit*((1+return)^years-1)/return, or use FV.');
    add('formula-power-short', 'D1', `=${C}*((1+${r})^(${n}-1)-1)/${r}`,
      'The power in the annuity formula is one year short. It must be the number of years (one power for each deposit period).',
      'Write deposit*((1+return)^years-1)/return, or use FV.');
    add('positive-deposit', 'D1', `=FV(${r},${n},${C})`,
      'In FV, money you pay in must have a minus sign; otherwise Excel shows the future value as a negative number. The deposit leaves your pocket, so it is negative.',
      'Write the deposit with a minus: FV(return, years, -deposit).');
    add('swapped-arguments', 'D1', `=FV(${n},${r},-${C})`,
      'You swapped the return and the number of years in FV. FV wants the rate first, then the number of periods.',
      'Use FV(return, years, -deposit) in this order.');
    add('rate-as-whole', 'D1', `=FV(${r}*100,${n},-${C})`,
      'You typed the return as a whole number (for example 8 instead of 8%). FV then grows the money at hundreds of percent a year.',
      'Use the return cell itself, which holds the percent.');
    if (!due) {
      add('treated-as-start', 'D1', `=FV(${r},${n},-${C},0,1)`,
        'You treated the deposits as if they went in at the start of each year (type 1 in FV, or times one more (1 + return)). Here each deposit goes in at the end of the year, so the last one earns no interest.',
        'Leave out the type 1: FV(return, years, -deposit).');
    }
    if (due) {
      // D2: the start-of-year future value
      add('no-start-step', 'D2', '=D1',
        'You used the normal future value, which assumes the deposits go in at the END of each year. Here each deposit goes in at the start, so every deposit earns one more year of interest.',
        'Multiply the normal future value by (1 + return), or use FV with type 1.');
      add('grown-twice', 'D2', `=D1*(1+${r})^2`,
        'You added the extra year for start-of-year deposits twice. This happens when you multiply by (1 + return) twice, or when FV already has type 1 and you multiply by (1 + return) once more. Each deposit earns only ONE extra year.',
        'Use either FV with type 1 or the normal FV times (1 + return), not both.');
      // a wrong end-of-year value that is then also used without the start-of-year step
      for (const [id, txt] of [['simple-interest', 'grew only one deposit with simple interest (1 + return × years), instead of all yearly deposits with compound interest'], ['no-interest', 'took only the total of the deposits, without any interest']]) {
        const w = L.find((e) => e.id === id).wrong;
        L.push({ id: `${id}-no-start-step`, step: 'D2', wrong: '=D1', over: { D1: w, D2: '=D1' },
          why: `Two slips: you ${txt}, and you left out the extra year for deposits at the start of each year (each deposit earns one more year of interest).`,
          fix: 'Use FV(return, years, -deposit), then multiply by (1 + return).' });
      }
      add('divided-not-multiplied', 'D2', `=D1/(1+${r})`,
        'You divided by (1 + return). Deposits at the start of the year earn MORE, one extra year of interest, so you must multiply.',
        'Multiply the normal future value by (1 + return).');
      add('plus-return', 'D2', `=D1+${r}`,
        'You added the return as a number. The extra year of interest is a percentage of the whole amount, so you multiply by (1 + return).',
        'Multiply the normal future value by (1 + return).');
    }
    // the present value
    add('not-discounted', pvc, `=${fvc}`,
      'This is still the amount at the end, not its value today. Money in the future is worth less today, so the end amount must be moved back with the return. (Writing amount/1+return^years without brackets gives almost the same number, because Excel then divides only by 1.)',
      'Divide the end amount by (1 + return)^years.');
    if (due) {
      add('end-of-year-pv', pvc, `=PV(${r},${n},-${C})`,
        'You found the value today of deposits at the END of each year: PV of a normal annuity, or the normal future value (without the extra year) moved back. Moving the start-of-year amount back one year too many gives the same number. Here the deposits go in at the start of the year, so each one is worth one year more.',
        'Move the start-of-year future value back exactly the number of years, or use PV with type 1.');
      add('extra-year-after', pvc, `=${fvc}/(1+${r})^(${n}-1)`,
        'Your value today has one year of interest too many. Either you moved the amount back one year too few, or you added one more year after the start-of-year adjustment was already done (for example PV with type 1 and then times (1 + return)).',
        'Use the start-of-year future value divided by (1 + return)^years, and nothing more.');
    } else {
      add('discount-years-plus-one', pvc, `=${fvc}/(1+${r})^(${n}+1)`,
        'You moved the money back one year too many. The end amount is exactly the number of years from today.',
        'Divide by (1 + return)^years.');
      add('treated-as-start-pv', pvc, `=${fvc}/(1+${r})^(${n}-1)`,
        'Your value today has one year of interest too many. Either you moved the amount back one year too few, or you valued the deposits as if they went in at the start of each year (PV with type 1). Here the first deposit is a year from now.',
        'Divide the future value by (1 + return)^years, or use PV(return, years, -deposit) without type 1.');
    }
    add('divided-by-years', pvc, `=${fvc}/${n}`,
      'You divided by the number of years. Moving money back in time is done with the return: divide by (1 + return) for every year.',
      'Divide by (1 + return)^years.');
    add('simple-discount', pvc, `=${fvc}/(1+${r}*${n})`,
      'You discounted with simple interest (1 + return × years). Over many years the return compounds, so you need (1 + return)^years.',
      'Divide by (1 + return)^years.');
    add('one-deposit-only', pvc, `=${C}/(1+${r})^${n}`,
      'You moved back only one deposit, not the whole amount in the account. The present value of all deposits is the end amount moved back.',
      'Divide the end amount (all deposits with interest) by (1 + return)^years.');
    add('multiplied-not-divided', pvc, `=${fvc}*(1+${r})^${n}`,
      'You multiplied by (1 + return)^years, which moves money further into the future. To get today\'s value you divide.',
      'Divide by (1 + return)^years.');
    add('missing-brackets', pvc, `=${fvc}/1+${r}^${n}`,
      'Your number is still the amount at the END of the saving years: it did not get smaller on the way back to today. It must be divided by the growth of all the years, with 1 + return in brackets.',
      `Divide the amount at the end by (1 + return) to the power of the years, with brackets around 1 + return.`);
    return L;
  },
  // </lib savings>
  'retirement': function lib(ex, d, ref) {
    const W = d.at(/Yearly amount/), N = d.at(/Years in retirement/), r = d.at(/Return on/), age = d.at(/Age today/), ret = d.at(/Retirement age/);
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D1: amount needed at retirement
    add('sum-no-interest', 'D1', `=${W}*${N}`,
      'You added up all the yearly withdrawals. But the money still in the account keeps earning a return while it is being used, so less is needed at retirement. That is what a present value counts.',
      'Use the present value of the yearly amount: PV(return, years in retirement, -yearly amount).');
    add('perpetuity', 'D1', `=${W}/${r}`,
      'Yearly amount divided by the return is the perpetuity formula: money that is paid out forever. Here the withdrawals stop after a fixed number of years, so it gives too much.',
      'Use PV(return, years in retirement, -yearly amount), which counts only the retirement years.');
    add('withdraw-at-start', 'D1', `=PV(${r},${N},-${W},0,1)`,
      'The 1 at the end of PV means each payment comes at the start of the year. The first withdrawal comes one year after retiring, so the payments come at the end of each year.',
      'Leave out the last argument (or use 0): PV(return, years in retirement, -yearly amount).');
    add('discount-extra-year', 'D1', `=PV(${r},${N},-${W})/(1+${r})`,
      'PV already gives the value one year before the first withdrawal, which is exactly the retirement day. Dividing by (1 + return) once more moves it one year too far back.',
      'Use PV(return, years in retirement, -yearly amount) as it is.');
    add('grow-extra-year', 'D1', `=PV(${r},${N},-${W})*(1+${r})`,
      'You multiplied the present value by (1 + return), which moves it one year later than the retirement day. PV already gives the value at retirement, because the first withdrawal comes one year later.',
      'Use PV(return, years in retirement, -yearly amount) without the extra factor.');
    add('retire-age-as-years', 'D1', `=PV(${r},${ret},-${W})`,
      'You put the retirement age in the place of the number of withdrawal years. The number of periods is how many yearly amounts are taken out: the years in retirement.',
      'Use the years in retirement as nper: PV(return, years in retirement, -yearly amount).');
    add('one-year-too-many', 'D1', `=PV(${r},${N}+1,-${W})`,
      'You counted one withdrawal year too many. There is exactly one withdrawal for each year in retirement.',
      'Use the years in retirement as it is in PV.');
    add('goal-is-one-payment', 'D1', `=${W}`,
      'You used one yearly amount as the goal for the account. The account must pay out the yearly amount for every year in retirement, so the goal is the present value of all of them.',
      'Work out the goal with PV(return, years in retirement, -yearly amount).');
    add('formula-not-divided', 'D1', `=${W}*(1-1/(1+${r})^${N})`,
      'In the annuity formula you forgot to divide by the return. The present value is amount × (1 − 1/(1 + return)^years) / return.',
      'Divide by the return at the end, or use PV(return, years in retirement, -yearly amount).');
    add('pv-sign', 'D1', `=PV(${r},${N},${W})`,
      'Without the minus in front of the yearly amount, Excel gives the present value as a negative number. PV shows the opposite sign of the payment.',
      'Write the yearly amount with a minus: PV(return, years in retirement, -yearly amount).');
    add('rate-whole-number', 'D1', `=PV(${r}*100,${N},-${W})`,
      'The return was typed as a whole number (like 7 instead of 7%). Excel then uses a return of several hundred percent, so the amount needed becomes tiny.',
      'Use the rate as a percent (or refer to the return cell).');
    add('fv-not-pv', 'D1', `=FV(${r},${N},-${W})`,
      'FV moves the withdrawals forward to the end of retirement. You need their value at the START of retirement, which means discounting them back: a present value.',
      'Use PV instead of FV: PV(return, years in retirement, -yearly amount).');
    add('pv-args-swapped', 'D1', `=PV(${N},${r},-${W})`,
      'You swapped the first two parts of PV. PV wants the rate first, then the number of periods.',
      'Write PV(return, years in retirement, -yearly amount).');
    // D2: number of deposits
    add('deposits-one-too-few', 'D2', `=${ret}-${age}-1`,
      'You subtracted one year too many. Deposits run from next birthday up to and including the retirement age, so their number is just retirement age minus age today.',
      'Use retirement age minus age today.');
    add('deposits-one-too-many', 'D2', `=${ret}-${age}+1`,
      'You added one year. No deposit is made at today\'s age: the first one comes at the end of this year, so the number is retirement age minus age today.',
      'Use retirement age minus age today, without the +1.');
    add('no-age-subtracted', 'D2', `=${ret}`,
      'You used the retirement age as the number of deposits. Deposits only start now, so you must subtract the age today.',
      'Use retirement age minus age today.');
    // D3: annual deposit
    add('goal-as-pv', 'D3', `=PMT(${r},D2,-D1)`,
      'You put the amount needed in the third place of PMT, which is for money you have TODAY (like a loan). The amount needed is a goal you must reach at retirement, so it belongs in the fourth place, the future value.',
      'Write PMT(return, number of deposits, 0, -amount needed).');
    add('divide-no-interest', 'D3', `=D1/D2`,
      'You split the goal evenly over the deposit years. That ignores the interest the deposits earn, so the deposit is too high.',
      'Use PMT(return, number of deposits, 0, -amount needed), which counts the interest on the deposits.');
    add('sinking-no-r', 'D3', `=D1/((1+${r})^D2-1)`,
      'In the deposit formula goal × return / ((1 + return)^n − 1) you left out the return on top. Without it the deposit is far too small.',
      'Multiply by the return: goal*return/((1+return)^n-1), or use PMT.');
    add('sinking-no-minus-one', 'D3', `=D1*${r}/(1+${r})^D2`,
      'The minus 1 in the bracket of the deposit formula is missing. The formula is goal × return / ((1 + return)^n − 1).',
      'Write goal*return/((1+return)^n-1), or use PMT(return, number of deposits, 0, -amount needed).');
    add('deposit-at-start', 'D3', `=PMT(${r},D2,0,-D1,1)`,
      'The 1 at the end of PMT means the deposits come at the start of each year. Here they are paid at the end of every year.',
      'Leave out the last argument: PMT(return, number of deposits, 0, -amount needed).');
    add('monthly-rate', 'D3', `=PMT(${r}/12,D2,0,-D1)`,
      'You divided the return by 12, as if it were monthly, but the deposits are yearly and counted in years. The rate and the number of periods must match.',
      'Use the yearly return with the number of yearly deposits.');
    add('discount-goal-first', 'D3', `=PMT(${r},D2,0,-D1/(1+${r})^D2)`,
      'You discounted the goal back to today and then saved toward that smaller amount. The goal must be reached at retirement, so it goes into PMT as it is, as the future value.',
      'Use PMT(return, number of deposits, 0, -amount needed), without discounting the goal.');
    add('deposit-extra-interest', 'D3', `=PMT(${r},D2,0,-D1)*(1+${r})`,
      'You multiplied the deposit by (1 + return) once more. PMT already gives the yearly deposit; there is nothing to grow.',
      'Use PMT(return, number of deposits, 0, -amount needed) as it is.');
    add('goal-discounted-not-saved', 'D3', `=D1/(1+${r})^D2`,
      'This is the value of the goal today, one single amount. The question asks for a deposit paid every year, which is a PMT.',
      'Use PMT(return, number of deposits, 0, -amount needed).');
    add('retire-years-as-deposits', 'D3', `=PMT(${r},${N},0,-D1)`,
      'You used the years in retirement as the number of deposits. Deposits are paid from now until retirement, so use the number of deposit years.',
      'Use the number of deposits (retirement age minus age today) in PMT.');
    return L;
  },
  'balloon': function lib(ex, d, ref) {
    const loan = d.at(/^Loan/), rate = d.at(/Interest per month/), months = d.at(/Months in the payment schedule/), years = d.at(/Agreement ends after/);
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D1: monthly payment
    add('straight-line', 'D1', `=${loan}/${months}`,
      'You split the loan evenly over the months without any interest. The bank charges interest every month, so the instalment of an annuity loan is higher.',
      'Use PMT(monthly rate, months in the schedule, -loan).');
    add('simple-interest-pmt', 'D1', `=(${loan}+${loan}*${rate}*${months})/${months}`,
      'You added simple interest on the full loan for all months. But the debt gets smaller with every payment, so interest is only paid on what is still owed. PMT handles that.',
      'Use PMT(monthly rate, months in the schedule, -loan).');
    add('rate-times-12', 'D1', `=PMT(${rate}*12,${months},-${loan})`,
      'The rate is already per month and the payments are monthly. Multiplying it by 12 makes it a yearly rate that does not fit monthly periods.',
      'Use the monthly rate as it is in PMT.');
    add('term-not-schedule', 'D1', `=PMT(${rate},${years}*12,-${loan})`,
      'You used the months of the agreement for the instalment. The bank sets the instalment as if the loan ran over the full payment schedule; the agreement length only decides when the rest is paid off.',
      'Use the months in the payment schedule in PMT: PMT(monthly rate, months in the schedule, -loan).');
    add('yearly-payment', 'D1', `=PMT(${rate},${months},-${loan})*12`,
      'You multiplied the payment by 12. With a monthly rate and monthly periods, PMT already gives the monthly instalment.',
      'Use PMT(monthly rate, months in the schedule, -loan) without times 12.');
    add('pmt-at-start', 'D1', `=PMT(${rate},${months},-${loan},0,1)`,
      'The 1 at the end of PMT means each payment comes at the start of the month. Loan instalments are paid at the end of each month.',
      'Leave out the last argument: PMT(monthly rate, months in the schedule, -loan).');
    add('extra-interest-pmt', 'D1', `=PMT(${rate},${months},-${loan})+${loan}*${rate}`,
      'You added one month of interest on the loan to the payment. PMT already includes all the interest.',
      'Use PMT(monthly rate, months in the schedule, -loan) on its own.');
    add('pmt-sign', 'D1', `=PMT(${rate},${months},${loan})`,
      'Without the minus in front of the loan, PMT shows the instalment as a negative number.',
      'Write the loan with a minus: PMT(monthly rate, months in the schedule, -loan).');
    // D2, D3: counting months
    add('years-not-months', 'D2', `=${years}`,
      'You took the number of years as the number of payments made. Payments are monthly, so multiply the years by 12.',
      'Use years of the agreement × 12.');
    add('months-added', 'D3', `=${months}+D2`,
      'You added the payments already made to the schedule. The payments left are the schedule minus the payments made.',
      'Use months in the schedule − payments made.');
    // D4: balloon
    add('loan-minus-paid', 'D4', `=${loan}-D1*D2`,
      'You took the loan and subtracted all payments made. But each payment is partly interest, so the debt falls by much less than the payment. The amount still owed is the present value of the payments left.',
      'Use PV(monthly rate, payments left, -monthly payment).');
    add('remaining-no-discount', 'D4', `=D1*D3`,
      'You added up the payments left at face value. Paying them off today avoids their future interest, so the balloon is their present value.',
      'Use PV(monthly rate, payments left, -monthly payment).');
    add('balloon-is-loan', 'D4', `=${loan}`,
      'The balloon is not the full loan: the monthly payments have already paid off part of it.',
      'Work out what is still owed: PV(monthly rate, payments left, -monthly payment).');
    add('pv-all-months', 'D4', `=PV(${rate},${months},-D1)`,
      'This is the present value of all payments in the schedule, which is just the original loan. The payments already made must not be counted.',
      'Use the payments left (schedule minus payments made) in PV.');
    add('pv-paid-months', 'D4', `=PV(${rate},D2,-D1)`,
      'You discounted the payments already made. The balloon replaces the payments still to come, so use the payments left.',
      'Use PV(monthly rate, payments left, -monthly payment).');
    add('exponent-years', 'D4', `=${loan}*(1+${rate})^${years}-FV(${rate},${years},-D1)`,
      'The rate is per month, so the power and the number of periods must count months, not years.',
      'Use the number of months (years × 12), or simply PV(monthly rate, payments left, -monthly payment).');
    add('pv-minus-payment', 'D4', `=PV(${rate},D3,-D1)-D1`,
      'You subtracted one more instalment after the present value. The present value of the payments left is already what is owed at that moment.',
      'Use PV(monthly rate, payments left, -monthly payment) as it is.');
    add('pv-grown-forward', 'D4', `=PV(${rate},D3,-D1)*(1+${rate})^D2`,
      'The present value of the payments left is already the amount owed on the payoff day. Growing it further over the months already paid has no meaning.',
      'Use PV(monthly rate, payments left, -monthly payment) without the extra factor.');
    add('pv-one-month-more', 'D4', `=PV(${rate},D3,-D1)*(1+${rate})`,
      'You multiplied by (1 + monthly rate) once more, as if the payoff were a month later. The PV is already the amount owed on the payoff day.',
      'Use PV(monthly rate, payments left, -monthly payment).');
    add('pv-at-start', 'D4', `=PV(${rate},D3,-D1,0,1)`,
      'The 1 at the end of PV treats the payments left as paid at the start of each month. They come at the end of each month.',
      'Leave out the last argument: PV(monthly rate, payments left, -monthly payment).');
    add('rate-div-12-again', 'D4', `=PV(${rate}/12,D3,-D1)`,
      'The rate is already per month. Dividing it by 12 again makes it far too small.',
      'Use the monthly rate as it is in PV.');
    add('rate-times-12-pv', 'D4', `=PV(${rate}*12,D3,-D1)`,
      'You multiplied the monthly rate by 12 in PV, but the payments left are counted in months, so the monthly rate must be used.',
      'Use the monthly rate as it is in PV.');
    add('pv-sign', 'D4', `=PV(${rate},D3,D1)`,
      'Without the minus in front of the payment, PV shows the balloon as a negative number.',
      'Write the payment with a minus: PV(monthly rate, payments left, -monthly payment).');
    add('fv-sign', 'D4', `=FV(${rate},D2,-D1,${loan})`,
      'Growing the loan forward with FV works, but the loan and the payments need opposite signs that show the debt as positive. Here the result comes out negative.',
      'Write FV(monthly rate, payments made, monthly payment, -loan), or use PV(monthly rate, payments left, -monthly payment).');
    add('loan-as-fv', 'D4', `=PV(${rate},D3,-D1,-${loan})`,
      'You put the loan in the future-value place of PV. Nothing extra is paid at the end of the schedule, so that place should stay empty.',
      'Use PV(monthly rate, payments left, -monthly payment).');
    add('simple-interest-balance', 'D4', `=${loan}+${loan}*${rate}*D2`,
      'You added interest to the loan but forgot that the monthly payments have been paying it off. The amount owed is the present value of the payments left.',
      'Use PV(monthly rate, payments left, -monthly payment).');
    add('principal-straight-line', 'D4', `=${loan}-(D1-${loan}*${rate})*D2`,
      'You assumed the part of each payment that repays the loan stays the same as in the first month. It grows every month as the interest falls, so this shortcut is wrong.',
      'Use PV(monthly rate, payments left, -monthly payment).');
    return L;
  },
  'fee-loan': function lib(ex, d, ref) {
    const cash = d.at(/Cash received/), fee = d.at(/Set-up fee/), q = d.at(/yearly rate/), yrs = d.at(/Years/);
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D1: amount owed
    add('fee-left-out', 'D4', `=PMT(D3,D2,-${cash})`,
      'You left the fee out of the debt. The fee is added to the loan, so the bank charges instalments on the cash plus the fee.',
      'Use cash received + set-up fee as the amount owed.');
    add('fee-subtracted', 'D4', `=PMT(D3,D2,-(${cash}-${fee}))`,
      'You took the fee off the loan. Here the fee is not paid in cash: it is added to what is owed.',
      'Use cash received + set-up fee as the amount owed.');
    // D3: monthly rate
    add('rate-not-monthly', 'D4', `=PMT(${q},D2,-D1)`,
      'You used the yearly rate for monthly payments. With monthly compounding the rate per month is the quoted yearly rate divided by 12.',
      'Divide the quoted yearly rate by 12.');
    add('rate-whole-number', 'D4', `=PMT(${q}*100/12,D2,-D1)`,
      'The rate was typed as a whole number (like 7 instead of 7%), so the monthly rate is a hundred times too big.',
      'Type the rate with the % sign, or refer to the rate cell, and divide by 12.');
    // D4: monthly payment
    add('years-as-payments', 'D4', `=PMT(D3,${yrs},-D1)`,
      'You used the number of years as the number of payments. The payments are monthly, so there are years × 12 of them.',
      'Use years × 12 as nper in PMT.');
    add('interest-only', 'D4', `=D1*D3`,
      'This is only one month of interest. It never pays back the debt itself. An annuity instalment pays interest and part of the debt each month.',
      'Use PMT(monthly rate, number of months, -amount owed).');
    add('straight-line', 'D4', `=D1/D2`,
      'You split the debt evenly over the months without interest. The bank also charges interest each month, so use the annuity formula.',
      'Use PMT(monthly rate, number of months, -amount owed).');
    add('pmt-sign', 'D4', `=PMT(D3,D2,D1)`,
      'Without the minus in front of the amount owed, PMT shows the instalment as a negative number.',
      'Write the amount owed with a minus: PMT(monthly rate, number of months, -amount owed).');
    add('fee-in-payment', 'D4', `=PMT(D3,D2,-D1)+${fee}`,
      'The fee is already part of the debt, so it is paid off through the instalments. Adding it to every monthly payment counts it hundreds of times.',
      'Use PMT(monthly rate, number of months, -amount owed) on its own.');
    add('payment-div-12', 'D4', `=PMT(D3,D2,-D1)/12`,
      'You divided the payment by 12. With a monthly rate and monthly periods, PMT already gives the monthly payment.',
      'Use PMT(monthly rate, number of months, -amount owed) as it is.');
    // D5: true monthly rate
    add('debt-in-rate', 'D6', `=(1+RATE(D2,-D4,${cash}+${fee}))^12-1`,
      'You used the amount owed in RATE. The true cost compares the payments with the cash that really arrives; the fee never reaches the account. With the debt you just get the quoted rate back.',
      'Use the cash received as pv in RATE: RATE(number of months, -payment, cash received).');
    add('cash-minus-fee-in-rate', 'D6', `=(1+RATE(D2,-D4,${cash}-${fee}))^12-1`,
      'You took the fee off the cash received, so the fee counts twice. It is already in the debt, and that makes the monthly payment higher. The cash that arrives is the full amount from the question.',
      'Use the cash received as it is in RATE.');
    add('years-in-rate', 'D6', `=(1+RATE(${yrs},-D4,${cash}))^12-1`,
      'You used the number of years as the number of payments in RATE. There is one payment every month.',
      'Use years × 12 as nper in RATE.');
    add('fee-as-pv', 'D6', `=(1+RATE(D2,-D4,${fee}))^12-1`,
      'You used the fee as the amount received. In RATE the pv is the money that arrives in the account: the cash received.',
      'Use RATE(number of months, -payment, cash received).');
    add('rate-positive-payment', 'D6', `=(1+RATE(D2,D4,${cash}))^12-1`,
      'In RATE the payment and the cash received need opposite signs: money comes in once, then goes out every month. With both positive Excel cannot find a rate.',
      'Write the payment with a minus: RATE(number of months, -payment, cash received).');
    // D6: effective annual rate
    add('quoted-as-effective', 'D6', `=${q}`,
      'The quoted rate is not what you really pay: interest is added monthly and the fee is extra cost. The effective rate must come from the true monthly rate.',
      'Find the true monthly rate with RATE, then compute (1 + monthly rate)^12 − 1.');
    add('quoted-ear-no-fee', 'D6', `=(1+D3)^12-1`,
      'You turned the quoted monthly rate into a yearly one, but that leaves out the fee. The true cost uses the monthly rate from RATE with the cash really received.',
      'Use (1 + true monthly rate from RATE)^12 − 1.');
    add('fee-rule-of-thumb', 'D6', `=${q}+${fee}/${cash}`,
      'Adding the fee as a percent on top of the yearly rate is a rough shortcut. The fee is spread over all the years of the loan, so it adds much less per year, and monthly compounding is left out.',
      'Find the true monthly rate with RATE, then compute (1 + monthly rate)^12 − 1.');
    add('nominal-times-12', 'D6', `=RATE(D2,-D4,${cash})*12`,
      'Monthly rate × 12 gives a nominal yearly rate. It ignores that interest earns interest every month. The effective rate compounds the monthly rate.',
      'Use (1 + monthly rate)^12 − 1.');
    add('root-not-power', 'D6', `=(1+D5)^(1/12)-1`,
      'Power 1/12 turns a yearly rate into a monthly one. Here you go the other way, from monthly to yearly, so the power is 12.',
      'Use (1 + monthly rate)^12 − 1.');
    add('no-minus-one', 'D6', `=(1+D5)^12`,
      'This is the growth factor for a year (1 + rate), not the rate. You must subtract 1.',
      'Use (1 + monthly rate)^12 − 1.');
    add('minus-in-bracket', 'D6', `=(1-D5)^12-1`,
      'You wrote 1 minus the monthly rate. Interest makes the debt grow, so it is 1 plus the monthly rate.',
      'Use (1 + monthly rate)^12 − 1.');
    add('monthly-as-answer', 'D6', `=RATE(D2,-D4,${cash})`,
      'This is the monthly rate. The question asks for an effective yearly rate, so it must be compounded over 12 months.',
      'Use (1 + monthly rate)^12 − 1.');
    add('monthly-div-12-again', 'D6', `=(1+D5/12)^12-1`,
      'RATE already gives the rate per month. Dividing it by 12 again makes it far too small.',
      'Use (1 + monthly rate)^12 − 1, with the monthly rate as it is.');
    add('quoted-added-on-top', 'D6', `=(1+D5)^12-1+${q}`,
      'The effective rate already includes all the interest. Adding the quoted rate on top counts the interest twice.',
      'Use (1 + monthly rate)^12 − 1 on its own.');
    add('power-11', 'D6', `=(1+D5)^11-1`,
      'A year has 12 months, so the monthly rate is compounded 12 times, not 11.',
      'Use (1 + monthly rate)^12 − 1.');
    return L;
  },
};
// Mistakes that always give the same number share one text, so that it is true for each of them.
const SAME = {
 "loan-pmt": {
  "first-month": [
   "You charged interest on the full loan for the whole time and added an equal part of the loan. But you pay the loan down every month, so interest is charged on less and less money.",
   "Use PMT(monthly rate, number of payments, −loan)."
  ],
  "simple-interest-total": [
   "You charged interest on the full loan for the whole time and added an equal part of the loan. But you pay the loan down every month, so interest is charged on less and less money.",
   "Use PMT(monthly rate, number of payments, −loan)."
  ],
  "interest-monthly-flat": [
   "You charged interest on the FULL loan for the whole time. The debt gets smaller with every instalment, so less and less interest is charged.",
   "Total interest = instalment × number of payments − loan."
  ],
  "simple-interest": [
   "You charged interest on the FULL loan for the whole time. The debt gets smaller with every instalment, so less and less interest is charged.",
   "Total interest = instalment × number of payments − loan."
  ]
 },
 "fee-loan": {
  "equal-plus-interest": [
   "You charged interest on the full debt for the whole time and added an equal part of the debt. The debt falls with every payment, so less and less interest is paid.",
   "Use PMT(monthly rate, number of months, −debt)."
  ],
  "simple-total": [
   "You charged interest on the full debt for the whole time and added an equal part of the debt. The debt falls with every payment, so less and less interest is paid.",
   "Use PMT(monthly rate, number of months, −debt)."
  ],
  "debt-in-rate": [
   "Your result is only the quoted rate turned into a yearly one, so the fee has no effect on it. The true cost compares the payments with the cash that really arrives.",
   "First use RATE(number of months, −payment, cash received), then (1 + that rate)^12 − 1."
  ],
  "quoted-ear-no-fee": [
   "Your result is only the quoted rate turned into a yearly one, so the fee has no effect on it. The true cost compares the payments with the cash that really arrives.",
   "First use RATE(number of months, −payment, cash received), then (1 + that rate)^12 − 1."
  ]
 },
 "missing-cf": {
  "npv-times-1r": [
   "Every known payment is discounted one year too few, as if the payments came at the start of each year. They come at the end, so the payment of year 1 already goes back one year.",
   "Discount every known payment with its own year: payment / (1 + rate)^year. NPV does this by itself."
  ],
  "all-one-year-less": [
   "Every known payment is discounted one year too few, as if the payments came at the start of each year. They come at the end, so the payment of year 1 already goes back one year.",
   "Discount every known payment with its own year: payment / (1 + rate)^year. NPV does this by itself."
  ],
  "shifted-into-gap": [
   "The payment of the year before the missing one is discounted one year too much, as if it stood in the missing year.",
   "Keep every known payment in its own year. In NPV the 0 stands exactly in the missing year."
  ]
 },
 "retirement": {
  "withdraw-at-start": [
   "Your amount treats the withdrawals as if they came at the start of each year. The first withdrawal comes one year after retiring, so your amount is one year of return too high.",
   "Use PV(return, years in retirement, −yearly amount), with no 1 at the end and no extra factor."
  ],
  "grow-extra-year": [
   "Your amount treats the withdrawals as if they came at the start of each year. The first withdrawal comes one year after retiring, so your amount is one year of return too high.",
   "Use PV(return, years in retirement, −yearly amount), with no 1 at the end and no extra factor."
  ]
 },
 "changing-rate": {
  "discount-extra-month": [
   "You moved block 2 back one month too few. Its value stands at the end of the last month of the first period, so it goes back through all the months of that period.",
   "Use PV with the first monthly rate and all the months of the first period, and nothing extra."
  ],
  "discount-one-month-less": [
   "You moved block 2 back one month too few. Its value stands at the end of the last month of the first period, so it goes back through all the months of that period.",
   "Use PV with the first monthly rate and all the months of the first period, and nothing extra."
  ]
 },
 "balloon": {
  "pv-all-months": [
   "Your balloon is the same as the original loan. The monthly payments have already paid off a part of it.",
   "Work out what is still owed: PV(monthly rate, payments left, −monthly payment)."
  ],
  "balloon-is-loan": [
   "Your balloon is the same as the original loan. The monthly payments have already paid off a part of it.",
   "Work out what is still owed: PV(monthly rate, payments left, −monthly payment)."
  ],
  "pv-one-month-more": [
   "Your balloon is one month of interest too high. The payments left come at the end of each month, so their present value is already the amount owed on the payoff day.",
   "Use PV(monthly rate, payments left, −monthly payment), with no 1 at the end and no extra factor."
  ],
  "pv-at-start": [
   "Your balloon is one month of interest too high. The payments left come at the end of each month, so their present value is already the amount owed on the payoff day.",
   "Use PV(monthly rate, payments left, −monthly payment), with no 1 at the end and no extra factor."
  ]
 },
 "savings": {
  "formula-not-divided": [
   "Your number is only the interest on ONE deposit. There is a deposit every year. In the annuity formula you must still divide this by the return.",
   "Write deposit*((1+return)^years-1)/return, or use FV."
  ],
  "one-deposit-interest": [
   "Your number is only the interest on ONE deposit. There is a deposit every year. In the annuity formula you must still divide this by the return.",
   "Write deposit*((1+return)^years-1)/return, or use FV."
  ],
  "one-year-too-few": [
   "You counted one year less than there are deposits, so one deposit and a year of interest are missing. There is one deposit for every year.",
   "Use the number of years as it is."
  ],
  "formula-power-short": [
   "You counted one year less than there are deposits, so one deposit and a year of interest are missing. There is one deposit for every year.",
   "Use the number of years as it is."
  ]
 },
 "perpetuity": {
  "minus-payouts": [
   "For each year of waiting you took off one full payout. Those payouts would come in later years, so each of them is worth less today.",
   "Value today = (payout / return) / (1 + return)^(first payout year − 1)."
  ],
  "simple-off": [
   "For each year of waiting you took off one full payout. Those payouts would come in later years, so each of them is worth less today.",
   "Value today = (payout / return) / (1 + return)^(first payout year − 1)."
  ],
  "power-on-rate-only": [
   "Your value is almost the full payout / return, so it is hardly moved back to today. In the discount factor the power must stand on the whole bracket (1 + return).",
   "Value today = (payout / return) / (1 + return)^(first payout year − 1)."
  ]
 }
};

// More typical mistakes and other good layouts, added to the lists above (see all() at the end of this file).
// q(id, step, wrong or { cell: wrong, ... }, why, fix) = one mistake
const q = (id, step, w, why, fix) => (typeof w === 'string' ? { id, step, wrong: w, why, fix } : { id, step, over: w, why, fix });
const GONE = '=1.7390851332'; // a model cell that a layout does not have: a number that no sheet shows by chance
const MORE = {
  'balloon': (ex, d) => {
    const L = d.at(/^Loan/), r = d.at(/Interest per month/), m = d.at(/Months in the payment schedule/), y = d.at(/Agreement ends after/);
    const F1 = 'Use PMT(monthly rate, months in the schedule, −loan).', F4 = 'Balloon = PV(monthly rate, payments left, −monthly payment).';
    return [
      q('pmt-rate-over-12', 'D1', `=PMT(${r}/12,${m},-${L})`, 'You divided the rate by 12. It is already the interest per MONTH, so it is used as it is.', F1),
      q('pmt-interest-only', 'D1', `=${L}*${r}`, 'This is only the interest of the first month. An instalment also pays back a part of the loan.', F1),
      q('pmt-months-left', 'D1', `=PMT(${r},${m}-${y}*12,-${L})`, 'You used the months that are left after the agreement. The instalment is set as if the loan ran for the whole schedule.', F1),
      q('pmt-years', 'D1', `=PMT(${r},${m}/12,-${L})`, 'You turned the months of the schedule into years, but the rate is per month. Both must be per month.', F1),
      q('pmt-years-only', 'D1', `=PMT(${r},${y},-${L})`, 'You used the years of the agreement as the number of instalments. There is one instalment every month of the whole schedule.', F1),
      q('pmt-yearly-over-12', 'D1', `=PMT(${r}*12,${m}/12,-${L})/12`, 'You worked out a yearly payment and divided it by 12. When the loan is paid down every month, the interest falls every month, so PMT must work in months from the start.', F1),
      q('pmt-times-months', 'D1', `=PMT(${r},${m}*12,-${L})`, 'You multiplied the schedule by 12. It is already given in months.', F1),
      q('pmt-swapped', 'D1', `=PMT(${m},${r},-${L})`, 'The rate and the number of months have changed places in PMT. The rate comes first.', F1),
      q('pmt-as-fv', 'D1', `=PMT(${r},${m},0,-${L})`, 'The loan stands in the place for an amount at the END. That gives a saving plan. The loan is received today.', F1),
      q('pmt-one-month-less', 'D1', `=PMT(${r},${m}-1,-${L})`, 'You used one month too few. Use the full schedule.', F1),
      q('left-one-less', 'D3', `=${m}-D2-1`, 'You counted one payment too few. The balloon is paid right after the last instalment, so all the remaining months of the schedule count.', 'Payments left = months in the schedule − years × 12.'),
      q('left-one-more', 'D3', `=${m}-D2+1`, 'You counted one payment too many. The last instalment of the agreement is already paid when the balloon is due.', 'Payments left = months in the schedule − years × 12.'),
      q('left-minus-years', 'D3', `=${m}-${y}`, 'You took YEARS off MONTHS. The years of the agreement must first be turned into months.', 'Payments left = months in the schedule − years × 12.'),
      q('left-in-years', 'D3', `=${m}/12-${y}`, 'You counted the payments that are left in years. The payments and the rate are per month.', 'Payments left = months in the schedule − years × 12.'),
      q('share-of-loan', 'D4', `=${L}*D3/${m}`, 'You took the share of the months that are left. In the first years most of each instalment is interest, so the loan falls more slowly than the months.', F4),
      q('principal-paid', 'D4', `=${L}-PV(${r},D3,-D1)`, 'This is the part of the loan that has been paid back. The balloon is what is still owed.', F4),
      q('one-payment-on-top', 'D4', `=PV(${r},D3,-D1)+D1`, 'You added one more instalment. The last one is already paid when the balloon is due.', F4),
      q('balloon-back-to-today', 'D4', `=PV(${r},D3,-D1)/(1+${r})^D2`, 'You moved the balloon back to today. The question asks what must be paid on the day the agreement ends, so nothing more is discounted.', F4),
      q('fv-of-rest', 'D4', `=FV(${r},D3,-D1)`, 'You used FV, which moves the payments forward to the end of the schedule. The bank wants what they are worth on the day the agreement ends, so use PV.', F4),
      q('loan-only-grows', 'D4', `=${L}*(1+${r})^D2`, 'You let the loan grow but forgot the instalments that were paid. Every instalment makes the debt smaller.', F4),
      q('interest-only-grows', 'D4', `=${L}*(1+${r})^D2-${L}`, 'This is the interest on the loan if nothing were paid. The balloon is the debt that is left after all the instalments.', F4),
      q('yearly-pv', 'D4', `=PV(${r}*12,D3/12,-D1*12)`, 'You worked in years: yearly rate, years left and twelve instalments at once. The instalments are paid every month, so PV must work in months.', F4),
      q('loan-minus-paid-plus-loan-interest', 'D4', `=(${L}-D1*D2)*(1+${r})^D2`, 'You took all the instalments off first and then let the rest grow. Each instalment was paid at its own time, so each one saves a different amount of interest.', F4),
      q('left-minus-interest', 'D4', `=D1*D3-${L}*${r}*D3`, 'You took the interest of the first month off every payment that is left. The interest gets smaller each month, so this is not the debt.', F4),
      { alt: { D3: GONE, E1: `=${L}*(1+${r})^D2`, E2: `=FV(${r},D2,-D1)`, D4: '=E1-E2' },
        names: { E1: 'Loan with interest up to the end of the agreement, as if nothing had been paid', E2: 'Instalments paid so far with their interest: FV of the monthly payments', D4: 'Balloon payment: the loan with interest minus the instalments with interest' },
        lib: [
          q('paid-no-interest', 'E2', '=D1*D2', 'You only added up the instalments that were paid, without any interest. The loan grew with interest in your other step, so each instalment must also grow from the day it was paid.', 'Use FV(monthly rate, payments made, −monthly payment).'),
          q('paid-as-one', 'E2', `=D1*D2*(1+${r})^D2`, 'You let all the instalments grow from the first day. They were paid month by month, so the later ones earn less interest.', 'Use FV(monthly rate, payments made, −monthly payment).'),
          q('paid-one-instalment', 'E2', `=D1*(1+${r})^D2`, 'You let only one instalment grow. One was paid every month.', 'Use FV(monthly rate, payments made, −monthly payment).'),
          q('paid-present-value', 'E2', `=PV(${r},D2,-D1)`, 'You used the value of the instalments TODAY, but the loan is taken at the end of the agreement. Both must stand at the same point in time.', 'Use FV(monthly rate, payments made, −monthly payment).'),
          q('paid-years', 'E2', `=FV(${r},${y},-D1)`, 'You counted the instalments in years. There is one every month.', 'Use FV(monthly rate, payments made, −monthly payment).'),
          q('loan-not-grown', 'E1', `=${L}*1`, 'You did not let the loan grow. Interest is added to the debt every month.', 'Loan × (1 + monthly rate)^(payments made).'),
          q('loan-simple', 'E1', `=${L}*(1+${r}*D2)`, 'You used simple interest on the loan. Unpaid interest earns interest too, so the months must be a power.', 'Loan × (1 + monthly rate)^(payments made).'),
          q('loan-years', 'E1', `=${L}*(1+${r})^${y}`, 'You let the loan grow for the number of YEARS, but the rate is per month.', 'Loan × (1 + monthly rate)^(payments made).'),
          q('loan-minus-plain', 'D4', `=${L}-E2`, 'You took the instalments with interest off the loan WITHOUT interest. The loan must grow too.', 'Balloon = loan with interest − instalments with interest.'),
          q('both-added', 'D4', '=E1+E2', 'You added the instalments. They make the debt smaller, so they must be subtracted.', 'Balloon = loan with interest − instalments with interest.'),
        ] },
      // interest and pay-back of the loan over the months of the agreement
      { alt: { E1: `=D1-${L}*${r}`, E2: `=FV(${r},D2,-E1)`, D3: GONE, D4: `=${L}-E2` },
        names: { E1: 'Part of the first instalment that pays back the loan: the instalment minus the first month of interest', E2: 'Loan paid back so far: this part grows with the monthly rate every month', D4: 'Balloon payment: the loan minus the part that is paid back' },
        lib: [
          q('same-part-every-month', 'E2', '=E1*D2', 'You used the same pay-back every month. When the debt falls, the interest falls too, so a bigger part of each instalment pays back the loan.', 'Let the pay-back part grow with the monthly rate, or use PV of the payments left.'),
          q('interest-as-payback', 'E1', `=${L}*${r}`, 'This is the interest part of the first instalment. The part that pays back the loan is the instalment MINUS this interest.', 'Pay-back part = instalment − loan × monthly rate.'),
        ] },
    ];
  },
  'changing-rate': (ex, d) => {
    const R = d.at(/Monthly rent/), r1 = d.at(/rate, first/), y1 = d.at(/Years, first/), r2 = d.at(/rate, second/), y2 = d.at(/Years, second/);
    const F = 'Value each period with its own monthly rate, move block 2 back through the first period with the first rate, and add.';
    const eff = 'You turned the quoted rate into an effective yearly rate and then divided it by 12. "Compounded monthly" already means that the quoted rate / 12 is the monthly rate.';
    const root = 'You took the twelfth root of (1 + quoted rate). That is for an effective yearly rate. "Compounded monthly" means that the monthly rate is simply the quoted rate / 12.';
    const eff1 = `=EFFECT(${r1},12)/12`, eff2 = `=EFFECT(${r2},12)/12`, root1 = `=(1+${r1})^(1/12)-1`, root2 = `=(1+${r2})^(1/12)-1`;
    const M = 'Monthly rate = quoted yearly rate / 12.', noDisc = ' You also added block 2 without moving it back to today. Its value stands at the start of the second period, so it must still be discounted through the first period.';
    const F7 = 'Move block 2 back with PV(first monthly rate, months of the first period, 0, −block 2).';
    return [
      q('effect-both-not-discounted', 'D8', { D2: eff1, D4: eff2, D8: '=D5+D6' }, eff + noDisc, F),
      q('effect-rate-1', 'D2', eff1, eff, M), q('effect-rate-2', 'D4', eff2, eff, M),
      q('root-rate-1', 'D2', root1, root, M), q('root-rate-2', 'D4', root2, root, M),
      q('rate-by-years-1', 'D2', `=${r1}/${y1}`, 'You divided the yearly rate by the number of years. For a monthly rate you divide by the 12 months of one year.', M),
      q('rate-by-years-2', 'D4', `=${r2}/${y2}`, 'You divided the yearly rate by the number of years. For a monthly rate you divide by the 12 months of one year.', M),
      q('second-years-minus', 'D3', `=(${y2}-${y1})*12`, 'You subtracted the years of the first period. The years of the second period are already given on their own.', 'Months of block 2 = years of the second period × 12.'),
      q('all-in-years', 'D7', { D5: `=PV(${r1},${y1},-12*${R})`, D6: `=PV(${r2},${y2},-12*${R})`, D7: `=PV(${r1},${y1},0,-D6)` }, 'You worked in whole years: yearly rates and twelve rents at once. The rent comes every month and the rates are compounded monthly, so everything must be per month.', F),
      q('block1-in-years', 'D5', `=PV(${r1},${y1},-12*${R})`, 'You valued twelve rents as one payment at the end of each year. The rent comes every month, so use the monthly rate and the number of months.', 'Block 1 = PV(first yearly rate / 12, years × 12, −monthly rent).'),
      q('block2-in-years', 'D6', `=PV(${r2},${y2},-12*${R})`, 'You valued twelve rents as one payment at the end of each year. The rent comes every month, so use the monthly rate and the number of months.', 'Block 2 = PV(second yearly rate / 12, years × 12, −monthly rent).'),
      q('block1-plain-sum', 'D5', `=${R}*D1`, 'You only added up the rents of the first period. Later rents are worth less today, so they must be discounted.', 'Block 1 = PV(first yearly rate / 12, years × 12, −monthly rent).'),
      q('block2-plain-sum', 'D6', `=${R}*D3`, 'You only added up the rents of the second period. They must first be valued at the start of the second period with the second rate.', 'Block 2 = PV(second yearly rate / 12, years × 12, −monthly rent).'),
      q('block1-second-rate', 'D5', `=PV(D4,D1,-${R})`, 'You used the second rate for the first period. The first years have their own rate.', 'Use the first yearly rate / 12 for block 1.'),
      q('block1-all-months', 'D5', `=PV(D2,D1+D3,-${R})`, 'You valued the rents of the WHOLE lease with the first rate. Block 1 holds only the rents of the first period.', 'Block 1 = PV(first yearly rate / 12, years of the first period × 12, −monthly rent).'),
      q('block1-second-months', 'D5', `=PV(D2,D3,-${R})`, 'You used the months of the second period for block 1.', 'Block 1 = PV(first yearly rate / 12, years of the first period × 12, −monthly rent).'),
      q('block1-fv', 'D5', `=FV(D2,D1,-${R})`, 'You used FV, which gives the value at the END of the first period. The question asks for the value today.', 'Use PV for block 1.'),
      q('block2-fv', 'D6', `=FV(D4,D3,-${R})`, 'You used FV, which gives the value at the very end of the lease. You need the value at the START of the second period.', 'Use PV for block 2.'),
      q('block2-start-of-month', 'D6', `=PV(D4,D3,-${R},0,1)`, 'You ended PV with type 1, as if the rent came at the start of each month. It comes at the end.', 'Leave the last 1 out of PV.'),
      q('discount-in-years', 'D7', `=PV(D2,${y1},0,-D6)`, 'You moved block 2 back by the number of YEARS, but the rate is per month. The number of months must be used.', F7),
      q('discount-all-yearly', 'D7', `=PV(${r1},${y1},0,-D6)`, 'You moved block 2 back with the yearly rate and years. The rate is compounded monthly, so use the monthly rate and the months.', F7),
      q('discount-simple', 'D7', `=D6/(1+${r1}*${y1})`, 'You moved block 2 back with simple interest (rate × years). Interest is added every month and earns interest too, so the months must be a power.', F7),
      q('discount-one-month-less', 'D7', '=PV(D2,D1-1,0,-D6)', 'You moved block 2 back one month too few. Its value stands at the end of the last month of the first period.', F7),
      q('discount-one-month-more', 'D7', '=PV(D2,D1+1,0,-D6)', 'You moved block 2 back one month too many. PV already puts its value one month before its first rent, which is the end of the first period.', F7),
      q('discount-one-year', 'D7', `=D6/(1+${r1})`, 'You moved block 2 back by one year only. It must go back through the whole first period.', F7),
      q('discount-one-month', 'D7', '=D6/(1+D2)', 'You moved block 2 back by one month only. It must go back through all the months of the first period.', F7),
      q('discount-whole-lease', 'D7', '=PV(D2,D1+D3,0,-D6)', 'You moved block 2 back by the months of the whole lease. Its value stands at the start of the second period, so it goes back only through the first period.', F7),
      q('second-rate-whole-way', 'D7', '=PV(D4,D1+D3,0,-D6)', 'You moved block 2 back by the months of the whole lease and with the second rate. It goes back only through the first period, and there the first rate counts.', F7),
      q('effective-year-1', 'D7', `=D6/(1+EFFECT(${r1},12)/12)^D1`, `${eff} So block 2 was moved back with a rate that is too high.`, F7),
      q('blocks-subtracted', 'D8', '=D5-D7', 'You subtracted the second block. Both blocks are rents the firm receives, so they are added.', F),
      q('only-first', 'D8', '=D5*1', 'You stopped after the first period. The rents of the second period belong to the lease too.', F),
      q('only-second', 'D8', '=D7*1', 'This is only the second period. The rents of the first period belong to the lease too.', F),
      q('whole-sum-grown', 'D8', '=(D5+D6)*(1+D2)^D1', 'You added the blocks and let the sum grow. You need the value today, so block 2 must go back in time, and block 1 is already in today\'s money.', F),
      q('whole-sum-second-rate', 'D8', '=PV(D4,D1,0,-(D5+D6))', 'You added the two blocks first and moved the whole sum back. Block 1 is already in today\'s money. Only block 2 must go back, with the first rate.', F),
      q('average-rate-months', 'D8', `=PV((D2*D1+D4*D3)/(D1+D3),D1+D3,-${R})`, 'You used one average rate for the whole lease. Each rate belongs to its own years, so no average gives the right value.', F),
      { alt: { E1: '=1/(1+D2)^D1', D7: '=D6*E1' }, names: { E1: 'Discount factor of the first period: 1 divided by (1 + first monthly rate) to the power of its months', D7: 'Value of block 2 today: block 2 times the discount factor of the first period' },
        lib: [
          q('factor-second-rate', 'E1', '=1/(1+D4)^D1', 'You used the second rate in the discount factor. Block 2 moves back through the FIRST period, so the first rate counts.', F7),
          q('factor-years', 'E1', `=1/(1+D2)^${y1}`, 'You used the number of years as the power, but the rate is per month.', F7),
          q('factor-second-months', 'E1', '=1/(1+D2)^D3', 'You used the months of the second period as the power. Block 2 moves back through the FIRST period.', F7),
          q('factor-yearly', 'E1', `=1/(1+${r1})^${y1}`, 'You discounted once a year with the yearly rate. The rate is compounded monthly, so use the monthly rate and the months.', F7),
          q('factor-divided', 'D7', '=D6/E1', 'You divided by the discount factor. It is smaller than 1 and already goes back in time, so block 2 must be multiplied by it.', F7),
          q('factor-on-both', 'D8', '=(D5+D6)*E1', 'You multiplied both blocks by the discount factor. Block 1 is already in today\'s money. Only block 2 must go back.', F),
        ] },
    ];
  },
  'ear': (ex, d) => {
    const L = [], bank = (cell, N, qr, m, oq, om, O) => {
      const M = +d.raw[m], OM = +d.raw[om], F = 'Divide the quoted rate by the times per year, add 1, let it grow for all the periods of one year, and take 1 off.', a = (id, w, why, fix = F) => L.push(q(`${N.toLowerCase()}-${id}`, cell, w, why, fix));
      if (!M) {
        for (const [k, w] of [[365, 'day'], [12, 'month'], [4, 'quarter'], [2, 'half-year']]) if (k !== OM) a(`every-${w}`, `=EFFECT(${qr},${k})`, `You added interest once every ${w}. Bank ${N} adds it continuously, that is all the time, so EXP is needed.`, 'Use EXP(quoted rate) − 1.');
        a('exp-twice', `=EXP(EXP(${qr})-1)-1`, 'You turned the rate into an effective rate twice. After the first time it already is the effective yearly rate.', 'Use EXP(quoted rate) − 1 once.');
        a('gain-over-quoted', `=EXP(${qr})-1-${qr}`, 'You subtracted the quoted rate as well. That shows only how much more you earn than the quoted rate.', 'Use EXP(quoted rate) − 1.');
        return;
      }
      a('effect-twice', `=EFFECT(EFFECT(${qr},${m}),${m})`, 'You compounded twice. After the first time the rate already is the effective yearly rate, so it must not go through the formula again.', 'Turn the quoted rate into an effective rate only once.');
      a('effect-then-exp', `=EXP(EFFECT(${qr},${m}))-1`, 'You put the effective rate through EXP as well. It already holds all the interest of the year.');
      a('nominal', `=NOMINAL(${qr},${m})`, 'You used NOMINAL, which goes the other way: from an effective rate to a quoted rate. Here the quoted rate is given.');
      a('effect-divided', `=EFFECT(${qr},${m})/${m}`, 'You divided the effective rate by the number of periods. The answer is the rate for a whole year, so nothing is divided at the end.');
      a('effect-divided-12', `=EFFECT(${qr},${m})/12`, 'You divided the effective rate by 12. The answer is the rate for a whole year, so nothing is divided at the end.');
      a('gain-over-quoted', `=(1+${qr}/${m})^${m}-1-${qr}`, 'You subtracted the quoted rate as well. That shows only how much more you earn than the quoted rate.');
      a('one-period-more', `=(1+${qr}/${m})^(${m}+1)-1`, 'Your power has one period too many. Interest is added exactly as many times as the sheet says.');
      if (M > 12) a('one-period-less', `=(1+${qr}/${m})^(${m}-1)-1`, 'Your power has one period too few. Interest is added exactly as many times as the sheet says.');
      a('rate-100', `=(1+${qr}/100/${m})^${m}-1`, 'You divided the rate by 100, but the cell is already a percent.');
      a('one-plus', `=1+${qr}`, 'You only added 1 to the quoted rate. The interest must be compounded over all the periods of the year, and the 1 comes off at the end.');
      if (OM && OM !== M) {
        a('other-power', `=(1+${qr}/${m})^${om}-1`, `The rate for one period is right, but the power is Bank ${O}'s number of periods. The rate and the power must use the same number of periods.`);
        a('other-divisor', `=(1+${qr}/${om})^${m}-1`, `You divided Bank ${N}'s rate by Bank ${O}'s number of periods, but the power is right. The rate and the power must use the same number of periods.`);
        a('other-divisor-growth', `=(1+${qr}/${om})^${m}`, `There are two slips here. You divided Bank ${N}'s rate by Bank ${O}'s number of periods, and you did not subtract 1 at the end.`);
        a('all-others', `=EFFECT(${oq},${m})`, `You used Bank ${O}'s quoted rate. Each bank needs its own quoted rate.`);
      }
      if (M === 365) {
        for (const k of [250, 251, 252, 255, 260, 261, 360, 364, 366]) {
          const say = k < 300 ? `You counted only ${k} days, the working days of a year. The bank adds interest on every day of the year, also at the weekend.` : `You counted ${k} days. The sheet says 365 times a year.`;
          a(`power-${k}`, `=(1+${qr}/${m})^${k}-1`, `${say} The rate for one day is worked out with 365, so the power must be 365 too.`);
          a(`days-${k}`, `=(1+${qr}/${k})^${k}-1`, say);
          a(`divisor-${k}`, `=(1+${qr}/${k})^${m}-1`, `${say} So the rate for one day is wrong.`);
        }
        for (const [k, w] of [[52, 'week'], [4, 'quarter'], [2, 'half-year'], ...(OM === 12 ? [] : [[12, 'month']])]) if (k !== OM) a(`every-${w}`, `=(1+${qr}/${k})^${k}-1`, `You added interest once every ${w}. Bank ${N} adds it every day.`);
        a('power-52', `=(1+${qr}/${m})^52-1`, 'The rate is for one day, but the power counts the weeks. Use the number of days for both.');
        a('power-30', `=(1+${qr}/${m})^30-1`, 'You compounded over 30 days only. You need the growth of a whole year.');
      } else {
        for (const [k, w] of [[2, 'half-year'], [6, 'two months'], [52, 'week'], [365, 'day'], [360, 'day']]) if (k !== M && k !== OM) a(`${k}-times`, `=(1+${qr}/${k})^${k}-1`, `You added interest once every ${w}, but Bank ${N} does it a different number of times. Use the number in the sheet.`);
        if (M === 12) a('power-1', `=(1+${qr}/${m})^3-1`, 'You compounded over three months only. You need the growth of a whole year.');
      }
    };
    const A = [d.at(/Bank A quoted/), d.at(/Bank A compounding/)], B = [d.at(/Bank B quoted/), d.at(/Bank B compounding/)], F = (N) => `Rate for one period = Bank ${N}'s quoted rate / Bank ${N}'s times per year.`;
    bank('D1', 'A', ...A, ...B, 'B'); bank('D2', 'B', ...B, ...A, 'A');
    const alt = {}, names = {}, lib = [];
    [['A', A, B, 'E1', 'D1'], ['B', B, A, 'E2', 'D2']].forEach(([N, [x, m], [ox, om], e, c]) => {
      if (!+d.raw[m]) return;
      const O = N === 'A' ? 'B' : 'A';
      alt[e] = `=${x}/${m}`; alt[c] = `=(1+${e})^${m}-1`; names[e] = `Rate for one period, Bank ${N}: the quoted rate divided by the times per year`;
      if (+d.raw[om] && d.raw[om] !== d.raw[m]) lib.push(q(`${N}-period-other`, e, `=${x}/${om}`, `You divided Bank ${N}'s rate by the number of periods of Bank ${O}. Each bank has its own number of times per year.`, F(N)));
      lib.push(q(`${N}-period-other-rate`, e, `=${ox}/${m}`, `You used Bank ${O}'s quoted rate. Each bank has its own rate.`, F(N)));
      lib.push(q(`${N}-period-root`, e, `=(1+${x})^(1/${m})-1`, 'You took a root of (1 + quoted rate). A quoted rate is simply divided by the number of times per year.', F(N)));
      lib.push(q(`${N}-period-whole`, e, `=${x}*100/${m}`, 'You used the rate as a whole number, without the percent.', F(N)));
      lib.push(q(`${N}-no-minus`, c, `=(1+${e})^${m}`, 'This is the growth factor. It still holds the 1 for the money you put in. The rate is only the part above 1.', 'Subtract 1 at the end.'));
      lib.push(q(`${N}-times`, c, `=(1+${e})*${m}-1`, 'You multiplied by the number of periods. Interest on interest needs a power.', 'Take 1 plus the rate for one period, repeat this growth for all the periods of the year, and take 1 off.'));
    });
    if (lib.length) L.push({ alt, names, lib });
    return L;
  },
  'fee-loan': (ex, d) => {
    const cash = d.at(/Cash received/), fee = d.at(/Set-up fee/), r = d.at(/yearly rate/), y = d.at(/Years/);
    const F4 = 'Use PMT(yearly rate / 12, years × 12, −(cash + fee)).', F6 = 'First RATE(months, −payment, cash received) for the true monthly rate, then (1 + that rate)^12 − 1.';
    return [
      q('yearly-pmt-over-12', 'D4', `=PMT(${r},${y},-D1)/12`, 'You worked out one payment a YEAR (yearly rate, number of years) and divided it by 12. The loan is paid down every month, so the interest falls every month. PMT must work in months from the start.', F4),
      q('yearly-pmt', 'D4', `=PMT(${r},${y},-D1)`, 'You worked out one payment a YEAR. The question asks for the monthly payment.', F4),
      q('yearly-pmt-no-fee', 'D4', `=PMT(${r},${y},-${cash})/12`, 'There are two slips here. You worked out a yearly payment and divided it by 12, although the loan is paid down every month. And the fee is missing in the debt.', F4),
      q('effect-pmt', 'D4', `=PMT(EFFECT(${r},12)/12,D2,-D1)`, 'You turned the quoted rate into an effective rate before dividing by 12. "Compounded monthly" already means that the quoted rate / 12 is the monthly rate.', F4),
      q('root-pmt', 'D4', `=PMT((1+${r})^(1/12)-1,D2,-D1)`, 'You took the twelfth root of (1 + quoted rate). "Compounded monthly" means that the monthly rate is the quoted rate / 12.', F4),
      q('fee-spread', 'D4', `=PMT(D3,D2,-${cash})+${fee}/D2`, 'You spread the fee evenly over the months without interest. The fee is a part of the debt, so interest is paid on it too.', F4),
      q('fee-twice', 'D4', `=PMT(D3,D2,-(D1+${fee}))`, 'You added the fee twice.', F4),
      q('fee-only', 'D4', `=PMT(D3,D2,-${fee})`, 'You worked out the payment on the fee alone. The debt is the cash plus the fee.', F4),
      q('start-of-month', 'D4', '=PMT(D3,D2,-D1,0,1)', 'You ended PMT with type 1, as if the payments came at the start of each month. They come at the end.', 'Leave the last 1 out of PMT.'),
      q('loan-as-future', 'D4', '=PMT(D3,D2,0,-D1)', 'The debt stands in the place for an amount at the END. That gives a saving plan. The debt exists from today.', F4),
      q('simple-total', 'D4', `=(D1+D1*${r}*${y})/D2`, 'You added simple interest on the whole debt for all the years. The debt falls with every payment, so less and less interest is paid. PMT handles this.', F4),
      q('one-year-only', 'D4', '=PMT(D3,12,-D1)', 'You spread the debt over 12 months only. The loan runs for many years.', F4),
      q('rate-by-years', 'D4', `=PMT(${r}/${y},D2,-D1)`, 'You divided the yearly rate by the number of years. A monthly rate comes from dividing by 12.', F4),
      q('month-more', 'D4', '=PMT(D3,D2+1,-D1)', 'You counted one month too many.', F4),
      q('month-less', 'D4', '=PMT(D3,D2-1,-D1)', 'You counted one month too few.', F4),
      q('equal-plus-interest', 'D4', '=D1/D2+D1*D3', 'You added an equal part of the debt and the first month\'s interest. That is only right for the very first month. In equal payments the interest part falls and the other part rises.', F4),
      q('fee-yearly-rule', 'D6', `=${r}+${fee}/${cash}/${y}`, 'You spread the fee evenly over the years and added it to the quoted rate. That is only a rough guess. The debt falls over time, so the fee costs more per year than that.', F6),
      q('fee-yearly-effect', 'D6', `=EFFECT(${r},12)+${fee}/${cash}/${y}`, 'You added a share of the fee to the effective rate of the quoted rate. That is only a rough guess. The true rate comes from the payments and the cash that was received.', F6),
      q('fee-share-effect', 'D6', `=EFFECT(${r},12)+${fee}/${cash}`, 'You added the whole fee share to one year. The fee is spread over the whole life of the loan.', F6),
      q('quoted-plus-fee-effect', 'D6', `=EFFECT(${r}+${fee}/${cash},12)`, 'You added the fee share to the quoted rate. The true rate comes from the payments and the cash that was received.', F6),
      q('yearly-rate-fn', 'D6', `=RATE(${y},-D4*12,${cash})`, 'You put twelve payments together as one payment at the end of each year. They come every month, so RATE must count in months.', F6),
      q('power-years', 'D6', `=(1+D5)^${y}-1`, 'You used the number of years as the power. The rate is per month, and one year has 12 months.', F6),
      q('power-all', 'D6', '=(1+D5)^D2-1', 'You compounded over the whole life of the loan. The question asks for the rate of ONE year, so the power is 12.', F6),
      q('exp-rate', 'D6', '=EXP(D5*12)-1', 'You used EXP, which is for interest that is added all the time. Here it is added every month.', F6),
      q('times-then-one-year', 'D6', '=(1+D5*12)^12-1', 'You multiplied the monthly rate by 12 and then compounded it 12 times as well. Only the power is needed.', F6),
      q('simple-cost', 'D6', `=(D4*D2-${cash})/${cash}/${y}`, 'You divided all the extra money that is paid by the cash and by the years. That ignores that the debt gets smaller with every payment.', F6),
      q('one-per-cent', 'D6', '=((1+D5)^12-1)*100', 'You multiplied by 100. The cell should hold the plain number, and the % format shows it as a percent.', 'Leave out the *100.'),
      q('start-rate', 'D6', `=(1+RATE(D2,-D4,${cash},0,1))^12-1`, 'You ended RATE with type 1, as if the payments came at the start of each month. They come at the end.', 'Leave the last 1 out of RATE.'),
      q('straight-average', 'D6', '=(D3+D5)*6', 'You averaged the quoted and the true rate. The effective rate uses only the true monthly rate.', F6),
      { alt: { E1: '=D4*D2', E2: '=D5*12', D6: '=EFFECT(E2,12)' }, names: { E1: 'All payments added up', E2: 'True yearly rate before compounding: the true monthly rate times 12', D6: 'Effective annual rate: EFFECT of the true yearly rate with 12 months' },
        lib: [
          q('true-times-years', 'E2', `=D5*${y}`, 'You multiplied the monthly rate by the number of years. One year has 12 months.', 'Yearly rate before compounding = true monthly rate × 12.'),
          q('effect-of-monthly', 'D6', '=EFFECT(D5,12)', 'You put the MONTHLY rate into EFFECT. EFFECT wants the yearly rate and divides it by 12 itself.', 'Use (1 + true monthly rate)^12 − 1, or EFFECT(true monthly rate × 12, 12).'),
          q('effect-of-months', 'D6', '=EFFECT(E2,D2)', 'You told EFFECT that interest is added as many times a year as the loan has months. In one year it is added 12 times.', 'Use EFFECT(true monthly rate × 12, 12).'),
        ] },
    ];
  },
  'growing': (ex, d) => {
    const g = d.at(/increase/), r = d.at(/Discount rate/);
    if (d.has(/Contract years/)) {
      const n = d.at(/Contract years/), F = 'Value = first payment / (r − g) × (1 − ((1 + g)/(1 + r))^years).';
      return [
        q('plain-sum', 'D4', `=D1*${n}`, 'You multiplied the first payment by the years. That leaves out the yearly rise, and later payments are worth less today.', F),
        q('growing-sum', 'D4', `=D1*((1+${g})^${n}-1)/${g}/(1+${r})^${n}`, 'You added up all the payments and moved the whole sum back from the end. Each payment comes at its own time, so each one must be discounted for its own number of years.', F),
        q('difference-rate', 'D4', `=PV(${r}-${g},${n},-D1)`, 'You used PV with the rate minus the growth. That short cut is only right for payments that never stop.', F),
        q('real-rate', 'D4', `=PV((1+${r})/(1+${g})-1,${n},-D1)`, 'You used PV with the rate after growth. That is a good idea, but then the payment must first be moved back by one year of growth.', 'Divide the result by (1 + increase), or use the growing annuity formula.'),
        q('one-year-more', 'D4', `=D2*(1-((1+${g})/(1+${r}))^(${n}+1))`, 'You used one year too many in the power. The contract has exactly the years given.', F),
        q('half-of-two', 'D4', `=PV(${r},${n},-(D1+D1*(1+${g})^(${n}-1))/2)`, 'You used the average of the first and the last payment every year. The payments do not come in that way: the early ones are smaller, and early money is worth more.', F),
        q('g-minus-r', 'D4', `=D1/(${g}-${r})*(1-D3)`, 'You turned the subtraction round: growth minus rate. That makes the value negative.', F),
        q('start-of-year', 'D4', `=D2*(1-D3)*(1+${r})`, 'You let the value grow by one year of the discount rate. The first payment comes at the end of year 1, so the formula already gives the value today.', F),
        { alt: { E1: `=${r}-${g}`, D2: '=D1/E1' }, names: { E1: 'Discount rate minus the yearly increase' },
          lib: [q('gap-plus', 'E1', `=${r}+${g}`, 'You added the growth to the discount rate. Growth makes the payments worth more, so it is subtracted.', 'Use discount rate − yearly increase.')] },
      ];
    }
    const C0 = d.at(/just paid/), F = 'Value = next year\'s rent / (discount rate − yearly increase).';
    const L = [];
    for (const k of [10, 5, 15, 20, 25, 30, 40, 50, 60, 100]) {
      L.push({ ...q(`first-${k}-years`, 'D2', `=D1*(1-((1+${g})/(1+${r}))^${k})/(${r}-${g})`, `You added up only the rents of the first ${k} years. The lease runs for ever, so all the later rents are missing. A table can never be long enough. The growing perpetuity formula adds up all of them.`, F), first: true });
      L.push({ ...q(`first-${k}-years-from-paid`, 'D2', `=${C0}*(1-((1+${g})/(1+${r}))^${k})/(${r}-${g})`, `There are two slips here. Your ${k} years start with the rent that was already paid, so every rent is one rise too low. And the lease runs for ever, so all the later rents are missing.`, F), first: true });
      L.push({ ...q(`flat-${k}-years`, 'D2', `=PV(${r},${k},-D1)`, `You used PV with ${k} equal rents. The rent rises every year, and the lease runs for ever.`, F), first: true });
      L.push({ ...q(`net-rate-${k}-years`, 'D2', `=PV(${r}-${g},${k},-D1)`, `You used the rate minus the growth, but only for ${k} years. The lease runs for ever, so the rent is simply divided by that rate.`, F), first: true });
    }
    return [...L,
      q('one-more-increase', 'D2', `=D1/${r}+${C0}*${g}/${r}`, 'You valued two level payments for ever: next year\'s rent and one more rise. But the rent rises again EVERY year. All these rises are covered only when you divide by the discount rate minus the increase.', F),
      q('increase-once', 'D2', `=${C0}/${r}+${C0}*${g}/(${r}-${g})`, 'You valued the rent as it is now and one rise on its own. The rent rises again every year, so take next year\'s whole rent and divide it by the rate minus the increase.', F),
      q('level-paid-rent', 'D2', `=${C0}/${r}`, 'You divided the rent that was just paid by the discount rate. That is right only for a rent that never changes. Here it rises every year, starting with the next payment.', F),
      q('increase-perpetuity', 'D2', `=${C0}*${g}/(${r}-${g})`, 'You valued only the yearly rise, not the rent itself. The payment on top must be next year\'s whole rent.', F),
      q('increase-perpetuity-level', 'D2', `=${C0}*${g}/${r}`, 'You valued only the first rise, not the rent itself. The payment on top must be next year\'s whole rent.', F),
      q('turned-difference', 'D2', `=D1/(${g}-${r})`, 'You turned the subtraction round: increase minus discount rate. That makes the value negative.', F),
      q('multiplied', 'D2', `=D1*(${r}-${g})`, 'You multiplied by the rate minus the increase. A payment that comes for ever is DIVIDED by that rate.', F),
      q('one-plus-difference', 'D2', `=D1/(1+${r}-${g})`, 'You put a 1 below the line. That discounts one payment for one year. For payments that never stop, divide by the rate minus the increase alone.', F),
      q('ratio-of-rates', 'D2', `=D1*(1+${g})/(1+${r})`, 'You valued a single payment. The rent comes every year for ever.', F),
      q('grown-value', 'D2', `=D1/(${r}-${g})*(1+${r})`, 'You let the value grow by one more year. The formula already gives the value today, one year before the first payment.', F),
      q('whole-percent', 'D2', `=D1/((${r}-${g})*100)`, 'You used the rates as whole numbers, without the percent, so the value is 100 times too small.', F),
      q('rate-times-growth', 'D2', `=D1/(${r}*(1-${g}))`, 'You made the rate smaller by a share of itself. The increase is subtracted from the discount rate as it is.', F),
      q('bigger-increase', 'D2', `=D1/${r}*(1+${g})`, 'You grew the rent by one more year and then treated it as level. It rises every year, so the increase belongs below the line, taken off the discount rate.', F),
      q('increase-plus-paid', 'D1', `=${C0}+${g}`, 'You added the percent itself to the rent. The increase is a percent OF the rent.', 'Next year\'s rent = rent just paid × (1 + yearly increase).'),
      q('increase-minus', 'D1', `=${C0}*(1-${g})`, 'You made the rent smaller. It goes up every year.', 'Next year\'s rent = rent just paid × (1 + yearly increase).'),
      q('increase-monthly', 'D1', `=${C0}*(1+${g}/12)`, 'You divided the yearly increase by 12. The rent goes up by the whole increase once a year.', 'Next year\'s rent = rent just paid × (1 + yearly increase).'),
      q('increase-divided', 'D1', `=${C0}/(1+${g})`, 'You divided by (1 + increase). That gives last year\'s rent. Next year\'s rent is higher.', 'Next year\'s rent = rent just paid × (1 + yearly increase).'),
      { alt: { E1: `=${r}-${g}`, D2: '=D1/E1' }, names: { E1: 'Discount rate minus the yearly increase' },
        lib: [
          q('gap-real-rate', 'E1', `=(1+${r})/(1+${g})-1`, 'You used the "real" rate, (1 + rate) / (1 + increase) − 1. It fits only with the rent that was just paid. Together with next year\'s rent the growth is counted once too often.', 'Use discount rate − yearly increase.'),
          q('gap-plus', 'E1', `=${r}+${g}`, 'You added the increase to the discount rate. Rising rents are worth more, so the increase is subtracted.', 'Use discount rate − yearly increase.'),
          q('gap-turned', 'E1', `=${g}-${r}`, 'You turned the subtraction round. Take the increase off the discount rate.', 'Use discount rate − yearly increase.'),
          q('gap-times', 'D2', '=D1*E1', 'You multiplied by the rate. A payment that comes for ever is divided by the rate.', F),
          q('gap-paid-rent', 'D2', `=${C0}/E1`, 'You used the rent that was just paid. It is already received. The formula needs the NEXT rent.', F),
        ] },
    ];
  },
  'loan-pmt': (ex, d) => {
    const L = d.at(/Amount borrowed/), r = d.at(/rate/), Y = d.at(/Years/), n = d.at(/per year/);
    const F2 = 'Number of payments = years × instalments per year.', F3 = 'Use PMT(yearly rate / 12, years × 12, −loan).', F4 = 'Total interest = instalment × number of payments − loan.';
    return [
      q('yearly-over-12', 'D3', `=PMT(${r},${Y},-${L})/${n}`, 'You worked out one payment a YEAR and divided it into months. The loan is paid down every month, so the interest falls every month. PMT must work in months from the start.', F3),
      q('yearly-payment', 'D3', `=PMT(${r},${Y},-${L})`, 'You worked out one payment a YEAR. The question asks for the monthly instalment.', F3),
      q('rate-times', 'D1', `=${r}*${n}`, 'You multiplied the yearly rate by the instalments per year. The rate for one month is smaller, so you must divide.', 'Monthly rate = yearly rate / instalments per year.'),
      q('rate-days', 'D1', `=${r}/365`, 'You divided the yearly rate by 365 days. The instalments come every month.', 'Monthly rate = yearly rate / instalments per year.'),
      q('one-payment-less', 'D2', `=${Y}*${n}-1`, 'You counted one instalment too few. The first comes one month from now and the last at the end of the loan, so every month has one.', F2),
      q('count-one-year', 'D2', `=${n}`, 'You used the instalments of ONE year. The loan runs for many years.', F2),
      q('one-year-less', 'D2', `=(${Y}-1)*${n}`, 'You left out one year of instalments.', F2),
      q('pmt-over-n', 'D3', `=PMT(D1,D2,-${L})/${n}`, 'You divided the instalment by 12. PMT with a monthly rate already gives the amount for one month.', F3),
      q('pmt-times-n', 'D3', `=PMT(D1,D2,-${L})*${n}`, 'You multiplied the instalment by 12. That is what is paid in one year.', F3),
      q('loan-at-end', 'D3', `=PMT(D1,D2,0,-${L})`, 'The loan stands in the place for an amount at the END. That gives a saving plan. The loan is received today.', F3),
      q('first-month', 'D3', `=${L}/D2+${L}*D1`, 'You added an equal part of the loan and the first month\'s interest. That is right only for the first month. With equal instalments the interest part falls and the other part rises.', F3),
      q('no-interest-plus-year', 'D3', `=${L}*(1+${r})/D2`, 'You added one year of interest and split everything evenly. Interest is paid every month on the debt that is left.', F3),
      q('compound-split', 'D3', `=${L}*(1+${r})^${Y}/D2`, 'You let the whole loan grow for all the years and split it evenly. The debt gets smaller with every instalment, so far less interest is paid.', F3),
      q('average-debt', 'D3', `=(${L}+${L}/2*${r}*${Y})/D2`, 'You worked out the interest on half of the loan, as an average. The debt does not fall in a straight line, so this is only a rough guess.', F3),
      q('interest-one-less', 'D4', `=D3*(D2-1)-${L}`, 'You counted one instalment too few. Every month of the loan has one.', F4),
      q('interest-one-more', 'D4', `=D3*(D2+1)-${L}`, 'You counted one instalment too many.', F4),
      q('interest-turned', 'D4', `=${L}-D3*D2`, 'You subtracted the wrong way round, so the interest is negative. More is paid back than was borrowed.', F4),
      q('interest-monthly-flat', 'D4', `=${L}*D1*D2`, 'You charged interest on the whole loan every month. The debt falls with every instalment, so less and less interest is paid.', F4),
      q('interest-per-year', 'D4', `=(D3*D2-${L})/${Y}`, 'You divided by the years. The question asks for the interest over the WHOLE life of the loan.', F4),
      q('interest-per-month', 'D4', `=D3-${L}/D2`, 'This is the average interest in one month. The question asks for the whole life of the loan.', F4),
      q('interest-compound', 'D4', `=${L}*(1+D1)^D2-${L}`, 'You let the whole loan grow until the end, as if nothing were paid back before. Every instalment makes the debt smaller.', F4),
      q('interest-compound-years', 'D4', `=${L}*(1+${r})^${Y}-${L}`, 'You let the whole loan grow until the end, as if nothing were paid back before. Every instalment makes the debt smaller.', F4),
      q('interest-first-month', 'D4', `=${L}*D1`, 'This is the interest of the first month only.', F4),
      q('interest-first-year', 'D4', `=${L}*${r}`, 'This is one year of interest on the whole loan. The question asks for all the years, and the debt falls over time.', F4),
      q('interest-minus-interest', 'D4', `=(D3-${L}*D1)*D2`, 'You took the first month\'s interest off every instalment. What is left is the first month\'s pay-back, not the interest.', F4),
      q('interest-rate-of-paid', 'D4', `=D3*D2*${r}`, 'You took the rate of everything that is paid. The interest is what is paid above the loan.', F4),
      q('interest-half-loan', 'D4', `=${L}/2*${r}*${Y}`, 'You worked out the interest on half of the loan, as an average. The debt does not fall in a straight line, so this is only a rough guess.', F4),
      q('interest-share', 'D4', `=(D3*D2-${L})/${L}`, 'You divided by the loan. The question asks for the interest in kroner, not as a share.', F4),
      { alt: { E1: '=D3*D2', D4: `=E1-${L}` }, names: { E1: 'Everything that is paid back: instalment times the number of payments', D4: 'Total interest: everything that is paid back minus the amount borrowed' },
        lib: [
          q('paid-years', 'E1', `=D3*${Y}`, 'You multiplied the monthly instalment by the years. There is one every month.', 'Everything paid = instalment × number of payments.'),
          q('paid-one-year', 'E1', `=D3*${n}`, 'You added up the instalments of one year only.', 'Everything paid = instalment × number of payments.'),
          q('paid-one-less', 'E1', '=D3*(D2-1)', 'You left out one instalment.', 'Everything paid = instalment × number of payments.'),
          q('paid-minus-again', 'D4', `=E1-${L}-D3`, 'You also took off one instalment. Only the loan is taken off.', F4),
        ] },
    ];
  },
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), pv0 = d.at(/Value today/), a = [0, 1, 2, 3, 4].map((y) => (y ? d.at(new RegExp('^Payment year ' + y + '$'), 'B') : ''));
    const k = [1, 2, 3, 4].find((y) => !d.raw[a[y]]), kn = [1, 2, 3, 4].filter((y) => y !== k), last = kn[2];
    const sum = (f) => '=' + kn.map(f).join('+'), S = kn.map((y) => a[y]).join('+');
    const F1 = 'Discount every known payment with its own year: payment / (1 + rate)^year.', F2 = 'Missing value today = value today − value today of the known payments.', F3 = `Payment in year ${k} = missing value today × (1 + rate)^${k}.`;
    const early = 'Your years start counting at 0. The first payment comes after ONE year, so every known payment is discounted one year too few.', less = 'You took the rate off for each year (times 1 minus the rate). Discounting means DIVIDING by 1 plus the rate for each year.';
    const L = [
      q('years-from-zero', 'D3', { D1: sum((y) => `${a[y]}/(1+${r})^${y - 1}`), D3: `=D2*(1+${r})^${k - 1}` }, `Your years start counting at 0. The first payment comes after ONE year. So the known payments are discounted one year too few, and the missing one is moved forward one year too few.`, `Number the years 1, 2, 3 and 4. ${F3}`),
      q('one-minus-rate-both', 'D3', { D1: sum((y) => `${a[y]}*(1-${r})^${y}`), D3: `=D2/(1-${r})^${k}` }, `You worked with 1 minus the rate, and divided by it to go forward. Going forward in time means MULTIPLYING by 1 plus the rate for each year.`, F3),
      q('all-one-year-less', 'D1', sum((y) => `${a[y]}/(1+${r})^${y - 1}`), early, F1),
      q('one-minus-rate', 'D1', sum((y) => `${a[y]}*(1-${r})^${y}`), less, F1),
      q('all-one-year-more', 'D1', sum((y) => `${a[y]}/(1+${r})^${y + 1}`), 'You discounted every known payment one year too many. The payment of year 1 goes back one year, and so on.', F1),
      q('all-one-year', 'D1', `=(${S})/(1+${r})`, 'You added the known payments and discounted the sum for one year only. Each payment must go back its own number of years.', F1),
      q('all-four-years', 'D1', `=(${S})/(1+${r})^4`, 'You added the known payments and discounted the sum for four years. Each payment must go back its own number of years.', F1),
      ...(k !== 4 ? [q('all-gap-years', 'D1', `=(${S})/(1+${r})^${k}`, 'You added the known payments and discounted the sum back from the missing year. Each payment must go back its own number of years.', F1)] : []),
      q('all-three-years', 'D1', `=(${S})/(1+${r})^3`, 'You added the known payments and discounted the sum for three years. Each payment must go back its own number of years.', F1),
      q('last-not-discounted', 'D1', sum((y) => (y === last ? a[y] : `${a[y]}/(1+${r})^${y}`)), 'The last known payment is not discounted. It comes in the future too, so it is worth less today.', F1),
      q('no-powers', 'D1', sum((y) => `${a[y]}/((1+${r})*${y})`), 'You multiplied (1 + rate) by the year. Going back several years means dividing by (1 + rate) once for each year, and that is a power.', F1),
      q('grown-known', 'D1', sum((y) => `${a[y]}*(1+${r})^${y}`), 'You multiplied by (1 + rate)^year, which moves the payments forward. To get their value today you must divide.', F1),
      ...kn.map((y) => q(`left-out-${y}`, 'D1', sum((z) => (z === y ? '0' : `${a[z]}/(1+${r})^${z}`)), `The payment of year ${y} is missing in your sum. All three known payments count.`, F1)),
      ...kn.flatMap((y) => [q(`year-${y}-short`, 'D1', sum((z) => `${a[z]}/(1+${r})^${z === y ? z - 1 : z}`), `The payment of year ${y} is discounted one year too few.`, F1), q(`year-${y}-long`, 'D1', sum((z) => `${a[z]}/(1+${r})^${z === y ? z + 1 : z}`), `The payment of year ${y} is discounted one year too many.`, F1)]),
      q('rate-monthly', 'D1', sum((y) => `${a[y]}/(1+${r}/12)^${y}`), 'You divided the rate by 12. The payments come once a year, so use the yearly rate.', F1),
      q('known-added', 'D2', `=${pv0}+D1`, 'You added the known payments to the value today. The value today already holds them, so they must be taken off.', F2),
      q('value-grown', 'D2', `=${pv0}*(1+${r})-D1`, 'You let the value today grow by one year before the subtraction. Both numbers must stand at the same time: today.', F2),
      q('value-grown-gap', 'D2', `=${pv0}*(1+${r})^${k}-D1`, 'You moved the value today to the missing year, but the known payments stand at today. Both must stand at the same time before you subtract.', F2),
      q('grown-one-year', 'D3', `=D2*(1+${r})${k === 1 ? '^2' : ''}`, k === 1 ? 'You moved the missing value forward two years. The payment comes after one year.' : `You moved the missing value forward one year only. The payment comes in year ${k}.`, F3),
      q('grown-times-years', 'D3', `=D2*(1+${r})*${k === 1 ? 4 : k}`, 'You multiplied by the number of years. Going forward in time is a power: times (1 + rate) once for each year.', F3),
      q('forward-one-minus', 'D3', `=D2/(1-${r})^${k}`, 'You divided by 1 minus the rate. Going forward one year means multiplying by 1 PLUS the rate.', F3),
      q('forward-backwards', 'D3', `=D2*(1-${r})^${k}`, 'You multiplied by 1 minus the rate. Going forward one year means multiplying by 1 PLUS the rate.', F3),
      q('forward-monthly', 'D3', `=D2*(1+${r}/12)^${k}`, 'You divided the rate by 12. The years are counted in whole years, so use the yearly rate.', F3),
      q('interest-only', 'D3', `=D2*(1+${r})^${k}-D2`, 'You took the missing value off again, so only the interest is left. The payment is the whole amount.', F3),
      q('missing-negative', 'D3', `=-D2*(1+${r})^${k}`, 'The sign is wrong. The payment must be positive, like the others.', F3),
    ];
    // one present value for each year
    const alt = {}, names = {}, lib = [];
    kn.forEach((y) => { alt['E' + y] = `=${a[y]}/(1+${r})^${y}`; names['E' + y] = `Value today of the year ${y} payment: divided by (1 + rate) to the power ${y}`; });
    alt.D1 = sum((y) => 'E' + y); names.D1 = 'Value today of the known payments: the discounted payments added up';
    const col = (f) => Object.fromEntries(kn.map((y) => ['E' + y, f(y)]));
    lib.push(q('col-early', 'E' + last, col((y) => `=${a[y]}/(1+${r})^${y - 1}`), early, F1), q('col-late', 'E' + last, col((y) => `=${a[y]}/(1+${r})^${y + 1}`), 'You discounted one year too many. The payment of year 1 goes back one year, and so on.', F1), q('col-simple', 'E' + last, col((y) => `=${a[y]}/(1+${r}*${y})`), 'You used simple interest (rate × years). Interest is also earned on interest, so the years must be a power.', F1), q('col-minus', 'E' + last, col((y) => `=${a[y]}*(1-${r})^${y}`), less, F1), q('col-forward', 'E' + last, col((y) => `=${a[y]}*(1+${r})^${y}`), 'You multiplied by (1 + rate)^year, which moves the payment forward. To get the value today you must divide.', F1));
    // everything moved to the missing year
    const gap = sum((y) => (y < k ? `${a[y]}*(1+${r})^${k - y}` : `${a[y]}/(1+${r})^${y - k}`));
    const E7 = `=1+${r}`, f = { alt: { E7, D1: sum((y) => `${a[y]}/E7^${y}`), D3: `=D2*E7^${k}` }, names: { E7: 'Growth of one year: 1 plus the discount rate' },
      lib: [
        q('year-factor-minus', 'E7', `=1-${r}`, 'You used 1 minus the rate. The factor of one year is 1 PLUS the rate. Going back in time you divide by it, going forward you multiply by it.', 'Use 1 + discount rate.'),
        q('year-factor-minus-both', 'D3', { E7: `=1-${r}`, D1: sum((y) => `${a[y]}*E7^${y}`), D3: `=D2/E7^${k}` }, 'You divided by the yearly factor to go forward in time, and multiplied by it to go back. With the right factor, 1 plus the rate, it is the other way round.', F3),
        q('year-factor-monthly', 'E7', `=1+${r}/12`, 'You divided the rate by 12. The payments come once a year.', 'Use 1 + discount rate.'),
      ] };
    return [...L, f, { alt, names, lib }, { alt: { D1: GONE, D2: GONE, E5: `=${pv0}*(1+${r})^${k}`, E6: gap, D3: '=E5-E6' },
      names: { E5: `Value of the whole deal in year ${k}: the value today moved forward ${k} year(s)`, E6: `Value of the known payments in year ${k}: earlier ones moved forward, later ones moved back`, D3: `Cash flow in year ${k}: what is missing in that year` },
      lib: [
        q('gap-value-today', 'E6', `=${kn.map((y) => `${a[y]}/(1+${r})^${y}`).join('+')}`, `You moved the value of the deal to year ${k}, but the known payments stand at today. Both must stand at the same time before you subtract.`, `Move the known payments to year ${k} too, or subtract today and then move the rest forward.`),
        q('gap-plain', 'E6', `=${S}`, `You did not move the known payments. They come in other years, so each must be moved to year ${k} first.`, `Move earlier payments forward and later ones back to year ${k}.`),
        q('gap-turned', 'D3', '=E6-E5', 'You subtracted the wrong way round. The missing payment is what is left after the known ones.', 'Take the known payments off the value of the whole deal.'),
      ] }];
  },
  'perpetuity': (ex, d) => {
    const P = d.at(/Yearly payout/), r = d.at(/Return on the fund/), t = d.at(/First payout in year/), F = 'Value today = (payout / return) / (1 + return)^(first payout year − 1).';
    const off = 'You took the return OFF for each year (times 1 minus the return). Going back one year means DIVIDING by 1 plus the return.';
    return [
      q('one-minus-return', 'D2', `=D1*(1-${r})^(${t}-1)`, off, F),
      q('one-minus-return-full', 'D2', `=D1*(1-${r})^${t}`, 'There are two slips here. You took the return off for each year (times 1 minus the return) instead of dividing by 1 plus the return. And you went back one year too many.', F),
      q('two-years-more', 'D2', `=D1/(1+${r})^(${t}+1)`, 'You went back two years too many. Payout / return already stands one year BEFORE the first payout, so one year less than the payout year is needed, not one more.', F),
      q('simple-off', 'D2', `=D1*(1-${r}*(${t}-1))`, 'You took off the return times the years. That is simple interest. The money grows with interest on interest, so divide by (1 + return)^years.', F),
      q('minus-payouts', 'D2', `=D1-${P}*(${t}-1)`, 'You took off the payouts of the waiting years without discounting them. They would come in later years, so each is worth less today.', F),
      q('minus-payouts-full', 'D2', `=D1-${P}*${t}`, 'You took off undiscounted payouts, and one too many. Payouts of later years are worth less today, and only the years BEFORE the first payout are missing.', F),
      q('divided-by-wait', 'D2', `=D1/(${t}-1)`, 'You divided by the years of waiting. Going back in time means dividing by (1 + return) once for each year.', F),
      q('divided-by-years', 'D2', `=D1/${t}`, 'You divided by the number of years. Going back in time means dividing by (1 + return) once for each year.', F),
      q('not-discounted', 'D2', '=D1', 'You did not move the value back to today. Payout / return is the value one year before the FIRST payout, and that is still years away.', F),
      q('discount-times-years', 'D2', `=D1/((1+${r})*(${t}-1))`, 'You multiplied (1 + return) by the years. Going back several years needs a power.', F),
      q('grown-full', 'D2', `=D1*(1+${r})^${t}`, 'You multiplied, which moves the money into the future. To get the value today you must divide, and one year less is needed.', F),
      q('one-payout-off', 'D2', `=D1/(1+${r})^(${t}-1)-${P}`, 'You took one payout off at the end. The formula already holds exactly the payouts that will be made.', F),
      q('payout-on-top', 'D2', `=D1/(1+${r})^(${t}-1)+${P}`, 'You added one payout at the end. The formula already holds all the payouts, also the first one.', F),
      q('continuous', 'D2', `=D1*EXP(-${r}*(${t}-1))`, 'You used EXP, which is for a return that is added all the time. Here it is added once a year.', F),
      q('rate-100', 'D2', `=D1/(1+${r}/100)^(${t}-1)`, 'You divided the return by 100, but the cell is already a percent.', F),
      q('hundred-years', 'D2', `=PV(${r},100,-${P})/(1+${r})^(${t}-1)`, 'You counted only 100 payouts. The payouts go on for ever.', F),
      q('fifty-years', 'D2', `=PV(${r},50,-${P})/(1+${r})^(${t}-1)`, 'You counted only 50 payouts. The payouts go on for ever.', F),
      q('times-return', 'D1', `=${P}*${r}`, 'You multiplied the payout by the return. A payment that comes for ever is DIVIDED by the rate.', 'Use yearly payout / return.'),
      q('perpetuity-due', 'D1', `=${P}*(1+${r})/${r}`, 'Your value is one payout too high. Payout / return already holds every payout, also the first one, so nothing is added and the payout is not grown.', 'Use yearly payout / return.'),
      q('perpetuity-per-month', 'D1', `=${P}/(${r}/12)`, 'You divided the return by 12. The payouts come once a year, so use the yearly return.', 'Use yearly payout / return.'),
      // a payout from next year on, minus the payouts that will not be made
      { alt: { E1: `=PV(${r},${t}-1,-${P})`, D2: '=D1-E1' },
        names: { E1: 'Value today of the payouts that are NOT made: one for each year before the first payout', D2: 'Value today: payouts for ever from next year on, minus the payouts of the waiting years' },
        lib: [
          q('missing-one-too-many', 'E1', `=PV(${r},${t},-${P})`, 'You took off one payout too many. The payout in the first payout year IS made, so only the years before it are missing.', 'Use first payout year − 1 as the number of missing payouts.'),
          q('missing-one-too-few', 'E1', `=PV(${r},${t}-2,-${P})`, 'You took off one payout too few. Every year before the first payout is missing.', 'Use first payout year − 1 as the number of missing payouts.'),
          q('missing-plain', 'E1', `=${P}*(${t}-1)`, 'You added up the missing payouts without discounting them. They would come in later years, so each is worth less today.', 'Use PV(return, first payout year − 1, −payout).'),
          q('missing-due', 'E1', `=PV(${r},${t}-1,-${P},0,1)`, 'You used type 1, as if the missing payouts came at the start of each year.', 'Leave the last 1 out of PV.'),
          q('missing-added', 'D2', '=D1+E1', 'You added the payouts of the waiting years. They are not made, so they must be taken off.', 'Value today = payout / return − value of the missing payouts.'),
        ] },
      { alt: { E2: `=${t}-1`, E3: `=1+${r}`, D2: '=D1/E3^E2' },
        names: { E2: 'Years to go back: first payout year minus 1', E3: 'Growth of one year: 1 plus the return' },
        lib: [
          q('wait-one-less', 'E2', `=${t}-2`, 'You go back one year too few. Payout / return stands one year before the first payout.', 'Years to go back = first payout year − 1.'),
          q('wait-one-more', 'E2', `=${t}+1`, 'You added a year. Payout / return already stands one year BEFORE the first payout, so one year must be taken off.', 'Years to go back = first payout year − 1.'),
          q('year-minus', 'E3', `=1-${r}`, off, 'Use 1 + return and divide by it.'),
          q('year-monthly', 'E3', `=1+${r}/12`, 'You divided the return by 12. It is earned once a year here.', 'Use 1 + return.'),
          q('forward-here', 'D2', '=D1*E3^E2', 'You multiplied, which moves the money into the future. To get the value today you must divide.', F),
          q('no-power-here', 'D2', '=D1/(E3*E2)', 'You multiplied by the years. Going back several years needs a power.', F),
        ] },
      { alt: { D1: GONE, E4: `=${P}/(1+${r})^(${t}-1)`, D2: `=E4/${r}` },
        names: { E4: 'One payout moved back by the years of waiting', D2: 'Value today: the payout that was moved back, divided by the return' },
        lib: [
          q('stopped-at-perpetuity', 'D2', `=${P}/${r}`, 'You stopped after payout / return. That is the value one year before the FIRST payout, and that is still years away. It must be moved back to today.', F),
          q('back-full', 'E4', `=${P}/(1+${r})^${t}`, 'You went back one year too many. Dividing by the return already counts from one year before the first payout.', F),
          q('back-less', 'E4', `=${P}/(1+${r})^(${t}-2)`, 'You went back one year too few.', F),
        ] },
    ];
  },
  'retirement': (ex, d) => {
    const W = d.at(/Yearly amount/), N = d.at(/Years in retirement/), r = d.at(/Return on/), age = d.at(/Age today/), ret = d.at(/Retirement age/);
    const F1 = 'Amount needed = PV(return, years in retirement, −yearly amount).', F2 = 'Number of deposits = retirement age − age today.', F3 = 'Use PMT(return, number of deposits, 0, −amount needed).';
    return [
      q('need-saving-years', 'D1', `=PV(${r},${ret}-${age},-${W})`, 'You used the years of SAVING. The money must last for the years in retirement.', F1),
      q('need-one-less', 'D1', `=PV(${r},${N}-1,-${W})`, 'You counted one withdrawal too few. There is one for every year in retirement.', F1),
      q('need-one-payment', 'D1', `=PV(${r},${N},0,-${W})`, 'The yearly amount stands in the place for ONE amount at the end. It is taken out every year.', F1),
      q('need-to-today', 'D1', `=PV(${r},${N},-${W})/(1+${r})^(${ret}-${age})`, 'You moved the amount back to today. The question asks what must be in the account on the day of retirement.', F1),
      q('need-sum-one-go', 'D1', `=${W}*${N}/(1+${r})^${N}`, 'You added up the withdrawals and moved the whole sum back in one go. Each withdrawal comes at its own time.', F1),
      q('need-sum-return', 'D1', `=${W}*${N}*(1-${r})`, 'You added up the withdrawals and took the return off once. The money earns a return every year, so each withdrawal must be discounted for its own years.', F1),
      q('need-sum-one-year', 'D1', `=${W}*${N}/(1+${r})`, 'You added up the withdrawals and discounted them for one year only. Each withdrawal must be discounted for its own years.', F1),
      q('need-monthly', 'D1', `=PV(${r}/12,${N}*12,-${W}/12)`, 'You worked in months. The money is taken out once a year and the return is per year.', F1),
      q('need-month-rate', 'D1', `=PV(${r}/12,${N},-${W})`, 'You divided the return by 12, but the years are counted in years.', F1),
      q('need-simple', 'D1', `=${W}*${N}/(1+${r}*${N})`, 'You used simple interest on the whole sum. Each withdrawal must be discounted for its own years, with interest on interest.', F1),
      q('need-only-return', 'D1', `=${W}*(1+${r})^${N}`, 'You let ONE yearly amount grow. The question asks what is needed to pay out the amount every year.', F1),
      q('need-plus-one', 'D1', `=${W}+PV(${r},${N},-${W})`, 'You added one more withdrawal at the start. The first one comes a year after retirement.', F1),
      q('need-ages', 'D1', `=PV(${r},${ret}+${N},-${W})`, 'You added the retirement age to the years. Only the number of years in retirement counts.', F1),
      q('count-from-birth', 'D2', `=${age}`, 'You used the age of today as the number of deposits. The deposits run from now until retirement.', F2),
      q('count-until-end', 'D2', `=${ret}+${N}-${age}`, 'You also counted the years in retirement. Deposits are made only until retirement.', F2),
      q('count-minus-retirement', 'D2', `=${ret}-${age}-${N}`, 'You took the years in retirement off. Deposits are made in all the years until retirement.', F2),
      q('count-months', 'D2', `=(${ret}-${age})*12`, 'You counted months. There is one deposit a year.', F2),
      q('today-split', 'D3', `=D1/(1+${r})^D2/D2`, 'You moved the goal back to today and split it evenly over the years. That would be right only if all the deposits were made today. They are spread over the years, so the later ones earn less interest and each must be bigger.', F3),
      q('split-one-year', 'D3', `=D1/D2/(1+${r})`, 'You split the goal evenly and took one year of interest off. Each deposit earns interest for a different number of years.', F3),
      q('split-minus-interest', 'D3', `=D1/D2*(1-${r})`, 'You split the goal evenly and took one year of interest off. Each deposit earns interest for a different number of years.', F3),
      q('split-half-time', 'D3', `=D1/D2/(1+${r})^(D2/2)`, 'You let all the deposits grow for half of the time, as an average. Interest on interest is not an average, so each deposit must grow for its own years.', F3),
      q('split-simple', 'D3', `=D1/(D2*(1+${r}*D2/2))`, 'You used simple interest for half of the time. Each deposit grows with interest on interest for its own years.', F3),
      q('interest-of-goal', 'D3', `=D1*${r}`, 'You took one year of return on the goal. That is not what must be saved each year.', F3),
      q('save-plain-sum', 'D3', `=PMT(${r},D2,0,-${W}*${N})`, 'You saved for the plain sum of all the withdrawals. The money left in the account still earns a return in retirement, so less is needed.', F3),
      q('save-one-year', 'D3', `=PMT(${r},D2,0,-${W})`, 'You saved for ONE yearly amount. The goal is the whole amount that is needed at retirement.', F3),
      q('withdraw-over-years', 'D3', `=${W}*${N}/D2`, 'You split all the withdrawals evenly over the years of saving. That leaves out all the interest.', F3),
      q('save-sign', 'D3', `=PMT(${r},D2,0,D1)`, 'The deposit comes out negative, because PMT shows money you pay as a minus. Put a minus in front of the goal.', F3),
      q('save-whole-rate', 'D3', `=PMT(${r}*100,D2,0,-D1)`, 'You used the return as a whole number, without the percent.', F3),
      q('save-both', 'D3', `=PMT(${r},D2,-D1,-D1)`, 'You put the goal into two places in PMT: today and at the end. It is needed only at the end.', F3),
      q('save-over-12', 'D3', `=PMT(${r},D2,0,-D1)/12`, 'You divided by 12. The question asks for the deposit of one year.', F3),
      q('save-as-fv', 'D3', `=D1/FV(${r},D2-1,-1)`, 'You counted one deposit too few.', F3),
      q('save-withdraw-pv', 'D3', `=PV(${r},D2,0,-D1)/${N}`, 'You moved the goal back to today and divided it by the years in retirement. The deposits are spread over the years of saving.', F3),
      { alt: { E1: `=(1+${r})^D2`, E2: `=(E1-1)/${r}`, D3: '=D1/E2' },
        names: { E1: 'Growth over the years of saving: (1 + return) to the power of the number of deposits', E2: 'What deposits of 1 a year grow to: (growth − 1) divided by the return', D3: 'Annual deposit: amount needed divided by what deposits of 1 a year grow to' },
        lib: [
          q('sf-no-minus', 'E2', `=E1/${r}`, 'You forgot to subtract 1 from the growth before dividing by the return.', 'Use ((1 + return)^deposits − 1) / return.'),
          q('sf-no-rate', 'E2', '=E1-1', 'You did not divide by the return.', 'Use ((1 + return)^deposits − 1) / return.'),
          q('sf-present', 'E2', `=(1-1/E1)/${r}`, 'You used the factor for the value TODAY of yearly payments. The deposits must grow to a goal in the future.', 'Use ((1 + return)^deposits − 1) / return.'),
          q('sf-short', 'E1', `=(1+${r})^(D2-1)`, 'You used one year too few in the power.', 'Use the number of deposits as the power.'),
          q('sf-simple', 'E1', `=1+${r}*D2`, 'You used simple interest. Interest on interest needs a power.', 'Use (1 + return)^deposits.'),
          q('sf-times', 'D3', '=D1*E2', 'You multiplied by the factor. The deposit is much smaller than the goal, so you must divide.', 'Annual deposit = amount needed / factor.'),
        ] },
      { alt: { E3: `=(1-(1+${r})^(-${N}))/${r}`, D1: `=${W}*E3` },
        names: { E3: 'Value of 1 a year during retirement: (1 − (1 + return)^(−years)) divided by the return', D1: 'Amount needed at retirement: the yearly amount times the value of 1 a year' },
        lib: [
          q('af-no-rate', 'E3', `=1-(1+${r})^(-${N})`, 'You did not divide by the return.', 'Use (1 − (1 + return)^(−years)) / return.'),
          q('af-lost-minus', 'E3', `=(1-(1+${r})^${N})/${r}`, 'The power has lost its minus sign, so the factor is negative.', 'Use (1 − (1 + return)^(−years)) / return.'),
          q('af-no-one', 'E3', `=(1+${r})^(-${N})/${r}`, 'You left out the "1 −". So you valued the payments AFTER the retirement years.', 'Use (1 − (1 + return)^(−years)) / return.'),
          q('af-future', 'E3', `=((1+${r})^${N}-1)/${r}`, 'You used the factor for a value at the END of the years. The amount is needed at the start of retirement.', 'Use (1 − (1 + return)^(−years)) / return.'),
        ] },
    ];
  },
  'savings': (ex, d, ref) => {
    const C = d.at(/Yearly deposit/), r = d.at(/Return on the account/), n = d.at(/Number of years/), due = ref.cells.D3 !== undefined, fv = due ? 'D2' : 'D1', pv = due ? 'D3' : 'D2';
    const F1 = 'Use FV(return, years, −deposit).' + (due ? ' Then multiply by (1 + return), because the deposits come at the start of the year.' : ''), F2 = 'Value today = amount at the end / (1 + return)^years.';
    return [
      q('average-time', 'D1', `=${C}*${n}*(1+${r})^(${n}/2)`, 'You added up all the deposits and let the sum grow for half of the time, as an average. Growth with interest on interest is not an average: the early deposits earn much more than the late ones lose.', F1),
      q('average-time-less', 'D1', `=${C}*${n}*(1+${r})^((${n}-1)/2)`, 'You added up all the deposits and let the sum grow for an average time. Growth with interest on interest is not an average: the early deposits earn much more than the late ones lose.', F1),
      q('sum-grown-full', 'D1', `=${C}*${n}*(1+${r})^${n}`, 'You added up all the deposits and let them grow for all the years. Only the first deposits are in the account that long.', F1),
      q('sum-one-year', 'D1', `=${C}*${n}*(1+${r})`, 'You added up all the deposits and added one year of interest. The early deposits earn interest for many years.', F1),
      q('sum-simple', 'D1', `=${C}*${n}*(1+${r}*${n})`, 'You used simple interest, and on all the deposits for the whole time. Each deposit grows for its own years, with interest on interest.', F1),
      q('sum-simple-half', 'D1', `=${C}*${n}*(1+${r}*${n}/2)`, 'You used simple interest for half of the time. Interest is also earned on interest, so the account grows much more.', F1),
      q('each-simple', 'D1', `=${C}*${n}+${C}*${r}*${n}*(${n}-1)/2`, 'You gave each deposit simple interest for its own years. Interest is also earned on interest, so the account grows much more.', F1),
      q('interest-sum', 'D1', `=${C}*${n}*${r}`, 'You took the return of the sum of the deposits. That is one year of interest, without the deposits themselves.', F1),
      q('forever', 'D1', `=${C}/${r}`, 'You divided the deposit by the return. That is the value of payments that never stop.', F1),
      q('one-with-one', 'D1', `=(1+${r})^${n}`, 'You worked out how much 1 krone grows. The yearly deposits are missing.', F1),
      q('factor-only', 'D1', `=((1+${r})^${n}-1)/${r}`, 'This is what deposits of 1 krone a year grow to. It must still be multiplied by the deposit.', F1),
      q('one-deposit-interest', 'D1', `=${C}*(1+${r})^${n}-${C}`, 'This is the interest on ONE deposit. There is a deposit every year.', F1),
      q('bracket-lost', 'D1', `=${C}*((1+${r})^${n}-1/${r})`, 'A bracket is missing: only the 1 is divided by the return. The whole (growth − 1) must be divided.', 'Write deposit*((1+return)^years-1)/return, or use FV.'),
      q('divided-one-plus', 'D1', `=${C}*((1+${r})^${n}-1)/(1+${r})`, 'You divided by (1 + return). In the formula you divide by the return alone.', F1),
      q('months', 'D1', `=FV(${r}/12,${n}*12,-${C}/12)`, 'You split the year into months. There is one deposit a year, and the return is per year.', F1),
      q('months-full', 'D1', `=FV(${r}/12,${n}*12,-${C})`, 'You counted a full deposit every MONTH. There is one deposit a year.', F1),
      q('month-rate', 'D1', `=FV(${r}/12,${n},-${C})`, 'You divided the return by 12 but counted in years. Both must be per year.', F1),
      ...(due ? [] : [q('minus-deposits', 'D1', `=FV(${r},${n},-${C})-${C}*${n}`, 'You took the deposits off, so only the interest is left. The question asks for everything in the account.', F1)]),
      q('plain-deposits', pv, `=${C}*${n}`, 'You added up the deposits as they are. They come in later years, so each is worth less today.', F2),
      q('plain-back', pv, `=${C}*${n}/(1+${r})^${n}`, 'You added up the deposits without interest and moved that sum back. Start from the amount that is really in the account at the end.', F2),
      q('back-one-year', pv, `=${fv}/(1+${r})`, 'You moved the amount back one year only. It stands at the end of all the years.', F2),
      q('back-minus', pv, `=${fv}*(1-${r})^${n}`, 'You took the return off for each year (times 1 minus the return). Going back one year means DIVIDING by 1 plus the return.', F2),
      q('back-times-years', pv, `=${fv}/((1+${r})*${n})`, 'You multiplied (1 + return) by the years. Going back several years needs a power.', F2),
      q('back-monthly', pv, `=${fv}/(1+${r}/12)^(${n}*12)`, 'You went back in months. The return is per year and is added once a year.', F2),
      q('back-half', pv, `=${fv}/(1+${r})^(${n}/2)`, 'You went back only half of the time. The amount stands at the end of all the years.', F2),
      q('back-annuity', pv, `=PV(${r},${n},-${fv})`, 'The amount at the end stands in the place for a payment that comes EVERY year. It is there only once, at the end.', 'Use PV(return, years, 0, −amount at the end), or divide by (1 + return)^years.'),
      q('back-minus-deposits', pv, `=${fv}-${C}*${n}`, 'You took the deposits off the amount at the end. That is the interest that was earned, not the value today.', F2),
      q('back-sign', pv, `=PV(${r},${n},0,${fv})`, 'The value today comes out negative, because PV turns the sign round. Put a minus in front of the amount.', F2),
      q('back-exp', pv, `=${fv}*EXP(-${r}*${n})`, 'You used EXP, which is for a return that is added all the time. Here it is added once a year.', F2),
      q('back-forever', pv, `=${C}/${r}`, 'You divided the deposit by the return. That is the value of payments that never stop.', F2),
      { alt: { E1: `=(1+${r})^${n}`, E2: `=(E1-1)/${r}`, D1: `=${C}*E2`, [pv]: `=${fv}/E1` },
        names: { E1: 'Growth over all the years: (1 + return) to the power of the years', E2: 'What deposits of 1 a year grow to: (growth − 1) divided by the return' },
        lib: [
          q('af-no-minus', 'E2', `=E1/${r}`, 'You forgot to subtract 1 from the growth before dividing by the return.', 'Use ((1 + return)^years − 1) / return.'),
          q('af-no-rate', 'E2', '=E1-1', 'You did not divide by the return.', 'Use ((1 + return)^years − 1) / return.'),
          q('af-present', 'E2', `=(1-1/E1)/${r}`, 'This factor gives the value TODAY of yearly payments. Here you need the amount at the END.', 'Use ((1 + return)^years − 1) / return.'),
          q('growth-short', 'E1', `=(1+${r})^(${n}-1)`, 'You used one year too few in the power.', 'Use the number of years as the power.'),
          q('growth-extra', 'E1', `=(1+${r})^(${n}+1)`, 'You used one year too many in the power.', 'Use the number of years as the power.'),
          q('growth-simple', 'E1', `=1+${r}*${n}`, 'You used simple interest. Interest on interest needs a power.', 'Use (1 + return)^years.'),
          q('back-multiplied', pv, `=${fv}*E1`, 'You multiplied by the growth. To go back to today you must divide.', F2),
        ] },
    ];
  },
};

// ---- round 2 ----
// Still more mistakes: words read wrongly, home-made shortcuts, methods from another chapter. OWN = entries that are
// looked for only in the cell of their own step. DROP = entries whose place is taken by more exact ones.
const OWN = { perpetuity: ['wait-one-more'], growing: ['grown-with-discount-rate', 'gap-turned-round'] }, DROP = { savings: ['grown-twice'], 'fee-loan': ['rate-positive-payment'], perpetuity: ['two-years-more', 'stopped-at-perpetuity'] };
const NEW = {
  'balloon': (ex, d) => {
    const L = d.at(/^Loan/), r = d.at(/Interest per month/), m = d.at(/Months in the payment schedule/), y = d.at(/Agreement ends after/);
    const F1 = 'Use PMT(monthly rate, months in the schedule, −loan).', F4 = 'Balloon = PV(monthly rate, payments left, −monthly payment).';
    const yr = 'You followed the debt year by year: 12 months of interest at once, and the 12 instalments taken off only at the end of each year. But an instalment is paid every MONTH, so the debt falls all through the year and less interest is charged.';
    const again = ' You also took off one more instalment at the end. The last instalment of the agreement was already counted.';
    return [
      q('year-table', 'D4', `=FV(${r}*12,${y},12*D1,-${L})`, yr, F4),
      q('year-table-minus-one', 'D4', `=FV(${r}*12,${y},12*D1,-${L})-D1`, `There are two slips. ${yr}${again}`, F4),
      q('year-table-plus-one', 'D4', `=FV(${r}*12,${y},12*D1,-${L})+D1`, `There are two slips. ${yr} You also added one instalment at the end. The balloon is only what is still owed.`, F4),
      q('year-table-effective', 'D4', `=FV((1+${r})^12-1,${y},12*D1,-${L})`, yr, F4),
      q('year-table-effective-minus', 'D4', `=FV((1+${r})^12-1,${y},12*D1,-${L})-D1`, `There are two slips. ${yr}${again}`, F4),
      q('plain-rest-over-power', 'D4', `=D1*D3/(1+${r})^D3`, 'You added up the instalments that are left and moved the whole sum back from the very last month. Most of them come earlier than that, so each one must be moved back by its own number of months.', F4),
      q('plain-rest-half', 'D4', `=D1*D3/(1+${r})^(D3/2)`, 'You added up the instalments that are left and moved the sum back over half of the time, as an average. That is only a rough guess: each instalment must be moved back by its own number of months.', F4),
      q('paid-grown', 'D4', `=FV(${r},D2,-D1)`, 'This is what the instalments already paid have grown to. The balloon is the part of the loan that is NOT paid yet.', F4),
      q('balloon-share-plus', 'D4', `=${L}*D3/${m}+D1`, 'You took the share of the months that are left and added one instalment. In the first years most of each instalment is interest, so the loan falls more slowly than the months.', F4),
      q('balloon-principal-share', 'D4', `=${L}-${L}*${y}/${m}`, 'You took YEARS out of MONTHS, and you let the loan fall by the same amount every month. In the first years most of each instalment is interest, so much less is paid back.', F4),
      q('balloon-new-payment', 'D4', `=PMT(${r},D3,-D1)`, 'You used PMT, which gives the size of a regular payment. The balloon is ONE amount: what all the instalments that are left are worth on the pay-off day. That is a present value.', F4),
      q('pmt-schedule-minus-term', 'D1', `=PMT(${r},${m}-${y},-${L})`, 'You took the years of the agreement off the months of the schedule. The instalment is set as if the loan ran for the whole schedule, so nothing is taken off.', F1),
      q('pmt-schedule-plus-term', 'D1', `=PMT(${r},${m}+${y}*12,-${L})`, 'You added the months of the agreement to the schedule. The agreement is a part of the schedule, not extra time.', F1),
    ];
  },
  'changing-rate': (ex, d) => {
    const R = d.at(/Monthly rent/), r1 = d.at(/rate, first/), y1 = d.at(/Years, first/), r2 = d.at(/rate, second/), y2 = d.at(/Years, second/);
    const F = 'Value each period with its own monthly rate, move block 2 back through the first period with the first rate, and add.', F7 = 'Move block 2 back with PV(first monthly rate, months of the first period, 0, −block 2).';
    const own = 'You moved block 2 back over its OWN months with its own rate. PV has already done that. Its value stands at the START of the second period, so what is missing is the way back through the FIRST period, with the rate and the months of the first period.';
    return [
      q('discount-own-factor', 'D7', '=D6/(1+D4)^D3', own, F7),
      q('discount-both-periods', 'D7', '=D6/(1+D2)^D1/(1+D4)^D3', 'You moved block 2 back through both periods. PV has already moved the rents back to the start of the second period, so only the first period is left.', F7),
      q('discount-mixed-rate', 'D7', '=D6/(1+(D2+D4)/2)^D1', 'You used the average of the two rates to move block 2 back. On the way back to today the money passes only the first period, so only the first rate counts.', F7),
      q('block2-whole-lease', 'D6', `=PV(D4,D1+D3,-${R})`, 'You counted the months of the whole lease in block 2. Block 2 holds only the rents of the SECOND period. The first rents are already in block 1.', 'Use the months of the second period only.'),
      q('block2-first-months', 'D6', `=PV(D4,D1,-${R})`, 'You used the months of the first period for block 2. Block 2 holds the rents of the second period, so its own months must be counted.', 'Use the months of the second period.'),
      q('block2-one-rent', 'D6', `=PV(D4,D3,0,-${R})`, 'You valued only ONE rent at the end of the second period. The rent is paid every month.', 'Put the rent in the place for the payment every period.'),
      q('rate2-difference', 'D4', `=(${r1}-${r2})/12`, 'You took the difference between the two rates. The second rate is a full rate of its own, so it is used as it is.', 'Monthly rate = quoted yearly rate / 12.'),
      q('rate2-sum', 'D4', `=(${r1}+${r2})/12`, 'You added the two rates. In the second period only the second rate counts.', 'Monthly rate = quoted yearly rate / 12.'),
      q('months-whole-1', 'D1', `=(${y1}+${y2})*12`, 'You counted the months of the whole lease. The first rate is only used in the first period.', 'Months of the first period = years of the first period × 12.'),
      q('months-swapped', 'D8', { D1: `=${y2}*12`, D3: `=${y1}*12`, D5: `=PV(D2,D1,-${R})`, D6: `=PV(D4,D3,-${R})`, D7: '=PV(D2,D1,0,-D6)', D8: '=D5+D7' }, 'You swapped the years of the two periods. Each rate belongs to its own number of years.', F),
      q('average-of-two-values', 'D8', `=(PV(D2,D1+D3,-${R})+PV(D4,D1+D3,-${R}))/2`, 'You valued the whole lease once with each rate and took the average. But each rate belongs only to its own years, and the early rents count more than the late ones.', F),
      q('average-weighted-values', 'D8', `=(${y1}*PV(D2,D1+D3,-${R})+${y2}*PV(D4,D1+D3,-${R}))/(${y1}+${y2})`, 'You valued the whole lease once with each rate and took an average weighted by the years. But each rate belongs only to its own rents, so you need one block for each period.', F),
      q('average-of-blocks', 'D8', '=(D5+D7)/2', 'You took the average of the two blocks. They are two different groups of rents, and the tenant pays both, so they are added.', F),
      q('first-block-discounted', 'D8', '=D5/(1+D2)^D1+D6', 'You moved block 1 back and left block 2 as it is. It is the other way round: block 1 starts today, and block 2 starts only after the first period.', F),
      q('lease-plus-nothing', 'D8', `=PV(D2,D1,-${R},-${R}*D3)`, 'You added up the rents of the second period without any discounting. They are spread over the second period, so each must first be moved back with the second rate.', F),
      q('rate-switched-on-top', 'D8', `=D5+PV(D2+D4,D1,0,-D6)`, 'You added the two monthly rates to move block 2 back. On the way back through the first period only the first rate counts.', F),
    ];
  },
  'ear': (ex, d, ref) => {
    const L = [], cont = 'the bank adds interest all the time', bank = (cell, N, qr, m) => {
      const M = +d.raw[m], F = M ? 'Divide the quoted rate by the times per year, add 1, let it grow for all the periods of one year, and take 1 off.' : 'Use EXP(quoted rate) − 1.';
      const a = (id, w, why, fix = F) => L.push(q(`${N.toLowerCase()}-${id}`, cell, w, why, fix));
      const g = M ? `(1+${qr}/${m})^${m}` : `EXP(${qr})`;
      a('rate-on-rate', `=${qr}+${qr}*${qr}`, 'You added a full year of interest on the whole year\'s interest (rate × rate). But the interest is earned little by little during the year, so most of it earns for only a part of the year. That makes your rate too high.');
      a('rate-on-rate-half', `=${qr}+${qr}*${qr}/2`, 'You added half a year of interest on the interest, as an average. That is only a rough guess. The exact rate depends on how often interest is added, and it also holds interest on that interest.');
      if (M) a('gain-over-end', `=1-1/${g}`, 'You divided the interest of the year by the balance at the END of the year. A rate shows what you earn on the money you PUT IN, so you must divide by the amount at the start.', 'Rate = balance after one year / amount put in − 1.');
      a('square-year', `=${g}^2-1`, 'You let the money grow for two years. The effective ANNUAL rate is the growth of one year.');
      a('half-year-only', `=${g}^(1/2)-1`, 'You let the money grow for only half a year. The effective ANNUAL rate is the growth of one whole year.');
      a('ear-over-quoted', `=(${g}-1)/${qr}`, 'You divided the effective rate by the quoted rate. That only shows how many times bigger it is. The question asks for the effective rate itself.');
      if (!M) { a('one-plus-over', `=1/(1-${qr})-1`, `You divided by 1 minus the rate. That is what you get when interest is taken off at the start. Here ${cont}, so EXP is needed.`); a('ten-thousand', `=(1+${qr}/1000)^1000-1`, `You added interest 1,000 times a year. That comes close, but ${cont}, so the exact way is EXP.`); return; }
      for (const k of [3, 4, 5]) a(`rate-rounded-${k}`, `=(1+ROUND(${qr}/${m},${k}))^${m}-1`, 'You rounded the rate for one period. This small number is used many times in the power, so the rounding moves the answer.', 'Let the cell divide the quoted rate by the times per year, without rounding.');
      a('period-extra', `=${qr}+${qr}/${m}`, 'You added the interest of one more period to the quoted rate. Compounding means that every period also earns interest on the interest so far, so you need a power.');
      a('period-on-period', `=${qr}*(1+${qr}/${m})`, 'You let the quoted rate grow for only one period. Interest is added many times a year, so you need a power with all the periods.');
      a('power-on-rate', `=1+(${qr}/${m})^${m}-1`, 'The power stands only on the small rate. The whole bracket (1 + rate for one period) grows every period, so the power must stand on the bracket.');
      a('divided-minus', `=(1-${qr}/${m})^(-${m})-1`, 'You divided by 1 minus the rate for one period. The money GROWS by 1 plus this rate in every period.');
      if (M > 2) { a('twice-count', `=(1+${qr}/${m})^(2*${m})-1`, 'You counted two years of periods. The effective ANNUAL rate is the growth of one year.'); a('half-count', `=(1+${qr}/${m})^(${m}/2)-1`, 'You counted the periods of half a year. The effective ANNUAL rate is the growth of one whole year.'); }
    };
    const c = (re) => d.at(re);
    bank(ref.answers[0], 'A', c(/Bank A quoted/), c(/Bank A comp/)); bank(ref.answers[1], 'B', c(/Bank B quoted/), c(/Bank B comp/));
    const qa = c(/Bank A quoted/), qb = c(/Bank B quoted/);
    [['a', ref.answers[0]], ['b', ref.answers[1]]].forEach(([k, cell]) => { L.push(q(`${k}-average-banks`, cell, `=(${qa}+${qb})/2`, 'You took the average of the two banks. Each account pays its own rate, so each bank is worked out by itself.', 'Use the quoted rate of this bank, with its own compounding.'), q(`${k}-difference-banks`, cell, `=${qa}-${qb}`, 'You took the difference between the two quoted rates. First find what each account really pays, then compare.', 'Use the quoted rate of this bank, with its own compounding.')); });
    return L;
  },
  'fee-loan': (ex, d) => {
    const cash = d.at(/Cash received/), fee = d.at(/Set-up fee/), r = d.at(/yearly rate/), y = d.at(/Years/);
    const F4 = 'Use PMT(yearly rate / 12, years × 12, −(cash + fee)).', F6 = 'First RATE(months, −payment, cash received) for the true monthly rate, then (1 + that rate)^12 − 1.';
    const F = 'Rate for one month × 12 is only the quoted way.';
    return [
      q('h9-debt-grown', 'D1', `=${cash}*(1+${r})`, 'You added one year of interest to the loan. The debt on day one is only the cash you received plus the fee. The interest comes later, in the instalments.', 'Add the set-up fee to the cash received.'),
      q('h9-root-monthly', 'D3', `=(1+${r})^(1/12)-1`, 'You took the twelfth root of (1 + quoted rate). "Compounded monthly" means that the monthly rate is simply the quoted yearly rate divided by 12.', 'Divide the quoted yearly rate by 12.'),
      q('fee-as-rate', 'D4', `=PMT((${r}+${fee}/${cash})/12,D2,-${cash})`, 'You turned the fee into extra interest for every year. The fee is charged only once. It is added to the debt on day one.', F4),
      q('fee-as-rate-spread', 'D4', `=PMT((${r}+${fee}/${cash}/${y})/12,D2,-${cash})`, 'You turned the fee into a little extra interest every year. But the fee is added to the debt on day one, so the debt grows and the rate stays the same.', F4),
      q('fee-at-end', 'D4', `=PMT(D3,D2,-${cash},-${fee})`, 'You put the fee in the last place of PMT, as an amount at the END of the loan. The fee is added to the debt on day one, so it belongs together with the cash.', F4),
      q('fee-at-end-minus', 'D4', `=PMT(D3,D2,-${cash},${fee})`, 'You put the fee in the last place of PMT, as an amount at the END of the loan. The fee is added to the debt on day one, so it belongs together with the cash.', F4),
      q('fee-every-month', 'D4', `=PMT(D3,D2,-${cash})+${fee}/12`, 'You added a twelfth of the fee to every payment. The fee is charged only once, and it is paid back with interest over the whole loan.', F4),
      q('fee-each-year', 'D4', `=PMT(D3,D2,-(${cash}+${fee}*${y}))`, 'You counted the fee once for every year. The fee is charged only once.', F4),
      q('debt-with-interest', 'D4', `=PMT(D3,D2,-D1*(1+${r}))`, 'You added a year of interest to the debt before you used PMT. PMT already adds the interest of every month itself.', F4),
      q('total-extra', 'D6', `=(D4*D2-${cash})/${cash}`, 'This is all the extra money over the whole loan, as a part of the cash. It is not a rate for one year, and it forgets that the debt falls with every payment.', F6),
      q('total-extra-debt', 'D6', `=(D4*D2-D1)/D1/${y}`, 'You shared the interest equally over the years and divided by the debt. That forgets that the debt gets smaller with every payment. The cash that really arrived is not used.', F6),
      q('total-growth', 'D6', `=(D4*D2/${cash})^(1/${y})-1`, 'You treated the loan as if all the money was paid back in one go at the end. It is paid back a little every month, so the true rate is higher.', F6),
      q('yearly-payment-share', 'D6', `=D4*12/${cash}`, 'You divided one year of payments by the cash. The payments also pay back the loan itself, so this is not the interest rate.', F6),
      q('fee-spread-effect', 'D6', `=EFFECT(${r}+${fee}/${cash}/${y},12)`, 'You added a small part of the fee to the quoted rate. That is only a rough guess. The debt falls over the years, so the fee weighs more than that.', F6),
      q('two-rates-added', 'D6', `=EFFECT(${r},12)+EFFECT(${fee}/${cash},12)`, 'You added a rate for the fee to the effective quoted rate. The fee is paid once, not every year. The true rate comes from the payments and the cash.', F6),
      q('fee-over-effect', 'D6', `=EFFECT(${r},12)*(1+${fee}/${cash})`, 'You made the quoted effective rate bigger by the fee as a percent. The true rate must be found from the payments and the cash that really arrived.', F6),
      q('monthly-times-years', 'D6', `=(1+D5)^(12*${y})-1`, 'You let the monthly rate grow for the whole loan. An effective ANNUAL rate is the growth of 12 months only.', F6),
    ];
  },
  'growing': (ex, d) => {
    const g = d.at(/increase/), r = d.at(/Discount rate/i), pg = parseFloat(d.raw[g]);
    if (d.has(/Contract years/)) {
      const n = d.at(/Contract years/), P = d.at(/First-year payment/), F = 'Value = first payment / (r − g) × (1 − ((1 + g)/(1 + r))^years).';
      const flat = (id, w, how) => q(id, 'D4', w, `${how} and then used PV as if this same amount came every year. That cannot be exact: the payments start small and grow, and the early ones count more because they are discounted less.`, F);
      const half = 'Second perpetuity = (first payment × (1 + g)^years) / (r − g), and it must also be divided by (1 + r)^years.';
      return [
        flat('flat-half-growth', `=PV(${r},${n},-${P}*(1+${g}/2))`, 'You made one average payment with half of the growth rate'),
        flat('flat-mid-growth', `=PV(${r},${n},-${P}*(1+${g}*(${n}-1)/2))`, 'You made one average payment with half of all the increases'),
        flat('flat-mid-growth-n', `=PV(${r},${n},-${P}*(1+${g}*${n}/2))`, 'You made one average payment with half of all the increases'),
        flat('flat-mid-power', `=PV(${r},${n},-${P}*(1+${g})^(${n}/2))`, 'You took the payment from the middle of the contract'),
        flat('flat-mid-power-less', `=PV(${r},${n},-${P}*(1+${g})^((${n}-1)/2))`, 'You took the payment from the middle of the contract'),
        flat('flat-mean-pay', `=PV(${r},${n},-${P}*((1+${g})^${n}-1)/${g}/${n})`, 'You worked out the average of all the payments'),
        flat('flat-plus-increase', `=PV(${r},${n},-${P})*(1+${g})`, 'You added the yearly increase one single time'),
        q('tail-not-grown', 'D4', `=D2-D2/(1+${r})^${n}`, 'You took off the payments after the contract, and that is a good idea. But you took them off as if they still started with the FIRST payment. After all these years the payment has grown, so more must be taken off.', half),
        q('tail-not-discounted', 'D4', `=D2-D2*(1+${g})^${n}`, 'You took off the payments after the contract, but you did not move them back to today. Their value stands at the end of the contract.', half),
        q('tail-only', 'D4', `=D2/(1+${r})^${n}`, 'You moved the value of payments that go on for ever back over the contract years. The payments start already in year 1, so nothing is moved back like that.', F),
        q('sum-at-end-discounted', 'D4', `=${P}*${n}/(1+${r})^${n}`, 'You added up the same payment for all the years and moved the sum back from the last year. The payments grow, and most of them come before the last year.', F),
        q('sum-simple-discount', 'D4', `=${P}*${n}/(1+${r}*${n})`, 'You added up the same payment for all the years and divided once with simple interest. The payments grow, and each one must be moved back with a power for its own year.', F),
        q('growth-as-rate', 'D4', `=PV(${g},${n},-${P})`, 'You used the yearly increase as the discount rate. The increase makes the payments bigger. The discount rate moves them back to today.', F),
        q('rates-added', 'D4', `=PV(${r}+${g},${n},-${P})`, 'You added the increase to the discount rate. Growing payments are worth MORE than level ones, but a higher rate makes them worth less.', F),
        // every small step in its own cell
        { alt: { E5: `=${r}-${g}`, D2: '=D1/E5', E6: `=(1+${g})/(1+${r})`, D3: `=E6^${n}` },
          names: { E5: 'Discount rate minus yearly increase', E6: 'Yearly ratio: (1 + increase) divided by (1 + discount rate)' },
          lib: [
            q('gap-no-growth', 'E5', `=${r}`, 'You left out the growth. The payments rise every year, and that makes the contract worth more. In the formula this is done by taking the increase OFF the discount rate.', 'Use discount rate − yearly increase.'),
            q('gap-turned-round', 'E5', `=${g}-${r}`, 'You subtracted the wrong way round, so the value gets a minus. The discount rate comes first.', 'Use discount rate − yearly increase.'),
            q('ratio-upside-down', 'E6', `=(1+${r})/(1+${g})`, 'The ratio is upside down. Each year the payment grows by (1 + increase), so that stands on top. Moving back to today divides by (1 + discount rate), so that stands below.', 'Use (1 + increase) / (1 + discount rate).'),
            q('ratio-difference', 'E6', `=1+${g}-${r}`, 'You took the difference of the two rates. Growing is a multiplication and discounting is a division, so you must DIVIDE the two brackets.', 'Use (1 + increase) / (1 + discount rate).'),
            q('ratio-only-discount', 'E6', `=1/(1+${r})`, 'You left the growth out of the ratio. The payment also grows every year, so (1 + increase) belongs on top.', 'Use (1 + increase) / (1 + discount rate).'),
            q('ratio-only-growth', 'E6', `=1+${g}`, 'You left the discounting out of the ratio. Every year back to today divides by (1 + discount rate).', 'Use (1 + increase) / (1 + discount rate).'),
            q('left-over-forgotten', 'D4', '=D2*D3', 'You multiplied by the part that comes AFTER the contract ends. The tenant pays only during the contract, so you need the rest: 1 minus this part.'.replace('tenant', 'customer'), F),
          ] },
      ];
    }
    const P = d.at(/just paid/i), F = 'Value = next year\'s rent / (discount rate − yearly increase).';
    const big = 1 + pg / 10, paid = 'The rent that was just paid is gone. Only the FUTURE rents belong in the value, so nothing is added.';
    return [
      q('increase-ten-times', 'D1', `=${P}*${big}`, 'You typed the increase ten times too big. A few percent stand on the SECOND place after the point: 1.0 and then the percent. With your number the rent would jump up by ten times as much.', 'Multiply by (1 + yearly increase) and click the cell with the percent.'),
      // the same slip with the rent typed by hand
      q('increase-ten-times-typed', 'D1', `=${parseFloat(String(d.raw[P]).replace(/,/g, ''))}*${big}`, 'You typed the increase ten times too big. A few percent stand on the SECOND place after the point: 1.0 and then the percent. With your number the rent would jump up by ten times as much.', 'Multiply by (1 + yearly increase) and click the cell with the percent.'),
      q('paid-in-formula-and-added', 'D2', `=${P}/(${r}-${g})+${P}`, `There are two slips. You put the rent that was just paid into the formula. The formula needs the NEXT rent, which is one increase higher. And you added the rent just paid on top. ${paid}`, F),
      q('paid-taken-off', 'D2', `=D1/(${r}-${g})-${P}`, 'You took the rent that was just paid off the value. The formula starts with next year\'s rent, so the paid one is not inside and nothing must be taken off.', F),
      q('next-rent-added', 'D2', `=D1/(${r}-${g})+D1`, 'You added next year\'s rent on top. The formula already holds this rent and all the later ones.', F),
      q('grown-with-discount-rate', 'D1', `=${P}*(1+${r})`, 'You let the rent grow with the discount rate. The rent rises only by the yearly increase in the contract. The discount rate is for moving money back to today.', 'Next year\'s rent = rent just paid × (1 + yearly increase).'),
      q('growth-perpetuity', 'D2', `=D1/${g}`, 'You divided by the yearly increase alone. The value depends on the discount rate minus the increase.', F),
      q('rate-over-growth', 'D2', `=D1/(${r}/${g})`, 'You divided the two rates by each other. The formula needs the DIFFERENCE between the discount rate and the increase.', F),
      q('flat-divided-growth', 'D2', `=${P}/${r}/(1-${g})`, 'You treated the rent as level and corrected it once for the increase. The rent rises again EVERY year. All the rises are covered when you divide by the discount rate minus the increase.', F),
      q('rent-times-gap', 'D2', `=${P}*(${r}-${g})`, 'You multiplied by the difference of the rates. That makes the value smaller than one single rent. You must divide.', F),
      q('level-with-average', 'D2', `=${P}*(1+${g}/2)/${r}`, 'You used one average rent for ever. The rent never stops rising, so there is no average that fits. The increase must be taken off the discount rate instead.', F),
      q('increase-perpetuity-added', 'D2', `=${P}/${r}+${P}/${g}`, 'You added a value for the growth to a value for level rents. Growth and discounting work at the same time, so the two rates must stand together in ONE bracket.', F),
      q('two-growths-one-gap', 'D1', `=${P}*(1+2*${g})`, 'You added the increase two times. The next rent comes in one year, so it is only one increase higher.', 'Next year\'s rent = rent just paid × (1 + yearly increase).'),
      q('hundred-too-small', 'D1', `=${P}*(1+${g}/100)`, 'You divided the increase by 100. The cell already holds a percent, so the rent hardly rises.', 'Next year\'s rent = rent just paid × (1 + yearly increase).'),
    ];
  },
  'loan-pmt': (ex, d) => {
    const L = d.at(/Amount borrowed/), r = d.at(/rate/), Y = d.at(/Years/), n = d.at(/per year/);
    const F3 = 'Use PMT(yearly rate / 12, years × 12, −loan).', F4 = 'Total interest = instalment × number of payments − loan.';
    const y1 = `(D3*${n}-(${L}+FV(D1,${n},D3,-${L})*-1))`;
    const mid = 'The debt gets smaller with every payment, so the interest falls every year.';
    return [
      q('first-year-times-years', 'D4', `=${y1}*${Y}`, `You worked out the interest of the FIRST year and multiplied it by the years. ${mid} The first year has the most interest, so your total is too high.`, F4),
      q('first-year-interest-only', 'D4', `=${y1}`, 'This is the interest of the first year only. The question asks for the interest over the WHOLE loan.', F4),
      q('first-month-times-all', 'D4', `=${L}*D1*(D2-1)`, `You multiplied the interest of the first month by the number of months. ${mid} The first month has the most interest.`, F4),
      q('interest-equal-parts', 'D4', `=${L}*D1*(D2+1)/2`, 'You worked out the interest as if the loan was paid back with an equal part every month. Here the whole INSTALMENT is equal. At the start most of it is interest, so the debt falls more slowly.', F4),
      q('interest-loan-added', 'D4', `=D3*D2+${L}`, 'You added the loan. The instalments already pay back the loan, so it must be taken OFF to see the interest.', F4),
      q('interest-times-rate-only', 'D4', `=(D3*D2-${L})*${r}`, 'You multiplied the interest by the rate. The instalments already hold all the interest, so nothing more is needed.', F4),
      q('interest-year-payment', 'D4', `=D3*${n}*${Y}-${L}*${Y}`, 'You took the loan off once for every year. The loan is paid back only once.', F4),
      q('interest-of-payments', 'D4', `=D3*D2*D1`, 'You took the monthly rate of all the instalments. The interest is charged on the debt, not on the instalments.', F4),
      q('interest-is-instalment', 'D4', '=D3', 'This is one single instalment. The total interest is ALL the instalments together minus the loan.', F4),
      q('loan-with-year', 'D3', `=PMT(D1,D2,-${L}*(1+${r}))`, 'You added a year of interest to the loan before you used PMT. PMT already adds the interest of every month itself.', F3),
      q('loan-with-all-interest', 'D3', `=PMT(D1,D2,-${L}*(1+${r}*${Y}))`, 'You added all the interest to the loan before you used PMT. PMT already works out the interest itself, so it is counted twice.', F3),
      q('average-half-year', 'D3', `=${L}/D2+${L}*D1/2`, 'You added an equal part of the loan and the interest on HALF of the loan, as an average. The debt does not fall in a straight line, so this is only a rough guess.', F3),
      q('interest-on-top', 'D3', `=PMT(D1,D2,-${L})+${L}*D1`, 'You added the interest of the first month to the instalment. PMT already gives an instalment WITH the interest inside.', F3),
      q('no-interest-rate-plus', 'D3', `=${L}/D2*(1+D1)`, 'You split the loan equally and added one month of interest on this small part. The bank charges interest on the whole debt that is left.', F3),
      q('no-interest-with-years', 'D3', `=${L}/D2*(1+${r}*${Y})/${n}`, 'You added simple interest and divided by the instalments per year a second time. The number of payments already holds them.', F3),
      q('no-interest-rate-times', 'D3', `=${L}*${r}/${n}*${Y}`, 'You multiplied one month of interest by the years. That pays back nothing of the loan and mixes months and years.', F3),
    ];
  },
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), pv0 = d.at(/Value today/), a = [0, 1, 2, 3, 4].map((y) => (y ? d.at(new RegExp('^Payment year ' + y + '$'), 'B') : ''));
    const k = [1, 2, 3, 4].find((y) => !d.raw[a[y]]), kn = [1, 2, 3, 4].filter((y) => y !== k), S = kn.map((y) => a[y]).join('+');
    const F2 = 'Missing value today = value today − value today of the known payments.', F3 = `Payment in year ${k} = missing value today × (1 + rate)^${k}.`;
    const L = [
      q('level-payment', 'D3', `=PMT(${r},4,-${pv0})`, 'You used PMT. That gives FOUR EQUAL payments that are together worth the value today. Here three payments are already known and only one is missing.', F3),
      q('level-minus-known', 'D3', `=PMT(${r},4,-${pv0})*4-(${S})`, 'You worked out four equal payments and took the known ones off. The known payments are not equal, and they come in other years, so amounts from different years are mixed.', F3),
      q('average-four', 'D3', `=${pv0}/4`, 'You split the value today into four equal parts. The known payments are given, and money in later years is worth less today.', F3),
      q('end-value-minus-plain', 'D3', `=${pv0}*(1+${r})^4-(${S})`, 'You let the value today grow to the end of the deal and took off the known payments as they are. They come in different years, so they must be moved to the same year first.', F3),
      q('value-once-minus-plain', 'D3', `=${pv0}*(1+${r})-(${S})`, 'You added one year of interest to the value today and took off the known payments as they are. All amounts must first be moved to the same year.', F3),
      q('gap-over-rate', 'D3', `=D2/${r}`, 'You divided the missing value by the rate. That is the formula for a payment that comes every year for ever, turned round. Here ONE payment is missing.', F3),
      q('gap-times-rate', 'D3', `=D2*${r}`, 'This is only one year of interest on the missing value. The payment is the missing value itself PLUS the interest up to its year.', F3),
      q('gap-as-annuity', 'D3', `=PMT(${r},${k},-D2)`, `You spread the missing value over ${k} yearly payments. It is one single payment, so it only has to be moved forward.`, F3),
      q('npv-minus-value', 'D3', `=(D1-${pv0})/(1+${r})^${k}`, 'You subtracted the wrong way round, and then you moved the amount back instead of forward. Start from the value today and take off the known payments.', F3),
      q('known-average-discounted', 'D1', `=(${S})/3*4/(1+${r})^4`, 'You used an average payment for all four years and moved everything back from the last year. Each known payment must be moved back from its own year.', 'Discount every known payment with its own year: payment / (1 + rate)^year.'),
      q('known-two-and-half', 'D1', `=(${S})/(1+${r})^2.5`, 'You moved the sum of the known payments back over the average time. That is only a rough guess. Each payment must be moved back from its own year.', 'Discount every known payment with its own year: payment / (1 + rate)^year.'),
      q('known-two', 'D1', `=(${S})/(1+${r})^2`, 'You moved the sum of the known payments back two years, as an average. That is only a rough guess. Each payment must be moved back from its own year.', 'Discount every known payment with its own year: payment / (1 + rate)^year.'),
      q('known-simple-off', 'D1', '=' + kn.map((y) => `${a[y]}*(1-${r}*${y})`).join('+'), 'You took the rate off once for each year (1 minus rate × years). Moving back in time means DIVIDING by (1 + rate) with the year as a power.', 'Discount every known payment with its own year: payment / (1 + rate)^year.'),
      q('missing-over-npv', 'D2', `=${pv0}/D1`, 'You divided the value today by the value of the known payments. The missing part is the DIFFERENCE between them.', F2),
      q('missing-share', 'D2', `=${pv0}-D1/4`, 'You took off only the average of the known payments. All of their value must be taken off.', F2),
    ];
    if (k > 1 && k < 4) L.push(q('neighbours-average', 'D3', `=(${a[k - 1]}+${a[k + 1]})/2`, 'You took the middle of the payments before and after. Nothing says that the payments follow a line. The size follows from the value today.', F3));
    return L;
  },
  'perpetuity': (ex, d) => {
    const P = d.at(/Yearly payout/), r = d.at(/Return on the fund/), t = d.at(/First payout in year/), F = 'Value today = (payout / return) / (1 + return)^(first payout year − 1).', F1 = 'Payments for ever: yearly payout / return.';
    const lim = 'You counted only a fixed number of payouts. The scholarship is paid for EVER, so there is no last payout. For payments that never stop, the value is simply the payout divided by the return.';
    return [
      ...[10, 15, 20, 25, 30, 35, 40, 50, 60, 75, 80, 99, 100, 200].map((k) => q(`first-${k}-payouts`, 'D1', `=PV(${r},${k},-${P})`, lim, F1)),
      ...[10, 20, 25, 30, 40, 50, 100].map((k) => q(`first-${k}-payouts-due`, 'D1', `=PV(${r},${k},-${P},0,1)`, `There are two slips. ${lim} You also let the payouts come at the start of each year.`, F1)),
      q('payout-moved-back-first', 'D1', `=${P}/(1+${r})/${r}`, 'You moved the payout back one year before you divided by the return. That is not needed: payout / return already gives the value one year BEFORE the first payout.', F1),
      q('fv-of-wait', 'D2', `=D1-FV(${r},${t}-1,-${P})`, 'You took off what the missing payouts would GROW to. They must be taken off with their value TODAY.', F),
      q('perpetuity-half-wait', 'D2', `=D1/(1+${r})^(${t}/2)`, 'You moved the value back only half of the way, as an average. The fund waits all the years before the first payout.', F),
      q('perpetuity-minus-power', 'D2', `=${P}/(${r}*(1+${r})^${t}-1)`, 'The bracket ends in the wrong place, so the minus 1 is taken off the result below the line. It belongs in the POWER: one year less than the first payout year.', F),
      q('payouts-until-start', 'D2', `=${P}*(${t}-1)`, 'You added up payouts for the years BEFORE the first scholarship. In these years nothing is paid. The fund must pay all the scholarships after them, for ever.', F),
      q('growth-instead', 'D2', `=${P}/(${r}-1/${t})`, 'You took a part for the waiting years off the return. The waiting does not change the return. It moves the value back in time with a power.', F),
      q('one-payment-more', 'D2', `=${P}/(1+${r})^${t}+D1`, 'You added the first payout, moved back to today, to the value of all payouts. The first payout is already inside, and the big value is still not moved back.', F),
      { alt: { E5: `=${P}*(1+${r})/${r}`, D2: `=E5/(1+${r})^${t}` },
        names: { E5: 'Value on the day of the first payout, with this payout included', D2: 'Value today: moved back from the first payout year' },
        lib: [
          q('due-plus-discounted', 'D2', `=E5/(1+${r})^${t}+${P}`, 'You added one more payout. The first value already holds the first payout.', 'Leave out the extra payout.'),
        ] },
    ];
  },
  'retirement': (ex, d) => {
    const W = d.at(/Yearly amount/), N = d.at(/Years in retirement/), r = d.at(/Return on/), age = d.at(/Age today/), ret = d.at(/Retirement age/);
    const F1 = 'Amount needed = PV(return, years in retirement, −yearly amount).', F2 = 'Number of deposits = retirement age − age today.', F3 = 'Use PMT(return, number of deposits, 0, −amount needed).';
    return [
      q('need-half-time', 'D1', `=${W}*${N}/(1+${r})^(${N}/2)`, 'You added up all the withdrawals and moved the sum back over half of the time, as an average. That is only a rough guess. Each withdrawal must be moved back by its own number of years.', F1),
      q('need-grown-saving', 'D1', `=PV(${r},${N},-${W})*(1+${r})^(${ret}-${age})`, 'You let the amount grow over the saving years. The present value already stands at the day of retirement, and that is the day the question asks for.', F1),
      q('need-plus-interest', 'D1', `=${W}*${N}*(1+${r})`, 'You added interest to the sum of the withdrawals. The money in the account earns a return, so LESS than the plain sum is needed, not more.', F1),
      q('need-simple-minus', 'D1', `=${W}*${N}*(1-${r}*${N}/2)`, 'You took average simple interest off the sum of the withdrawals. The return works with interest on interest, so each withdrawal must be moved back with a power.', F1),
      q('need-fv-saving', 'D1', `=FV(${r},${ret}-${age},-${W})`, 'You worked out what you would have if you saved the yearly living money during the working years. The amount needed depends on the years in RETIREMENT and is a present value.', F1),
      q('need-both-years', 'D1', `=PV(${r},${N}+${ret}-${age},-${W})`, 'You also counted the saving years. Money is taken out only in retirement, so only these years belong in the amount needed.', F1),
      q('need-minus-one-payment', 'D1', `=PV(${r},${N},-${W})-${W}`, 'You took off one withdrawal. The first one comes a year after retiring, and it is a real withdrawal, so all of them count.', F1),
      q('count-average', 'D2', `=${ret}-${N}`, 'You took the years in retirement off the retirement age. The deposits run from today until retirement, so you must take off the age TODAY.', F2),
      q('save-same-as-need', 'D3', `=${W}`, 'You used the yearly living money as the deposit. The deposits earn a return for many years, so much less is enough each year.', F3),
      q('save-over-all-years', 'D3', `=D1/(D2+${N})`, 'You split the amount over all the years, also the years in retirement. The deposits stop when the work stops, and they earn a return.', F3),
      q('save-interest-off', 'D3', `=D1/D2-D1*${r}`, 'You split the amount equally and took off a year of interest on the whole goal. The account is almost empty at the start, so the interest is small first and grows later.', F3),
      q('save-half-interest', 'D3', `=D1/D2/(1+${r}*D2/2)`, 'You split the amount equally and corrected it with average simple interest. The deposits earn interest on interest, so this is only a rough guess.', F3),
      q('save-pay-both', 'D3', `=PMT(${r},D2,0,-D1)+${W}/${N}`, 'You added a part of the yearly living money. The amount needed already covers all the years in retirement.', F3),
      q('save-goal-sum', 'D3', `=${W}*${N}/D2*(1-${r})`, 'You split the plain sum of the withdrawals over the deposits and took the return off once. The money earns interest on interest, both before and after retiring.', 'First find the amount needed with PV, then the deposit with PMT.'),
      q('save-withdraw-ratio', 'D3', `=${W}/D2`, 'You divided one year of living money by the number of deposits. The savings must pay for ALL the years in retirement.', F3),
      q('save-goal-one-year', 'D3', `=D1*${r}/D2`, 'You split one year of interest on the goal over the deposits. The deposits must build up the goal itself.', F3),
    ];
  },
  'savings': (ex, d, ref) => {
    const C = d.at(/Yearly deposit/), r = d.at(/Return on the account/), n = d.at(/Number of years/), due = ref.cells.D3 !== undefined, fv = due ? 'D2' : 'D1', pv = due ? 'D3' : 'D2';
    const F1 = 'Use FV(return, years, −deposit).' + (due ? ' Then multiply by (1 + return), because the deposits come at the start of the year.' : ''), F2 = 'Value today = amount at the end / (1 + return)^years.';
    const x = due ? `*(1+${r})` : '', back = 'the deposits are spread over the years';
    const L = [
      q('sum-as-yearly', 'D1', `=FV(${r},${n},-${C}*${n})`, 'You put the total of ALL the deposits in the place for the payment of one year. FV already counts the payment once for every year.', F1),
      q('last-deposit-off', 'D1', `=FV(${r},${n},-${C})-${C}`, 'Your amount is one deposit too low: the last deposit is not in it. It is paid in too, so it belongs in the account.', F1),
      q('extra-last-deposit', 'D1', `=FV(${r},${n},-${C})+${C}`, 'Your amount is one deposit too high. FV already holds a deposit for every year, also the last one.', F1),
      q('interest-on-sum-simple', 'D1', `=${C}*${n}*(1+${r}*(${n}-1)/2)`, 'You gave the deposits simple interest: each one earns the same interest every year. The interest also earns interest, so you need a power for every deposit.', F1),
      q('deposit-grows', 'D1', `=${C}*((1+${r})^${n}-1)/${r}/${n}`, 'You divided by the number of years. The formula already adds up one deposit for every year.', F1),
      q('one-lump-plus-sum', 'D1', `=${C}*(1+${r})^${n}+${C}*(${n}-1)`, 'You let only the first deposit grow and added the others without interest. Every deposit earns interest from the day it is paid in.', F1),
      q('power-times-years', 'D1', `=${C}*(1+${r})^${n}*${n}/2`, 'You took half of what the deposits would grow to if all were paid in at the start. Growth with interest on interest does not go in a straight line, so an average does not work.', F1),
      q('payment-function', 'D1', `=PMT(${r},${n},-${C})`, 'You used PMT, which gives the size of a yearly payment. The yearly payment is known here. The question asks what all the payments grow to.', F1),
      q('sum-as-yearly-back', pv, `=PV(${r},${n},-${C}*${n})${x}`, 'You put the total of ALL the deposits in the place for the payment of one year. PV already counts the payment once for every year.', F2),
      q('plain-back-half', pv, `=${C}*${n}/(1+${r})^(${n}/2)`, `You added up the deposits and moved the sum back over half of the time, as an average. That is only a rough guess, because ${back} and each needs its own number of years.`, F2),
      q('back-simple-off', pv, `=${fv}*(1-${r})`, 'You took one year of return off the amount. The amount stands at the end of ALL the years, so you must divide by (1 + return) once for each year.', F2),
      q('back-interest-off', pv, `=${fv}-(${fv}-${C}*${n})/2`, 'You took off half of the interest, as an average. Moving money back to today means dividing by (1 + return) with the years as a power.', F2),
      q('back-by-rate', pv, `=${fv}*${r}`, 'You multiplied by the return. That is only one year of interest on the amount. To go back to today you must divide by (1 + return)^years.', F2),
      q('back-as-payment', pv, `=PMT(${r},${n},0,-${fv})`, 'You used PMT, which gives the yearly deposit again. The question asks what all the deposits together are worth TODAY, as one amount.', F2),
    ];
    if (due) L.push({ alt: { E7: `=PV(${r},${n},-${C})*(1+${r})`, D2: `=E7*(1+${r})^${n}`, D3: '=E7' },
      names: { E7: 'Value today of all the deposits, with the first one paid in today', D2: 'Future value: the value today grown over all the years', D3: 'Value today of all the deposits' },
      lib: [q('today-value-end', 'E7', `=PV(${r},${n},-${C})`, 'You worked out the value today as if each deposit came at the END of the year. Here the first deposit is paid in TODAY, so every deposit comes one year earlier and is worth one year of return more.', 'Multiply by (1 + return), or use PV with a 1 in the last place.'), q('today-value-sum', 'E7', `=${C}*${n}`, 'You used the plain sum of the deposits as the value today. The later deposits come only in later years, so each of them is worth less today.', 'Use PV(return, years, −deposit) and multiply by (1 + return).')] });
    else L.push({ alt: { E7: `=PV(${r},${n},-${C})`, D1: `=E7*(1+${r})^${n}`, D2: '=E7' },
      names: { E7: 'Value today of all the deposits, with the first one paid in a year from now', D1: 'Future value: the value today grown over all the years', D2: 'Value today of all the deposits' },
      lib: [q('today-value-start', 'E7', `=PV(${r},${n},-${C},0,1)`, 'You worked out the value today as if the first deposit was paid in today. It comes a year from now, so every deposit is worth one year of return less.', 'Use PV without a 1 in the last place.'), q('today-value-sum', 'E7', `=${C}*${n}`, 'You used the plain sum of the deposits as the value today. They come in later years, so each of them is worth less today.', 'Use PV(return, years, −deposit).')] });
    return L;
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'missing-cf': (d) => [
    ['D2', d.at(/[Vv]alue today|[Cc]ontract/) , 'You used the whole value today. A part of it is already covered by the payments that you know, so their value today must be taken off.', 'Value today minus the value today of the known payments.'],
    ['D2', 'D1', 'You used the value today of the KNOWN payments. The missing payment is what is left of the value today after them.', 'Value today minus the value today of the known payments.'],
  ],
  'changing-rate': () => [
    ['D7', 'D6', 'This is the value of the second period at the START of the second period. That is some years from now, so it must still be brought back to today.', 'Bring it back to today over all the months of the first period, with the monthly rate of the first period.'],
  ],
  'balloon': (d) => [
    ['D3', 'D2', 'You used the number of payments that are already made. The balloon replaces the payments that are still to come.', 'Payments left = months in the schedule minus the payments made.'],
    ['D3', d.at(/Months in the payment schedule/), 'You used all the months of the schedule. A part of the payments is already made when the agreement ends.', 'Payments left = months in the schedule minus the payments made.'],
  ],
};
Object.entries(helper).forEach(([id, h]) => { const f = NEW[id]; NEW[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });
// ---- end of round 2 ----
// ==== round 3: more helper cells of students, and mistakes that were read as another one
const first = (l) => l.map((e) => ({ ...e, first: 1 })), only = (l) => l.map((e) => ({ ...e, first: 1, own: 1 })); // only: not looked for in later cells
const R3 = {
  'fee-loan': (ex, d) => {
    const cash = d.at(/Cash received/), fee = d.at(/Set-up fee/), y = d.at(/Years/), r = d.at(/yearly rate/);
    const FR = 'In RATE use the cash received as the amount today: RATE(number of months, -monthly payment, cash received).', FO = 'Amount owed = cash received + set-up fee.', FE = 'Effective yearly rate = (1 + true monthly rate)^12 − 1.';
    return [
      ...only([
        q('d5-debt', 'D5', `=RATE(D2,-D4,${cash}+${fee})`, 'In RATE you used the amount OWED, with the fee in it. Then the fee has no effect, and you only get the quoted rate of the bank back. The true cost compares your payments with the cash that you really received.', FR),
        q('d5-fee-twice', 'D5', `=RATE(D2,-D4,${cash}-${fee})`, 'You took the fee off the cash received, so the fee counts twice. It is already in the debt, and that makes the monthly payment higher. The cash that arrives is the full amount from the question.', FR),
        q('d5-fee-more', 'D5', `=RATE(D2,-D4,D1+${fee})`, 'You put the fee on top of the amount owed, but the amount owed already has the fee in it. And RATE does not need the amount owed. The true cost compares the payments with the money that really arrived in the account, and the fee never arrived.', FR),
        q('d5-fee-as-cash', 'D5', `=RATE(D2,-D4,${fee})`, 'You used the fee as the amount today in RATE. The payments pay for the cash that you received, not for the fee alone.', FR),
        q('d5-years', 'D5', `=RATE(${y},-D4,${cash})`, 'You counted years in RATE, but the payment is made every MONTH. The number of payments and the payment must belong to the same period.', FR),
        q('d5-per-year', 'D5', `=RATE(${y},-D4*12,${cash})`, 'You worked with one payment per year. The loan is paid every month, so the debt falls every month too. RATE needs the months and the monthly payment.', FR),
        q('d5-begin', 'D5', `=RATE(D2,-D4,${cash},0,1)`, 'You told RATE that the payments come at the START of each month (the 1 in the last place). Here they come at the end of each month.', 'Leave out the last part (type) of RATE.'),
        q('d5-over-12', 'D5', `=RATE(D2,-D4,${cash})/12`, 'You divided the result of RATE by 12. The payments are monthly, so RATE already gives the rate of one month.', 'Use the result of RATE as it is.'),
        q('d5-times-12', 'D5', `=RATE(D2,-D4,${cash})*12`, 'You multiplied the result of RATE by 12 in this step. For the effective rate you need the rate of ONE month here. The 12 months come in the next step, as a power.', 'Use the result of RATE as it is.'),
        q('d5-month-short', 'D5', `=RATE(D2-1,-D4,${cash})`, 'You counted one payment too few in RATE.', FR),
        q('d5-pay-share', 'D5', `=D4/${cash}`, 'You divided the monthly payment by the cash. A part of each payment pays the loan back, so this is not the interest rate.', FR),
        q('d5-spread', 'D5', `=D3+${fee}/${cash}/D2`, 'You spread the fee evenly over the months and added it to the monthly rate. That is only a rough guess, because the debt gets smaller over time.', FR),
      ]),
      q('owed-only-fee-share', 'D1', `=${cash}*(1+${fee}/100)`, 'You used the fee as a percent. It is an amount of money, so it is simply added to the cash.', FO),
      q('months-plus-one', 'D2', `=${y}*12+1`, 'You counted one month too many. There are 12 payments in every year.', 'Number of months = years × 12.'),
      q('months-minus-one', 'D2', `=${y}*12-1`, 'You counted one month too few. There are 12 payments in every year.', 'Number of months = years × 12.'),
      q('rate-effective-month', 'D3', `=(1+${r})^(1/12)-1`, 'You took a root to get the monthly rate. The bank quotes a yearly rate that is charged monthly, so the monthly rate is simply the quoted rate divided by 12.', 'Monthly rate = quoted yearly rate / 12.'),
      q('last-with-years', 'D6', `=(1+D5)^${y}-1`, 'You used the number of years as the power. The effective rate is for ONE year, and one year has 12 months.', FE),
    ];
  },
  'growing': (ex, d) => {
    const g = d.at(/increase/), r = d.at(/Discount rate/);
    if (d.has(/Contract years/)) return [];
    const P = d.at(/just paid/), F = 'Next year\'s rent = rent just paid × (1 + yearly increase).';
    return only([
      q('grown-with-gap', 'D1', `=${P}*(1+(${r}-${g}))`, 'You let the rent grow with the DIFFERENCE between the two rates. The rent rises only by the yearly increase in the contract. The difference is only for the division in the next step.', F),
      q('grown-with-sum', 'D1', `=${P}*(1+${r}+${g})`, 'You let the rent grow with both rates together. The rent rises only by the yearly increase in the contract.', F),
      q('grown-only-part', 'D1', `=${P}*${g}`, 'This is only the increase of the rent, not the whole new rent. The old rent itself must stay in it.', F),
      q('grown-plus-rate', 'D1', `=${P}+${g}`, 'You added the percent to the rent as if it was money. A percent is a part of the rent, so multiply by (1 + increase).', F),
      q('grown-backwards', 'D1', `=${P}/(1+${g})`, 'You divided by (1 + increase). That gives the rent of LAST year. You need the rent of next year.', F),
      q('grown-smaller', 'D1', `=${P}*(1-${g})`, 'You made the rent smaller. The rent rises every year, so multiply by 1 PLUS the increase.', F),
      q('grown-two-years', 'D1', `=${P}*(1+${g})^2`, 'You let the rent grow two years. The formula needs the rent that is paid one year from now, so it grows once.', F),
      q('discounted-first', 'D1', `=${P}*(1+${g})/(1+${r})`, 'You already moved the next rent back to today here. The formula in the next step does that by itself, so use the rent as it is paid.', F),
    ]);
  },
  'changing-rate': (ex, d) => {
    const R = d.at(/Monthly rent/), r1 = d.at(/rate, first/), y1 = d.at(/Years, first/), r2 = d.at(/rate, second/), y2 = d.at(/Years, second/);
    const F = 'In every cell use the rent of ONE month, the yearly rate divided by 12, and the years times 12.';
    const why = 'You worked in whole years: twelve rents as one yearly amount, the yearly rates and the number of years. But the rent is paid every month and interest is added every month, so everything must be per month.';
    return [
      ...first([q('years-in-all', 'D5', { D5: `=PV(${r1},${y1},-12*${R})`, D6: `=PV(${r2},${y2},-12*${R})`, D7: `=PV(${r1},${y1},0,-D6)` }, why, F),
        q('years-in-both-blocks', 'D5', { D5: `=PV(${r1},${y1},-12*${R})`, D6: `=PV(${r2},${y2},-12*${R})` }, why, F)]),
      q('block1-yearly-all', 'D5', `=PV(${r1},${y1},-12*${R})`, why, F),
      q('block2-yearly-all', 'D6', `=PV(${r2},${y2},-12*${R})`, why, F),
      q('block1-plain', 'D5', `=${R}*D1`, 'You added up the rents of the first period without discounting them. Rent that comes later is worth less today.', 'Use PV(monthly rate, months, -monthly rent).'),
      q('block2-plain', 'D6', `=${R}*D3`, 'You added up the rents of the second period without discounting them. Rent that comes later is worth less.', 'Use PV(monthly rate, months, -monthly rent).'),
      q('block1-future', 'D5', `=FV(D2,D1,-${R})`, 'You used FV. That is the value at the END of the first period. You need the value today.', 'Use PV(monthly rate, months, -monthly rent).'),
      q('block2-future', 'D6', `=FV(D4,D3,-${R})`, 'You used FV. That is the value at the END of the lease. You need the value at the start of the second period.', 'Use PV(monthly rate, months, -monthly rent).'),
      q('back-simple', 'D7', '=D6/(1+D2*D1)', 'You moved block 2 back with simple interest: rate × months. Interest is also earned on earlier interest, so the months must be a power.', 'Divide by (1 + first monthly rate)^(months of the first period).'),
      q('back-one-month', 'D7', '=D6/(1+D2)', 'You moved block 2 back by one month only. It must come back over ALL the months of the first period.', 'Divide by (1 + first monthly rate)^(months of the first period).'),
      q('blocks-subtracted', 'D8', '=D5-D7', 'You subtracted the two blocks. The tenant pays the rents of both periods, so their values are added.', 'Add block 1 and block 2, both worth today.'),
    ];
  },
  'ear': (ex, d) => ['A', 'B'].flatMap((b, i) => {
    const o = 'Bank ' + 'BA'[i], c = i ? 'D2' : 'D1', x = d.at(new RegExp(`Bank ${b} quoted`)), m = d.at(new RegExp(`Bank ${b} compounding`)), x2 = d.at(new RegExp(`${o} quoted`)), k = i ? 'E9' : 'E8';
    const F = 'Growth of one period = 1 + quoted rate / times per year.', G = 'Effective rate = (growth of one period)^(times per year) − 1.';
    if (String(d.raw[m]).toLowerCase() === 'continuous') return [
      { alt: { [k]: `=EXP(${x})`, [c]: `=${k}-1` }, names: { [k]: `Growth in one year at Bank ${b}: EXP of the quoted rate` }, lib: [
        q(`${b}-exp-one-plus`, k, `=EXP(1+${x})`, 'You put 1 plus the rate into EXP. Only the rate goes in. EXP then gives the whole growth of the year by itself.', 'Use EXP(quoted rate).'),
        q(`${b}-exp-simple`, k, `=1+${x}`, 'You used 1 + rate. That is interest added once a year. Here interest is added at every moment, so you need EXP of the rate.', 'Use EXP(quoted rate).'),
        q(`${b}-exp-month`, k, `=(1+${x}/12)^12`, 'You compounded 12 times a year. This bank adds interest at every moment, and that is EXP of the rate.', 'Use EXP(quoted rate).'),
        q(`${b}-exp-day`, k, `=(1+${x}/365)^365`, 'You compounded once a day. This bank adds interest at every moment, and that is EXP of the rate.', 'Use EXP(quoted rate).'),
      ] },
      q(`${b}-exp-ear-other`, c, `=EXP(${i ? 'D1' : 'D2'})-1`, `You put the EFFECTIVE rate of ${o} into EXP, so interest is compounded twice. EXP needs the quoted rate of Bank ${b}.`, `Use EXP(quoted rate of Bank ${b}) − 1.`),
    ];
    return [
      { alt: { [k]: `=1+${x}/${m}`, [c]: `=${k}^${m}-1` }, names: { [k]: `Growth of one period at Bank ${b}: 1 plus the quoted rate divided by the times per year` },
        lib: [
          q(`${b}-one-full-rate`, k, `=1+${x}`, 'You did not divide the quoted rate by the times per year. In one period the bank pays only its part of the yearly rate. Now the whole yearly rate is added in every period.', F),
          q(`${b}-one-minus`, k, `=1-${x}/${m}`, 'You used a minus. The money grows in every period, so it is 1 PLUS the rate of the period.', F),
          q(`${b}-one-times`, k, `=1+${x}*${m}`, 'You multiplied the quoted rate by the times per year. A period is shorter than a year, so its rate is smaller: divide.', F),
          q(`${b}-one-brackets`, k, `=(1+${x})/${m}`, 'You divided the 1 too. Only the rate is shared over the periods. The 1 is your own money, and all of it stays in the account.', F),
          q(`${b}-one-half`, k, `=1+${x}/2`, 'You divided the quoted rate by 2. Divide it by the number of times this bank adds interest in a year.', F),
          q(`${b}-one-other-rate`, k, `=1+${x2}/${m}`, `You used the quoted rate of ${o}. Every bank needs its own rate.`, F),
          q(`${b}-one-whole-percent`, k, `=1+${x}*100/${m}`, 'You used the rate as a whole number and not as a percent.', F),
          q(`${b}-one-no-power`, c, `=${k}-1`, 'You stopped after one period. This is only the rate of one period. A year has several periods, so the growth must be taken to the power of the times per year.', G),
          q(`${b}-one-times-periods`, c, `=${k}*${m}-1`, 'You multiplied the growth of one period by the times per year. Growth on growth is a power.', G),
          q(`${b}-one-power-short`, c, `=${k}^(${m}-1)-1`, 'You counted one period too few. Interest is added in every period of the year, also in the last one.', G),
        ].filter((e) => !(e.id === `${b}-one-half` && String(d.raw[m]) === '2')) },
    ];
  }),
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), pv0 = d.at(/Value today/), a = [0, 1, 2, 3, 4].map((y) => (y ? d.at(new RegExp('^Payment year ' + y + '$'), 'B') : ''));
    const k = [1, 2, 3, 4].find((y) => !d.raw[a[y]]), kn = [1, 2, 3, 4].filter((y) => y !== k), S = kn.map((y) => a[y]).join('+'); if (k === 4) return [];
    const to4 = (y) => (y === 4 ? a[y] : `${a[y]}*(1+${r})^${4 - y}`), back = 4 - k, F = 'Move every known payment to year 4 first: payment × (1 + rate)^(4 − its year). Only then add them up.', FB = `Divide by (1 + rate) once for each year from year 4 back to year ${k}.`;
    return [{ alt: { D1: GONE, D2: GONE, E8: '=' + kn.map(to4).join('+'), E9: `=${pv0}*(1+${r})^4`, E10: '=E9-E8', D3: `=E10/(1+${r})^${back}` },
      names: { E8: 'Known payments in year 4: each one moved forward to year 4, then added up', E9: 'Value of the whole deal in year 4: the value today moved forward 4 years', E10: 'What is missing in year 4: the value of the deal minus the known payments', D3: `Cash flow in year ${k}: what is missing in year 4, moved back to year ${k}` },
      lib: [
        q('end-known-plain', 'E8', `=${S}`, 'You added the known payments as they are. They come in different years, and money of different years cannot simply be added. First move all of them to the same year.', F),
        q('end-known-today', 'E8', '=' + kn.map((y) => `${a[y]}/(1+${r})^${y}`).join('+'), 'You moved the known payments to today, but the value of the deal stands in year 4. Both must stand in the same year before you subtract.', F),
        q('end-known-too-far', 'E8', '=' + kn.map((y) => `${a[y]}*(1+${r})^${y}`).join('+'), 'You used the year itself as the power. A payment of year 1 grows 3 years until year 4, not 1 year. The power is 4 minus the year.', F),
        q('end-known-lump', 'E8', `=(${S})*(1+${r})^4`, 'You let all the known payments grow 4 years, as if they were paid today. Each payment grows only from its own year until year 4.', F),
        q('end-deal-three', 'E9', `=${pv0}*(1+${r})^3`, 'You moved the value of the deal forward 3 years. Year 4 is four years from today.', 'Value in year 4 = value today × (1 + rate)^4.'),
        q('end-deal-simple', 'E9', `=${pv0}*(1+4*${r})`, 'You used simple interest: rate × years. Interest is also earned on earlier interest, so the years must be a power.', 'Value in year 4 = value today × (1 + rate)^4.'),
        q('end-added', 'E10', '=E9+E8', 'You added the known payments. The value of the deal already holds them, so they must be taken off.', 'What is missing = value of the deal in year 4 − known payments in year 4.'),
        q('end-not-back', 'D3', '=E10', `You stopped in year 4. This is what the missing payment is worth in year 4, but it is paid in year ${k}, so it is smaller.`, FB),
        q('end-forward', 'D3', `=E10*(1+${r})^${back}`, `You moved the amount forward. It stands in year 4 and the payment comes earlier, in year ${k}, so you must go back: divide.`, FB),
        ...(back > 1 ? [q('end-one-back', 'D3', `=E10/(1+${r})`, `You went back one year only. From year 4 to year ${k} there are ${back} years.`, FB)] : []),
      ] }];
  },
  'savings': (ex, d) => {
    const C = d.at(/Yearly deposit/), r = d.at(/Return on the account/), n = d.at(/Number of years/), F = 'Use FV with the deposit in its third place, the payment of every year: FV(return, years, -deposit).';
    return [
      q('one-deposit-and-rest', 'D1', `=${C}*(1+${r})^${n}+${C}*(${n}-1)`, 'You let the first deposit grow and added the others without any return. Each deposit earns a return from the day it is paid in.', F),
      q('return-on-last-total', 'D1', `=${C}*${n}+${C}*${n}*${r}`, 'You added one year of return to the total of the deposits. The money earns a return in every year, and the return earns a return too.', F),
      q('perpetuity-instead', 'D1', `=${C}/${r}`, 'You divided the deposit by the return. That is the value TODAY of payments that go on for ever. Here you save for a fixed number of years.', F),
    ];
  },
  'loan-pmt': (ex, d) => {
    const r = d.at(/rate/), m = d.at(/per year/), y = d.at(/Years/), F1 = 'Monthly rate = yearly rate / payments per year.', F2 = 'Number of payments = years × payments per year.', F4 = 'Total interest = payment × number of payments − amount borrowed.';
    return [
      q('r3-rate-over-years', 'D1', `=${r}/${y}`, 'You divided the yearly rate by the years of the loan. The rate of one period is the yearly rate divided by the payments in ONE year.', F1),
      q('r3-rate-over-all', 'D1', `=${r}/(${y}*${m})`, 'You divided the yearly rate by ALL the payments of the loan. The rate is per year, so divide only by the payments in one year.', F1),
      q('r3-rate-times', 'D1', `=${r}*${m}`, 'You multiplied the yearly rate. A period is shorter than a year, so its rate is smaller: divide.', F1),
      q('r3-count-plus', 'D2', `=${y}+${m}`, 'You added the years and the payments per year. In every year there are that many payments, so multiply.', F2),
      q('r3-count-over', 'D2', `=${y}/${m}`, 'You divided the years by the payments per year. In every year there are that many payments, so multiply.', F2),
      q('r3-count-less', 'D2', `=${y}*${m}-1`, 'You counted one payment too few. The last payment counts too.', F2),
      q('r3-interest-turned', 'D4', '=B1-D3*D2', 'You subtracted the wrong way round, so the interest is negative. You pay back more than you borrow: start from everything that is paid.', F4),
      q('r3-interest-one-year', 'D4', `=D3*${m}-B1`, 'You counted the payments of one year only. You pay until the end of the loan.', F4),
    ];
  },
  'balloon': (ex, d) => {
    const i = d.at(/Interest per month/), N = d.at(/Months in the payment schedule/), y = d.at(/Agreement ends after/), F2 = 'Payments made = years of the agreement × 12.', F3 = 'Payments left = months in the schedule − payments made.', F4 = 'Use PV(monthly rate, payments left, -monthly payment).';
    return [
      q('r3-made-less', 'D2', `=${y}*12-1`, 'You counted one payment too few. The payment of the last month of the agreement is made too.', F2),
      q('r3-made-more', 'D2', `=${y}*12+1`, 'You counted one payment too many. The agreement has 12 payments in every year.', F2),
      q('r3-made-over', 'D2', `=${y}/12`, 'You divided the years by 12. A year has 12 months, so there are more months than years: multiply.', F2),
      q('r3-made-half', 'D2', `=${y}*2`, 'You counted two payments a year. The payments are made every month.', F2),
      q('r3-left-turned', 'D3', `=D2-${N}`, 'You subtracted the wrong way round, so the number of payments left is negative.', F3),
      q('r3-left-less', 'D3', `=${N}-D2-1`, 'You took off one payment too many. All the payments that are not made yet are still to come.', F3),
      q('r3-left-more', 'D3', `=${N}-D2+1`, 'You counted one payment too many. The payment of the last month of the agreement is already made.', F3),
      q('r3-balloon-fv', 'D4', `=FV(${i},D3,-D1)`, 'You used FV. That is what the payments left grow to at the END of the schedule. The balloon is paid when the agreement ends, so you need their value at that moment: PV.', F4),
    ];
  },
  'retirement': (ex, d) => {
    const N = d.at(/Years in retirement/), r = d.at(/Return on/), W = d.at(/Yearly amount/), age = d.at(/Age today/), ret = d.at(/Retirement age/), F2 = 'Number of deposits = retirement age − age today.', F3 = 'Use PMT(return, number of deposits, 0, -amount needed).';
    return [
      q('r3-count-turned', 'D2', `=${age}-${ret}`, 'You subtracted the wrong way round, so the number of years is negative.', F2),
      q('r3-count-retire-years', 'D2', `=${N}`, 'You used the years in retirement. The deposits are made BEFORE retirement, from today until the retirement age.', F2),
      q('r3-count-both', 'D2', `=${ret}-${age}+${N}`, 'You also counted the years in retirement. In those years you take money out and make no more deposits.', F2),
      q('r3-deposit-two-goals', 'D3', `=PMT(${r},D2,-D1,-D1)`, 'You used the amount needed twice in PMT, as money that you have today and as the goal. You start with nothing, so the third place is 0.', F3),
      q('r3-deposit-yearly-amount', 'D3', `=PMT(${r},D2,0,-${W})`, 'You saved for ONE yearly amount only. The account must hold enough for all the years in retirement.', F3),
      q('r3-deposit-total', 'D3', `=PMT(${r},D2,0,-${W}*${N})`, 'You saved for the plain sum of all the yearly amounts. The money that stays in the account during retirement still earns a return, so less is needed.', F3),
    ];
  },
};
Object.entries(R3).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => [...(g ? g(ex, d, ref, ...x) : []), ...f(ex, d, ref, ...x)]; });
// ---- end of round 3 ----
// ==== round 6: helper cells with one number in them, tables that stop a row too early, typed numbers, two slips in one formula
const inCell = (d, c) => parseFloat(String(d.raw[c]).replace(/,/g, '')), plainNo = (d, c) => inCell(d, c) / (/%\s*$/.test(String(d.raw[c])) ? 100 : 1);
const TYPED = ['balloon', 'growing', 'perpetuity', 'missing-cf', 'fee-loan', 'savings', 'changing-rate', 'loan-pmt', 'retirement'];
const R6 = {
  'savings': (ex, d, ref) => {
    const C = d.at(/Yearly deposit/), r = d.at(/Return on the account/), n = d.at(/Number of years/), due = ref.answers[0] === 'D2', A = ref.answers[0], B = ref.answers[1], N = plainNo(d, n);
    const FA = due ? 'Use FV(return, years, −deposit) × (1 + return).' : 'Use FV(return, years, −deposit).', FB = 'Value today = amount in the account at the end / (1 + return)^years.';
    return [
      ...first([
        q('one-deposit-alone', A, `=${C}*(1+${r})^${n}`, 'You let ONE single deposit grow for all the years. But the same deposit is paid in every year, so all the other deposits are missing.', FA),
        q('back-twice', B, `=${A}/(1+${r})^${n}/(1+${r})^${n}`, 'You moved the money back to today two times. The amount that you divide is ALREADY the value today, so it must not be divided by (1 + return)^years again.', 'Divide only the amount at the END by (1 + return)^years, and do it once.'),
        ...(due ? [] : [q('extra-year-grown', 'D1', `=FV(${r},${n},-${C})*(1+${r})`, 'You added one more year of return. That is right only when the deposits come at the START of each year. Here each deposit comes at the end of the year.', FA)]),
      ]),
      ...(due ? [{ alt: { D1: GONE, D2: `=FV(${r},${n},-${C},0,1)` }, names: { D2: 'Future value: FV with a 1 in the last place, because each deposit comes at the start of the year' }, lib: first([
        q('start-counted-twice', 'D2', `=FV(${r},${n},-${C},0,1)*(1+${r})`, 'You counted the extra year of return two times. The deposits come at the START of each year, and the 1 in the last place of FV already takes care of that. Multiplying by (1 + return) does the same thing once more.', 'Do it only once: use the normal FV without the 1 and multiply by (1 + return).'),
      ]) }] : []),
      { alt: { E9: due ? `=PV(${r},${n},-${C},0,1)` : `=PV(${r},${n},-${C})`, [B]: '=E9' }, names: { E9: 'Value today of all the deposits' }, lib: first([
        q('today-moved-again', B, `=E9/(1+${r})^${n}`, 'PV already gives the value TODAY of all the deposits. You then divided by (1 + return)^years, so the money was moved back a second time.', 'Take the PV as it is. Nothing more must be divided.'),
        q('today-one-more', B, `=E9/(1+${r})`, 'PV already gives the value today. You moved it back one more year.', 'Take the PV as it is.'),
        q('today-forward', B, `=E9*(1+${r})^${n}`, 'You moved the value today forward to the end again. The question asks for the value today.', 'Take the PV as it is.'),
      ]) },
      { typed: 1, alt: { E10: `=${n}`, E11: `=${r}`, D1: `=FV(E11,E10,-${C})` }, names: { E10: 'Number of deposits', E11: 'Return per year' }, lib: [
        q('own-count-short', 'E10', `=${n}-1`, 'You counted one deposit too few. There is one deposit in every year, also in the first and in the last one.', 'Number of deposits = number of years.'),
        q('own-count-extra', 'E10', `=${n}+1`, 'You counted one deposit too many. There is one deposit in every year.', 'Number of deposits = number of years.'),
        q('own-count-months', 'E10', `=${n}*12`, 'You counted months. The deposit comes once a year.', 'Number of deposits = number of years.'),
        q('own-return-month', 'E11', `=${r}/12`, 'You divided the yearly return by 12. The deposits come once a year, so use the return of a whole year.', 'Use the yearly return as it is.'),
        q('own-return-whole', 'E11', `=${r}*100`, 'You used the percent as a whole number.', 'Use the yearly return as it is.'),
      ] },
    ];
  },
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), pv0 = d.at(/Value today/), a = [0, 1, 2, 3, 4].map((y) => (y ? d.at(new RegExp('^Payment year ' + y + '$'), 'B') : '')), k = [1, 2, 3, 4].find((y) => !d.raw[a[y]]), kn = [1, 2, 3, 4].filter((y) => y !== k), cell = (y) => `E${20 + y}`;
    const F = (y) => `Value today = payment / (1 + rate)^${y}.`, one = `=${kn.map(cell).join('+')}`, F3 = `Cash flow in year ${k} = missing value today × (1 + rate)^${k}.`;
    const last = kn[2], mid = kn[1];
    return [
      ...first([q('not-moved-forward', 'D3', '=D2', `This cell only copies the missing value TODAY. A step is left out: the payment comes in year ${k}. Money that is paid later must be bigger to be worth the same, so let it grow with the rate for ${k} year${k > 1 ? 's' : ''}.`, F3)]),
      // each known payment moved back to today in a cell of its own
      { typed: 1, alt: { ...Object.fromEntries(kn.map((y) => [cell(y), `=${a[y]}/(1+${r})^${y}`])), D1: one }, names: { ...Object.fromEntries(kn.map((y) => [cell(y), `Value today of the payment of year ${y}`])), D1: 'Value today of the known payments: the values of the single years added up' }, lib: [
        ...kn.filter((y) => y > 1).flatMap((y) => [
          q(`one-simple-${y}`, cell(y), `=${a[y]}/(1+${r}*${y})`, `You multiplied the rate by ${y} years. That is simple interest. Interest is also earned on earlier interest, so divide by (1 + rate) once for each year: a power of ${y}.`, F(y)),
          q(`one-short-${y}`, cell(y), `=${a[y]}/(1+${r})^${y - 1}`, `You moved the payment of year ${y} back only ${y - 1} year${y > 2 ? 's' : ''}. The power is the year of the payment itself.`, F(y)),
          q(`one-single-${y}`, cell(y), `=${a[y]}/(1+${r})/${y}`, `You divided by the number of years. Going back ${y} years means dividing by (1 + rate) ${y} times, which is a power.`, F(y)),
          q(`one-plain-${y}`, cell(y), `=${a[y]}`, `You used the payment of year ${y} as it is. It is paid later, so it must be moved back to today first.`, F(y)),
          q(`one-forward-${y}`, cell(y), `=${a[y]}*(1+${r})^${y}`, 'You multiplied. That moves the money forward in time. To get the value today you must divide.', F(y)),
          q(`one-extra-${y}`, cell(y), `=${a[y]}/(1+${r})^${y + 1}`, `You moved the payment of year ${y} back one year too many. The power is the year of the payment itself.`, F(y)),
        ]),
        { id: 'all-single-simple', step: cell(last), over: Object.fromEntries([...kn.map((y) => [cell(y), `=${a[y]}/(1+${r}*${y})`])]), why: 'You multiplied the rate by the years when you moved the known payments back. That is simple interest. Interest is also earned on earlier interest, so the year must be a power.', fix: 'Value today of each payment = payment / (1 + rate)^its year.', first: 1 },
        ...(k > 2 || mid !== 3 ? [] : [q('one-year-less-last', cell(last), `=${a[last]}/(1+${r})^${last - 1}`, `You counted only the payments that you know. This one comes in year ${last}, also when the payment of year ${k} is missing. So the power is ${last}.`, F(last))]),
      ] },
      { typed: 1, alt: { E30: `=(1+${r})^${k}`, D3: '=D2*E30' }, names: { E30: `Growth over ${k} year${k > 1 ? 's' : ''}: (1 + rate) to the power of ${k}` }, lib: [
        ...(k > 1 ? [q('grow-factor-one', 'E30', `=1+${r}`, `This is the growth of ONE year. The payment comes in year ${k}, so the money must grow ${k} years.`, `Growth = (1 + rate)^${k}.`), q('grow-factor-simple', 'E30', `=1+${r}*${k}`, 'You multiplied the rate by the years. That is simple interest. The years must be a power.', `Growth = (1 + rate)^${k}.`)] : []),
        q('grow-factor-more', 'E30', `=(1+${r})^${k + 1}`, `You used one year too many. The payment comes in year ${k}.`, `Growth = (1 + rate)^${k}.`),
        q('grow-factor-back', 'E30', `=1/(1+${r})^${k}`, `This factor goes back in time. The missing value stands today and the payment comes in year ${k}, so you must go forward.`, `Growth = (1 + rate)^${k}.`),
        q('grow-factor-divided', 'D3', '=D2/E30', `You divided by the growth. That goes back in time. The payment comes in year ${k}, so go forward: multiply.`, F3),
      ] },
    ];
  },
  'ear': (ex, d) => ['A', 'B'].flatMap((b, i) => {
    const c = i ? 'D2' : 'D1', x = d.at(new RegExp(`Bank ${b} quoted`)), m = d.at(new RegExp(`Bank ${b} compounding`)), cont = String(d.raw[m]).toLowerCase() === 'continuous', M = cont ? 0 : plainNo(d, m), G = cont ? 'Effective rate = EXP(quoted rate) − 1.' : 'Effective rate = (1 + quoted rate / times per year)^(times per year) − 1.';
    const word = { 12: 'once a month', 4: 'every quarter', 2: 'every half-year', 365: 'every day', 52: 'every week', 1: 'once a year' }, own = cont ? 'at every moment' : word[M] || `${M} times a year`;
    return Object.keys(word).map(Number).filter((k) => k !== M).flatMap((k) => { const g = k === 1 ? `1+${x}` : `(1+${x}/${k})^${k}`; return first([
      q(`${b}-count-${k}-no-minus`, c, `=${g}`, `There are two slips. You added interest ${word[k]}, but Bank ${b} adds it ${own}. And you did not subtract 1 at the end. So your number also holds the money you put in, not only the interest.`, G),
      ...(k === 1 ? [] : [q(`${b}-count-${k}`, c, `=${g}-1`, `You added interest ${word[k]}. Bank ${b} adds it ${own}, so use its own number of times per year.`, G)]),
    ]); });
  }),
  'growing': (ex, d) => {
    const g = d.at(/increase/), r = d.at(/Discount rate/i); if (!d.has(/Contract years/)) return [];
    const n = d.at(/Contract years/), P = d.at(/First-year payment/), N = plainNo(d, n), F = 'Value = first payment / (r − g) × (1 − ((1 + g)/(1 + r))^years).', FG = 'Use discount rate − yearly increase.', FP = 'Use the first-year payment as it is.', row = (y) => `E${20 + y}`;
    const gap = [
      q('own-gap-plus', 'E15', `=${r}+${g}`, 'You added the two rates. The payments rise every year, and that makes the contract worth MORE. So the increase is taken OFF the discount rate.', FG),
      q('own-gap-turned', 'E15', `=${g}-${r}`, 'You subtracted the wrong way round, so the value gets a minus. The discount rate comes first.', FG),
      q('own-gap-only-rate', 'E15', `=${r}`, 'You left out the yearly increase. The payments rise every year, so the increase is taken off the discount rate.', FG),
      q('own-gap-divided', 'E15', `=(1+${r})/(1+${g})-1`, 'You used the rate after growth, with a division. This formula needs the plain difference of the two rates.', FG),
    ];
    return [
      ...first([q('first-already-grown', 'D1', `=${P}*(1+${g})`, 'You let the first payment grow by one year. The first-year payment is already the payment at the end of year 1. The first rise comes only in year 2.', FP)]),
      q('first-moved-back', 'D1', `=${P}/(1+${r})`, 'You moved the first payment back to today before you used the formula. The formula already does that, so it would be done twice.', FP),
      q('first-monthly', 'D1', `=${P}/12`, 'You divided the payment by 12. The payment is for a whole year and comes once a year.', FP),
      q('first-all-years', 'D1', `=${P}*${n}`, 'You added up the first payment for all the years. The formula needs the payment of ONE year.', FP),
      ...first([q('missing-one-minus', 'D4', '=D2*D3', 'You left out "1 minus" in front of the power. The power is the part of the value that comes AFTER the contract ends. You want the part during the contract, and that is 1 minus it.', F)]),
      { typed: 1, alt: { E15: `=${r}-${g}`, D2: '=D1/E15' }, names: { E15: 'Discount rate minus the yearly increase' }, lib: gap },
      // a table with one payment for each year
      ...(N > 2 && N < 61 ? [{ alt: { D1: GONE, D2: GONE, D3: GONE, [row(1)]: `=${P}`, ...Object.fromEntries(Array.from({ length: N - 1 }, (_, i) => [row(i + 2), `=${row(i + 1)}*(1+${g})`])), D4: `=NPV(${r},${row(1)}:${row(N)})` },
        names: Object.fromEntries([...Array.from({ length: N }, (_, i) => [row(i + 1), `Payment of year ${i + 1}`]), ['D4', 'Value today: NPV with the discount rate and the payments of all the years']]), lib: first([
          q('range-short', 'D4', `=NPV(${r},${row(1)}:${row(N - 1)})`, `The payment of the last year is missing. Your cells stop one row too early: the contract has ${N} payments, and all of them must be in the NPV.`, 'Let the range go down to the row of the last year.'),
          q('range-late', 'D4', `=NPV(${r},${row(2)}:${row(N)})`, 'Your range starts one row too late, so the first payment is missing. And NPV then reads the payment of year 2 as if it came in year 1.', 'Start the range with the payment of year 1.'),
          q('range-year0', 'D4', `=${row(1)}+NPV(${r},${row(2)}:${row(N)})`, 'You added the first payment without moving it back, as if it were paid today. It comes at the end of year 1, so it belongs inside the NPV with all the others.', 'Put all the payments into one NPV.'),
          q('range-sum', 'D4', `=SUM(${row(1)}:${row(N)})`, 'You added up the payments of all the years as they are. Money that comes later is worth less today, so each payment must be moved back first.', 'Use NPV with the discount rate instead of SUM.'),
          q('range-again', 'D4', `=NPV(${r},${row(1)}:${row(N)})/(1+${r})`, 'NPV already gives the value today. You moved it back one more year.', 'Take the NPV as it is.'),
          q('range-start', 'D4', `=NPV(${r},${row(1)}:${row(N)})*(1+${r})`, 'You multiplied the NPV by (1 + rate). That is right only when the first payment comes today. Here it comes at the end of year 1.', 'Take the NPV as it is.'),
          q('range-growth-rate', 'D4', `=NPV(${g},${row(1)}:${row(N)})`, 'You used the yearly increase as the rate in NPV. The increase makes the payments bigger. The discount rate moves them back to today.', 'Use the discount rate in NPV.'),
          q('range-gap-rate', 'D4', `=NPV(${r}-${g},${row(1)}:${row(N)})`, 'You took the increase off the discount rate. But your payments already grow in the table, so the growth is counted twice.', 'Use the whole discount rate in NPV.'),
        ]) }] : []),
    ];
  },
  'perpetuity': (ex, d) => {
    const P = d.at(/Yearly payout/), r = d.at(/Return on the fund/), y = d.at(/First payout in year/), Rw = +(plainNo(d, r) * 100).toPrecision(12), R1 = +(1 + plainNo(d, r)).toPrecision(12), Pv = plainNo(d, P), F1 = 'Value one year before the first payout = yearly payout / return.', F = 'Value today = that value / (1 + return)^(first payout year − 1).', pw = `You divided by ${Rw} instead of ${Rw}%. Without the percent sign the number is 100 times too big, so the value is 100 times too small.`;
    return [
      ...first([
        q('not-discounted', 'D2', '=D1', 'This is still the value one year before the FIRST payout. That day is years away. A step is left out: the value must be moved back from there to today.', F),
        q('no-percent-typed', 'D1', `=${Pv}/${Rw}`, pw, F1), q('no-percent-half-typed', 'D1', `=${P}/${Rw}`, pw, F1),
      ]),
      ...(Rw > 0 ? [{ alt: { D1: `=${Pv}/${plainNo(d, r)}`, D2: `=D1/${R1}^${plainNo(d, y) - 1}` }, names: {}, lib: [
        { ...q('typed-no-percent', 'D1', `=${Pv}/${Rw}`, pw, F1), first: 1, own: 1 },
        { ...q('typed-year-too-many', 'D2', `=D1/${R1}^${plainNo(d, y)}`, 'You moved the value back one year too many. Payout / return gives the value one year BEFORE the first payout. So the power is the year of the first payout minus 1.', F), own: 1 },
        { ...q('typed-year-too-few', 'D2', `=D1/${R1}^${plainNo(d, y) - 2}`, 'You moved the value back one year too few. Payout / return gives the value one year before the first payout, so the power is the year of the first payout minus 1.', F), own: 1 },
      ] }] : []),
      { typed: 1, alt: { E12: `=${y}-1`, D2: `=D1/(1+${r})^E12` }, names: { E12: 'Years from the value back to today: first payout year minus 1' }, lib: [
        q('own-wait-full', 'E12', `=${y}`, 'You counted all the years until the first payout. Payout / return already gives the value one year before it, so one year less is left.', 'Years to go back = first payout year − 1.'),
        q('own-wait-more', 'E12', `=${y}+1`, 'You added a year. Payout / return gives the value one year BEFORE the first payout, so you must take one off.', 'Years to go back = first payout year − 1.'),
        q('own-wait-two', 'E12', `=${y}-2`, 'You took off two years. Payout / return gives the value ONE year before the first payout.', 'Years to go back = first payout year − 1.'),
        q('own-wait-forward', 'D2', `=D1*(1+${r})^E12`, 'You multiplied. That moves the value forward in time. It stands in the future and you want it today, so divide.', F),
        q('own-wait-simple', 'D2', `=D1/(1+${r}*E12)`, 'You multiplied the return by the years. That is simple interest. The years must be a power.', F),
      ] },
    ];
  },
  'changing-rate': (ex, d, ref) => {
    const rent = (/-([A-Z]\d+)\)/.exec(ref.cells.D5) || [])[1], c = (s) => (/^=([A-Z]\d+)/.exec(ref.cells[s]) || [])[1], y1 = c('D1'), r1 = c('D2'), y2 = c('D3'), r2 = c('D4'); if (![rent, y1, r1, y2, r2].every(Boolean)) return [];
    const why = (p) => `You used the yearly rate and the number of YEARS, so this counts only one rent a year. The rent is paid every month. So the ${p} period needs the rate of a month (yearly rate / 12) and the number of months (years × 12).`;
    return first([
      q('years-for-months-1', 'D5', `=PV(${r1},${y1},-${rent})`, why('first'), 'Use PV(yearly rate / 12, years × 12, −rent).'),
      q('years-for-months-2', 'D6', `=PV(${r2},${y2},-${rent})`, why('second'), 'Use PV(yearly rate / 12, years × 12, −rent).'),
      q('back-yearly', 'D7', `=D6/(1+${r1})^${y1}`, 'You moved the second block back with the yearly rate and whole years. The rate here is added every month, so go back month by month: with the rate of a month and the number of months.', 'Divide by (1 + yearly rate / 12)^(years × 12).'),
      q('back-yearly-second', 'D7', `=D6/(1+${r2})^${y1}`, 'There are two slips. You used the rate of the SECOND period, but the money is moved back through the first period. And you went back in whole years, while the rate is added every month.', 'Divide by (1 + first yearly rate / 12)^(first years × 12).'),
    ]);
  },
  'fee-loan': (ex, d) => {
    const cash = d.at(/Cash received/), fee = d.at(/Set-up fee/), y = d.at(/Years/), r = d.at(/yearly rate/), F4 = 'Use PMT(monthly rate, number of months, −(cash + fee)).', F5 = 'Use RATE(number of months, −payment, cash received).';
    return [
      ...first([
        q('fee-whole-each-month', 'D4', `=PMT(D3,D2,-${cash})+${fee}`, 'You added the WHOLE fee to every monthly payment, so the fee would be paid again each month. It is charged only once, and it is added to the debt. Then the payment covers it bit by bit, with interest.', F4),
        q('fee-spread', 'D4', `=PMT(D3,D2,-${cash})+${fee}/D2`, 'You split the fee evenly over the months. But the fee is added to the debt at the start, so the borrower also pays INTEREST on it. That interest is missing in your payment.', F4),
      ]),
      q('fee-each-year-twelfth', 'D4', `=PMT(D3,D2,-${cash})+${fee}/12`, 'You added a twelfth of the fee to every payment, so the fee would be paid again each year. It is charged only once and is a part of the debt.', F4),
      { typed: 1, alt: { D1: GONE, E20: `=PMT(D3,D2,-${cash})`, E21: `=PMT(D3,D2,-${fee})`, D4: '=E20+E21' }, names: { E20: 'Payment for the cash part of the loan', E21: 'Payment for the fee', D4: 'Monthly payment: the part for the cash plus the part for the fee' }, lib: first([
        q('fee-part-plain', 'E21', `=${fee}/D2`, 'You split the fee evenly over the months. But the fee is added to the debt at the start, so INTEREST must be paid on it too. That interest is missing.', 'Use PMT(monthly rate, number of months, −fee), or put the fee into the debt from the start.'.replace(', or put the fee into the debt from the start', '')),
        q('fee-part-years', 'E21', `=${fee}/${y}`, 'You split the fee over the YEARS and then added it to a monthly payment. It must be spread over the months, and with interest.', 'Use PMT(monthly rate, number of months, −fee).'),
        q('fee-part-twelve', 'E21', `=${fee}/12`, 'You divided the fee by 12, as if it were paid again every year. It is charged once and is paid back over all the months, with interest.', 'Use PMT(monthly rate, number of months, −fee).'),
      ]) },
      // RATE with the whole debt gives the monthly rate of the bank again. So here the monthly rate is no step of its own
      { typed: 1, alt: { D2: GONE, D3: GONE, D1: `=${cash}+${fee}`, D4: `=PMT(${r}/12,${y}*12,-D1)`, D5: `=RATE(${y}*12,-D4,${cash})` }, names: {}, lib: first([
        q('rate-with-cash-less-fee', 'D5', `=RATE(${y}*12,-D4,${cash}-${fee})`, 'You took the fee off the cash. The fee is already in the debt, and so in the payments. The borrower really receives the whole cash amount.', F5),
        q('rate-with-years', 'D5', `=RATE(${y},-D4,${cash})`, 'You used the number of years, but the payment is monthly. RATE needs the number of monthly payments: years × 12.', F5),
      ]) },
      q('ear-times-years', 'D6', `=(1+D5)^(${y}*12)-1`, 'You let the monthly rate grow over ALL the months of the loan. The effective rate is for one year, so the power is 12.', 'Effective rate = (1 + monthly rate)^12 − 1.'),
    ];
  },
  'balloon': (ex, d, ref) => {
    const i = d.at(/Interest per month/), N = d.at(/Months in the payment schedule/), y = d.at(/Agreement ends after/), L = (/-([A-Z]\d+)\)/.exec(ref.cells.D1) || [])[1], F = 'Use the interest per month as it is.', F2 = 'Use the months of the schedule as they are.';
    return [{ typed: 1, alt: { E15: `=${i}`, E16: `=${N}`, D1: `=PMT(E15,E16,-${L})` }, names: { E15: 'Interest per month', E16: 'Months in the payment schedule' }, lib: [
      q('own-month-rate-twelfth', 'E15', `=${i}/12`, 'You divided the rate by 12. It is already the interest of ONE month.', F),
      q('own-month-rate-yearly', 'E15', `=${i}*12`, 'You turned the rate into a yearly one. The payments come every month, so the monthly rate is needed.', F),
      q('own-month-rate-effect', 'E15', `=(1+${i})^12-1`, 'You turned the rate into an effective yearly rate. The payments come every month, so the monthly rate is needed.', F),
      q('own-schedule-times', 'E16', `=${N}*12`, 'You multiplied the schedule by 12. It is already given in months.', F2),
      q('own-schedule-years', 'E16', `=${N}/12`, 'You turned the schedule into years. The payments come every month and the rate is per month, so count months.', F2),
      q('own-schedule-agreement', 'E16', `=${y}*12`, 'You used the months of the agreement. The payment is set as if the loan ran over the whole schedule. The agreement only says when the rest must be paid.', F2),
      q('own-schedule-left', 'E16', `=${N}-${y}*12`, 'You used the months that are left after the agreement. The payment is set at the start, over the whole schedule.', F2),
    ] }];
  },
  'retirement': (ex, d) => {
    const N = d.at(/Years in retirement/), r = d.at(/Return on/), W = d.at(/Yearly amount/), F = 'Use the yearly return as it is.';
    return [{ typed: 1, alt: { E15: `=${r}`, D1: `=PV(E15,${N},-${W})`, D3: '=PMT(E15,D2,0,-D1)' }, names: { E15: 'Return per year' }, lib: [
      q('own-return-month', 'E15', `=${r}/12`, 'You divided the yearly return by 12. The amounts and the deposits come once a year, so the return of a whole year is needed.', F),
      q('own-return-whole', 'E15', `=${r}*100`, 'You used the percent as a whole number.', F),
      q('own-return-hundred', 'E15', `=${r}/100`, 'You divided the return by 100. The cell already holds a percent.', F),
    ] }];
  },
  'loan-pmt': (ex, d) => {
    const L = (d.at(/^(Loan|Amount borrowed|Amount)/) || 'B1'), r = d.at(/rate/), m = d.at(/per year/), y = d.at(/Years/), F3 = 'Use PMT(monthly rate, number of payments, −loan).';
    return [
      q('start-of-month-both', 'D3', `=PMT(D1,D2,-${L})/(1+D1)/(1+D1)`, 'Your payment is two months of interest too small. The first payment comes at the end of the first month, so nothing must be divided.', F3),
      q('count-years-times-two', 'D2', `=${y}*2`, 'You counted two payments a year. The loan is paid every month.', 'Number of payments = years × payments per year.'),
      q('loan-plus-simple-interest', 'D3', `=${L}*(1+${r}*${y})/D2`, 'You added the interest on the WHOLE loan for all the years and split it evenly. But the debt gets smaller with every payment, so less and less interest is paid.', F3),
    ];
  },
};
Object.entries(R6).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => e.first && !e.alt).map((e) => e.id)); return [...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n]; }; });
// ---- end of round 6 ----
// ==== round 7: each slip in its own helper cell, typed round rates, clearer reasons
const R7 = {
  'savings': (ex, d, ref) => {
    const r = d.at(/Return on the account/), n = d.at(/Number of years/), A = ref.answers[0], B = ref.answers[1], FB = 'Value today = amount in the account at the end / (1 + return)^years.';
    return first([
      q('extra-year-after', B, `=${A}/(1+${r})^(${n}-1)`, 'You moved the amount back one year too few. It stands at the end of the last year. From there to today there are as many years as the plan runs.', FB),
      q('back-one-year-more', B, `=${A}/(1+${r})^(${n}+1)`, 'You moved the amount back one year too many. It stands at the end of the last year, so the power is exactly the number of years.', FB),
    ]);
  },
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), a = [0, 1, 2, 3, 4].map((y) => (y ? d.at(new RegExp('^Payment year ' + y + '$'), 'B') : '')), k = [1, 2, 3, 4].find((y) => !d.raw[a[y]]), kn = [1, 2, 3, 4].filter((y) => y !== k), cell = (y) => `E${20 + y}`, F1 = 'Value today = payment / (1 + rate).';
    return [
      ...first([q('not-moved-forward', 'D3', '=D2', `This is what the missing payment is worth TODAY. One step is left out: the payment comes in year ${k}. Money that is paid later must be bigger to be worth the same, so let it grow with the rate for ${k} year${k > 1 ? 's' : ''}.`, `Cash flow in year ${k} = missing value today × (1 + rate)^${k}.`)]),
      ...(k > 1 ? [{ alt: { ...Object.fromEntries(kn.map((y) => [cell(y), `=${a[y]}/(1+${r})^${y}`])), D1: `=${kn.map(cell).join('+')}` }, names: { ...Object.fromEntries(kn.map((y) => [cell(y), `Value today of the payment of year ${y}`])), D1: 'Value today of the known payments: the values above added up' }, lib: [
        q('one-plain-1', cell(1), `=${a[1]}`, 'You used the payment of year 1 as it is, as if it were paid today. It is paid in one year, so it must be moved back one year first.', F1),
        q('one-forward-1', cell(1), `=${a[1]}*(1+${r})`, 'You multiplied. That moves the money forward in time. To get the value today you must divide.', F1),
        q('one-extra-1', cell(1), `=${a[1]}/(1+${r})^2`, 'You moved the payment of year 1 back two years. It is paid in one year, so move it back once.', F1),
        q('one-rate-1', cell(1), `=${a[1]}/${r}`, 'You divided by the rate alone. That is the formula for a payment that comes every year for ever. To go back one year divide by 1 PLUS the rate.', F1),
        q('one-minus-1', cell(1), `=${a[1]}*(1-${r})`, 'You took the percent off the payment. Going back one year is the opposite of growing one year, so you divide by (1 + rate).', F1),
      ] }] : []),
    ];
  },
  'perpetuity': (ex, d) => {
    const P = d.at(/Yearly payout/), r = d.at(/Return on the fund/), y = d.at(/First payout in year/), R = plainNo(d, r), Y = plainNo(d, y), F1 = 'Value one year before the first payout = yearly payout / return.', F = 'Value today = (payout / return) / (1 + return)^(first payout year − 1).';
    const rounds = [...new Set([Math.round(R * 100), Math.floor(R * 100), Math.ceil(R * 100)])].filter((k) => k > 0 && Math.abs(k / 100 - R) > 1e-9), fwd = 'You multiplied by the growth. That moves the value FORWARD in time. The payouts lie in the future and you want their value TODAY, so you must go back: divide.';
    return [
      ...first(rounds.map((k) => q(`round-rate-${k}`, 'D1', `=${P}/${k / 100}`, `You typed ${k}% for the return, but the fund earns ${+(R * 100).toPrecision(8)}%. You divide by this small number, so a little rounding changes the value a lot.`, `${F1} Click the cell of the return instead of typing it.`))),
      q('forward-too-far', 'D2', `=D1*(1+${r})^${y}`, `${fwd} And payout / return gives the value one year BEFORE the first payout, so the years to go back are one less.`, F),
      ...(Y > 2 ? [q('back-one-only', 'D2', `=D1/(1+${r})`, 'You went back one year only. Payout / return gives the value one year before the first payout. From there to today there are more years.', F),
        q('back-short-one', 'D2', `=D1/(1+${r})^(${y}-2)`, 'You went back one year too few. Payout / return gives the value one year before the first payout, so the years to go back are the first payout year minus 1.', F)] : []),
      q('forever-as-annuity', 'D1', `=PV(${r},${y},-${P})`, 'You used PV with the year of the first payout as the number of payments. PV counts payments that STOP after some years. This payout never stops, so its value is simply payout / return.', F1),
      q('forever-as-annuity-less', 'D1', `=PV(${r},${y}-1,-${P})`, 'You valued a few payments that stop, with PV. That is the value of the years of waiting, in which nothing is paid. The payout goes on for ever, so its value is payout / return.', F1),
    ];
  },
  'growing': (ex, d) => {
    const g = d.at(/increase/), r = d.at(/Discount rate/i); if (!d.has(/Contract years/)) return [];
    const n = d.at(/Contract years/), P = d.at(/First-year payment/), F = 'Value = first payment / (r − g) × (1 − ((1 + g)/(1 + r))^years).', last = 'You let the payment grow to the end of the contract and then used PV as if this big payment came in EVERY year. But the payments start small and rise step by step, so your value is too high.';
    return first([
      q('last-payment-all', 'D4', `=PV(${r},${n},-${P}*(1+${g})^${n})`, last, F), q('last-payment-all-less', 'D4', `=PV(${r},${n},-${P}*(1+${g})^(${n}-1))`, last, F),
      q('moved-to-end', 'D4', `=D2*(1-D3)*(1+${r})^${n}`, 'You moved the value forward to the end of the contract. The question asks what the contract is worth TODAY, and the formula already gives that.', 'Stop after the formula: nothing more is multiplied.'),
      q('moved-back-again', 'D4', `=D2*(1-D3)/(1+${r})^${n}`, 'You moved the value back to today once more. The formula already gives the value today, so it is discounted twice.', 'Stop after the formula: nothing more is divided.'),
    ]);
  },
  'changing-rate': (ex, d, ref) => {
    const m = (c, re) => (re.exec(ref.cells[c]) || [])[1], R = m('D5', /-([A-Z]\d+)\)/), y1 = m('D1', /=([A-Z]\d+)\*/), y2 = m('D3', /=([A-Z]\d+)\*/); if (!R || !y1 || !y2) return [];
    const F = 'Use PV(first monthly rate, months of the first period, 0, −block 2).';
    return first([
      { id: 'years-in-every-count', step: 'D7', over: { D5: `=PV(D2,${y1},-${R})`, D6: `=PV(D4,${y2},-${R})`, D7: `=PV(D2,${y1},0,-D6)` }, why: 'You counted YEARS everywhere, but with the rate of a month. The rent is paid every month, so there are 12 payments in each year. Rate and count must belong together: a monthly rate needs the number of months.', fix: 'Use years × 12 in every cell, also when you move block 2 back to today.' },
      q('compounded-forward', 'D7', '=FV(D2,D1,0,-D6)', 'You moved block 2 forward in time. It is worth that amount at the START of the second period, which lies in the future. You want the value today, so you must go back: divide by the growth.', F),
    ]);
  },
  'fee-loan': (ex, d) => {
    const cash = d.at(/Cash received/), fee = d.at(/Set-up fee/);
    return [
      ...first([
        q('fee-left-out', 'D4', `=PMT(D3,D2,-(D1-${fee}))`, 'You left the fee out of the debt. The bank adds the fee to the loan, so the payment must pay back the cash AND the fee, with interest on both.', 'Use PMT(monthly rate, number of months, −(cash + fee)).'),
        q('nominal-times-12', 'D6', '=D5*12', 'You multiplied the monthly rate by 12. That leaves out that the interest of one month also costs interest in the next months. The effective rate counts that too.', 'Effective rate = (1 + monthly rate)^12 − 1. EFFECT(monthly rate × 12, 12) gives the same.'),
        q('only-bank-rate', 'D6', `=(1+${d.at(/yearly rate/)}/12)^12-1`, 'Your result is only the rate of the bank again, so the fee has no effect on it. RATE must compare the payments with the CASH that arrived. When it gets the debt with the fee in it, it only finds the rate that the bank already told you.', 'First RATE(number of months, −payment, cash received). Then (1 + that rate)^12 − 1.'),
        q('rate-with-debt', 'D5', `=RATE(D2,-D4,${cash}+${fee})`, 'You put the whole debt into RATE, with the fee in it. Then you only get the rate of the bank back. But the fee never arrives in the account: the payments are for a bigger debt than the cash that was received. That is what makes the loan more expensive.', 'Use RATE(number of months, −payment, cash received).'),
      ]),
    ];
  },
  'ear': (ex, d) => ['A', 'B'].flatMap((b, i) => {
    const c = i ? 'D2' : 'D1', x = d.at(new RegExp(`Bank ${b} quoted`)), m = d.at(new RegExp(`Bank ${b} compounding`)), cont = String(d.raw[m]).toLowerCase() === 'continuous';
    return cont ? first([2.7, 2.72, 2.718].map((e) => q(`${b}-e-typed-${e}`, c, `=${e}^${x}-1`, `You typed ${e} for the number e. That is rounded, and the two banks differ only a little. EXP knows this number with all its decimals.`, 'Use EXP(quoted rate) − 1.'))) : [];
  }),
};
{ const e2 = []; for (const b of ['a', 'b', 'A', 'B']) for (const k of [3, 4, 5]) e2.push(`${b}-rate-rounded-${k}`); DROP.ear = [...(DROP.ear || []), ...e2]; }
Object.entries(R7).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n.filter((e) => e.first && !e.alt), ...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n.filter((e) => !(e.first && !e.alt))]; }; });
// the older texts of the same mistakes are replaced
const old7 = (id, ex, d, ref) => new Set(R7[id] ? R7[id](ex, d, ref).filter((e) => !e.alt).map((e) => e.id) : []);
// ---- end of round 7 ----
// ==== round 8: sheets with some numbers typed and some cells clicked, and two slips in one sheet
// Half-typed sheets: the model once more, with typed numbers in some steps only.
// o.sets: [{ step: true, or the list of cells typed there }]. o.vals: [[steps whose own result is typed]].
// o.few: without the first ones. o.full: [the cells that are typed everywhere, or 'pct' (all percents), or 'all']: then the mistakes of lib are kept with typed numbers too
const semi8 = (ref, d, o8 = {}, lib = []) => {
  const keys = Object.keys(ref.cells), isNo = (c) => /^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[c] ?? '')), M = new SheetModel({ ...d.raw, ...ref.cells }), val = (c) => { try { return M.value(c); } catch (_) { return NaN; } };
  const put = (f, on) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?![\d(])/g, (x, a, b) => (b || ref.cells[a] !== undefined || !isNo(a) || (on !== true && !on.includes(a)) ? x : `(${String(d.raw[a]).trim()})`)), help = keys.filter((c) => !ref.answers.includes(c)), end = keys.indexOf(ref.answers[0]);
  const made = [...(o8.few ? [] : [
    Object.fromEntries(help.map((c) => { const v = val(c); return typeof v === 'number' && isFinite(v) && +v.toPrecision(4) === v ? [c, `=(${+v.toPrecision(4)})`] : [c, ref.cells[c]]; })), // helper numbers worked out in the head (55 for the coupon)
    Object.fromEntries(help.map((c) => [c, put(ref.cells[c], true)])), // helper steps typed, the answers with cells
    ...(ref.answers.length > 1 ? [Object.fromEntries(keys.slice(0, end + 1).map((c) => [c, put(ref.cells[c], true)]))] : []), // typed up to the first answer
    ]),
    ...(o8.sets || []).map((s) => Object.fromEntries(Object.entries(s).map(([c, on]) => [c, put(ref.cells[c], on)]))),
    ...(o8.vals || []).map((l) => Object.fromEntries(l.map((c) => [c, `=(${+val(c).toPrecision(12)})`]))),
  ], seen = new Set([JSON.stringify(ref.cells)]), of = (o, on) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, put(f, on)])), own = ref.cells;
  const full = (o8.full || []).map((f) => { const on = f === 'all' ? true : f === 'pct' ? Object.keys(d.raw).filter((c) => isNo(c) && /%/.test(d.raw[c])) : f; return { alt: of(own, on), names: {}, lib: lib.filter((e) => e && !e.alt && !e.two && !e.up && own[e.step] !== undefined && !/[+~]/.test(String(e.id))).map((e) => { const a = e.over || { [e.step]: e.wrong }, b = of(a, on); return JSON.stringify(a) === JSON.stringify(b) ? null : { id: `${e.id}-half`, step: e.step, ...(e.over ? { over: b } : { wrong: b[e.step] }), why: e.why, fix: e.fix, own: 1 }; }).filter(Boolean) }; });
  return [...full, ...made.map((o) => ({ alt: { ...ref.cells, ...o }, names: {}, lib: [] })).filter((a) => keys.some((c) => a.alt[c] !== own[c] && (String(own[c]).match(/[A-Z]\d+/g) || []).some((x) => { const v = isNo(x) ? parseFloat(d.raw[x]) : NaN; return !isNo(x) || /%/.test(d.raw[x]) || !Number.isInteger(v) || Math.abs(v) >= 100; })))].filter((a) => { const k = JSON.stringify(a.alt); if (seen.has(k)) return false; seen.add(k); return true; });
};
const R8 = {
  'fee-loan': (ex, d, ref) => {
    const L = d.at(/[Cc]ash/), f = d.at(/[Ff]ee/), r = d.at(/yearly rate/), Y = d.at(/Years/i), why = 'You put the whole debt into RATE, with the fee in it. Then RATE only finds the rate of the bank again, so the fee has no effect. But the fee never arrives in the account. Compare the payments with the CASH that was received: that is what makes the loan more expensive.', fix = 'Use RATE(number of months, −payment, cash received).';
    const nm = { D4: 'Monthly payment: PMT with the monthly rate, the number of months and the whole debt (cash + fee)', D5: 'True monthly rate: RATE with the number of months, the payment and the cash received' }, rows = (n) => [{ ...q('rate-with-debt-own', 'D5', `=RATE(${n},-D4,${L}+${f})`, why, fix), own: 1 }, { ...q('rate-with-debt-own1', 'D5', `=RATE(${n},-D4,D1)`, why, fix), own: 1 }];
    return [
      ...first([q('quoted-as-effective', 'D6', `=${r}`, 'Your result is just the quoted yearly rate of the bank. So the fee has no effect, and neither has the monthly interest. Two things are needed. RATE must compare the payments with the CASH that arrived, not with the debt that has the fee in it. And a monthly rate becomes a yearly one with (1 + rate)^12 − 1, not with × 12.', 'First RATE(number of months, −payment, cash received). Then (1 + that rate)^12 − 1.')]),
      { alt: { D1: ref.cells.D1, D2: GONE, D3: GONE, D4: `=PMT(${r}/12,${Y}*12,-D1)`, D5: `=RATE(${Y}*12,-D4,${L})` }, names: nm, typed: 1, lib: rows(`${Y}*12`).slice(0, 1) },
      { alt: { D1: ref.cells.D1, D2: ref.cells.D2, D3: GONE, D4: `=PMT(${r}/12,D2,-D1)` }, names: nm, lib: rows('D2').slice(0, 1) },
    ];
  },
  'savings': (ex, d) => {
    const r = d.at(/Return/);
    const C = d.at(/deposit/), n = d.at(/Number of years/);
    return first([q('one-deposit-more', 'D2', `=FV(${r},${n}+1,-${C})`, 'You used one year more in FV, to give every deposit its extra year. But then FV also counts one deposit MORE, at the very end. That deposit is never made.', 'Use the real number of years and multiply by (1 + return). Then every deposit earns one more year, and no deposit is added.'), { ...q('year-start-twice', 'D2', `=D1*(1+${r})^2`, 'You counted the extra year of return two times. The deposits come at the START of each year, so each one earns interest for ONE extra year, not two. Multiplying by (1 + return) one time does that. A 1 in the last place of FV does the same.', 'Do it only once: either multiply the normal FV by (1 + return), or put the 1 in FV.'), own: 1 }]);
  },
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), pv0 = d.at(/Value today/), a = [0, 1, 2, 3, 4].map((y) => (y ? d.at(new RegExp('^Payment year ' + y + '$'), 'B') : '')), k = [1, 2, 3, 4].find((y) => !d.raw[a[y]]), S = [1, 2, 3, 4].filter((y) => y !== k).map((y) => a[y]).join('+');
    const back = k < 4 ? ` What is left then stands in year 4, but the missing payment comes in year ${k}. So it must also be moved back from year 4 to year ${k}.` : '', fix = k < 4 ? `Move every known payment to year 4 first: payment × (1 + rate)^(years until year 4). Take them off the value of the deal in year 4. Then divide by (1 + rate)${k < 3 ? `^${4 - k}` : ''} to come back to year ${k}.` : 'Move every known payment to year 4 first: payment × (1 + rate)^(years until year 4). Then take them off the value of the deal in year 4.';
    return first([q('end-value-minus-plain', 'D3', `=${pv0}*(1+${r})^4-(${S})`, `${k < 4 ? 'There are two mistakes. ' : ''}You moved the value of the deal to year 4, but you took off the known payments as they are. The payments before year 4 must be moved to year 4 too: they would earn interest until then.${back}`, fix)]);
  },
  'growing': (ex, d) => {
    if (!d.has(/First-year payment/)) return [];
    const r = d.at(/Discount rate/), g = d.at(/increase/), n = d.at(/years/), P = d.at(/First-year payment/), F = 'Value = first payment / (r − g) × (1 − ((1 + g)/(1 + r))^years).', flat = 'And PV is the formula for payments that stay the SAME every year. Here they rise every year, so you need the formula for a growing annuity.';
    const und = 'And you did not move the payments back to today. Money that comes later is worth less today.';
    return first([
      ...[[n, 0], [`(${n}-1)`, 1]].map(([k, i]) => q(`last-times-years-${i}`, 'D4', `=${P}*(1+${g})^${k}*${n}`, `There are two mistakes. You took the big payment at the end of the contract and multiplied it by the years. But the payments start small and rise step by step, so the earlier ones are smaller. ${und}`, F)),
      q('average-times-years', 'D4', `=(${P}+${P}*(1+${g})^(${n}-1))/2*${n}`, `You added up the payments with the average of the first and the last one. ${und.slice(4)[0].toUpperCase()}${und.slice(5)}`, F),
      q('rates-added', 'D4', `=PV(${r}+${g},${n},-${P})`, `There are two mistakes. The rate that you put into PV is the discount rate PLUS the yearly increase. Rising payments are worth more, so the increase must be taken OFF the discount rate. ${flat}`, F),
    ]);
  },
};
const old8 = (id, ex, d, ref) => new Set(R8[id] ? R8[id](ex, d, ref).filter((e) => !e.alt).map((e) => e.id) : []);
Object.entries(R8).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n.filter((e) => e.first && !e.alt), ...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n.filter((e) => !(e.first && !e.alt))]; }; });
const daily10 = (d) => [/Bank A compounding/, /Bank B compounding/].map((x) => d.at(x)).filter((c) => +d.raw[c] >= 100); // 365 typed in the power is not read as a cell
const half8 = { 'ear': (d) => ({ full: [...daily10(d).map((c) => [c]), ...(daily10(d).length > 1 ? [daily10(d)] : [])] }), 'missing-cf': () => ({ full: ['pct'] }), 'growing': () => ({ full: ['pct'] }), 'savings': () => ({ full: ['pct'] }), 'fee-loan': (d) => ({ full: [[d.at(/Years/)], [d.at(/yearly rate/), d.at(/Years/)]] }) };
// ---- end of round 8 ----
// ==== round 10: two percents of the question are the same number (coupon 3.5% and new yield 3.5%). A typed 3.5% then belongs to no
// certain cell, so the app leaves the whole formula as typed. The model once more, with exactly these formulas typed.
const twin10 = (ref, d, list) => {
  const nos = Object.keys(d.raw).filter((c) => /^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[c]))), v = (c) => String(d.raw[c]).replace(/\s/g, ''), tw = nos.filter((c) => /%$/.test(v(c)) && nos.some((x) => x !== c && v(x) === v(c))); if (!tw.length) return [];
  const has = (f) => (String(f).match(/[A-Z]\d+/g) || []).some((x) => tw.includes(x)), put = (f, on) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?![\d(])/g, (x, a, b) => (b || ref.cells[a] !== undefined || !on.includes(a) ? x : `(${v(a)})`));
  const main = list.filter((e) => e && !e.alt && !e.two && !e.typo && !e.up && ref.cells[e.step] !== undefined && !/[+~]|-typed|-half$/.test(String(e.id))).slice(0, 260);
  const val = (o, c) => { try { return new SheetModel({ ...d.raw, ...ref.cells, ...o }).value(c); } catch (_) { return NaN; } };
  // with two equal numbers some mistakes change nothing (the coupon from the new yield, when both are the same)
  const live = (e) => { const w = val(e.over || { [e.step]: e.wrong }, e.step), v = val({}, e.step); return typeof w !== 'number' || !isFinite(w) || Math.abs(w - v) > 1e-7 * Math.max(1e-6, Math.abs(v)); };
  return [nos, tw].map((on) => { const one = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, has(f) ? put(f, on) : f])); return { alt: one(ref.cells), names: {}, lib: main.filter(live).map((e) => { const o = one(e.over || { [e.step]: e.wrong }); return { ...e, own: 1, ...(e.over ? { over: o } : { wrong: o[e.step] }) }; }) }; }).filter((a, i, l) => !i || JSON.stringify(a.alt) !== JSON.stringify(l[0].alt));
};
// two equal numbers in the question: an entry that then gives the right number is no mistake in this version
const twinLive = (ref, d, list) => {
  const v = Object.values(d.raw).map((x) => String(x).replace(/\s/g, '')).filter((x) => /^-?[\d.]+%$/.test(x)); if (new Set(v).size === v.length) return list;
  const val = (o, c) => { try { return new SheetModel({ ...d.raw, ...ref.cells, ...o }).value(c); } catch (_) { return NaN; } };
  return list.filter((e) => { if (!e || e.alt || !(e.wrong || e.over)) return true; const w = val(e.over || { [e.step]: e.wrong }, e.step), u = val({}, e.step); return typeof w !== 'number' || !isFinite(w) || Math.abs(w - u) > 1e-7 * Math.max(1e-6, Math.abs(u)); });
};
// A mistake in a late step, written with the earlier steps (D1) where it holds one of them word for word. The number is the
// same, and now it is also found on top of another mistake in that earlier step.
const stack10 = (ref, d, list) => {
  const C = ref.cells, w2 = Object.fromEntries(Object.entries(d.raw).map(([c, t], i) => { const m = /^\s*(-?[\d.]+)\s*(%?)\s*$/.exec(t); return [c, m ? `${+(m[1] * (1 + 0.0137 * (i + 1))).toPrecision(12)}${m[2]}` : t]; })), at = (raw, f, c) => { try { return new SheetModel({ ...raw, ...C, [c]: f }).value(c); } catch (_) { return NaN; } };
  const body = Object.fromEntries(Object.keys(C).map((c) => [c, String(C[c]).slice(1)]).filter(([, b]) => /[-+*/^(]/.test(b) && b.length > 4)), below = (c, x, k = 0) => k < 9 && (String(C[c]).match(/[A-Z]\d+/g) || []).some((y) => y === x || (C[y] !== undefined && y !== c && below(y, x, k + 1)));
  // a step that another layout leaves out cannot stand in the shared entries
  const none = new Set(list.filter((e) => e && e.alt).flatMap((e) => Object.keys(e.alt).filter((c) => e.alt[c] === '=1.7390851332')));
  return list.map((e) => {
    if (!e || e.alt || typeof e.wrong !== 'string' || C[e.step] === undefined) return e; let f = e.wrong;
    for (const s of Object.keys(body)) { if (none.has(s)) continue; if (s === e.step || !f.includes(body[s]) || !below(e.step, s)) continue; const g = f.split(`(${body[s]})`).join(s).split(body[s]).join(s); if (g !== f && [d.raw, w2].every((r) => { const u = at(r, f, e.step), v = at(r, g, e.step); return typeof u === 'number' && Math.abs(u - v) <= 1e-9 * Math.max(1e-9, Math.abs(u)); })) f = g; }
    return f === e.wrong ? e : { ...e, wrong: f, flat10: e.wrong };
  });
};
// ==== round 9: a percent typed wrong by hand (rounded, without the % sign, the decimal point in another place), alone and
// together with one of the known mistakes. The list stands in a copy of the model of its own.
const slip9 = (ref, d, list, max = 350) => {
  const pct = Object.keys(d.raw).filter((c) => /^\s*-?\d+(\.\d+)?\s*%\s*$/.test(String(d.raw[c])) && parseFloat(d.raw[c]) > 0), cells = ref.cells, out = [], pairs = []; if (!pct.length) return [];
  const rx = (c) => new RegExp(`(^|[^A-Z$\\d])${c}(?![\\d(])`, 'g'), has = (f, c) => rx(c).test(f), low = (t) => (/^(You|The|This|There|In|It|A|An|Your|With|Without|After|That|Only) /.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  const flat = (o, c, k = 0) => (k > 6 ? '' : String(o[c]).slice(1).replace(/[A-Z]+\d+/g, (x) => (o[x] !== undefined && x !== c ? `(${flat(o, x, k + 1)})` : x)));
  // every step written out: the same wrong percent then stands everywhere
  const deep = (f, k = 0) => (k > 8 || f.length > 400 ? '' : f.replace(/[A-Z]+\d+/g, (x) => (cells[x] !== undefined ? `(${deep(String(cells[x]).slice(1), k + 1)})` : x)));
  const all = list.filter((e) => e && !e.alt && !e.two && !e.typo && cells[e.step] !== undefined && (e.wrong || e.over) && !/^swapped-amounts$|^negative-sign$|[+]|100|hundred|whole-n|percent|thousand/.test(String(e.id)) && !/two mistakes|two things|three mistakes|two slips|by hand|percent sign/i.test(String(e.why))).map((e) => [e, flat(e.over || { [e.step]: e.wrong }, e.step)]);
  pct.forEach((c) => {
    const v = parseFloat(d.raw[c]), no = (x) => +x.toPrecision(10), says = `The question says ${v}%.`, fix = 'Click the cell with the percent instead of typing it.';
    const lits = [[`(${v})`, `Without the percent sign, Excel reads ${v} as ${no(v * 100)}%. ${says}`], [`(${no(v / 10)})`, `Excel reads the number ${no(v / 10)} as ${no(v * 10)}%. ${says}`], [`(${no(v / 10)}%)`, `Your percent is ten times too small: ${no(v / 10)}%. The decimal point is in the wrong place. ${says}`],
      ...[...new Set([Math.floor(v), Math.ceil(v)])].filter((x) => x > 0 && x !== v).map((x) => [`(${x}%)`, `You typed the rounded number ${x}% by hand. ${says} A small difference in a percent moves the result a lot.`])];
    // the words must fit what stands in the cell: 1.45 for 1.045, or a rate per month typed by hand
    const rates = [v * 100, v * 10, v / 10, ...lits.slice(3).map(([t]) => parseFloat(t.slice(1)))].map(no), per = new RegExp(`^=${c}/([A-Z]\\d+|\\d+)$`), one = new RegExp(`(^|[^\\d.])1\\+${c}(?![\\d/*])`);
    const word = (f, i, say) => {
      const x = rates[i], m = per.exec(f), far = i > 2 ? 'A small difference in a percent moves the result a lot.' : 'The decimal point is in the wrong place.';
      if (m) { const k = /^\d/.test(m[1]) ? +m[1] : parseFloat(d.raw[m[1]]); if (!(k > 1)) return say; const r4 = (y) => +(y / k).toPrecision(4); return `You typed the rate of one period by hand. Your ${r4(x)}% per period belongs to ${x}% per year. The question says ${v}% per year, and that is ${r4(v)}% per period. ${far}`; }
      if (one.test(f) && i !== 0) return `1 plus ${v}% is ${no(1 + v / 100)}. Your number ${no(1 + x / 100)} stands for 1 plus ${x}%, and that is another rate. ${far}`;
      return say;
    };
    lits.forEach(([t, say0], i) => {
      const put = (f) => f.replace(rx(c), (m, a) => a + t);
      Object.keys(cells).forEach((s) => { if (has(String(cells[s]), c)) out.push({ id: `slip-${c}-${i}`, step: s, wrong: put(String(cells[s])), own: 1, why: word(String(cells[s]), i, say0), fix }); });
      all.forEach(([e, f]) => { const say = word(String(cells[e.step]), i, say0); const g = /[A-Z]\d+:/.test(f) ? f : deep(f); [f, ...(g !== f && g.length < 300 && !g.includes('()') && has(g, c) ? [g] : [])].forEach((h, j) => { if (has(h, c)) pairs.push({ id: `${e.id}+slip-${c}-${i}${j ? 'a' : ''}`, step: e.step, wrong: '=' + put(h), own: 1, two: true, why: `There are two mistakes. One: ${low(e.why)} Two: ${low(say)}`, fix: `${e.fix || ''} ${fix}`.trim() }); }); });
    });
  });
  const M = new SheetModel({ ...d.raw, ...cells }), at = (m, c) => { try { return m.value(c); } catch (_) { return NaN; } }, live = (e) => { const w = at(new SheetModel({ ...d.raw, ...cells, [e.step]: e.wrong }), e.step), v = at(M, e.step); return typeof w === 'number' && isFinite(w) && Math.abs(w - v) > 1e-7 * Math.max(1e-6, Math.abs(v)); };
  // the same number twice: only the first text stays (the order of the list decides, as for a single mistake)
  const seen = new Set(all.map(([e, x]) => `${e.step}|${(+at(new SheetModel({ ...d.raw, ...cells, [e.step]: '=' + x }), e.step)).toPrecision(9)}`)), only = pairs.filter((e) => { const k = e.step + '|' + (+at(new SheetModel({ ...d.raw, ...cells, [e.step]: e.wrong }), e.step)).toPrecision(9); return seen.has(k) ? false : seen.add(k); });
  const thin = only.length <= max ? only : only.filter((_, i) => Math.floor((i * max) / only.length) !== Math.floor(((i - 1) * max) / only.length));
  return [{ alt: { ...cells }, names: {}, lib: [...out, ...thin].filter(live) }];
};
const R9 = {
  'growing': (ex, d) => {
    if (!d.has(/[Rr]ent just paid/)) return [];
    const P = d.at(/[Rr]ent just paid/), g = d.at(/increase/), G = +(plainNo(d, g) * 100).toPrecision(8);
    return first([q('plus-kroner', 'D1', `=${P}+(${G})`, `You added ${G} to the rent, as if the increase was ${G} kroner. The increase is ${G} PERCENT of the rent, so the rent must be multiplied.`, "Next year's rent = rent just paid × (1 + yearly increase).")]);
  },
  'ear': (ex, d) => {
    const out = [];
    [['A', 'D1'], ['B', 'D2']].forEach(([b, s]) => {
      const r = d.at(new RegExp(`Bank ${b} quoted`)), n = d.at(new RegExp(`Bank ${b} compounding`)), F = 'Effective rate = (1 + quoted rate / times per year)^(times per year) − 1.';
      out.push(q(`${b}-rate-times-growth`, s, `=${r}/${n}*(1+${r}/${n})^${n}`, 'You multiplied the rate of one period by the growth of the whole year. The growth of the year already holds the money you put in (the 1) and all the interest. To keep only the interest, take 1 off.', F),
        q(`${b}-power-less`, s, `=(1+${r}/${n})^(${n}-1)-1`, 'You used one period too few. Interest is added in every period of the year, also in the last one.', F),
        q(`${b}-power-more`, s, `=(1+${r}/${n})^(${n}+1)-1`, 'You used one period too many. The power is the number of times per year.', F));
    });
    return first(out);
  },
};
Object.entries(R9).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n.filter((e) => e.first && !e.alt), ...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n.filter((e) => !(e.first && !e.alt))]; }; });
// ---- end of round 9 ----
const R10 = {
  'ear': (ex, d) => {
    const a = d.at(/Bank A quoted/), m = d.at(/Bank A compounding/), b = d.at(/Bank B quoted/), k = d.at(/Bank B compounding/), con = (c) => /contin/i.test(String(d.raw[c])), ear = (r, n) => (con(n) ? `=EXP(${r})-1` : `=EFFECT(${r},${n})`), fix = (x) => `Use the quoted rate and the compounding of Bank ${x}.`, why = (x, y) => `This is the answer for Bank ${y}. You used the rate and the compounding of Bank ${y} in the step for Bank ${x}.`;
    return [q('a-from-b', 'D1', ear(b, k), why('A', 'B'), fix('A')), q('b-from-a', 'D2', ear(a, m), why('B', 'A'), fix('B')),
      ...(con(m) ? [q('a-nominal-12', 'D1', `=NOMINAL(${a},12)`, 'There are two mistakes. NOMINAL goes the other way: from an effective rate to a quoted rate, and here the quoted rate is given. And Bank A adds interest all the time (continuous), not every month.', 'Effective rate = EXP(quoted rate) − 1.')]
        : [q('a-nominal-12', 'D1', `=NOMINAL(${a},12)`, 'NOMINAL goes the other way: from an effective rate to a quoted rate. Here the quoted rate is given, and you need the effective rate.', 'Use EFFECT with the quoted rate and the compounding of Bank A.')])];
  },
  'growing': (ex, d) => {
    if (!d.has(/[Rr]ent just paid/)) return []; const P = d.at(/[Rr]ent just paid/);
    return first([q('rent-only-copied', 'D1', `=${P}`, 'This is the rent that was just paid. That money is already gone. The next rent comes in one year, and it is higher by the yearly increase.', "Next year's rent = rent just paid × (1 + yearly increase).")]);
  },
  'changing-rate': (ex, d) => {
    if (!d.has(/first period/) || !d.has(/second period/)) return [];
    const r1 = d.at(/rate, first/), y1 = d.at(/Years, first/), r2 = d.at(/rate, second/), y2 = d.at(/Years, second/), F = 'Divide by (1 + first yearly rate / 12)^(years of the first period × 12).'; const own = 'You moved the second block back by its OWN number of years. It must go back over the years that come BEFORE it: the first period.', yr = 'You also counted in whole years, but the rate is added every month.';
    return only([
      q('back-own-years', 'D7', `=D6/(1+${r1})^${y2}`, `There are two mistakes. ${own} ${yr}`, F),
      q('back-own-years-rate', 'D7', `=D6/(1+${r2})^${y2}`, `You moved the second block back with its OWN rate and its OWN number of years. It must go back over the first period, with the rate of the first period. ${yr}`, F),
      q('back-own-months-rate', 'D7', `=D6/(1+D4)^D3`, 'You moved the second block back with its OWN rate and its OWN number of months. It must go back over the months that come BEFORE it: the first period, with the rate of the first period.', F),
    ]);
  },
};
Object.entries(R10).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n, ...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id))]; }; });
// ---- end of round 10 ----
// the cells that a cell builds on, directly and through other cells
const under = (cells, c, seen = new Set()) => { (String(cells[c] || '').match(/[A-Z]\d+/g) || []).forEach((x) => { if (cells[x] !== undefined && !seen.has(x)) { seen.add(x); under(cells, x, seen); } }); return seen; };
// a formula with every step written out, so that only the numbers of the question are left
const spell = (cells, f, d = 0) => (d > 9 ? f : String(f).replace(/[A-Z]+\d+/g, (x) => (cells[x] === undefined ? x : `(${spell(cells, String(cells[x]).slice(1), d + 1)})`)));
// Students often do several steps in one cell. So every mistake in a step is also looked for in the later steps: there
// the cell shows the number that this one mistake leads to.
// A mistake that holds another entry inside (a sum that is discounted afterwards) must be tried before that entry.
const sorted = (cells, l) => {
  const f = l.map((e) => { const o = e.over || { [e.step]: e.wrong }; return spell({ ...cells, ...o }, String(o[e.step]).slice(1)).replace(/[\s()]/g, ''); }), out = [];
  l.forEach((e, i) => { let k = e.first ? 0 : out.findIndex((j) => l[j].step === e.step && !l[j].first && f[i] !== f[j] && f[i].includes(f[j])); if (e.first) while (k < out.length && l[out[k]].first) k++; out.splice(k < 0 ? out.length : k, 0, i); });
  return out.map((i) => l[i]);
};
const lift = (cells, list0) => {
  const list = sorted(cells, list0);
  return [...list, ...list.flatMap((e) => (e.own ? [] : Object.keys(cells)).filter((c) => c !== e.step && under(cells, c).has(e.step)).map((c) => ({ ...e, wrong: undefined, up: 1, step: c, over: { [c]: cells[c], ...(e.over || { [e.step]: e.wrong }) } })))];
};
const same = (id, l) => l.map((e) => { const t = SAME[id] && SAME[id][e.id], x = t ? { ...e, why: t[0], fix: t[1] } : e; return x.lib ? { ...x, lib: same(id, x.lib) } : x; });
// Students often type the numbers of the question into their formulas (1.055 instead of 1 + the rate cell). Such a sheet does
// not follow when the numbers move, so the same mistakes are also kept with typed numbers.
const typedCopy = (d, cells, lib, names = {}) => {
  const num = Object.keys(d.raw).filter((c) => /^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[c]))), lit = (f) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?!\d)/g, (x, a, b) => (b || !num.includes(a) || cells[a] !== undefined ? x : `(${String(d.raw[a]).trim()})`)).replace(/\b1([+-])\((\d+(?:\.\d+)?)%\)(?![*\/^])/g, (_, o, v) => String(+(1 + (o + v) / 100).toPrecision(12))), all = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, lit(f)]));
  // a layout without one of the steps keeps the formulas as they were written before stack10
  const none = Object.keys(cells).filter((c) => cells[c] === '=1.7390851332'), old = (e) => (e.flat10 && none.some((c) => new RegExp(`${c}(?!\\d)`).test(e.wrong)) ? { ...e, wrong: e.flat10 } : e);
  return { alt: all(cells), names, lib: lib.filter((e) => !e.alt && !e.up).map(old).map((e) => ({ ...e, own: 1, wrong: e.wrong && lit(e.wrong), over: e.over && all(e.over) })) };
};
const all = (id) => (ex, d, ref) => {
  const own = OWN[id] || [], drop = DROP[id] || [], tag = (l) => l.filter((e) => !drop.includes(e.id)).map((e) => (e.lib ? { ...e, lib: tag(e.lib) } : own.includes(e.id) ? { ...e, own: 1 } : e));
  const gone7 = new Set([...old7(id, ex, d, ref), ...old8(id, ex, d, ref), ...(R9[id] ? R9[id](ex, d, ref).filter((e) => !e.alt).map((e) => e.id) : [])]), list = stack10(ref, d, tag(same(id, [...[...LIB[id](ex, d, ref), ...(MORE[id] ? MORE[id](ex, d, ref) : [])].filter((e) => !gone7.has(e.id)), ...(NEW[id] ? NEW[id](ex, d, ref) : [])]))), main = lift(ref.cells, list.filter((e) => !e.alt));
  list.filter((e) => e.alt && e.typed).forEach((e) => list.push(typedCopy(d, { ...(id === 'missing-cf' ? e.alt : {}), ...ref.cells, ...e.alt }, [...(e.lib || []), ...list.filter((x) => !x.alt)], e.names)));
  if (TYPED.includes(id)) list.push(typedCopy(d, ref.cells, list));
  const alts = list.filter((e) => e.alt).map((e) => ({ ...e, lib: lift({ ...ref.cells, ...e.alt }, e.lib || []) }));
  // every answer in one cell: a helper cell of the student that is no step then does not get in the way
  const one = {}; ref.answers.forEach((c) => { if (under(ref.cells, c).size) one[c] = '=' + spell(ref.cells, String(ref.cells[c]).slice(1)); });
  return [...twinLive(ref, d, main), ...alts, ...(Object.keys(one).length ? [{ alt: one, names: {}, lib: [] }] : []), ...semi8(ref, d, half8[id] ? half8[id](d) : {}, list), ...twin10(ref, d, main), ...slip9(ref, d, main)];
};
// ==== round 11 (see last.js) ====
const ELEVEN = {
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), v = d.at(/Value today/), at = (k) => { const x = new RegExp(`Payment year ${k}`); return d.has(x) ? d.at(x) : ''; }, ys = [1, 2, 3, 4].map((k) => [k, at(k)]), k0 = (ys.find(([, c]) => !c) || [3])[0], S = ys.filter(([k]) => k !== k0).map(([, c]) => c).join('+'), F = 'Divide every known payment by (1 + rate)^(its own year) and add the results.', F3 = `Cash flow in year ${k0} = missing value today × (1 + rate)^${k0}.`;
    return [
      { sub: ['You moved the value of the deal to year 4, but you took off the known payments as they are. The payments before year 4 must be moved to year 4 too: they would earn interest until then.', 'You treated the known payments as if all of them came in year 4. But each payment comes in its own year, so each one must be moved only by its own number of years.'] },
      { sub: [`What is left then stands in year 4, but the missing payment comes in year ${k0}. So it must also be moved back from year 4 to year ${k0}.`, `You also worked out the missing amount for year 4. It comes in year ${k0}, so it may only grow until then.`] },
      k0 < 4 && { sub: [`Then divide by (1 + rate)${k0 < 3 ? `^${4 - k0}` : ''} to come back to year ${k0}.`, `Then let the rest grow until year ${k0}: multiply by (1 + rate)^${k0}.`] },
      { sub: ['Move every known payment to year 4 first: payment × (1 + rate)^(years until year 4). Take them off the value of the deal in year 4.', 'Move each known payment by its own number of years, and take them off the value today.'] },
      ...[1, 2, 3, 4].map((k) => e11(`sum-back-${k}`, 'D1', `=(${S})/(1+${r})^${k}`, `You added the known payments first and moved the whole sum back ${k} year${k > 1 ? 's' : ''}. But each payment comes in another year. So each one must be moved back by its OWN number of years before you add them.`, F)),
      e11('sum-simple', 'D1', `=(${S})/(1+${r}*4)`, two('You added the known payments first and moved the whole sum back over all the years. But each payment comes in another year, so each needs its own number of years.', 'You used simple interest (rate × years). The years belong in a power.'), F),
      e11('missing-all-years', 'D3', '=D2*4', `You multiplied by the number of years. Money that is moved forward earns interest: multiply by (1 + rate) once for every year until year ${k0}.`, F3),
      e11('missing-rate-only', 'D3', `=D2*${r}`, 'You multiplied by the rate alone. That is only the interest of one year. The money itself must stay in it.', F3),
      e11('known-minus-value', 'D2', `=D1-${v}`, 'You subtracted the wrong way round, so the missing amount is below zero. The value today of ALL payments is the bigger one. Take the known payments off it.', 'Missing value today = value today − present value of the known payments.'),
    ];
  },
  'growing': (ex, d, ref) => {
    if (d.has(/Contract years/)) {
      const P = d.at(/First-year payment/), g = d.at(/Yearly increase/), r = d.at(/Discount rate/), n = d.at(/Contract years/), F = 'PV = first payment / (rate − increase) × (1 − ((1 + increase) / (1 + rate))^years).';
      return [e11('flat-annuity-grown', 'D4', `=PV(${r},${n},-${P})*(1+${g})^${n}`, 'You took the same payment every year and let the whole value grow at the end. But the payments rise a bit every year, so each year has its own amount.', F), e11('mean-times-years', 'D4', `=${P}*${n}/(1+${r})^${n}`, 'You added up the first payment for every year and moved the sum back to today. But the payments rise every year, and each one comes at its own time.', F),
        e11('part-rate-only', 'D3', `=1/(1+${r})^${n}`, 'You left the increase out of the power. The payments after the end of the contract would have grown too. So the part is ((1 + increase) / (1 + rate))^years.', F)];
    }
    const P = d.at(/Rent just paid/), g = d.at(/rent increase/), r = d.at(/Discount rate/), F = 'Value today = next year\'s rent / (discount rate − increase), with brackets. Next year\'s rent = rent just paid × (1 + increase).';
    const old = 'You used the rent that was just paid. It is already received. The formula needs the NEXT rent, which is one increase bigger.';
    return [
      e11('no-brackets-old-rent', 'D2', `=${P}/${r}-${g}`, two('You divided by the whole discount rate, so the growth does not make your value bigger. The growth must be taken off the discount rate first, in brackets.', old), F),
      e11('plus-old-rent', 'D2', `=${P}/(${r}+${g})`, two('You added the increase to the discount rate. Rising rents are worth MORE, so the increase must be taken off.', old), F),
      e11('plain-old-rent', 'D2', `=${P}/${r}`, two('You used the formula for a rent that stays the same for ever. This rent rises, so the increase must be taken off the discount rate.', old), F),
      e11('turned-round-old', 'D2', `=${P}/(${g}-${r})`, two('You subtracted the rates the wrong way round, so the value is below zero.', old), F),
      e11('growth-by-year-plus', 'D1', `=${P}+${g}`, 'You added the percent to the rent as if it were money. The increase is a part of the rent, so multiply: rent × (1 + increase).', 'Next year\'s rent = rent just paid × (1 + increase).'),
      e11('rent-divided', 'D1', `=${P}/(1+${g})`, 'You divided by (1 + increase). That gives the rent of LAST year. The rent rises, so multiply.', 'Next year\'s rent = rent just paid × (1 + increase).'),
      e11('rent-discounted-one', 'D1', `=${P}*(1+${g})/(1+${r})`, 'You already moved the next rent back to today. The formula rent / (rate − increase) does that by itself, so now you go back one year too many.', 'Next year\'s rent = rent just paid × (1 + increase). Do not discount it.'),
    ];
  },
  'perpetuity': (ex, d) => {
    const P = d.at(/Yearly payout/), r = d.at(/Return on the fund/), t = d.at(/First payout in year/), now = 'Your first cell is the value on the day of the FIRST payout, with that payout in it. That is a good step.', F = 'Value today = that number / (1 + return)^(year of the first payout).';
    return [{ alt: { D1: '=1.7390851332', E5: `=${P}*(1+${r})/${r}`, D2: `=E5/(1+${r})^${t}` }, names: { E5: 'Value on the day of the first payout: payout / return, times (1 + return)', D2: 'Value today: the value on the day of the first payout, moved back to today' }, lib: [
      e11('due-forward-one', 'D2', `=E5*(1+${r})`, `${now} But then you multiplied by (1 + return) again. That moves the money even further into the future. To come back to today you must divide, once for every year until the first payout.`, F),
      e11('due-stop', 'D2', '=E5', `${now} But you stopped there. The fund is filled TODAY, years earlier, so the value must still be moved back.`, F),
      e11('due-back-one', 'D2', `=E5/(1+${r})`, `${now} But you moved it back only one year. The first payout comes later than that.`, F),
      e11('due-back-less', 'D2', `=E5/(1+${r})^(${t}-1)`, 'You counted one year too few. Your first cell has the value multiplied by (1 + return), so it stands in the year of the first payout itself. It must come back all these years.', F),
      e11('due-forward', 'D2', `=E5*(1+${r})^${t}`, `${now} But then you multiplied, which moves the money into the future. To come back to today you must divide.`, F),
    ] }];
  },
  'changing-rate': (ex, d, ref) => {
    const C = d.at(/Monthly rent/), r1 = d.at(/rate, first/), n1 = d.at(/[Yy]ears, first/), r2 = d.at(/rate, second/), n2 = d.at(/[Yy]ears, second/), A = ref.answers[0], F = 'Work per month, in two blocks: block 1 with the first rate, block 2 with the second rate. Then move block 2 back to today with the first rate, and add the two.';
    const year = 'You treated the rent as one amount per year (12 rents) with a yearly rate. But the rent is paid every month, and interest is added every month. So use the rate divided by 12, the number of months and the rent of one month.';
    const avg = 'You took the average of the two rates for the whole lease. But each rate belongs to its own years: the first rate to the first block, the second rate to the second block.', one = (w) => `You used only the ${w} rate for the whole lease. But each rate belongs to its own years.`, N = `(${n1}+${n2})`;
    const w = `(${r1}*${n1}+${r2}*${n2})/${N}`, av = `(${r1}+${r2})/2`;
    return [
      ...[['avg', av, avg], ['wavg', w, avg], ['r1', r1, one('first')], ['r2', r2, one('second')]].flatMap(([i, x, t]) => [e11(`y-${i}`, A, `=PV(${x},${N},-${C}*12)`, two(t, year), F), e11(`y1-${i}`, A, `=PV(${x},${N},-${C})`, two(t, 'You used the rent of ONE month as the payment of a whole year, with a yearly rate. The rent is paid every month, so count in months: rate / 12 and years × 12.'), F), e11(`ym-${i}`, A, `=PV(${x},${N}*12,-${C})`, two(t, 'You used the yearly rate for every month. The rate of one month is the yearly rate divided by 12.'), F), e11(`yn-${i}`, A, `=PV((${x})/12,${N},-${C})`, two(t, 'You counted the YEARS, but the rent is paid every month. The number of payments is years × 12.'), F)]),
      e11('sum-rents', A, `=${C}*12*${N}`, 'You only added up all the rents. Rents that come later are worth less today, so every rent must be discounted.', F),
      e11('year-sum-two', A, `=PV(${r1},${n1},-${C}*12)+PV(${r2},${n2},-${C}*12)`, two(year, 'You added block 2 as it is worth at the START of the second period. It must first be moved back to today.'), F),
    ];
  },
  'savings': (ex, d, ref) => {
    const C = d.at(/Yearly deposit/), r = d.at(/Return on the account/), n = d.at(/Number of years/);
    return [e11('one-deposit-grown', 'D1', `=${C}*(1+${r})^${n}`, 'You let only ONE deposit grow. But the same amount is paid in every year, so all the deposits count.', 'Use FV(rate, years, −deposit).'), e11('all-from-start', 'D1', `=${C}*${n}*(1+${r})^${n}`, 'You added up all the deposits and let the whole sum grow for all the years. But the deposits come one by one, so the later ones earn interest for fewer years.', 'Use FV(rate, years, −deposit).')];
  },
  'retirement': (ex, d) => {
    const C = d.at(/Yearly amount/), m = d.at(/Years in retirement/), r = d.at(/Return/), F = 'Yearly deposit = PMT(rate, number of deposits, 0, −amount needed at retirement).';
    return [e11('need-by-years', 'D3', '=D1/D2', 'You shared the amount needed equally over the years of saving. But every deposit earns a return until retirement, so less has to be paid in each year.', F), e11('need-fv', 'D1', `=FV(${r},${m},-${C})`, 'You used the future value. That is what the payments would be worth at the END of retirement. The money must be there at the START of retirement, so you need the present value.', 'Amount needed = PV(rate, years in retirement, −yearly amount).')];
  },
  'loan-pmt': (ex, d) => {
    const B = d.at(/Amount borrowed/), r = d.at(/yearly rate/), y = d.at(/^Years/), m = d.at(/per year/);
    return [e11('one-year-interest', 'D4', `=${B}*${r}*${y}`, 'You took the interest on the whole loan for every year. But the loan gets smaller every month, so the interest gets smaller too.', 'Total interest = monthly payment × number of payments − amount borrowed.')];
  },
};
// ---- round 11, second part: mistakes in helper cells ----
// the rate of one month typed by hand and rounded (0.65% for 0.6458%)
const round11 = (step, d, c, k) => {
  const v = parseFloat(d.raw[c]), m = /^\d+$/.test(k) ? +k : parseFloat(d.raw[k]); if (!(v > 0) || !(m > 1)) return []; const x = v / m, r4 = (y) => +y.toFixed(4);
  return [...new Set([1, 2, 3].map((n) => +x.toFixed(n)))].filter((y) => y > 0 && Math.abs(y - x) > 1e-9).map((y) => e11(`round-${step}-${y}`, step, `=${y}%`, `You typed a rounded rate by hand: ${y}% per month. The exact rate is ${v}% / ${m} = ${r4(x)}...%. The rate is used again for every month, so a small difference grows.`, 'Divide the cell with the yearly rate. Do not type the result.'));
};
const TWELVE = {
  // <12>
  'savings': (ex, d, ref) => {
    const C = d.at(/Yearly deposit/), r = d.at(/Return on the account/), n = d.at(/Number of years/), A = ref.answers[0];
    const one = e11('one-deposit-only~', A, `=${C}*(1+${r})^${n}`, 'You let ONE single deposit grow for all the years. But the same amount is paid in every year, so all the other deposits are missing.', A === 'D1' ? 'Use FV(return, years, −deposit).' : 'Use FV(return, years, −deposit) × (1 + return).');
    // a table with one row for every year
    const N = parseFloat(d.raw[n]), start = A !== 'D1', row = (k) => `F${50 + k}`; if (!(N >= 3 && N <= 12)) return [one];
    const T = {}, plain = {}, late = {}, nm = {}, F = start ? 'Every year: (balance of the year before + deposit) × (1 + return).' : 'Every year: balance of the year before × (1 + return) + deposit.';
    for (let k = 1; k <= N; k++) { const b = k > 1 ? row(k - 1) : ''; T[row(k)] = start ? (b ? `=(${b}+${C})*(1+${r})` : `=${C}*(1+${r})`) : (b ? `=${b}*(1+${r})+${C}` : `=${C}`); nm[row(k)] = `Balance at the end of year ${k}, with all the deposits so far`; if (b) { plain[row(k)] = `=${b}*(1+${r})`; late[row(k)] = start ? `=${b}*(1+${r})+${C}` : `=(${b}+${C})*(1+${r})`; } }
    return [one, { alt: { ...T, D1: start ? `=${row(N)}/(1+${r})` : `=${row(N)}`, ...(start ? { D2: `=${row(N)}` } : {}) }, names: nm, lib: [
      e11('table-no-deposit', row(N), plain, 'In your table only the FIRST deposit grows. But the same amount is paid in every year, so every row needs a new deposit.', F),
      e11('table-no-interest', row(N), Object.fromEntries(Object.keys(plain).map((c) => [c, `=F${+c.slice(1) - 1}+${C}`])), 'In your table you only add the deposits. The money that is already in the account also earns a return every year.', F)] }];
  },
  'loan-pmt': (ex, d) => [...round11('D1', d, d.at(/yearly rate/), d.at(/per year/))],
  'fee-loan': (ex, d) => [...round11('D3', d, d.at(/yearly rate/), '12')],
  'ear': (ex, d, ref) => ['A', 'B'].flatMap((b, i) => {
    const q = d.at(new RegExp(`Bank ${b} quoted`)), n = d.at(new RegExp(`Bank ${b} compounding`)), m = parseFloat(d.raw[n]), D = ref.answers[i]; if (!(m > 1) || !D) return []; const E = `E5${i + 1}`, F = 'Rate of one period = quoted rate / times per year.', FE = 'Effective rate = (1 + rate of one period)^(times per year) − 1.';
    return [{ alt: { [E]: `=${q}/${n}`, ...ref.cells, [D]: `=(1+${E})^${n}-1` }, names: { [E]: `Rate of one period at Bank ${b}: the quoted yearly rate divided by the times per year that interest is added` }, lib: [
      e11(`own-${b}-full`, E, `=${q}`, 'This is the rate of the whole YEAR. Interest is added several times a year, and each time the bank pays only its part of the yearly rate. So divide by the times per year.', F),
      ...[12, 4, 2, 365, 52].filter((x) => x !== m).map((x) => e11(`own-${b}-by-${x}`, E, `=${q}/${x}`, `You divided by ${x}. This bank adds interest ${m} times a year, so the yearly rate is split into ${m} parts.`, F)),
      e11(`own-${b}-times`, E, `=${q}*${n}`, 'You multiplied by the times per year. One period is only a part of the year, so its rate is SMALLER than the yearly rate. Divide.', F), e11(`own-${b}-turned`, E, `=${n}/${q}`, 'The division is the wrong way round. The quoted rate goes on top.', F),
      e11(`own-${b}-root`, E, `=(1+${q})^(1/${n})-1`, 'You took a root, as if the quoted rate were already the effective rate. A quoted rate is simply split: divide it by the times per year.', F),
      e11(`own-${b}-back-up`, D, `=${E}*${n}`, 'You multiplied the rate of one period by the times per year. That only brings back the quoted rate. The interest of one period also earns interest in the next periods, so you need a power.', FE),
      e11(`own-${b}-no-minus`, D, `=(1+${E})^${n}`, 'You did not take off the 1. The number still has the money itself in it, not only the interest.', FE), e11(`own-${b}-once`, D, `=${E}`, 'This is the rate of ONE period. The question asks for the whole year.', FE), e11(`own-${b}-power-years`, D, `=(1+${E})^1-1`, 'You let the money grow for one period only. A year has several periods: use the times per year as the power.', FE),
    ] }];
  }),
  'growing': (ex, d, ref) => {
    const G = '=1.7390851332'; if (d.has(/Contract years/)) {
      const P = d.at(/First-year payment/), g = d.at(/Yearly increase/), r = d.at(/Discount rate/), n = d.at(/Contract years/), FR = 'Yearly ratio = (1 + increase) / (1 + discount rate).', FS = 'Use discount rate − yearly increase.', FP = 'Part that counts = 1 − ratio^years.';
      return [{ alt: { D1: G, D2: G, D3: G, E51: `=${r}-${g}`, E52: `=(1+${g})/(1+${r})`, E53: `=1-E52^${n}`, D4: `=${P}/E51*E53` }, names: { E51: 'The discount rate minus the yearly increase', E52: 'Yearly ratio: (1 + increase) divided by (1 + discount rate)', E53: 'Part of the endless row of payments that belongs to the contract: 1 minus (the yearly ratio to the power of the years)' }, lib: [
        e11('gap-added', 'E51', `=${r}+${g}`, 'You added the growth to the discount rate. Growth makes the payments worth more, so it is subtracted.', FS), e11('gap-turned', 'E51', `=${g}-${r}`, 'You subtracted the wrong way round. Start from the discount rate and take the increase off.', FS), e11('gap-no-growth', 'E51', `=${r}`, 'You left the increase out. The payments rise every year, so the increase is taken off the discount rate.', FS),
        e11('ratio-turned', 'E52', `=(1+${r})/(1+${g})`, 'The ratio is upside down. The payment grows by (1 + increase), so that stands on top. Going back to today divides by (1 + discount rate), so that stands below.', FR), e11('ratio-no-ones', 'E52', `=${g}/${r}`, 'You divided the two percents. The ratio needs the growth of a whole year: 1 plus the increase, divided by 1 plus the discount rate.', FR), e11('ratio-only-back', 'E52', `=1/(1+${r})`, 'You left out the increase on top. The payment grows every year, so (1 + increase) stands on top.', FR),
        e11('part-times', 'E53', `=1-E52*${n}`, 'You multiplied the ratio by the years. The same ratio counts again every year, so the years must be a power (^).', FP), e11('part-no-one', 'E53', `=E52^${n}`, 'You did not subtract it from 1. This part belongs to the years AFTER the contract, and it must be taken off.', FP), e11('part-turned', 'E53', `=E52^${n}-1`, 'You subtracted the wrong way round. It is 1 minus the ratio to the power of the years.', FP),
      ] }];
    }
    const P = d.at(/Rent just paid/), g = d.at(/rent increase/), r = d.at(/Discount rate/), old = 'You used the rent that was just paid. It is already received. The formula needs the NEXT rent, which is one increase bigger.';
    return [{ fine: 1, alt: { E51: `=${r}-${g}`, ...ref.cells, D2: '=D1/E51' }, names: { E51: 'The discount rate minus the yearly increase' }, lib: [
      e11('old-rent-kept', 'D1', `=${P}`, old, 'Next year\'s rent = rent just paid × (1 + increase).'),
      ...[['plus', `=${r}+${g}`, 'You added the increase to the discount rate. Rising rents are worth MORE, so the increase must be taken off.'], ['only', `=${r}`, 'You used the whole discount rate. The rent rises, so the increase must be taken off the discount rate.'], ['turned', `=${g}-${r}`, 'You subtracted the two rates the wrong way round. Start from the discount rate.']].map(([i, f, t]) => e11(`gap-alone-${i}`, 'E51', f, t, 'Use discount rate − yearly increase.'))] }];
  },
  'changing-rate': (ex, d) => {
    const n1 = d.at(/[Yy]ears, first/), n2 = d.at(/[Yy]ears, second/), F = 'Number of payments in the second period = years of the second period × 12.';
    return [e11('count2-whole-lease', 'D3', `=(${n1}+${n2})*12`, 'You counted the months of the whole lease. This block holds only the rents of the SECOND period. The first rents are already in block 1.', F), e11('count2-first', 'D3', `=${n1}*12`, 'You used the years of the FIRST period. This block holds the rents of the second period.', F),
      ...round11('D2', d, d.at(/rate, first/), '12'), ...round11('D4', d, d.at(/rate, second/), '12')];
  },
  'missing-cf': (ex, d) => {
    const r = d.at(/Discount rate/), v = d.at(/Value today/), at = (k) => { const x = new RegExp(`Payment year ${k}`); return d.has(x) ? d.at(x) : ''; }, ys = [1, 2, 3, 4].map((k) => [k, at(k)]), k0 = (ys.find(([, c]) => !c) || [3])[0], kn = ys.filter(([k]) => k !== k0), S = kn.map(([, c]) => c).join('+'), left = 4 - k0;
    const sum = 'You added the known payments first and moved the whole sum back 4 years. But each payment comes in another year. So each one must be moved back by its OWN number of years before you add them.', out = [];
    if (left) out.push(
      e11('forward-4', 'D3', `=D2*(1+${r})^4`, `You moved the missing amount forward 4 years. The missing payment comes in year ${k0}, so it is only ${k0} year${k0 > 1 ? 's' : ''}.`, `Multiply by (1 + rate)^${k0}.`),
      e11('sum-back-4', 'D1', `=(${S})/(1+${r})^4`, sum, 'Divide every known payment by (1 + rate)^(its own year) and add the results.'));
    if (left) out.push(e11('year4-minus-plain', 'D3', `=${v}*(1+${r})^4-(${S})`, two('You took off the known payments as if all of them came in year 4. But each payment comes in its own year, so each one must be moved by its own number of years.', `You worked out what is missing in year 4. The missing payment comes in year ${k0}.`), `Take the value today of every known payment off the value today. Then let the rest grow for ${k0} year${k0 > 1 ? 's' : ''}: multiply by (1 + rate)^${k0}.`));
    return out;
  },
  // </12>
};
Object.entries(TWELVE).forEach(([id, f]) => { const g = ELEVEN[id]; ELEVEN[id] = (ex, d, ref) => [...f(ex, d, ref), ...(g ? g(ex, d, ref) : [])].filter(Boolean); });
// A text about two mistakes in one cell is only right when the student did both in one cell. The same holds for a mistake of an
// earlier step that is looked for in a later cell (up: 1). So these texts stand in ONE layout, the one with the most helper steps
// (fine: 1), next to the texts for each single mistake. Then two mistakes in two cells are named in their own cells.
// (libcheck.js reads an id with a + as such a text)
const apart = (lib) => Object.fromEntries(Object.entries(lib).map(([id, f]) => [id, (ex, d, ref) => {
  const up = (e) => ((e.up || /two slips/i.test(String(e.why))) && !/\+/.test(String(e.id)) ? { ...e, id: `${e.id}+` } : e), gone = (e, x) => { const c = String(x.wrong || '').slice(1), G = '=1.7390851332'; return (x.up && x.id === 'pmt-sign') || (e.alt && e.alt[x.step] === G && e.alt[c] === G); },
    L = f(ex, d, ref).filter((e) => e.alt || !gone({}, e)).map((e) => (e.alt ? { ...e, ...(id === 'missing-cf' && e.alt.D1 === '=1.7390851332' && e.alt.D2 === e.alt.D1 ? { alt: { ...e.alt, D2: '=2.2360679775' } } : {}), lib: (e.lib || []).filter((x) => !gone(e, x)).map(up) } : up(e))), isPair = (e) => !e.alt && (/\+/.test(String(e.id)) || /two mistakes|two things|an earlier step/i.test(String(e.why))), p = L.filter(isPair); if (!p.length) return L;
  const key = (e) => JSON.stringify([e.step, e.wrong, e.over]), had = new Set(p.map(key)), rest = L.filter((e) => !isPair(e)).map((e) => (e.alt ? { ...e, lib: e.lib.filter((x) => !isPair(x) || !had.has(key(x))) } : e));
  const i = rest.findIndex((e) => e.alt && e.fine), at = rest.findIndex((e) => e.alt);
  if (i >= 0) return rest.map((e, j) => (j === i ? { ...e, lib: [...e.lib, ...p] } : e));
  const fine = { alt: { ...ref.cells }, names: {}, lib: p }; return at < 0 ? [...rest, fine] : [...rest.slice(0, at), fine, ...rest.slice(at)];
}]));
export default apart(last(Object.fromEntries(Object.keys(LIB).map((id) => [id, all(id)])), ELEVEN));
