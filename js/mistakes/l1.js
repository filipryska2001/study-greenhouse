// Typical mistakes for lecture 1 (see js/libcheck.js). Each exercise id maps to (ex, d, ref) => [{ id, step, wrong, why, fix }].
// step = a cell of the model solution in js/refs/l1.js; wrong = the formula a student typically uses there instead,
// written with the model's own cells; why / fix = the explanation, in plain words for a beginner.
import { SheetModel } from '../sheet.js';
import { last, e11, two, typedToo, before } from './last.js';
const LIB = {
  // <lib cf-identity>
'cf-identity': function lib(ex, d, ref) {
    const ocf = d.at(/Cash flow from operations/), capex = d.at(/fixed assets/), dnwc = d.at(/working capital/),
      int = d.at(/Interest paid/), div = d.at(/Dividends paid/), neq = d.at(/New shares/);
    const n = (c) => Number(String(d.raw[c]).replace('%', '')) || 0;
    const hasCapex = n(capex) !== 0 || n(dnwc) !== 0;
    const L = [
      // step D1: cash flow from assets
      { id: 'cfa-skip-capex', step: 'D1', wrong: `=${ocf}-${dnwc}`,
        why: 'You left out the money spent on new fixed assets. Buying machines and buildings uses cash, so it must be taken away from the cash the operations brought in.',
        fix: 'Cash flow from assets = cash from operations − net spending on fixed assets − change in working capital.' },
      { id: 'cfa-add-capex', step: 'D1', wrong: `=${ocf}+${capex}-${dnwc}`,
        why: 'You added the spending on fixed assets instead of subtracting it. Spending on new assets is cash going out, so it lowers the cash flow from assets.',
        fix: 'Subtract the net spending on fixed assets from the cash from operations.' },
      { id: 'cfa-minus-interest', step: 'D1', wrong: `=${ocf}-${capex}-${dnwc}-${int}`,
        why: 'You subtracted the interest when working out the cash flow from assets. Interest is a payment to lenders: it belongs to the cash flow to creditors, not to what the assets produce.',
        fix: 'Use only cash from operations, fixed-asset spending and the change in working capital for the cash flow from assets.' },
      { id: 'cfa-ocf-minus-payouts', step: 'D1', wrong: `=${ocf}-${int}-${div}`,
        why: 'You mixed up where the cash comes from and where it goes: you took the interest and dividends away from the cash from operations but forgot the investment in fixed assets and working capital.',
        fix: 'For the cash flow from assets subtract only the spending on fixed assets and the change in working capital.' },
      // only when new shares were sold: else these give the same number as a right later step
      { id: 'cfa-minus-all-payouts', step: 'D1', wrong: `=${ocf}-${capex}-${dnwc}-${div}-${int}`,
        why: 'You took every payment off the cash from operations, the interest and the dividends too. Interest and dividends are not used up by the assets: they are how the cash from assets is shared out to lenders and shareholders.',
        fix: 'Cash flow from assets = cash from operations − net spending on fixed assets − change in working capital, without interest and dividends.' },
      { id: 'cfs-dividends-only', step: 'D2', wrong: `=${div}`,
        why: 'You used only the dividends as the cash flow to shareholders and forgot the new shares. Money the shareholders put in by buying new shares flows the other way, so it is taken off the dividends.',
        fix: 'Cash flow to shareholders = dividends paid − new shares sold.' },
      { id: 'cfs-plus-new-shares', step: 'D2', wrong: `=${div}+${neq}`,
        why: 'You added the new shares to the dividends. Dividends are cash paid to the shareholders, but new shares are cash the shareholders pay IN, so they must be taken off.',
        fix: 'Cash flow to shareholders = dividends paid − new shares sold.' },
      { id: 'cfs-ocf-minus-div', step: 'D2', wrong: `=${ocf}-${div}`,
        why: 'You made the cash flow to shareholders from the cash from operations minus the dividends. The cash flow to shareholders is only what goes to them and comes from them: the dividends paid minus the new shares sold.',
        fix: 'Cash flow to shareholders = dividends paid − new shares sold.' },
      { id: 'cfs-minus-interest', step: 'D2', wrong: `=${div}-${neq}-${int}`,
        why: 'You also took the interest out of the cash flow to shareholders. Interest has nothing to do with shareholders; it belongs only to the lenders.',
        fix: 'Cash flow to shareholders = dividends paid − new shares sold, nothing else.' },
      { id: 'cfc-from-ocf', step: 'D3', wrong: `=${ocf}-D2`,
        why: 'You started from the cash from operations instead of the cash flow from assets. The investment in fixed assets and working capital must be paid first.',
        fix: 'Use the cash flow from assets: cash flow to creditors = cash flow from assets − cash flow to shareholders.' },
      { id: 'cfc-is-interest', step: 'D3', wrong: `=${int}`,
        why: 'You took the cash flow to creditors to be just the interest. It also includes debt repaid or borrowed, which is exactly what the question asks you to find, so it must come from the identity.',
        fix: 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.' },
      { id: 'cfc-plus-interest', step: 'D3', wrong: '=D1-D2+' + int,
        why: 'You added the interest to the cash flow to creditors (for example by putting it inside the bracket with the shareholder cash). The cash flow to creditors comes straight out of the identity; the interest is only used in the next step.',
        fix: 'Cash flow to creditors = cash flow from assets − cash flow to shareholders, nothing added.' },
      { id: 'cfc-plus-shareholders', step: 'D3', wrong: '=D1+D2',
        why: 'Your cash flow to creditors has the shareholders\' cash added instead of taken away (an extra plus, or a minus sign put in front of the dividends). The cash flow from assets is shared out, so the shareholders\' part must be subtracted to get the creditors\' part.',
        fix: 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.' },
      { id: 'cfc-interest-plus-div', step: 'D3', wrong: `=${int}+${div}`,
        why: 'You counted the dividends as cash to creditors. Dividends go to shareholders; the creditors\' part comes from the identity cash flow from assets − cash flow to shareholders.',
        fix: 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.' },
      // step D4: net new borrowing
      { id: 'nnb-reversed', step: 'D4', wrong: `=D3-${int}`,
        why: 'Your answer has the right size but the opposite sign. You started from the cash flow to creditors and took the interest off. Lenders receive the interest, and new loans bring money back from them. So start from the interest and take the cash flow to creditors off: what is left is the new borrowing.',
        fix: 'Net new borrowing = interest paid − cash flow to creditors.' },
      { id: 'nnb-uses-cfa', step: 'D4', wrong: `=${int}-D1`,
        why: 'Your net new borrowing is the interest minus the WHOLE cash flow from assets, so the shareholders\' part is missing from it (it was left out, set to zero, or taken off a second time). Only what is left of the cash flow from assets after the shareholders is the cash flow to creditors.',
        fix: 'Cash flow to creditors = cash flow from assets − (dividends − new shares sold); then net new borrowing = interest paid − cash flow to creditors.' },
      { id: 'nnb-uses-shareholders', step: 'D4', wrong: `=${int}-D2`,
        why: 'In the last step the amount you take away from the interest is the shareholders\' cash, not the cash flow to creditors: you used the wrong cell, or the two cells are swapped (the shareholder cell holds what is left of the cash from assets). Cash to shareholders = dividends − new shares; cash to creditors is what is left of the cash from assets after that.',
        fix: 'Cash flow to shareholders = dividends − new shares; cash flow to creditors = cash flow from assets − cash flow to shareholders; net new borrowing = interest paid − cash flow to creditors.' },
      { id: 'nnb-dividends-not-interest', step: 'D4', wrong: `=${div}-D3`,
        why: 'You used the dividends instead of the interest in the last step. The creditors\' identity uses the interest paid to lenders.',
        fix: 'Net new borrowing = interest paid − cash flow to creditors.' },
      { id: 'nnb-plus-div+', step: 'D4', wrong: `=${int}-D3+${div}`,
        why: 'The dividends ended up added to the borrowing (through an extra plus or a misplaced bracket). The dividends are already in the cash flow to shareholders, so they do not belong in this step at all.',
        fix: 'Net new borrowing = interest paid − cash flow to creditors, with no dividends.' },
      { id: 'nnb-minus-payouts', step: 'D4', wrong: `=-(${int}+${div})`,
        why: 'You set the borrowing equal to everything paid out to lenders and owners, without using the cash flow from assets. The borrowing must come from the identity cash flow to creditors = interest − new borrowing.',
        fix: 'Net new borrowing = interest paid − cash flow to creditors.' },
    ];
    return L.filter((e) => {
      if (['cfa-skip-capex', 'cfa-add-capex'].includes(e.id)) return n(capex) !== 0;
      if (['cfa-ocf-minus-payouts', 'cfc-from-ocf'].includes(e.id)) return hasCapex;
      if (['cfa-minus-all-payouts', 'cfs-dividends-only', 'cfs-plus-new-shares', 'cfs-ocf-minus-div'].includes(e.id)) return n(neq) !== 0;
      return true;
    });
  },
  // </lib cf-identity>
  'solve-r': function lib(ex, d, ref) {
    const P = d.at(/Price paid/), G = d.at(/Price received/), t = d.at(/Years/);
    return [
      { id: 'simple-average', step: 'D3', wrong: `=(${G}-${P})/${P}/${t}`,
        why: 'You split the total gain evenly over the years (simple interest). But each year\'s return also grows on the gains of the earlier years, so the yearly return must be found with a root, not by dividing.',
        fix: 'Take the growth factor (price received divided by price paid) to the power 1 divided by the years, then subtract 1.' },
      { id: 'ln-continuous', step: 'D3', wrong: `=LN(${G}/${P})/${t}`,
        why: 'LN of the growth divided by the years is the continuously compounded return. The question asks for the normal yearly (compound) return, which is a bit higher.',
        fix: 'Use the growth factor to the power 1 divided by the years, minus 1, instead of LN.' },
      { id: 'divide-not-root', step: 'D3', wrong: `=D1/${t}-1`,
        why: 'You divided the growth factor by the number of years instead of taking a root. This often happens when the brackets around 1/years are missing: then Excel takes the power 1 and divides afterwards. Growth over several years multiplies, so a root is needed.',
        fix: 'Write the growth factor ^(1/years) with brackets around 1/years, then subtract 1.' },
      { id: 'monthly-nominal', step: 'D3', wrong: `=(D1^(1/(${t}*12))-1)*12`,
        why: 'You found a monthly return and multiplied it by 12. That gives a nominal yearly rate, which ignores that the monthly returns compound on each other, so it is too low.',
        fix: 'Work in years directly: growth factor ^(1/years) minus 1.' },
      { id: 'rate-payment-slot', step: 'D3', wrong: `=RATE(${t},${P},-${G})`,
        why: 'In RATE the second argument is a payment made every year. The price paid is a single amount at the start, so it belongs in the present value argument, and the payment must be 0.',
        fix: 'Use RATE(years, 0, -price paid, price received), or the growth factor ^(1/years) minus 1.' },
      { id: 'average-capital', step: 'D3', wrong: `=((${G}-${P})/${t})/((${P}+${G})/2)`,
        why: 'You divided the average yearly gain by the average of the two prices. That is a rough simple-interest guess; it ignores compounding and uses the wrong base.',
        fix: 'Use the compound formula: (price received / price paid) ^(1/years) minus 1.' },
      { id: 'root-of-gain', step: 'D3', wrong: `=(D1-1)^(1/${t})-1`,
        why: 'You subtracted 1 before taking the root. The root must be taken of the whole growth factor (with the 1 inside), and the 1 is subtracted only at the end.',
        fix: 'First take the growth factor ^(1/years), then subtract 1.' },
      { id: 'one-year-less', step: 'D3', wrong: `=D1^(1/(${t}-1))-1`,
        why: 'You used one year less than the money was held. The number of years between buying and selling is exactly the years held; there is no year to take away.',
        fix: 'Use the years held as they are in the power 1 divided by the years.' },
      { id: 'swapped-prices', step: 'D3', wrong: `=(${P}/${G})^(1/${t})-1`,
        why: 'You divided the price paid by the price received. The growth factor is end value divided by start value, so the price received must be on top; swapping them gives a negative return.',
        fix: 'Divide the price received by the price paid.' },
      { id: 'gain-over-received', step: 'D3', wrong: `=(${G}-${P})/${G}/${t}`,
        why: 'You measured the gain against the price received. A return is always measured against the money you put in (the price paid), and growth over years compounds, so dividing by the years is also not right.',
        fix: 'Use (price received / price paid) ^(1/years) minus 1.' },
      { id: 'bracket-in-power', step: 'D3', wrong: `=D1^(1/${t}-1)`,
        why: 'The minus 1 ended up inside the power. It must come after the power: first the root, then subtract 1 from the result.',
        fix: 'Close the bracket after 1/years and write the minus 1 outside: (growth factor)^(1/years)-1.' },
      { id: 'root-only-paid', step: 'D3', wrong: `=${G}/${P}^(1/${t})-1`,
        why: 'Only the price paid was put under the root (this happens, for example, when the brackets around the ratio are missing, because Excel does powers before division). The root must apply to the whole ratio of the two prices.',
        fix: 'Put brackets around the ratio: (price received / price paid)^(1/years) - 1.' },
      { id: 'root-only-received', step: 'D3', wrong: `=${G}^(1/${t})/${P}-1`,
        why: 'Only the price received was put under the root. The root must be taken of the growth factor, the ratio of the two prices.',
        fix: 'Divide first, then take the root: (price received / price paid)^(1/years) - 1.' },
      { id: 'root-twice', step: 'D3', wrong: `=D2^(1/${t})-1`,
        why: 'You took the root over the years twice. The growth per year factor already has the root in it; taking it again makes the return far too small.',
        fix: 'Take the root once, then just subtract 1.' },
      { id: 'divide-years-twice', step: 'D3', wrong: `=(D1-1)/${t}/${t}`,
        why: 'You divided by the years twice, and dividing is not the right way anyway: growth compounds, so you need a root once.',
        fix: 'Use the growth factor ^(1/years) minus 1.' },
      { id: 'simple-times-100', step: 'D3', wrong: `=(${G}-${P})/${P}/${t}*100`,
        why: 'Two slips: you split the total gain evenly over the years (simple interest, no compounding), and you multiplied by 100. The cell must hold the rate as a decimal; the % format shows it as a percent.',
        fix: 'Use (price received / price paid)^(1/years) - 1 and format the cell as %, without *100.' },
      { id: 'ln-times-100', step: 'D3', wrong: `=LN(${G}/${P})/${t}*100`,
        why: 'Two slips: LN gives the continuously compounded return, not the normal yearly return, and multiplying by 100 makes the number 100 times too big. Use the % format instead.',
        fix: 'Use (price received / price paid)^(1/years) - 1 and format the cell as %.' },
      { id: 'times-100', step: 'D3', wrong: '=(D2-1)*100',
        why: 'You multiplied the return by 100. The cell should hold the rate as a decimal (for example 0.05); the % format then shows it as 5%.',
        fix: 'Leave out *100 and format the cell as %.' },
      { id: 'divided-by-100', step: 'D3', wrong: '=(D2-1)/100',
        why: 'You divided the return by 100. The result of the formula is already a decimal rate, so dividing again makes it 100 times too small.',
        fix: 'Leave out /100; just format the cell as %.' },
      { id: 'sign-flipped', step: 'D3', wrong: '=1-D2',
        why: 'The minus sign is in the wrong place, so a gain shows as a negative return. The return is the growth per year factor minus 1, not 1 minus it.',
        fix: 'Write growth per year factor - 1.' },
      { id: 'plus-one', step: 'D3', wrong: '=D2+1',
        why: 'You added 1 instead of subtracting it. The growth factor already contains the 1 for the starting money; to get the return you take it away.',
        fix: 'Subtract 1 from the growth per year factor.' },
      { id: 'rule-of-72', step: 'D3', wrong: `=72/${t}/100`,
        why: 'The rule of 72 only says how long money takes to double at a given rate. It does not use the two prices at all, so it cannot tell the return of this investment.',
        fix: 'Work it out from the prices: (price received / price paid)^(1/years) - 1.' },
      { id: 'minus-100', step: 'D3', wrong: '=D2-100',
        why: 'You subtracted 100 instead of 1. The growth factor is a plain number where 1 means the money you started with (100%), so you must subtract 1, not 100.',
        fix: 'Subtract 1 from the growth per year factor.' },
      { id: 'total-not-yearly', step: 'D3', wrong: '=D1-1',
        why: 'This is the return over the whole holding period, not per year. You left out the root that spreads the growth over the years (IRR on just the two prices does the same: it treats them as only one year apart).',
        fix: 'Take the growth factor to the power 1 divided by the number of years before you subtract 1.' },
      { id: 'total-growth-factor', step: 'D3', wrong: '=D1',
        why: 'This says how many times bigger the money became over all the years, with your own money still in it. A yearly return needs two more steps: the root gives the growth of ONE year, and minus 1 takes your own money out, so that only the gain is left.',
        fix: 'Take the growth factor to the power 1 divided by the years, then subtract 1.' },
      { id: 'forgot-minus-one', step: 'D3', wrong: '=D2',
        why: 'This is the growth factor per year (it includes the 1 for the money you started with). The return is only the part above 1.',
        fix: 'Subtract 1 from the growth per year factor.' },
    ];
  },
  // <lib lump>
  'lump': function lib(ex, d, ref) {
    const r = d.at(/per year/), n = d.at(/Years/);
    if (d.has(/Amount today/)) {
      // future value: the amount today grows by (1 + r) once for each year
      const p = d.at(/Amount today/);
      return [
        { id: 'fv-discounted', step: 'D2', wrong: `=${p}/(1+${r})^${n}`,
          why: 'You divided by the growth factor, which moves money back in time (a present value). Here the money is put in today and grows, so it must be multiplied.',
          fix: 'Future value = amount today × (1 + yearly return)^years.' },
        { id: 'fv-simple', step: 'D2', wrong: `=${p}*(1+${r}*${n})`,
          why: 'You used simple interest: the same return on the first amount every year. The return earned each year stays in the fund and earns a return too, so the growth must be compounded.',
          fix: 'Raise (1 + yearly return) to the power of the number of years: amount today × (1 + return)^years.' },
        { id: 'fv-times-years', step: 'D2', wrong: `=${p}*(1+${r})*${n}`,
          why: 'You multiplied (1 + return) by the number of years instead of raising it to that power. Growing for several years means multiplying by (1 + return) once for every year, which is a power.',
          fix: 'Use the power sign: amount today × (1 + yearly return)^years.' },
        { id: 'fv-gain-only', step: 'D2', wrong: `=${p}*(1+${r})^${n}-${p}`,
          why: 'You subtracted the amount put in, so your answer is only the gain. The question asks what the whole investment is worth at the end, which includes the money put in.',
          fix: 'Do not subtract the amount today: future value = amount today × (1 + return)^years.' },
        { id: 'fv-minus-in-bracket', step: 'D2', wrong: `=${p}*(1-${r})^${n}`,
          why: 'You wrote (1 − return) instead of (1 + return), so the money shrinks every year instead of growing.',
          fix: 'Use (1 + yearly return)^years.' },
        { id: 'fv-power-on-rate', step: 'D2', wrong: `=${p}*(1+${r}^${n})`,
          why: 'Your future value is almost exactly the amount today, so the money hardly grew. The power ended up on the return alone (for example (1 + return^years)); a small rate raised to a big power is almost zero.',
          fix: 'Put the power outside the bracket: amount today × (1 + return)^years.' },
        { id: 'fv-no-one-plus', step: 'D2', wrong: `=${p}*${r}^${n}`,
          why: 'You left out the "1 +" and raised the return alone to the power. The growth factor of one year is 1 + return (you keep the money and get the return on top).',
          fix: 'Use (1 + yearly return)^years.' },
        { id: 'fv-year-extra', step: 'D2', wrong: `=${p}*(1+${r})^(${n}+1)`,
          why: 'You let the money grow one year too many. It grows once for each year it is left in the fund, so the power is exactly the number of years.',
          fix: 'Use the number of years as the power: amount today × (1 + return)^years.' },
        { id: 'fv-year-short', step: 'D2', wrong: `=${p}*(1+${r})^(${n}-1)`,
          why: 'You let the money grow one year too few. The money is in the fund from today to the end, so it grows once for every year.',
          fix: 'Use the number of years as the power: amount today × (1 + return)^years.' },
        { id: 'fv-monthly', step: 'D2', wrong: `=${p}*(1+${r}/12)^(${n}*12)`,
          why: 'You turned the yearly return into a monthly one and compounded every month. The return is given per year and is earned once a year, so compound once per year.',
          fix: 'Use the yearly return and the number of years: amount today × (1 + return)^years.' },
        { id: 'fv-continuous', step: 'D2', wrong: `=${p}*EXP(${r}*${n})`,
          why: 'You used continuous growth (EXP). That is for a return added every instant; here the return is added once a year, so you need (1 + return)^years.',
          fix: 'Future value = amount today × (1 + yearly return)^years.' },
        { id: 'fv-annuity', step: 'D2', wrong: `=FV(${r},${n},-${p})`,
          why: 'In FV you put the amount in the "payment" place (pmt), as if the same amount were paid in every year. The money is paid in only once, today, so it belongs in the pv place.',
          fix: 'Use =FV(rate, years, 0, −amount today), or amount today × (1 + return)^years.' },
        { id: 'fv-sign', step: 'D2', wrong: `=-${p}*D1`,
          why: 'The size of your answer is right, but it comes out below zero. FV always turns the amount round: a number above zero goes in, a number below zero comes out. The value of the investment is a plain amount above zero.',
          fix: 'Turn it round once: =FV(rate, years, 0, −amount today).' },
        { id: 'fv-swap', step: 'D2', wrong: `=${p}*(1+${n})^${r}`,
          why: 'You swapped the return and the number of years: the years are inside the bracket and the return is the power.',
          fix: 'Amount today × (1 + yearly return)^years.' },
        { id: 'fv-rate-as-years', step: 'D2', wrong: `=${p}*(1+${r})^${r}`,
          why: 'You used the return cell as the power instead of the number of years.',
          fix: 'The power is the number of years: amount today × (1 + return)^years.' },
      ];
    }
    // present value: the amount needed later is divided by (1 + r) once for each year
    const f = d.at(/Amount needed later/);
    return [
      { id: 'pv-compounded', step: 'D2', wrong: `=${f}*(1+${r})^${n}`,
        why: 'You multiplied by the growth factor, which moves money forward in time. The amount is needed in the future and you want to know what to put in today, so you must go back in time: divide by the growth factor.',
        fix: 'Present value = amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-minus-in-bracket', step: 'D2', wrong: `=${f}/(1-${r})^${n}`,
        why: 'You wrote (1 − interest) instead of (1 + interest). The money in the account grows by (1 + interest) each year, and to go back in time you divide by that same factor.',
        fix: 'Use (1 + yearly interest)^years in the divisor.' },
      { id: 'pv-simple', step: 'D2', wrong: `=${f}/(1+${r}*${n})`,
        why: 'You used simple interest: rate times years in the bracket. In a savings account the interest is added every year and earns interest itself, so you must divide by (1 + interest) raised to the power of the years.',
        fix: 'Present value = amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-simple-minus', step: 'D2', wrong: `=${f}/(1-${r}*${n})`,
        why: 'Two slips: you used simple interest (rate times years) and a minus sign in the bracket. The money grows by (1 + interest) every year, and the interest earns interest too, so divide by (1 + interest)^years.',
        fix: 'Present value = amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-times-years', step: 'D2', wrong: `=${f}/((1+${r})*${n})`,
        why: 'You multiplied (1 + interest) by the number of years instead of raising it to that power. Going back several years means dividing by (1 + interest) once for every year, which is a power.',
        fix: 'Use the power sign: amount needed later / (1 + interest)^years.' },
      { id: 'pv-annuity', step: 'D2', wrong: `=${f}*(1-(1+${r})^(-${n}))/${r}`,
        why: 'You treated the amount as a payment that comes every year (an annuity), for example with PV(rate, years, −amount) where the amount sits in the payment place. Here the money is needed only once, at the end.',
        fix: 'Use the one-payment formula: amount needed later / (1 + interest)^years, or =PV(rate, years, 0, −amount needed later).' },
      { id: 'pv-perpetuity', step: 'D2', wrong: `=${f}/${r}`,
        why: 'You divided the amount by the interest rate. That is the formula for a payment that comes every year forever (a perpetuity), not for one amount needed after some years.',
        fix: 'Present value = amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-pmt', step: 'D2', wrong: `=PMT(${r},${n},-${f})`,
        why: 'PMT gives a payment that is made every year. The question asks for one deposit today, which is a present value.',
        fix: 'Use =PV(rate, years, 0, −amount needed later), or amount needed later / (1 + interest)^years.' },
      { id: 'pv-one-year', step: 'D2', wrong: `=${f}/(1+${r})`,
        why: 'You discounted for one year only (also what NPV with this single amount does). The money is needed after many years, so you divide by (1 + interest) once for each year.',
        fix: 'Raise the bracket to the number of years: amount needed later / (1 + interest)^years.' },
      { id: 'pv-per-year', step: 'D2', wrong: `=${f}/${n}`,
        why: 'You divided the amount by the number of years. That splits the amount into equal parts per year but has nothing to do with interest.',
        fix: 'Divide by the growth factor: amount needed later / (1 + interest)^years.' },
      { id: 'pv-monthly', step: 'D2', wrong: `=${f}/(1+${r}/12)^(${n}*12)`,
        why: 'You turned the yearly interest into a monthly rate and compounded every month. The account pays the interest once a year, so you discount once per year with the yearly rate.',
        fix: 'Use the yearly rate and the number of years: amount needed later / (1 + interest)^years.' },
      { id: 'pv-monthly-rate-years', step: 'D2', wrong: `=${f}/(1+${r}/12)^${n}`,
        why: 'You divided the yearly interest by 12 but still used the number of years as the power. The rate and the number of periods must belong together; here both are per year, so the rate must not be divided.',
        fix: 'Use the yearly rate as it is: amount needed later / (1 + interest)^years.' },
      { id: 'pv-take-off-interest', step: 'D2', wrong: `=${f}-${f}*${r}*${n}`,
        why: 'You took the interest of every year off the amount (rate × years × amount). But the deposit is smaller than the goal, so the interest is earned on a smaller amount, and it also earns interest itself. You must divide by the growth factor.',
        fix: 'Present value = amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-year-extra', step: 'D2', wrong: `=${f}/(1+${r})^(${n}+1)`,
        why: 'You discounted one year too many (for example by dividing the right answer by (1 + interest) once more). The money is in the account for exactly the number of years given.',
        fix: 'Use the number of years as the power: amount needed later / (1 + interest)^years.' },
      { id: 'pv-year-short', step: 'D2', wrong: `=${f}/(1+${r})^(${n}-1)`,
        why: 'You discounted one year too few (for example years − 1 in the power, or an extra × (1 + interest) in front). The deposit is made today and stays for the full number of years.',
        fix: 'Use the number of years as the power and nothing else: amount needed later / (1 + interest)^years.' },
      { id: 'pv-no-discount', step: 'D2', wrong: `=${f}`,
        why: 'Your answer is (almost) the amount needed later itself, so it was hardly discounted. Either you did not divide by the growth factor at all, or the power ended up on the rate alone, as in (1 + rate^years), and a small rate raised to a big power is almost zero. Because the account pays interest, a smaller deposit today grows into the goal.',
        fix: 'Divide by the whole growth factor: amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-times-years-after', step: 'D2', wrong: `=${f}/(1+${r})^${n}*${n}`,
        why: 'After discounting you multiplied by the number of years. The discounted amount is already the one deposit you need today; nothing more is done to it.',
        fix: 'Stop after the discount: amount needed later / (1 + interest)^years.' },
      { id: 'pv-bracket-wrong', step: 'D2', wrong: `=(${f}/(1+${r}))^${n}`,
        why: 'The bracket is in the wrong place: you raised the whole amount (divided by 1 + interest) to the power, instead of only (1 + interest).',
        fix: 'Put the power only on (1 + interest): amount needed later / (1 + interest)^years.' },
      { id: 'pv-minus-interest', step: 'D2', wrong: `=${f}/(1+${r})^${n}-${f}*${r}`,
        why: 'After discounting you also took one year\'s interest off the amount. The discount already accounts for all the interest the deposit will earn; nothing more is subtracted.',
        fix: 'Stop after the discount: amount needed later / (1 + interest)^years.' },
      { id: 'pv-rate-as-years', step: 'D2', wrong: `=${f}/(1+${r})^${r}`,
        why: 'You used the interest rate cell as the power instead of the number of years.',
        fix: 'The power is the number of years: amount needed later / (1 + interest)^years.' },
      { id: 'pv-swap', step: 'D2', wrong: `=${f}/(1+${n})^${r}`,
        why: 'You swapped the interest rate and the number of years: the years are inside the bracket and the rate is the power.',
        fix: 'Amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-negative', step: 'D2', wrong: `=-${f}/(1+${r})^${n}`,
        why: 'The size of your answer is right, but it comes out below zero. PV and FV always turn the amount round: a number above zero goes in, a number below zero comes out. The question asks how much must be put in, and that is a plain amount above zero.',
        fix: 'Turn it round once: =PV(rate, years, 0, −amount needed later).' },
      { id: 'pv-continuous', step: 'D2', wrong: `=${f}*EXP(-${r}*${n})`,
        why: 'You used continuous discounting (EXP). That is for interest added every instant; this account adds interest once a year, so divide by (1 + interest)^years.',
        fix: 'Present value = amount needed later / (1 + yearly interest)^years.' },
      { id: 'pv-rate-as-amount', step: 'D2', wrong: `=${r}/(1+${r})^${n}`,
        why: 'You started from the interest rate cell instead of the amount needed later, so you discounted the rate instead of the money.',
        fix: 'Discount the amount needed later: amount needed later / (1 + interest)^years.' },
    ];
  },
  // </lib lump>
  // <lib simple-compound>
  'simple-compound': function lib(ex, d, ref) {
    const P = d.at(/Amount lent/), r = d.at(/Interest per year/), n = d.at(/Years/);
    return [
      // D1: final amount with compound interest
      { id: 'comp-times-years', step: 'D1', wrong: `=${P}*(1+${r})*${n}`,
        why: 'You multiplied (1 + rate) by the number of years instead of raising it to that power. Compounding means multiplying by (1 + rate) once for every year, which is a power.',
        fix: 'The growth of the years must be multiplied, year after year: that is a power, not a multiplication by the years.' },
      { id: 'comp-continuous', step: 'D1', wrong: `=${P}*EXP(${r}*${n})`,
        why: 'You used continuous growth (EXP). That is for interest added every instant; in contract A the interest is added once a year, so you need (1 + rate)^years.',
        fix: 'Add the interest once a year: the amount grows by the yearly rate every year.' },
      { id: 'comp-monthly', step: 'D1', wrong: `=${P}*(1+${r}/12)^(${n}*12)`,
        why: 'You split the yearly rate into months and compounded every month. The contract adds interest once a year, so compound once per year with the yearly rate.',
        fix: 'Use the yearly rate and the number of years: the interest is added once a year.' },
      { id: 'comp-pv', step: 'D1', wrong: `=PV(${r},${n},0,-${P})`,
        why: 'You used PV, which moves money back in time and gives a smaller amount. The loan grows forward to the end of the period, so you need the future value.',
        fix: 'Move the amount lent forward to the last year (multiply by the growth), do not bring it back to today.' },
      { id: 'comp-fv-sign', step: 'D1', wrong: `=FV(${r},${n},0,${P})`,
        why: 'FV gives a negative answer when the amount lent is typed as positive, because the spreadsheet sees money going out and money coming back as opposite signs. The final amount is a positive number.',
        fix: 'The final amount must be positive. If you use FV, put a minus sign before the amount lent.' },
      { id: 'comp-power-on-rate', step: 'D1', wrong: `=${P}*(1+${r}^${n})`,
        why: 'Your final amount is almost exactly the amount lent, so the loan hardly grew. The power ended up on the rate alone (for example (1 + rate^years), or brackets missing so it reads amount × 1 + rate^years). A small rate raised to a big power is almost zero.',
        fix: 'The whole growth of a year, 1 plus the rate, must be repeated for every year, not only the rate.' },
      { id: 'comp-year-short', step: 'D1', wrong: `=${P}*(1+${r})^(${n}-1)`,
        why: 'You added interest one time too few. The money earns interest in every year, also in the first one. In a year-by-year table the row with the amount lent itself is TODAY, not year 1, so the last year stands one row further down.',
        fix: 'Let the amount grow for the full number of years.' },
      { id: 'comp-year-extra', step: 'D1', wrong: `=${P}*(1+${r})^(${n}+1)`,
        why: 'You let the loan grow one year too many (for example an extra × (1 + rate) after the power). Interest is added once for each year of the loan, no more.',
        fix: 'Let the amount grow for the number of years of the question, not one more.' },
      { id: 'comp-interest-only', step: 'D1', wrong: `=${P}*(1+${r})^${n}-${P}`,
        why: 'You subtracted the amount lent, so your answer is only the interest. The question asks for the final amount, which includes the amount lent.',
        fix: 'The final amount is the amount lent plus all the interest, so do not take the amount lent off.' },
      { id: 'comp-from-simple', step: 'D1', wrong: `=D2*(1+${r})^${n}`,
        why: 'You started contract A from the simple-interest final amount instead of the amount lent. Both contracts start from the same amount lent.',
        fix: 'Start from the amount lent, and let it grow by the rate every year with interest on the interest.' },
      { id: 'comp-as-simple', step: 'D1', wrong: `=${P}*(1+${r}*${n})`,
        why: 'For contract A you used the simple-interest formula (rate × years). In contract A the interest is added to the loan every year and earns interest itself, so the amount grows by (1 + rate) once for every year: a power, not a multiplication.',
        fix: 'Let the amount lent grow by the rate every year, with interest on the interest, for all the years.' },
      // D2: final amount with simple interest
      { id: 'simp-interest-only', step: 'D2', wrong: `=${P}*${r}*${n}`,
        why: 'This is only the interest of all the years. The final amount also includes the amount lent, which is paid back at the end.',
        fix: 'Simple final amount = amount lent × (1 + rate × years).' },
      { id: 'simp-compound-gain', step: 'D2', wrong: `=${P}*(1+${r})^${n}-${P}`,
        why: 'You compounded contract B and then subtracted the amount lent. In contract B the interest is always worked out on the original amount only, so it is the same every year: rate × years, with no power.',
        fix: 'Simple final amount = amount lent × (1 + rate × years).' },
      { id: 'simp-no-principal', step: 'D2', wrong: `=(1+${r}*${n})`,
        why: 'You worked out the growth factor (1 + rate × years) but did not multiply it by the amount lent, so the answer is a small number instead of an amount of money.',
        fix: 'Multiply by the amount lent: amount lent × (1 + rate × years).' },
      { id: 'simp-plus-not-times', step: 'D2', wrong: `=${P}+${r}*${n}`,
        why: 'You added rate × years to the amount lent without multiplying it by the amount. The interest each year is the rate times the amount lent, in money.',
        fix: 'Simple final amount = amount lent × (1 + rate × years), or amount lent + amount lent × rate × years.' },
      { id: 'simp-one-year', step: 'D2', wrong: `=${P}*${r}`,
        why: 'This is the interest of a single year only. The final amount is the amount lent plus that yearly interest for every year of the loan.',
        fix: 'Simple final amount = amount lent + amount lent × rate × years.' },
      { id: 'simp-year1-amount', step: 'D2', wrong: `=${P}+${P}*(1+${r})*${n}`,
        why: 'You took the amount after one year (amount lent × (1 + rate)) as the yearly interest. The yearly interest is only amount lent × rate; the amount lent itself is not paid every year.',
        fix: 'Yearly interest = amount lent × rate, so the final amount = amount lent + yearly interest × years.' },
      { id: 'simp-extra-growth', step: 'D2', wrong: `=${P}*(1+${r}*${n})*(1+${r})`,
        why: 'You multiplied by (1 + rate) once more at the end, which adds interest on top of the interest. Under simple interest nothing more is added.',
        fix: 'Simple final amount = amount lent × (1 + rate × years), nothing extra.' },
      { id: 'simp-year-extra', step: 'D2', wrong: `=${P}*(1+${r}*(${n}+1))`,
        why: 'You counted one year of interest too many. The interest is paid once for each year of the loan.',
        fix: 'Use exactly the number of years: amount lent × (1 + rate × years).' },
      { id: 'simp-year-short', step: 'D2', wrong: `=${P}*(1+${r}*(${n}-1))`,
        why: 'You counted one year of interest too few. The interest is paid once for each year of the loan, including the first.',
        fix: 'Use exactly the number of years: amount lent × (1 + rate × years).' },
      // D3: interest on interest
      { id: 'ioi-reversed', step: 'D3', wrong: '=D2-D1',
        why: 'You subtracted the wrong way round, so the answer is negative. Compound interest gives more, so take the compound amount minus the simple amount.',
        fix: 'Interest on interest = compound final amount − simple final amount.' },
      { id: 'ioi-total-interest', step: 'D3', wrong: `=D1-${P}`,
        why: 'You took away only the amount lent, which gives all the interest of contract A. Part of it is ordinary (simple) interest; interest on interest is only what is left after the simple final amount is taken away.',
        fix: 'Interest on interest = compound final amount − simple final amount.' },
      { id: 'ioi-minus-interest', step: 'D3', wrong: `=D1-${P}*${r}*${n}`,
        why: 'You subtracted only the simple interest and forgot that the simple final amount also includes the amount lent. The two final amounts must be compared as a whole.',
        fix: 'Interest on interest = compound final amount − simple final amount.' },
      { id: 'ioi-minus-principal-again', step: 'D3', wrong: `=D1-D2-${P}`,
        why: 'You subtracted the amount lent on top of the simple final amount. Both final amounts already include the amount lent, so it drops out of the difference by itself.',
        fix: 'Interest on interest = compound final amount − simple final amount, nothing else.' },
      { id: 'ioi-sum', step: 'D3', wrong: '=D1+D2',
        why: 'You added the two final amounts. Interest on interest is the difference between them: what contract A gives more than contract B.',
        fix: 'Interest on interest = compound final amount − simple final amount.' },
      { id: 'ioi-ratio', step: 'D3', wrong: '=(D1-D2)/D2',
        why: 'You divided the difference by the simple amount, which gives a percentage. The question asks for the interest on interest as an amount of money.',
        fix: 'Do not divide: interest on interest = compound final amount − simple final amount.' },
    ];
  },
  // </lib simple-compound>
  // <lib solve-t>
  'solve-t': function lib(ex, d, ref) {
    const pv = d.at(/Amount today/), fv = d.at(/Amount wanted/), r = d.at(/Return per year/);
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D1: log of the growth needed
    add('gain-not-growth', 'D3', `=LN((${fv}-${pv})/${pv})/D2`,
      'You took the log of the gain (amount wanted minus amount today, over the amount today). The formula needs how many TIMES bigger the money must get: amount wanted divided by amount today, with nothing subtracted.',
      'Use LN(amount wanted / amount today).');
    add('swapped-amounts', 'D3', `=LN(${pv}/${fv})/D2`,
      'Your number of years is negative. Either the amounts are swapped in the growth factor (amount today divided by amount wanted; upside down its log is negative), or there is a minus sign in front of the formula. When the money grows, both logs are positive, so the years are positive.',
      'Use LN(amount wanted / amount today) / LN(1 + return), with no minus in front.');
    add('ln-of-wanted-only', 'D3', `=LN(${fv})/D2`,
      'You took the log of the amount wanted alone. What matters is how many times the money must grow, so the amount wanted must first be divided by the amount today.',
      'Use LN(amount wanted / amount today).');
    add('lns-divided', 'D3', `=LN(${fv})/LN(${pv})/D2`,
      'You divided the two logs. The log of a ratio is the log of the top MINUS the log of the bottom, not divided: LN(a/b) = LN(a) − LN(b).',
      'Use LN(amount wanted / amount today).');
    add('log10-and-ln', 'D3', `=LOG10(${fv}/${pv})/D2`,
      'You used LOG10 for the growth but LN for the rate. Both logs must be of the same kind (both LN, or both LOG10), otherwise the division gives a wrong number of years.',
      'Use LN in both places: LN(amount wanted / amount today) / LN(1 + return).');
    add('grown-once-more', 'D3', `=LN(${fv}/${pv}*(1+${r}))/D2`,
      'Your answer is exactly one year too many. Either you added 1 year at the end, or you multiplied the growth factor by (1 + return) once more (that adds a year of growth that does not exist). The log formula already gives the exact time from today.',
      'Use LN(amount wanted / amount today) / LN(1 + return), with nothing added.');
    add('one-year-of-growth-removed', 'D3', `=LN(${fv}/(${pv}*(1+${r})))/D2`,
      'You grew the amount today one year before dividing, so one year is missing in the growth you solve for. Use the amount today as it is.',
      'Use LN(amount wanted / amount today).');
    add('rate-in-ratio', 'D3', `=LN(${fv}/${r})/D2`,
      'You divided the amount wanted by the rate instead of by the amount today. The growth factor compares the two amounts of money.',
      'Use LN(amount wanted / amount today).');
    add('ln-twice', 'D3', `=LN(LN(${fv}/${pv}))/D2`,
      'You took the log twice. Take LN of the growth factor once, and divide that by LN(1 + return).',
      'Use LN(amount wanted / amount today) once.');
    add('no-log-of-growth', 'D3', `=${fv}/${pv}/D2`,
      'You divided the growth factor itself by LN(1 + return). The growth factor must also be put into LN: years = LN(growth factor) / LN(1 + return).',
      'Use LN(amount wanted / amount today) on top.');
    // D2: log of 1 + return
    add('rate-not-log', 'D3', `=D1/${r}`,
      'You divided by the rate itself instead of by LN(1 + rate). That is the shortcut for continuous growth; with growth once a year the bottom must be LN(1 + return).',
      'Divide by LN(1 + return).');
    add('log-of-rate', 'D3', `=D1/LN(${r})`,
      'You took LN of the rate without the 1. The money grows by the factor (1 + return) each year, so the log must be of 1 + return.',
      'Use LN(1 + return).');
    add('monthly-rate', 'D3', `=D1/LN(1+${r}/12)`,
      'You divided the return by 12, as if it were added monthly. The result is then a number of months, not years. The question gives a yearly return added once a year.',
      'Use LN(1 + return) with the yearly return as it is.');
    add('effect-monthly', 'D3', `=D1/LN(1+EFFECT(${r},12))`,
      'You turned the return into an effective rate as if it were compounded monthly. The return in the question is already the yearly return you earn, so it must not be converted.',
      'Use LN(1 + return) with the return as it is.');
    add('rate-as-whole', 'D3', `=D1/LN(1+${r}*100)`,
      'You typed the return as a whole number (for example 4.5 instead of 4.5%). Then 1 + return is far too big, and the years come out far too few.',
      'Use the return cell itself, which holds the percent: LN(1 + return).');
    // D3: the number of years
    add('simple-interest', 'D3', `=(${fv}/${pv}-1)/${r}`,
      'You split the total gain evenly over the years (simple interest). But the money also earns interest on earlier interest, so it grows faster and needs fewer years. Use logs to solve for the years.',
      'Use LN(amount wanted / amount today) / LN(1 + return).');
    add('gain-over-log', 'D3', `=(${fv}/${pv}-1)/D2`,
      'You put the gain (growth factor minus 1) on top instead of the log of the growth factor. Top and bottom must both be logs.',
      'Use LN(amount wanted / amount today) / LN(1 + return).');
    if (ref.cells.D4 === undefined) add('rule-of-72', 'D3', `=72/(${r}*100)`,
      'The rule of 72 gives only the time for the money to DOUBLE. Here the money must grow by a different factor, so you need the exact log formula.',
      'Use LN(amount wanted / amount today) / LN(1 + return).');
    else add('rule-of-72-as-answer', 'D3', `=72/(${r}*100)`,
      'You gave the Rule of 72 guess as the answer. It is only a quick approximation to compare with; the exact number of years comes from the logs.',
      'Use LN(amount wanted / amount today) / LN(1 + return), and keep the Rule of 72 only as a check.');
    add('nper-as-payment', 'D3', `=NPER(${r},-${pv},${fv})`,
      'You put the amount today in the payment place of NPER, as if it were paid in every year. It is paid in only once, today, so it belongs in the present value place, and the payment is 0.',
      `Use NPER(return, 0, -amount today, amount wanted), or the log formula.`);
    add('precedence', 'D3', `=LN(${fv})-LN(${pv})/D2`,
      'The brackets are missing: Excel divides before it subtracts, so only LN(amount today) was divided by LN(1 + return). The whole difference of the logs must be divided.',
      'Write (LN(amount wanted) − LN(amount today)) / LN(1 + return), or LN(amount wanted / amount today) / LN(1 + return).');
    add('first-log-only', 'D3', '=D1',
      'You stopped after the log of the growth. That is not yet a number of years: it must still be divided by LN(1 + return), the log of one year\'s growth.',
      'Divide LN(amount wanted / amount today) by LN(1 + return).');
    add('division-inside-ln', 'D3', `=LN(${fv}/${pv}/D2)`,
      'The bracket of LN closes too late: the division by LN(1 + return) ended up inside the log. LN must be taken of the growth factor only, and the result divided afterwards.',
      'Close the bracket after the growth factor: LN(amount wanted / amount today) / LN(1 + return).');
    add('upside-down', 'D3', '=D2/D1',
      'You divided the wrong way round. The number of years is the log of the total growth divided by the log of one year\'s growth.',
      'Use LN(amount wanted / amount today) / LN(1 + return).');
    add('plus-one-year', 'D3', '=D1/D2+1',
      'You added one year. The log formula already gives the exact time from today, so nothing needs to be added.',
      'Use LN(amount wanted / amount today) / LN(1 + return) as it is.');
    add('divided-by-rate-again', 'D3', `=D1/D2/${r}`,
      'You divided by the rate once more. The division by LN(1 + return) already turns the growth into years.',
      'Use LN(amount wanted / amount today) / LN(1 + return), with nothing more.');
    add('rounded', 'D3', '=ROUND(D1/D2,0)',
      'You rounded the years to a whole number. The question asks how long it takes, so give the exact number (you can say in words that the money is enough during that year).',
      'Use LN(amount wanted / amount today) / LN(1 + return) without ROUND.');
    add('log10-over-rate', 'D3', `=LOG10(${fv}/${pv})/${r}`,
      'Two slips: you mixed log kinds (LOG10 on top) and divided by the rate instead of by the log of (1 + return). Both top and bottom must be the same kind of log.',
      'Use LN(amount wanted / amount today) / LN(1 + return).');
    add('negative-sign', 'D3', '=-D1/D2',
      'There is a minus sign in front, so the time comes out negative. Both logs are positive when the money grows, so the years are positive.',
      'Remove the minus: LN(amount wanted / amount today) / LN(1 + return).');
    return L;
  },
  // </lib solve-t>
  // <lib dupont>
  'dupont': function lib(ex, d, ref) {
    if (!d.has(/Debt per krone/)) return [];
    const S = d.at(/Sales/), TA = d.at(/Total assets/), DE = d.at(/Debt per krone/), ROE = d.at(/Return on equity/);
    const L = [];
    const add = (id, step, wrong, why, fix) => L.push({ id, step, wrong, why, fix });
    // D1: equity multiplier
    add('debt-ratio', 'D1', `=${DE}/(1+${DE})`,
      'You worked out debt / (debt + equity), the share of the assets paid with debt. The equity multiplier is total assets per krone of equity: (equity + debt) / equity = 1 + debt per krone of equity.',
      'Use 1 + debt per krone of equity.');
    add('debt-only', 'D1', `=${DE}`,
      'You used the debt per krone of equity as the multiplier. The multiplier is assets per krone of equity, and the assets are the equity itself (1 krone) PLUS the debt.',
      'Use 1 + debt per krone of equity.');
    add('equity-ratio', 'D1', `=1/(1+${DE})`,
      'You worked out equity / total assets (the equity ratio). The equity multiplier is the other way round: total assets / equity.',
      'Use 1 + debt per krone of equity.');
    add('assets-over-sales', 'D1', `=${TA}/${S}`,
      'You divided total assets by sales. That belongs to asset turnover, a different Du Pont part. The equity multiplier is about debt and equity: total assets per krone of equity.',
      'Use 1 + debt per krone of equity.');
    add('extra-one', 'D1', `=2+${DE}`,
      'You added 1 twice. Per krone of equity the assets are 1 krone of equity plus the debt, so only one 1 is added.',
      'Use 1 + debt per krone of equity.');
    add('minus-debt', 'D1', `=1-${DE}`,
      'You subtracted the debt. The assets are paid with equity AND debt, so per krone of equity the assets are 1 PLUS the debt.',
      'Use 1 + debt per krone of equity.');
    add('debt-over-assets', 'D1', `=1+${DE}/${TA}`,
      'You divided the debt per krone of equity by total assets. It is already a ratio (kroner of debt per krone of equity), so it is used as it is.',
      'Use 1 + debt per krone of equity.');
    // D2: equity
    add('sales-over-multiplier', 'D2', `=${S}/D1`,
      'You divided sales by the multiplier. The multiplier is total ASSETS per krone of equity, so equity = total assets / multiplier.',
      'Divide total assets by the equity multiplier.');
    add('times-multiplier', 'D2', `=${TA}*D1`,
      'You multiplied total assets by the multiplier. The multiplier says how many kroner of assets there are per krone of equity, so equity is smaller than assets: divide.',
      'Divide total assets by the equity multiplier.');
    add('assets-minus-ratio', 'D2', `=${TA}-${DE}`,
      'You subtracted the debt per krone of equity from total assets, as if it were an amount of debt in kroner. It is only a ratio; use it through the multiplier.',
      'Divide total assets by the equity multiplier.');
    add('divided-by-debt-ratio', 'D2', `=${TA}/${DE}`,
      'You divided total assets by the debt per krone of equity. The assets per krone of equity are the multiplier (1 + debt per krone), not the debt alone.',
      'Divide total assets by the equity multiplier.');
    add('divided-twice', 'D2', `=${TA}/D1/D1`,
      'You divided by the multiplier twice. Dividing once already turns total assets into equity.',
      'Divide total assets by the equity multiplier once.');
    add('missing-bracket', 'D2', `=${TA}/1+${DE}`,
      'A bracket is missing: Excel divides before it adds, so total assets were divided by 1 and the debt ratio added afterwards. The whole (1 + debt per krone) must be in the bracket.',
      'Write total assets / (1 + debt per krone of equity), or divide by the multiplier cell.');
    add('ratio-added-to-multiplier', 'D2', `=${TA}/(D1+${DE})`,
      'You added the debt per krone of equity once more to the multiplier. The multiplier already contains it.',
      'Divide total assets by the equity multiplier only.');
    add('assets-times-ratio', 'D2', `=${TA}*${DE}`,
      'You multiplied total assets by the debt per krone of equity, as if that were the share of equity. It is debt per krone of equity; equity is total assets divided by (1 + that ratio).',
      'Divide total assets by the equity multiplier.');
    add('assets-minus-sales', 'D2', `=${TA}-${S}`,
      'Equity is not total assets minus sales: sales are income over a year, not something the firm owns or owes. Equity follows from the assets and the multiplier.',
      'Divide total assets by the equity multiplier.');
    // D3: net income
    add('roe-only', 'D3', `=${ROE}`,
      'You gave the return on equity as the net income. ROE is a percentage (net income per krone of equity); to get net income in kroner multiply it by the equity.',
      'Net income = return on equity × equity.');
    add('roe-times-multiplier', 'D3', `=${ROE}*D1`,
      'You multiplied ROE by the equity multiplier instead of by the equity. The multiplier is a ratio; ROE must be applied to the equity in kroner.',
      'Net income = return on equity × equity.');
    add('roe-times-assets', 'D3', `=${ROE}*${TA}`,
      'You applied ROE to total assets (or your equity step ended up equal to total assets). ROE is the return on EQUITY, so it must be multiplied by the equity, which is less than the assets.',
      'Net income = return on equity × (total assets / equity multiplier).');
    add('roe-times-sales', 'D3', `=${ROE}*${S}`,
      'You multiplied ROE by sales. ROE is net income per krone of equity, so it must be multiplied by the equity.',
      'Net income = return on equity × equity.');
    add('times-multiplier-again', 'D3', `=${ROE}*D2*D1`,
      'After finding net income you multiplied it again by the equity multiplier. ROE × equity is already the net income.',
      'Net income = return on equity × equity, with nothing more.');
    add('long-formula-bracket', 'D3', `=${ROE}*${TA}/1+${DE}`,
      'In the long formula a bracket is missing: Excel divides by 1 and adds the debt ratio at the end. Put the whole (1 + debt per krone) in a bracket.',
      'Write return on equity * total assets / (1 + debt per krone of equity), or use the equity cell.');
    add('debt-ratio-not-roe', 'D3', `=${DE}*D2`,
      'You multiplied the equity by the debt per krone of equity instead of by the return on equity. Net income is the owners\' return on their equity.',
      'Net income = return on equity × equity.');
    add('divided-by-100', 'D3', `=${ROE}*D2/100`,
      'You divided by 100. The return cell already holds a percent (a decimal like 0.09), so dividing again makes net income 100 times too small.',
      'Leave out the /100: return on equity × equity.');
    add('roe-as-whole', 'D3', `=${ROE}*100*D2`,
      'You typed the return as a whole number (for example 9 instead of 9%), so net income is 100 times too big.',
      'Use the return on equity cell itself, which holds the percent.');
    add('equity-times-multiplier', 'D3', '=D2*D1',
      'Equity times the multiplier just gives total assets back. Net income comes from ROE: return on equity × equity.',
      'Net income = return on equity × equity.');
    add('turnover-added', 'D3', `=${ROE}*${S}/${TA}*D2`,
      'You multiplied in the asset turnover (sales / total assets) as well. ROE already includes all the Du Pont parts, so net income is just ROE × equity.',
      'Net income = return on equity × equity.');
    add('roe-times-debt', 'D3', `=${ROE}*(${TA}-D2)`,
      'You applied ROE to the debt (total assets minus equity). ROE is the return on the owners\' EQUITY.',
      'Net income = return on equity × equity.');
    add('equity-as-income', 'D3', '=D2',
      'You stopped at the equity. Net income is the return the owners earn on it: multiply the equity by the return on equity.',
      'Net income = return on equity × equity.');
    return L;
  },
  // </lib dupont>
  // <lib income>
'income': function lib(ex, d, ref) {
    const S = d.at(/Sales/), C = d.at(/Cost of goods/), SA = d.at(/Selling/), Dp = d.at(/Depreciation/),
      I = d.at(/Interest paid/), T = d.at(/Tax rate/);
    const pct = String(d.raw[T]).replace('%', '');
    return [
      // D1 EBIT
      { id: 'ebit-no-dep', step: 'D1', wrong: `=${S}-${C}-${SA}`,
        why: 'You left depreciation out of EBIT. Depreciation is a cost of using the buildings and machines, so it must be taken off sales together with the other costs.',
        fix: 'EBIT = sales − cost of goods sold − selling and administration − depreciation.' },
      { id: 'ebit-plus-dep', step: 'D1', wrong: `=${S}-${C}-${SA}+${Dp}`,
        why: 'You added depreciation instead of subtracting it. Depreciation is a cost, so it lowers EBIT.',
        fix: 'Put a minus sign in front of depreciation in the EBIT formula.' },
      { id: 'ebit-gross-profit', step: 'D1', wrong: `=${S}-${C}`,
        why: 'You used gross profit (sales minus cost of goods only) as EBIT. EBIT is the operating profit: selling and administration and depreciation must be taken off too.',
        fix: 'EBIT = sales − cost of goods sold − selling and administration − depreciation; subtract all three costs already in this cell.' },
      { id: 'ebit-dep-times-tax', step: 'D1', wrong: `=${S}-${C}-${SA}-${Dp}*${T}`,
        why: 'You multiplied depreciation by the tax rate. In EBIT the full depreciation is a cost; the tax rate has nothing to do with this step.',
        fix: 'Subtract the whole depreciation from sales, with no tax rate in this cell.' },
      { id: 'ebit-brackets', step: 'D1', wrong: `=${S}-(${C}-${SA}-${Dp})`,
        why: 'You put the costs in one bracket with minus signs inside. A minus in front of a bracket flips the signs inside it, so selling and administration and depreciation were added back instead of taken off.',
        fix: 'Write the costs without a bracket: sales − cost of goods − selling and administration − depreciation, or use sales − (cost of goods + selling and administration + depreciation).' },
      { id: 'ebt-no-interest', step: 'D2', wrong: '=D1',
        why: 'You did not take the interest off before working out the tax. Tax is charged on the profit after interest, so EBIT is not the taxable profit.',
        fix: 'Profit before tax = EBIT − interest paid.' },
      { id: 'ebt-plus-interest', step: 'D2', wrong: `=D1+${I}`,
        why: 'You added the interest instead of subtracting it. Interest is money the firm pays to its bank, so it lowers the profit.',
        fix: 'Profit before tax = EBIT − interest paid.' },
      { id: 'ebt-interest-after-tax', step: 'D2', wrong: `=D1-${I}*${T}`,
        why: 'You took off the interest times the tax rate instead of the full interest. The firm pays the whole interest to the bank; the tax comes later and is worked out on the profit after the full interest.',
        fix: 'Subtract the whole interest paid from EBIT, with no tax rate in this cell.' },
      { id: 'ebt-minus-taxrate', step: 'D2', wrong: `=D1-${T}`,
        why: 'You subtracted the tax rate instead of the interest. The tax rate is a percentage, not an amount of money; this step takes the interest paid off EBIT.',
        fix: 'Profit before tax = EBIT − interest paid (use the interest cell).' },
      { id: 'ebt-interest-twice', step: 'D2', wrong: `=D1-${I}-${I}`,
        why: 'You took the interest off twice. The firm paid the interest only once, so subtract it once.',
        fix: 'Profit before tax = EBIT − interest paid, with the interest only once.' },
      // D3 tax
      { id: 'tax-on-ebit', step: 'D3', wrong: `=MAX(0,D1*${T})`,
        why: 'You charged tax on EBIT, before the interest was taken off. Interest lowers the taxable profit, so the tax must be worked out on the profit before tax.',
        fix: 'Tax = profit before tax × tax rate (zero if there is a loss).' },
      { id: 'tax-on-sales', step: 'D3', wrong: `=${S}*${T}`,
        why: 'You charged tax on sales. Tax is paid on profit, not on sales: first all costs and the interest are taken off.',
        fix: 'Tax = profit before tax × tax rate.' },
      { id: 'tax-on-gross-profit', step: 'D3', wrong: `=(${S}-${C})*${T}`,
        why: 'You charged tax on gross profit (sales minus cost of goods). The other costs, depreciation and interest also lower the taxable profit.',
        fix: 'Tax = profit before tax × tax rate.' },
      { id: 'tax-divide', step: 'D3', wrong: `=D2/${T}`,
        why: 'You divided by the tax rate instead of multiplying. The tax is a share of the profit, so it must be smaller than the profit: multiply.',
        fix: 'Tax = profit before tax × tax rate.' },
      { id: 'tax-whole-number', step: 'D3', wrong: `=MAX(0,D2*${pct})`,
        why: 'You typed the tax rate as a whole number instead of a percent, so the tax became many times larger than the profit.',
        fix: 'Use the tax rate cell (it already holds the percent), or type the rate with a % sign.' },
      { id: 'tax-skipped', step: 'D5', wrong: `=D1+${Dp}`, over: { D4: '=D2', D5: `=D1+${Dp}` },
        why: 'You left out the tax step: net income was set equal to the profit before tax and OCF has no tax taken off. Tax is cash the firm really pays, so it lowers both net income and OCF.',
        fix: 'Work out tax = profit before tax × tax rate, then net income = profit before tax − tax and OCF = EBIT + depreciation − tax.' },
      // D4 net income
      { id: 'ni-no-tax', step: 'D4', wrong: '=D2',
        why: 'You left out the tax. Net income is what is left for the owners after the tax is paid.',
        fix: 'Net income = profit before tax − tax.' },
      { id: 'ni-tax-times-rate', step: 'D4', wrong: '=D2-D3*' + T,
        why: 'You multiplied the tax by the tax rate once more. The tax cell is already the amount of tax in money, so take it off as it is.',
        fix: 'Net income = profit before tax − the tax cell, with no tax rate here.' },
      { id: 'ni-tax-twice', step: 'D4', wrong: '=D2-D3-D3',
        why: 'You took the tax off twice. The firm pays the tax only once.',
        fix: 'Net income = profit before tax − tax, with the tax only once.' },
      { id: 'ni-swapped', step: 'D4', wrong: '=D3-D2',
        why: 'You subtracted the wrong way round (tax minus profit), so net income has the wrong sign.',
        fix: 'Net income = profit before tax − tax.' },
      // D5 OCF
      { id: 'ocf-ni-plus-dep', step: 'D5', wrong: `=D4+${Dp}`,
        why: 'You started OCF from a profit that already has the interest taken off: net income, or the profit before tax (which, minus the tax, is the same thing). Interest is a payment to lenders, not an operating cash flow, so OCF starts from EBIT.',
        fix: 'OCF = EBIT + depreciation − tax.' },
      { id: 'ocf-equals-ni', step: 'D5', wrong: '=D4',
        why: 'You took net income as the cash flow. Depreciation is a cost on paper only, no cash is paid for it, so it must be added back; and OCF starts from EBIT, not from the profit after interest.',
        fix: 'OCF = EBIT + depreciation − tax.' },
      { id: 'ocf-no-dep', step: 'D5', wrong: '=D1-D3',
        why: 'You did not add depreciation back. Depreciation was subtracted in EBIT but no cash left the firm for it, so it is added back to get the cash flow.',
        fix: 'OCF = EBIT + depreciation − tax.' },
      { id: 'ocf-no-tax', step: 'D5', wrong: `=D1+${Dp}`,
        why: 'You did not take the tax off. Tax is cash the firm really pays, so it lowers the operating cash flow.',
        fix: 'OCF = EBIT + depreciation − tax.' },
      { id: 'ocf-plus-interest', step: 'D5', wrong: `=D1+${Dp}-D3+${I}`,
        why: 'You added the interest to OCF. EBIT is already before interest, so there is no interest to add back.',
        fix: 'OCF = EBIT + depreciation − tax, with no interest in it.' },
      { id: 'ocf-interest-instead-dep', step: 'D5', wrong: `=D1-D3+${I}`,
        why: 'You added the interest instead of the depreciation. EBIT is before interest, so interest has no place here; what must be added back is depreciation, the cost on which no cash was paid.',
        fix: 'OCF = EBIT + depreciation − tax.' },
      { id: 'ocf-from-ni-minus-tax', step: 'D5', wrong: `=D4+${Dp}-D3`,
        why: 'You started from net income and then took the tax off again. Net income already has the tax (and the interest) taken off, so the tax is subtracted twice.',
        fix: 'Start from EBIT: OCF = EBIT + depreciation − tax.' },
      { id: 'ocf-from-ebt', step: 'D5', wrong: `=D2+${Dp}-D3`,
        why: 'You started OCF from the profit before tax, which has the interest taken off. Interest is a payment to lenders, not an operating cost, so OCF starts from EBIT.',
        fix: 'OCF = EBIT + depreciation − tax.' },
      { id: 'ocf-minus-taxrate', step: 'D5', wrong: `=D1+${Dp}-${T}`,
        why: 'You subtracted the tax rate instead of the tax amount. The tax rate is only a percentage; you need the tax in money from the tax cell.',
        fix: 'OCF = EBIT + depreciation − the tax cell.' },
      { id: 'ocf-dep-twice', step: 'D5', wrong: `=D1+2*${Dp}-D3`,
        why: 'You added depreciation back twice. It was subtracted once in EBIT, so add it back once.',
        fix: 'OCF = EBIT + depreciation − tax.' },
    ];
  },
  // </lib income>
  // <lib tobin>
'tobin': function lib(ex, d, ref) {
    const N = d.at(/Number of shares/), P = d.at(/^Share price/), Db = d.at(/^Debt/), A = d.at(/Total assets/);
    return [
      // D1 market value of equity
      { id: 'mve-book-equity', step: 'D1', wrong: `=${A}-${Db}`,
        why: 'You used the book value of equity (total assets minus debt from the balance sheet). The question asks for the MARKET value of equity: what the shares are worth on the stock exchange.',
        fix: 'Market value of equity = number of shares × share price.' },
      { id: 'mve-shares-only', step: 'D1', wrong: `=${N}`,
        why: 'You used only the number of shares. The shares are worth the number of shares times the price of each one.',
        fix: 'Market value of equity = number of shares × share price.' },
      { id: 'mve-price-only', step: 'D1', wrong: `=${P}`,
        why: 'You used only the price of one share. The whole equity is worth that price for every share.',
        fix: 'Market value of equity = number of shares × share price.' },
      { id: 'mve-divide', step: 'D1', wrong: `=${N}/${P}`,
        why: 'You divided the number of shares by the price. To get what all shares are worth, multiply them by the price.',
        fix: 'Market value of equity = number of shares × share price.' },
      { id: 'mve-debt-for-shares', step: 'D1', wrong: `=${Db}*${P}`,
        why: 'You multiplied the debt by the share price, taking the wrong cell. The market value of equity uses the number of shares.',
        fix: 'Market value of equity = number of shares × share price.' },
      { id: 'mve-billions', step: 'D1', wrong: `=${N}*${P}/1000`,
        why: 'You divided by 1000. The number of shares is already in millions, so shares × price is already in millions, the same unit as the balance sheet.',
        fix: 'Market value of equity = number of shares × share price, with no extra division.' },
      // Q mistakes in the firm value (written as the whole Q cell, as students do it in one cell)
      { id: 'q-minus-debt', step: 'D3', wrong: `=(D1-${Db})/${A}`,
        why: 'You subtracted the debt. The value of the whole firm is what the owners AND the lenders have: market value of equity plus debt.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-no-debt', step: 'D3', wrong: `=D1/${A}`,
        why: 'You left the debt out of the top of the ratio. Tobin\'s Q compares the value of the WHOLE firm with its assets, and the assets are paid for by both shareholders and lenders, so the debt must be added to the market value of equity.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-debt-twice', step: 'D3', wrong: `=(D1+2*${Db})/${A}`,
        why: 'You added the debt twice. The lenders\' claim is counted only once.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-plus-assets', step: 'D3', wrong: `=(D1+${Db}+${A})/${A}`,
        why: 'Your Q is one too high: you added 1 at the end, or added the total assets to the top (which does the same). Tobin\'s Q is just the firm value divided by the total assets; the assets belong only in the bottom.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-price-not-equity', step: 'D3', wrong: `=(${P}+${Db})/${A}`,
        why: 'You added the price of ONE share to the debt instead of the market value of all the equity. Use the market value of equity from the first answer.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-market-to-book', step: 'D3', wrong: `=D1/(${A}-${Db})`,
        why: 'You divided the market value of equity by the book equity (total assets minus debt). That is the market-to-book ratio, which looks only at the owners. Tobin\'s Q looks at the whole firm: equity plus debt, divided by total assets.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-rounded-equity', step: 'D3', wrong: `=(ROUND(D1,-3)+${Db})/${A}`,
        why: 'You rounded the market value of equity to whole thousands before using it. Rounding in the middle of a calculation changes the answer; keep the full number and only round what you show.',
        fix: 'Use the market value of equity cell as it is: (market value of equity + debt) / total assets.' },
      // D3 Q
      { id: 'q-over-book-equity', step: 'D3', wrong: `=D2/(${A}-${Db})`,
        why: 'You divided by the book equity (total assets minus debt). Tobin\'s Q divides by what it would cost to replace ALL the assets, estimated by the total assets.',
        fix: 'Divide the value of the whole firm by the total assets.' },
      { id: 'q-assets-plus-debt', step: 'D3', wrong: `=D2/(${A}+${Db})`,
        why: 'You added the debt to the total assets in the bottom of the ratio. The debt belongs in the top (the firm value); the bottom is only the total assets.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-over-debt', step: 'D3', wrong: `=D2/${Db}`,
        why: 'You divided by the debt instead of the total assets. Tobin\'s Q compares the firm\'s market value with the cost of its assets.',
        fix: 'Divide the value of the whole firm by the total assets.' },
      { id: 'q-inverted', step: 'D3', wrong: `=${A}/D2`,
        why: 'You turned the ratio upside down. Tobin\'s Q is market value divided by the cost of the assets, not the other way round.',
        fix: 'Tobin\'s Q = value of the whole firm / total assets.' },
      { id: 'q-times-100', step: 'D3', wrong: `=D2/${A}*100`,
        why: 'You multiplied by 100. Tobin\'s Q is a plain ratio (how many times the assets the firm is worth), not a percent.',
        fix: 'Leave out the ×100.' },
      { id: 'q-minus-1', step: 'D3', wrong: `=D2/${A}-1`,
        why: 'You subtracted 1. Tobin\'s Q is the ratio itself, firm value over assets, with nothing taken off.',
        fix: 'Tobin\'s Q = value of the whole firm / total assets.' },
      { id: 'q-difference', step: 'D3', wrong: `=D2-${A}`,
        why: 'You subtracted the assets instead of dividing by them. Tobin\'s Q is a ratio, so it must be a division.',
        fix: 'Tobin\'s Q = value of the whole firm / total assets.' },
      { id: 'q-brackets', step: 'D3', wrong: `=D1+${Db}/${A}`,
        why: 'Brackets are missing: without them only the debt is divided by the total assets. The whole firm value (equity plus debt) must be divided.',
        fix: 'Write =(market value of equity + debt)/total assets, with the bracket.' },
      { id: 'q-add-debt-after', step: 'D3', wrong: `=D1/${A}+${Db}`,
        why: 'You divided first and added the debt after the division. The debt must be added to the equity before you divide.',
        fix: 'Write =(market value of equity + debt)/total assets, with the bracket.' },
      { id: 'q-debt-to-equity', step: 'D3', wrong: `=${Db}/D1`,
        why: 'You worked out debt divided by the market value of equity, which is a debt-to-equity ratio, not Tobin\'s Q.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
      { id: 'q-swap-assets-debt', step: 'D3', wrong: `=(D1+${A})/${Db}`,
        why: 'You swapped the total assets and the debt. The debt is added to the equity on top; the total assets go in the bottom.',
        fix: 'Tobin\'s Q = (market value of equity + debt) / total assets.' },
    ];
  },
  // </lib tobin>
  // <lib two-year>
'two-year': function lib(ex, d, ref) {
    const ca1 = d.at(/^Current assets/, 'B'), ca2 = d.at(/^Current assets/, 'C');
    const cl1 = d.at(/^Current liabilities/, 'B'), cl2 = d.at(/^Current liabilities/, 'C');
    const nfa1 = d.at(/^Net fixed assets/, 'B'), nfa2 = d.at(/^Net fixed assets/, 'C');
    const ltd1 = d.at(/^Long-term debt/, 'B'), ltd2 = d.at(/^Long-term debt/, 'C');
    const dep = d.at(/^Depreciation/), int = d.at(/^Interest paid/), newl = d.at(/^New long-term loans/);
    return [
      // D1 equity
      { id: 'eq-total-assets', step: 'D1', wrong: `=${ca2}+${nfa2}`,
        why: 'You took the total assets as the owners\' equity. The owners only have what is left after everything the firm owes is paid: the current liabilities and the long-term debt.',
        fix: 'Equity = current assets + net fixed assets − current liabilities − long-term debt (all year 2).' },
      { id: 'eq-no-ltd', step: 'D1', wrong: `=${ca2}+${nfa2}-${cl2}`,
        why: 'You forgot to take off the long-term debt. Equity is assets minus ALL debts, short and long.',
        fix: 'Equity = current assets + net fixed assets − current liabilities − long-term debt.' },
      { id: 'eq-no-cl', step: 'D1', wrong: `=${ca2}+${nfa2}-${ltd2}`,
        why: 'You forgot to take off the current liabilities. They are debts too, so they lower what the owners have.',
        fix: 'Equity = current assets + net fixed assets − current liabilities − long-term debt.' },
      { id: 'eq-minus-dep', step: 'D1', wrong: `=${ca2}+${nfa2}-${cl2}-${ltd2}-${dep}`,
        why: 'You also took depreciation off. Depreciation is already inside the net fixed assets on the balance sheet, and it is not a debt.',
        fix: 'Equity = current assets + net fixed assets − current liabilities − long-term debt.' },
      { id: 'eq-year1-ca', step: 'D1', wrong: `=${ca1}+${nfa2}-${cl2}-${ltd2}`,
        why: 'You took the current assets from year 1. The equity at the end of year 2 uses only year-2 numbers.',
        fix: 'Use the year-2 column for every item.' },
      { id: 'eq-year1-ca-no-ltd', step: 'D1', wrong: `=${ca1}+${nfa2}-${cl2}`,
        why: 'Two slips: you took the current assets from year 1 instead of year 2, and you forgot to take off the long-term debt. Equity at the end of year 2 is year-2 assets minus all year-2 debts.',
        fix: 'Equity = year-2 current assets + net fixed assets − current liabilities − long-term debt.' },
      { id: 'eq-brackets', step: 'D1', wrong: `=${ca2}+${nfa2}-(${cl2}-${ltd2})`,
        why: 'A minus in front of a bracket flips the signs inside it, so the long-term debt was added instead of taken off.',
        fix: 'Write − current liabilities − long-term debt without a bracket, or −(current liabilities + long-term debt).' },
      // D4 change in NWC
      { id: 'dnwc-reversed', step: 'D4', wrong: '=D2-D3',
        why: 'You took year 1 minus year 2. A change is always the new value minus the old value.',
        fix: 'Change in NWC = NWC year 2 − NWC year 1.' },
      { id: 'dnwc-ca-only', step: 'D4', wrong: `=${ca2}-${ca1}`,
        why: 'Your change moves only with the current assets: you left out the current liabilities, or used the year-2 current liabilities for both years so they cancelled out. Net working capital is current assets minus current liabilities, each from its own year.',
        fix: 'Change in NWC = (CA − CL) year 2 − (CA − CL) year 1.' },
      { id: 'dnwc-cl-only', step: 'D4', wrong: `=${cl2}-${cl1}`,
        why: 'You used only the current liabilities. Net working capital is current assets minus current liabilities, so both change.',
        fix: 'Change in NWC = (CA − CL) year 2 − (CA − CL) year 1.' },
      { id: 'dnwc-level', step: 'D4', wrong: '=D3',
        why: 'You gave the net working capital of year 2, not the CHANGE. The question asks how much it grew from year 1 to year 2.',
        fix: 'Change in NWC = NWC year 2 − NWC year 1.' },
      { id: 'dnwc-brackets', step: 'D4', wrong: `=D3-${ca1}-${cl1}`,
        why: 'Brackets are missing around year-1 NWC, so the year-1 current liabilities were subtracted instead of added back.',
        fix: 'Write =(CA2 − CL2) − (CA1 − CL1), with both brackets.' },
      { id: 'ncs-no-dep', step: 'D5', wrong: `=${nfa2}-${nfa1}`,
        why: 'You did not add depreciation back. Depreciation lowered the net fixed assets without any money being spent, so the real spending on new assets is the change plus depreciation.',
        fix: 'Net capital spending = net fixed assets year 2 − year 1 + depreciation.' },
      { id: 'ncs-level', step: 'D5', wrong: `=${nfa2}`,
        why: 'You used the whole year-2 net fixed assets. Net capital spending is what was spent during the year: the change in net fixed assets plus depreciation.',
        fix: 'Net capital spending = net fixed assets year 2 − year 1 + depreciation.' },
      { id: 'ncs-dep-only', step: 'D5', wrong: `=${dep}`,
        why: 'You used only the depreciation. The change in net fixed assets from year 1 to year 2 must be added to it.',
        fix: 'Net capital spending = net fixed assets year 2 − year 1 + depreciation.' },
      { id: 'ncs-dep-twice', step: 'D5', wrong: `=${nfa2}-${nfa1}+2*${dep}`,
        why: 'You added depreciation twice. Add it back once.',
        fix: 'Net capital spending = net fixed assets year 2 − year 1 + depreciation.' },
      { id: 'ncs-minus-dep', step: 'D5', wrong: `=${nfa2}-(${nfa1}+${dep})`,
        why: 'Depreciation ended up inside the bracket with the year-1 assets, so it was subtracted instead of added. Depreciation lowered the assets without spending, so it must be added back.',
        fix: 'Write =year-2 net fixed assets − year-1 net fixed assets + depreciation, with depreciation outside any bracket.' },
      // D7 debt retired
      { id: 'ret-new-loans', step: 'D7', wrong: `=${newl}`,
        why: 'You used the new loans as the debt repaid. The repayment is the new loans minus how much the debt grew over the year.',
        fix: 'Debt repaid = new loans − (long-term debt year 2 − year 1).' },
      { id: 'ret-net-borrowing', step: 'D7', wrong: '=D6',
        why: 'You used the change in long-term debt as the repayment. That change is NEW loans minus repayments; to find the repayment, take it from the new loans.',
        fix: 'Debt repaid = new loans − (long-term debt year 2 − year 1).' },
      { id: 'ret-interest', step: 'D7', wrong: `=${int}`,
        why: 'You used the interest as the debt repaid. Interest is the price of the loan, not a repayment of it.',
        fix: 'Debt repaid = new loans − (long-term debt year 2 − year 1).' },
      { id: 'ret-reversed', step: 'D7', wrong: `=D6-${newl}`,
        why: 'You subtracted the wrong way round, so the repayment has the wrong sign.',
        fix: 'Debt repaid = new loans − (long-term debt year 2 − year 1).' },
      { id: 'ret-plus-net', step: 'D7', wrong: `=${newl}+D6`,
        why: 'You added the change in debt to the new loans. If the debt grew, part of the new loans stayed as debt and was NOT repaid, so the change must be subtracted.',
        fix: 'Debt repaid = new loans − (long-term debt year 2 − year 1).' },
      { id: 'ret-no-brackets', step: 'D7', wrong: `=${newl}-${ltd2}-${ltd1}`,
        why: 'Brackets are missing around the change in debt, so both debt balances were subtracted instead of their difference.',
        fix: 'Write =new loans − (debt year 2 − debt year 1), with the bracket.' },
      { id: 'ret-minus-interest', step: 'D7', wrong: `=${newl}-D6-${int}`,
        why: 'You also took the interest off. Interest is not part of the loan amounts, so it does not change how much debt was repaid.',
        fix: 'Debt repaid = new loans − (long-term debt year 2 − year 1).' },
      // D8 cash flow to creditors
      { id: 'cfc-interest-only', step: 'D8', wrong: `=${int}`,
        why: 'You used only the interest. Cash flow to creditors is interest minus the net new borrowing: new money the lenders gave the firm flows the other way.',
        fix: 'Cash flow to creditors = interest − (long-term debt year 2 − year 1).' },
      { id: 'cfc-plus-net', step: 'D8', wrong: `=${int}+D6`,
        why: 'You added the net new borrowing. When the firm borrows more, money flows FROM the lenders to the firm, so it lowers the cash flow to creditors.',
        fix: 'Cash flow to creditors = interest − net new borrowing.' },
      { id: 'cfc-minus-repaid', step: 'D8', wrong: `=${int}-D7`,
        why: 'You subtracted the debt repaid. Repayments are paid TO the lenders; the right step is to take off the net new borrowing (the change in long-term debt).',
        fix: 'Cash flow to creditors = interest − (long-term debt year 2 − year 1).' },
      { id: 'cfc-minus-newl-again', step: 'D8', wrong: `=${int}-D6-${newl}`,
        why: 'You took the new loans off again after the net new borrowing. The new loans are already inside the change in debt.',
        fix: 'Cash flow to creditors = interest − (long-term debt year 2 − year 1).' },
      { id: 'cfc-plus-newl', step: 'D8', wrong: `=${int}-D6+${newl}`,
        why: 'The new loans are not taken off: your number is the interest plus all the debt that was repaid. New loans are cash that the lenders GIVE to the firm, so they make the cash flow to the lenders smaller.',
        fix: 'Cash flow to creditors = interest paid + debt repaid − new loans.' },
      { id: 'cfc-no-brackets', step: 'D8', wrong: `=${int}-${ltd2}-${ltd1}`,
        why: 'Brackets are missing around the change in debt, so both debt balances were subtracted instead of their difference.',
        fix: 'Write =interest − (debt year 2 − debt year 1), with the bracket.' },
    ];
  },
  // </lib two-year>
  // <lib ratios>
'ratios': function lib(ex, d, ref) {
    const sales = d.at(/^Sales$/), cogs = d.at(/^COGS$/), ebit = d.at(/^EBIT$/), int = d.at(/^Interest$/), ni = d.at(/^Net income$/);
    const ta = d.at(/^Total assets$/), ca = d.at(/^Current assets$/), inv = d.at(/^Inventory$/), rec = d.at(/^Receivables$/);
    const cash = d.at(/^Cash$/), cl = d.at(/^Current liabilities$/), te = d.at(/^Total equity$/);
    const pctx = 'Leave out the ×100: the answer cell is a plain number (format it as % if you like).';
    const M = {
      'Current ratio': [
        ['quick-not-current', `=(${ca}-${inv})/${cl}`, 'You took inventory out. That is the quick ratio; the current ratio uses ALL current assets.', 'Current ratio = current assets / current liabilities.'],
        ['inverted', `=${cl}/${ca}`, 'You turned the ratio upside down. The current ratio is current assets divided by current liabilities.', 'Current ratio = current assets / current liabilities.'],
        ['difference', `=${ca}-${cl}`, 'You subtracted instead of dividing. Current assets minus current liabilities is net working capital in money, not a ratio.', 'Current ratio = current assets / current liabilities.'],
        ['over-ta', `=${ca}/${ta}`, 'You divided by total assets. The current ratio compares current assets with the debts due soon: the current liabilities.', 'Current ratio = current assets / current liabilities.'],
      ],
      'Quick ratio': [
        ['current-ratio', `=${ca}/${cl}`, 'You used the current ratio and did not take inventory out. The quick ratio leaves out inventory because it is the hardest current asset to turn into cash fast.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
        ['cash-rec', `=(${cash}+${rec})/${cl}`, 'You added only cash and receivables. The quick ratio takes ALL current assets except inventory, so other current assets count too.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
        ['cash-ratio', `=${cash}/${cl}`, 'You used only cash. That is the cash ratio; the quick ratio uses all current assets except inventory.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
        ['no-divide', `=${ca}-${inv}`, 'You did not divide by the current liabilities, so the answer is an amount of money, not a ratio.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
        ['over-ta', `=(${ca}-${inv})/${ta}`, 'You divided by total assets. The quick ratio compares quick assets with the debts due soon: the current liabilities.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
        ['minus-rec', `=(${ca}-${rec})/${cl}`, 'You took out the receivables instead of the inventory. Receivables are money customers will pay soon, so they stay in; inventory is what comes out.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
        ['brackets', `=${ca}-${inv}/${cl}`, 'The bracket is in the wrong place: only the inventory was divided by the current liabilities. The whole (current assets − inventory) must be divided.', 'Write =(current assets − inventory)/current liabilities, with the bracket around the subtraction.'],
        ['inv-twice', `=(${ca}-2*${inv})/${cl}`, 'You took the inventory out twice. Subtract it once.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
        ['minus-rec-too', `=(${ca}-${inv}-${rec})/${cl}`, 'You also took out the receivables. Only inventory is left out of the quick ratio; receivables count as quick assets.', 'Quick ratio = (current assets − inventory) / current liabilities.'],
      ],
      'Cash ratio': [
        ['quick', `=(${ca}-${inv})/${cl}`, 'You used the quick ratio. The cash ratio counts only the cash.', 'Cash ratio = cash / current liabilities.'],
        ['current', `=${ca}/${cl}`, 'You used all current assets. The cash ratio counts only the cash.', 'Cash ratio = cash / current liabilities.'],
        ['inverted', `=${cl}/${cash}`, 'You turned the ratio upside down. Cash goes on top.', 'Cash ratio = cash / current liabilities.'],
        ['over-ta', `=${cash}/${ta}`, 'You divided by total assets. The cash ratio compares cash with the debts due soon: the current liabilities.', 'Cash ratio = cash / current liabilities.'],
        ['cash-rec', `=(${cash}+${rec})/${cl}`, 'You added the receivables. The cash ratio counts only the cash itself.', 'Cash ratio = cash / current liabilities.'],
      ],
      'Total asset turnover': [
        ['inverted', `=${ta}/${sales}`, 'You turned the ratio upside down. Turnover is sales divided by total assets.', 'Total asset turnover = sales / total assets.'],
        ['ni', `=${ni}/${ta}`, 'You used net income. That is the return on assets; turnover uses sales.', 'Total asset turnover = sales / total assets.'],
        ['over-te', `=${sales}/${te}`, 'You divided by equity. Asset turnover divides by total assets.', 'Total asset turnover = sales / total assets.'],
        ['over-ca', `=${sales}/${ca}`, 'You divided by current assets only. Asset turnover uses TOTAL assets.', 'Total asset turnover = sales / total assets.'],
      ],
      'Inventory turnover': [
        ['sales', `=${sales}/${inv}`, 'You used sales on top. Inventory is valued at cost, so it is compared with the cost of goods sold (COGS).', 'Inventory turnover = COGS / inventory.'],
        ['inverted', `=${inv}/${cogs}`, 'You turned the ratio upside down. Inventory turnover is COGS divided by inventory.', 'Inventory turnover = COGS / inventory.'],
        ['days', `=365/(${cogs}/${inv})`, 'You worked out the days\' sales in inventory. The question asks for the turnover: how many times per year the inventory is sold, COGS divided by inventory.', 'Inventory turnover = COGS / inventory.'],
        ['over-ca', `=${cogs}/${ca}`, 'You divided by all current assets. Inventory turnover divides by inventory only.', 'Inventory turnover = COGS / inventory.'],
      ],
      'Receivables turnover': [
        ['inverted', `=${rec}/${sales}`, 'You turned the ratio upside down. Receivables turnover is sales divided by receivables.', 'Receivables turnover = sales / receivables.'],
        ['cogs', `=${cogs}/${rec}`, 'You used COGS on top. Receivables come from sales, so they are compared with sales.', 'Receivables turnover = sales / receivables.'],
        ['days', `=365/(${sales}/${rec})`, 'You worked out the days\' sales in receivables. The question asks for the turnover: sales divided by receivables.', 'Receivables turnover = sales / receivables.'],
      ],
      'Total debt ratio': [
        ['equity-ratio', `=${te}/${ta}`, 'You divided the equity by total assets. That is the share paid for by the owners; the debt ratio is the share paid for by lenders, so use total debt (total assets − equity) on top.', 'Total debt ratio = (total assets − equity) / total assets.'],
        ['debt-equity', `=(${ta}-${te})/${te}`, 'You divided by equity. That is the debt-equity ratio; the total debt ratio divides by total assets.', 'Total debt ratio = (total assets − equity) / total assets.'],
        ['cl-only', `=${cl}/${ta}`, 'You used only the current liabilities as debt and forgot the long-term debt. Total debt is everything that is not equity: total assets − equity.', 'Total debt ratio = (total assets − equity) / total assets.'],
        ['over-cl', `=(${ta}-${te})/${cl}`, 'You divided by current liabilities. The total debt ratio divides total debt by total assets.', 'Total debt ratio = (total assets − equity) / total assets.'],
        ['no-divide', `=${ta}-${te}`, 'You worked out the total debt but did not divide it by total assets, so the answer is an amount of money, not a ratio.', 'Total debt ratio = (total assets − equity) / total assets.'],
        ['cl-twice', `=(${ta}-${te}+${cl})/${ta}`, 'You added the current liabilities on top of total assets − equity. Total assets − equity already includes the current liabilities, so they were counted twice.', 'Total debt ratio = (total assets − equity) / total assets.'],
        ['reversed', `=(${te}-${ta})/${ta}`, 'You subtracted the wrong way round (equity − total assets), so the ratio is negative.', 'Total debt ratio = (total assets − equity) / total assets.'],
        ['ca-minus-te', `=(${ca}-${te})/${ta}`, 'You took current assets minus equity as the debt. Total debt is TOTAL assets minus equity.', 'Total debt ratio = (total assets − equity) / total assets.'],
      ],
      'Debt-equity ratio': [
        ['debt-ratio', `=(${ta}-${te})/${ta}`, 'You divided by total assets. That is the total debt ratio; the debt-equity ratio divides total debt by equity.', 'Debt-equity ratio = (total assets − equity) / equity.'],
        ['equity-multiplier', `=${ta}/${te}`, 'You divided total assets by equity. That is the equity multiplier; on top you need only the debt (total assets − equity).', 'Debt-equity ratio = (total assets − equity) / equity.'],
        ['cl-only', `=${cl}/${te}`, 'You used only current liabilities as debt and forgot the long-term debt. Total debt = total assets − equity.', 'Debt-equity ratio = (total assets − equity) / equity.'],
        ['inverted', `=${te}/(${ta}-${te})`, 'You turned the ratio upside down. Debt goes on top, equity at the bottom.', 'Debt-equity ratio = (total assets − equity) / equity.'],
        ['no-divide', `=${ta}-${te}`, 'You worked out the total debt but did not divide it by equity.', 'Debt-equity ratio = (total assets − equity) / equity.'],
        ['brackets', `=${ta}-${te}/${te}`, 'Brackets are missing: only the equity was divided by itself. The whole (total assets − equity) must be divided by equity.', 'Write =(total assets − equity)/equity, with the bracket.'],
      ],
      'Equity multiplier': [
        ['inverted', `=${te}/${ta}`, 'You turned the ratio upside down. The equity multiplier is total assets divided by equity.', 'Equity multiplier = total assets / equity.'],
        ['debt-equity', `=(${ta}-${te})/${te}`, 'You used the debt-equity ratio. The equity multiplier divides TOTAL assets by equity (it is 1 + the debt-equity ratio).', 'Equity multiplier = total assets / equity.'],
      ],
      'Times interest earned': [
        ['over-ni', `=${ebit}/${ni}`, 'You divided EBIT by net income. Times interest earned shows how many times the operating profit covers the INTEREST, so divide by interest.', 'Times interest earned = EBIT / interest.'],
        ['plus-int', `=(${ebit}+${int})/${int}`, 'You added the interest to EBIT. EBIT is already the profit BEFORE interest, so nothing needs to be added back.', 'Times interest earned = EBIT / interest.'],
        ['cogs', `=${cogs}/${int}`, 'You used COGS on top. COGS is a cost, not a profit; the interest is paid out of EBIT, the operating profit.', 'Times interest earned = EBIT / interest.'],
        ['ni', `=${ni}/${int}`, 'You used net income on top. Interest has already been paid out of net income; the coverage uses EBIT, the profit before interest.', 'Times interest earned = EBIT / interest.'],
        ['minus-1', `=${ebit}/${int}-1`, 'You subtracted 1. Times interest earned is simply EBIT divided by interest.', 'Times interest earned = EBIT / interest.'],
        ['times-100', `=${ebit}/${int}*100`, 'You multiplied by 100. Times interest earned is a number of times, not a percent.', 'Times interest earned = EBIT / interest.'],
        ['inverted', `=${int}/${ebit}`, 'You turned the ratio upside down. EBIT goes on top, interest at the bottom.', 'Times interest earned = EBIT / interest.'],
        ['sales', `=${sales}/${int}`, 'You used sales on top. The interest is paid out of profit, so use EBIT, the operating profit.', 'Times interest earned = EBIT / interest.'],
      ],
      'Profit margin': [
        ['ebit', `=${ebit}/${sales}`, 'You used EBIT. The profit margin uses net income, the profit after interest and tax.', 'Profit margin = net income / sales.'],
        ['inverted', `=${sales}/${ni}`, 'You turned the ratio upside down. Net income goes on top, sales at the bottom.', 'Profit margin = net income / sales.'],
        ['gross', `=(${sales}-${cogs})/${sales}`, 'You worked out the gross margin (sales minus COGS). The profit margin uses net income, after all costs, interest and tax.', 'Profit margin = net income / sales.'],
        ['over-ta', `=${ni}/${ta}`, 'You divided by total assets. That is the return on assets; the profit margin divides by sales.', 'Profit margin = net income / sales.'],
        ['times-100', `=${ni}/${sales}*100`, 'You multiplied by 100. ' + pctx, 'Profit margin = net income / sales.'],
      ],
      'Return on assets (ROA)': [
        ['roe', `=${ni}/${te}`, 'You divided by equity. That is the return on equity; ROA divides by TOTAL assets.', 'ROA = net income / total assets.'],
        ['ebit', `=${ebit}/${ta}`, 'You used EBIT. ROA here uses net income, the profit after interest and tax.', 'ROA = net income / total assets.'],
        ['turnover', `=${sales}/${ta}`, 'You used sales. That is the asset turnover; ROA uses net income on top.', 'ROA = net income / total assets.'],
        ['over-ca', `=${ni}/${ca}`, 'You divided by current assets only. ROA divides by TOTAL assets.', 'ROA = net income / total assets.'],
        ['over-debt', `=${ni}/(${ta}-${te})`, 'You divided by total debt (total assets − equity). ROA divides by total assets.', 'ROA = net income / total assets.'],
        ['plus-int', `=(${ni}+${int})/${ta}`, 'You added the interest back to net income. ROA uses net income as it is.', 'ROA = net income / total assets.'],
        ['equity-as-ta-minus-cl', `=${ni}/(${ta}-${cl})`, 'You divided by total assets minus current liabilities, as if that were the equity or some other base. ROA always divides net income by TOTAL assets.', 'ROA = net income / total assets.'],
        ['times-100', `=${ni}/${ta}*100`, 'You multiplied by 100. ' + pctx, 'ROA = net income / total assets.'],
      ],
      'Return on equity (ROE)': [
        ['roa', `=${ni}/${ta}`, 'You divided by total assets. That is ROA; ROE divides by equity.', 'ROE = net income / total equity.'],
        ['ebit', `=${ebit}/${te}`, 'You used EBIT. ROE uses net income, what is left for the owners.', 'ROE = net income / total equity.'],
        ['over-debt', `=${ni}/(${ta}-${te})`, 'You divided by total debt. ROE divides by equity.', 'ROE = net income / total equity.'],
        ['times-100', `=${ni}/${te}*100`, 'You multiplied by 100. ' + pctx, 'ROE = net income / total equity.'],
      ],
    };
    const L = [];
    ex.answers.forEach((a, i) => {
      const key = a.label.replace(/ \((times|%)\)$/, ''), addr = 'D' + (i + 1), slug = key.toLowerCase().replace(/[^a-z]+/g, '-').replace(/-$/, '');
      for (const [id, wrong, why, fix] of (M[key] || []))
        L.push({ id: slug + '-' + id, step: addr, wrong, why, fix });
    });
    return L;
  },
  // </lib ratios>
};
// Mistakes that always give the same number share one text, so that it is true for each of them.
const SAME = {
 "dupont": {
  "turnover-added": [
   "Your formula also holds the sales. ROE already includes all the Du Pont parts, so net income needs only the ROE and the equity.",
   "Net income = return on equity × equity."
  ],
  "income-roa-sales": [
   "Your formula also holds the sales. ROE already includes all the Du Pont parts, so net income needs only the ROE and the equity.",
   "Net income = return on equity × equity."
  ],
  "roe-times-assets": [
   "Your number is the return on equity times ALL the assets. The owners earn this return only on their own money, the equity. A part of the assets is paid with debt.",
   "Net income = return on equity × equity. The equity is total assets divided by the equity multiplier."
  ],
  "times-multiplier-again": [
   "Your number is the return on equity times ALL the assets. The owners earn this return only on their own money, the equity. A part of the assets is paid with debt.",
   "Net income = return on equity × equity. The equity is total assets divided by the equity multiplier."
  ],
  "roe-times-debt": [
   "You multiplied the return on equity by the total DEBT. The debt belongs to the lenders. The owners earn this return only on their own money, the equity.",
   "Net income = return on equity × equity."
  ],
  "income-on-debt-share": [
   "You multiplied the return on equity by the total DEBT. The debt belongs to the lenders. The owners earn this return only on their own money, the equity.",
   "Net income = return on equity × equity."
  ],
  "income-on-debt": [
   "You multiplied the return on equity by the total DEBT. The debt belongs to the lenders. The owners earn this return only on their own money, the equity.",
   "Net income = return on equity × equity."
  ]
 },
 "solve-t": {
  "goal-over-interest": [
   "You divided by the return itself. The years stand in a power, so only logs can bring them out.",
   "Use LN(amount wanted / amount today) / LN(1 + return)."
  ],
  "growth-over-growth": [
   "You divided by the return itself. The years stand in a power, so only logs can bring them out.",
   "Use LN(amount wanted / amount today) / LN(1 + return)."
  ],
  "one-year-of-growth-removed": [
   "Your answer is exactly one year too few, because one year of growth is already taken out of it. The amount today must go into the log as it is, not grown by (1 + return), and no year may be taken off afterwards.",
   "Take the log of amount wanted / amount today, and divide it by the log of (1 + return). Add nothing more to it."
  ],
  "minus-one-year": [
   "Your answer is exactly one year too few, because one year of growth is already taken out of it. The amount today must go into the log as it is, not grown by (1 + return), and no year may be taken off afterwards.",
   "Take the log of amount wanted / amount today, and divide it by the log of (1 + return). Add nothing more to it."
  ],
  "monthly-then-years": [
   "You let the money grow with interest every month. The return in the question is earned once a year, so work with the yearly return as it is.",
   "Use LN(1 + return) with the return as it is."
  ],
  "effect-monthly": [
   "You let the money grow with interest every month. The return in the question is earned once a year, so work with the yearly return as it is.",
   "Use LN(1 + return) with the return as it is."
  ]
 },
 "ratios": {
  "times-interest-earned-minus-1": [
   "Your ratio is too low by exactly 1, because the interest was taken off EBIT before dividing. The question is how many times EBIT can pay the interest, so the whole EBIT must stand on top.",
   "Times interest earned = EBIT / interest, with nothing taken off."
  ],
  "times-interest-earned-times--ebt": [
   "Your ratio is too low by exactly 1, because the interest was taken off EBIT before dividing. The question is how many times EBIT can pay the interest, so the whole EBIT must stand on top.",
   "Times interest earned = EBIT / interest, with nothing taken off."
  ]
 },
 "solve-r": {
  "simple-average": [
   "You took the total growth and shared it equally over the years. That is simple interest: it forgets that the return of one year earns a return in the next years too. So you need a root, not a division.",
   "Yearly return = (price received / price paid)^(1/years) − 1."
  ],
  "growth-shared": [
   "You took the total growth and shared it equally over the years. That is simple interest: it forgets that the return of one year earns a return in the next years too. So you need a root, not a division.",
   "Yearly return = (price received / price paid)^(1/years) − 1."
  ],
  "total-shared": [
   "You took the total growth and shared it equally over the years. That is simple interest: it forgets that the return of one year earns a return in the next years too. So you need a root, not a division.",
   "Yearly return = (price received / price paid)^(1/years) − 1."
  ]
 },
 "lump": {
  "pv-no-discount": [
   "Your result is still almost the full goal, so it is not really moved back to today. The money in the account earns interest every year, so much less is enough today. In the formula the power must stand on the whole bracket (1 + interest).",
   "Present value = amount needed later / (1 + yearly interest)^years."
  ],
  "pv-power-on-rate": [
   "Your result is still almost the full goal, so it is not really moved back to today. The money in the account earns interest every year, so much less is enough today. In the formula the power must stand on the whole bracket (1 + interest).",
   "Present value = amount needed later / (1 + yearly interest)^years."
  ]
 }
};

// More typical mistakes and other good layouts, added to the lists above (see all() at the end of this file).
// q(id, step, wrong or { cell: wrong, ... }, why, fix) = one mistake
const q = (id, step, w, why, fix) => (typeof w === 'string' ? { id, step, wrong: w, why, fix } : { id, step, over: w, why, fix });
const GONE = '=1.7390851332'; // a model cell that a layout does not have: a number that no sheet shows by chance
const MORE = {
  'cf-identity': (ex, d) => {
    const ocf = d.at(/Cash flow from operations/), capex = d.at(/fixed assets/), dnwc = d.at(/working capital/),
      int = d.at(/Interest paid/), div = d.at(/Dividends paid/), neq = d.at(/New shares/);
    const FA = 'Cash flow from assets = cash from operations − net spending on fixed assets − change in working capital.';
    const FB = 'Net new borrowing = interest paid − cash flow to creditors, where cash flow to creditors = cash flow from assets − cash flow to shareholders.';
    const wcWhy = 'The change in net working capital has the wrong sign: in your result it is added, but it must be taken off. A rise means that more cash is tied up in things like stock, so less cash is left.';
    return [
      q('cfa-add-wc', 'D1', `=${ocf}-${capex}+${dnwc}`, wcWhy, FA),
      q('cfa-skip-wc', 'D1', `=${ocf}-${capex}`, 'You left out the change in net working capital. When working capital rises, cash is tied up in things like stock, so it must be taken off too.', FA),
      q('cfa-ocf-only', 'D1', `=${ocf}`, 'You used the cash from operations as the cash flow from assets. The money invested in fixed assets and in working capital has not been taken off yet.', FA),
      q('cfa-both-plus', 'D1', `=${ocf}+${capex}+${dnwc}`, 'You added the two investments. Money put into fixed assets and working capital is cash that is used up, so both must be subtracted.', FA),
      q('cfa-minus-dividends', 'D1', `=${ocf}-${capex}-${dnwc}-${div}`, 'You also took the dividends off. Dividends are paid out of the cash flow from assets later: they are not used up by the assets.', FA),
      q('cfa-plus-interest', 'D1', `=${ocf}-${capex}-${dnwc}+${int}`, 'You added the interest. Interest is a payment to the lenders and plays no part in what the assets produce.', FA),
      q('cfa-payouts-sum', 'D1', `=${int}+${div}-${neq}`, 'You added up the interest and what went to the shareholders. That leaves out what the firm borrowed or repaid, so it is not the whole cash flow. Start from the cash from operations.', FA),
      q('cfa-investment-only', 'D1', `=${capex}+${dnwc}`, 'This is only the money that was invested. The cash flow from assets is what is left of the cash from operations after this investment.', FA),
      q('cfa-turned-round', 'D1', `=${capex}+${dnwc}-${ocf}`, 'You subtracted the wrong way round: the investments minus the cash from operations. Start from the cash that came in and take the investments off.', FA),
      q('cfs-turned-round', 'D2', `=${neq}-${div}`, 'The cash flow to shareholders has the wrong sign. Dividends are cash that goes TO the shareholders, so they count as plus, and new shares count as minus.', 'Cash flow to shareholders = dividends paid − new shares sold.'),
      q('cfs-plus-interest', 'D2', `=${div}-${neq}+${int}`, 'You put the interest into the cash flow to shareholders. Interest goes to the lenders, not to the shareholders.', 'Cash flow to shareholders = dividends paid − new shares sold.'),
      q('cfc-turned-round', 'D3', '=D2-D1', 'You subtracted the wrong way round: the shareholders\' cash minus the cash flow from assets. The creditors get what is left of the cash flow from assets after the shareholders.', 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.'),
      q('nnb-plus-creditors', 'D4', `=${int}+D3`, 'You added the cash flow to creditors to the interest. New borrowing brings cash back from the lenders, so cash flow to creditors = interest − new borrowing. That gives a minus, not a plus.', FB),
      q('nnb-no-interest', 'D4', '=-D3', 'You left the interest out of the last step. The lenders receive interest and give new loans, so the interest must be in the calculation.', FB),
      q('nnb-cfa-minus-int', 'D4', `=D1-${int}`, 'You took the interest off the cash flow from assets. The shareholders\' part is missing, and the last subtraction is turned round.', FB),
      q('nnb-plus-cfa', 'D4', `=${int}+D1`, 'You added the whole cash flow from assets to the interest. First take off the shareholders\' part. Then subtract what is left from the interest.', FB),
      q('nnb-from-ocf', 'D4', `=${int}-(${ocf}-D2)`, 'You used the cash from operations where the cash flow from assets belongs. The investment in fixed assets and working capital must be paid first, so less cash is left for the lenders.', FB),
      q('nnb-only-investment', 'D4', `=${capex}+${dnwc}-${ocf}`, 'You compared only the investments with the cash from operations. The firm also paid interest and dividends, and that money had to come from somewhere too.', FB),
      // the two investments added up first
      { alt: { E1: `=${capex}+${dnwc}`, D1: `=${ocf}-E1` },
        names: { E1: 'Total investment: net spending on fixed assets plus the change in net working capital' },
        lib: [
          q('inv-minus-wc', 'E1', `=${capex}-${dnwc}`, 'In the total investment you subtracted the change in net working capital. A rise in working capital uses cash, just like buying fixed assets, so the two must be added.', 'Total investment = net spending on fixed assets + change in working capital.'),
          q('inv-turned', 'E1', `=${dnwc}-${capex}`, 'You subtracted the spending on fixed assets from the change in working capital. Both use cash, so they must be added.', 'Total investment = net spending on fixed assets + change in working capital.'),
        ] },
      // a list with plus and minus signs that is added up
      { alt: { E2: `=-${capex}`, E3: `=-${dnwc}`, D1: `=${ocf}+E2+E3` },
        names: { E2: 'Spending on fixed assets as cash going out: a minus number', E3: 'Change in net working capital as cash tied up: the change with a minus in front' },
        lib: [
          q('list-wc-plus', 'E3', `=${dnwc}`, 'In your list the change in net working capital is a plus number. A rise in working capital ties up cash, so it must stand in the list with a minus in front.', 'Put a minus in front of the change in net working capital.'),
          q('list-capex-plus', 'E2', `=${capex}`, 'In your list the spending on fixed assets is a plus number. This money goes out of the firm, so it must stand in the list with a minus in front.', 'Put a minus in front of the spending on fixed assets.'),
        ] },
      // all payments first, then the cash from assets taken off
      { alt: { E4: `=${int}+D2`, D4: '=E4-D1' },
        names: { E4: 'Cash needed for lenders and owners: interest paid plus cash flow to shareholders', D4: 'Net new borrowing: the cash needed for lenders and owners minus the cash flow from assets' },
        lib: [
          q('stopped-at-creditors', 'D4', '=D1-D2', 'You stopped one step too early. This is the cash flow to creditors: what is left of the cash flow from assets after the shareholders. The question asks for the net new borrowing, and for that the interest is still missing.', 'Net new borrowing = interest paid − cash flow to creditors.'),
          q('needs-minus', 'E4', `=${int}-D2`, 'You subtracted the shareholders\' cash from the interest. Both are payments that need cash, so they must be added.', 'Add the interest and the cash flow to shareholders, then subtract the cash flow from assets.'),
          q('gap-turned', 'D4', '=D1-E4', 'The sign is wrong: you took the payments off the cash flow from assets. That shows the cash left over. The new borrowing is the cash that is missing, so it is the other way round.', 'Net new borrowing = interest + cash flow to shareholders − cash flow from assets.'),
        ] },
    ];
  },
  'dupont': (ex, d) => {
    if (!d.has(/Debt per krone/)) {
      const NI = d.at(/Net income/), S = d.at(/Sales/), TA = d.at(/Total assets/), TE = d.at(/Total equity/);
      const F1 = 'Profit margin = net income / sales.', F2 = 'Total asset turnover = sales / total assets.', F3 = 'Equity multiplier = total assets / total equity.', F4 = 'ROE = profit margin × asset turnover × equity multiplier.';
      return [
        q('margin-inverted', 'D1', `=${S}/${NI}`, 'You turned the fraction upside down. The profit margin says how much profit is left from each krone of sales, so net income goes on top.', F1),
        q('margin-over-assets', 'D1', `=${NI}/${TA}`, 'You divided by total assets. That is the return on assets. The profit margin compares the profit with the sales.', F1),
        q('margin-times-100', 'D1', `=${NI}/${S}*100`, 'You multiplied by 100. The cell should hold the plain fraction, and the % format shows it as a percent.', 'Leave out the *100.'),
        q('turnover-inverted', 'D2', `=${TA}/${S}`, 'You turned the fraction upside down. Turnover says how many kroner of sales each krone of assets brings, so sales go on top.', F2),
        q('turnover-equity', 'D2', `=${S}/${TE}`, 'You divided by equity. Asset turnover compares sales with all the assets.', F2),
        q('turnover-income', 'D2', `=${NI}/${TA}`, 'You used net income on top. That is the return on assets. Turnover uses sales.', F2),
        q('multiplier-inverted', 'D3', `=${TE}/${TA}`, 'You turned the fraction upside down. The equity multiplier says how many kroner of assets there are for each krone of equity.', F3),
        q('multiplier-debt', 'D3', `=(${TA}-${TE})/${TE}`, 'You divided the debt by the equity. That is the debt-equity ratio. The multiplier uses ALL assets on top, so it is 1 higher.', F3),
        q('multiplier-over-debt', 'D3', `=${TA}/(${TA}-${TE})`, 'You divided by the debt (assets minus equity). The multiplier divides by the equity itself.', F3),
        q('roe-sum', 'D4', '=D1+D2+D3', 'You added the three parts. In the Du Pont formula they are multiplied, because sales and total assets then cancel out.', F4),
        q('roe-no-multiplier', 'D4', '=D1*D2', 'You left out the equity multiplier. Margin times turnover is only the return on assets.', F4),
        q('roe-no-turnover', 'D4', '=D1*D3', 'You left out the asset turnover. All three parts are needed.', F4),
        q('roe-no-margin', 'D4', '=D2*D3', 'You left out the profit margin, so the profit is not in your result at all.', F4),
        q('roe-divided', 'D4', '=D1*D2/D3', 'You divided by the equity multiplier. It must be multiplied: the more assets per krone of equity, the higher the return for the owners.', F4),
      ];
    }
    const S = d.at(/Sales/), TA = d.at(/Total assets/), DE = d.at(/Debt per krone/), ROE = d.at(/Return on equity/);
    const F1 = 'Equity multiplier = 1 + debt per krone of equity.', F2 = 'Total equity = total assets / equity multiplier.', F3 = 'Net income = return on equity × total equity.';
    return [
      q('assets-over-debt', 'D1', `=(1+${DE})/${DE}`, 'Your number is total assets divided by the DEBT. The equity multiplier is total assets divided by the EQUITY. For each krone of equity there is 1 krone of equity plus the debt in assets.', F1),
      q('one-over-debt', 'D1', `=1/${DE}`, 'You divided 1 by the debt per krone of equity. That is equity divided by debt. The multiplier is all assets per krone of equity.', F1),
      q('debt-as-asset-share', 'D1', `=1/(1-${DE})`, 'You treated the debt number as a share of total assets. It is the debt for each krone of EQUITY, so it is added to 1, not taken off.', F1),
      q('assets-over-debt-ratio', 'D1', `=${TA}/${DE}`, 'You divided total assets by the debt per krone of equity. The multiplier does not need the total assets: the debt per krone of equity is enough.', F1),
      q('assets-over-roe', 'D3', '=D2/' + ROE, 'You divided the equity by the return on equity. The return is a share of the equity, so you multiply.', F3),
      q('income-debt-ratio', 'D3', `=${ROE}*${TA}/${DE}`, 'You divided total assets by the debt per krone of equity to get the equity. The assets per krone of equity are 1 plus the debt, so the 1 is missing.', F3),
      q('income-times-debt-ratio', 'D3', `=${ROE}*${TA}*${DE}`, 'You multiplied total assets by the debt per krone of equity. That does not give the equity. Equity is total assets divided by the equity multiplier.', F3),
      q('income-roa-sales', 'D3', `=${ROE}/D1*${S}`, 'Return on equity divided by the multiplier is the return on total ASSETS, but you multiplied it by the sales. It must be multiplied by total assets.', F3),
      q('income-plus-equity', 'D3', `=D2*(1+${ROE})`, 'You added the equity itself to the profit. Net income is only the return on the equity.', F3),
      q('income-assets-minus-ratio', 'D3', `=${ROE}*(${TA}-${DE})`, 'You subtracted the debt per krone of equity from total assets. It is a ratio, not an amount in kroner, so this does not give the equity.', F3),
      q('income-turnover-only', 'D3', `=${ROE}*${S}/${TA}`, 'You multiplied two ratios, so your result is not an amount of money. Net income is the return on equity times the equity in kroner.', F3),
      // over the profit margin
      { alt: { E1: `=${S}/${TA}`, E2: `=${ROE}/(E1*D1)`, D3: `=E2*${S}` },
        names: { E1: 'Total asset turnover: sales divided by total assets', E2: 'Profit margin: return on equity divided by (asset turnover times equity multiplier)', D3: 'Net income: profit margin times sales' },
        lib: [
          q('turnover-upside-down', 'E1', `=${TA}/${S}`, 'The asset turnover is upside down. It says how many kroner of sales each krone of assets brings, so sales go on top and total assets below.', 'Total asset turnover = sales / total assets.'),
          q('turnover-on-equity', 'E1', `=${S}/D2`, 'You divided the sales by the equity. The asset turnover divides by total assets. The equity comes in through the multiplier.', 'Total asset turnover = sales / total assets.'),
          q('margin-no-multiplier', 'E2', `=${ROE}/E1`, 'You left the equity multiplier out when you worked back to the profit margin. ROE = margin × turnover × multiplier, so you must divide by both.', 'Profit margin = return on equity / (turnover × multiplier).'),
          q('margin-no-turnover', 'E2', `=${ROE}/D1`, 'You left the asset turnover out when you worked back to the profit margin. ROE divided by the multiplier is the return on assets, not the margin on sales.', 'Profit margin = return on equity / (turnover × multiplier).'),
          q('margin-multiplied', 'E2', `=${ROE}*E1*D1`, 'You multiplied by the turnover and the multiplier. They are already inside ROE, so you must divide by them to get the profit margin back.', 'Profit margin = return on equity / (turnover × multiplier).'),
          q('margin-brackets', 'E2', `=${ROE}/E1*D1`, 'You divided by the turnover but multiplied by the multiplier. The two must stand together in a bracket below the line.', 'Profit margin = return on equity / (turnover × multiplier).'),
          q('margin-times-turnover', 'E2', `=${ROE}*E1/D1`, 'You multiplied by the turnover. It is already inside ROE, so you must divide by it.', 'Profit margin = return on equity / (turnover × multiplier).'),
          q('margin-on-assets', 'D3', `=E2*${TA}`, 'You multiplied the profit margin by total assets. The margin is profit per krone of SALES.', 'Net income = profit margin × sales.'),
          q('margin-on-equity', 'D3', '=E2*D2', 'You multiplied the profit margin by the equity. The margin is profit per krone of SALES.', 'Net income = profit margin × sales.'),
        ] },
      // over the return on assets
      { alt: { E1: `=${ROE}/D1`, D3: `=E1*${TA}` },
        names: { E1: 'Return on assets: return on equity divided by the equity multiplier', D3: 'Net income: return on assets times total assets' },
        lib: [
          q('roa-multiplied', 'E1', `=${ROE}*D1`, 'You multiplied the return on equity by the multiplier. The return on assets is smaller than the return on equity, so you must divide.', 'Return on assets = return on equity / equity multiplier.'),
          q('roa-over-debt', 'E1', `=${ROE}/${DE}`, 'You divided the return on equity by the debt per krone of equity. The assets per krone of equity are 1 plus that debt.', 'Return on assets = return on equity / equity multiplier.'),
          q('roa-on-equity', 'D3', '=E1*D2', 'You multiplied the return on ASSETS by the equity, so the multiplier is divided out twice.', 'Multiply the return on assets by total assets.'),
        ] },
      // over the debt
      { alt: { E1: `=${DE}/(1+${DE})`, E2: `=${TA}*E1`, D2: `=${TA}-E2` },
        names: { E1: 'Share of debt in total assets: debt per krone of equity divided by (1 + debt per krone of equity)', E2: 'Total debt: total assets times the share of debt', D2: 'Total equity: total assets minus total debt' },
        lib: [
          q('debt-of-all-assets', 'E2', `=${TA}*${DE}`, 'You multiplied total assets by the debt per krone of EQUITY. That number is not a share of the assets, so it gives the wrong debt.', 'Total debt = total assets × debt per krone / (1 + debt per krone).'),
          q('debt-assets-over-ratio', 'E2', `=${TA}/${DE}`, 'You divided total assets by the debt per krone of equity. That does not give the debt.', 'Total debt = total assets × debt per krone / (1 + debt per krone).'),
          q('income-on-debt', 'D3', `=${ROE}*E2`, 'You used the total debt. The return on equity is earned on the owners\' equity.', F3),
        ] },
    ];
  },
  'income': (ex, d, ref) => {
    const S = d.at(/Sales/), C = d.at(/Cost of goods/), SA = d.at(/Selling/), Dp = d.at(/Depreciation/), I = d.at(/Interest paid/), T = d.at(/Tax rate/);
    const F1 = 'EBIT = sales − cost of goods sold − selling and administration − depreciation.', F3 = 'Tax = (EBIT − interest) × tax rate, and zero if there is a loss.', F4 = 'Net income = profit before tax − tax.', F5 = 'OCF = EBIT + depreciation − tax.';
    return [
      q('ebit-no-cogs', 'D1', `=${S}-${SA}-${Dp}`, 'You left out the cost of goods sold. It is the biggest cost of selling the goods and must be taken off sales.', F1),
      q('ebit-no-selling', 'D1', `=${S}-${C}-${Dp}`, 'You left out selling and administration. It is a normal cost of running the firm, so it is taken off before EBIT.', F1),
      q('ebit-interest-for-dep', 'D1', `=${S}-${C}-${SA}-${I}`, 'You subtracted the interest and left out the depreciation. EBIT means earnings BEFORE interest, so interest comes later, and depreciation belongs here.', F1),
      q('ebit-after-tax', 'D1', `=(${S}-${C}-${SA}-${Dp})*(1-${T})`, 'You already took tax off. EBIT means earnings before interest AND taxes, so no tax is taken off in this step.', F1),
      q('ebit-costs-added', 'D1', `=${S}+${C}+${SA}+${Dp}`, 'You added the costs to the sales. Costs lower the profit, so they must be subtracted.', F1),
      q('ebit-costs-only', 'D1', `=${C}+${SA}+${Dp}`, 'This is only the sum of the costs. EBIT is what is left of the sales after these costs.', F1),
      q('ebt-dep-again', 'D2', `=D1-${I}-${Dp}`, 'You took the depreciation off twice. EBIT is already after depreciation, so only the interest is left to subtract.', 'Profit before tax = EBIT − interest.'),
      q('ebt-dep-for-interest', 'D2', `=D1-${Dp}`, 'You subtracted the depreciation instead of the interest. EBIT is already after depreciation.', 'Profit before tax = EBIT − interest.'),
      q('ebt-dep-back', 'D2', `=D1+${Dp}-${I}`, 'Your profit before tax does not have the depreciation taken off. Depreciation is a real cost in the income statement. It is only added back for the cash flow.', 'Profit before tax = EBIT − interest.'),
      q('tax-zero', 'D3', '=0', 'Your tax comes out as zero, although the firm makes a profit. Tax is zero only when there is a loss. When the profit before tax is above zero, the tax must be worked out.', 'Tax = profit before tax × tax rate when there is a profit, and 0 only when there is a loss.'),
      ...(ref.cells.D3.includes('MAX') ? [q('tax-refund', 'D3', `=D2*${T}`, 'The firm made a loss, and you worked out a negative tax, as if the state paid money back. The question says there is no tax refund, so the tax is zero.', 'Use zero tax in a year with a loss, for example with MAX(0, profit before tax × tax rate).')] : []),
      q('tax-on-ebitda', 'D3', `=(D1+${Dp})*${T}`, 'You worked out the tax on the profit before depreciation and before interest. Both are costs that lower the profit you pay tax on.', F3),
      q('tax-dep-back', 'D3', `=(D1+${Dp}-${I})*${T}`, 'You added the depreciation back before you worked out the tax. Depreciation lowers the profit you pay tax on.', F3),
      q('tax-on-interest', 'D3', `=${I}*${T}`, 'You took the tax rate of the interest. The tax is a share of the profit before tax.', F3),
      q('tax-plus-interest', 'D3', `=(D1+${I})*${T}`, 'You added the interest before you worked out the tax. Interest is a cost, so it must be subtracted from EBIT first.', F3),
      q('tax-div-100', 'D3', `=D2*${T}/100`, 'You divided by 100 as well. The tax rate cell is already a percent, so the tax is now 100 times too small.', F3),
      q('ni-ebit-minus-tax', 'D4', '=D1-D3', 'You took the tax off EBIT, so the interest was never subtracted. The lenders get their interest before the owners get their profit.', 'Net income = EBIT − interest − tax.'),
      q('ni-plus-tax', 'D4', '=D2+D3', 'You added the tax. Tax is money the firm pays, so it lowers the net income.', F4),
      q('ni-plus-dep', 'D4', `=D2-D3+${Dp}`, 'You added the depreciation back to net income. That belongs only to the cash flow. In the income statement depreciation stays a cost.', F4),
      q('ni-minus-dep', 'D4', `=D2-D3-${Dp}`, 'You took the depreciation off a second time. It was already taken off in EBIT.', F4),
      q('ni-minus-interest', 'D4', `=D2-D3-${I}`, 'You took the interest off a second time. The profit before tax is already after interest.', F4),
      q('ni-minus-rate', 'D4', `=D2-${T}`, 'You subtracted the tax rate itself. A rate is a percent, so it must first be multiplied by the profit before tax.', F4),
      q('ni-interest-last', 'D4', `=D1*(1-${T})-${I}`, 'You worked out the tax on EBIT and took the interest off afterwards. Interest lowers the profit you pay tax on, so it must be subtracted first.', 'Net income = (EBIT − interest) − tax on that amount.'),
      q('ni-div-one-plus', 'D4', `=D2/(1+${T})`, 'You divided by (1 + tax rate). The tax is a share of the profit before tax, so you subtract that share.', 'Net income = profit before tax × (1 − tax rate).'),
      q('ocf-half-interest', 'D5', `=D4+${Dp}+${I}*(1-${T})`, 'Your cash flow has too much tax taken off: it is the tax on EBIT, as if the firm paid no interest. The real tax is lower, because the interest is taken off before the tax is worked out.', 'OCF = EBIT + depreciation − tax. When you start from net income, add back the depreciation and the WHOLE interest.'),
      q('ocf-minus-dep', 'D5', `=D1-${Dp}-D3`, 'You subtracted the depreciation once more. It is a cost without any payment, and EBIT already has it taken off, so it must be added back.', F5),
      q('ocf-plus-tax', 'D5', `=D1+${Dp}+D3`, 'You added the tax. Tax is cash that goes out, so it must be subtracted.', F5),
      q('ocf-tax-on-all', 'D5', `=(D1+${Dp})*(1-${T})`, 'You took tax off the depreciation too. Subtract the tax you already found, which is worked out on the profit before tax.', F5),
      q('ocf-ebt-dep', 'D5', `=D2+${Dp}`, 'You used the profit before tax plus depreciation. The interest is taken off although it does not belong in OCF, and the tax is not taken off.', F5),
      q('ocf-ni-interest', 'D5', `=D4+${I}`, 'The depreciation is missing in your cash flow. Depreciation makes the profit smaller, but no money is paid for it. So it must be added back.', F5),
      q('ocf-ni-minus-dep', 'D5', `=D4-${Dp}`, 'You subtracted the depreciation from net income. Net income already has it taken off, and no cash was paid for it, so it must be added back.', F5),
      q('ocf-interest-twice', 'D5', `=D4+${Dp}-${I}`, 'You took the interest off again. Net income is already after interest, and OCF is the cash BEFORE anything is paid to the lenders.', F5),
      // all costs added up first
      { alt: { E1: `=${C}+${SA}+${Dp}`, D1: `=${S}-E1` },
        names: { E1: 'Total costs before interest: cost of goods, selling and administration, and depreciation added up' },
        lib: [
          q('costs-no-dep', 'E1', `=${C}+${SA}`, 'You left depreciation out of the costs. Depreciation is the cost of using the buildings and machines, so it belongs in the sum.', F1),
          q('costs-with-interest', 'E1', `=${C}+${SA}+${Dp}+${I}`, 'You counted the interest as one of the costs before EBIT. EBIT means earnings BEFORE interest, so the interest is taken off in the next step.', F1),
          q('costs-interest-for-dep', 'E1', `=${C}+${SA}+${I}`, 'You added the interest to the costs and left the depreciation out. EBIT is before interest but after depreciation.', F1),
          q('costs-no-selling', 'E1', `=${C}+${Dp}`, 'You left selling and administration out of the costs. It must be taken off before EBIT too.', F1),
        ] },
      // tax and net income straight from EBIT and interest
      { alt: { E2: `=1-${T}`, D3: `=MAX(0,(D1-${I})*${T})`, D4: `=IF(D1>${I},(D1-${I})*E2,D1-${I})` },
        names: { E2: 'Share of the profit that is kept: 1 minus the tax rate', D4: 'Net income: EBIT minus interest, times the share that is kept after tax' },
        lib: [
          q('ebit-after-interest', 'D1', `=${S}-${C}-${SA}-${Dp}-${I}`, 'You already took the interest off. EBIT means earnings BEFORE interest and taxes, so the interest is subtracted only in the next step.', F1),
          q('kept-plus', 'E2', `=1+${T}`, 'You added the tax rate to 1. The tax is taken away from the profit, so the share that is kept is 1 minus the tax rate.', 'Use 1 − tax rate.'),
          q('ni-is-tax', 'D4', '=D3', 'This is the tax itself. Net income is what is left after the tax is taken off.', F4),
          q('ni-before-tax', 'D4', `=D1-${I}`, 'You stopped at the profit before tax. The tax must still be taken off.', F4),
        ] },
      // EBITDA first
      { alt: { E3: `=${S}-${C}-${SA}`, D1: `=E3-${Dp}`, D5: '=E3-D3' },
        names: { E3: 'Profit before depreciation, interest and tax: sales minus cost of goods and selling and administration', D5: 'Operating cash flow: profit before depreciation, interest and tax minus the tax' },
        lib: [
          q('cash-dep-added', 'D5', `=E3+${Dp}-D3`, 'You added the depreciation to a profit from which it was never taken off. Then it is counted once too often.', 'Add depreciation back only to EBIT. The profit before depreciation is used as it is.'),
          q('cash-dep-plus', 'D1', `=E3+${Dp}`, 'You added the depreciation. In EBIT it is a cost, so it must be subtracted.', F1),
        ] },
    ];
  },
  'lump': (ex, d) => {
    const r = d.at(/per year/), n = d.at(/Years/), pct = parseFloat(d.raw[r]), FG = 'Growth factor = (1 + yearly rate)^years.';
    const g = [
      q('factor-simple', 'D1', `=1+${r}*${n}`, 'You used simple interest: 1 + rate × years. Each year interest is also earned on the interest of earlier years, so the years must be a power.', FG),
      q('factor-simple-short', 'D1', `=1+${r}*(${n}-1)`, 'There are two slips here. You counted one year too few, and you used simple interest (1 + rate × years). Interest is also earned on earlier interest, so the full number of years must be a power.', FG),
      q('factor-simple-extra', 'D1', `=1+${r}*(${n}+1)`, 'There are two slips here. You counted one year too many, and you used simple interest (1 + rate × years). Interest is also earned on earlier interest, so the years must be a power.', FG),
      q('factor-times-years', 'D1', `=(1+${r})*${n}`, 'You multiplied (1 + rate) by the years. Growing for several years means multiplying by (1 + rate) once for every year, and that is a power.', FG),
      q('factor-year-short', 'D1', `=(1+${r})^(${n}-1)`, 'You used one year too few in the power. The money is in the account from today until the end, so every year counts.', FG),
      q('factor-year-extra', 'D1', `=(1+${r})^(${n}+1)`, 'You used one year too many in the power. The money is in the account for exactly the years given.', FG),
      q('factor-minus', 'D1', `=(1-${r})^${n}`, 'You used 1 minus the rate. The money grows every year, so each year is 1 PLUS the rate.', FG),
      q('factor-minus-one', 'D1', `=(1+${r})^${n}-1`, 'You subtracted 1 from the growth factor. Then only the interest is left, without the money itself.', FG),
      q('factor-months', 'D1', `=(1+${r}/12)^(${n}*12)`, 'You split the year into months. The interest is added once a year here, so use the yearly rate and count in years.', FG),
      q('factor-half-years', 'D1', `=(1+${r}/2)^(${n}*2)`, 'You split the year into half-years. The interest is added once a year here, so use the yearly rate and count in years.', FG),
      q('factor-month-rate', 'D1', `=(1+${r}/12)^${n}`, 'You used a monthly rate but counted in years. Both must be per year.', FG),
      q('factor-month-count', 'D1', `=(1+${r})^(${n}*12)`, 'You counted in months but used the yearly rate. Both must be per year.', FG),
      q('factor-rate-100', 'D1', `=(1+${r}/100)^${n}`, 'You divided the rate by 100, but the cell is already a percent. The rate is now 100 times too small.', FG),
      q('factor-one-year', 'D1', `=1+${r}`, 'This is the growth of one year only. The money stays for many years, so the number of years must be the power.', FG),
    ];
    const layout = (D2, own) => ({ alt: { E1: `=${n}`, E2: `=1+${r}`, D1: '=E2^E1' },
      names: { E1: 'Number of years', E2: 'Growth of one year: 1 plus the yearly rate' },
      lib: [
        q('years-one-less', 'E1', `=${n}-1`, 'You took one year off. The money is in the account from today until the end, so every year counts.', 'Use the number of years as it is.'),
        q('years-one-more', 'E1', `=${n}+1`, 'You added one year. The money is in the account for exactly the years given.', 'Use the number of years as it is.'),
        q('years-to-months', 'E1', `=${n}*12`, 'You turned the years into months, but the rate is per year and is added once a year.', 'Use the number of years as it is.'),
        q('one-minus-rate', 'E2', `=1-${r}`, 'You used 1 minus the rate. The money grows every year, so one year is 1 PLUS the rate.', 'Use 1 + yearly rate.'),
        q('rate-in-months', 'E2', `=1+${r}/12`, 'You divided the yearly rate by 12. The interest is added once a year, so the whole yearly rate is used.', 'Use 1 + yearly rate.'),
        q('simple-factor-here', 'D1', `=1+${r}*E1`, 'You used simple interest: 1 + rate × years. Interest is also earned on earlier interest, so the years must be a power.', FG),
        ...own] });
    if (d.has(/Amount today/)) {
      const p = d.at(/Amount today/), F = 'Future value = amount today × (1 + yearly return)^years.';
      return [...g,
        q('fv-rule-72', 'D2', `=${p}*2^(${n}/(72/(${r}*100)))`, 'You used the rule of 72 to count how often the money doubles. That rule is only a rough guess. The exact amount comes from the growth of every single year.', F),
        q('fv-rule-72-typed', 'D2', `=${p}*2^(${n}/(72/${pct}))`, 'You used the rule of 72 to count how often the money doubles. That rule is only a rough guess. The exact amount comes from the growth of every single year.', F),
        q('fv-one-year', 'D2', `=${p}*(1+${r})`, 'You let the money grow for one year only. It stays for many years.', F),
        q('fv-no-amount', 'D2', '=D1*1', 'You stopped at the growth factor. It says how many times bigger the money gets. It must still be multiplied by the amount today.', F),
        q('fv-factor-times-years', 'D2', `=${p}*D1*${n}`, 'You multiplied by the years once more. They are already in the power.', F),
        layout('', [q('fv-divided-here', 'D2', `=${p}/E2^E1`, 'You divided by the growth. That goes back in time. The money grows from today on, so you must multiply.', F)]),
      ];
    }
    const f = d.at(/Amount needed later/), F = 'Present value = amount needed later / (1 + yearly interest)^years.';
    const offWhy = 'You took the interest rate OFF for each year (times 1 minus the rate). Going back one year means dividing by 1 PLUS the rate, because the smaller deposit grows by that factor.';
    return [...g,
      q('pv-rule-72', 'D2', `=${f}/2^(${n}/(72/(${r}*100)))`, 'You used the rule of 72 to count how often the money doubles, and halved the goal that many times. That rule is only a rough guess, so the result is close but not exact.', F),
      q('pv-rule-72-typed', 'D2', `=${f}/2^(${n}/(72/${pct}))`, 'You used the rule of 72 to count how often the money doubles, and halved the goal that many times. That rule is only a rough guess, so the result is close but not exact.', F),
      q('pv-times-one-minus', 'D2', `=${f}*(1-${r})^${n}`, offWhy, F),
      q('pv-times-one-minus-extra', 'D2', `=${f}*(1-${r})^(${n}+1)`, 'There are two slips here. You took the rate off each year (times 1 minus the rate) instead of dividing by 1 plus the rate. And you went back one year too many.', F),
      q('pv-times-one-minus-short', 'D2', `=${f}*(1-${r})^(${n}-1)`, 'There are two slips here. You took the rate off each year (times 1 minus the rate) instead of dividing by 1 plus the rate. And you went back one year too few.', F),
      q('pv-interest-part', 'D2', `=${f}-${f}/(1+${r})^${n}`, 'You subtracted the present value from the goal. That is the interest the account will add, not the deposit.', F),
      q('pv-yearly-deposit', 'D2', `=PMT(${r},${n},0,-${f})`, 'You worked out an amount that is paid in EVERY year. The question asks for one single deposit today.', F),
      q('pv-over-gain', 'D2', `=${f}/((1+${r})^${n}-1)`, 'You subtracted 1 from the growth factor before dividing. The factor must stay whole, because the deposit itself is still in the account at the end.', F),
      q('pv-one-interest-off', 'D2', `=${f}*(1-${r})`, 'You took one year of interest off the goal. The money grows for many years, so you must go back year by year.', F),
      q('pv-over-rate-years', 'D2', `=${f}/(${r}*${n})`, 'You divided by rate × years. The 1 for the money itself is missing, and interest on interest needs a power.', F),
      q('pv-rate-power', 'D2', `=${f}*${r}^${n}`, 'You raised the rate alone to the power. The growth of one year is 1 + rate, and going back in time means dividing.', F),
      q('pv-one-year-times', 'D2', `=${f}/(1+${r})*${n}`, 'You went back one year and then multiplied by the years. Going back several years means dividing by (1 + interest) once for each year.', F),
      q('pv-split-years', 'D2', `=${f}/(1+${r})^${n}/${n}`, 'You also divided by the number of years. The discounted amount is already the one deposit that is needed today.', F),
      layout('', [
        q('pv-multiplied-here', 'D2', `=${f}*E2^E1`, 'You multiplied by the yearly growth. The goal lies in the future, so you go back in time and must divide.', F),
        q('pv-multiplied-factor', 'D2', `=${f}*D1`, 'You multiplied by the growth factor. The goal lies in the future, so you go back in time and must divide.', F)]),
      // a discount factor in its own cell
      { alt: { E3: `=1/(1+${r})^${n}`, D1: GONE, D2: `=${f}*E3` },
        names: { E3: 'Discount factor: 1 divided by (1 + yearly interest)^years', D2: 'Present value: the amount needed later times the discount factor' },
        lib: [
          q('df-divided', 'D2', `=${f}/E3`, 'You divided by the discount factor. The factor is smaller than 1 and already goes back in time, so the goal must be multiplied by it.', 'Present value = amount needed later × discount factor.'),
          q('df-one-minus', 'E3', `=(1-${r})^${n}`, offWhy, 'Discount factor = 1 / (1 + yearly interest)^years.'),
          q('df-short', 'E3', `=1/(1+${r})^(${n}-1)`, 'Your discount factor goes back one year too few.', 'Discount factor = 1 / (1 + yearly interest)^years.'),
          q('df-extra', 'E3', `=1/(1+${r})^(${n}+1)`, 'Your discount factor goes back one year too many.', 'Discount factor = 1 / (1 + yearly interest)^years.'),
          q('df-simple', 'E3', `=1/(1+${r}*${n})`, 'Your discount factor uses simple interest (rate × years). Interest is also earned on earlier interest, so the years must be a power.', 'Discount factor = 1 / (1 + yearly interest)^years.'),
          q('df-only', 'D2', '=E3', 'You stopped at the discount factor. It says what 1 krone later is worth today. It must still be multiplied by the amount needed.', 'Present value = amount needed later × discount factor.'),
          q('stopped-at-growth', 'D2', `=(1+${r})^${n}`, 'You stopped at the growth factor. It says how many times bigger the deposit gets. The goal must still be divided by it.', F),
        ] },
    ];
  },
  'ratios': (ex, d) => {
    const c = (x) => d.at(new RegExp('^' + x + '$'));
    const sales = c('Sales'), cogs = c('COGS'), ebit = c('EBIT'), int = c('Interest'), ni = c('Net income'), ta = c('Total assets'), ca = c('Current assets'), inv = c('Inventory'), rec = c('Receivables'), cash = c('Cash'), cl = c('Current liabilities'), te = c('Total equity');
    const debt = `(${ta}-${te})`;
    const M = {
      'Current ratio': ['Current ratio = current assets / current liabilities.', [
        ['double-count', `=(${ca}+${inv}+${rec}+${cash})/${cl}`, 'You added inventory, receivables and cash to the current assets. They are already part of the current assets ("of which"), so they are now counted twice.'],
        ['plus-inventory', `=(${ca}+${inv})/${cl}`, 'You added the inventory to the current assets. It is already part of them, so it is counted twice.'],
        ['listed-parts', `=(${inv}+${rec}+${cash})/${cl}`, 'You added only inventory, receivables and cash. The firm has other current assets too, so use the total of the current assets.'],
        ['rec-cash', `=(${rec}+${cash})/${cl}`, 'You used only receivables and cash. The current ratio uses ALL current assets.'],
        ['cash-only', `=${cash}/${cl}`, 'You used only the cash. That is the cash ratio. The current ratio uses ALL current assets.'],
        ['all-debt', `=${ca}/${debt}`, 'You divided by all the debt (total assets minus equity). That also holds the long-term debt. The current ratio uses only what must be paid soon.'],
        ['long-debt', `=${ca}/(${debt}-${cl})`, 'You divided by the long-term debt. The current ratio uses the debts that must be paid soon.'],
        ['over-equity', `=${ca}/${te}`, 'You divided by the equity. The current ratio compares the current assets with the debts that must be paid soon.'],
        ['total-assets', `=${ta}/${cl}`, 'You used total assets on top. Only the CURRENT assets can be turned into cash soon.'],
        ['nwc-over-cl', `=(${ca}-${cl})/${cl}`, 'You took the current liabilities off before dividing. The current ratio divides the whole current assets.'],
        ['minus-all', `=(${ca}-${inv}-${rec})/${cl}`, 'You took inventory and receivables out. The current ratio uses ALL current assets.'],
        ['times-100', `=${ca}/${cl}*100`, 'You multiplied by 100. The current ratio is a number of times, not a percent.'],
        ['fixed-assets', `=(${ta}-${ca})/${cl}`, 'You used the fixed assets (total assets minus current assets). The current ratio uses the current assets.']]],
      'Quick ratio': ['Quick ratio = (current assets − inventory) / current liabilities.', [
        ['all-debt', `=(${ca}-${inv})/${debt}`, 'You divided by all the debt. The quick ratio uses only the debts that must be paid soon: the current liabilities.'],
        ['plus-inv', `=(${ca}+${inv})/${cl}`, 'You added the inventory. It is already in the current assets and must be taken OUT here.'],
        ['inv-only', `=${inv}/${cl}`, 'You used the inventory. The quick ratio uses the current assets WITHOUT the inventory.'],
        ['inverted', `=${cl}/(${ca}-${inv})`, 'You turned the fraction upside down. The current liabilities belong below the line.']]],
      'Cash ratio': ['Cash ratio = cash / current liabilities.', [
        ['all-debt', `=${cash}/${debt}`, 'You divided by all the debt. The cash ratio uses only the debts that must be paid soon.'],
        ['over-ca', `=${cash}/${ca}`, 'You divided by the current assets. The cash ratio compares the cash with the current liabilities.'],
        ['times-100', `=${cash}/${cl}*100`, 'You multiplied by 100. The answer is a plain number of times.']]],
      'Total asset turnover': ['Total asset turnover = sales / total assets.', [
        ['cogs', `=${cogs}/${ta}`, 'You used COGS on top. Asset turnover uses the sales.'],
        ['fixed', `=${sales}/(${ta}-${ca})`, 'You divided by the fixed assets only. Asset turnover uses TOTAL assets.'],
        ['ebit', `=${ebit}/${ta}`, 'You used EBIT on top. Turnover is about sales, not profit.'],
        ['minus-cl', `=${sales}/(${ta}-${cl})`, 'You took the current liabilities off the assets. Asset turnover uses TOTAL assets.'],
        ['double', `=${sales}/(${ta}+${ca})`, 'You added the current assets to total assets. They are already part of them, so they are counted twice.']]],
      'Inventory turnover': ['Inventory turnover = COGS / inventory.', [
        ['rec', `=${cogs}/${rec}`, 'You divided by the receivables. Inventory turnover divides by the inventory.'],
        ['gross', `=(${sales}-${cogs})/${inv}`, 'You used the gross profit (sales minus COGS). The goods leave the inventory at cost, so use COGS itself.'],
        ['per-day', `=${cogs}/${inv}/365`, 'You divided by 365. The turnover is the number of times in a whole year.'],
        ['ni', `=${ni}/${inv}`, 'You used net income on top. Inventory turnover uses the cost of the goods sold.']]],
      'Receivables turnover': ['Receivables turnover = sales / receivables.', [
        ['inventory', `=${sales}/${inv}`, 'You divided by the inventory. Receivables turnover divides by the money customers still owe.'],
        ['over-ca', `=${sales}/${ca}`, 'You divided by all current assets. Receivables turnover divides by the receivables only.'],
        ['rec-and-cash', `=${sales}/(${rec}+${cash})`, 'You added the cash to the receivables. Only the money customers still owe belongs below the line.'],
        ['rec-and-inv', `=${sales}/(${rec}+${inv})`, 'You added the inventory to the receivables. Only the money customers still owe belongs below the line.'],
        ['over-cash', `=${sales}/${cash}`, 'You divided by the cash. Receivables turnover divides by the money customers still owe.'],
        ['over-assets', `=${sales}/${ta}`, 'You divided by total assets. That is the total asset turnover.'],
        ['over-cl', `=${sales}/${cl}`, 'You divided by the current liabilities. That is what the firm owes. Receivables are what customers owe the firm.'],
        ['ni', `=${ni}/${rec}`, 'You used net income on top. The receivables come from sales, so use sales.'],
        ['ebit', `=${ebit}/${rec}`, 'You used EBIT on top. The receivables come from sales, so use sales.'],
        ['gross', `=(${sales}-${cogs})/${rec}`, 'You took COGS off the sales. Customers owe the full price, so use the whole sales.'],
        ['per-day', `=${sales}/${rec}/365`, 'You divided by 365. The turnover is the number of times in a whole year.'],
        ['days-360', `=360*${rec}/${sales}`, 'You worked out how many days customers take to pay. The question asks how many TIMES a year the receivables turn over.'],
        ['months', `=12*${rec}/${sales}`, 'You worked out how many months customers take to pay. The question asks how many TIMES a year the receivables turn over.'],
        ['times-100', `=${sales}/${rec}*100`, 'You multiplied by 100. The turnover is a number of times, not a percent.']]],
      'Total debt ratio': ['Total debt ratio = (total assets − equity) / total assets.', [
        ['long-only', `=(${debt}-${cl})/${ta}`, 'You took the current liabilities out of the debt. Total debt is everything the firm owes, also what must be paid soon.'],
        ['inverted', `=${ta}/${debt}`, 'You turned the fraction upside down. The debt goes on top.'],
        ['brackets', `=${ta}-${te}/${ta}`, 'A bracket is missing, so only the equity is divided. The whole (total assets − equity) must be divided.']]],
      'Debt-equity ratio': ['Debt-equity ratio = (total assets − equity) / equity.', [
        ['long-only', `=(${debt}-${cl})/${te}`, 'You took the current liabilities out of the debt. Total debt is everything the firm owes, also what must be paid soon.'],
        ['cl-twice', `=(${debt}+${cl})/${te}`, 'You added the current liabilities once more. They are already in total assets minus equity.']]],
      'Equity multiplier': ['Equity multiplier = total assets / equity.', [
        ['over-debt', `=${ta}/${debt}`, 'You divided by the debt. The multiplier divides by the equity.'],
        ['debt-ratio', `=${debt}/${ta}`, 'You worked out the total debt ratio. The multiplier is total assets divided by equity.'],
        ['plus-one', `=1+${ta}/${te}`, 'You added 1. That is only done when you start from the debt-equity ratio.'],
        ['current-assets', `=${ca}/${te}`, 'You used only the current assets. The multiplier uses TOTAL assets.'],
        ['sales', `=${sales}/${te}`, 'You used sales on top. The multiplier uses total assets.']]],
      'Times interest earned': ['Times interest earned = EBIT / interest.', [
        ['ebt', `=(${ebit}-${int})/${int}`, 'You took the interest off EBIT first. The question is how many times the profit BEFORE interest can pay the interest.'],
        ['ni-plus-int', `=(${ni}+${int})/${int}`, 'You added the interest back to net income, but the tax is still missing. EBIT is the profit before interest AND tax.'],
        ['gross', `=(${sales}-${cogs})/${int}`, 'You used the gross profit (sales minus COGS). The other costs must be paid first, so use EBIT.'],
        ['difference', `=${ebit}-${int}`, 'You subtracted the interest. The question asks how many TIMES the interest fits into EBIT, so divide.'],
        ['over-debt', `=${ebit}/${debt}`, 'You divided by the debt itself. Times interest earned divides by the interest paid.'],
        ['over-sales', `=${ebit}/${sales}`, 'You divided by sales. That is the operating margin.'],
        ['over-cl', `=${ebit}/${cl}`, 'You divided by the current liabilities. Times interest earned divides by the interest paid.'],
        ['int-over-ni', `=${int}/${ni}`, 'You divided the interest by net income. EBIT belongs on top and the interest below.']]],
      'Profit margin': ['Profit margin = net income / sales.', [
        ['ebt', `=(${ebit}-${int})/${sales}`, 'You used the profit before tax (EBIT minus interest). The profit margin uses net income, after tax.'],
        ['over-cogs', `=${ni}/${cogs}`, 'You divided by COGS. The profit margin divides by sales.'],
        ['over-equity', `=${ni}/${te}`, 'You divided by equity. That is the return on equity. The profit margin divides by sales.'],
        ['cost-share', `=${cogs}/${sales}`, 'You divided the cost of goods by sales. The profit margin uses net income on top.'],
        ['over-gross', `=${ni}/(${sales}-${cogs})`, 'You divided by the gross profit. The profit margin divides by the whole sales.'],
        ['ebit-tax', `=(${sales}-${cogs}-${int})/${sales}`, 'You took only COGS and interest off the sales. Other costs and tax are missing. Net income already has everything taken off.'],
        ['ni-minus-int', `=(${ni}-${int})/${sales}`, 'You took the interest off net income once more. Net income is already after interest.'],
        ['ni-plus-int', `=(${ni}+${int})/${sales}`, 'You added the interest back. The profit margin uses net income as it is.'],
        ['one-minus', `=1-${ni}/${sales}`, 'You subtracted the margin from 1. That is the share of sales that goes to costs.']]],
      'Return on assets (ROA)': ['ROA = net income / total assets.', [
        ['inverted', `=${ta}/${ni}`, 'You turned the fraction upside down. Net income goes on top.'],
        ['fixed', `=${ni}/(${ta}-${ca})`, 'You divided by the fixed assets only. ROA uses TOTAL assets.'],
        ['margin', `=${ni}/${sales}`, 'You divided by sales. That is the profit margin.']]],
      'Return on equity (ROE)': ['ROE = net income / total equity.', [
        ['inverted', `=${te}/${ni}`, 'You turned the fraction upside down. Net income goes on top.'],
        ['margin', `=${ni}/${sales}`, 'You divided by sales. That is the profit margin.'],
        ['ebt', `=(${ebit}-${int})/${te}`, 'You used the profit before tax. ROE uses net income, after tax.']]],
    };
    const L = [];
    ex.answers.forEach((a, i) => { const [fix, list] = M[a.label.replace(/ \((times|%)\)$/, '')] || ['', []], slug = a.label.toLowerCase().replace(/[^a-z]+/g, '-'); list.forEach(([id, w, why]) => L.push(q(`${slug}-${id}`, 'D' + (i + 1), w, why, fix))); });
    return L;
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/Amount lent/), r = d.at(/Interest per year/), n = d.at(/Years/);
    const FA = 'Contract A: the amount lent grows by the full rate every year, with interest on the interest, for all the years.', FB = 'Contract B = amount lent × (1 + rate × years).', FC = 'Interest on interest = compound final amount − simple final amount.';
    return [
      q('comp-every-year', 'D1', `=FV(${r},${n},-${P})`, 'In FV the amount lent stands in the place for a payment that comes EVERY year. It is lent only once, today, so it belongs in the place for the amount today.', 'Let only the amount lent grow with compound interest. No money is added in the later years.'),
      q('comp-every-year-too', 'D1', `=FV(${r},${n},-${P},-${P})`, 'Your FV counts the amount lent once today and again every year. It is lent only once, so the yearly payment must be 0.', 'Let only the amount lent grow with compound interest. No money is added in the later years.'),
      q('comp-one-year', 'D1', `=${P}*(1+${r})`, 'You added interest for one year only. The loan runs for many years, so the years must be the power.', FA),
      q('comp-no-one', 'D1', `=${P}*${r}^${n}`, 'You raised the rate alone to the power. Each year you keep the money and get interest on top, so one year is 1 + rate.', FA),
      q('comp-minus', 'D1', `=${P}*(1-${r})^${n}`, 'You used 1 minus the rate, so the loan gets smaller each year. Interest makes it grow.', FA),
      q('comp-half-years', 'D1', `=${P}*(1+${r}/2)^(${n}*2)`, 'You added interest twice a year. In contract A it is added once a year.', FA),
      q('comp-quarters', 'D1', `=${P}*(1+${r}/4)^(${n}*4)`, 'You added interest four times a year. In contract A it is added once a year.', FA),
      q('comp-month-rate', 'D1', `=${P}*(1+${r}/12)^${n}`, 'You divided the rate by 12 but still counted in years. Both must be per year.', FA),
      q('comp-month-count', 'D1', `=${P}*(1+${r})^(${n}*12)`, 'You counted in months but used the yearly rate. Both must be per year.', FA),
      q('comp-factor-only', 'D1', `=(1+${r})^${n}`, 'You stopped at the growth factor. It must still be multiplied by the amount lent.', FA),
      q('comp-rate-whole', 'D1', `=FV(${r}*100,${n},0,-${P})`, 'You used the rate as a whole number, without the percent. Then the money grows by thousands of percent.', 'Use the rate cell itself, which holds the percent.'),
      q('comp-rate-100', 'D1', `=${P}*(1+${r}/100)^${n}`, 'You divided the rate by 100, but the cell is already a percent.', FA),
      q('comp-swapped', 'D1', `=FV(${n},${r},0,-${P})`, 'The rate and the years have changed places in FV. The rate comes first.', 'Let only the amount lent grow with compound interest. No money is added in the later years.'),
      q('comp-plus-amount', 'D1', `=${P}+${P}*(1+${r})^${n}`, 'You added the amount lent once more. It is already inside the grown amount.', FA),
      q('simp-times-years', 'D2', `=${P}*(1+${r})*${n}`, 'You multiplied the whole (1 + rate) by the years. Then the amount lent is counted once for every year. Only the interest comes back every year.', FB),
      q('simp-months', 'D2', `=${P}*(1+${r}*${n}*12)`, 'You multiplied the yearly rate by the number of months. The rate is per year, so multiply by the years.', FB),
      q('simp-month-rate', 'D2', `=${P}*(1+${r}/12*${n})`, 'You divided the rate by 12 but multiplied by the years. Both must be per year.', FB),
      q('simp-minus', 'D2', `=${P}*(1-${r}*${n})`, 'You subtracted the interest. The interest is paid on top of the amount lent.', FB),
      q('simp-first-year', 'D2', `=${P}*(1+${r})`, 'You added the interest of one year only. In contract B the same interest comes every year of the loan.', FB),
      q('simp-over-years', 'D2', `=${P}*(1+${r}/${n})`, 'You divided the rate by the years. The interest is paid every year, so the rate is multiplied by the years.', FB),
      q('simp-whole', 'D2', `=${P}*(1+${r}*100*${n})`, 'You used the rate as a whole number, without the percent, so the interest is 100 times too big.', FB),
      q('simp-amount-twice', 'D2', `=${P}+${P}*(1+${r}*${n})`, 'You added the amount lent once more. It is already inside the bracket as the 1.', FB),
      q('ioi-ratio-amounts', 'D3', '=D1/D2', 'You divided the two amounts. The question asks for the difference in money.', FC),
      q('ioi-simple-only', 'D3', `=D2-${P}`, 'This is all the interest of contract B. Interest on interest is what contract A gives MORE than contract B.', FC),
      q('ioi-one-year-interest', 'D3', `=D1-${P}-${P}*${r}`, 'You took off the simple interest of one year only. Contract B pays that interest every year of the loan.', FC),
      q('ioi-per-year', 'D3', `=(D1-D2)/${n}`, 'You divided by the years. The question asks for the total over the whole time.', FC),
      q('ioi-over-amount', 'D3', `=(D1-D2)/${P}`, 'You divided by the amount lent. The question asks for an amount of money, not a share.', FC),
      q('ioi-over-compound', 'D3', '=(D1-D2)/D1', 'You divided by the compound amount. The question asks for an amount of money, not a share.', FC),
      q('ioi-rate-again', 'D3', `=(D1-${P})*${r}`, 'You took the rate of all the interest once. Interest on interest builds up over all the years, so compare the two final amounts.', FC),
      q('ioi-simple-times-rate', 'D3', `=(D2-${P})*${r}`, 'You worked out one year of interest on the simple interest. Interest on interest builds up over all the years, so compare the two final amounts.', FC),
      { alt: { E1: `=${P}*${r}`, E2: `=E1*${n}`, E3: `=D1-${P}`, D2: `=${P}+E2`, D3: '=E3-E2' },
        names: { E1: 'Interest of one year on the amount lent: amount lent times the rate', E2: 'Total simple interest: the interest of one year times the number of years', E3: 'Total compound interest: compound final amount minus the amount lent', D2: 'Final amount with simple interest: the amount lent plus the total simple interest', D3: 'Interest on interest: total compound interest minus total simple interest' },
        lib: [
          q('year-interest-month', 'E1', `=${P}*${r}/12`, 'You divided the yearly interest by 12. The loan is counted in years, so use the interest of a whole year.', 'Interest of one year = amount lent × rate.'),
          q('interest-year-short', 'E2', `=E1*(${n}-1)`, 'You counted one year of interest too few. Interest comes in every year, also the first.', 'Total simple interest = interest of one year × years.'),
          q('interest-year-extra', 'E2', `=E1*(${n}+1)`, 'You counted one year of interest too many.', 'Total simple interest = interest of one year × years.'),
          q('interest-months', 'E2', `=E1*${n}*12`, 'You multiplied the yearly interest by the number of months. It comes once a year.', 'Total simple interest = interest of one year × years.'),
          q('final-one-year', 'D2', `=${P}+E1`, 'You added the interest of one year only. It comes every year of the loan.', FB),
          q('mixed-total-interest', 'D3', '=E3-D2', 'You took the whole simple final amount off the compound INTEREST. Compare interest with interest, or final amount with final amount.', FC),
          q('mixed-one-year', 'D3', '=E3-E1', 'You took off the simple interest of one year only. Take off the simple interest of all the years.', FC),
          q('added-interest', 'D3', '=E3+E2', 'You added the two interest amounts. Interest on interest is the difference between them.', FC),
        ] },
      { alt: { E1: `=(1+${r})^${n}`, E2: `=1+${r}*${n}`, D1: `=${P}*E1`, D2: `=${P}*E2`, D3: `=${P}*(E1-E2)` },
        names: { E1: 'Compound growth factor: (1 + rate) to the power of the years', E2: 'Simple growth factor: 1 plus rate times years', D1: 'Final amount with compound interest: amount lent times the compound growth factor', D3: 'Interest on interest: amount lent times the difference of the two factors' },
        lib: [
          q('factor-short', 'E1', `=(1+${r})^(${n}-1)`, 'You used one year too few in the power. Interest is added at the end of every year, also the first.', FA),
          q('factor-extra', 'E1', `=(1+${r})^(${n}+1)`, 'You used one year too many in the power.', FA),
          q('factor-times', 'E1', `=(1+${r})*${n}`, 'You multiplied by the years. Compound growth needs the years as a power.', FA),
          q('factor-months', 'E1', `=(1+${r}/12)^(12*${n})`, 'You added interest every month. In contract A it is added once a year.', FA),
          q('simple-factor-no-one', 'E2', `=${r}*${n}`, 'You left out the 1. Rate × years is only the interest. The 1 stands for the amount lent.', FB),
          q('simple-factor-times', 'E2', `=(1+${r})*${n}`, 'Brackets: you multiplied the 1 by the years too. Only the rate is multiplied by the years.', FB),
          q('factors-only', 'D3', '=E1-E2', 'You compared the two factors but did not multiply by the amount lent, so the answer is not in money.', FC),
        ] },
    ];
  },
  'solve-r': (ex, d) => {
    const P = d.at(/Price paid/), G = d.at(/Price received/), t = d.at(/Years/), F = 'Yearly return = (price received / price paid)^(1/years) − 1.';
    const L = [
      q('gain-and-year-less', 'D3', `=(D1-1)^(1/(${t}-1))-1`, 'There are two slips here. You used only the profit as the end amount, but the full price received is needed. And you counted one year too few.', F),
      q('year-more', 'D3', `=D1^(1/(${t}+1))-1`, 'You used one year too many. The money was invested for exactly the years held.', F),
      q('power-not-root', 'D3', `=D1^${t}-1`, 'You raised the growth to the power of the years. That makes it grow again. To get back to ONE year you need the root, the power 1 divided by the years.', F),
      q('monthly-return', 'D3', `=D1^(1/(${t}*12))-1`, 'You counted in months, so this is the return of one month. The question asks for the return of one year.', F),
      q('gain-per-year-money', 'D3', `=(${G}-${P})/${t}`, 'This is the average gain per year in money. A return is a percent of the money invested, and it grows with interest on interest.', F),
      q('ln-total', 'D3', '=LN(D1)', 'You took LN of the whole growth. That is not a yearly return: nothing is spread over the years.', F),
      q('sqrt', 'D3', '=SQRT(D1)-1', 'You took the square root. That fits only for two years. The root must be the one for the number of years held.', F),
      q('discount-view', 'D3', `=1-(${P}/${G})^(1/${t})`, 'You worked backwards from the price received, so the yearly change is measured against the later, higher value. A return is measured against the value at the START of each year.', F),
      q('root-of-gain-no-one', 'D3', `=(D1-1)^(1/${t})`, 'You subtracted the 1 before the root. The root must be taken of the whole growth factor, and the 1 comes off at the end.', F),
      q('divided-after-root', 'D3', `=(D2-1)/${t}`, 'You divided the yearly return by the years once more. The root already made it a yearly number.', F),
      q('times-after-root', 'D3', `=(D2-1)*${t}`, 'You multiplied the yearly return by the years. The question asks for the return of one year.', F),
      q('simple-year-less', 'D3', `=(${G}-${P})/${P}/(${t}-1)`, 'There are two slips here. You split the gain evenly over the years, which ignores interest on interest. And you counted one year too few.', F),
      q('ln-year-less', 'D3', `=LN(D1)/(${t}-1)`, 'There are two slips here. LN gives the continuous return, not the normal yearly one. And you counted one year too few.', F),
      q('simple-two-bases', 'D3', `=((${G}-${P})/${t}/${P}+(${G}-${P})/${t}/${G})/2`, 'You averaged two simple returns, one on the price paid and one on the price received. The money grows with interest on interest, so no average gives the exact return.', F),
      q('growth-year-less', 'D2', `=D1^(1/(${t}-1))`, 'You used one year too few in the root. The money was invested for exactly the years held.', F),
      q('growth-year-more', 'D2', `=D1^(1/(${t}+1))`, 'You used one year too many in the root. The money was invested for exactly the years held.', F),
      q('growth-divided', 'D2', `=D1/${t}`, 'You divided the growth by the years. Growth over several years multiplies up, so you need a root: the power 1 divided by the years.', F),
      q('growth-upside-down', 'D1', `=${P}/${G}`, 'The fraction is upside down. The price received at the end goes on top, the price paid at the start below.', 'Growth factor = price received / price paid.'),
      { alt: { E1: `=1/${t}`, D2: '=D1^E1' }, names: { E1: 'Power for the root: 1 divided by the number of years' },
        lib: [
          q('power-months', 'E1', `=1/(${t}*12)`, 'You turned the years into months, so you get the return of one month.', 'Power = 1 / years held.'),
        ] },
      { alt: { E1: `=${t}`, D3: `=RATE(E1,0,-${P},${G})` }, names: { E1: 'Number of years', D3: 'Annual return: RATE with the years, no yearly payment, the price paid as a minus number and the price received' },
        lib: [
          q('rate-year-less', 'E1', `=${t}-1`, 'You counted one year too few. The money was invested for exactly the years held.', 'Use the years held as they are.'),
          q('rate-year-more', 'E1', `=${t}+1`, 'You counted one year too many. The money was invested for exactly the years held.', 'Use the years held as they are.'),
          q('rate-gain', 'D3', `=RATE(E1,0,-${P},${G}-${P})`, 'You used only the profit as the end amount. RATE needs everything you get back at the end: the full price received.', 'Use RATE(years, 0, −price paid, price received).'),
        ] },
      // one-cell work: the growth per year is not a step of its own
      { alt: { D1: GONE, D2: GONE, E1: `=LN(${G}/${P})/${t}`, D3: '=EXP(E1)-1' }, names: { E1: 'Continuous yearly growth: LN of the growth divided by the years', D3: 'Annual return: EXP of the continuous growth, minus 1' },
        lib: [
          q('kept-the-one', 'D3', `=(${G}/${P})^(1/${t})`, 'This is the growth factor of one year. It still holds the 1 for the money you started with. The return is only the part above 1.', 'Subtract 1 at the end.'),
          q('only-total-growth', 'D3', `=${G}/${P}`, 'This says how many times bigger the money became over all the years, with your own money still in it. A yearly return needs two more steps: the root gives the growth of ONE year, and minus 1 takes your own money out, so that only the gain is left.', F),
          q('stopped-at-ln', 'D3', '=E1', 'You stopped at LN of the growth divided by the years. That is the continuous return. The normal yearly return is a bit higher.', 'Use EXP(your number) − 1, or (price received / price paid)^(1/years) − 1.'),
        ] },
    ];
    for (const [a, b] of [[0.1, 0.2], [0.05, 0.15], [0.1, 0.15], [0.05, 0.1], [0, 0.2], [0.05, 0.2], [0, 0.1], [0.12, 0.14], [0.1, 0.14], [0.13, 0.14]])
      L.push(q(`line-between-${a * 100}-${b * 100}`, 'D3', `=${a}+(${G}-${P}*(1+${a})^${t})/(${P}*(1+${b})^${t}-${P}*(1+${a})^${t})*(${b}-${a})`, 'You tried two rates and drew a straight line between their end values. The end value does not grow in a straight line when the rate goes up, so the result is only a rough guess.', `${F} This gives the exact rate without any guessing.`));
    return L;
  },
  'solve-t': (ex, d, ref) => {
    const pv = d.at(/Amount today/), fv = d.at(/Amount wanted/), r = d.at(/Return per year/), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).';
    return [
      q('average-interest', 'D3', `=(${fv}-${pv})/((${pv}*${r}+${fv}*${r})/2)`, 'You divided the missing money by an average yearly interest: halfway between the interest at the start and at the goal. The interest does not grow in a straight line. It grows slowly first and faster later, so this gives too few years.', F),
      q('interest-on-goal', 'D3', `=(${fv}-${pv})/(${fv}*${r})`, 'You divided the missing money by the interest on the GOAL. The savings are smaller than that until the very end, so they earn less interest.', F),
      q('goal-over-interest', 'D3', `=${fv}/(${pv}*${r})`, 'You divided the whole goal by the interest of the first year. The savings already cover a part of it, and the interest grows each year.', F),
      q('goal-one-year', 'D3', `=${fv}/(${pv}*(1+${r}))`, 'You divided the goal by the savings after one year. That is a growth factor, not a number of years. Logs are needed to get the years out of the power.', F),
      q('growth-over-growth', 'D3', `=${fv}/${pv}/${r}`, 'You divided the growth factor by the return. The years stand in a power, so you need logs to find them.', F),
      q('ln-gain-money', 'D3', `=LN(${fv}-${pv})/D2`, 'You took the log of the missing money. The formula needs the log of how many TIMES bigger the money must get.', F),
      q('ln-of-year-later', 'D3', `=LN(${fv})/LN(${pv}*(1+${r}))`, 'You put the amount today into the bottom log. It must divide the goal in the top log, and the bottom log holds only 1 + return.', F),
      q('logs-multiplied', 'D3', '=D1*D2', 'You multiplied the two logs. The log of the whole growth must be DIVIDED by the log of one year\'s growth.', F),
      q('logs-subtracted', 'D3', '=D1-D2', 'You subtracted the second log. That takes off one year of growth, but it does not count the years. You must divide.', F),
      q('minus-one-year', 'D3', '=D1/D2-1', 'You took one year off. The formula already gives the exact time from today.', F),
      q('in-months', 'D3', '=D1/D2*12', 'You turned the years into months. The question asks for years.', F),
      q('years-over-12', 'D3', '=D1/D2/12', 'You divided the years by 12. The return is per year, so the result is already in years.', F),
      q('monthly-then-years', 'D3', `=D1/LN(1+${r}/12)/12`, 'You let the money grow every month. The return here is added once a year, so work with the yearly return.', F),
      q('rounded-up', 'D3', '=ROUNDUP(D1/D2,0)', 'You rounded up to a whole year. The question asks for the exact number of years with 2 decimals.', `${F} Do not round it.`),
      q('rounded-down', 'D3', '=ROUNDDOWN(D1/D2,0)', 'You cut the years down to a whole number. The question asks for the exact number of years with 2 decimals.', `${F} Do not round it.`),
      q('72-doublings', 'D3', `=72/(${r}*100)*LN(${fv}/${pv})/LN(2)`, 'You counted the doublings and gave each one 72 / rate years. The rule of 72 is only a rough guess, so the result is close but not exact.', F),
      q('72-times-growth', 'D3', `=72/(${r}*100)*${fv}/${pv}`, 'You multiplied the doubling time by how many times the money must grow. Four times bigger takes two doublings, not four, and the rule of 72 is only a guess.', F),
      q('72-half-growth', 'D3', `=72/(${r}*100)*${fv}/${pv}/2`, 'You stretched the doubling time in a straight line to the growth you need. The money grows faster and faster, and the rule of 72 is only a guess.', F),
      q('72-gain', 'D3', `=72/(${r}*100)*(${fv}/${pv}-1)`, 'You gave every 100% of growth one doubling time. The money grows faster and faster, and the rule of 72 is only a guess.', F),
      q('log-one-minus', 'D3', `=D1/-LN(1-${r})`, 'You used 1 minus the return. The money grows, so one year is 1 PLUS the return.', F),
      q('log-one-minus-neg', 'D3', `=D1/LN(1-${r})`, 'You used 1 minus the return. The money grows, so one year is 1 PLUS the return. That is also why your number is negative.', F),
      q('exp-growth', 'D3', `=D1/EXP(${r})`, 'You divided by EXP of the return. One year of growth goes into LN: LN(1 + return).', F),
      q('nper-both', 'D3', `=NPER(${r},-${pv},-${pv},${fv})`, 'Your NPER adds the savings again every year. Nothing more is added, so the yearly payment must be 0.', 'Use NPER(return, 0, −amount today, amount wanted).'),
      { alt: { E1: `=${fv}/${pv}`, E2: `=1+${r}`, D1: '=LN(E1)', D2: '=LN(E2)' },
        names: { E1: 'Growth needed: amount wanted divided by the amount today', E2: 'Growth of one year: 1 plus the yearly return' },
        lib: [
          q('need-gain', 'E1', `=(${fv}-${pv})/${pv}`, 'You used only the missing money (goal minus savings). The formula needs how many TIMES bigger the money must get, so the full goal is divided by the amount today.', 'Growth needed = amount wanted / amount today.'),
          q('need-upside-down', 'E1', `=${pv}/${fv}`, 'The fraction is upside down. The amount wanted goes on top.', 'Growth needed = amount wanted / amount today.'),
          q('year-month-rate', 'E2', `=1+${r}/12`, 'You divided the return by 12. The question asks for years, and the return is per year.', 'Use 1 + yearly return.'),
          q('year-one-minus', 'E2', `=1-${r}`, 'You used 1 minus the return. The money grows, so one year is 1 PLUS the return.', 'Use 1 + yearly return.'),
          q('no-logs', 'D3', '=E1/E2', 'You divided the two growth factors. The years stand in a power, so you must take LN of both before you divide.', F),
        ] },
      { alt: { D1: GONE, D2: GONE, D3: `=NPER(${r},0,-${pv},${fv})` },
        names: { D3: 'Number of years: NPER with the yearly return, no yearly payment, the amount today as a minus number and the amount wanted' },
        lib: [
          q('stopped-at-log', 'D3', `=LN(${fv}/${pv})`, 'You stopped after the log of the growth. That is not yet a number of years. It must be divided by the log of one year\'s growth.', F),
          q('stopped-at-growth', 'D3', `=${fv}/${pv}`, 'This says how many TIMES bigger the money must get. It is not a number of years yet. Logs are needed to find the years.', F),
        ] },
    ].filter((e) => ref.cells.D4 === undefined || e.id !== '72-doublings');
  },
  'tobin': (ex, d) => {
    const N = d.at(/Number of shares/), P = d.at(/^Share price/), Db = d.at(/^Debt/), A = d.at(/Total assets/);
    const F1 = 'Market value of equity = number of shares × share price.', FQ = 'Tobin\'s Q = (market value of equity + debt) / total assets.';
    const dbl = 'You counted the equity twice: once at its market value and once at its book value (total assets minus debt). Only the market value belongs on top, together with the debt.';
    return [
      q('mve-minus-debt', 'D1', `=${N}*${P}-${Db}`, 'You took the debt off. The share price already shows what the owners\' part is worth after the debt.', F1),
      q('mve-plus-price', 'D1', `=${N}+${P}`, 'You added the number of shares and the price. Every share is worth the price, so you must multiply.', F1),
      q('mve-thousands', 'D1', `=${N}*${P}*1000`, 'Your number is 1000 times too big. The shares are given in millions, so shares × price is already in millions.', F1),
      q('mve-millions', 'D1', `=${N}*${P}*1000000`, 'You turned the millions into single kroner. The answer is asked in millions, like the other numbers, so nothing more is multiplied.', F1),
      q('mve-assets-per-share', 'D1', `=${A}/${N}`, 'You divided the assets by the number of shares. That is assets per share, not what the shares are worth on the stock exchange.', F1),
      q('mve-all-assets', 'D1', `=${A}`, 'You used total assets. A part of them belongs to the lenders, and they are book values. The market value comes from the share price.', F1),
      q('mve-minus-book', 'D1', `=${N}*${P}-(${A}-${Db})`, 'You took the book value of equity off. That shows how much more the market pays. The question asks for the whole market value.', F1),
      q('firm-minus-debt', 'D2', `=D1-${Db}`, 'You subtracted the debt. The value of the whole firm belongs to the owners AND the lenders, so the debt is added.', FQ),
      q('firm-plus-assets', 'D2', `=D1+${A}`, dbl, FQ),
      q('firm-debt-twice', 'D2', `=D1+2*${Db}`, 'The debt is counted twice. It is added only once.', FQ),
      q('firm-book-equity', 'D2', `=D1+(${A}-${Db})`, 'You added the book value of equity to the market value of equity. That counts the owners\' part twice, and the debt is missing.', FQ),
      q('q-equity-over-debt', 'D3', `=D1/${Db}`, 'You divided the market value of equity by the debt. Tobin\'s Q compares the value of the whole firm with its assets.', FQ),
      q('q-debt-ratio', 'D3', `=${Db}/${A}`, 'This is only the debt divided by total assets. The market value of the equity is missing on top.', FQ),
      q('q-over-equity', 'D3', '=D2/D1', 'You divided by the market value of equity. Below the line stands what it would cost to replace the assets.', FQ),
      q('q-assets-over-equity', 'D3', `=${A}/D1`, 'You divided total assets by the market value of equity. The value of the whole firm goes on top and total assets below.', FQ),
      q('q-equity-over-less', 'D3', `=(D1-${Db})/(${A}-${Db})`, 'You took the debt off above and below the line. On top the debt must be added, and below stand all the assets.', FQ),
      q('q-over-assets-minus', 'D3', `=(D1+${Db})/(${A}-D1)`, 'You took the market value of equity off the assets. Below the line stand all the assets.', FQ),
      q('q-thousand', 'D3', `=D2/${A}/1000`, 'You divided by 1000 as well. All amounts are in millions already, so they fit together.', FQ),
      // Q worked out on its own: the first answer is not part of the way
      { alt: { D1: `=${N}*${P}`, E1: `=${N}*${P}`, D2: `=E1+${Db}`, D3: `=D2/${A}` },
        names: { E1: 'Market value of equity: number of shares times share price' },
        lib: [
          q('q-is-market-to-book', 'D3', `=E1/(${A}-${Db})`, 'You divided the market value of equity by the BOOK value of equity (total assets minus debt). That is the market-to-book ratio. Tobin\'s Q looks at the whole firm: the debt is added on top, and all assets stand below.', FQ),
          q('q-is-firm-over-book', 'D3', `=(E1+${Db})/(${A}-${Db})`, 'You divided the value of the whole firm by the book value of equity only. Below the line all assets are needed, because the top holds the debt too.', FQ),
        ] },
      { alt: { D2: GONE, E1: `=D1/${A}`, E2: `=${Db}/${A}`, D3: '=E1+E2' },
        names: { E1: 'Market value of equity for each krone of assets', E2: 'Debt for each krone of assets', D3: "Tobin's Q: the two parts added" },
        lib: [
          q('mve-plus-debt', 'D1', `=${N}*${P}+${Db}`, 'You added the debt. That is the value of the whole firm, which you need in the next step. The market value of the EQUITY is only what the shares are worth.', F1),
          q('q-parts-minus', 'D3', '=E1-E2', 'You subtracted the debt part. The debt is a part of the value of the firm, so it is added.', FQ),
          q('q-firm-value', 'D3', `=D1+${Db}`, 'You stopped at the value of the whole firm. Tobin\'s Q is a ratio, so it must still be divided by total assets.', FQ),
        ] },
    ];
  },
  'two-year': (ex, d) => {
    const c = (re) => [d.at(re, 'B'), d.at(re, 'C')];
    const [ca1, ca2] = c(/^Current assets/), [cl1, cl2] = c(/^Current liabilities/), [nfa1, nfa2] = c(/^Net fixed assets/), [ltd1, ltd2] = c(/^Long-term debt/);
    const dep = d.at(/^Depreciation/), int = d.at(/^Interest paid/), newl = d.at(/^New long-term loans/);
    const F1 = 'Owners\' equity = current assets + net fixed assets − current liabilities − long-term debt, all from year 2.', F4 = 'Change in NWC = (current assets − current liabilities) in year 2 minus the same in year 1.', F5 = 'Net capital spending = net fixed assets year 2 − year 1 + depreciation.', F7 = 'Debt repaid = new loans − (long-term debt year 2 − year 1).', F8 = 'Cash flow to creditors = interest paid − (long-term debt year 2 − year 1).';
    const rev = 'You took year 1 minus year 2. A change is always the new year minus the old year.';
    return [
      q('eq-year1', 'D1', `=${ca1}+${nfa1}-${cl1}-${ltd1}`, 'You used the numbers of year 1. The question asks for the equity at the end of year 2.', F1),
      q('eq-change', 'D1', `=(${ca2}+${nfa2}-${cl2}-${ltd2})-(${ca1}+${nfa1}-${cl1}-${ltd1})`, 'You worked out how much the equity changed. The question asks for the equity itself at the end of year 2.', F1),
      q('eq-no-nfa', 'D1', `=${ca2}-${cl2}-${ltd2}`, 'You left out the net fixed assets. The firm owns them too, so they belong in the assets.', F1),
      q('eq-no-ca', 'D1', `=${nfa2}-${cl2}-${ltd2}`, 'You left out the current assets. The firm owns them too, so they belong in the assets.', F1),
      q('eq-nfa-minus-ltd', 'D1', `=${nfa2}-${ltd2}`, 'You used only the long-term parts. Current assets and current liabilities belong in the equity calculation too.', F1),
      q('eq-debt-only', 'D1', `=${cl2}+${ltd2}`, 'This is what the firm owes. The owners\' equity is what is left of the assets after these debts.', F1),
      q('eq-all-added', 'D1', `=${ca2}+${nfa2}+${cl2}+${ltd2}`, 'You added the debts to the assets. Debts belong to the lenders, so they must be subtracted.', F1),
      q('eq-turned', 'D1', `=${cl2}+${ltd2}-${ca2}-${nfa2}`, 'You subtracted the wrong way round: debts minus assets. Equity is assets minus debts.', F1),
      q('eq-plus-dep', 'D1', `=${ca2}+${nfa2}-${cl2}-${ltd2}+${dep}`, 'You added the depreciation. NET fixed assets are already after depreciation, and the balance sheet uses them as they are.', F1),
      q('eq-minus-interest', 'D1', `=${ca2}+${nfa2}-${cl2}-${ltd2}-${int}`, 'You took the interest off. It is a payment during the year and is already in the balance sheet numbers.', F1),
      q('eq-minus-newloans', 'D1', `=${ca2}+${nfa2}-${cl2}-${ltd2}-${newl}`, 'You took the new loans off as well. They are already inside the long-term debt of year 2.', F1),
      q('eq-ltd-year1', 'D1', `=${ca2}+${nfa2}-${cl2}-${ltd1}`, 'You used the long-term debt of year 1. All numbers must come from year 2.', F1),
      q('eq-cl-year1', 'D1', `=${ca2}+${nfa2}-${cl1}-${ltd2}`, 'You used the current liabilities of year 1. All numbers must come from year 2.', F1),
      q('eq-nfa-year1', 'D1', `=${ca2}+${nfa1}-${cl2}-${ltd2}`, 'You used the net fixed assets of year 1. All numbers must come from year 2.', F1),
      q('dnwc-plus-cl', 'D4', `=(${ca2}-${ca1})+(${cl2}-${cl1})`, 'You added the change in current liabilities. Working capital is current assets MINUS current liabilities, so more short-term debt makes it smaller.', F4),
      q('dnwc-sum', 'D4', '=D3+D2', 'You added the working capital of the two years. A change is year 2 minus year 1.', F4),
      q('dnwc-year1', 'D4', '=D2*1', 'This is the working capital of year 1. The question asks how much it changed.', F4),
      q('dnwc-share', 'D4', '=(D3-D2)/D2', 'You divided by the working capital of year 1. The question asks for the change in kroner, not in percent.', F4),
      q('dnwc-ratio', 'D4', '=D3/D2', 'You divided the two years. A change in kroner is a subtraction.', F4),
      q('dnwc-with-ltd', 'D4', `=(${ca2}-${cl2}-${ltd2})-(${ca1}-${cl1}-${ltd1})`, 'You also took the long-term debt off. Working capital uses only the CURRENT items.', F4),
      q('dnwc-all-assets', 'D4', `=(${ca2}+${nfa2}-${cl2})-(${ca1}+${nfa1}-${cl1})`, 'You included the net fixed assets. Working capital uses only the CURRENT items.', F4),
      q('ncs-reversed', 'D5', `=${nfa1}-${nfa2}+${dep}`, `${rev} So the change in net fixed assets has the wrong sign.`, F5),
      q('ncs-reversed-no-dep', 'D5', `=${nfa1}-${nfa2}`, 'You took year 1 minus year 2, and the depreciation is not added.', F5),
      q('ncs-all-reversed', 'D5', `=${nfa1}-${nfa2}-${dep}`, 'The sign is wrong everywhere: you took year 1 minus year 2 and subtracted the depreciation.', F5),
      q('ncs-level-dep', 'D5', `=${nfa2}+${dep}`, 'You did not take off the net fixed assets of year 1. Those assets were already there and were not bought this year.', F5),
      q('ncs-sum', 'D5', `=${nfa2}+${nfa1}+${dep}`, 'You added the two years. The spending comes from the CHANGE: year 2 minus year 1.', F5),
      q('ncs-total-assets', 'D5', `=(${ca2}+${nfa2})-(${ca1}+${nfa1})+${dep}`, 'You used all assets. Net capital spending is only about the FIXED assets.', F5),
      q('ncs-gross', 'D5', `=${nfa2}-${nfa1}+${dep}+D4`, 'You added the change in working capital. That is a separate investment, not spending on fixed assets.', F5),
      q('net-reversed', 'D6', `=${ltd1}-${ltd2}`, `${rev} So the change in long-term debt has the wrong sign.`, 'Net new borrowing = long-term debt year 2 − year 1.'),
      q('net-all-debt', 'D6', `=(${ltd2}+${cl2})-(${ltd1}+${cl1})`, 'You included the current liabilities. Only the LONG-TERM debt belongs here.', 'Net new borrowing = long-term debt year 2 − year 1.'),
      q('net-sum', 'D6', `=${ltd1}+${ltd2}`, 'You added the long-term debt of the two years. You need the change: year 2 minus year 1.', 'Net new borrowing = long-term debt year 2 − year 1.'),
      q('ret-only-start', 'D7', `=${ltd1}+${newl}`, 'This is what the debt would be if nothing was repaid. The debt that is really left at the end of year 2 must still be taken off.', 'Debt repaid = long-term debt year 1 + new loans − long-term debt year 2.'),
      q('ret-new-minus-debt', 'D7', `=${newl}-${ltd2}`, 'You took the whole long-term debt of year 2 off the new loans. The debt that was already there in year 1 is missing.', F7),
      q('ret-debt-minus-new', 'D7', `=${ltd2}-${newl}`, 'You took the new loans off the debt of year 2. That is the old debt that is still left, not what was repaid.', F7),
      q('ret-start-minus-new', 'D7', `=${ltd1}-${newl}`, 'You took the new loans off the debt of year 1. New loans ADD to the debt.', F7),
      q('ret-plus-interest', 'D7', `=${newl}-D6+${int}`, 'You added the interest. Interest is the price of the loan. Paying it does not make the debt smaller.', F7),
      q('ret-minus-change', 'D7', '=-D6', 'You used only the change in long-term debt. New loans were taken in the same year, so more than that was repaid.', F7),
      q('cfc-minus-new', 'D8', `=${int}-${newl}`, 'You took all the new loans off the interest but forgot that a part of the debt was repaid. Repayments are cash to the lenders too.', F8),
      q('cfc-plus-new-loans', 'D8', `=${int}+${newl}`, 'You added the new loans to the interest. New loans are cash that comes IN from the lenders, so they must be taken off, and the repayments added.', F8),
      q('cfc-turned', 'D8', `=D6-${int}`, 'The sign is wrong: you took the interest off the borrowing. Cash TO the lenders is interest minus net new borrowing.', F8),
      q('cfc-no-interest', 'D8', '=-D6', 'You left the interest out. It is the first thing the lenders receive.', F8),
      q('cfc-minus-debt', 'D8', `=${int}-${ltd2}`, 'You took off the whole long-term debt of year 2. Only the CHANGE in the debt is new money from the lenders.', F8),
      q('cfc-all-debt', 'D8', `=${int}-(${ltd2}+${cl2}-${ltd1}-${cl1})`, 'You included the change in current liabilities. Only the long-term debt belongs here.', F8),
      // a column with the changes
      { alt: { E1: `=${ca2}-${ca1}`, E2: `=${nfa2}-${nfa1}`, E3: `=${cl2}-${cl1}`, D4: '=E1-E3', D5: `=E2+${dep}` },
        names: { E1: 'Change in current assets: year 2 minus year 1', E2: 'Change in net fixed assets: year 2 minus year 1', E3: 'Change in current liabilities: year 2 minus year 1', D4: 'Change in net working capital: change in current assets minus change in current liabilities', D5: 'Net capital spending: change in net fixed assets plus depreciation' },
        lib: [
          q('col-reversed-ca', 'E1', `=${ca1}-${ca2}`, rev, 'Change in current assets = year 2 − year 1.'),
          q('col-reversed-cl', 'E3', `=${cl1}-${cl2}`, rev, 'Change in current liabilities = year 2 − year 1.'),
          q('col-reversed-nfa', 'E2', `=${nfa1}-${nfa2}`, rev, 'Change in net fixed assets = year 2 − year 1.'),
          q('col-plus', 'D4', '=E1+E3', 'You added the change in current liabilities. Working capital is current assets MINUS current liabilities, so it must be subtracted.', F4),
          q('col-dep-minus', 'D5', `=E2-${dep}`, 'You subtracted the depreciation. It made the net fixed assets smaller without any money coming in, so it must be added back.', F5),
        ] },
      // depreciation added to the assets of year 2 first
      { alt: { E1: `=${nfa2}+${dep}`, E2: `=${nfa1}`, D5: '=E1-E2' },
        names: { E1: 'Net fixed assets of year 2 with the depreciation added back', E2: 'Net fixed assets of year 1, as they are' },
        lib: [
          q('dep-both-years', 'E2', `=${nfa1}+${dep}`, 'You added the depreciation to year 1 as well. Then it cancels out when you subtract. The depreciation of year 2 only lowered the assets of year 2.', 'Use the net fixed assets of year 1 as they are.'),
          q('dep-wrong-year', 'D5', { E1: `=${nfa2}`, E2: `=${nfa1}+${dep}`, D5: '=E1-E2' }, 'You added the depreciation to year 1 instead of year 2, so in the end it is subtracted. It lowered the assets of year 2, so it must be added there.', F5),
        ] },
      // totals first
      { alt: { E1: `=${ca2}+${nfa2}`, E2: `=${cl2}+${ltd2}`, D1: '=E1-E2' },
        names: { E1: 'Total assets, year 2: current assets plus net fixed assets', E2: 'Total debt, year 2: current liabilities plus long-term debt' },
        lib: [
          q('tot-dep', 'E1', `=${ca2}+${nfa2}-${dep}`, 'You took the depreciation off. NET fixed assets already have it taken off.', 'Total assets = current assets + net fixed assets.'),
          q('tot-debt-ltd', 'E2', `=${ltd2}`, 'You used only the long-term debt. The current liabilities are owed too.', 'Total debt = current liabilities + long-term debt.'),
          q('tot-debt-new', 'E2', `=${cl2}+${ltd2}+${newl}`, 'You added the new loans once more. They are already inside the long-term debt of year 2.', 'Total debt = current liabilities + long-term debt.'),
          q('tot-debt-int', 'E2', `=${cl2}+${ltd2}+${int}`, 'You added the interest. It was paid during the year, so it is not owed any more.', 'Total debt = current liabilities + long-term debt.'),
        ] },
      // old debt plus new loans minus what is left
      { alt: { E1: `=${ltd1}+${newl}`, D7: `=E1-${ltd2}`, D8: `=${int}+D7-${newl}` },
        names: { E1: 'Debt if nothing had been repaid: long-term debt of year 1 plus the new loans', D7: 'Long-term debt repaid: the debt if nothing had been repaid minus the debt that is left in year 2', D8: 'Cash flow to creditors: interest paid plus debt repaid minus new loans' },
        lib: [
          q('left-turned', 'D7', `=${ltd2}-E1`, 'You subtracted the wrong way round, so the repayment has the wrong sign. Take what is left at the end away from what there would have been.', 'Debt repaid = long-term debt year 1 + new loans − long-term debt year 2.'),
          q('creditors-minus-both', 'D8', `=${int}-D7-${newl}`, 'You subtracted the repayments. Money paid back is cash TO the lenders, so it must be added.', 'Cash flow to creditors = interest + debt repaid − new loans.'),
          q('creditors-plus-both', 'D8', `=${int}+D7+${newl}`, 'You added the new loans. They are cash that comes IN from the lenders, so they must be subtracted.', 'Cash flow to creditors = interest + debt repaid − new loans.'),
        ] },
    ];
  },
};

// ---- round 2 ----
// Still more mistakes: words read wrongly, home-made shortcuts, methods from another chapter. OWN = entries that are
// looked for only in the cell of their own step. DROP = entries whose place is taken by more exact ones.
const OWN = { dupont: ['assets-over-debt'], income: ['ebit-tax-on-sales', 'ebt-tax-rate-off', 'ebit-after-tax'], 'cf-identity': ['cfs-only-new', 'cfs-from-operations', 'cfs-from-assets', 'cfs-is-interest'], lump: ['factor-power-on-rate'] }, DROP = {};
const NEW = {
  'cf-identity': (ex, d) => {
    const ocf = d.at(/Cash flow from operations/), capex = d.at(/fixed assets/), dnwc = d.at(/working capital/),
      int = d.at(/Interest paid/), div = d.at(/Dividends paid/), neq = d.at(/New shares/);
    const FA = 'Cash flow from assets = cash from operations − net spending on fixed assets − change in working capital.', FS = 'Cash flow to shareholders = dividends paid − new shares sold.', FC = 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.';
    const FB = 'Net new borrowing = interest paid − cash flow to creditors, where cash flow to creditors = cash flow from assets − cash flow to shareholders.';
    return [
      q('cfa-all-payments-off', 'D1', `=${ocf}-${capex}-${dnwc}-${int}-${div}`, 'You took off every payment in the list, also the interest and the dividends. These two are what the lenders and the owners GET out of the cash flow from assets, so they are not taken off before it.', FA),
      q('cfa-minus-int-only', 'D1', `=${ocf}-${int}`, 'You took the interest off the cash from operations and left out the investments. Interest goes to the lenders later. The assets themselves use up cash through fixed assets and working capital.', FA),
      q('cfa-minus-div-only', 'D1', `=${ocf}-${div}`, 'You took the dividends off the cash from operations and left out the investments. Dividends go to the owners later. The assets themselves use up cash through fixed assets and working capital.', FA),
      q('cfs-plus-new', 'D2', `=${div}+${neq}`, 'You added the new shares to the dividends. When shareholders buy new shares they GIVE money to the firm, so it must be taken off what they received.', FS),
      q('cfs-only-new', 'D2', `=${neq}`, 'You used only the new shares sold. The dividends are the money that the shareholders received, and they are missing.', FS),
      q('cfs-is-interest', 'D2', `=${int}`, 'You used the interest as the cash flow to shareholders. Interest goes to the LENDERS. The shareholders receive the dividends.', FS),
      q('cfs-from-operations', 'D2', `=${ocf}-${div}`, 'You took the dividends off the cash from operations. That is what the firm keeps. The cash flow to shareholders is only what the owners themselves received.', FS),
      q('cfs-from-assets', 'D2', `=D1-${div}`, 'You took the dividends off the cash flow from assets. That is what is left for the lenders. The cash flow to shareholders is only what the owners themselves received.', FS),
      q('cfc-minus-interest-too', 'D3', `=D1-D2-${int}`, 'You took off the interest here too. Interest is money that the lenders RECEIVE, so it is a part of the cash flow to creditors. It comes in only in the next step.', FC),
      q('cfc-minus-interest', 'D3', `=D1-${int}`, 'You took the interest off the cash flow from assets. The lenders get what is left after the SHAREHOLDERS got their part, so the dividends must be taken off here.', FC),
      q('nnb-is-interest', 'D4', `=${int}`, 'You took the interest itself as the new borrowing. Interest is what the loans cost. New borrowing is the money that must be borrowed to be able to make all the payments.', FB),
      q('nnb-payouts-only', 'D4', `=${int}+D2`, 'You added what the lenders and the owners were paid. A part of this was covered by the cash flow from assets, so only the rest had to be borrowed.', 'Net new borrowing = interest + cash flow to shareholders − cash flow from assets.'),
      q('nnb-investment', 'D4', `=${capex}+${dnwc}`, 'You took the whole investment as the new borrowing. A part of the investment was paid with the cash from operations, and the interest and the dividends needed cash too.', FB),
      q('nnb-capex-gap', 'D4', `=${capex}-${ocf}`, 'You compared only the spending on fixed assets with the cash from operations. Working capital, interest and dividends needed cash too.', FB),
    ];
  },
  'dupont': (ex, d) => {
    if (!d.has(/Debt per krone/)) {
      const NI = d.at(/Net income/), S = d.at(/Sales/), TA = d.at(/Total assets/), TE = d.at(/Total equity/);
      const F1 = 'Profit margin = net income / sales.', F2 = 'Total asset turnover = sales / total assets.', F3 = 'Equity multiplier = total assets / total equity.', F4 = 'ROE = profit margin × asset turnover × equity multiplier.';
      return [
        q('margin-over-equity', 'D1', `=${NI}/${TE}`, 'You divided by the equity. That is already the whole return on equity. The profit margin compares the profit with the sales.', F1),
        q('margin-one-minus', 'D1', `=1-${NI}/${S}`, 'You took 1 minus the margin. That is the part of the sales that goes to costs. The profit margin is the part that is left as profit.', F1),
        q('margin-loss', 'D1', `=${S}-${NI}`, 'You subtracted the two amounts. A margin is a share: how much of each krone of sales is left as profit. So you must divide.', F1),
        q('turnover-debt', 'D2', `=${S}/(${TA}-${TE})`, 'You divided the sales by the debt. The turnover asks how much ALL the assets sell for, however they are paid for.', F2),
        q('turnover-days', 'D2', `=365*${TA}/${S}`, 'You worked out how many days of sales the assets stand for. The turnover is the number of times: sales for each krone of assets.', F2),
        q('multiplier-sales', 'D3', `=${S}/${TE}`, 'You put the sales on top. The equity multiplier shows how much of the ASSETS stand on each krone of equity, so it has nothing to do with sales.', F3),
        q('multiplier-plus-one', 'D3', `=1+${TA}/${TE}`, 'You added 1. You add 1 only when you start from debt divided by equity. Total assets already hold both the debt and the equity.', F3),
        q('multiplier-debt-share', 'D3', `=(${TA}-${TE})/${TA}`, 'You worked out the share of the assets that is paid with debt. The multiplier divides ALL assets by the equity.', F3),
        q('roe-average', 'D4', '=(D1+D2+D3)/3', 'You took the average of the three parts. They are steps of one chain: profit per sale, sales per asset, assets per krone of equity. A chain is multiplied.', F4),
        q('roe-mixed-plus', 'D4', '=D1*D2+D3', 'You added the equity multiplier. It says how many kroner of assets each krone of equity holds, so the return on the assets must be MULTIPLIED by it.', F4),
        q('roe-times-100', 'D4', '=D1*D2*D3*100', 'You multiplied by 100. The cell should hold the plain fraction, and the % format shows it as a percent.', 'Leave out the *100.'),
        q('roe-margin-over', 'D4', '=D1/D2*D3', 'You divided by the asset turnover. More sales for each krone of assets give the owners MORE profit, so you must multiply by it.', F4),
      ];
    }
    const S = d.at(/Sales/), TA = d.at(/Total assets/), DE = d.at(/Debt per krone/), ROE = d.at(/Return on equity/);
    const F1 = 'Equity multiplier = 1 + debt per krone of equity.', F2 = 'Total equity = total assets / equity multiplier.', F3 = 'Net income = return on equity × total equity.';
    const as = 'The number in the question is the debt for EACH krone of equity, not the debt of the whole firm.';
    return [
      q('sales-over-equity', 'D1', `=${S}/(${TA}/(1+${DE}))`, 'You put the sales on top. The equity multiplier shows how much of the ASSETS stand on each krone of equity, so it has nothing to do with sales.', F1),
      q('multiplier-with-roe', 'D1', `=(1+${DE})*${ROE}`, 'You multiplied by the return on equity. The multiplier only tells how the assets are paid for. The return comes in later, for the net income.', F1),
      q('multiplier-squared', 'D1', `=(1+${DE})^2`, 'You used the multiplier two times. For each krone of equity there is 1 krone of equity plus the debt, and that is already the whole multiplier.', F1),
      q('equity-one-share', 'D2', `=${TA}*(1-${DE})`, `You took 1 minus the debt number as the owners' share. ${as} So it is not a share of the assets.`, F2),
      q('equity-from-roe', 'D2', `=${TA}*${ROE}`, 'You multiplied total assets by the return on equity. The return is what the owners EARN on their equity. It does not say how much equity there is.', F2),
      q('income-minus-equity', 'D3', `=D2*(1-${ROE})`, 'You took the return away from the equity. The net income IS the return: it is the percentage of the equity itself.', F3),
      q('income-sales-minus', 'D3', `=${S}-D2`, 'You subtracted the equity from the sales. Net income is the profit of the year. Here it can only be found from what the owners earn on their equity.', F3),
      q('income-assets-minus-debt-share', 'D3', `=${ROE}*(${TA}-${S})`, 'You used total assets minus sales as the equity. Sales are what the firm sold in a year. They do not say who paid for the assets.', F3),
      q('income-over-multiplier-twice', 'D3', `=${ROE}*D2/D1`, 'You divided by the equity multiplier once more. The equity was already found by dividing total assets by it.', F3),
      // the equity first, then the multiplier from it
      { alt: { E5: `=${TA}/(1+${DE})`, D1: `=${TA}/E5`, D2: '=E5' },
        names: { E5: 'Total equity: total assets divided by (1 + debt per krone of equity)', D1: 'Equity multiplier: total assets divided by total equity' },
        lib: [
          q('ratio-as-total-debt', 'E5', `=${TA}-${DE}`, `You took the debt number off total assets, as if it was all the debt of the firm. ${as} So there is 1 krone of equity and that many kroner of debt in every little pile of assets.`, 'Total equity = total assets / (1 + debt per krone of equity).'),
          q('ratio-as-share', 'E5', `=${TA}-${TA}*${DE}`, `You used the debt number as a share of total assets. ${as}`, 'Total equity = total assets / (1 + debt per krone of equity).'),
          q('equity-over-ratio', 'E5', `=${TA}/${DE}`, 'You divided total assets by the debt per krone of equity. The assets hold the debt AND the krone of equity itself, so the 1 is missing.', 'Total equity = total assets / (1 + debt per krone of equity).'),
          q('multiplier-over-debt-amount', 'D1', `=${TA}/(${TA}-E5)`, 'You divided total assets by the debt. The equity multiplier divides them by the equity.', 'Equity multiplier = total assets / total equity.'),
          q('multiplier-debt-over-equity', 'D1', `=(${TA}-E5)/E5`, 'You divided the debt by the equity. That is only the number from the question again. The multiplier puts ALL assets on top.', 'Equity multiplier = total assets / total equity.'),
        ] },
    ];
  },
  'income': (ex, d) => {
    const S = d.at(/Sales/), C = d.at(/Cost of goods/), SA = d.at(/Selling/), Dp = d.at(/Depreciation/), I = d.at(/Interest paid/), T = d.at(/Tax rate/);
    const F1 = 'EBIT = sales − cost of goods sold − selling and administration − depreciation.', F3 = 'Tax = (EBIT − interest) × tax rate, and zero if there is a loss.', F4 = 'Net income = profit before tax − tax.', F5 = 'OCF = EBIT + depreciation − tax.';
    return [
      // the same slip with every number typed by hand
      q('ni-only-tax-typed', 'D4', `=(${[S, C, SA, Dp, I].map((c) => parseFloat(String(d.raw[c]).replace(/,/g, ''))).join('-')})*${parseFloat(d.raw[T]) / 100}`, 'This is only the tax: the profit before tax times the tax rate. The tax goes to the state. Net income is what is LEFT for the owners after it.', F4),
      q('ni-only-tax', 'D4', '=D3', 'This is only the tax: the profit before tax times the tax rate. The tax goes to the state. Net income is what is LEFT for the owners after it.', F4),
      q('ebit-whole-column', 'D1', `=${S}-SUM(${C}:${T})`, 'You took off the whole column below the sales, also the interest. EBIT means earnings BEFORE interest and taxes, so only the first three costs belong here.', F1),
      q('ebit-dep-twice', 'D1', `=${S}-${C}-${SA}-2*${Dp}`, 'You took the depreciation off twice. It is one cost of the year, so it counts once.', F1),
      q('ebit-tax-on-sales', 'D1', `=${S}*(1-${T})-${C}-${SA}-${Dp}`, 'You took tax off the sales. Tax is paid on the profit, not on the sales, and EBIT is the profit BEFORE any tax.', F1),
      q('ebit-only-interest-off', 'D1', `=${S}-${I}`, 'You only took the interest off the sales. EBIT is BEFORE interest, and the costs of running the firm must be taken off instead.', F1),
      q('ebt-turned', 'D2', `=${I}-D1`, 'You subtracted the wrong way round: interest minus EBIT. The interest is a cost, so it is taken off the profit.', 'Profit before tax = EBIT − interest.'),
      q('ebt-tax-rate-off', 'D2', `=D1*(1-${T})`, 'You took the tax off EBIT here and left the interest out. The lenders are paid first, and tax is paid only on what is left after the interest.', 'Profit before tax = EBIT − interest.'),
      q('tax-minus-interest', 'D3', `=D1*${T}-${I}`, 'You took the whole interest off the TAX. The interest makes the profit smaller, not the tax itself. The tax falls only by the tax rate times the interest.', F3),
      q('tax-one-plus', 'D3', `=D2*${T}/(1+${T})`, 'You worked the tax out as if it was already inside the profit, like VAT in a price. The profit before tax has no tax in it, so the tax is simply the rate times this profit.', F3),
      q('ni-tax-times', 'D4', `=D2*D3`, 'You multiplied the profit by the tax. The tax is an amount of money that is paid out, so it is subtracted.', F4),
      q('ni-sales-times', 'D4', `=${S}*(1-${T})`, 'You only took the tax rate off the sales. Net income is the profit that is left after ALL costs, the interest and the tax.', 'Net income = EBIT − interest − tax.'),
      q('ni-of-ebitda', 'D4', `=(${S}-${C}-${SA})*(1-${T})`, 'You took tax off the profit before depreciation and interest. Both are costs that must be taken off before the tax.', 'Net income = EBIT − interest − tax.'),
      q('ocf-minus-ni', 'D5', `=D1+${Dp}-D4`, 'You subtracted the net income. The cash that leaves the firm here is the TAX. Net income is not a payment.', F5),
      q('ocf-dep-tax', 'D5', `=D4+${Dp}*(1-${T})`, 'You added only the part of the depreciation that is left after tax. No cash was paid for the depreciation at all, so all of it is added back, and the interest too.', 'OCF = net income + depreciation + interest.'),
      q('ocf-dep-shield', 'D5', `=D4+${Dp}*${T}`, 'You added only the tax that the depreciation saves. No cash was paid for the depreciation at all, so all of it is added back, and the interest too.', 'OCF = net income + depreciation + interest.'),
      q('ocf-sales-minus-tax', 'D5', `=${S}-D3`, 'You only took the tax off the sales. The goods and the salaries were paid with cash too, so these costs must also be taken off.', F5),
      q('ocf-only-addback', 'D5', `=${Dp}+${I}`, 'You added up only the two amounts that are put back. They are added TO the net income.', 'OCF = net income + depreciation + interest.'),
      q('ocf-tax-instead-ni', 'D5', `=D3+${Dp}`, 'You added the depreciation to the tax. The tax is money that leaves the firm. Start from the profit instead.', F5),
      q('ocf-minus-both', 'D5', `=D4-${Dp}-${I}`, 'You subtracted the depreciation and the interest again. Both are already taken off in the net income. To get back to the cash from running the firm they must be ADDED.', 'OCF = net income + depreciation + interest.'),
    ];
  },
  'lump': (ex, d) => {
    const r = d.at(/per year/), n = d.at(/Years/), N = +d.raw[n], FG = 'Growth factor = (1 + yearly rate)^years.', out = [];
    const isFv = d.has(/Amount today/), A = isFv ? d.at(/Amount today/) : d.at(/Amount needed later/), sg = isFv ? '*' : '/';
    const F = isFv ? 'Future value = amount today × (1 + yearly return)^years.' : 'Present value = amount needed later / (1 + yearly interest)^years.', a = (id, w, why, fix = F) => out.push(q((isFv ? 'fv-' : 'pv-') + id, 'D2', w, why, fix));
    // the years cut into two parts, the last part with simple interest
    const cuts = [...new Set([5, 10, 15, 20, 25, N - 5, N - 10, Math.floor(N / 2), Math.ceil(N / 2)])].filter((k) => k > 0 && k < N - 1);
    cuts.forEach((k) => a(`two-parts-${k}`, `=${A}${sg}(1+${r})^${k}${sg}(1+${r}*${N - k})`, 'You cut the years into two parts. For the first years you used a power, and that is right. For the last years you used simple interest: 1 + rate × years. In these years interest is also earned on the interest, so they need a power too.', 'Use the power for the last years as well: (1 + rate)^(these years). It is even easier to do all the years in one step.'));
    a('half-time', `=${A}${sg}(1+${r})^(${n}/2)`, 'You used only half of the years, as an average. That is a shortcut for money that is paid in little by little. Here one amount stands in the account for ALL the years.');
    a('annuity-too', `=${isFv ? 'FV' : 'PV'}(${r},${n},-${A},-${A})`, 'You also put the amount in the place for a payment that is made every year. Here there is only one single amount, so the yearly payment must be 0.');
    a('annuity-split', `=${isFv ? 'FV' : 'PV'}(${r},${n},-${A}/${n})`, 'You split the amount into equal yearly parts and used the function for a payment every year. Here the whole amount is paid at one single time.');
    a('quarterly', `=${A}${sg}(1+${r}/4)^(${n}*4)`, 'You added interest four times a year. The question gives a rate per year, so the interest is added once a year.');
    a('percent-as-whole', `=${A}${sg}(1+${r}*100)^${n}`, 'You used the percent as a whole number. Then the money would grow many times over every year. The rate is a small part of 1, and the cell already holds it like that.');
    a('add-factor', `=${A}+(1+${r})^${n}`, 'You added the growth factor to the amount. The factor says how many TIMES bigger the money gets, so it must be used with times and divided by.');
    if (isFv) {
      a('plus-amount', `=${A}+${A}*(1+${r})^${n}`, 'You added the amount one more time. The growth factor starts with a 1, so the money you put in is already inside.');
      a('interest-simple-only', `=${A}*${r}*${n}`, 'This is only the interest, and it is simple interest: the same amount every year. The money that was put in is missing, and so is the interest on interest.');
      a('interest-one-year', `=${A}*${r}`, 'This is the interest of one single year. The money stays for many years, and the interest also earns interest.');
      a('amount-times-years', `=${A}*${n}`, 'You multiplied the amount by the years, as if it was paid in again every year. It is put in only once and then grows with the return.');
      a('simple-and-one', `=${A}*(1+${r})+${A}*${r}*(${n}-1)`, 'You gave the money the same interest in every year. The interest also earns interest, so the amount must grow by a percentage of ALL the money each year.');
    } else {
      a('minus-future-interest', `=${A}-${A}*((1+${r})^${n}-1)`, 'You worked out the interest on the GOAL and took it off. The interest is earned on the smaller amount that is put in today, so you must divide instead.');
      a('power-on-rate', `=${A}/(1+${r}^${n})`, 'The power stands only on the rate. The whole bracket (1 + rate) grows every year, so the power must stand on the bracket.');
      a('perpetuity-back', `=${A}/${r}/(1+${r})^${n}`, 'You divided by the rate as well. Amount / rate is for a payment that comes every year for ever. Here there is one single amount.');
      a('minus-one-year-interest', `=${A}-${A}*${r}`, 'You took one year of interest off the goal. The money stays for many years, and you must divide by (1 + rate) once for each year.');
    }
    out.push(
      q('factor-power-on-rate', 'D1', `=1+${r}^${n}`, 'The power stands only on the rate. The whole bracket (1 + rate) grows every year, so the power must stand on the bracket.', FG),
      q('factor-swapped', 'D1', `=${n}^(1+${r})`, 'You swapped the two numbers of the power. The bracket (1 + rate) is multiplied by itself once for each year, so the years stand on top.', FG),
      q('factor-continuous', 'D1', `=EXP(${r}*${n})`, 'You used EXP, which adds interest all the time. In the question the interest is added once a year.', FG));
    return out;
  },
  'ratios': (ex, d) => {
    const c = (x) => d.at(new RegExp('^' + x + '$'));
    const sales = c('Sales'), cogs = c('COGS'), ebit = c('EBIT'), int = c('Interest'), ni = c('Net income'), ta = c('Total assets'), ca = c('Current assets'), inv = c('Inventory'), rec = c('Receivables'), cash = c('Cash'), cl = c('Current liabilities'), te = c('Total equity');
    const debt = `(${ta}-${te})`;
    const M = {
      'Current ratio': ['Current ratio = current assets / current liabilities.', [
        ['share-of-both', `=${ca}/(${ca}+${cl})`, 'You divided by the two amounts together. The current ratio asks how many times the current assets can pay the current liabilities, so only the liabilities stand below.'],
        ['cl-share', `=${cl}/${ta}`, 'You compared the current liabilities with total assets. The current ratio asks if the CURRENT assets are enough to pay them.'],
        ['cl-and-equity', `=${ca}/(${cl}+${te})`, 'You also put the equity below the line. The owners\' money never has to be paid back soon, so only the current liabilities belong there.']]],
      'Quick ratio': ['Quick ratio = (current assets − inventory) / current liabilities.', [
        ['total-assets', `=(${ta}-${inv})/${cl}`, 'You started from total assets. Buildings and machines cannot pay a bill quickly, so only the CURRENT assets belong on top.'],
        ['rec-only', `=${rec}/${cl}`, 'You used only the receivables. All current assets except the inventory belong on top, also the cash.'],
        ['all-listed-out', `=(${ca}-${inv}-${rec}-${cash})/${cl}`, 'You took out everything that is listed. Receivables and cash can pay bills quickly, so only the inventory is taken out.'],
        ['inv-both', `=(${ca}-${inv})/(${cl}-${inv})`, 'You took the inventory off below the line too. The inventory is an asset. It is no part of the debts.'],
        ['over-equity', `=(${ca}-${inv})/${te}`, 'You divided by the equity. The quick ratio asks if the debts that must be paid SOON can be paid.']]],
      'Cash ratio': ['Cash ratio = cash / current liabilities.', [
        ['rec', `=${rec}/${cl}`, 'You used the receivables. That is money the customers still owe the firm. The cash ratio counts only the cash the firm already has.'],
        ['over-equity', `=${cash}/${te}`, 'You divided by the equity. The cash ratio asks how much of the debts that must be paid soon the cash can cover.'],
        ['listed-parts', `=(${inv}+${rec}+${cash})/${cl}`, 'You added inventory and receivables to the cash. The cash ratio is the strictest one: only the cash itself counts.'],
        ['over-interest', `=${cash}/${int}`, 'You divided by the interest. The cash ratio compares the cash with all the debts that must be paid soon.']]],
      'Total asset turnover': ['Total asset turnover = sales / total assets.', [
        ['gross', `=(${sales}-${cogs})/${ta}`, 'You took the cost of the goods off the sales. Turnover is about how much is SOLD, not about how much is earned.'],
        ['over-debt', `=${sales}/${debt}`, 'You divided by the debt. The turnover asks how much ALL the assets sell for, however they are paid for.'],
        ['days', `=365*${ta}/${sales}`, 'You worked out how many days of sales the assets stand for. The question asks for the number of times: sales for each krone of assets.'],
        ['over-inventory', `=${sales}/${inv}`, 'You divided by the inventory. This turnover is about ALL the assets of the firm.']]],
      'Inventory turnover': ['Inventory turnover = COGS / inventory.', [
        ['inv-and-rec', `=${cogs}/(${inv}+${rec})`, 'You added the receivables to the inventory. Receivables are goods that are already sold, so they are not in the inventory any more.'],
        ['over-cl', `=${cogs}/${cl}`, 'You divided by the current liabilities. Inventory turnover asks how often the INVENTORY is sold in a year.'],
        ['ebit', `=${ebit}/${inv}`, 'You used EBIT on top. The goods leave the inventory at what they cost, so the cost of goods sold belongs there.'],
        ['over-total', `=${cogs}/${ta}`, 'You divided by total assets. Inventory turnover asks how often the INVENTORY is sold in a year.'],
        ['months', `=12*${inv}/${cogs}`, 'You worked out how many months the goods lie in the inventory. The question asks how many TIMES it is sold in a year.'],
        ['days-360', `=360*${inv}/${cogs}`, 'You worked out how many days the goods lie in the inventory. The question asks how many TIMES it is sold in a year.']]],
      'Receivables turnover': ['Receivables turnover = sales / receivables.', [
        ['rec-off', `=(${sales}-${rec})/${rec}`, 'You took the receivables off the sales first. All the sales belong on top: the ratio asks how often this money is collected in a year.'],
        ['over-equity', `=${sales}/${te}`, 'You divided by the equity. The ratio asks how often the money that customers owe is collected, so the receivables stand below.']]],
      'Total debt ratio': ['Total debt ratio = (total assets − total equity) / total assets.', [
        ['minus-cl', `=(${ta}-${cl})/${ta}`, 'You took the current liabilities off total assets. They are a part of the DEBT. To find all the debt you take off the equity.'],
        ['over-ca', `=${debt}/${ca}`, 'You divided the debt by the current assets. The total debt ratio asks how big a part of ALL the assets is paid with debt.'],
        ['equity-over-debt', `=${te}/${debt}`, 'You divided the equity by the debt. The total debt ratio divides the debt by total assets.'],
        ['multiplier', `=${ta}/${te}`, 'You worked out the equity multiplier: assets for each krone of equity. The total debt ratio asks how big a part of the assets is paid with debt.'],
        ['times-100', `=${debt}/${ta}*100`, 'You multiplied by 100. The ratio is asked as a plain number, a part of 1.']]],
      'Debt-equity ratio': ['Debt-equity ratio = (total assets − total equity) / total equity.', [
        ['minus-cl', `=(${ta}-${cl})/${te}`, 'You took the current liabilities off total assets. They are a part of the DEBT. To find all the debt you take off the equity.'],
        ['over-cl', `=${debt}/${cl}`, 'You divided the debt by the current liabilities. The ratio compares the debt with the owners\' money, so the equity stands below.'],
        ['current-assets', `=(${ca}-${te})/${te}`, 'You started from the current assets. All the debt is TOTAL assets minus the equity.'],
        ['interest', `=${int}/${te}`, 'You used the interest. That is the yearly price of the debt. The ratio needs the debt itself.'],
        ['times-100', `=${debt}/${te}*100`, 'You multiplied by 100. The ratio is asked as a plain number: kroner of debt for each krone of equity.']]],
      'Equity multiplier': ['Equity multiplier = total assets / total equity.', [
        ['over-ca', `=${ta}/${ca}`, 'You divided by the current assets. The multiplier asks how many kroner of assets stand on each krone of EQUITY.'],
        ['over-cl', `=${ta}/${cl}`, 'You divided by the current liabilities. The multiplier asks how many kroner of assets stand on each krone of EQUITY.'],
        ['one-plus-share', `=1+${debt}/${ta}`, 'You added 1 to the debt as a share of total ASSETS. The shortcut 1 + ... works only with the debt divided by the equity.']]],
      'Times interest earned': ['Times interest earned = EBIT / interest.', [
        ['gross-less', `=(${sales}-${cogs}-${int})/${int}`, 'You used the gross profit minus the interest. The ratio uses EBIT, the profit after all costs of running the firm and BEFORE the interest.'],
        ['share-left', `=1-${int}/${ebit}`, 'You worked out the part of EBIT that is left after the interest. The ratio asks how many TIMES EBIT can pay the interest.']]],
      'Profit margin': ['Profit margin = net income / sales.', [
        ['over-ebit', `=${ni}/${ebit}`, 'You divided by EBIT. The profit margin asks how much is left of each krone of SALES.'],
        ['interest-off-twice', `=(${sales}-${cogs}-${ebit})/${sales}`, 'You used the costs between the gross profit and EBIT. The margin needs the profit that is left at the very end: the net income.'],
        ['over-sales-less', `=${ni}/(${sales}-${ni})`, 'You took the net income off the sales below the line. The margin is a part of ALL the sales.'],
        ['over-ca', `=${ni}/${ca}`, 'You divided by the current assets. The profit margin asks how much is left of each krone of SALES.']]],
      'Return on assets (ROA)': ['Return on assets = net income / total assets.', [
        ['ebt', `=(${ebit}-${int})/${ta}`, 'You used the profit before tax (EBIT minus interest). The return uses net income, which is after tax.'],
        ['over-cl', `=${ni}/${cl}`, 'You divided by the current liabilities. The return on assets divides by all the assets.'],
        ['gross', `=(${sales}-${cogs})/${ta}`, 'You used the gross profit. All the other costs, the interest and the tax must also be paid, so use net income.'],
        ['double', `=${ni}/(${ta}+${ca})`, 'You added the current assets to total assets. They are already inside, so they are counted twice.'],
        ['ni-minus-int', `=(${ni}-${int})/${ta}`, 'You took the interest off net income. It is already taken off there, so it is counted twice.']]],
      'Return on equity (ROE)': ['Return on equity = net income / total equity.', [
        ['plus-int', `=(${ni}+${int})/${te}`, 'You added the interest back. The interest goes to the lenders. The owners only get the net income.'],
        ['equity-and-cl', `=${ni}/(${te}+${cl})`, 'You added the current liabilities to the equity. They are money that others have lent to the firm. ROE uses only the owners\' money.'],
        ['ta-minus-cl', `=${ni}/(${ta}-${cl})`, 'You used total assets minus the current liabilities as the equity. There is long-term debt too, so use the total equity from the table.'],
        ['over-ca', `=${ni}/${ca}`, 'You divided by the current assets. ROE asks what the owners earn on their own money, the equity.'],
        ['gross', `=(${sales}-${cogs})/${te}`, 'You used the gross profit. The owners only get what is left after all costs, the interest and the tax.'],
        ['ni-minus-int', `=(${ni}-${int})/${te}`, 'You took the interest off net income. It is already taken off there, so it is counted twice.']]],
    };
    const out = [];
    ex.answers.forEach((x, i) => { const key = x.label.replace(/ \((times|%)\)$/, ''); if (M[key]) M[key][1].forEach(([id, w, why]) => out.push(q(`${key.toLowerCase().replace(/[^a-z]+/g, '-')}2-${id}`, 'D' + (i + 1), w, why, M[key][0]))); });
    return out;
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/Amount lent/), r = d.at(/Interest per year/), n = d.at(/Years/);
    const FA = 'Contract A: the amount lent grows by the full rate every year, with interest on the interest, for all the years.', FB = 'Contract B = amount lent × (1 + rate × years).', FC = 'Interest on interest = compound final amount − simple final amount.';
    const once = 'You took the rate only ONCE of all the simple interest. The interest of the first year earns interest again in every later year, and that new interest earns interest too. So a single percentage is far too little.';
    return [
      q('comp-interest-all-years', 'D1', `=${P}*(1+${r}*${n})+${P}*${r}*${n}*${r}*${n}`, 'You let ALL the simple interest earn interest for all the years. But the interest of each year only starts to earn after that year, and then it grows with a power.', FA),
      q('comp-simple-first-then', 'D1', `=${P}*(1+${r})+${P}*(1+${r})*${r}*(${n}-1)`, 'You added interest to the loan once, after the first year. After that you used the same interest every year. In contract A the interest is added to the loan after EVERY year.', FA),
      q('comp-rule-72', 'D1', `=${P}*2^(${n}*${r}*100/72)`, 'You used the rule of 72 to count how often the money doubles. That rule is only a rough guess, so the result is close but not exact.', FA),
      q('comp-half-time', 'D1', `=${P}*(1+${r})^(${n}/2)`, 'You used only half of the years, as an average. The amount is lent for ALL the years, so all of them belong in the power.', FA),
      q('simp-half-time', 'D2', `=${P}*(1+${r}*${n}/2)`, 'You used only half of the years. In contract B the full interest of the original amount is paid for EVERY year.', FB),
      q('simp-year-by-step', 'D2', `=${P}*(1+${r}/${n}*${n})`, 'You shared one year of interest over all the years. The rate is per YEAR, so every year brings the full interest.', FB),
      q('simp-interest-once', 'D2', `=${P}+${P}*${r}*${n}*${r}`, 'You used the rate twice. The yearly interest is the amount lent times the rate, one time. Then it is multiplied by the years.', FB),
      q('ioi-simple-half', 'D3', `=${P}*${r}*${n}*${r}*${n}/2`, 'You let the simple interest earn simple interest for half of the time. The interest on interest earns interest too, year after year, so this shortcut gives too little.', FC),
      q('ioi-first-year', 'D3', `=${P}*${r}*${r}`, 'This is only the interest on the interest of the first year, and only for one year. All the later years are missing.', FC),
      q('ioi-half', 'D3', '=(D1-D2)/2', 'You took half of the difference, as an average. The question asks for the whole difference between the two contracts.', FC),
      // the interest on interest as its own cell
      { alt: { E9: `=FV(${r},${n},0,-${P})-D2`, D3: '=E9' },
        names: { E9: 'Interest on interest: what compound interest gives on top of simple interest', D3: 'Interest on interest: what compound interest gives on top of simple interest' },
        lib: [
          q('extra-once', 'E9', { E9: `=${P}*${r}*${n}*${r}`, D1: '=D2+E9' }, once, 'Work out contract A with compound interest over all the years. The interest on interest is then the difference to contract B.'),
          q('extra-half', 'E9', { E9: `=${P}*${r}*${n}*${r}*${n}/2`, D1: '=D2+E9' }, 'You let the simple interest earn simple interest for half of the time. The interest on interest earns interest too, year after year, so this shortcut gives too little.', 'Work out contract A with compound interest over all the years. The interest on interest is then the difference to contract B.'),
          q('extra-last-year', 'E9', { E9: `=${P}*${r}*(${n}-1)*${r}`, D1: '=D2+E9' }, 'You took the rate once of the interest that was earned before the last year. That is the interest on interest of ONE year only. It is earned in every year.', 'Work out contract A with compound interest over all the years. The interest on interest is then the difference to contract B.'),
          q('comp-interest-half', 'D1', `=${P}*(1+${r}*${n})+${P}*${r}*${n}*${r}*${n}/2`, 'You let the simple interest earn simple interest for half of the time. The interest on interest earns interest too, year after year, so this shortcut gives too little.', FA),
          q('comp-interest-once', 'D1', `=${P}*(1+${r}*${n})+${P}*${r}*${n}*${r}`, once, FA),
        ] },
      // the yearly interest of contract B as its own cell
      { alt: { E8: `=${P}*${r}`, D2: `=${P}+E8*${n}` },
        names: { E8: 'Interest of one year on the original amount', D2: 'Final amount with simple interest: the amount lent plus the same interest for every year' },
        lib: [
          q('interest-on-balance', 'E8', `=${P}*(1+${r})*${r}`, 'You worked out the yearly interest on the balance AFTER year 1, which already holds interest. In contract B interest is only ever worked out on the original amount.', 'Yearly interest = amount lent × rate.'),
          q('interest-is-amount', 'E8', `=${P}*(1+${r})`, 'This is the amount lent plus one year of interest. The interest of one year alone does not hold the amount lent.', 'Yearly interest = amount lent × rate.'),
        ] },
    ];
  },
  'solve-r': (ex, d) => {
    const P = d.at(/Price paid/), G = d.at(/Price received/), t = d.at(/Years/), F = 'Yearly return = (price received / price paid)^(1/years) − 1.';
    const line = 'You took the total growth and shared it equally over the years. That is simple interest: it forgets that the return of one year earns a return in the next years too. So you need a root, not a division.';
    const rnd = (k) => `You rounded the growth (price received / price paid) to ${k ? 'one decimal' : 'a whole number'}. A small rounding early in the work moves the final answer.`;
    return [
      q('growth-rounded-whole', 'D1', `=ROUND(${G}/${P},0)`, rnd(0), 'Use the exact division, without ROUND.'),
      q('growth-rounded-one', 'D1', `=ROUND(${G}/${P},1)`, rnd(1), 'Use the exact division, without ROUND.'),
      q('growth-shared', 'D3', `=(D1-1)/${t}`, line, F),
      q('growth-over-years', 'D3', `=D1/${t}`, 'You divided the growth by the years. The growth of the years is multiplied together, so you need the root: the power 1/years. Then take off 1.', F),
      q('loss-view', 'D3', `=(${G}-${P})/${G}`, 'You divided the gain by the price received, and the years are not used. A return is measured on the money you PUT IN, and it is asked for one year.', F),
      q('rule-72-doublings', 'D3', `=0.72*LN(${G}/${P})/LN(2)/${t}`, 'You counted the doublings and used the rule of 72. That rule is only a rough guess, so the result is close but not exact.', F),
      q('rule-72-half', 'D3', `=0.72*(${G}/${P})/2/${t}`, 'You used the rule of 72 with half of the growth as the number of doublings. The rule is only a rough guess, and doublings are not counted like that.', F),
      q('ln-over-ln', 'D3', `=LN(${G}/${P})/LN(${t})`, 'You divided two logs. That is a formula for finding a number of YEARS. Here the years are given and the return is asked.', F),
      q('ln-minus-one', 'D3', `=LN(${G}/${P})/${t}-1`, 'You used LN and then took off 1. The 1 is only taken off after a ROOT, and a log is already a kind of rate.', F),
      q('root-of-difference', 'D3', `=(${G}-${P})^(1/${t})-1`, 'You took the root of the gain in kroner. The root needs how many TIMES bigger the money got, so you must divide the two prices, not subtract them.', F),
      q('average-plus-price', 'D3', `=((${G}+${P})/2/${P})^(1/${t})-1`, 'You used the average of the two prices as the end amount. The money grew all the way to the price received.', F),
      q('root-half-time', 'D3', `=D1^(2/${t})-1`, 'You used only half of the years in the root. The money was in for ALL the years.', F),
      { alt: { D1: GONE, D2: GONE, E3: `=(${G}-${P})/${P}`, D3: `=(1+E3)^(1/${t})-1` },
        names: { E3: 'Total return over all the years: the gain divided by the price paid', D3: 'Yearly return: the root of (1 + total return), minus 1' },
        lib: [
          q('total-over-received', 'E3', `=(${G}-${P})/${G}`, 'You divided the gain by the price received. A return is measured on the money you PUT IN, the price paid.', 'Total return = (price received − price paid) / price paid.'),
          q('total-turned', 'E3', `=(${P}-${G})/${P}`, 'You subtracted the wrong way round. The gain is what you received minus what you paid.', 'Total return = (price received − price paid) / price paid.'),
          q('total-shared', 'D3', `=E3/${t}`, line, F),
          q('total-one-lost', 'D3', `=E3^(1/${t})`, 'You took the root of the total return without the 1. The root must be taken of the whole growth: the money you put in, plus the gain.', F),
        ] },
    ];
  },
  'solve-t': (ex, d, ref) => {
    const pv = d.at(/Amount today/), fv = d.at(/Amount wanted/), r = d.at(/Return per year/), pct = parseFloat(d.raw[r]), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).', FN = 'Use NPER(return, 0, −amount today, amount wanted).';
    const r72 = 'The rule of 72 (72 divided by the percent) is only a rough guess of how long money takes to double.', half = `${r72} You also took half of the total growth as the number of doublings. Money that doubles twice is 4 times bigger, and after three doublings it is 8 times bigger, so doublings are not found by dividing by 2.`;
    const pay = 'You put the first year\'s interest into NPER as a payment that is added every year. NPER already adds the interest itself through the rate, and nothing more is paid in. So the interest is counted twice, and the money seems to grow too fast.';
    const L = [
      q('72-typed-half', 'D3', `=72/${pct}*${fv}/${pv}/2`, half, F),
      q('72-typed-gain', 'D3', `=72/${pct}*(${fv}/${pv}-1)`, `${r72} You also gave every 100% of growth one doubling time. The money grows faster and faster, so the later growth takes less time.`, F),
      q('72-typed-times', 'D3', `=72/${pct}*${fv}/${pv}`, `${r72} You also multiplied by how many times bigger the money must get. Four times bigger takes two doublings, not four.`, F),
      q('log-over-one-plus', 'D3', `=D1/(1+${r})`, 'You took the log only of the growth. The yearly growth (1 + return) needs a log too, because the years stand in its power.', F),
      q('ln-minus-ln-late', 'D3', `=LN(${fv})/D2-LN(${pv})`, 'You divided only the first log. Both logs belong in one bracket before you divide.', F),
      q('growth-root', 'D3', `=(${fv}/${pv})^(1/(1+${r}))`, 'You took a root. That is a way to find a RATE when the years are known. Here the rate is known and the years are asked, so you need logs.', F),
      q('log-half-return', 'D3', `=D1/LN(1+${r}/2)`, 'You used half of the yearly return. The full return is earned every year.', F),
    ];
    L.push({ alt: { D1: GONE, D2: GONE, D3: `=NPER(${r},0,-${pv},${fv})` }, names: { D3: 'Number of years: NPER with the return, no yearly payment, the amount today as a minus, and the amount wanted' }, lib: [
      q('nper-interest-paid', 'D3', `=NPER(${r},-${pv}*${r},-${pv},${fv})`, pay, FN),
      q('nper-interest-paid-rounded', 'D3', `=ROUND(NPER(${r},-${pv}*${r},-${pv},${fv}),0)`, `There are two slips. ${pay} You also rounded to whole years, but 2 decimals are asked.`, FN),
      q('nper-gain-paid', 'D3', `=NPER(${r},-(${fv}-${pv}),-${pv},${fv})`, 'You put the missing money into NPER as a payment every year. Nothing more is paid in, so the yearly payment must be 0.', FN),
    ] });
    if (ref.cells.D4 === undefined) L.push(
      q('72-typed-doublings', 'D3', `=72/${pct}*LN(${fv}/${pv})/LN(2)`, `${r72} The number of doublings is right, but the time for each one is not exact, so your answer is close but not exact.`, F),
      q('only-doubling-time', 'D3', `=LN(2)/LN(1+${r})`, 'You found the time for the money to DOUBLE. Here it must reach the amount wanted, which is not two times the amount today.', F),
      { alt: { D1: GONE, D2: GONE, E5: `=LN(2)/LN(1+${r})`, E6: `=LN(${fv}/${pv})/LN(2)`, D3: '=E5*E6' },
        names: { E5: 'Years for the money to double: LN(2) divided by LN(1 + return)', E6: 'Number of doublings: LN(growth needed) divided by LN(2)', D3: 'Number of years: years for one doubling times the number of doublings' },
        lib: [
          q('double-72', 'E5', `=72/(${r}*100)`, r72, 'Use LN(2) / LN(1 + return) for the exact time.'),
          q('double-72-typed', 'E5', `=72/${pct}`, r72, 'Use LN(2) / LN(1 + return) for the exact time.'),
          q('double-simple', 'E5', `=1/${r}`, 'You used simple interest for the time to double. The interest earns interest too, so doubling goes faster.', 'Use LN(2) / LN(1 + return).'),
          q('doublings-half', 'E6', `=${fv}/${pv}/2`, 'You took half of the growth as the number of doublings. Money that doubles twice is 4 times bigger, and after three doublings it is 8 times bigger.', 'Number of doublings = LN(growth needed) / LN(2).'),
          q('doublings-gain', 'E6', `=${fv}/${pv}-1`, 'You counted every 100% of growth as one doubling. The second doubling already adds 200%.', 'Number of doublings = LN(growth needed) / LN(2).'),
          q('doublings-whole', 'E6', `=${fv}/${pv}`, 'You took the growth itself as the number of doublings. Four times bigger is only two doublings.', 'Number of doublings = LN(growth needed) / LN(2).'),
        ] });
    return L;
  },
  'tobin': (ex, d) => {
    const N = d.at(/Number of shares/), P = d.at(/^Share price/), Db = d.at(/^Debt/), A = d.at(/Total assets/);
    const F1 = 'Market value of equity = number of shares × share price.', FQ = 'Tobin\'s Q = (market value of equity + debt) / total assets.';
    const book = 'the book equity (total assets minus debt)';
    return [
      q('mve-plus-book', 'D1', `=${N}*${P}+(${A}-${Db})`, `You added ${book} to the market value. Both numbers measure the SAME shares, once on the stock exchange and once in the accounts. Only the market value is asked.`, F1),
      q('mve-book-per-share', 'D1', `=(${A}-${Db})/${N}`, `You divided ${book} by the shares. That is the book value of ONE share. The question asks what ALL the shares are worth on the stock exchange.`, F1),
      q('mve-book-times-price', 'D1', `=(${A}-${Db})*${P}`, `You multiplied ${book} by the share price. The price is for one SHARE, so it is multiplied by the number of shares.`, F1),
      q('mve-assets-minus', 'D1', `=${A}-${N}*${P}`, 'You took the market value of the shares off total assets. The market value of the equity is simply what all the shares cost together.', F1),
      q('mve-assets-times', 'D1', `=${A}*${P}`, 'You multiplied total assets by the share price. The price is for one SHARE, so it is multiplied by the number of shares.', F1),
      q('mve-price-over', 'D1', `=${P}/${N}`, 'You divided the price by the number of shares. The price is already for ONE share, so all the shares together cost price TIMES number.', F1),
      q('mve-average-book', 'D1', `=(${N}*${P}+${A}-${Db})/2`, 'You took the average of the market value and the book value of the equity. Only the value on the stock exchange counts here.', F1),
      q('q-debt-both-parts', 'D3', `=D1/${Db}+${Db}/${A}`, 'You divided the equity by the debt and the debt by total assets. Both parts of the value must be divided by the same thing: total assets.', FQ),
      q('q-book-to-market', 'D3', `=(${A}-${Db})/D1`, `You divided ${book} by its market value. Tobin's Q looks at the whole firm: market value of equity plus debt on top, total assets below.`, FQ),
      q('q-multiplied-debt', 'D3', `=D1*${Db}/${A}`, 'You multiplied the equity by the debt. The value of the firm is the two parts ADDED together.', FQ),
      q('q-debt-share-only', 'D3', `=D1/(D1+${Db})`, 'You worked out how big a part of the firm\'s value the shares are. Tobin\'s Q compares the whole value of the firm with what its assets cost.', FQ),
      q('q-per-share', 'D3', `=${P}/${A}`, 'You divided the price of one share by all the assets. The value of ALL the shares plus the debt belongs on top.', FQ),
      q('q-average', 'D3', `=(D1/${A}+${Db}/${A})/2`, 'You took the average of the two parts. They are two pieces of the same firm, so they are added.', FQ),
      q('firm-average', 'D2', `=(D1+${Db})/2`, 'You took the average of the equity and the debt. They are two pieces of the same firm, so they are added.', 'Value of the firm = market value of equity + debt.'),
      q('firm-price', 'D2', `=${P}+${Db}`, 'You added the price of ONE share to the debt. All the shares together belong in the value of the firm.', 'Value of the firm = market value of equity + debt.'),
    ];
  },
  'two-year': (ex, d) => {
    const c = (re) => [d.at(re, 'B'), d.at(re, 'C')];
    const [ca1, ca2] = c(/^Current assets/), [cl1, cl2] = c(/^Current liabilities/), [nfa1, nfa2] = c(/^Net fixed assets/), [ltd1, ltd2] = c(/^Long-term debt/);
    const dep = d.at(/^Depreciation/), int = d.at(/^Interest paid/), newl = d.at(/^New long-term loans/);
    const F1 = 'Owners\' equity = current assets + net fixed assets − current liabilities − long-term debt, all from year 2.', F4 = 'Change in NWC = (current assets − current liabilities) in year 2 minus the same in year 1.', F5 = 'Net capital spending = net fixed assets year 2 − year 1 + depreciation.', F7 = 'Debt repaid = new loans − (long-term debt year 2 − year 1).', F8 = 'Cash flow to creditors = interest paid − (long-term debt year 2 − year 1).';
    const E2 = `${ca2}+${nfa2}-${cl2}-${ltd2}`, E1 = `${ca1}+${nfa1}-${cl1}-${ltd1}`;
    return [
      q('eq-cl-twice', 'D1', `=${E2}-${cl2}`, 'You took the current liabilities off twice. Net working capital already has them taken off, so with it only the long-term debt is left to subtract.', F1),
      q('eq-only-nwc', 'D1', `=${ca2}-${cl2}`, 'You stopped at current assets minus current liabilities. That is the net working capital. The owners also own the fixed assets, and the long-term debt must be paid.', F1),
      q('eq-average', 'D1', `=(${E2}+${E1})/2`, 'You took the average of the two years. The question asks for the equity at the END of year 2, so only the last column counts.', F1),
      q('eq-plus-newloans', 'D1', `=${E2}+${newl}`, 'You added the new loans. They are already inside the long-term debt at the end of the year, and borrowed money does not belong to the owners.', F1),
      q('eq-minus-ca', 'D1', `=${nfa2}-${cl2}-${ltd2}-${ca2}`, 'You subtracted the current assets. They belong to the firm, like the fixed assets, so they must be added.', F1),
      q('eq-dep-and-interest', 'D1', `=${E2}-${dep}-${int}`, 'You also took off the depreciation and the interest. They belong to the income of the year. The balance sheet at the end of the year already holds their effect.', F1),
      q('dnwc-average', 'D4', '=(D3+D2)/2', 'You took the average of the two years. A change is the new number minus the old number.', F4),
      q('dnwc-ratio-change', 'D4', `=${ca2}/${cl2}-${ca1}/${cl1}`, 'You worked out the change of the current RATIO, a division. Net working capital is an amount of money: current assets MINUS current liabilities.', F4),
      q('dnwc-with-cash-dep', 'D4', `=D3-D2+${dep}`, 'You added the depreciation. Depreciation only lowers the fixed assets, so it has nothing to do with working capital. It comes back in the net capital spending.', F4),
      q('ncs-level-minus-dep', 'D5', `=${nfa2}-${dep}`, 'You took the depreciation off the fixed assets of year 2. The balance sheet already shows them after depreciation, and what the firm had in year 1 was not bought this year.', F5),
      q('ncs-plus-newloans', 'D5', `=${nfa2}-${nfa1}+${newl}`, 'You added the new loans. Loans say where the money came FROM. To see how much was spent on fixed assets, add back the depreciation.', F5),
      q('ncs-dep-minus-interest', 'D5', `=${nfa2}-${nfa1}+${dep}-${int}`, 'You also took the interest off. Interest is paid to the lenders. It has nothing to do with buying fixed assets.', F5),
      q('ncs-average', 'D5', `=(${nfa2}+${nfa1})/2+${dep}`, 'You took the average of the fixed assets. The spending is the CHANGE from year 1 to year 2, with the depreciation added back.', F5),
      q('ret-both-minus', 'D7', `=${ltd1}-${ltd2}-${newl}`, 'You took the new loans off with the wrong sign. The debt at the end = debt at the start + new loans − repaid. So the new loans must be ADDED to the debt at the start.', F7),
      q('ret-old-debt', 'D7', `=${ltd1}`, 'You took all the debt at the start of the year as repaid. But there is still old debt at the end of the year. Only a part was paid back.', F7),
      q('ret-with-cl', 'D7', `=${newl}-((${ltd2}+${cl2})-(${ltd1}+${cl1}))`, 'You counted the current liabilities as long-term debt. The question asks only how much LONG-TERM debt was repaid.', F7),
      q('ret-all-three', 'D7', `=${ltd1}+${ltd2}+${newl}`, 'You added everything. The debt at the end is what is LEFT, so it must be taken off to find what was repaid.', F7),
      q('cfc-just-repaid', 'D8', '=D7', 'You used only the repaid debt. The lenders also received interest, and they gave new loans, which must be taken off.', 'Cash flow to creditors = interest paid + debt repaid − new loans.'),
      q('cfc-new-minus-int', 'D8', `=${newl}-${int}`, 'You took the interest off the new loans. The cash flow TO the lenders is seen from their side: interest is plus, new loans are minus. The repaid debt is missing too.', 'Cash flow to creditors = interest paid + debt repaid − new loans.'),
      q('cfc-repaid-minus-new', 'D8', `=D7-${newl}`, 'You left the interest out. The interest is also cash that goes to the lenders.', 'Cash flow to creditors = interest paid + debt repaid − new loans.'),
      q('cfc-minus-year1', 'D8', `=${int}-${ltd1}`, 'You took all the debt of year 1 off the interest. Only the CHANGE in the debt during the year is new money from the lenders.', F8),
      q('cfc-average-debt', 'D8', `=${int}/((${ltd1}+${ltd2})/2)`, 'You divided the interest by the average debt. That is an interest RATE. The question asks for an amount of money that went to the lenders.', F8),
    ];
  },
};
// ==== a slip in a helper cell of the student: named in that cell, not in the later cell that uses it
const helper = {
  'cf-identity': (d) => [
    ['D3', 'D1', 'You used the whole cash flow from assets. A part of it goes to the shareholders, so that part must be taken off first.', 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.'],
    ['D3', 'D2', 'You used the cash of the shareholders. The creditors get the part of the cash from assets that does NOT go to the shareholders.', 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.'],
  ],
  'tobin': (d, ref) => { const m = /^=D1\+([A-Z]\d+)$/.exec(ref.cells.D2 || ''); return m ? [
    ['D2', m[1], 'Your number is only the debt. The market value of the shares is missing in it.', 'Add the market value of the shares and the debt.'],
  ] : []; },
  'solve-t': (d, ref) => { const r = d.at(/Return per year/); return ref.cells.D2 && /^=LN\(/.test(ref.cells.D2) ? [
    ['D2', r, 'You used the return itself. The years stand in the power of (1 + return), so the log of (1 + return) is needed.', 'Take the log of 1 plus the return.'],
  ] : []; },
};
Object.entries(helper).forEach(([id, h]) => { const f = NEW[id]; NEW[id] = (ex, d, ref, ...x) => [...(f ? f(ex, d, ref, ...x) : []), ...h(d, ref, ex).filter((e) => ref.cells[e[0]] !== undefined).map(([step, w, why, fix], i) => ({ id: `h9-${step}-${i}`, step, wrong: `=${w}`, why, fix, solo: true, nopair: true }))]; });
// ---- end of round 2 ----
// ==== round 3: more helper cells of students, and mistakes that were read as another one
const first = (l) => l.map((e) => ({ ...e, first: 1 }));
const R3 = {
  'cf-identity': (ex, d) => {
    const ocf = d.at(/Cash flow from operations/), capex = d.at(/fixed assets/), dnwc = d.at(/working capital/), int = d.at(/Interest paid/), div = d.at(/Dividends paid/), neq = d.at(/New shares/);
    const FE = 'Total investment = net spending on fixed assets + change in working capital.', FN = 'Net new borrowing = interest + cash flow to shareholders − cash flow from assets.', FI = 'Add only the interest and the cash flow to shareholders (dividends − new shares).';
    return [
      { alt: { E1: `=${capex}+${dnwc}`, D1: `=${ocf}-E1` },
        names: { E1: 'Total investment: net spending on fixed assets plus the change in net working capital' },
        lib: [
          q('inv-with-interest', 'E1', `=${capex}+${dnwc}+${int}`, 'This sum takes in one cell too many: the interest paid is in it. Interest is a payment to the lenders. It is not money invested in the assets.', FE),
          q('inv-with-dividends', 'E1', `=${capex}+${dnwc}+${div}`, 'This sum also holds the dividends. Dividends are a payment to the owners. They are not money invested in the assets.', FE),
          ...(+d.raw[capex] + +d.raw[dnwc] + +d.raw[neq] === 0 || +d.raw[capex] + +d.raw[dnwc] === 0 ? [] : [q('inv-with-payouts', 'E1', `=${capex}+${dnwc}+${int}+${div}`, 'This sum takes in too many cells: the interest and the dividends are in it. They are payments to lenders and owners. They are not money invested in the assets.', FE)]),
          q('inv-with-ocf', 'E1', `=${ocf}+${capex}+${dnwc}`, 'This sum also holds the cash flow from operations. That is money that comes in, not money that is invested.', FE),
          q('inv-capex-interest', 'E1', `=${capex}+${int}`, 'You added the interest where the change in net working capital belongs. Interest is a payment to the lenders.', FE),
          q('inv-wc-half', 'E1', `=${capex}+${dnwc}/2`, 'You took only half of the change in working capital. It is already a change, so all of it counts.', FE),
        ] },
      { alt: { E4: `=${int}+D2`, D4: '=E4-D1' },
        names: { E4: 'Cash needed for lenders and owners: interest paid plus cash flow to shareholders', D4: 'Net new borrowing: the cash needed for lenders and owners minus the cash flow from assets' },
        lib: [
          q('gap-added', 'D4', '=E4+D1', 'You added the cash flow from assets to the payments. This cash is what the firm has to PAY them with, so it must be taken off. Only the part that is missing must be borrowed.', FN),
          q('gap-from-ocf', 'D4', `=E4-${ocf}`, 'You took the cash flow from operations off the payments. A part of that cash was invested in fixed assets and working capital, so less is left. Use the cash flow from assets.', FN),
          q('gap-from-ocf-capex', 'D4', `=E4-(${ocf}-${capex})`, 'The change in working capital is missing in the cash that you took off. It also uses up cash of the firm.', FN),
          q('gap-only-needs', 'D4', '=E4', 'You stopped at the payments to lenders and owners. The firm can pay a part of them with its own cash flow from assets. Only the rest is borrowed.', FN),
          q('needs-shares-added', 'E4', `=${int}+${div}+${neq}`, 'You added the new shares to the payments. They are money that comes IN from the owners, so they lower the cash that is needed.', FI),
          q('needs-no-shares', 'E4', `=${int}+${div}`, 'The new shares are missing. They bring money in from the owners, so less must be borrowed.', FI),
          q('needs-with-invest', 'E4', `=${int}+D2+${capex}+${dnwc}`, 'You also added the investments here. They are already taken off in the cash flow from assets, so they are counted twice.', FI),
        ] },
      // both investments in one table with the owners: cash to creditors straight from the list
      { alt: { E5: `=${neq}`, D2: `=${div}-E5`, D3: '=D1-D2', E6: '=-D3', D4: `=${int}+E6` },
        names: { E5: 'Money from new shares', E6: 'Cash flow to creditors with a minus in front' },
        lib: [q('stop-minus-creditors', 'D4', '=E6', 'You stopped before the interest. This is only the cash flow to creditors with a minus in front. The interest must still be added.', 'Net new borrowing = interest paid − cash flow to creditors.')] },
    ];
  },
  'lump': (ex, d) => {
    const n = d.at(/Years/), r = d.at(/per year/), pv = d.has(/Amount today/), c = d.at(pv ? /Amount today/ : /Amount needed later/);
    if (pv) { const F = 'Future value = amount today × (1 + yearly return)^years.'; return [
      q('fv-over-simple', 'D2', `=${c}/(1+${r}*${n})`, 'There are two slips. You divided, and that moves money back in time. And rate × years is simple interest, without interest on earlier interest.', F),
      q('fv-only-simple-interest', 'D2', `=${c}*${r}*${n}`, 'This is only simple interest: the same interest every year. The amount itself is missing, and so is the interest on earlier interest.', F),
      q('fv-minus-rate', 'D2', `=${c}*(1-${r})^${n}`, 'You used 1 minus the rate, so the money gets smaller every year. It grows, so each year is times 1 PLUS the rate.', F),
      q('fv-only-interest', 'D2', `=${c}*(1+${r})^${n}-${c}`, 'You took the first amount off again. That leaves only the interest. The question asks how much is in the account in total.', F),
      q('fv-power-outside', 'D2', `=(${c}*(1+${r}))^${n}`, 'The power also works on the amount itself, because the brackets are around everything. Only (1 + rate) is taken to the power of the years.', F),
    ]; }
    const F = 'Present value = amount needed later / (1 + yearly interest)^years.', G = 'One year back = 1 / (1 + yearly interest).', H = 'Take the factor of one year to the power of the years.';
    return [
      ...first([q('pv-times-simple', 'D2', `=${c}*(1+${r}*${n})`, 'There are two slips. You multiplied, and that moves the money forward in time. You must go back to today, so divide. And rate × years is simple interest: here interest is also earned on earlier interest, so the years must be a power.', F)]),
      q('pv-turned-annuity', 'D2', `=PV(${r},${n},${c})`, 'The amount stands in the third place of PV. That place is for a payment that comes every year, so PV counts the amount once for every year. Here the money is needed only once, at the end. That belongs in the fourth place. PV also turns the amount round, which is why your answer is below zero.', 'PV(rate, years, 0, −amount needed later).'),
      q('pv-turned-fv', 'D2', `=FV(${r},${n},0,${c})`, 'You used FV, which moves money FORWARD in time. The amount is needed in the future, and you want to know what to put in today, so you must go back in time. FV also turns the amount round, which is why your answer is below zero.', F),
      q('pv-minus-simple', 'D2', `=${c}*(1-${r}*${n})`, 'You took the yearly interest off once for each year. That is simple interest on the goal. The account pays interest on the smaller deposit and on earlier interest, so divide by (1 + interest) once for each year.', F),
      q('pv-simple-interest-only', 'D2', `=${c}*${r}*${n}`, 'This is only simple interest on the goal: rate × years × amount. The question asks for the deposit that grows into the goal.', F),
      { alt: { E4: `=1/(1+${r})`, E3: `=E4^${n}`, D1: GONE, D2: `=${c}*E3` },
        names: { E4: 'Factor to go back one year: 1 divided by (1 + yearly interest)', E3: 'Discount factor: the factor of one year to the power of the years', D2: 'Present value: the amount needed later times the discount factor' },
        lib: [
          q('back-one-minus', 'E4', `=1-${r}`, 'You took the interest rate off 1. Going back one year is not the same as taking the percent off. The deposit grows by (1 + interest) in a year, so going back means DIVIDING by (1 + interest).', G),
          q('back-one-forward', 'E4', `=1+${r}`, 'This factor moves money one year FORWARD. The goal lies in the future, so you need the factor that goes back: 1 divided by it.', G),
          q('back-one-monthly', 'E4', `=1/(1+${r}/12)`, 'You divided the yearly rate by 12. The interest is added once a year, so use the whole yearly rate.', G),
          q('back-one-over-rate', 'E4', `=1/${r}`, 'You divided by the rate alone. After one year you have the money itself plus the interest, so divide by 1 PLUS the rate.', G),
          q('back-one-rate', 'E4', `=${r}`, 'You used the rate itself. After one year you have the money itself plus the interest, so the factor is 1 divided by (1 + rate).', G),
          q('back-times-years', 'E3', `=E4*${n}`, 'You multiplied by the years. Each year back is one more step with the same factor, so the years are a power.', H),
          q('back-over-years', 'E3', `=E4/${n}`, 'You divided by the years. Each year back is one more step with the same factor, so the years are a power.', H),
          q('back-years-short', 'E3', `=E4^(${n}-1)`, 'You went back one year too few. The deposit is in the account for all the years.', H),
          q('back-years-extra', 'E3', `=E4^(${n}+1)`, 'You went back one year too many. The deposit is in the account for exactly the years given.', H),
          q('back-divided', 'D2', `=${c}/E3`, 'You divided by the discount factor. This factor already goes back in time, so the goal is multiplied by it.', 'Present value = amount needed later × discount factor.'),
        ] },
    ];
  },
  'solve-r': (ex, d) => {
    const p = d.at(/paid/), g = d.at(/received/), t = d.at(/Years/), F = 'Yearly return = (price received / price paid)^(1/years) − 1.';
    const two = (id, w, why) => q(id, 'D3', w, why, F);
    return first([
      two('year-less-no-minus', `=(${g}/${p})^(1/(${t}-1))`, 'There are two slips. You used one year too few in the root: the money was invested for all the years. And you did not subtract 1 at the end, so this is how many times bigger the money gets in a year. The return is only the part above 1.'),
      two('year-more-no-minus', `=(${g}/${p})^(1/(${t}+1))`, 'There are two slips. You used one year too many in the root. And you did not subtract 1 at the end, so this is how many times bigger the money gets in a year. The return is only the part above 1.'),
      two('turned-no-minus', `=(${p}/${g})^(1/${t})`, 'There are two slips. The fraction is upside down: the price received goes on top. And you did not subtract 1 at the end.'),
      two('turned-year-less', `=(${p}/${g})^(1/(${t}-1))-1`, 'There are two slips. The fraction is upside down: the price received goes on top. And you used one year too few in the root.'),
      two('gain-root-no-minus', `=(${g}/${p}-1)^(1/${t})`, 'You subtracted 1 too early. The root must be taken of the whole growth, and the 1 is taken off at the very end.'),
      two('divide-no-minus', `=${g}/${p}/${t}`, 'There are two slips. You divided the growth by the years, but growth over several years needs a root. And you did not subtract 1 at the end.'),
      two('power-years', `=(${g}/${p})^${t}-1`, 'You took the growth to the power of the years. That makes it even bigger. To find the growth of ONE year you take the root: the power 1/years.'),
    ]);
  },
  'solve-t': (ex, d) => {
    const v = d.at(/today/), w = d.at(/wanted/), r = d.at(/Return per year/), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).';
    return [
      ...first([q('gain-log-over-rate', 'D3', `=LN(${w}/${v}-1)/${r}`, 'There are two slips. You subtracted 1 before the logarithm, but the formula needs how many times bigger the money gets, with nothing taken off. And you divided by the return itself. The bottom must be the logarithm of (1 + return).', F)]),
      q('turned-over-rate', 'D3', `=LN(${v}/${w})/LN(1+${r})`, 'The fraction is upside down, so your number of years is negative. The amount wanted goes on top.', F),
      q('log-product', 'D3', `=LN(${w}/${v})*LN(1+${r})`, 'You multiplied the two logarithms. The number of years is the first one DIVIDED by the second one.', F),
      q('log-minus', 'D3', `=LN(${w}/${v})-LN(1+${r})`, 'You subtracted the two logarithms. The number of years is the first one DIVIDED by the second one.', F),
      q('growth-no-log', 'D3', `=(${w}/${v})/(1+${r})`, 'You divided the growth by (1 + return) without logarithms. That goes back only one year. The years stand in a power, and LN brings them down.', F),
      q('growth-over-rate-total', 'D3', `=${w}/${v}/${r}`, 'You divided how many times bigger the money gets by the return. The years stand in a power, so you need logarithms.', F),
      q('missing-over-interest', 'D3', `=(${w}-${v})/(${w}*${r})`, 'You divided the missing money by one year of interest on the amount WANTED. The money starts smaller and earns interest on interest, so use logarithms.', F),
    ];
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/lent|Loan|Amount/), r = d.at(/rate|Interest/), n = d.at(/Years/), F = 'Interest on interest = compound final amount − simple final amount.';
    return [
      q('ioi-half-years', 'D3', `=${P}*${r}*${r}*${n}*(${n}-1)/2`, 'You counted the interest on each yearly interest, but only as simple interest. That interest earns interest again, and so on. Only the difference of the two final amounts holds all of it.', F),
      q('ioi-growth-factors', 'D3', `=(1+${r})^${n}-(1+${r}*${n})`, 'This is the difference for ONE krone. It must still be multiplied by the amount lent.', F),
      q('ioi-ratio', 'D3', '=D1/D2', 'You divided the two final amounts. The question asks for an amount of money, so subtract them.', F),
      q('ioi-sum', 'D3', '=D1+D2', 'You added the two final amounts. The interest on interest is what contract A pays MORE than contract B, so subtract.', F),
      q('ioi-per-year', 'D3', `=(D1-D2)/${n}`, 'You also divided by the years. The question asks for all the interest on interest together.', F),
    ];
  },
};
Object.entries(R3).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => [...(g ? g(ex, d, ref, ...x) : []), ...f(ex, d, ref, ...x)]; });
// ---- end of round 3 ----
// ==== round 6: helper cells with one number in them, tables that start a row too early, two slips in one formula
// The numbers of the question as they stand in the cell (5.5 for 5.5%), and as a plain number (0.055)
const inCell = (d, c) => parseFloat(String(d.raw[c]).replace(/,/g, '')), plainNo = (d, c) => inCell(d, c) / (/%\s*$/.test(String(d.raw[c])) ? 100 : 1);
const TYPED = ['income', 'lump', 'solve-t', 'solve-r', 'simple-compound', 'cf-identity'];
const R6 = {
  'income': (ex, d, ref) => {
    const S = d.at(/Sales/), C = d.at(/Cost of goods/), SA = d.at(/Selling/), Dp = d.at(/Depreciation/), I = d.at(/Interest paid/), T = d.at(/Tax rate/);
    const FO = 'Operating cash flow = EBIT + depreciation − tax.', FT = 'Tax = profit before tax × tax rate.', FN = 'Net income = profit before tax − tax.', loss = plainNo(d, S) - plainNo(d, C) - plainNo(d, SA) - plainNo(d, Dp) - plainNo(d, I) < 0;
    return [
      ...first([
        q('ocf-ni-plus-dep', 'D5', `=D4+${Dp}`, 'You added depreciation to the NET INCOME. The interest is already taken off in net income, so your cash flow is too low by the interest. In this course the operating cash flow is the cash from running the firm, before anything is paid to the bank. So start from EBIT, where the interest is still in.', FO),
        q('ni-div-one-plus', 'D4', `=D2/(1+${T})`, 'You divided by 1 plus the tax rate. That takes a tax out of a price that already has the tax ADDED on top, as with VAT. The profit before tax has no tax added to it. The tax is a share of this profit, so work out that share and subtract it.', FN),
        q('tax-on-ebit', 'D3', `=D1*${T}`, 'You took the tax of EBIT. EBIT is the profit BEFORE the interest is paid. The interest is a cost that lowers the taxed profit, so take it off first and use the tax rate on what is left.', FT),
      ]),
      q('tax-left-one-minus', 'D3', `=D2*(1-${T})`, 'You multiplied by 1 minus the tax rate. That is the part the firm KEEPS. This cell needs the part that goes to the state.', FT),
      q('tax-of-ebit-kept', 'D3', `=D1*(1-${T})`, 'There are two slips. You used EBIT, where the interest is not taken off yet. And 1 minus the tax rate gives the part the firm keeps, not the tax.', FT),
      q('ebt-tax-first', 'D2', `=D1*(1-${T})-${I}`, 'You took the tax off before the interest. The order is: EBIT, minus interest, and only then the tax.', 'Profit before tax = EBIT − interest.'),
      q('ocf-ebit-only', 'D5', '=D1', 'You used EBIT itself as the cash flow. Depreciation is a cost without a payment, so it must be added back. And the tax is really paid, so it must be taken off.', FO),
      q('ocf-tax-forgot-interest', 'D5', `=D1+${Dp}-D1*${T}`, 'You worked out the tax on EBIT here. The firm pays tax on the profit AFTER interest, so use the tax from your own tax step.', FO),
      q('ocf-dep-instead-ebit', 'D5', `=${Dp}-D3`, 'You left out EBIT. The cash flow starts with the profit from running the firm. The depreciation is only added back to it.', FO),
      ...(loss ? [] : [{ alt: { D3: `=MAX(0,D2*${T})` }, names: { D3: 'Tax: the profit before tax times the tax rate, zero if there is a loss' }, lib: [] }]),
    ];
  },
  'lump': (ex, d) => {
    const n = d.at(/Years/), r = d.at(/per year/), later = d.has(/Amount today/), c = d.at(later ? /Amount today/ : /Amount needed later/), N = plainNo(d, n), R = plainNo(d, r), op = later ? '*' : '/';
    const F = later ? 'Future value = amount today × (1 + yearly return)^years.' : 'Present value = amount needed later / (1 + yearly interest)^years.', big = +(R * 10).toPrecision(12);
    const FR = 'Use the yearly rate from the question as it is.', FY = 'Use the number of years as it is.', T = (k) => `=${c}${op}(1+${r})^${k}`;
    const ten = `Your rate is ten times too big: ${big} means ${+(big * 100).toPrecision(8)}%. A rate of ${+(R * 100).toPrecision(8)}% is ${R} as a plain number.`;
    return [
      ...first([
        q('rate-ten-times', 'D2', `=${c}${op}(1+${big})^${n}`, ten, `${FR} Click the cell instead of typing it.`),
        q('rate-ten-times-short', 'D2', `=${c}${op}(1+${big})^(${n}-1)`, `There are two slips. ${ten} And you used one year too few: the money is in the account for all the years.`, `${FR} Click the cell instead of typing it. The power is the full number of years.`),
        q('rate-ten-times-extra', 'D2', `=${c}${op}(1+${big})^(${n}+1)`, `There are two slips. ${ten} And you used one year too many.`, `${FR} Click the cell instead of typing it. The power is the number of years.`),
      ]),
      // the rate and the years each in a cell of their own
      { typed: 1, alt: { E6: `=${r}`, E7: `=${n}`, D1: '=(1+E6)^E7', D2: `=${c}${op}D1` }, names: { E6: 'Rate per year', E7: 'Number of years' }, lib: [
        q('own-rate-month', 'E6', `=${r}/12`, 'You divided the yearly rate by 12. That is the rate for ONE month, but you count in years. The interest is added once a year, so one period needs the whole yearly rate.', FR),
        q('own-rate-hundred', 'E6', `=${r}/100`, 'You divided the rate by 100. The cell already holds a percent, so your rate is 100 times too small.', FR),
        q('own-rate-whole', 'E6', `=${r}*100`, 'You used the percent as a whole number. Then the money grows many times over in one single year.', FR),
        q('own-rate-years', 'E6', `=${r}*${n}`, 'You multiplied the rate by the years. That is simple interest for the whole time. The years come in as the power, so this cell needs the rate of one year.', FR),
        q('own-rate-share', 'E6', `=${r}/${n}`, 'You divided the rate by the years. The rate is already for one year, so nothing is divided.', FR),
        q('own-rate-half', 'E6', `=${r}/2`, 'You halved the rate. The interest is added once a year, so use the whole yearly rate.', FR),
        q('own-years-short', 'E7', `=${n}-1`, 'You took one year off. The money is in the account from today until the end, so every year counts.', FY),
        q('own-years-extra', 'E7', `=${n}+1`, 'You added one year. The money is in the account for exactly the years given.', FY),
        q('own-years-months', 'E7', `=${n}*12`, 'You turned the years into months, but the rate is for a year. Years and yearly rate belong together.', FY),
        q('own-rate-turned', 'D2', later ? `=${c}/D1` : `=${c}*D1`, later ? 'You divided by the growth. That goes BACK in time. The money is put in today and grows, so multiply.' : 'You multiplied by the growth. That goes FORWARD in time. The amount is needed in the future and you want its value today, so you must go back: divide.', F),
        q('own-rate-simple', 'D1', '=1+E6*E7', 'You multiplied the rate by the years. That is simple interest. Interest is also earned on earlier interest, so the years must be a power.', F),
      ] },
    ];
  },
  'solve-r': (ex, d) => {
    const p = d.at(/paid/), g = d.at(/received/), t = d.at(/Years/), F = 'Yearly return = (price received / price paid)^(1/years) − 1.';
    return [
      ...first([
        q('gain-over-average', 'D3', `=(${g}-${p})/((${p}+${g})/2)`, 'There are two slips. You divided the gain by the AVERAGE of the two prices, but a return is measured against what you paid at the start. And this is the gain of ALL the years together: the years are not in your formula, so it is no yearly return.', F),
      ]),
      q('gain-over-sum', 'D3', `=(${g}-${p})/(${g}+${p})`, 'You divided the gain by both prices together. A return is measured against the price paid. And the years are missing, so this is not the return of one year.', F),
      q('root-over-hundred-years', 'D3', `=(${g}/${p})^(${t}/100)-1`, 'You used the years divided by 100 as the power. To get the growth of ONE year the power is 1 divided by the years.', F),
      q('root-minus-years', 'D3', `=(${g}/${p})^(-${t})-1`, 'You used minus the years as the power. A minus power turns the fraction round. The growth of one year needs the power 1 divided by the years.', F),
      { typed: 1, alt: { E6: `=1/${t}`, D2: '=D1^E6' }, names: { E6: 'Power for one year: 1 divided by the number of years' }, lib: [
        q('own-power-years', 'E6', `=${t}`, 'You used the years as the power. That makes the growth even bigger. To go from all the years to one year you need a root: the power 1 divided by the years.', 'Power = 1 / years.'),
        q('own-power-short', 'E6', `=1/(${t}-1)`, 'You took one year off. The money was invested for all the years.', 'Power = 1 / years.'),
        q('own-power-extra', 'E6', `=1/(${t}+1)`, 'You added one year. The money was invested for exactly the years given.', 'Power = 1 / years.'),
        q('own-power-month', 'E6', `=1/(${t}*12)`, 'You counted months. That gives the growth of one month, but the question asks for a yearly return.', 'Power = 1 / years.'),
        q('own-power-times', 'D2', '=D1*E6', 'You multiplied by 1 divided by the years. That shares the growth evenly, but growth builds on earlier growth. So this must be a power.', 'Use the sign ^ : growth^(1/years).'),
      ] },
      { typed: 1, alt: { E7: `=${g}-${p}`, D1: `=1+E7/${p}` }, names: { E7: 'Gain: the price received minus the price paid', D1: 'Growth factor: 1 plus the gain divided by the price paid' }, lib: [
        q('own-gain-turned', 'E7', `=${p}-${g}`, 'You subtracted the wrong way round. The gain is what you received minus what you paid.', 'Gain = price received − price paid.'),
        q('own-gain-on-received', 'D1', `=1+E7/${g}`, 'You divided the gain by the price received. A return is measured against the money you put in, the price paid.', 'Growth = 1 + gain / price paid.'),
        q('own-gain-no-one', 'D1', `=E7/${p}`, 'You forgot the 1 for the money you started with. The root must be taken of the whole growth: 1 plus the gain.', 'Growth = 1 + gain / price paid.'),
        q('own-gain-per-year', 'D3', `=E7/${p}/${t}`, 'You shared the gain evenly over the years. That is simple interest. Each year also earns on the gains of earlier years, so you need a root.', F),
      ] },
    ];
  },
  'solve-t': (ex, d) => {
    const v = d.at(/today/), w = d.at(/wanted/), r = d.at(/Return per year/), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).', V = plainNo(d, v), W = plainNo(d, w), R = plainNo(d, r), P = +(R * 100).toPrecision(12);
    const ex0 = Math.log(W / V) / Math.log(1 + R), up = Math.ceil(ex0), typedOver = { D1: `=LN(${w}/${v})`, D2: `=LN(1+${P})` };
    const whole = `a whole number of years. ${''}`, FC = 'Work out the exact time: LN(amount wanted / amount today) / LN(1 + return).', FT = 'Type the rate with the % sign, or click its cell.'.replace(', or click its cell', ''), pw = `You used ${P} as the rate, without the percent sign. Excel reads that as ${P * 100}%.`;
    return [
      ...first([
        ...(up - ex0 > 1e-6 && ex0 > 1 ? [
          q('whole-years-table', 'D3', `=${up}`, `Your answer is ${whole}It is the first year in which the money has PASSED the goal. But the goal is reached some time during that year, so the exact time has decimals. Counting the rows of a table can only give whole years.`, FC),
          q('whole-years-table-less', 'D3', `=${up - 1}`, `Your answer is ${whole}After these years the money is still BELOW the goal. It is reached some time during the next year, so the exact time has decimals. Counting the rows of a table can only give whole years.`, FC),
          q('whole-years-table-more', 'D3', `=${up + 1}`, `Your answer is ${whole}You also counted the row of today, where no year has passed yet. And counting rows can only give whole years, while the goal is reached some time during a year.`, FC),
        ] : []),
        { id: 'rate-no-percent', step: 'D3', over: { ...typedOver, D3: '=D1/D2' }, why: pw, fix: FT },
        q('simple-month-rate', 'D3', `=(${w}/${v}-1)/(${r}/12)`, 'There are two slips. You divided the yearly return by 12, so you counted months, but the question asks for years. And you divided the growth by the return. That is simple interest: it forgets that the return also earns a return.', F),
      ]),
      { alt: { E1: `=${w}/${v}`, D1: GONE, D2: GONE, D3: `=LN(E1)/LN(1+${r})` }, names: { E1: 'Growth needed: amount wanted divided by the amount today' }, lib: [
        q('need-turned', 'E1', `=${v}/${w}`, 'The fraction is upside down. The amount wanted goes on top, because the money must grow to it.', 'Growth needed = amount wanted / amount today.'),
        q('need-gain-only', 'E1', `=${w}/${v}-1`, 'You took 1 off, so only the extra money is left. The logarithm needs how many TIMES bigger the money must get.', 'Growth needed = amount wanted / amount today.'),
        q('need-missing', 'E1', `=${w}-${v}`, 'You subtracted. That is the missing money in kroner. You need how many TIMES bigger the money must get, so divide.', 'Growth needed = amount wanted / amount today.'),
        q('need-no-percent', 'D3', `=LN(E1)/LN(1+${P})`, pw, FT),
        q('need-rate-only', 'D3', `=LN(E1)/${r}`, 'You divided by the return itself. The bottom must be the logarithm of (1 + return).', F),
        q('need-month-rate', 'D3', `=LN(E1)/LN(1+${r}/12)`, 'You divided the yearly return by 12, so your answer counts months. The question asks for years.', F),
      ] },
      { typed: 1, alt: { E8: `=${r}`, D2: '=LN(1+E8)' }, names: { E8: 'Return per year' }, lib: [
        q('own-return-month', 'E8', `=${r}/12`, 'You divided the yearly return by 12. That is the return of ONE month, so the result counts months. The question asks for years, so use the whole yearly return.', 'Use the yearly return as it is.'),
        q('own-return-hundred', 'E8', `=${r}/100`, 'You divided the return by 100. The cell already holds a percent, so your return is 100 times too small.', 'Use the yearly return as it is.'),
        q('own-return-whole', 'E8', `=${r}*100`, 'You used the percent as a whole number, so the money grows many times over every year.', 'Use the yearly return as it is.'),
        q('own-return-simple', 'D3', `=(${w}/${v}-1)/E8`, 'You divided the growth by the return. That is simple interest: the same gain every year. But the return also earns a return, so the goal is reached sooner. The years stand in a power, and only logarithms bring them down.', F),
        q('own-return-simple-gain', 'D3', `=(${w}-${v})/(${v}*E8)`, 'You divided the missing money by the return of one year. That is simple interest: the same gain every year. But the return also earns a return, so the goal is reached sooner.', F),
        q('own-return-log', 'D3', '=D1/E8', 'You divided by the return itself. The bottom must be the logarithm of (1 + return).', F),
      ] },
    ];
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/lent|Loan|Amount/), r = d.at(/rate|Interest/), n = d.at(/Years/), N = plainNo(d, n), F1 = 'Compound final amount = amount lent × (1 + rate)^years.', F2 = 'Simple final amount = amount lent × (1 + rate × years).';
    return [
      { typed: 1, alt: { E15: `=${r}`, E16: `=${n}`, D1: `=${P}*(1+E15)^E16`, D2: `=${P}*(1+E15*E16)` }, names: { E15: 'Rate per year', E16: 'Number of years' }, lib: [
        q('own-rate-month', 'E15', `=${r}/12`, 'You divided the yearly rate by 12. That is the rate of ONE month, but you count in years.', 'Use the yearly rate as it is.'),
        q('own-rate-whole', 'E15', `=${r}*100`, 'You used the percent as a whole number. Then the debt grows many times over in one year.', 'Use the yearly rate as it is.'),
        q('own-rate-hundred', 'E15', `=${r}/100`, 'You divided the rate by 100. The cell already holds a percent.', 'Use the yearly rate as it is.'),
        q('own-years-short', 'E16', `=${n}-1`, 'You took one year off. Interest is added for every year, also the first one.', 'Use the number of years as it is.'),
        q('own-years-extra', 'E16', `=${n}+1`, 'You added one year. The loan runs for exactly the years given.', 'Use the number of years as it is.'),
        q('own-years-months', 'E16', `=${n}*12`, 'You turned the years into months, but the rate is for a year.', 'Use the number of years as it is.'),
      ] },
      q('simp-rate-over-years', 'D2', `=${P}*(1+${r}/${n})`, 'You divided the rate by the years. The same interest is paid every year, so multiply the rate by the years.', F2),
      q('comp-rate-over-years', 'D1', `=${P}*(1+${r}/${n})^${n}`, 'You divided the rate by the years. The rate is already for one year, so nothing is divided.', F1),
      ...first([q('ioi-rate-of-final', 'D3', `=D1*${r}`, 'You took one year of interest on the compound final amount. That is the interest of ONE more year. The question asks for the part of all the interest that was earned on earlier interest. You find it by comparing the two contracts.', 'Interest on interest = compound final amount − simple final amount.')]),
      q('ioi-rate-of-simple', 'D3', `=D2*${r}`, 'You took one year of interest on the simple final amount. The question asks for the interest that was earned on earlier interest, over all the years.', 'Interest on interest = compound final amount − simple final amount.'),
      q('ioi-comp-minus-lent', 'D3', `=D1-${P}`, 'You took the amount lent off the compound amount. That is ALL the interest. The question asks only for the interest on earlier interest, so compare with the simple final amount.', 'Interest on interest = compound final amount − simple final amount.'),
    ];
  },
  'cf-identity': (ex, d) => {
    const int = d.at(/Interest paid/), div = d.at(/Dividends paid/), neq = d.at(/New shares/), F = 'Net new borrowing = interest paid − cash flow to creditors.';
    return [
      ...first([
        q('nnb-rest-of-all+', 'D4', `=D1-${int}-${div}-${neq}`, 'You took the interest, the dividends and the new shares off the cash flow from assets, as if all of them were payments. But new shares bring money IN. And what is left after the payments is the money that goes to repay loans. New borrowing is the opposite: the money that is missing.', 'First cash flow to shareholders = dividends − new shares. Then cash flow to creditors = cash flow from assets − cash flow to shareholders. Last, net new borrowing = interest paid − cash flow to creditors.'),
        ...(plainNo(d, neq) ? [q('nnb-rest-signed', 'D4', `=D1-${int}-${div}+${neq}`, 'Your answer has the right size but the opposite sign. This is the money that is LEFT after all payments, so it goes to repay loans. New borrowing is the money that is missing, so the sign must be turned.', F)] : []),
      ]),
      q('nnb-div-minus-new', 'D4', `=${int}-${div}`, 'You took the dividends off the interest. The dividends go to the shareholders. From the interest you must take off the cash flow to creditors.', F),
      q('nnb-shareholders-too', 'D4', `=${int}-D3-D2`, 'You also took off the cash flow to shareholders. It is already used when you worked out the cash flow to creditors, so now it counts twice.', F),
      q('cfs-new-minus-div', 'D2', `=${neq}-${div}`, 'You subtracted the wrong way round. Dividends flow TO the shareholders, so they come first. Money from new shares comes from them, so it is taken off.', 'Cash flow to shareholders = dividends paid − new shares sold.'),
    ].filter((e) => !(e.id === 'nnb-shareholders-too' && plainNo(d, div) === plainNo(d, neq)));
  },
};
const lower = (t) => t[0].toLowerCase() + t.slice(1);
Object.entries(R6).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => e.first && !e.alt).map((e) => e.id)); return [...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n]; }; });
// ---- end of round 6 ----
// ==== round 7: each of two slips in its own helper cell, typed growth factors, clearer reasons
// A pair of slips stands only in the layout that has a cell for both: there the app can name both cells.
const R7 = {
  'lump': (ex, d) => {
    const n = d.at(/Years/), r = d.at(/per year/), later = d.has(/Amount today/), F1 = 'One year of growth = 1 + yearly rate.', c = d.at(later ? /Amount today/ : /Amount needed later/), op = later ? '*' : '/', FY = 'Use the full number of years, not one less and not one more.';
    const row = later ? 'In a table the row with the amount itself is today. Every row after it is one year.' : 'In a table the row with the amount itself is the last year. Every row after it goes one year back.';
    return [...first([
      q(later ? 'fv-year-short' : 'pv-year-short', 'D2', `=${c}${op}(1+${r})^(${n}-1)`, `${later ? 'Your amount has grown for one year too few.' : 'You moved the amount back one year too few.'} The money is in the account from today until the end, so every year counts. ${row}`, FY),
      q(later ? 'fv-year-extra' : 'pv-year-extra', 'D2', `=${c}${op}(1+${r})^(${n}+1)`, `${later ? 'Your amount has grown for one year too many.' : 'You moved the amount back one year too many.'} The money is in the account for exactly the years given. ${row}`, FY),
    ]), { alt: { E1: `=${n}`, E2: `=1+${r}`, D1: '=E2^E1' }, names: { E1: 'Number of years', E2: 'Growth of one year: 1 plus the yearly rate' }, lib: [
      q('one-year-times-years', 'E2', `=1+${r}*${n}`, 'You multiplied the rate by the years inside this factor. That already puts the interest of ALL the years into it, as simple interest. This cell is for ONE year only. The years come in later, as the power.', F1),
      q('one-year-month', 'E2', `=1+${r}/12`, 'You divided the yearly rate by 12. That is the growth of one MONTH, but you count in years.', F1),
      q('one-year-tenfold', 'E2', `=${+(1 + plainNo(d, r) * 10).toPrecision(12)}`, 'The decimal point is one place wrong, so the rate is ten times too big. The rate as a plain number has one more zero after the point.', F1 + ' Click the cell of the rate instead of typing it.'),
    ] }];
  },
  'solve-r': (ex, d) => {
    const p = d.at(/paid/), g = d.at(/received/), t = d.at(/Years/), F = 'Yearly return = (price received / price paid)^(1/years) − 1.', FG = 'Growth = price received / price paid.', FY = 'Use the years held as they are.';
    const up = 'You divided the wrong way round. The growth says how many times bigger the money got, so the price received goes on top.', cont = 'LN divided by the years gives a rate for growth that is added every second. The question asks for the return of a whole year. EXP turns it into that: EXP of your number, minus 1.';
    return [
      { alt: { E21: `=${t}`, D1: `=${g}/${p}`, D2: '=D1^(1/E21)' }, names: { E21: 'Number of years the money was invested' }, lib: [
        q('held-short', 'E21', `=${t}-1`, 'You took one year off. The question gives the years between buying and selling, and the money grew in every one of them.', FY),
        q('held-extra', 'E21', `=${t}+1`, 'You added one year. The money was invested for exactly the years held.', FY),
        q('held-months', 'E21', `=${t}*12`, 'You turned the years into months. Then you get the return of one month, but the question asks for a year.', FY),
        q('held-turned', 'D1', `=${p}/${g}`, up, FG),
        q('held-both', 'D3', `=(${p}/${g})^(1/(${t}-1))-1`, 'There are two mistakes. The fraction is upside down: the price received goes on top. And you used one year too few in the root.', F),
      ] },
      { alt: { D1: GONE, D2: GONE, E3: `=(${g}-${p})/${p}`, D3: `=(1+E3)^(1/${t})-1` }, names: { E3: 'Total return over all the years: the gain divided by the price paid', D3: 'Yearly return: the root of (1 + total return), minus 1' }, lib: [
        q('total-both', 'D3', `=(${g}-${p})/${g}/${t}`, 'There are two mistakes. You measured the gain against the price received, but a return is measured against the money you put in, the price paid. And you divided by the years. Growth builds on earlier growth, so you need a root.', F),
        q('total-both-plus', 'D3', `=(${g}-${p})/${g}/${t}+1`, 'There are two mistakes. You measured the gain against the price received, but a return is measured against the price paid. And you shared it evenly over the years and added 1. You need the root of the whole growth, and then 1 is taken off.', F),
        q('total-shared-plus', 'D3', `=E3/${t}+1`, 'You divided the total return by the years and added 1. Growth builds on earlier growth, so you need a root, and the 1 is taken off at the end, not added.', F),
      ] },
      { alt: { D1: GONE, D2: GONE, E22: `=LN(${g}/${p})`, D3: `=EXP(E22/${t})-1` }, names: { E22: 'Log of the growth: LN of the price received divided by the price paid', D3: 'Yearly return: EXP of (log of the growth divided by the years), minus 1' }, lib: [
        q('log-turned', 'E22', `=LN(${p}/${g})`, `${up} With the fraction upside down the log is below zero, as if money was lost.`, FG),
        q('log-shared', 'D3', `=E22/${t}`, cont, 'Yearly return = EXP(LN(price received / price paid) / years) − 1.'),
        q('log-shared-turned', 'D3', `=LN(${p}/${g})/${t}`, `There are two mistakes. ${up} And ${cont[0]}${cont.slice(1)}`, F),
      ] },
    ];
  },
  'solve-t': (ex, d) => {
    const v = d.at(/today/), w = d.at(/wanted/), r = d.at(/Return per year/), R = plainNo(d, r), ten = +(1 + R * 10).toPrecision(12), ok = +(1 + R).toPrecision(12), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).';
    const typed = `The growth of one year is typed as ${ten}. The decimal point is in the wrong place: a return of ${+(R * 100).toPrecision(8)}% is ${+R.toPrecision(8)}, so one year of growth is ${ok}, not ${ten}.`, dbl = plainNo(d, w) === 2 * plainNo(d, v);
    return first([
      { id: 'tenfold-turned', step: 'D3', over: { D2: `=LN(${ten})`, D3: '=D2/D1' }, why: `There are two mistakes. ${typed} And the two logs are the wrong way round: the log of the growth you need goes on top, and the log of one year goes below.`, fix: `${F} Click the cell of the return instead of typing it.` },
      { id: 'tenfold', step: 'D3', over: { D2: `=LN(${ten})`, D3: '=D1/D2' }, why: typed, fix: 'Use 1 + return, and click the cell of the return instead of typing it.' },
      ...(dbl ? [q('rule-72-doubling', 'D3', `=72/(${r}*100)`, 'You used the rule of 72. It is a quick guess for how long money takes to double, so it is only close. The question asks for the exact number of years.', F)] : []),
    ]);
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/lent|Loan|Amount/), r = d.at(/rate|Interest/), n = d.at(/Years/), R = plainNo(d, r);
    return first([
      q('comp-year-short', 'D1', `=${P}*(1+${r})^(${n}-1)`, 'Your amount has interest for one year too few. The money earns interest in every year, also in the first and in the last one.', 'Let the amount lent grow for the full number of years.'),
    ]);
  },
  'two-year': (ex, d) => {
    const [ca1, ca2] = ['B', 'C'].map((c) => d.at(/^Current assets/, c)), [cl1, cl2] = ['B', 'C'].map((c) => d.at(/^Current liabilities/, c)), [n1, n2] = ['B', 'C'].map((c) => d.at(/^Net fixed assets/, c)), [l1, l2] = ['B', 'C'].map((c) => d.at(/^Long-term debt/, c)), dep = d.at(/^Depreciation/);
    return first([
      q('ncs-minus-dep', 'D5', `=${n2}-${n1}-${dep}`, 'You took the depreciation off. But depreciation has already made the year-2 assets smaller, and no money was paid for that. The firm bought more than the change shows, so depreciation must be added back.', 'Net capital spending = net fixed assets year 2 − year 1 + depreciation.'),
      { id: 'nwc-with-ltd', step: 'D3', over: { D2: `=${ca1}-${cl1}-${l1}`, D3: `=${ca2}-${cl2}-${l2}` }, why: 'You also took the long-term debt off in both years. Working capital looks only at what is turned into cash or must be paid within a year. Long-term debt is paid later, so it does not belong here.', fix: 'Net working capital = current assets − current liabilities.' },
    ]);
  },
  'income': (ex, d) => {
    const Dp = d.at(/Depreciation/);
    return first([q('ocf-ni-plus-dep', 'D5', `=D4+${Dp}`, 'In your number the interest is taken off. It is the same as net income plus depreciation. In this course the operating cash flow is the cash from running the firm, before anything is paid to the bank. So start from EBIT, where the interest is still in.', 'Operating cash flow = EBIT + depreciation − tax.')]);
  },
  'cf-identity': (ex, d) => {
    const int = d.at(/Interest paid/), div = d.at(/Dividends paid/), neq = d.at(/New shares/);
    return plainNo(d, neq) ? [] : first([q('nnb-rest-of-all', 'D4', `=D1-${int}-${div}`, 'Your answer has the right size but the opposite sign. You took all payments off the cash flow from assets. What is LEFT then is the money that goes to repay loans. New borrowing is the money that is missing, so it is the other way round: payments minus cash flow from assets.', 'Net new borrowing = interest paid − cash flow to creditors.')]);
  },
  'dupont': (ex, d) => (d.has(/Debt per krone/) ? first([
    q('em-turnover', 'D1', `=${d.at(/Sales/)}/${d.at(/Total assets/)}`, 'You divided sales by total assets. That is the asset turnover: how much is sold for each krone of assets. The equity multiplier says how many kroner of assets stand behind each krone of equity.', 'Equity multiplier = 1 + debt per krone of equity.'),
    q('em-assets-over-ratio', 'D1', `=${d.at(/Total assets/)}/${d.at(/Debt per krone/)}`, 'You divided the total assets by the debt per krone of equity. The multiplier is assets divided by EQUITY. For 1 krone of equity the firm has that krone plus the debt, so you do not need the total assets here.', 'Equity multiplier = 1 + debt per krone of equity.'),
  ]) : []),
  'tobin': (ex, d) => {
    const A = d.at(/Total assets/), Db = d.at(/^Debt/), F = "Tobin's Q = (market value of equity + debt) / total assets.", all = 'Total assets already hold everything the firm owns, also what was paid for with debt.';
    return [
      ...first([
        q('q-no-debt', 'D3', `=(D2-${Db})/${A}`, 'You left the debt out on top. Below the line stand ALL the assets, and they were paid for by shareholders and lenders together. So the value on top must also be that of the whole firm: equity plus debt.', F),
        q('q-debt-below', 'D3', `=(D2-${Db})/(${A}+${Db})`, `The debt stands below the line, but it belongs on top. ${all} On top you need the value of the whole firm: equity plus debt.`, F),
      ]),
      { alt: { E30: `=${A}`, D3: '=D2/E30' }, names: { E30: 'Total assets from the balance sheet' }, lib: [
        q('below-plus-debt', 'E30', `=${A}+${Db}`, `You added the debt to the assets. ${all} So nothing is added.`, 'Use the total assets as they are.'),
        q('below-minus-debt', 'E30', `=${A}-${Db}`, "You took the debt off the assets. That leaves the owners' part. Tobin's Q compares the value of the WHOLE firm with ALL its assets.", 'Use the total assets as they are.'),
      ] },
    ];
  },
};
Object.entries({ 'solve-r': ['turned-year-less', 'gain-over-received', 'gain-over-both-shared'], 'two-year': ['dnwc-with-ltd'], tobin: ['q-debt-out'] }).forEach(([id, l]) => { DROP[id] = [...(DROP[id] || []), ...l]; });
Object.entries(R7).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n.filter((e) => e.first && !e.alt), ...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n.filter((e) => !(e.first && !e.alt))]; }; });
// the older texts of the same mistakes are replaced
const OLD7 = Object.fromEntries(Object.keys(R7).map((id) => [id, (ex, d, ref) => new Set(R7[id](ex, d, ref).filter((e) => !e.alt).map((e) => e.id))]));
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
  'lump': (ex, d) => {
    if (d.has(/Amount today/)) return [];
    const c = d.at(/Amount needed later/), r = d.at(/per year/), n = d.at(/Years/), N = plainNo(d, n), F = 'Present value = amount needed later / (1 + rate)^years.';
    return first([1, 2, 5, 10, 12, 20].filter((k) => k !== N && k > 1).map((k) => q(`goal-less-simple-${k}`, 'D2', `=${c}-${c}*${r}*${k}`, `There are two mistakes. You took the yearly percent of the GOAL and multiplied it by a number of years. The interest is earned on the smaller amount that you put in today, and it earns interest itself. So you cannot just take it off the goal. And you counted ${k} years, but the money stays in the account for all the years of the question.`, F)));
  },
  'solve-r': (ex, d) => {
    const p = d.at(/paid/), g = d.at(/received/), t = d.at(/Years/), F = 'First the growth = price received / price paid. (1 + gain / price paid is the same number.) Then yearly return = growth^(1/years) − 1.', avg = 'You worked out the average gain per year in kroner and divided it by a price. That is simple growth. The money also earns a return on the earlier gains, so you need a root.';
    const short = 'You shared the gain over one year less. The question gives the years between buying and selling, so all of them count.', extra = 'You shared the gain over one year too many.', rec = 'You divided by the price RECEIVED. A return is measured against the money that was put in: the price paid.', mid = 'You divided by the average of the two prices. A return is measured against the money that was put in: the price paid.';
    return first([
      q('avg-gain-short-received', 'D3', `=(${g}-${p})/(${t}-1)/${g}`, `There are three mistakes. ${avg} ${short} And ${rec[0].toLowerCase()}${rec.slice(1)}`, F),
      ...[[g, ''], ['0', ' And the price received is missing in RATE.']].map(([end, more], i) => q(`gain-as-payment-${i}`, 'D3', `=RATE(${t},(${g}-${p})/${t},-${p},${end})`, `You put the gain per year into RATE as a yearly payment. But nothing was paid out during the years: all the money came at the end, in the price received. So the yearly payment is 0.${more}`, 'RATE(years, 0, −price paid, price received) gives the yearly return. The root of the growth, minus 1, gives the same.')),
      q('avg-gain-extra-received', 'D3', `=(${g}-${p})/(${t}+1)/${g}`, `There are three mistakes. ${avg} ${extra} And ${rec[0].toLowerCase()}${rec.slice(1)}`, F),
      q('avg-gain-extra-paid', 'D3', `=(${g}-${p})/(${t}+1)/${p}`, `There are two mistakes. ${avg} And ${extra[0].toLowerCase()}${extra.slice(1)}`, F),
      q('avg-gain-short-middle', 'D3', `=(${g}-${p})/(${t}-1)/((${p}+${g})/2)`, `There are three mistakes. ${avg} ${short} And ${mid[0].toLowerCase()}${mid.slice(1)}`, F),
    ]);
  },
  'solve-t': (ex, d) => {
    const v = d.at(/today/), w = d.at(/wanted/), r = d.at(/Return per year/), P = +(plainNo(d, r) * 100).toPrecision(8), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).', FN = 'Use the yearly return as it is: NPER(yearly return, 0, −amount today, amount wanted). The formula below gives the same number with logarithms.';
    const near = [...new Set([Math.floor(P), Math.round(P), Math.ceil(P), P])].filter((x) => x > 0), rough = (x) => (x === P ? '' : ` You also rounded the rate to ${x}%.`), dbl = plainNo(d, w) === 2 * plainNo(d, v), a72 = '72 divided by the percent is the rule of 72. It is a rough guess of how long money takes to DOUBLE one time.', out = [];
    [72, 70].forEach((m) => near.forEach((x) => {
      const id = `rule-${m}-${x}`.replace('.', '_'), a = a72.replace('72 divided', `${m} divided`).replace('rule of 72', `rule of ${m}`);
      if (x === P && m === 72) return; // these stand in the lists above
      if (dbl) { out.push(q(`${id}-only`, 'D3', `=${m}/${x}`, `${a}${rough(x)} It comes close, but the question asks for the exact number of years.`, F), q(`${id}-times`, 'D3', `=${m}/${x}*${w}/${v}`, `There are two mistakes. ${a}${rough(x)} And you multiplied this time by 2. The rule already gives the time for the money to become 2 times as big.`, F)); return; }
      out.push(q(`${id}-times`, 'D3', `=${m}/${x}*${w}/${v}`, `There are two mistakes. ${a}${rough(x)} Then you multiplied this time by how many times bigger the money must get. But money does not grow in a straight line: 2 times bigger is 1 doubling, 4 times bigger is only 2 doublings.`, F),
        q(`${id}-gain`, 'D3', `=${m}/${x}*(${w}/${v}-1)`, `There are two mistakes. ${a}${rough(x)} Then you multiplied this time by the growth, as if every 100% took the same time. But the money grows faster and faster, because the interest earns interest too.`, F),
        q(`${id}-half`, 'D3', `=${m}/${x}*${w}/${v}/2`, `There are two mistakes. ${a}${rough(x)} Then you stretched this time in a straight line to the growth you need. But the money grows faster and faster, because the interest earns interest too.`, F),
        q(`${id}-doublings`, 'D3', `=${m}/${x}*LN(${w}/${v})/LN(2)`, `${a}${rough(x)} You counted the doublings well, but the time for each one is only a guess. The question asks for the exact number of years.`, F),
        q(`${id}-only`, 'D3', `=${m}/${x}`, `${a}${rough(x)} Here the money must not just double. It must grow from the amount today to the amount wanted.`, F));
    }));
    return [...first([q('monthly-rate', 'D3', `=D1/LN(1+${r}/12)`, 'You divided the return by 12, as if interest were added every month. The result is then a number of MONTHS, not years. The question gives a yearly return that is added once a year.', FN), ...out])];
  },
};
Object.entries(R8).forEach(([id, f]) => { const g = NEW[id], o = OLD7[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n.filter((e) => e.first && !e.alt), ...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n.filter((e) => !(e.first && !e.alt))]; }; OLD7[id] = (ex, d, ref) => new Set([...(o ? o(ex, d, ref) : []), ...f(ex, d, ref).filter((e) => !e.alt).map((e) => e.id)]); });
const half8 = { 'dupont': (d) => (d.has(/Return on equity/) ? { full: [[d.at(/Return on equity/)]] } : {}) };
// ---- end of round 8 ----
// ==== round 10: two percents of the question are the same number (coupon 3.5% and new yield 3.5%). A typed 3.5% then belongs to no
// certain cell, so the app leaves the whole formula as typed. The model once more, with exactly these formulas typed.
const twin10 = (ref, d, list) => {
  const nos = Object.keys(d.raw).filter((c) => /^\s*-?[\d.]+\s*%?\s*$/.test(String(d.raw[c]))), v = (c) => String(d.raw[c]).replace(/\s/g, ''), tw = nos.filter((c) => /%$/.test(v(c)) && nos.some((x) => x !== c && v(x) === v(c))); if (!tw.length) return [];
  const has = (f) => (String(f).match(/[A-Z]\d+/g) || []).some((x) => tw.includes(x)), put = (f, on) => String(f).replace(/([A-Z]\d+)(:[A-Z]\d+)?(?![\d(])/g, (x, a, b) => (b || ref.cells[a] !== undefined || !on.includes(a) ? x : `(${v(a)})`));
  const main = list.filter((e) => e && !e.alt && !e.two && !e.typo && !e.up && ref.cells[e.step] !== undefined && !/[+~]|-typed|-half$/.test(String(e.id))).slice(0, 260);
  return [nos, tw].map((on) => { const one = (o) => Object.fromEntries(Object.entries(o).map(([c, f]) => [c, has(f) ? put(f, on) : f])); return { alt: one(ref.cells), names: {}, lib: main.map((e) => { const o = one(e.over || { [e.step]: e.wrong }); return { ...e, own: 1, ...(e.over ? { over: o } : { wrong: o[e.step] }) }; }) }; }).filter((a, i, l) => !i || JSON.stringify(a.alt) !== JSON.stringify(l[0].alt));
};
// A mistake in a late step, written with the earlier steps (D1) where it holds one of them word for word. The number is the
// same, and now it is also found on top of another mistake in that earlier step.
const stack10 = (ref, d, list) => {
  const C = ref.cells, w2 = Object.fromEntries(Object.entries(d.raw).map(([c, t], i) => { const m = /^\s*(-?[\d.]+)\s*(%?)\s*$/.exec(t); return [c, m ? `${+(m[1] * (1 + 0.0137 * (i + 1))).toPrecision(12)}${m[2]}` : t]; })), at = (raw, f, c) => { try { return new SheetModel({ ...raw, ...C, [c]: f }).value(c); } catch (_) { return NaN; } };
  const body = Object.fromEntries(Object.keys(C).map((c) => [c, String(C[c]).slice(1)]).filter(([, b]) => /[-+*/^(]/.test(b) && b.length > 4)), below = (c, x, k = 0) => k < 9 && (String(C[c]).match(/[A-Z]\d+/g) || []).some((y) => y === x || (C[y] !== undefined && y !== c && below(y, x, k + 1)));
  return list.map((e) => {
    if (!e || e.alt || typeof e.wrong !== 'string' || C[e.step] === undefined) return e; let f = e.wrong;
    for (const s of Object.keys(body)) { if (s === e.step || !f.includes(body[s]) || !below(e.step, s)) continue; const g = f.split(`(${body[s]})`).join(s).split(body[s]).join(s); if (g !== f && [d.raw, w2].every((r) => { const u = at(r, f, e.step), v = at(r, g, e.step); return typeof u === 'number' && Math.abs(u - v) <= 1e-9 * Math.max(1e-9, Math.abs(u)); })) f = g; }
    return f === e.wrong ? e : { ...e, wrong: f };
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
  'solve-t': (ex, d) => {
    const v = d.at(/today/), w = d.at(/wanted/), r = d.at(/Return per year/), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).', FN = 'NPER(yearly return, 0, −amount today, amount wanted), or years = LN(amount wanted / amount today) / LN(1 + return).';
    const pay = 'You put the amount today in the second place of NPER. That is the place for a payment that is made EVERY year. So your formula saves this amount again each year. The money is there only once, today, so it belongs in the third place, and the yearly payment is 0.', miss = 'You used only the money that is still MISSING (amount wanted minus amount today) as the goal. But the money you have already is part of the goal: it grows to the whole amount wanted.', rate = 'you divided by the return itself. The bottom must be the logarithm of (1 + return).';
    return first([
      { ...q('one-outside-log', 'D2', `=1+LN(${r})`, 'You added the 1 outside the logarithm. One year of growth is 1 + return, so the 1 belongs inside: first add, then take the logarithm.', 'Take LN of (1 + return).'), own: 1 },
      q('nper-pay-slot', 'D3', `=NPER(${r},-${v},0,${w})`, pay, FN),
      q('nper-pay-slot-missing', 'D3', `=NPER(${r},-${v},0,${w}-${v})`, `There are two mistakes. ${pay} And the goal is the whole amount wanted, not only the money that is still missing.`, FN),
      q('gain-not-growth', 'D3', `=LN((${w}-${v})/${v})/D2`, miss, 'Divide the whole amount wanted by the amount today, and take the logarithm of that.'),
      q('gain-log-over-rate', 'D3', `=LN(${w}/${v}-1)/${r}`, `There are two mistakes. One: on top you used only the money that is still MISSING (amount wanted minus amount today, divided by the amount today). It must be the whole amount wanted, divided by the amount today. Two: ${rate}`, F),
      q('simple-twelfth', 'D3', `=(${w}-${v})/(${v}*${r})/12`, 'There are two mistakes. You divided the missing money by the interest of one year. That is simple interest: it forgets that the interest also earns interest. And you divided by 12, but the return is per year, so the time is in years already.', F),
      q('ln-gain-money-log-rate', 'D3', `=LN(${w}-${v})/LN(${r})`, 'There are two mistakes. One: you subtracted inside the first logarithm. It needs how many TIMES bigger the money must get, so divide: amount wanted / amount today. Two: the 1 is missing in the second logarithm. One year of growth is 1 + return.', F),
      q('ln-gain-money-rate', 'D3', `=LN(${w}-${v})/${r}`, `There are two mistakes. One: you subtracted inside the logarithm. It needs how many TIMES bigger the money must get, so divide: amount wanted / amount today. Two: ${rate}`, F),
      q('log-turned-over-log-rate', 'D3', `=LN(${w}/${v})/LN(${r})`, 'The 1 is missing in the second logarithm. Each year the money is multiplied by 1 + return, so the logarithm of (1 + return) is needed.', F),
      { ...q('h9-first-minus', 'D1', `=LN(${w}-${v})`, 'You subtracted inside the logarithm. That is the missing money in kroner. The logarithm needs how many TIMES bigger the money must get, so divide.', 'Take LN of (amount wanted / amount today).'), own: 1 },
      { ...q('h9-second-no-one', 'D2', `=LN(${r})`, 'The 1 is missing. Each year the money is multiplied by 1 + return, so the logarithm of (1 + return) is needed.', 'Take LN of (1 + return).'), own: 1 },
    ]);
  },
  'solve-r': (ex, d) => {
    const p = d.at(/paid/), g = d.at(/received/), t = d.at(/Years/), G = +(plainNo(d, g) - plainNo(d, p)).toPrecision(12), F = 'Yearly return = (price received / price paid)^(1/years) − 1.', avg = 'You worked out the average gain per year in kroner and divided it by a price. That is simple growth. The money also earns a return on the earlier gains, so you need a root.';
    return first([
      q('log-ten-over-years', 'D3', `=LOG10(${g}/${p})/${t}`, 'You divided the LOG10 of the growth by the years. That is still a logarithm, not a return. You have to turn it back: 10 to the power of this number is the growth factor of one year, and then you take off 1.', 'Yearly return = 10^(LOG10(price received / price paid) / years) − 1.'),
      q('one-off-again', 'D3', '=D2-2', 'You took 1 off, but the yearly return was already ready. RATE gives the return itself, and in the formula with the root the 1 is taken off only once.', 'Leave out this last −1.'),
      q('average-gain-typed', 'D3', `=(${G})/${t}/${p}`, avg, F), q('average-gain-typed-received', 'D3', `=(${G})/${t}/${g}`, `There are two mistakes. ${avg} And a return is measured against the price PAID, not the price received.`, F),
      q('root-gain-typed', 'D3', `=((${G})/${p})^(1/${t})`, 'You took the root of the gain only. The root must be taken of the whole growth: 1 plus gain / price paid. At the end the 1 comes off again.', F),
    ]);
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/lent|Loan|Amount/), r = d.at(/rate|Interest/), n = d.at(/Years/), F2 = 'Simple final amount = amount lent × (1 + rate × years).';
    return first([
      q('comp-year-short', 'D1', `=${P}*(1+${r})^(${n}-1)`, 'Your amount has interest for one year too few. The money earns interest in every year, also in the first and in the last one. If you made a table: the first row, with only the amount lent, is today (year 0). So the table needs one more row than there are years.', 'Let the amount lent grow for the full number of years.'),
      q('simp-rate-power', 'D2', `=${P}*(1+${r}^${n})`, 'You raised the rate to the power of the years. With simple interest the same interest is paid every year, so multiply the rate by the years.', F2),
      q('simp-power-both', 'D2', `=${P}*(1+${r})^${n}`, 'You used a power, so interest is added on earlier interest. That is contract A. In contract B the interest is the same amount every year, so multiply the rate by the years.', F2),
    ]);
  },
  'cf-identity': (ex, d) => {
    const ocf = d.at(/Cash flow from operations/), cx = d.at(/fixed assets/), wc = d.at(/working capital/), int = d.at(/Interest paid/), div = d.at(/Dividends paid/), neq = d.at(/New shares/), F = 'Net new borrowing = interest + dividends − new shares − cash flow from assets.', W = plainNo(d, wc), N = plainNo(d, neq);
    const idea = 'Money that goes out minus money that comes in is a good way to find the new borrowing.', noInt = 'the INTEREST is missing. It is paid to the lenders, so it is money that goes out.', noNew = 'the NEW SHARES are missing. The shareholders paid for them, so it is money that comes in and must be taken off.', noWc = 'the rise in net working capital is missing. It ties up cash, so it counts as money that goes out.';
    const inv = [[`${cx}+${wc}`, []], ...(W ? [[`${cx}`, [noWc]]] : [])], pay = [[`+${div}-${neq}`, [noInt]], ...(N ? [[`+${int}+${div}`, [noNew]], [`+${div}`, [noInt, noNew]]] : []), ...(W ? [[`+${int}+${div}-${neq}`, []]] : [])], word = ['', 'One thing is missing: ', 'Two things are missing: ', 'Three things are missing: '];
    return first([{ ...q('interest-twice', 'D4', `=${int}+${int}-D3`, 'You added the interest two times. The firm paid it only once, so it counts only once.', 'Net new borrowing = interest paid + cash flow to shareholders − cash flow from assets.'), own: 1 }, { ...q('outs-no-ocf', 'D4', `=${cx}+${wc}+${int}+${div}-${neq}`, 'You added up what the firm had to pay for, but you did not take off the cash flow from operations. That is money the firm earned itself. It only has to borrow the rest.', F), own: 1 }, ...inv.flatMap(([a, x], i) => pay.map(([b, y], j) => { const l = [...x, ...y]; return l.length ? { ...q(`out-in-${i}-${j}`, 'D4', `=${a}${b}-${ocf}`, `${idea} But look at what you counted. ${word[l.length]}${l.join(' And ')}`, F), own: 1 } : null; }).filter(Boolean))]);
  },
  'two-year': () => {
    const f1 = 'Working capital of one year = current assets − current liabilities of the SAME year.';
    return first([
      { id: 'nwc-years-crossed', step: 'D3', wrong: '=C2-B4', over: { D2: '=B2-C4', D3: '=C2-B4' }, why: 'You mixed up the two years. For each year you took the current liabilities of the OTHER year. Both numbers in one subtraction must come from the same balance sheet.', fix: f1, own: 1 },
      { ...q('nwc2-old-debt', 'D3', '=C2-B4', 'You took the current liabilities of year 1 off the current assets of year 2. Both numbers must come from year 2.', f1), own: 1 },
      { ...q('nwc1-new-debt', 'D2', '=B2-C4', 'You took the current liabilities of year 2 off the current assets of year 1. Both numbers must come from year 1.', f1), own: 1 },
    ]);
  },
  'ratios': () => first([{ ...q('roe-no-turnover', 'D2', '=D1*D3', 'You multiplied only the profit margin and the equity multiplier. The third part is missing: the asset turnover (sales / total assets).', 'ROE = profit margin × asset turnover × equity multiplier. The short way is net income / total equity.'), own: 1 }]),
  'tobin': (ex, d) => { const D = d.at(/^Debt/), A = d.at(/^Total assets/); return first([{ ...q('q-debt-minus-after', 'D3', `=D1/${A}-${D}`, 'There are two mistakes. You subtracted the debt, but it must be added: the whole firm belongs to the owners AND the lenders. And you did it after the division, so only the equity was divided by the total assets.', "Tobin's Q = (market value of equity + debt) / total assets, with the brackets."), own: 1 }]); },
};
Object.entries(R9).forEach(([id, f]) => { const g = NEW[id]; NEW[id] = (ex, d, ref, ...x) => { const n = f(ex, d, ref, ...x), new1 = new Set(n.filter((e) => !e.alt).map((e) => e.id)); return [...n.filter((e) => e.first && !e.alt), ...(g ? g(ex, d, ref, ...x) : []).filter((e) => !new1.has(e.id)), ...n.filter((e) => !(e.first && !e.alt))]; }; });
// ---- end of round 9 ----
const R10 = {
  'two-year': (ex, d) => {
    const A = d.at(/^Current assets/), F = d.at(/^Net fixed assets/), L = d.at(/^Current liabilities/), n = (c, k) => k + c.slice(1), why = 'You counted the net fixed assets too. Working capital is only about the short term: machines and buildings do not belong in it.', fix = 'Net working capital = current assets − current liabilities.';
    return [q('nwc-with-fixed-2', 'D3', `=${n(A, 'C')}+${n(F, 'C')}-${n(L, 'C')}`, why, fix), q('nwc-with-fixed-1', 'D2', `=${n(A, 'B')}+${n(F, 'B')}-${n(L, 'B')}`, why, fix)];
  },
  'lump': (ex, d) => {
    if (!d.has(/Amount today/)) return []; const p = d.at(/Amount today/), n = d.at(/Years/), r = d.at(/per year/);
    const sign = () => q('own-sign', 'D2', `=-${p}*D1`, 'Your amount comes out below zero. The money that is in the fund at the end is an amount above zero. (FV turns the sign round by itself: a number above zero goes in, a number below zero comes out.)', 'Turn the sign round once. With FV: put a minus in front of the amount today.');
    return [{ alt: { E6: `=${r}`, E7: `=${n}`, D1: '=(1+E6)^E7', D2: `=${p}*D1` }, names: { E6: 'Rate per year', E7: 'Number of years' }, lib: [sign()] }];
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
  return { alt: all(cells), names, lib: lib.filter((e) => !e.alt && !e.up).map((e) => ({ ...e, own: 1, wrong: e.wrong && lit(e.wrong), over: e.over && all(e.over) })) };
};
const all = (id) => (ex, d, ref) => {
  const own = OWN[id] || [], drop = DROP[id] || [], tag = (l) => l.filter((e) => !drop.includes(e.id)).map((e) => (e.lib ? { ...e, lib: tag(e.lib) } : own.includes(e.id) ? { ...e, own: 1 } : e));
  const old7 = new Set([...(OLD7[id] ? OLD7[id](ex, d, ref) : []), ...(R9[id] ? R9[id](ex, d, ref).filter((e) => !e.alt).map((e) => e.id) : [])]), list = stack10(ref, d, tag(same(id, [...[...LIB[id](ex, d, ref), ...(MORE[id] ? MORE[id](ex, d, ref) : [])].filter((e) => !old7.has(e.id)), ...(NEW[id] ? NEW[id](ex, d, ref) : [])]))), main = lift(ref.cells, list.filter((e) => !e.alt));
  list.filter((e) => e.alt && e.typed).forEach((e) => list.push(typedCopy(d, { ...ref.cells, ...e.alt }, [...(e.lib || []), ...list.filter((x) => !x.alt)], e.names)));
  if (TYPED.includes(id)) list.push(typedCopy(d, ref.cells, list));
  const alts = list.filter((e) => e.alt).reduce((l, e) => { const k = JSON.stringify(e.alt), o = l.find((x) => JSON.stringify(x.alt) === k); if (o) o.lib = [...e.lib, ...o.lib]; else l.push({ ...e }); return l; }, []).map((e) => ({ ...e, lib: lift({ ...ref.cells, ...e.alt }, e.lib || []) }));
  // every answer in one cell: a helper cell of the student that is no step then does not get in the way
  const one = {}; if (id !== 'cf-identity') ref.answers.forEach((c) => { if (under(ref.cells, c).size) one[c] = '=' + spell(ref.cells, String(ref.cells[c]).slice(1)); });
  return [...main, ...alts, ...(Object.keys(one).length ? [{ alt: one, names: {}, lib: [] }] : []), ...semi8(ref, d, half8[id] ? half8[id](d) : {}, list), ...twin10(ref, d, main), ...slip9(ref, d, main)];
};
// ==== round 11 (see last.js) ====
const ELEVEN = {
  'lump': (ex, d) => {
    const fwd = d.has(/Amount today/), P = fwd ? d.at(/Amount today/) : d.at(/Amount needed later/), r = d.at(/per year/), n = d.at(/Years/), fg = 'Growth factor = (1 + yearly rate)^years.', fa = fwd ? 'Amount later = amount today × (1 + rate)^years.' : 'Present value = amount needed later / (1 + rate)^years.';
    return [
      e11('year-of-both', 'D2', fwd ? `=${P}*(1+${r}*${n})/(1+${r})` : `=${P}/(1+${r}*${n})/(1+${r})`, two('You used simple interest: the same interest every year.', 'You also moved the money one year more.'), fa, { after: 1 }),
    ];
  },
  'solve-r': (ex, d) => {
    const p = d.at(/paid/), g = d.at(/received/), t = d.at(/Years/), F = 'Yearly return = EXP(LN(price received / price paid) / years) − 1. The root of the growth, minus 1, gives the same number.', fl = 'Use LN(price received / price paid).', G = '=1.7390851332';
    const stop = 'You stopped too early. The logarithm of the growth, divided by the years, is the continuous return. To get the normal yearly return you still have to use EXP and subtract 1.';
    return [
      { sub: ['There are two slips here.', 'There are two mistakes here.'] },
      { alt: { D1: G, D2: G, E1: `=LN(${g}/${p})`, E2: `=${t}`, D3: '=EXP(E1/E2)-1' }, names: { E1: 'Logarithm of the growth: LN of the price received divided by the price paid', E2: 'Number of years', D3: 'Yearly return: EXP of (the logarithm of the growth divided by the years), minus 1' }, lib: [
        e11('ln-more', 'E2', `=${t}+1`, 'You counted one year too many. The money was invested for exactly the years held.', 'Use the years held as they are.'), e11('ln-less', 'E2', `=${t}-1`, 'You counted one year too few. The money was invested for exactly the years held.', 'Use the years held as they are.'), e11('ln-months', 'E2', `=${t}*12`, 'You counted the months. The question asks for the return per year, so use the years.', 'Use the years held as they are.'),
        e11('ln-stop', 'D3', '=E1/E2', stop, F), e11('ln-no-minus', 'D3', '=EXP(E1/E2)', 'You did not subtract 1. The number still has the money itself in it, not only the return.', F), e11('ln-times', 'D3', '=EXP(E1*E2)-1', 'You multiplied by the years. The growth of all the years must be shared over the years, so divide.', F), e11('ln-all', 'D3', '=EXP(E1)-1', 'You did not use the years. This is the growth over the WHOLE time. The question asks for the growth per year.', F),
        e11('ln-turned', 'E1', `=LN(${p}/${g})`, 'The fraction is upside down. The price received at the end goes on top, the price paid at the start below.', fl), e11('ln-gain', 'E1', `=LN((${g}-${p})/${p})`, 'You used only the gain. The whole price received must stand on top.', fl), e11('ln-less-1', 'E1', `=LN(${g}/${p})-1`, 'You subtracted 1 from the logarithm. The 1 is only taken off at the very end, after EXP.', fl), e11('ln-diff', 'E1', `=LN(${g}-${p})`, 'You took the logarithm of the gain in money. You need the logarithm of how many times bigger the money became.', fl), e11('ln-log10', 'E1', `=LOG10(${g}/${p})`, 'You used LOG10, but EXP belongs to LN. With another logarithm the two do not fit together.', fl),
      ] },
      { alt: { D1: G, D2: G, E1: `=(${g}-${p})/${p}`, D3: `=(1+E1)^(1/${t})-1` }, names: { E1: 'Total return: the gain divided by the price paid', D3: 'Yearly return: the root of (1 + total return), minus 1' }, lib: [[-1, 'You also counted one year too few.'], [1, 'You also counted one year too many.']].flatMap(([k, w]) => { const y = `(${t}${k < 0 ? '-1' : '+1'})`, f1 = 'Yearly return = (1 + total return)^(1/years) − 1.'; return [
        e11('tot-years' + k, 'D3', `=(1+E1)^(1/${y})-1`, k < 0 ? 'You counted one year too few. The money was invested for exactly the years held.' : 'You counted one year too many. The money was invested for exactly the years held.', f1)]; }) },
    ];
  },
  'solve-t': (ex, d, ref) => {
    const v = d.at(/today/), w = d.at(/wanted/), r = d.at(/Return per year/), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).', x = Math.log(plainNo(d, w) / plainNo(d, v)) / Math.log(1 + plainNo(d, r)), N = Math.ceil(x), P = +(plainNo(d, r) * 100).toPrecision(8);
    const out = []; if (Math.abs(x - Math.round(x)) > 1e-6) [[0, `Your answer is a whole number of years: after ${N} full years the money is enough for the first time. But the goal is reached in the middle of that last year. The question asks for the exact time, with the part of the last year.`], [1, `There are two mistakes. You counted whole years, but the goal is reached in the MIDDLE of a year, so you need the part of the last year too. And you counted one year too many: the money is enough after ${N} years already. Today is year 0, so it does not count as a year.`], [-1, `Your answer is a whole number of years: after ${N - 1} full years the money is not enough yet. A part of the next year is needed too. The question asks for the exact time.`]].forEach(([k, why]) => { if (N + k > 0) out.push(e11(`whole-years${k}`, 'D3', `=${N + k}`, why, F, { after: 1 })); });
    // (the words "typed by hand" keep the rule of 70 away from a table that only shows the same number)
    const near = [...new Set([Math.floor(P), Math.round(P), Math.ceil(P), P])].filter((q) => q > 0);
    [72, 70].forEach((m) => near.forEach((q) => out.push({ sub: [`${m} divided by the percent is the rule of ${m}.`, `You typed ${m} by hand and divided it by the percent. That is the rule of ${m}.`] })));
    return [...out.filter((e, i, l) => !e.sub || l.findIndex((y) => y.sub && y.sub[0] === e.sub[0]) === i),
      e11('ln-gain-need', 'D1', `=LN((${w}-${v})/${v})`, 'You took the logarithm of the extra money as a part of today\'s money. It must be the logarithm of the WHOLE growth: how many times bigger the money must become.', 'Use LN(amount wanted / amount today).'),
      e11('gain-by-rate', 'D3', `=(${w}/${v}-1)/${r}`, 'You divided the growth you need by the yearly rate. That is simple interest: the same interest every year. The money also earns interest on earlier interest, so it needs fewer years.', F, { after: 1 }),
      e11('times-by-rate', 'D3', `=${w}/${v}/${r}`, two('You divided by the yearly rate, as if the money earned the same interest every year. It also earns interest on earlier interest.', 'You also counted the money you have today as growth.'), F, { after: 1 }),
      e11('ratio-by-factor', 'D3', `=(${w}/${v})/(1+${r})`, 'You divided the growth you need by the growth of ONE year. But the growth of one year is used again and again, as a power. To find a power you need logarithms.', F, { after: 1 }),
    ];
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/Amount lent/), r = d.at(/per year/), n = d.at(/Years/), F = 'Contract B = amount lent × (1 + rate × years).';
    return [{ sub: ['You shared one year of interest over all the years. The rate is per YEAR, so every year brings the full interest.', 'Your number has the interest of only ONE year in it. Contract B gives the same interest again every year, so the interest of one year must be multiplied by the number of years.'] },
      e11('b-one-year-only', 'D2', `=${P}+${P}*${r}`, 'Your number has the interest of only ONE year in it. Contract B gives the same interest again every year, so the interest of one year must be multiplied by the number of years.', F),
      e11('ioi-two-off', 'D3', `=D1-D2-${P}`, 'You took off the amount lent one time too many. It stands in both final amounts, so it disappears by itself when you subtract the one from the other.', 'Interest on interest = final amount of A − final amount of B.')];
  },
};
// ---- round 11, second part: mistakes in helper cells ----
const TWELVE = {
  // <12>
  'cf-identity': (ex, d) => {
    const div = d.at(/Dividends paid/), ocf = d.at(/Cash flow from operations/), cap = d.at(/fixed assets/), wc = d.at(/working capital/);
    return [
      { alt: { E1: `=${cap}+${wc}`, D1: `=${ocf}-E1` }, names: { E1: 'Total investment: net spending on fixed assets plus the change in net working capital' }, lib: [] },
      e11('last-from-dividends', 'D4', `=${div}-D3`, 'In this step you started from the dividends. The step is about the lenders, so it must start from the interest: what the lenders received.', 'Net new borrowing = interest paid − cash flow to creditors.'),
      e11('cfc-ocf-plus', 'D3', `=${ocf}+D2`, two('You started from the cash from operations. The money for fixed assets and working capital must be taken off first.', 'You added the cash of the shareholders. It must be taken off.'), 'Cash flow to creditors = cash flow from assets − cash flow to shareholders.'),
    ];
  },
  'two-year': (ex, d, ref) => {
    const out = [], who = { D2: ['year 1', 'B'], D3: ['year 2', 'C'] }; Object.entries(who).forEach(([s, [y, col]]) => { const m = /^=([BC]\d+)-([BC]\d+)$/.exec(String(ref.cells[s] || '')); if (!m) return; const F = `Net working capital of ${y} = current assets − current liabilities, both of ${y}.`, row = (rx) => (d.has(rx) ? col + d.at(rx).slice(1) : ''), nfa = row(/[Nn]et fixed assets/), ltd = row(/^Long-term debt/);
      out.push(e11(`${s}-nwc-plus`, s, `=${m[1]}+${m[2]}`, 'You added the current liabilities. They must be paid soon, so they are taken off the current assets. What is left is the net working capital.', F),
        e11(`${s}-nwc-turned`, s, `=${m[2]}-${m[1]}`, 'You subtracted the wrong way round. Start from the current assets and take the current liabilities off.', F), e11(`${s}-nwc-assets`, s, `=${m[1]}`, 'You used only the current assets. The word "net" means that the current liabilities are taken off.', F),
        ltd && e11(`${s}-nwc-ltd`, s, `=${m[1]}-${ltd}`, 'You took off the long-term debt. Working capital is only about the short term: the current assets minus the CURRENT liabilities.', F), nfa && e11(`${s}-nwc-nfa`, s, `=${nfa}-${m[2]}`, 'You used the fixed assets. Working capital is only about the short term: the CURRENT assets minus the current liabilities.', F)); });
    return out.filter(Boolean);
  },
  'ratios': (ex, d, ref) => {
    const c = Object.keys(ref.cells).find((k) => /^=\(([A-Z]\d+)-([A-Z]\d+)\)\/\1$/.test(ref.cells[k])); if (!c) return []; const [, A, E] = /^=\(([A-Z]\d+)-([A-Z]\d+)\)/.exec(ref.cells[c]), F = 'Total debt = total assets − total equity. Total debt ratio = total debt / total assets.';
    return [{ alt: { E51: `=${A}-${E}`, ...ref.cells, [c]: `=E51/${A}` }, names: { E51: 'Total debt: total assets minus total equity' }, lib: [e11('debt-plus-equity', 'E51', `=${A}+${E}`, 'You added the equity to the total assets. The assets are paid with debt AND equity. So the debt is what is left when you take the equity off.', F), e11('debt-turned', 'E51', `=${E}-${A}`, 'You subtracted the wrong way round, so the debt is below zero. Start from the total assets and take the equity off.', F), e11('debt-is-equity', 'E51', `=${E}`, 'You used the equity. That is the money of the owners. The debt is the rest of the total assets.', F)] }];
  },
  'tobin': (ex, d, ref) => (ref.cells.D2 && /^=D1\+/.test(ref.cells.D2) ? [e11('firm-only-equity', 'D2', '=D1', 'Your number is only the market value of the equity: the part of the owners. The lenders also own a part of the firm, so the debt must be added.', 'Value of the whole firm = market value of equity + debt.')] : []),
  'lump': (ex, d) => {
    const fwd = d.has(/Amount today/), r = d.at(/per year/), n = d.at(/Years/), F = 'Growth factor = (1 + yearly rate)^years.';
    return [e11('power-of-rate', 'D1', `=${r}^${n}`, 'You took the power of the rate alone, without the 1. The 1 stands for the money itself. After one year you have the money AND the interest: 1 + rate.', F), e11('power-turned', 'D1', `=${n}^(1+${r})`, 'You mixed up the two numbers of the power. The growth of one year stands first, and the number of years is the power.', F), e11('power-times', 'D1', `=(1+${r})*${n}`, 'You multiplied by the years. The money grows again every year, also on the interest. So the years belong in a power (^).', F)];
  },
  'solve-r': (ex, d) => {
    const p = d.at(/paid/), g = d.at(/received/), t = d.at(/Years/), F = 'Yearly return = growth factor^(1/years) − 1.', share = 'You shared the growth equally over the years. That is simple interest. The money grows on top of earlier growth, so you need a root.';
    const gain = 'You divided only the GAIN by the price paid. The root needs the whole growth: the price received divided by the price paid.';
    return [e11('growth-only-gain', 'D1', `=(${g}-${p})/${p}`, gain, 'Growth factor = price received / price paid.'),
      ...[[-1, 'You counted one year too few. The money was invested for exactly the years held.', '-1'], [1, 'You counted one year too many. The money was invested for exactly the years held.', '+1']].flatMap(([k, w, q]) => [
        e11(`root-years${k}`, 'D2', `=D1^(1/(${t}${q}))`, w, F), e11(`return-years${k}`, 'D3', `=D1^(1/(${t}${q}))-1`, w, F),
        e11(`gain-and-years${k}`, 'D3', `=((${g}-${p})/${p})^(1/(${t}${q}))-1`, two(gain, w), F), e11(`share-and-years${k}`, 'D3', `=(${g}-${p})/${p}/(${t}${q})`, two(share, w), F), e11(`full-and-years${k}`, 'D3', `=(${g}/${p})^(1/(${t}${q}))-1`, w, F)])];
  },
  'solve-t': (ex, d, ref) => {
    const v = d.at(/today/), w = d.at(/wanted/), r = d.at(/Return per year/), F = 'Years = LN(amount wanted / amount today) / LN(1 + return).', FG = 'Growth needed = amount wanted / amount today.';
    const missing = 'You used only the money that is still MISSING. The logarithm needs the whole amount wanted, divided by the amount today.';
    const slip = slip9(ref, d, [], 0).flatMap((a) => a.lib).filter((e) => e.step === 'D2');
    return [
      { fine: 1, alt: { E52: `=${w}`, E51: `=E52/${v}`, D1: '=LN(E51)', D2: `=LN(1+${r})`, D3: '=D1/D2' }, names: { E52: 'Amount at the end: the whole amount wanted', E51: 'Growth needed: amount wanted divided by the amount today' }, lib: [
        e11('end-is-missing', 'E52', `=${w}-${v}`, missing, 'Use the whole amount wanted as the amount at the end.'), e11('end-is-both', 'E52', `=${w}+${v}`, 'You added the money you have today. The amount wanted is already the whole amount at the end.', 'Use the amount wanted as it is.'),
        e11('need-missing-of-goal', 'E51', `=(${w}-${v})/${w}`, 'You divided the money that is still missing by the amount wanted. The logarithm needs how many TIMES bigger the money must get: the whole amount wanted divided by the amount today.', FG),
        e11('need-missing-of-start', 'E51', `=(${w}-${v})/${v}`, 'You used only the extra money. The logarithm needs how many TIMES bigger the money must get: the whole amount wanted divided by the amount today.', FG),
        e11('need-other-way', 'E51', `=${v}/${w}`, 'The fraction is upside down. The amount wanted goes on top, because the money must grow to it.', FG), e11('need-difference', 'E51', `=${w}-${v}`, 'You subtracted. That is the missing money in kroner. The logarithm needs how many TIMES bigger the money must get, so divide.', FG),
        e11('last-by-rate', 'D3', `=D1/${r}`, 'You divided by the return itself. The years stand in the power of (1 + return), so you must divide by the logarithm of (1 + return).', F), e11('last-times-log', 'D3', `=D1*LN(1+${r})`, 'You multiplied the two logarithms. The question is how often the growth of one year fits into the whole growth, so divide.', F), e11('last-by-factor', 'D3', `=D1/(1+${r})`, 'You divided by (1 + return). You must divide by its LOGARITHM.', F),
        ...slip] },
    ];
  },
  'simple-compound': (ex, d) => {
    const P = d.at(/Amount lent/), r = d.at(/per year/), n = d.at(/Years/), F = 'Interest on interest = final amount of A − final amount of B.';
    return [e11('ioi-amount-minus-interest', 'D3', `=D1-${P}*${r}*${n}`, 'From the final amount of A you took off only the INTEREST of B. The amount lent is then still in your number. Compare the same things: both final amounts, or both interest amounts.', F)];
  },
  // </12>
};
Object.entries(TWELVE).forEach(([id, f]) => { const g = ELEVEN[id]; ELEVEN[id] = (ex, d, ref) => [...f(ex, d, ref), ...(g ? g(ex, d, ref) : [])].filter(Boolean); });
// ---- round 12 ----
before(ELEVEN, {
  // depreciation and interest are the same amount: EBIT − tax and net income + depreciation then give one number, so the text holds for both
  'income': (ex, d) => {
    const n = (rx) => plainNo(d, d.at(rx)); if (n(/^Depreciation/) !== n(/^Interest/)) return [];
    const why = 'Your number is too small by one amount. In this question the depreciation and the interest are the same amount, so look at how you started. If you started from net income: the interest is still subtracted in it. OCF is the cash from running the firm, before the bank gets its interest, so start from EBIT. If you started from EBIT: the depreciation still has to be added back, because no cash left the firm for it.', F = 'OCF = EBIT + depreciation − tax.';
    return typedToo(d, [e11('ocf-same-amount', 'D5', `=D4+${d.at(/^Depreciation/)}`, why, F), e11('ocf-same-amount-2', 'D5', '=D1-D3', why, F)]);
  },
  // the lump sum in the payment place of PV or FV, with a rate or a number of periods per month
  'lump': (ex, d) => {
    const fwd = d.has(/Amount today/), P = fwd ? d.at(/Amount today/) : d.at(/Amount needed later/), r = d.at(/per year/), n = d.at(/Years/), fn = fwd ? 'FV' : 'PV', F = fwd ? 'Amount later = amount today × (1 + rate)^years.' : 'Present value = amount needed later / (1 + rate)^years.';
    const pay = `The third place of ${fn} is for a payment that comes again EVERY period. But here ${fwd ? 'you put money in only once, today' : 'the goal is one amount, reached once, at the end'}. So your formula counts the whole amount again and again.`;
    // the growth of one year in a cell of its own, typed with a wrong percent there, and the years used in a wrong way in the next cell
    const v = plainNo(d, r) * 100, no = (x) => +x.toPrecision(10), FG = 'Growth factor = (1 + yearly rate)^years.', F1 = 'Growth of one year = 1 + the yearly rate. Click the cell with the percent instead of typing it.', own = [[v * 10, 'ten'], [v / 10, 'tenth']].map(([x, k]) => e11(`own-one-year-${k}`, 'E81', `=${no(1 + x / 100)}`, `1 plus ${no(v)}% is ${no(1 + v / 100)}. Your number ${no(1 + x / 100)} stands for 1 plus ${no(x)}%, and that is another rate. The decimal point is in the wrong place.`, F1));
    const oneYear = { take: /^(?:factor|fv|pv)-(?:times-years|simple|year-short|year-extra)\+slip-[A-Z]\d+-\da?@D[12]$/, alt: { E81: `=1+${r}`, D1: `=E81^${n}`, D2: fwd ? `=${P}*D1` : `=${P}/D1` }, names: { E81: 'Growth of one year: 1 plus the yearly rate' }, lib: [...own,
      e11('one-times-years', 'D1', `=E81*${n}`, 'You multiplied the growth of one year by the years. The money grows again every year, also on the earlier interest. So the years belong in a power (^).', FG), e11('one-year-short', 'D1', `=E81^(${n}-1)`, 'You counted one year too few in the power. The money stays in the account for all the years of the question.', FG), e11('one-year-extra', 'D1', `=E81^(${n}+1)`, 'You counted one year too many in the power. The money stays in the account for exactly the years of the question.', FG)] };
    const m1 = 'You divided the yearly rate by 12, but you still counted years. Rate and periods must fit together. Here both are per year, so do not divide the rate.', m2 = 'You counted months, but the rate is per year. Rate and periods must fit together. Here both are per year.', m3 = 'You worked with months. The interest is added once per year here, so use the yearly rate and the years.';
    return [oneYear, ...typedToo(d, [['a', `${r}/12`, n, m1], ['b', r, `${n}*12`, m2], ['c', `${r}/12`, `${n}*12`, m3]].flatMap(([k, a, b, m]) => [['', '-'], ['-neg', '']].map(([q, s]) => e11(`pay-place-${k}${q}`, 'D2', `=${fn}(${a},${b},${s}${P})`, two(pay, m), F))))];
  },
  'cf-identity': (ex, d) => {
    const i = d.at(/^Interest paid/); return [e11('last-no-brackets+', 'D4', `=${i}-D1-D2`, 'The cash of the shareholders (the dividends) is subtracted here. It must be ADDED. Why? The lenders got: cash flow from assets − cash of the shareholders. You take this whole difference off the interest, so it needs brackets. Without brackets, or when you open them, the second minus must turn into a plus.', 'Net new borrowing = interest paid − (cash flow from assets − cash flow to shareholders).')];
  },
  // the same slip in the working capital of both years
  'two-year': (ex, d, ref) => {
    const m = [ref.cells.D2, ref.cells.D3].map((f) => /^=([BC]\d+)-([BC]\d+)$/.exec(String(f || ''))); if (!m[0] || !m[1]) return [];
    const F = 'Net working capital of a year = current assets − current liabilities, both of that year.', put = (id, f, why) => e11(id, 'D3', { D2: f(m[0][1], m[0][2]), D3: f(m[1][1], m[1][2]) }, why, F);
    return [put('both-nwc-assets', (a) => `=${a}`, 'In both years you used only the current assets. The word "net" means that the current liabilities are taken off. Do this in both years, before you compare the two years.'),
      put('both-nwc-plus', (a, b) => `=${a}+${b}`, 'In both years you added the current liabilities. They must be paid soon, so they are taken OFF the current assets.')];
  },
});
// A text about two mistakes in one cell is only right when the student did both in one cell. The same holds for a mistake of an
// earlier step that is looked for in a later cell (up: 1). So these texts stand in ONE layout, the one with the most helper steps
// (fine: 1), next to the texts for each single mistake. Then two mistakes in two cells are named in their own cells.
// (libcheck.js reads an id with a + as such a text)
const apart = (lib) => Object.fromEntries(Object.entries(lib).map(([id, f]) => [id, (ex, d, ref) => {
  const up = (e) => ((e.up || /two slips/i.test(String(e.why))) && !/\+/.test(String(e.id)) ? { ...e, id: `${e.id}+` } : e), L = f(ex, d, ref).map((e) => (e.alt ? { ...e, lib: (e.lib || []).map(up) } : up(e))), isPair = (e) => !e.alt && (/\+/.test(String(e.id)) || /two mistakes|two things|an earlier step/i.test(String(e.why))), p = L.filter(isPair); if (!p.length) return L;
  const key = (e) => JSON.stringify([e.step, e.wrong, e.over]), had = new Set(p.map(key)), rest = L.filter((e) => !isPair(e)).map((e) => (e.alt ? { ...e, lib: e.lib.filter((x) => !isPair(x) || !had.has(key(x))) } : e));
  const i = rest.findIndex((e) => e.alt && e.fine), at = rest.findIndex((e) => e.alt);
  if (i >= 0) return rest.map((e, j) => (j === i ? { ...e, lib: [...e.lib, ...p] } : e));
  const fine = { alt: { ...ref.cells }, names: {}, lib: p }; return at < 0 ? [...rest, fine] : [...rest.slice(0, at), fine, ...rest.slice(at)];
}]));
export default apart(last(Object.fromEntries(Object.keys(LIB).map((id) => [id, all(id)])), ELEVEN));
